import { describe, expect, it } from 'vitest';
import { createSpeaking } from '../src/lib/audio/speaking.svelte';

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => (resolve = done));
  return { promise, resolve };
}

describe('the speaking flag', () => {
  it('is on while the audio runs and off when it ends', async () => {
    const speaking = createSpeaking();
    const audio = deferred();
    expect(speaking.playing).toBe(false);
    speaking.play(audio.promise);
    expect(speaking.playing).toBe(true);
    audio.resolve();
    await audio.promise;
    await Promise.resolve();
    expect(speaking.playing).toBe(false);
  });

  it('keeps the newer sound playing when an older one ends late', async () => {
    const speaking = createSpeaking();
    const first = deferred();
    const second = deferred();
    speaking.play(first.promise);
    speaking.play(second.promise);
    first.resolve();
    await first.promise;
    await Promise.resolve();
    expect(speaking.playing).toBe(true);
    second.resolve();
    await second.promise;
    await Promise.resolve();
    expect(speaking.playing).toBe(false);
  });

  it('stops at once when the audio is cancelled', () => {
    const speaking = createSpeaking();
    speaking.play(deferred().promise);
    speaking.stop();
    expect(speaking.playing).toBe(false);
  });

  it('does not stay on when the playback fails', async () => {
    const speaking = createSpeaking();
    speaking.play(Promise.reject(new Error('no voice')));
    await Promise.resolve();
    await Promise.resolve();
    expect(speaking.playing).toBe(false);
  });
});
