import { afterEach, describe, expect, it, vi } from 'vitest';

// A window stand-in with just what the unlock listens on, so a gesture can be dispatched by hand.
function fakeWindow(extra: Record<string, unknown> = {}) {
  const listeners = new Map<string, Set<EventListener>>();
  const window = {
    ...extra,
    listeners,
    addEventListener(type: string, listener: EventListener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type: string, listener: EventListener) {
      listeners.get(type)?.delete(listener);
    },
    dispatch(type: string) {
      for (const listener of [...(listeners.get(type) ?? [])]) listener(new Event(type));
    },
  };
  return window;
}

// Records what the unlock does to a context: resume and the one silent frame it plays.
function fakeContextClass() {
  const made: Array<{ resumed: number; played: number; state: string }> = [];
  class FakeAudioContext {
    state = 'suspended';
    sampleRate = 22050;
    destination = {};
    record: { resumed: number; played: number; state: string };
    constructor() {
      this.record = { resumed: 0, played: 0, state: 'suspended' };
      made.push(this.record);
    }
    resume() {
      this.record.resumed += 1;
      this.record.state = 'running';
      this.state = 'running';
      return Promise.resolve();
    }
    createBuffer(_channels: number, length: number, sampleRate: number) {
      return { length, sampleRate };
    }
    createBufferSource() {
      const record = this.record;
      return {
        buffer: null,
        connect() {},
        start() {
          record.played += 1;
        },
      };
    }
  }
  return { FakeAudioContext, made };
}

afterEach(() => vi.unstubAllGlobals());

async function fresh() {
  vi.resetModules();
  return await import('../src/lib/audio/audioContext');
}

describe('the audio unlock', () => {
  it('opens and resumes the context on the first gesture, then stops listening', async () => {
    const { FakeAudioContext, made } = fakeContextClass();
    const window = fakeWindow({ AudioContext: FakeAudioContext });
    vi.stubGlobal('window', window);
    const { armAudioUnlock } = await fresh();
    let opened = 0;
    armAudioUnlock(() => {
      opened += 1;
      return new FakeAudioContext() as unknown as AudioContext;
    });
    expect(opened).toBe(0);
    window.dispatch('pointerdown');
    expect(opened).toBe(1);
    expect(made[0]).toEqual({ resumed: 1, played: 1, state: 'running' });
    // Disarmed: a second gesture opens nothing new.
    window.dispatch('pointerdown');
    expect(opened).toBe(1);
    expect(window.listeners.size).toBe(3);
    for (const set of window.listeners.values()) expect(set.size).toBe(0);
  });

  it('unlocks a context registered after an earlier gesture on the next one', async () => {
    const { FakeAudioContext } = fakeContextClass();
    const window = fakeWindow({ AudioContext: FakeAudioContext });
    vi.stubGlobal('window', window);
    const { armAudioUnlock } = await fresh();
    let opened = 0;
    armAudioUnlock(() => {
      opened += 1;
      return new FakeAudioContext() as unknown as AudioContext;
    });
    window.dispatch('keydown');
    expect(opened).toBe(1);
    armAudioUnlock(() => {
      opened += 1;
      return new FakeAudioContext() as unknown as AudioContext;
    });
    window.dispatch('touchstart');
    expect(opened).toBe(2);
  });

  it('knows the webkit-prefixed context of old Safari', async () => {
    const { FakeAudioContext } = fakeContextClass();
    vi.stubGlobal('window', fakeWindow({ webkitAudioContext: FakeAudioContext }));
    const { audioSupported, createAudioContext } = await fresh();
    expect(audioSupported()).toBe(true);
    expect(createAudioContext()).toBeInstanceOf(FakeAudioContext);
  });

  it('reports no audio where the browser has neither constructor', async () => {
    vi.stubGlobal('window', fakeWindow());
    const { audioSupported } = await fresh();
    expect(audioSupported()).toBe(false);
  });
});
