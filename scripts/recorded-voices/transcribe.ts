#!/usr/bin/env bun
/*
 * Transcribes WAV clips with Whisper (transformers.js), to score how clearly each
 * Kartoffel-TinyVoca voice speaks: render_kartoffel.py turns the scores into a voice ranking
 * (its --quality option). Lower character error rate = clearer voice.
 *
 *   bun scripts/recorded-voices/transcribe.ts /tmp/probes /tmp/transcripts.json
 *
 * Writes { <file name without .wav>: <transcript> }.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline } from '@huggingface/transformers';

// Mono 16-bit PCM WAV, as soundfile writes it, resampled to what Whisper expects.
function readWav(path: string, sampleRate = 16000) {
  const bytes = readFileSync(path);
  const rate = bytes.readUInt32LE(24);
  const samples = new Float32Array((bytes.length - 44) / 2);
  for (let index = 0; index < samples.length; index += 1) samples[index] = bytes.readInt16LE(44 + index * 2) / 32768;
  if (rate === sampleRate) return samples;
  const out = new Float32Array(Math.floor((samples.length * sampleRate) / rate));
  for (let index = 0; index < out.length; index += 1) {
    const at = (index * rate) / sampleRate;
    const low = Math.floor(at);
    const fraction = at - low;
    out[index] = samples[low]! * (1 - fraction) + (samples[low + 1] ?? samples[low]!) * fraction;
  }
  return out;
}

const [folder = '/tmp/probes', output = '/tmp/transcripts.json'] = process.argv.slice(2);
const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base');
const transcripts: Record<string, string> = {};
for (const file of readdirSync(folder)
  .filter((name) => name.endsWith('.wav'))
  .sort()) {
  const result = await asr(readWav(join(folder, file)), { language: 'german', task: 'transcribe' });
  transcripts[file.replace(/\.wav$/, '')] = result.text.trim();
  console.log(file, '=>', result.text.trim());
}
writeFileSync(output, JSON.stringify(transcripts, null, 1));
console.log(`wrote ${output}`);
