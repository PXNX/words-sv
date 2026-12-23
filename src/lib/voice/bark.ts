/*
 * Bark speech recognition (Conway Research's Underdog Bark 3.0, English), run on the learner's
 * device in bark.worker.ts. The settings' recognition choice picks it (settings.recognitionEngine);
 * speechRecognition.ts uses it where the browser has no recognizer, or when the learner chose it.
 * The model is ~685 MB and downloads once, with a progress bar in the settings.
 */
import { createWorkerClient } from '#lib/workers/protocol.js';
import { releaseWhenIdle } from '#lib/workers/idleRelease.js';
import type { BarkProtocol, LoadProgress } from './bark.worker.js';

export type { LoadProgress };

const engine = releaseWhenIdle(
  createWorkerClient<BarkProtocol>(() => new Worker(new URL('./bark.worker.ts', import.meta.url), { type: 'module' })),
);

// The shaken ONNX runtime (onnxRuntime.ts) was recorded on the text-to-speech models only; if this
// model hits code the trace missed, the trap restarts the worker once on the full runtime.
let fullRuntime = false;
let loaded = false;
async function withRuntimeFallback<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (fullRuntime || (error instanceof Error && error.message === 'timeout')) throw error;
    fullRuntime = true;
    loaded = false;
    engine.restart('onnx_runtime');
    return run();
  }
}

export function barkSupported(): boolean {
  return typeof window !== 'undefined' && 'Worker' in window && 'WebAssembly' in window;
}

/** Whether the model is loaded in this page (it stays cached on disk after that). */
export function barkReady(): boolean {
  return loaded;
}

/** Downloads (once) and loads the model; `onProgress` gets bytes loaded and total. */
export function prepareBark(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  if (loaded) return Promise.resolve();
  return withRuntimeFallback(() =>
    engine.request('load', fullRuntime ? { onnx: 'full' } : {}, {
      onUpdate: ({ loaded, total }: LoadProgress) => onProgress?.(loaded, total),
    }),
  ).then(() => {
    loaded = true;
  });
}

/** Transcribes 16 kHz-ish mono PCM; the worker resamples and returns the text. */
export async function transcribeBark(pcm: Float32Array, sampleRate: number): Promise<string> {
  await prepareBark();
  const { text } = await withRuntimeFallback(() => engine.request('transcribe', { pcm, sampleRate }));
  return text;
}

/** Stops the engine and forgets the loaded model (its files are being deleted). */
export function unloadBark(): void {
  loaded = false;
  engine.restart();
}
