import { vi } from 'vitest';

/**
 * An in-memory `Storage` for tests: the same API as localStorage, plus the backing map so a test
 * can inspect it. Modules that read localStorage at call time work with it unchanged.
 */
export function memoryStorage(initial: Record<string, string> = {}): Storage & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    get length() {
      return data.size;
    },
    key(index: number) {
      return [...data.keys()][index] ?? null;
    },
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      data.set(key, String(value));
    },
    removeItem(key: string) {
      data.delete(key);
    },
    clear() {
      data.clear();
    },
  };
}

/**
 * Runs `fn` with `localStorage` (and optionally `sessionStorage`) replaced by in-memory ones, and
 * restores the real globals afterwards - even when `fn` throws.
 */
export async function withStorage<T>(
  initial: Record<string, string>,
  fn: (storage: Storage) => T | Promise<T>,
): Promise<T> {
  const storage = memoryStorage(initial);
  vi.stubGlobal('localStorage', storage);
  try {
    return await fn(storage);
  } finally {
    vi.unstubAllGlobals();
  }
}

/** Runs `fn` at a fixed moment, so date-dependent code is deterministic. */
export async function atTime<T>(iso: string, fn: () => T | Promise<T>): Promise<T> {
  vi.useFakeTimers({ now: new Date(iso) });
  try {
    return await fn();
  } finally {
    vi.useRealTimers();
  }
}
