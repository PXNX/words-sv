import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from './support/storage';

const OVERRIDE_KEY = 'wordcircle-experiment-overrides';
const DEVICE_KEY = 'wordcircle-device-id-v1';

// A fresh module per test: the device id and the overrides are read lazily but the module caches nothing.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/experiments/experiments.svelte');
}

afterEach(() => vi.unstubAllGlobals());

describe('experiment variants on this device', () => {
  it('stays the same for the same device', async () => {
    vi.stubGlobal('localStorage', memoryStorage({ [DEVICE_KEY]: 'device-a' }));
    vi.stubGlobal('sessionStorage', memoryStorage());
    vi.stubGlobal('window', { location: { search: '' } });
    const first = (await fresh()).variant('teaching-animations');
    const second = (await fresh()).variant('teaching-animations');
    expect(['on', 'off']).toContain(first);
    expect(second).toBe(first);
  });

  it('lets ?exp=key:variant win for the session', async () => {
    vi.stubGlobal('localStorage', memoryStorage({ [DEVICE_KEY]: 'device-a' }));
    const session = memoryStorage();
    vi.stubGlobal('sessionStorage', session);
    vi.stubGlobal('window', { location: { search: '?exp=teaching-animations:off' } });
    expect((await fresh()).variant('teaching-animations')).toBe('off');
    expect(session.getItem(OVERRIDE_KEY)).toContain('teaching-animations');
    // Without the URL the stored override still holds.
    vi.stubGlobal('window', { location: { search: '' } });
    expect((await fresh()).variant('teaching-animations')).toBe('off');
  });

  it('spreads devices over the variants', async () => {
    vi.stubGlobal('sessionStorage', memoryStorage());
    vi.stubGlobal('window', { location: { search: '' } });
    const seen = new Set<string>();
    for (let index = 0; index < 20; index += 1) {
      vi.stubGlobal('localStorage', memoryStorage({ [DEVICE_KEY]: `device-${index}` }));
      seen.add((await fresh()).variant('teaching-animations'));
    }
    expect(seen.size).toBe(2);
  });
});
