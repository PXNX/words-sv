import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The worker and the GPU check are browser-only; this test is about what the client asks for.
const h = vi.hoisted(() => ({
  requests: [] as Array<{ type: string; params: Record<string, unknown> }>,
  restarts: 0,
  client: {
    request: vi.fn(async (type: string, params: Record<string, unknown>) => {
      h.requests.push({ type, params });
      return new Int16Array([1, 2, 3]);
    }),
    restart: vi.fn(() => {
      h.restarts += 1;
    }),
  },
}));
vi.mock('#lib/workers/protocol.js', () => ({ createWorkerClient: () => h.client }));
vi.mock('#lib/app/webgpuCheck.svelte.js', () => ({ webgpuUsable: vi.fn(async () => true) }));

import { prepareStyleTts, speakStyleTts, unloadStyleTts } from '../src/lib/voice/styleTts';

beforeEach(() => {
  h.requests = [];
  h.restarts = 0;
  h.client.request.mockClear();
  h.client.restart.mockClear();
});
afterEach(() => vi.clearAllMocks());

describe('the English style voices', () => {
  it('loads a model once, however often it is asked for', async () => {
    await Promise.all([prepareStyleTts('kokoro'), prepareStyleTts('kokoro')]);
    await prepareStyleTts('kokoro');
    expect(h.requests.filter((entry) => entry.type === 'load')).toHaveLength(1);
    // The GPU check decides whether the worker may use WebGPU.
    expect(h.requests[0]!.params).toEqual({ model: 'kokoro', webgpu: true });
  });

  it('speaks with the voice and its accent from the engine list', async () => {
    await speakStyleTts('kokoro', 'Hello there.', 'bf_emma', 1);
    const speak = h.requests.find((entry) => entry.type === 'speak')!;
    expect(speak.params).toMatchObject({
      model: 'kokoro',
      text: 'Hello there.',
      voice: 'bf_emma',
      accent: 'en-gb',
      speed: 1,
    });
    await speakStyleTts('kokoro', 'Hi.', 'af_heart', 1);
    expect(h.requests.filter((entry) => entry.type === 'speak').at(-1)!.params).toMatchObject({ accent: 'en-us' });
  });

  it('falls back to an American accent for a voice it does not know', async () => {
    await speakStyleTts('kitten', 'Hi.', 'unknown-voice', 1);
    expect(h.requests.find((entry) => entry.type === 'speak')!.params).toMatchObject({ accent: 'en-us' });
  });

  it('unloads by restarting the worker', () => {
    unloadStyleTts();
    expect(h.restarts).toBe(1);
  });
});
