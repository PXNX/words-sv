import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import { proActive, refreshStore, storeState } from '../src/lib/store/storeClient.svelte';

const day = 24 * 60 * 60 * 1000;
const status = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({ ok: true, linked: true, bought: [], proUntil: null, freezes: 0, gifts: [], ...overrides });

function fakeFetch(body: () => Response) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => body()),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  storeState.linked = null;
  storeState.bought = [];
  storeState.proUntil = null;
  storeState.freezes = 0;
  storeState.gifts = [];
  storeState.failed = false;
});

describe('the store client', () => {
  it('counts Pro as active only while it runs', () => {
    storeState.proUntil = Date.now() + day;
    expect(proActive()).toBe(true);
    storeState.proUntil = Date.now() - day;
    expect(proActive()).toBe(false);
    storeState.proUntil = null;
    expect(proActive()).toBe(false);
  });

  it('does not call the store under `vite dev`', async () => {
    await withStorage({}, async () => {
      const fetcher = vi.fn();
      vi.stubGlobal('fetch', fetcher);
      await refreshStore();
      expect(fetcher).not.toHaveBeenCalled();
    });
  });

  it('reads what the account owns into the store state', async () => {
    vi.stubEnv('DEV', false);
    await withStorage({}, async () => {
      fakeFetch(
        () =>
          new Response(status({ bought: ['set_neon', 'pro'], proUntil: Date.now() + day, freezes: 2 }), {
            status: 200,
          }),
      );
      await refreshStore();
      expect(storeState.linked).toBe(true);
      expect(storeState.bought).toEqual(['set_neon', 'pro']);
      expect(storeState.freezes).toBe(2);
      expect(proActive()).toBe(true);
    });
  });

  it('marks a failed refresh instead of throwing', async () => {
    vi.stubEnv('DEV', false);
    await withStorage({}, async () => {
      fakeFetch(() => new Response(JSON.stringify({ ok: false, error: 'unavailable' }), { status: 503 }));
      await refreshStore();
      expect(storeState.failed).toBe(true);
    });
  });
});
