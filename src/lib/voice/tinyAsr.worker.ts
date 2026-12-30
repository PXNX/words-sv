/// <reference lib="webworker" />
/*
 * TinyASR (Telegram) speech recognition, run entirely in this worker. The engine is a small
 * WebAssembly build of the TinyASR C library (single-threaded, SIMD128); the model is a quantized
 * INT4 pack (.tzf.gz, 30-39 MB) per language group plus a Silero VAD file. All downloads go
 * through offline/resumableDownload.ts into the Cache API under the pinned Hugging Face revision
 * (voice/tinyAsrFiles.ts), so a broken connection resumes and the engine works offline afterwards.
 *
 * Calls are serialized here because serveWorker runs concurrent handlers and TinyASR model packs
 * share one WASM linear memory (loading a different pack frees the previous model handle). The
 * client (voice/tinyAsr.ts) also tracks which pack is loaded, so a language switch never transcribes
 * with a model that was freed or replaced.
 */
import { serveWorker, type Call } from '#lib/workers/protocol.js';
import { resumableDownload } from '#lib/offline/resumableDownload.js';
import { TINYASR_CACHE, TINYASR_WASM_FILES, tinyAsrModelUrl, tinyAsrVadUrl } from './tinyAsrFiles.js';
import {
  freeTinyAsrModel,
  instantiateTinyAsr,
  loadTinyAsrModel,
  transcribeTinyAsrText,
  type TinyAsrWasm,
} from './tinyAsrCore.js';
import { resampleTo16k } from './tinyAsrAudio.js';

export type LoadProgress = { loaded: number; total: number };
export type TinyAsrProtocol = {
  /** Downloads (once) and loads the WASM engine plus the model pack for one language. */
  load: Call<{ file: string }, void, LoadProgress>;
  /** Transcribes a mono PCM utterance (any sample rate) in the given language. */
  transcribe: Call<{ file: string; lang: string; pcm: Float32Array; sampleRate: number }, { text: string }>;
};

let wasm: TinyAsrWasm | null = null;
let wasmLoading: Promise<TinyAsrWasm> | null = null;
let vad: Uint8Array | null = null;
// The loaded model handle, and which pack file it came from.
let model: { file: string; handle: number } | null = null;

async function gunzip(bytes: Uint8Array): Promise<Uint8Array> {
  const head = bytes.subarray(0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return bytes;
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function fetchWasm(): Promise<ArrayBuffer> {
  // The relaxed-SIMD build is smaller and faster; fall back to the plain one.
  for (const build of TINYASR_WASM_FILES) {
    try {
      const res = await fetch(build.path, { cache: 'force-cache' });
      if (!res.ok) continue;
      const bytes = await res.arrayBuffer();
      if (WebAssembly.validate(bytes)) return bytes;
    } catch {
      /* try the next build */
    }
  }
  throw new Error('TinyASR WebAssembly engine could not be loaded');
}

async function ensureWasm(): Promise<TinyAsrWasm> {
  if (wasm) return wasm;
  if (wasmLoading) return wasmLoading;
  wasmLoading = (async () => {
    const bytes = await fetchWasm();
    wasm = instantiateTinyAsr(bytes);
    return wasm;
  })();
  wasmLoading.catch(() => (wasmLoading = null));
  return wasmLoading;
}

async function ensureModel(
  file: string,
  onProgress: (p: LoadProgress) => void,
): Promise<{ file: string; handle: number }> {
  if (model?.file === file) return model;
  const w = await ensureWasm();

  // One combined progress bar across the VAD and the model pack.
  const sizes = new Map<string, { loaded: number; total: number }>();
  const report = () => {
    let loaded = 0;
    let total = 0;
    for (const entry of sizes.values()) {
      loaded += entry.loaded;
      total += entry.total;
    }
    onProgress({ loaded, total });
  };
  const track = (url: string) => (loaded: number, total: number) => {
    sizes.set(url, { loaded, total });
    report();
  };

  if (!vad) {
    const vadGz = await resumableDownload(tinyAsrVadUrl(), TINYASR_CACHE, track('vad'));
    vad = await gunzip(vadGz);
  }
  const modelGz = await resumableDownload(tinyAsrModelUrl(file), TINYASR_CACHE, track(file));
  const asr = await gunzip(modelGz);

  // A different pack was loaded before: free it before loading the new one.
  if (model) {
    freeTinyAsrModel(w, model.handle);
    model = null;
  }
  const loaded = loadTinyAsrModel(w, asr, vad);
  model = { file, handle: loaded.handle };
  return model;
}

async function transcribe(file: string, lang: string, pcm: Float32Array, sampleRate: number): Promise<string> {
  const w = await ensureWasm();
  const loaded = await ensureModel(file, () => undefined);
  const audio = resampleTo16k(pcm, sampleRate);
  return transcribeTinyAsrText(w, loaded.handle, lang, audio);
}

// serveWorker handles requests concurrently; TinyASR calls must not overlap because loading a
// pack frees the previous model handle in the shared WASM memory.
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

serveWorker<TinyAsrProtocol>(self, {
  async load({ file }, { update }) {
    await exclusive(() => ensureModel(file, update));
  },
  transcribe({ file, lang, pcm, sampleRate }) {
    return exclusive(async () => ({ text: await transcribe(file, lang, pcm, sampleRate) }));
  },
});
