import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';

const KEY = 'wordcircle-webgpu-check-v1';

// A fresh module per test: the check is module state.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/app/webgpuCheck.svelte');
}

afterEach(() => vi.unstubAllGlobals());

describe('the app-wide WebGPU check', () => {
  it('runs once without a GPU, remembers the result and shares one run', async () => {
    await withStorage({}, async (storage) => {
      const first = await fresh();
      const [a, b] = await Promise.all([first.checkWebGpu(), first.checkWebGpu()]);
      expect(a).toEqual(b);
      expect(a.status).not.toBe('ok');
      expect(first.webgpu.result).toEqual(a);
      expect(first.webgpu.running).toBe(false);
      expect(JSON.parse(storage.getItem(KEY)!)).toEqual(a);
      // Already known: no second run unless forced.
      expect(await first.checkWebGpu()).toEqual(a);
    });
  });

  it('reads a stored result for the same browser, and drops one for another', async () => {
    const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent;
    const result = { status: 'ok', gpu: 'Test', at: 1, userAgent };
    await withStorage({ [KEY]: JSON.stringify(result) }, async () => {
      expect((await fresh()).webgpu.result).toMatchObject({ status: 'ok' });
    });
    await withStorage({ [KEY]: JSON.stringify({ ...result, userAgent: 'another browser' }) }, async () => {
      expect((await fresh()).webgpu.result).toBeNull();
    });
  });

  it('reports whether models that need a GPU may load', async () => {
    await withStorage({}, async () => {
      const { webgpuUsable } = await fresh();
      await expect(webgpuUsable()).resolves.toBe(false);
    });
  });
});
