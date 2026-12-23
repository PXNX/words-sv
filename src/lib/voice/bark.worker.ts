/// <reference lib="webworker" />
/*
 * Bark speech recognition (Conway Research's Underdog Bark 3.0), run entirely in this worker on
 * onnxruntime-web: a NeMo FastConformer encoder, an LSTM prediction network and a TDT joiner, as
 * converted for sherpa-onnx (velddev/Underdog-Bark-3.0-sherpa-onnx, CC-BY-4.0). English only.
 *
 * The four model files download once through offline/resumableDownload.ts (a broken connection
 * resumes where it stopped) into the Cache API, then stay offline. Features and decoding are in
 * barkFeatures.ts and barkTransducer.ts; this file only moves bytes between the sessions.
 */
import * as ort from 'onnxruntime-web/webgpu';
import { serveWorker, type Call } from '#lib/workers/protocol.js';
import { resumableDownload } from '#lib/offline/resumableDownload.js';
import { configureOnnxRuntime, onnxRuntimeFor, type OnnxRuntime } from './onnxRuntime.js';
import {
  BARK_FEATURES,
  BARK_SAMPLE_RATE,
  barkEncoderInput,
  barkFeatures,
  decodeBarkTokens,
  parseBarkTokens,
  resampleToBark,
} from './barkFeatures.js';
import { greedyTdtDecode } from './barkTransducer.js';

const REPO = 'https://huggingface.co/velddev/Underdog-Bark-3.0-sherpa-onnx/resolve/main';
export const BARK_CACHE = 'bark-models-v1';
const FILES = ['encoder.int8.onnx', 'decoder.int8.onnx', 'joiner.int8.onnx', 'tokens.txt'] as const;

export type LoadProgress = { loaded: number; total: number };
export type BarkProtocol = {
  load: Call<{ onnx?: OnnxRuntime }, void, LoadProgress>;
  transcribe: Call<{ pcm: Float32Array; sampleRate: number }, { text: string }>;
};

type Loaded = {
  encoder: ort.InferenceSession;
  decoder: ort.InferenceSession;
  joiner: ort.InferenceSession;
  tokens: string[];
  /** Duration classes after the token logits (0..n-1 subsampled frames). */
  durations: number;
};

let loading: Promise<Loaded> | null = null;

// One progress bar for all four files: each file's byte count is kept and summed.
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
        await resumableDownload(`${REPO}/${name}`, BARK_CACHE, (loaded, total) => {
          files.set(name, { loaded, total });
          report();
        }),
      );
    }
    const session = (name: string) =>
      ort.InferenceSession.create(bytes.get(name)!, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    const encoder = await session('encoder.int8.onnx');
    const decoder = await session('decoder.int8.onnx');
    const joiner = await session('joiner.int8.onnx');
    const tokens = parseBarkTokens(new TextDecoder().decode(bytes.get('tokens.txt')));
    // The joiner's last dimension is the vocabulary plus one logit per duration class.
    const probe = await joiner.run({
      encoder_outputs: new ort.Tensor('float32', new Float32Array(1024), [1, 1024, 1]),
      decoder_outputs: new ort.Tensor('float32', new Float32Array(PRED_HIDDEN), [1, PRED_HIDDEN, 1]),
    });
    const durations = (probe.outputs as ort.Tensor).dims.at(-1)! - tokens.length;
    return { encoder, decoder, joiner, tokens, durations };
  })();
  loading.catch(() => (loading = null));
  return loading;
}

// 640 decoder state values per layer; the model has two layers over two state tensors.
const PRED_HIDDEN = 640;
const PRED_LAYERS = 2;

async function transcribe(models: Loaded, pcm: Float32Array, sampleRate: number): Promise<string> {
  const audio = resampleToBark(pcm, sampleRate);
  // The model was evaluated with a quarter second of silence before each utterance.
  const padded = new Float32Array(audio.length + BARK_SAMPLE_RATE / 4);
  padded.set(audio, BARK_SAMPLE_RATE / 4);
  const { data, frames } = barkFeatures(padded);
  if (frames === 0) return '';
  const encoded = await models.encoder.run({
    audio_signal: new ort.Tensor('float32', barkEncoderInput(data, frames), [1, BARK_FEATURES, frames]),
    length: new ort.Tensor('int64', BigInt64Array.from([BigInt(frames)]), [1]),
  });
  const encoderOut = encoded.outputs as ort.Tensor;
  const rows = Number((encoded.encoded_lengths as ort.Tensor).data![0]!);
  const cols = encoderOut.dims[1]!;
  const encoderData = encoderOut.data as Float32Array;

  const zeroStates = () => [
    new ort.Tensor('float32', new Float32Array(PRED_LAYERS * PRED_HIDDEN), [PRED_LAYERS, 1, PRED_HIDDEN]),
    new ort.Tensor('float32', new Float32Array(PRED_LAYERS * PRED_HIDDEN), [PRED_LAYERS, 1, PRED_HIDDEN]),
  ];
  let states: ort.Tensor[] = zeroStates();
  const runDecoder = async (token: number) => {
    const out = await models.decoder.run({
      targets: new ort.Tensor('int32', Int32Array.from([token]), [1, 1]),
      target_length: new ort.Tensor('int32', Int32Array.from([1]), [1]),
      'states.1': states[0]!,
      'states.2': states[1]!,
    });
    states = [out.states as ort.Tensor, out['states.2_out'] as ort.Tensor];
    return (out.outputs as ort.Tensor).data as Float32Array;
  };

  const vocab = models.tokens.length;
  const ids = await greedyTdtDecode(
    {
      vocab,
      durations: models.durations,
      start: () => runDecoder(vocab - 1),
      step: runDecoder,
      join: async (frame, decoder) => {
        const out = await models.joiner.run({
          encoder_outputs: new ort.Tensor('float32', frame, [1, frame.length, 1]),
          decoder_outputs: new ort.Tensor('float32', decoder, [1, decoder.length, 1]),
        });
        return (out.outputs as ort.Tensor).data as Float32Array;
      },
    },
    rows,
    // The encoder output is [1, dim, T]; one frame is one value per channel.
    (t) => {
      const frame = new Float32Array(cols);
      for (let c = 0; c < cols; c += 1) frame[c] = encoderData[c * rows + t]!;
      return frame;
    },
  );
  return decodeBarkTokens(ids, models.tokens);
}

serveWorker<BarkProtocol>(self, {
  async load({ onnx }, { update }) {
    await load(update, onnx);
  },
  async transcribe({ pcm, sampleRate }) {
    const models = await load(() => undefined);
    return { text: await transcribe(models, pcm, sampleRate) };
  },
});
