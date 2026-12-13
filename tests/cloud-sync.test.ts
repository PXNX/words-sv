import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import { cloudSync, pushIfChanged } from '../src/lib/sync/cloudSync.svelte';
import { collectSnapshot, snapshotFingerprint } from '../src/lib/sync/progressMerge';

const META_KEY = 'wordcircle-sync-v1';

afterEach(() => {
  vi.unstubAllGlobals();
  cloudSync.linked = null;
});

describe('saving progress to the account', () => {
  it('sends nothing while the device is not linked', async () => {
    await withStorage({}, async () => {
      const fetcher = vi.fn();
      vi.stubGlobal('fetch', fetcher);
      cloudSync.linked = false;
      await pushIfChanged();
      expect(fetcher).not.toHaveBeenCalled();
    });
  });

  it('sends nothing when the progress did not change since the last save', async () => {
    await withStorage({ 'wordcircle-first-name-v1': 'Alex' }, async () => {
      const fetcher = vi.fn();
      vi.stubGlobal('fetch', fetcher);
      cloudSync.linked = true;
      const fingerprint = snapshotFingerprint(collectSnapshot(localStorage));
      localStorage.setItem(META_KEY, JSON.stringify({ revision: 3, fingerprint, savedAt: null }));
      await pushIfChanged();
      expect(fetcher).not.toHaveBeenCalled();
    });
  });

  it('sends the changed progress and keeps the revision it gets back', async () => {
    await withStorage({ 'wordcircle-first-name-v1': 'Alex' }, async () => {
      const bodies: Array<Record<string, unknown>> = [];
      vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init?: RequestInit) => {
          bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
          return new Response(JSON.stringify({ ok: true, linked: true, revision: 4 }), { status: 200 });
        }),
      );
      cloudSync.linked = true;
      localStorage.setItem(META_KEY, JSON.stringify({ revision: 3, fingerprint: 'old', savedAt: null }));
      await pushIfChanged();
      expect(bodies).toHaveLength(1);
      expect(bodies[0]).toMatchObject({ action: 'push', baseRevision: 3 });
      expect(JSON.parse(localStorage.getItem(META_KEY)!).revision).toBe(4);
    });
  });
});
