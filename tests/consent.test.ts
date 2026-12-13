import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';

// A fresh module per test: the acceptance is read once, at import.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/legal/consent.svelte');
}

afterEach(() => vi.unstubAllGlobals());

describe('accepting the terms', () => {
  it('starts unaccepted', async () => {
    await withStorage({}, async () => {
      expect((await fresh()).termsAccepted()).toBeNull();
    });
  });

  it('remembers the day it was accepted', async () => {
    await withStorage({}, async (storage) => {
      const consent = await fresh();
      expect(consent.termsAccepted()).toBeNull();
      consent.acceptTerms();
      const today = new Date().toISOString().slice(0, 10);
      expect(consent.termsAccepted()).toBe(today);
      expect(storage.getItem('wordcircle-terms-accepted-v1')).toBe(today);
      // A later visit reads it back.
      expect((await fresh()).termsAccepted()).toBe(today);
    });
  });

  it('still accepts for the visit when storage is blocked', async () => {
    await withStorage({}, async () => {
      vi.stubGlobal('localStorage', {
        getItem: () => null,
        setItem: () => {
          throw new Error('blocked');
        },
        removeItem: () => {},
        clear: () => {},
        key: () => null,
        length: 0,
      });
      const consent = await fresh();
      consent.acceptTerms();
      expect(consent.termsAccepted()).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
    });
  });
});
