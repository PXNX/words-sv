import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';

const DISMISSED_KEY = 'wordcircle-install-hint-dismissed-v1';

function fakeWindow({ standalone = false } = {}) {
  const handlers: Record<string, Array<(event: unknown) => void>> = {};
  return {
    handlers,
    matchMedia: () => ({ matches: standalone }),
    addEventListener: (type: string, handler: (event: unknown) => void) => {
      (handlers[type] ??= []).push(handler);
    },
    fire(type: string, event: unknown) {
      for (const handler of handlers[type] ?? []) handler(event);
    },
  };
}

// A fresh module per test: the store remembers whether it was already started.
async function fresh() {
  vi.resetModules();
  return (await import('../src/lib/pwa/pwaInstall.svelte')).pwaInstall;
}

const offer = (outcome: 'accepted' | 'dismissed' = 'accepted') => ({
  preventDefault: vi.fn(),
  prompt: vi.fn(async () => {}),
  userChoice: Promise.resolve({ outcome, platform: 'web' }),
});

afterEach(() => vi.unstubAllGlobals());

describe('the install offer', () => {
  it('offers only once the browser asks, and catches the event', async () => {
    await withStorage({}, async () => {
      const win = fakeWindow();
      vi.stubGlobal('window', win);
      const store = await fresh();
      store.init();
      expect(store.canInstall).toBe(false);
      const event = offer();
      win.fire('beforeinstallprompt', event);
      expect(event.preventDefault).toHaveBeenCalled();
      expect(store.canInstall).toBe(true);
    });
  });

  it('installs when the offer is accepted, and hides afterwards', async () => {
    await withStorage({}, async () => {
      const win = fakeWindow();
      vi.stubGlobal('window', win);
      const store = await fresh();
      store.init();
      const event = offer();
      win.fire('beforeinstallprompt', event);
      await expect(store.install()).resolves.toBe(true);
      expect(event.prompt).toHaveBeenCalledOnce();
      expect(store.deferredPrompt).toBeNull();
      win.fire('appinstalled', {});
      expect(store.installed).toBe(true);
    });
  });

  it('reports a dismissed choice as not installed', async () => {
    await withStorage({}, async () => {
      const win = fakeWindow();
      vi.stubGlobal('window', win);
      const store = await fresh();
      store.init();
      win.fire('beforeinstallprompt', offer('dismissed'));
      await expect(store.install()).resolves.toBe(false);
    });
  });

  it('has nothing to install without an offer', async () => {
    await withStorage({}, async () => {
      const store = await fresh();
      await expect(store.install()).resolves.toBe(false);
    });
  });

  it('remembers a dismissal and honours a saved one', async () => {
    await withStorage({}, async (storage) => {
      const win = fakeWindow();
      vi.stubGlobal('window', win);
      const store = await fresh();
      store.init();
      win.fire('beforeinstallprompt', offer());
      store.dismiss();
      expect(storage.getItem(DISMISSED_KEY)).toBe('1');
      expect(store.canInstall).toBe(false);
    });
    await withStorage({ [DISMISSED_KEY]: '1' }, async () => {
      vi.stubGlobal('window', fakeWindow());
      const store = await fresh();
      store.init();
      expect(store.dismissed).toBe(true);
    });
  });

  it('treats a standalone window as installed', async () => {
    await withStorage({}, async () => {
      vi.stubGlobal('window', fakeWindow({ standalone: true }));
      const store = await fresh();
      store.init();
      expect(store.installed).toBe(true);
    });
  });
});
