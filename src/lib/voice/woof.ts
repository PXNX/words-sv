/*
 * Woof (Conway Research's Underdog Woof): English text-to-speech with two voices (Juno, Mira),
 * running entirely on the learner's device in woof.worker.ts on onnxruntime-web. English only,
 * 24 kHz. naturalVoices.svelte.ts uses this when the settings pick it (see engines.ts); the model
 * downloads once and stays cached. Weights: Underdog Non-Commercial 1.0.
 */
import { createPriorityQueue, type Priority } from '#lib/audio/priorityQueue.js';
import { createWorkerClient } from '#lib/workers/protocol.js';
import { releaseWhenIdle } from '#lib/workers/idleRelease.js';
import type { LoadProgress, WoofProtocol } from './woof.worker.js';

export type { LoadProgress };
const SPEAK_TIMEOUT_MS = 120_000;

const queue = createPriorityQueue();
let loaded = false;
let loading: Promise<void> | null = null;
// Frees the three ONNX sessions after a few minutes without use; the next line reloads them.
const engine = releaseWhenIdle(
  createWorkerClient<WoofProtocol>(() => new Worker(new URL('./woof.worker.ts', import.meta.url), { type: 'module' }), {
    onRestart() {
      loaded = false;
      queue.clear('restarted');
    },
  }),
);

// The shaken ONNX runtime (onnxRuntime.ts) was recorded on the text-to-speech models of the other
// engines; if Woof hits code the trace missed, the trap restarts the worker once on the full one.
let fullRuntime = false;
async function withRuntimeFallback<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (fullRuntime || (error instanceof Error && error.message === 'timeout')) throw error;
    fullRuntime = true;
    engine.restart('onnx_runtime');
    return run();
  }
}
const runtimeParams = () => (fullRuntime ? { onnx: 'full' as const } : {});

export function woofSupported(): boolean {
  return typeof window !== 'undefined' && 'Worker' in window && 'WebAssembly' in window;
}

export function woofReady(): boolean {
  return loaded;
}

/** Downloads (once) and loads the model; `onProgress` gets bytes loaded and total. */
export function prepareWoof(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  if (loaded) return Promise.resolve();
  loading ??= withRuntimeFallback(() =>
    engine.request('load', runtimeParams(), {
      onUpdate: ({ loaded: done, total }: LoadProgress) => onProgress?.(done, total),
    }),
  )
    .then(() => {
      loaded = true;
    })
    .finally(() => {
      loading = null;
    });
  return loading;
}

/** Speaks `text` in one of the two voices; resolves with 24 kHz mono PCM. */
export async function speakWoof(
  text: string,
  voice: string,
  priority: Priority = 'foreground',
  seed?: number,
): Promise<{ pcm: Float32Array; sampleRate: number }> {
  return withRuntimeFallback(async () => {
    await prepareWoof();
    return queue.push(
      () =>
        engine.request(
          'speak',
          { text, voice, ...(seed === undefined ? {} : { seed }) },
          { timeoutMs: SPEAK_TIMEOUT_MS },
        ),
      priority,
    );
  });
}

/** Stops the engine and forgets the loaded model (its files are being deleted). */
export function unloadWoof(): void {
  loaded = false;
  engine.restart();
}
