/// <reference lib="webworker" />
/*
 * TinyASR (Telegram) speech recognition, run entirely in this worker. The engine is a small
 * WebAssembly build of the TinyASR C library (single-threaded, SIMD128); the model is a quantized
 * INT4 pack (.tzf.gz, 30-38 MB) per language group plus a Silero VAD file, all downloaded once
 * through offline/resumableDownload.ts into the Cache API and kept offline.
 *
 * Unlike Bark (English only, ONNX), TinyASR covers every language the app teaches and runs as a
 * plain WASM module with no ONNX runtime. The recognizer feeds one complete utterance at a time
 * (segmented by tinyAsrRecognizer.ts) and gets the transcript back.
 */
import { serveWorker, type Call } from '#lib/workers/protocol.js';
import { resumableDownload } from '#lib/offline/resumableDownload.js';

const HF = 'https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models';
const VAD_FILE = 'silero_vad.onnx.gz';
export const TINYASR_CACHE = 'tinyasr-models-v1';
// The WASM engine is served by this app (static/tinyasr/); cached alongside the models.
const WASM_RELAXED = '/tinyasr/tinyasr-relaxed.wasm';
const WASM_PLAIN = '/tinyasr/tinyasr.wasm';

export type LoadProgress = { loaded: number; total: number };
export type TinyAsrProtocol = {
  /** Downloads (once) and loads the WASM engine plus the model pack for one language. */
  load: Call<{ file: string }, void, LoadProgress>;
  /** Transcribes a mono PCM utterance (any sample rate) in the given language. */
  transcribe: Call<{ file: string; lang: string; pcm: Float32Array; sampleRate: number }, { text: string }>;
};

type Wasm = WebAssembly.Exports & {
  memory: WebAssembly.Memory;
  tinyasr_alloc: (n: number) => number;
  tinyasr_dealloc: (p: number, n: number) => void;
  tinyasr_load: (asr: number, asrLen: number, vad: number, vadLen: number, err: number, errLen: number) => number;
  tinyasr_free?: (m: number) => void;
  tinyasr_file_new: (m: number, lang: number, beam: number, err: number, errLen: number) => number;
  tinyasr_file_push: (f: number, pcm: number, n: number) => void;
  tinyasr_file_finish: (f: number) => void;
  tinyasr_file_next: (f: number) => number;
  tinyasr_file_free: (f: number) => void;
};

let wasm: Wasm | null = null;
let wasmLoading: Promise<Wasm> | null = null;
let vad: Uint8Array | null = null;
// The loaded model handle, and which pack file it came from.
let model: { file: string; handle: number } | null = null;
let modelLoading: { file: string; promise: Promise<{ file: string; handle: number }> } | null = null;

function mem(): Uint8Array {
  return new Uint8Array((wasm as Wasm).memory.buffer);
}

function readCString(ptr: number): string {
  if (!ptr) return '';
  const m = mem();
  let end = ptr;
  while (m[end]) end += 1;
  return new TextDecoder().decode(m.slice(ptr, end));
}

function put(bytes: Uint8Array): [number, number] {
  const w = wasm as Wasm;
  const ptr = w.tinyasr_alloc(bytes.length);
  mem().set(bytes, ptr);
  return [ptr, bytes.length];
}

function freeBuf([ptr, len]: [number, number]) {
  (wasm as Wasm).tinyasr_dealloc(ptr, len);
}

function putCString(value: string): [number, number] {
  return put(new TextEncoder().encode(value + '\0'));
}

function withPcm(samples: Float32Array, fn: (ptr: number) => void) {
  const w = wasm as Wasm;
  const ptr = w.tinyasr_alloc(samples.length * 4);
  new Float32Array(w.memory.buffer, ptr, samples.length).set(samples);
  try {
    fn(ptr);
  } finally {
    w.tinyasr_dealloc(ptr, samples.length * 4);
  }
}

async function gunzip(bytes: Uint8Array): Promise<Uint8Array> {
  const head = bytes.subarray(0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return bytes;
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function fetchWasm(): Promise<ArrayBuffer> {
  // The relaxed-SIMD build is smaller and faster; fall back to the plain one.
  for (const url of [WASM_RELAXED, WASM_PLAIN]) {
    try {
      const res = await fetch(url, { cache: 'force-cache' });
      if (!res.ok) continue;
      const bytes = await res.arrayBuffer();
      if (WebAssembly.validate(bytes)) return bytes;
    } catch {
      /* try the next build */
    }
  }
  throw new Error('TinyASR WebAssembly engine could not be loaded');
}

async function ensureWasm(): Promise<Wasm> {
  if (wasm) return wasm;
  if (wasmLoading) return wasmLoading;
  wasmLoading = (async () => {
    const bytes = await fetchWasm();
    const instance = new WebAssembly.Instance(new WebAssembly.Module(bytes), {
      env: { now: () => performance.now() / 1000 },
    });
    wasm = instance.exports as Wasm;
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
  if (modelLoading?.file === file) return modelLoading.promise;

  const promise = (async () => {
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
    const track = (name: string) => (loaded: number, total: number) => {
      sizes.set(name, { loaded, total });
      report();
    };

    if (!vad) {
      const gz = await resumableDownload(`${HF}/${VAD_FILE}`, TINYASR_CACHE, track(VAD_FILE));
      vad = await gunzip(gz);
    }
    const modelGz = await resumableDownload(`${HF}/${file}`, TINYASR_CACHE, track(file));
    const asr = await gunzip(modelGz);

    // A different pack was loaded before: free it.
    if (model) {
      if (w.tinyasr_free) w.tinyasr_free(model.handle);
      model = null;
    }

    const asrBuf = put(asr);
    const vadBuf = put(vad);
    const err = w.tinyasr_alloc(512);
    mem()[err] = 0;
    const handle = w.tinyasr_load(asrBuf[0], asrBuf[1], vadBuf[0], vadBuf[1], err, 512);
    const message = readCString(err);
    w.tinyasr_dealloc(err, 512);
    freeBuf(asrBuf);
    freeBuf(vadBuf);
    if (!handle) throw new Error(message || `Could not load ${file}`);
    model = { file, handle };
    return model;
  })();

  modelLoading = { file, promise };
  promise.catch(() => {
    if (modelLoading?.promise === promise) modelLoading = null;
  });
  return promise;
}

function resampleTo16k(pcm: Float32Array, sampleRate: number): Float32Array {
  if (sampleRate === 16000) return pcm;
  const length = Math.max(1, Math.round((pcm.length * 16000) / sampleRate));
  const out = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    const src = (i * sampleRate) / 16000;
    const lo = Math.floor(src);
    const hi = Math.min(pcm.length - 1, lo + 1);
    const t = src - lo;
    out[i] = (pcm[lo] ?? 0) * (1 - t) + (pcm[hi] ?? 0) * t;
  }
  return out;
}

async function transcribe(file: string, lang: string, pcm: Float32Array, sampleRate: number): Promise<string> {
  const w = await ensureWasm();
  const loaded = await ensureModel(file, () => undefined);
  const audio = resampleTo16k(pcm, sampleRate);
  const langBuf = putCString(lang);
  const err = w.tinyasr_alloc(512);
  mem()[err] = 0;
  const session = w.tinyasr_file_new(loaded.handle, langBuf[0], 1, err, 512);
  const message = readCString(err);
  w.tinyasr_dealloc(err, 512);
  freeBuf(langBuf);
  if (!session) throw new Error(message || 'Could not start TinyASR recognition');

  try {
    // Feed in chunks (80k samples = 5s at 16kHz), like the web demo.
    const chunkSize = 80000;
    for (let offset = 0; offset < audio.length; offset += chunkSize) {
      const chunk = audio.subarray(offset, Math.min(offset + chunkSize, audio.length));
      withPcm(chunk, (ptr) => w.tinyasr_file_push(session, ptr, chunk.length));
      // Drain intermediate results (we don't need them, but the API expects it).
      while (w.tinyasr_file_next(session)) {
        /* drain */
      }
    }
    w.tinyasr_file_finish(session);

    const words: string[] = [];
    for (;;) {
      const ptr = w.tinyasr_file_next(session);
      if (!ptr) break;
      const json = readCString(ptr);
      if (!json) continue;
      try {
        const items = JSON.parse(json) as Array<{ text?: string; join?: boolean }>;
        for (const item of items) {
          if (!item.text) continue;
          if (item.text === '\n' || item.text === '\n\n') {
            if (words.length && !words[words.length - 1]!.endsWith(' ')) words.push(' ');
            continue;
          }
          const needsSpace = words.length > 0 && !item.join && !words[words.length - 1]!.endsWith(' ');
          words.push((needsSpace ? ' ' : '') + item.text);
        }
      } catch {
        /* ignore malformed chunk */
      }
    }
    return words.join('').trim();
  } finally {
    w.tinyasr_file_free(session);
  }
}

serveWorker<TinyAsrProtocol>(self, {
  async load({ file }, { update }) {
    await ensureWasm();
    await ensureModel(file, update);
  },
  async transcribe({ file, lang, pcm, sampleRate }) {
    return { text: await transcribe(file, lang, pcm, sampleRate) };
  },
});
