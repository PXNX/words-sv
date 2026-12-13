import { afterEach, describe, expect, it, vi } from 'vitest';

// A fresh module per test: the online state is read once, at import, and `watching` is module state.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/offline/network.svelte');
}

function fakeWindow() {
  const listeners: Record<string, Array<() => void>> = {};
  return {
    listeners,
    addEventListener: (type: string, listener: () => void) => {
      (listeners[type] ??= []).push(listener);
    },
    fire(type: string) {
      for (const listener of listeners[type] ?? []) listener();
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('the online state', () => {
  it('starts from the browser', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    const { network } = await fresh();
    expect(network.online).toBe(false);
    vi.stubGlobal('navigator', { onLine: true });
    expect((await fresh()).network.online).toBe(true);
  });

  it('follows the online and offline events, watching once', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    const window = fakeWindow();
    vi.stubGlobal('window', window);
    const { network, watchNetwork } = await fresh();
    watchNetwork();
    watchNetwork();
    expect(window.listeners.online).toHaveLength(1);
    expect(window.listeners.offline).toHaveLength(1);
    window.fire('offline');
    expect(network.online).toBe(false);
    window.fire('online');
    expect(network.online).toBe(true);
  });

  it('does nothing without a window', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    const { watchNetwork } = await fresh();
    expect(() => watchNetwork()).not.toThrow();
  });
});
