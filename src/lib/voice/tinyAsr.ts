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
import { tinyAsrDownloadBytes, tinyAsrPackCached } from './tinyAsrFiles.js';
import { tinyAsrModelFor } from './tinyAsrModels.js';
import type { LoadProgress, TinyAsrProtocol } from './tinyAsr.worker.js';

export type { LoadProgress };

let loadedFile: string | null = null;
const loads = new Map<string, Promise<void>>();

const engine = releaseWhenIdle(
  createWorkerClient<TinyAsrProtocol>(
    () => new Worker(new URL('./tinyAsr.worker.ts', import.meta.url), { type: 'module' }),
  ),
  {
    // The idle restart terminates the worker and its WASM memory; the next call must load again.
    onRelease: () => {
      loadedFile = null;
      loads.clear();
    },
  },
);

export function tinyAsrSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'Worker' in window &&
    'WebAssembly' in window &&
    typeof DecompressionStream !== 'undefined' &&
    typeof caches !== 'undefined'
  );
}

async function loadPack(language: Language, onProgress?: (loaded: number, total: number) => void): Promise<void> {
  const model = tinyAsrModelFor(language);
  if (!(await tinyAsrPackCached(model.file))) {
    const allowed = await confirmDownload(
      tinyAsrDownloadBytes(model) / 1_000_000,
      m.ai_recognition_tinyasr({}, { locale: settings.interfaceLocale }),
    );
    if (!allowed) throw new Error('download-declined');
  }
  await engine.request(
    'load',
    { file: model.file },
    {
      onUpdate: ({ loaded, total }: LoadProgress) => onProgress?.(loaded, total),
    },
  );
  loadedFile = model.file;
}

/**
 * Downloads (once) and loads the model pack for `language`; reports combined byte progress. Loads
 * are tracked per pack file, so concurrent calls for different languages each get their own load
 * instead of one language resolving with another language's pack.
 */
export function prepareTinyAsr(
  language: Language,
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  const { file } = tinyAsrModelFor(language);
  if (loadedFile === file) return Promise.resolve();
  const running = loads.get(file);
  if (running) return running;
  const promise = loadPack(language, onProgress);
  loads.set(file, promise);
  const settle = () => {
    if (loads.get(file) === promise) loads.delete(file);
  };
  promise.then(settle, settle);
  return promise;
}

/** Transcribes a mono PCM utterance in `language`. Loads the model pack when needed. */
export async function transcribeTinyAsr(pcm: Float32Array, sampleRate: number, language: Language): Promise<string> {
  const { file, lang } = tinyAsrModelFor(language);
  await prepareTinyAsr(language);
  const { text } = await engine.request('transcribe', { file, lang, pcm, sampleRate });
  return text;
}

/** Stops the engine and forgets the loaded model (its files are being deleted). */
export function unloadTinyAsr(): void {
  loadedFile = null;
  loads.clear();
  engine.restart();
}
