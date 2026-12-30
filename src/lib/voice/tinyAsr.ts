/*
 * TinyASR speech recognition (Telegram, quantized INT4), run on the learner's device in
 * tinyAsr.worker.ts. It covers every language the app teaches (one model pack per language group,
 * 30-39 MB, downloaded once from the pinned Hugging Face revision). The settings' recognition
 * choice picks it; speechRecognition.ts uses it when the learner chose it.
 */
import { createWorkerClient } from '#lib/workers/protocol.js';
import { releaseWhenIdle } from '#lib/workers/idleRelease.js';
import { confirmDownload } from '#lib/offline/downloadConsent.svelte.js';
import { m } from '#lib/paraglide/messages.js';
import { settings } from '#lib/state/settings.svelte.js';
import type { Language } from '#lib/data/vocabulary.js';
import { tinyAsrMissingBytesCached } from './tinyAsrFiles.js';
import { tinyAsrModelFor } from './tinyAsrModels.js';
import { clearTinyAsrProgress, setTinyAsrProgress } from './tinyAsrProgress.svelte.js';
import type { LoadProgress, TinyAsrProtocol } from './tinyAsr.worker.js';

export type { LoadProgress };

/** Loading includes a 32-39 MB download and gunzip, so allow slow connections a few minutes. */
export const TINYASR_LOAD_TIMEOUT_MS = 180_000;
export const TINYASR_TRANSCRIBE_TIMEOUT_MS = 60_000;

// A minimal WebAssembly module using v128 SIMD, checked once to reject browsers without SIMD.
const SIMD_PROBE = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 127, 3, 2, 1, 0, 7, 5, 1, 1, 102, 0, 0, 10, 25, 1, 23, 0, 253, 12, 1,
  0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0, 4, 0, 0, 0, 253, 27, 0, 11,
]);
let simdProbe: boolean | null = null;

function hasTinyAsrSimd(): boolean {
  if (simdProbe === null) {
    try {
      simdProbe = WebAssembly.validate(SIMD_PROBE);
    } catch {
      simdProbe = false;
    }
  }
  return simdProbe;
}

let loadedFile: string | null = null;
const loads = new Map<string, Promise<void>>();

function resetEngineState() {
  loadedFile = null;
  loads.clear();
}

const engine = releaseWhenIdle(
  createWorkerClient<TinyAsrProtocol>(
    () => new Worker(new URL('./tinyAsr.worker.ts', import.meta.url), { type: 'module' }),
    {
      // Any restart (crash, timeout, unload, idle release) drops the worker's loaded model.
      onRestart: resetEngineState,
      crashMessage: 'TinyASR worker crashed',
    },
  ),
  {
    // Keep the explicit idle release reset in step with the restart hook.
    onRelease: resetEngineState,
  },
);

export function tinyAsrSupported(): boolean {
  // ES module workers have no synchronous feature probe; browsers with Worker plus the APIs
  // below support the Vite-built module worker, and the SIMD probe rejects engines that cannot
  // run either pinned WASM build.
  return (
    typeof window !== 'undefined' &&
    'Worker' in window &&
    typeof WebAssembly !== 'undefined' &&
    typeof WebAssembly.validate === 'function' &&
    hasTinyAsrSimd() &&
    typeof DecompressionStream !== 'undefined' &&
    typeof caches !== 'undefined'
  );
}

async function loadPack(
  language: Language,
  onProgress?: (loaded: number, total: number) => void,
  options?: { confirm?: boolean },
): Promise<void> {
  const model = tinyAsrModelFor(language);
  const missing = await tinyAsrMissingBytesCached(model);
  if (missing > 0 && options?.confirm !== false) {
    const allowed = await confirmDownload(
      missing / 1_000_000,
      m.ai_recognition_tinyasr({}, { locale: settings.interfaceLocale }),
      { always: true },
    );
    if (!allowed) throw new Error('download-declined');
  }
  try {
    await engine.request(
      'load',
      { file: model.file },
      {
        onUpdate: ({ loaded, total }: LoadProgress) => {
          setTinyAsrProgress(language, loaded, total);
          onProgress?.(loaded, total);
        },
        timeoutMs: TINYASR_LOAD_TIMEOUT_MS,
      },
    );
    loadedFile = model.file;
  } finally {
    clearTinyAsrProgress(language);
  }
}

/**
 * Downloads (once) and loads the model pack for `language`; reports combined byte progress. Loads
 * are tracked per pack file, so concurrent calls for different languages each get their own load
 * instead of one language resolving with another language's pack. Pass `{ confirm: false }` only
 * when the caller already asked for consent itself.
 */
export function prepareTinyAsr(
  language: Language,
  onProgress?: (loaded: number, total: number) => void,
  options?: { confirm?: boolean },
): Promise<void> {
  const { file } = tinyAsrModelFor(language);
  if (loadedFile === file) return Promise.resolve();
  const running = loads.get(file);
  if (running) return running;
  const promise = loadPack(language, onProgress, options);
  loads.set(file, promise);
  const settle = () => {
    if (loads.get(file) === promise) loads.delete(file);
  };
  promise.then(settle, settle);
  return promise;
}

/** Transcribes a mono PCM utterance in `language`, loading the pack and reporting download progress. */
export async function transcribeTinyAsr(
  pcm: Float32Array,
  sampleRate: number,
  language: Language,
  onProgress?: (loaded: number, total: number) => void,
): Promise<string> {
  const { file, lang } = tinyAsrModelFor(language);
  await prepareTinyAsr(language, onProgress);
  // Copy so the caller keeps its array; the worker then receives the copy by transfer, not clone.
  const samples = pcm.slice();
  const { text } = await engine.request(
    'transcribe',
    { file, lang, pcm: samples, sampleRate },
    { timeoutMs: TINYASR_TRANSCRIBE_TIMEOUT_MS, transfer: [samples.buffer as ArrayBuffer] },
  );
  return text;
}

/** Stops the engine and forgets the loaded model (its files are being deleted). */
export function unloadTinyAsr(): void {
  loadedFile = null;
  loads.clear();
  engine.restart('unloaded');
}
