import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeIndexedDb } from './support/indexedDb';

const session = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  createdAt: 1,
  updatedAt: 1,
  language: 'de',
  level: 'a1',
  duration: 60,
  position: 0,
  storyCount: 1,
  stories: [{ at: 0, title: 'Ein Tag in der Stadt' }],
  sounds: [],
  ...overrides,
});

// A fresh module and database per test, so the library starts empty.
async function fresh() {
  vi.resetModules();
  vi.stubGlobal('indexedDB', fakeIndexedDb());
  return await import('../src/lib/story/audioLibrary');
}

afterEach(() => vi.unstubAllGlobals());

describe('the audio library', () => {
  it('saves a session with its audio and reads it back', async () => {
    const library = await fresh();
    const blob = new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/mp3' });
    await library.saveAudioSession(session('story-a1') as never, blob);
    expect(await library.readAudioSession('story-a1')).toMatchObject({ id: 'story-a1', duration: 60, position: 0 });
    expect((await library.loadAudioBlob('story-a1'))?.size).toBe(3);
    expect(await library.readAudioSession('missing')).toBeUndefined();
  });

  it('lists the newest first', async () => {
    const library = await fresh();
    await library.saveAudioSession(session('older', { updatedAt: 10 }) as never, new Blob([]));
    await library.saveAudioSession(session('newer', { updatedAt: 20 }) as never, new Blob([]));
    expect((await library.listAudioSessions()).map((entry) => entry.id)).toEqual(['newer', 'older']);
  });

  it('moves the saved position, clamped to the duration', async () => {
    const library = await fresh();
    await library.saveAudioSession(session('story-a1') as never, new Blob([]));
    expect((await library.updateAudioSessionPosition('story-a1', 30))?.position).toBe(30);
    expect((await library.updateAudioSessionPosition('story-a1', 500))?.position).toBe(60);
    expect((await library.updateAudioSessionPosition('story-a1', -5))?.position).toBe(0);
    expect(await library.updateAudioSessionPosition('missing', 10)).toBeUndefined();
  });

  it('keeps one entry per session when saved again', async () => {
    const library = await fresh();
    await library.saveAudioSession(session('story-a1') as never, new Blob([]));
    await library.saveAudioSession(session('story-a1', { position: 12, updatedAt: 5 }) as never, new Blob([]));
    const all = await library.listAudioSessions();
    expect(all).toHaveLength(1);
    expect(all[0]!.position).toBe(12);
  });
});
