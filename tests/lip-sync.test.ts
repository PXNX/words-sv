import { afterEach, describe, expect, it, vi } from 'vitest';
import { LipSync } from '../src/lib/story/lipSync.svelte';

// Animation frames are pulled by hand, so the mouth can be inspected at chosen moments.
function stubFrames() {
  let callback: ((now: number) => void) | null = null;
  let asked = 0;
  vi.stubGlobal('requestAnimationFrame', (next: (now: number) => void) => {
    asked += 1;
    callback = next;
    return asked;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  return {
    run(now: number) {
      callback?.(now);
    },
    get asked() {
      return asked;
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('the mouth animation', () => {
  it('takes and gives up the spotlight', () => {
    stubFrames();
    const lip = new LipSync();
    lip.start('mia', 4);
    expect(lip.speaker).toBe('mia');
    expect(lip.beat).toBe(4);
    lip.stop();
    expect(lip.speaker).toBeNull();
    expect(lip.beat).toBeNull();
    expect(lip.open).toBe(0);
  });

  it('opens and closes through an estimated sentence', () => {
    const frames = stubFrames();
    const lip = new LipSync();
    lip.start('mia', 0);
    const start = performance.now();
    lip.follow('Hallo Welt.', 800);
    expect(lip.open).toBe(0);
    frames.run(start + 120);
    expect(lip.open).toBeGreaterThan(0);
    frames.run(start + 60_000);
    expect(lip.open).toBe(0);
  });

  it('follows an utterance and shuts when it ends', () => {
    const frames = stubFrames();
    const lip = new LipSync();
    lip.start('tom', 1);
    const listeners: Record<string, Array<(event: unknown) => void>> = {};
    const utterance = {
      rate: 1,
      addEventListener: (type: string, listener: (event: unknown) => void) => (listeners[type] ??= []).push(listener),
    };
    lip.track(utterance as unknown as SpeechSynthesisUtterance, 'Guten Tag!');
    listeners.start![0]!({});
    frames.run(performance.now() + 120);
    expect(lip.open).toBeGreaterThan(0);
    listeners.end![0]!({});
    frames.run(performance.now() + 200);
    expect(lip.open).toBe(0);
  });

  it('stops asking for frames once stopped', () => {
    const frames = stubFrames();
    const lip = new LipSync();
    lip.start('lilith', null);
    lip.follow('Miau.', 400);
    frames.run(performance.now() + 50);
    const asked = frames.asked;
    lip.stop();
    frames.run(performance.now() + 100);
    expect(frames.asked).toBe(asked);
  });

  it('opens the mouth for a sound', () => {
    const frames = stubFrames();
    const lip = new LipSync();
    lip.start('lilith', null);
    const start = performance.now();
    lip.pulse(1);
    frames.run(start + 250);
    expect(lip.open).toBeGreaterThan(0);
  });
});
