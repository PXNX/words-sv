import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeIndexedDb } from './support/indexedDb';

// A fresh module and database per test: the store keeps its connection open.
async function fresh({ database = true } = {}) {
  vi.resetModules();
  if (database) vi.stubGlobal('indexedDB', fakeIndexedDb());
  return await import('../src/lib/audio/wordAudioStore');
}

const clip = (samples: number[]) => ({
  samples: Int16Array.from(samples),
  sampleRate: 24_000,
  playbackRate: 1,
  volume: 1,
  savedAt: 7,
});

afterEach(() => vi.unstubAllGlobals());

describe('the shared word audio store', () => {
  it('keeps a clip and reads it back', async () => {
    const store = await fresh();
    await store.writeWordAudio('de:A1:HAUS', clip([1, -2, 3]));
    const back = await store.readWordAudio('de:A1:HAUS');
    expect(back).toMatchObject({ sampleRate: 24_000, playbackRate: 1, volume: 1, savedAt: 7 });
    expect([...(back!.samples as Int16Array)]).toEqual([1, -2, 3]);
    expect(await store.readWordAudio('de:A1:NOPE')).toBeUndefined();
  });

  it('lists the stored keys and deletes some', async () => {
    const store = await fresh();
    await store.writeWordAudio('de:A1:HAUS', clip([1]));
    await store.writeWordAudio('de:A1:BAUM', clip([2]));
    expect((await store.listWordAudioKeys()).sort()).toEqual(['de:A1:BAUM', 'de:A1:HAUS']);
    await store.deleteWordAudio(['de:A1:HAUS']);
    expect(await store.listWordAudioKeys()).toEqual(['de:A1:BAUM']);
    expect(await store.readWordAudio('de:A1:HAUS')).toBeUndefined();
  });

  it('does nothing (and does not throw) without IndexedDB', async () => {
    const store = await fresh({ database: false });
    await expect(store.writeWordAudio('de:A1:HAUS', clip([1]))).resolves.toBeNull();
    await expect(store.readWordAudio('de:A1:HAUS')).resolves.toBeNull();
    await expect(store.listWordAudioKeys()).resolves.toEqual([]);
    await expect(store.deleteWordAudio(['de:A1:HAUS'])).resolves.toBeNull();
  });
});
