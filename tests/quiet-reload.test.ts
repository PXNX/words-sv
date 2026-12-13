import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Listener = () => void;

function fakeBrowser(visibility: 'visible' | 'hidden', now: number) {
  const docListeners = new Map<string, Listener[]>();
  const winListeners = new Map<string, Listener[]>();
  const reload = vi.fn();
  const document = {
    visibilityState: visibility,
    addEventListener: (type: string, fn: Listener) => docListeners.set(type, [...(docListeners.get(type) ?? []), fn]),
    removeEventListener: (type: string, fn: Listener) =>
      docListeners.set(
        type,
        (docListeners.get(type) ?? []).filter((entry) => entry !== fn),
      ),
  };
  vi.stubGlobal('window', {
    addEventListener: (type: string, fn: Listener) => winListeners.set(type, [...(winListeners.get(type) ?? []), fn]),
  });
  vi.stubGlobal('document', document);
  vi.stubGlobal('location', { reload });
  vi.stubGlobal('performance', { now: () => now });
  return {
    reload,
    tap: () => winListeners.get('pointerdown')?.forEach((fn) => fn()),
    hide: () => {
      document.visibilityState = 'hidden';
      docListeners.get('visibilitychange')?.forEach((fn) => fn());
    },
  };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('quietReload', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it('reloads at once right after the start, before the first tap', async () => {
    const browser = fakeBrowser('visible', 1_000);
    const { quietReload } = await import('../src/lib/app/quietReload.js');
    const prepare = vi.fn(async () => undefined);
    quietReload(prepare);
    await flush();
    expect(prepare).toHaveBeenCalledOnce();
    expect(browser.reload).toHaveBeenCalledOnce();
  });

  it('waits for the background once the learner has tapped', async () => {
    const browser = fakeBrowser('visible', 1_000);
    const { quietReload } = await import('../src/lib/app/quietReload.js');
    browser.tap();
    const prepare = vi.fn(async () => undefined);
    quietReload(prepare);
    quietReload(prepare);
    await flush();
    expect(prepare).not.toHaveBeenCalled();
    expect(browser.reload).not.toHaveBeenCalled();
    browser.hide();
    await flush();
    expect(prepare).toHaveBeenCalledOnce();
    expect(browser.reload).toHaveBeenCalledOnce();
  });

  it('waits for the background once the page has been open a while', async () => {
    const browser = fakeBrowser('visible', 10_000);
    const { quietReload } = await import('../src/lib/app/quietReload.js');
    quietReload();
    await flush();
    expect(browser.reload).not.toHaveBeenCalled();
    browser.hide();
    await flush();
    expect(browser.reload).toHaveBeenCalledOnce();
  });

  it('reloads at once while the app is already in the background', async () => {
    const browser = fakeBrowser('hidden', 60_000);
    const { quietReload } = await import('../src/lib/app/quietReload.js');
    quietReload();
    await flush();
    expect(browser.reload).toHaveBeenCalledOnce();
  });
});
