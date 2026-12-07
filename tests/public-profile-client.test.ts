import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import { fetchPublicProfile, profileSnapshot, publicProfileState, publishProfile, unpublishProfile } from '../src/lib/profile/publicProfile.svelte';
import { settings } from '../src/lib/state/settings.svelte';

const CODE_KEY = 'wordcircle-public-profile-code-v1';
const device = 'dev-device-0000000000000000';

function fakeFetch(answer: (url: string) => Response) {
  const calls: Array<{ url: string; body: Record<string, unknown> | null }> = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, body: init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null });
    return answer(url);
  }));
  return calls;
}

beforeEach(() => {
  publicProfileState.code = null;
  publicProfileState.busy = false;
  publicProfileState.failed = false;
});
afterEach(() => vi.unstubAllGlobals());

describe('the shared profile', () => {
  it('snapshots the identity that is shown', async () => {
    await withStorage({}, () => {
      settings.firstName = 'Alex';
      const snapshot = profileSnapshot();
      expect(snapshot.name).toBe('Alex');
      expect(snapshot.streak).toBe(settings.streak.streakCount);
      expect(Array.isArray(snapshot.levels)).toBe(true);
      expect(snapshot.avatar).toBeTypeOf('object');
    });
  });

  it('publishes the snapshot and remembers the code', async () => {
    await withStorage({ 'wordcircle-streak-device-v1': device }, async () => {
      const calls = fakeFetch(() => new Response(JSON.stringify({ ok: true, linked: true, code: 'abc12345' }), { status: 200 }));
      await expect(publishProfile()).resolves.toBe('abc12345');
      expect(publicProfileState.code).toBe('abc12345');
      expect(localStorage.getItem(CODE_KEY)).toBe('abc12345');
      expect(calls[0]!.url).toBe('/api/profile/public');
      expect(calls[0]!.body).toMatchObject({ deviceId: device, action: 'publish' });
      expect(calls[0]!.body!.profile).toMatchObject({ name: expect.any(String) });
    });
  });

  it('marks a failed publish', async () => {
    await withStorage({ 'wordcircle-streak-device-v1': device }, async () => {
      fakeFetch(() => new Response(JSON.stringify({ ok: false, error: 'server_error' }), { status: 500 }));
      await expect(publishProfile()).rejects.toMatchObject({ code: 'server_error' });
      expect(publicProfileState.failed).toBe(true);
      expect(publicProfileState.busy).toBe(false);
    });
  });

  it('unpublishes and forgets the code', async () => {
    await withStorage({ [CODE_KEY]: 'abc12345' }, async () => {
      publicProfileState.code = 'abc12345';
      fakeFetch(() => new Response(JSON.stringify({ ok: true, linked: true, code: null }), { status: 200 }));
      await unpublishProfile();
      expect(publicProfileState.code).toBeNull();
      expect(localStorage.getItem(CODE_KEY)).toBeNull();
    });
  });

  it('reads a profile by code, and knows an unknown one', async () => {
    const shared = { name: 'Mia', avatar: {}, levels: [{ code: 'de', level: 'a2' }], streak: 3, updatedAt: '2026-12-07' };
    fakeFetch((url) => url.includes('?code=known')
      ? new Response(JSON.stringify({ ok: true, profile: shared }), { status: 200 })
      : new Response(JSON.stringify({ ok: false, error: 'not_found' }), { status: 404 }));
    await expect(fetchPublicProfile('known')).resolves.toMatchObject({ name: 'Mia', streak: 3 });
    await expect(fetchPublicProfile('unknown')).resolves.toBeNull();
  });
});
