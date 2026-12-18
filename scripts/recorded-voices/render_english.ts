#!/usr/bin/env bun
/*
 * Renders a pre-recorded English voice bank with Kokoro-82M (the app's best English voice, see
 * voice/styleTts.worker.ts). Like render_kartoffel.py, the browser is not needed: Kokoro runs
 * here through transformers.js and the clips ship as MP3s (docs/voice-engines.md,
 * "Pre-recorded engines").
 *
 *   bun scripts/recorded-voices/render_english.ts /tmp/stories-en.json static/voices/english
 *   bun scripts/recorded-voices/render_english.ts /tmp/words-en.json static/voices/words-en --shard 0/4
 *
 * It writes 24 kHz WAVs and `clips.json`; then encode them (the lame encoder lives on the Python
 * side, see render_kartoffel.py's setup):
 *
 *   python scripts/recorded-voices/encode_bank.py static/voices/english
 *
 * `--shard i/n` renders only every n-th line (parallel runs); run once more without it at the
 * end so `clips.json` lists every clip. Existing clips are kept, so an interrupted run resumes.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AutoTokenizer, StyleTextToSpeech2Model, Tensor } from '@huggingface/transformers';
import { phonemize } from './phonemize.ts';
import { englishPhonemes } from '../../src/lib/voice/phonemes.ts';
import { castEngineVoices, voiceEngines } from '../../src/lib/voice/engines.ts';

const REPO = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const SAMPLE_RATE = 24_000;
const STYLE_DIM = 256;

type Line = { speaker: string; text: string };
type Data = { speakers: Record<string, { gender: 'female' | 'male'; pitch: number }>; lines: Line[] };

const args = process.argv.slice(2);
const option = (name: string) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
const input = args.find((arg, at) => !arg.startsWith('--') && !args[at - 1]?.startsWith('--'))!;
const output = args[args.indexOf(input) + 1]!;
const shard = option('--shard')?.split('/').map(Number);

const data = JSON.parse(readFileSync(input, 'utf8')) as Data;
let lines = [...data.lines].sort((a, b) => a.speaker.localeCompare(b.speaker) || a.text.localeCompare(b.text));
if (shard) lines = lines.filter((_, at) => at % shard[1]! === shard[0]);
mkdirSync(output, { recursive: true });

console.log('loading Kokoro...');
const [model, tokenizer] = await Promise.all([
  StyleTextToSpeech2Model.from_pretrained(REPO, { device: 'cpu', dtype: 'fp32' }),
  AutoTokenizer.from_pretrained(REPO),
]);

// The app's own voice list and casting: the narrator and main characters get the best voices.
const cast = castEngineVoices(
  Object.entries(data.speakers).map(([id, profile]) => ({ id, gender: profile.gender })),
  voiceEngines.kokoro.voices ?? [],
);
const accents = new Map((voiceEngines.kokoro.voices ?? []).map((voice) => [voice.id, voice.accent ?? 'en-us']));

// One style vector file per voice, fetched once.
const styles = new Map<string, Promise<Float32Array>>();
function styleOf(voice: string): Promise<Float32Array> {
  let task = styles.get(voice);
  if (!task) {
    task = (async () => {
      const response = await fetch(`https://huggingface.co/${REPO}/resolve/main/voices/${voice}.bin`);
      if (!response.ok) throw new Error(`voice ${voice}: HTTP ${response.status}`);
      return new Float32Array(await response.arrayBuffer());
    })();
    styles.set(voice, task);
  }
  return task;
}

// Mono 16-bit PCM WAV; encode_bank.py turns it into the shipped MP3.
function wav(samples: Float32Array): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  for (let index = 0; index < samples.length; index += 1) {
    data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[index]! * 32767))), index * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const clips: { speaker: string; text: string; file: string; voice: string }[] = [];
for (const [index, line] of lines.entries()) {
  const voice = cast.get(line.speaker) ?? voiceEngines.kokoro.voices![0]!.id;
  const digest = createHash('sha1').update(line.text).digest('hex').slice(0, 10);
  const file = `${line.speaker}-${digest}.wav`;
  const path = join(output, file);
  if (!existsSync(path)) {
    const phonemes = await englishPhonemes(line.text, accents.get(voice) as 'en-us' | 'en-gb', phonemize);
    const { input_ids } = tokenizer(phonemes, { truncation: true }) as { input_ids: Tensor };
    const vectors = await styleOf(voice);
    // Kokoro's voice files hold a style per phoneme count; the line's own count picks it.
    const tokens = Math.min(Math.max((input_ids.dims.at(-1) ?? 2) - 2, 0), 509);
    const style = new Tensor('float32', vectors.slice(tokens * STYLE_DIM, tokens * STYLE_DIM + STYLE_DIM), [
      1,
      STYLE_DIM,
    ]);
    const { waveform } = (await model({ input_ids, style, speed: new Tensor('float32', [1], [1]) })) as {
      waveform: Tensor;
    };
    writeFileSync(path, wav(waveform.data as Float32Array));
  }
  clips.push({ speaker: line.speaker, text: line.text, file, voice });
  if (index % 50 === 0) console.log(`${index}/${lines.length} ${file}`);
}

const bank = {
  model: REPO,
  licence: 'Apache-2.0',
  sampleRate: SAMPLE_RATE,
  voices: Object.fromEntries(cast),
  clips,
};
writeFileSync(join(output, 'clips.json'), JSON.stringify(bank));
console.log(`wrote ${clips.length} clips to ${output}; encode them with encode_bank.py`);
