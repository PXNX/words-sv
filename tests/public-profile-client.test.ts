import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import { withdrawSharedProfile } from '../src/lib/profile/publicProfile.svelte';

const CODE_KEY = 'wordcircle-public-profile-code-v1';

function fakeFetch(status: number) {
  const calls: Array<Record<string, unknown> | null> = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      calls.push(init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null);
      return new Response(
        JSON.stringify(status === 200 ? { ok: true, linked: true, code: null } : { ok: false, error: 'server_error' }),
        { status },
      );
    }),
  );
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe('withdrawing a profile shared before sharing was removed', () => {
  it('does nothing without a stored share code', async () => {
    await withStorage({}, async () => {
      const calls = fakeFetch(200);
      await expect(withdrawSharedProfile()).resolves.toBe(false);
      expect(calls).toEqual([]);
    });
  });

  it('unpublishes once and forgets the code', async () => {
    await withStorage({ [CODE_KEY]: 'abc12345' }, async () => {
      const calls = fakeFetch(200);
      await expect(withdrawSharedProfile()).resolves.toBe(true);
      expect(calls[0]).toMatchObject({ action: 'unpublish' });
      expect(localStorage.getItem(CODE_KEY)).toBeNull();
    });
  });

  it('keeps the code to try again when the server fails', async () => {
    await withStorage({ [CODE_KEY]: 'abc12345' }, async () => {
      fakeFetch(500);
      await expect(withdrawSharedProfile()).resolves.toBe(false);
      expect(localStorage.getItem(CODE_KEY)).toBe('abc12345');
    });
  });
});
