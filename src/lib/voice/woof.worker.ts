/// <reference lib="webworker" />
/*
 * Woof text-to-speech (Conway Research's Underdog Woof, English, two voices), run entirely in
 * this worker on onnxruntime-web: a speech transformer that writes one 32-value latent frame at a
 * time (prefill, then step, 25 frames a second) and an audio decoder that turns the latents into
 * 24 kHz mono audio. The text side is woofText.ts, the noise woofRandom.ts, the voice file
 * woofVoices.ts; this file moves tensors between the three graphs.
 *
 * The four model files download once through offline/resumableDownload.ts into the Cache API and
 * stay offline. Weights: Underdog Non-Commercial 1.0 (see docs/voice-engines.md).
 */
import * as ort from 'onnxruntime-web/webgpu';
import { serveWorker, type Call } from '#lib/workers/protocol.js';
import { resumableDownload } from '#lib/offline/resumableDownload.js';
import { configureOnnxRuntime, onnxRuntimeFor, type OnnxRuntime } from './onnxRuntime.js';
import { encodeWoofText, normalizeWoofText, splitWoofText } from './woofText.js';
import { WoofRandom } from './woofRandom.js';
import { parseWoofVoices } from './woofVoices.js';

const REPO = 'https://huggingface.co/masterofaudio2077/underdog-woof-onnx/resolve/main';
export const WOOF_CACHE = 'woof-models-v1';
const FILES = ['woof_speech_prefill.onnx', 'woof_speech_step.onnx', 'woof_decoder.onnx', 'voices.npz'] as const;

const SAMPLE_RATE = 24000;
const MAX_FRAMES = 750;
const TEMPERATURE = 0.5;
const EOS = 0.9;
// A take is bad when more than 9.5 % of a second per character is silence-free audio, or when it
// hits the frame cap, or when it stalls (a long silence inside it); it is redrawn up to three times.
const MAX_SECONDS_PER_CHAR = 0.095;
const STALL_SECONDS = 1.0;
const RETRIES = 3;
// The decoder's input is the latent rescaled by the per-dimension mean and deviation of the
// training latents (woof_onnx.py).
const LATENT_MEAN = [
  0.4857969880104065, -1.0725250244140625, 0.5850206613540649, -0.13728125393390656, 0.5016433596611023,
  -0.3042663037776947, 0.1847950667142868, 0.14063118398189545, -0.4038983881473541, 0.18298883736133575,
  -0.08649221807718277, -0.4048330783843994, -0.10749616473913193, -0.12518122792243958, -0.06985720992088318,
  -0.018991950899362564, 0.28075501322746277, -0.6061717867851257, 0.08033270388841629, -0.23967964947223663,
  0.054123591631650925, 0.4675047695636749, 0.07240746915340424, 0.058458223938941956, 0.4800559878349304,
  -0.1568017601966858, 0.8914600014686584, 0.282626211643219, 0.07321133464574814, 0.6740149855613708,
  -0.36055225133895874, -0.0693909078836441,
];
const LATENT_STD = [
  2.0046606063842773, 2.3769564628601074, 1.9776958227157593, 1.8386601209640503, 2.4157004356384277,
  2.1760377883911133, 1.760450839996338, 1.711572527885437, 2.0232181549072266, 2.4349942207336426, 2.2532594203948975,
  2.3552520275115967, 2.6208648681640625, 2.261420249938965, 2.2668721675872803, 2.3264880180358887, 2.3153529167175293,
  2.5126020908355713, 1.8582557439804077, 2.177737236022949, 1.9149726629257202, 2.4584591388702393, 2.318711757659912,
  2.588503837585449, 2.19097638130188, 2.408210515975952, 2.5140762329101562, 2.746525287628174, 2.3662056922912598,
  2.3132338523864746, 2.3696658611297607, 2.583940267562866,
];

export type LoadProgress = { loaded: number; total: number };
export type WoofProtocol = {
  load: Call<{ onnx?: OnnxRuntime }, void, LoadProgress>;
  speak: Call<{ text: string; voice: string; seed?: number }, { pcm: Float32Array; sampleRate: number }, LoadProgress>;
};

type Loaded = {
  prefill: ort.InferenceSession;
  step: ort.InferenceSession;
  decoder: ort.InferenceSession;
  voices: Record<string, Float32Array>;
};

let loading: Promise<Loaded> | null = null;

async function load(onProgress: (progress: LoadProgress) => void, onnx?: OnnxRuntime): Promise<Loaded> {
  if (loading) return loading;
  configureOnnxRuntime(onnxRuntimeFor(false, onnx));
  const files = new Map<string, { loaded: number; total: number }>();
  const report = () => {
    let loaded = 0;
    let total = 0;
    for (const file of files.values()) {
      loaded += file.loaded;
      total += file.total;
    }
    onProgress({ loaded, total });
  };
  loading = (async () => {
    const bytes = new Map<string, Uint8Array>();
    for (const name of FILES) {
      bytes.set(
        name,
        await resumableDownload(`${REPO}/${name}`, WOOF_CACHE, (loaded, total) => {
          files.set(name, { loaded, total });
          report();
        }),
      );
    }
    const session = (name: string) =>
      ort.InferenceSession.create(bytes.get(name)!, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return {
      prefill: await session('woof_speech_prefill.onnx'),
      step: await session('woof_speech_step.onnx'),
      decoder: await session('woof_decoder.onnx'),
      voices: await parseWoofVoices(bytes.get('voices.npz')!),
    };
  })();
  loading.catch(() => (loading = null));
  return loading;
}

/** Longest run of near-silence between the first and last voiced 40 ms frame, in seconds. */
function stallSeconds(wav: Float32Array): number {
  const hop = 960;
  const frames = Math.floor(wav.length / hop);
  if (frames < 3) return 0;
  const quiet: boolean[] = [];
  for (let frame = 0; frame < frames; frame += 1) {
    let energy = 0;
    for (let i = frame * hop; i < (frame + 1) * hop; i += 1) energy += wav[i]! * wav[i]!;
    quiet.push(20 * Math.log10(Math.sqrt(energy / hop) + 1e-9) < -50);
  }
  const voiced = quiet.flatMap((isQuiet, index) => (isQuiet ? [] : [index]));
  if (voiced.length < 2) return 0;
  let longest = 0;
  let run = 0;
  for (let frame = voiced[0]!; frame <= voiced.at(-1)!; frame += 1) {
    run = quiet[frame] ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return (longest * hop) / SAMPLE_RATE;
}

async function latents(models: Loaded, text: string, voice: Float32Array, random: WoofRandom): Promise<Float32Array[]> {
  const ids = encodeWoofText(text);
  const out = await models.prefill.run({
    ids: new ort.Tensor('int64', BigInt64Array.from(ids.map((id) => BigInt(id))), [ids.length]),
    voice: new ort.Tensor('float32', voice, [16, 448]),
  });
  let s = out.s as ort.Tensor;
  let kv = out.kv as ort.Tensor;
  let eosLogit = Number((out.e as ort.Tensor).data[0]);
  const eosThreshold = Math.log(EOS / (1 - EOS));
  const collected: Float32Array[] = [];
  for (let frame = 0; frame < MAX_FRAMES; frame += 1) {
    if (frame > 3 && eosLogit > eosThreshold) break;
    const noise = random.randn(32).map((value) => value * TEMPERATURE);
    const stepped = await models.step.run({ s, kv, noise: new ort.Tensor('float32', noise, [32]) });
    collected.push((stepped.z as ort.Tensor).data as Float32Array);
    s = stepped.s2 as ort.Tensor;
    eosLogit = Number((stepped.e2 as ort.Tensor).data[0]);
    kv = stepped.kv2 as ort.Tensor;
  }
  return collected;
}

async function decode(models: Loaded, frames: Float32Array[]): Promise<Float32Array> {
  const input = new Float32Array(frames.length * 32);
  for (let t = 0; t < frames.length; t += 1) {
    for (let d = 0; d < 32; d += 1) input[t * 32 + d] = frames[t]![d]! * LATENT_STD[d]! + LATENT_MEAN[d]!;
  }
  const out = await models.decoder.run({ lat: new ort.Tensor('float32', input, [frames.length, 32]) });
  return (out.wav as ort.Tensor).data as Float32Array;
}

/** One piece, redrawn while the take is bad (runaway length, a stall inside it), best kept. */
async function take(models: Loaded, text: string, voice: Float32Array, random: WoofRandom): Promise<Float32Array> {
  let best: { score: [number, number, number]; wav: Float32Array } | null = null;
  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    const frames = await latents(models, text, voice, random);
    const wav = await decode(models, frames);
    const stall = stallSeconds(wav);
    const secondsPerChar = wav.length / SAMPLE_RATE / Math.max(1, text.length);
    const bad =
      (stall >= STALL_SECONDS ? 1 : 0) + (secondsPerChar > MAX_SECONDS_PER_CHAR || frames.length >= MAX_FRAMES ? 1 : 0);
    const score: [number, number, number] = [bad, stall, secondsPerChar];
    const better =
      !best ||
      score[0] < best.score[0] ||
      (score[0] === best.score[0] &&
        (score[1] < best.score[1] || (score[1] === best.score[1] && score[2] < best.score[2])));
    if (better) best = { score, wav };
    if (!bad) break;
  }
  return best!.wav;
}

async function speak(models: Loaded, text: string, voiceName: string, seed?: number) {
  const voice = models.voices[voiceName] ?? models.voices.juno!;
  const pieces = splitWoofText(normalizeWoofText(text));
  if (!pieces.length) return new Float32Array(0);
  // One noise stream for the whole line, as the reference runtime seeds once per call.
  const random = new WoofRandom(seed ?? Math.floor(Math.random() * 2 ** 31));
  const waves = [];
  for (const piece of pieces) waves.push(await take(models, piece, voice, random));
  const pcm = new Float32Array(waves.reduce((sum, wave) => sum + wave.length, 0));
  let offset = 0;
  for (const wave of waves) {
    pcm.set(wave, offset);
    offset += wave.length;
  }
  return pcm;
}

serveWorker<WoofProtocol>(self, {
  async load({ onnx }, { update }) {
    await load(update, onnx);
  },
  async speak({ text, voice, seed }, { update, transfer }) {
    const models = await load(update);
    const pcm = await speak(models, text, voice, seed);
    transfer(pcm.buffer);
    return { pcm, sampleRate: SAMPLE_RATE };
  },
});
