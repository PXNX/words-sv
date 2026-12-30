/*
 * TinyASR speech recognition (Telegram, quantized INT4), run on the learner's device in
 * tinyAsr.worker.ts. It covers every language the app teaches (one model pack per language group,
 * 30-38 MB, downloaded once). The settings' recognition choice picks it; speechRecognition.ts uses
 * it when the learner chose it.
 */
import { createWorkerClient } from '#lib/workers/protocol.js';
import { releaseWhenIdle } from '#lib/workers/idleRelease.js';
import type { Language } from '#lib/data/vocabulary.js';
import { tinyAsrModelFor } from './tinyAsrModels.js';
import type { LoadProgress, TinyAsrProtocol } from './tinyAsr.worker.js';

export type { LoadProgress };

const engine = releaseWhenIdle(
  createWorkerClient<TinyAsrProtocol>(
    () => new Worker(new URL('./tinyAsr.worker.ts', import.meta.url), { type: 'module' }),
  ),
);

let loadedFile: string | null = null;
let loading: Promise<void> | null = null;

export function tinyAsrSupported(): boolean {
  return typeof window !== 'undefined' && 'Worker' in window && 'WebAssembly' in window;
}

/** Whether the model pack for `language` is loaded in this page. */
export function tinyAsrReady(language: Language): boolean {
  return loadedFile === tinyAsrModelFor(language).file;
}

/** Downloads (once) and loads the model pack for `language`; reports combined byte progress. */
export function prepareTinyAsr(
  language: Language,
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  const { file } = tinyAsrModelFor(language);
  if (loadedFile === file) return Promise.resolve();
  if (loading) return loading;
  loading = engine
    .request(
      'load',
      { file },
      {
        onUpdate: ({ loaded, total }: LoadProgress) => onProgress?.(loaded, total),
      },
    )
    .then(() => {
      loadedFile = file;
    })
    .finally(() => {
      loading = null;
    });
  return loading;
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
  loading = null;
  engine.restart();
}
