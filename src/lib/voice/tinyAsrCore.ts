/*
 * The TinyASR WASM engine behind one small typed surface, shared by tinyAsr.worker.ts and
 * scripts/tinyasr.ts. The C ABI and memory rules come from tinyasr.h: allocate buffers with
 * tinyasr_alloc, pass pointers and lengths, read UTF-8 JSON strings that the engine owns until the
 * next call on that object, and free model/session objects when done.
 *
 * The upstream web demo instantiates the single-threaded build with only `env.now` imported;
 * that is what instantiateTinyAsr() does. Multi-threaded builds need cross-origin isolation and a
 * shared memory and are deliberately not used here (see docs/voice-engines.md).
 */
import { TINYASR_API_VERSION } from './tinyAsrFiles.js';
import { joinTinyAsrWords, parseTinyAsrWords, type TinyAsrWord } from './tinyAsrText.js';

export type TinyAsrWasm = {
  memory: WebAssembly.Memory;
  tinyasr_version: () => number;
  tinyasr_alloc: (size: number) => number;
  tinyasr_dealloc: (ptr: number, size: number) => void;
  tinyasr_load: (asr: number, asrLen: number, vad: number, vadLen: number, err: number, errLen: number) => number;
  tinyasr_free: (model: number) => void;
  tinyasr_lang_count: (model: number) => number;
  tinyasr_lang: (model: number, index: number) => number;
  tinyasr_file_new: (model: number, lang: number, beam: number, err: number, errLen: number) => number;
  tinyasr_file_push: (file: number, pcm: number, n: number) => void;
  tinyasr_file_finish: (file: number) => void;
  tinyasr_file_next: (file: number) => number;
  tinyasr_file_free: (file: number) => void;
};

const REQUIRED_EXPORTS = [
  'memory',
  'tinyasr_version',
  'tinyasr_alloc',
  'tinyasr_dealloc',
  'tinyasr_load',
  'tinyasr_free',
  'tinyasr_lang_count',
  'tinyasr_lang',
  'tinyasr_file_new',
  'tinyasr_file_push',
  'tinyasr_file_finish',
  'tinyasr_file_next',
  'tinyasr_file_free',
] as const;

export function instantiateTinyAsr(bytes: BufferSource): TinyAsrWasm {
  const module = new WebAssembly.Module(bytes);
  const instance = new WebAssembly.Instance(module, {
    env: { now: () => performance.now() / 1000 },
  });
  const exports = instance.exports as Record<string, unknown>;
  for (const name of REQUIRED_EXPORTS) {
    if (name === 'memory' ? !(exports.memory instanceof WebAssembly.Memory) : typeof exports[name] !== 'function')
      throw new Error(`TinyASR WASM is missing ${name}`);
  }
  const wasm = exports as unknown as TinyAsrWasm;
  const version = wasm.tinyasr_version();
  if (version !== TINYASR_API_VERSION)
    throw new Error(`TinyASR WASM version ${version} does not match expected ${TINYASR_API_VERSION}`);
  return wasm;
}

function memory(wasm: TinyAsrWasm): Uint8Array {
  return new Uint8Array(wasm.memory.buffer);
}

function readString(wasm: TinyAsrWasm, ptr: number): string {
  if (!ptr) return '';
  const view = memory(wasm);
  let end = ptr;
  while (view[end]) end += 1;
  return new TextDecoder().decode(view.slice(ptr, end));
}

function writeBytes(wasm: TinyAsrWasm, bytes: Uint8Array): number {
  const ptr = wasm.tinyasr_alloc(bytes.length);
  memory(wasm).set(bytes, ptr);
  return ptr;
}

function writeString(wasm: TinyAsrWasm, value: string): number {
  return writeBytes(wasm, new TextEncoder().encode(`${value}\0`));
}

function withPcm(wasm: TinyAsrWasm, samples: Float32Array, run: (ptr: number) => void): void {
  const ptr = wasm.tinyasr_alloc(samples.length * 4);
  new Float32Array(wasm.memory.buffer, ptr, samples.length).set(samples);
  try {
    run(ptr);
  } finally {
    wasm.tinyasr_dealloc(ptr, samples.length * 4);
  }
}

export type TinyAsrLoadedModel = {
  handle: number;
  languages: string[];
};

/** Copies the uncompressed .tzf model and the Silero VAD into WASM memory and loads them. */
export function loadTinyAsrModel(wasm: TinyAsrWasm, asr: Uint8Array, vad: Uint8Array): TinyAsrLoadedModel {
  const asrPtr = writeBytes(wasm, asr);
  const vadPtr = writeBytes(wasm, vad);
  const err = wasm.tinyasr_alloc(512);
  memory(wasm)[err] = 0;
  const handle = wasm.tinyasr_load(asrPtr, asr.length, vadPtr, vad.length, err, 512);
  const message = readString(wasm, err);
  wasm.tinyasr_dealloc(err, 512);
  wasm.tinyasr_dealloc(asrPtr, asr.length);
  wasm.tinyasr_dealloc(vadPtr, vad.length);
  if (!handle) throw new Error(message || 'Could not load the TinyASR model');
  const languages: string[] = [];
  const count = wasm.tinyasr_lang_count(handle);
  for (let index = 0; index < count; index += 1) languages.push(readString(wasm, wasm.tinyasr_lang(handle, index)));
  return { handle, languages };
}

export function freeTinyAsrModel(wasm: TinyAsrWasm, handle: number): void {
  wasm.tinyasr_free(handle);
}

export type TranscribeOptions = {
  /** Greedy is 1, the library default is 4; the web demo uses 1 in WASM. */
  beam?: number;
  /** Samples per pushed chunk (80,000 = 5 s at 16 kHz, as in the web demo). */
  chunkSize?: number;
  onWords?: (words: readonly TinyAsrWord[]) => void;
};

/** Transcribes one 16 kHz mono utterance and returns every word piece the engine emits. */
export function transcribeTinyAsrPcm(
  wasm: TinyAsrWasm,
  model: number,
  lang: string,
  pcm: Float32Array,
  { beam = 1, chunkSize = 80000, onWords }: TranscribeOptions = {},
): TinyAsrWord[] {
  const langPtr = writeString(wasm, lang);
  const err = wasm.tinyasr_alloc(512);
  memory(wasm)[err] = 0;
  const session = wasm.tinyasr_file_new(model, langPtr, beam, err, 512);
  const message = readString(wasm, err);
  wasm.tinyasr_dealloc(err, 512);
  wasm.tinyasr_dealloc(langPtr, new TextEncoder().encode(`${lang}\0`).length);
  if (!session) throw new Error(message || 'Could not start TinyASR recognition');

  const words: TinyAsrWord[] = [];
  const drain = () => {
    for (;;) {
      const ptr = wasm.tinyasr_file_next(session);
      if (!ptr) break;
      const json = readString(wasm, ptr);
      if (!json) continue;
      const piece = parseTinyAsrWords(json);
      if (!piece.length) continue;
      words.push(...piece);
      onWords?.(piece);
    }
  };

  try {
    for (let offset = 0; offset < pcm.length; offset += chunkSize) {
      const chunk = pcm.subarray(offset, Math.min(offset + chunkSize, pcm.length));
      withPcm(wasm, chunk, (ptr) => wasm.tinyasr_file_push(session, ptr, chunk.length));
      drain();
    }
    wasm.tinyasr_file_finish(session);
    drain();
  } finally {
    wasm.tinyasr_file_free(session);
  }
  return words;
}

export function transcribeTinyAsrText(
  wasm: TinyAsrWasm,
  model: number,
  lang: string,
  pcm: Float32Array,
  options?: TranscribeOptions,
): string {
  return joinTinyAsrWords(transcribeTinyAsrPcm(wasm, model, lang, pcm, options));
}
