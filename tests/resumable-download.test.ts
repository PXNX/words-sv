import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetDownload, isCached, isDownloaded, resumableDownload } from '../src/lib/offline/resumableDownload';

// The Cache API as the download uses it: string keys, stored bytes.
class FakeCache {
  store = new Map<string, Uint8Array>();
  async match(key: string) {
    const value = this.store.get(key);
    return value ? new Response(value.buffer as ArrayBuffer) : undefined;
  }
  async put(key: string, response: Response) {
    this.store.set(key, new Uint8Array(await response.arrayBuffer()));
  }
  async keys() {
    return [...this.store.keys()].map((url) => ({ url }));
  }
  async delete(request: { url: string }) {
    this.store.delete(request.url);
  }
}

function install() {
  const cache = new FakeCache();
  vi.stubGlobal('caches', { open: async () => cache });
  return cache;
}
const bytes = (length: number) => Uint8Array.from({ length }, (_, index) => index % 256);
const file = bytes(100);

function fakeFetch({ range = true, calls = [] as Array<{ method: string | undefined; range: string | null }> } = {}) {
  const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
    calls.push({ method: init?.method, range: new Headers(init?.headers).get('range') });
    if (init?.method === 'HEAD') return new Response(null, { headers: { 'content-length': '100' } });
    const asked = new Headers(init?.headers).get('range');
    if (!asked) return new Response(file);
    const [start, end] = asked.replace('bytes=', '').split('-').map(Number);
    if (!range) return new Response(file);
    return new Response(file.slice(start, end! + 1), { status: 206 });
  });
  vi.stubGlobal('fetch', fetcher);
  return { fetcher, calls };
}

afterEach(() => vi.unstubAllGlobals());

describe('resumable downloads', () => {
  it('serves a whole cached file without the network', async () => {
    const cache = install();
    cache.store.set('https://files/model.bin', file);
    const { fetcher } = fakeFetch();
    const seen: Array<[number, number]> = [];
    await expect(
      resumableDownload('https://files/model.bin', 'models', (loaded, total) => seen.push([loaded, total])),
    ).resolves.toEqual(file);
    expect(fetcher).not.toHaveBeenCalled();
    expect(seen).toEqual([[100, 100]]);
  });

  it('downloads in chunks, stores each one and reports progress', async () => {
    const cache = install();
    const { calls } = fakeFetch();
    const seen: number[] = [];
    await expect(
      resumableDownload('https://files/chunked.bin', 'models', (loaded) => seen.push(loaded)),
    ).resolves.toEqual(file);
    expect(calls.some((call) => call.method === 'HEAD')).toBe(true);
    expect(calls.some((call) => call.range === 'bytes=0-99')).toBe(true);
    expect(seen.at(-1)).toBe(100);
    expect(cache.store.has('https://files/chunked.bin?size')).toBe(true);
    expect(cache.store.has('https://files/chunked.bin?chunk=0')).toBe(true);
  });

  it('resumes from the stored chunks without the network', async () => {
    const cache = install();
    cache.store.set('https://files/resumed.bin?size', new TextEncoder().encode('100'));
    cache.store.set('https://files/resumed.bin?chunk=0', file);
    const { fetcher } = fakeFetch();
    await expect(resumableDownload('https://files/resumed.bin', 'models')).resolves.toEqual(file);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('falls back to one plain download when the server ignores Range', async () => {
    const cache = install();
    fakeFetch({ range: false });
    await expect(resumableDownload('https://files/plain.bin', 'models')).resolves.toEqual(file);
    expect(cache.store.get('https://files/plain.bin')).toEqual(file);
  });

  it('knows what opens offline', async () => {
    const cache = install();
    fakeFetch();
    expect(await isDownloaded('https://files/none.bin', 'models')).toBe(false);
    cache.store.set('https://files/size.bin?size', new TextEncoder().encode('100'));
    expect(await isDownloaded('https://files/size.bin', 'models')).toBe(false);
    cache.store.set('https://files/size.bin?chunk=0', file);
    expect(await isDownloaded('https://files/size.bin', 'models')).toBe(true);
    cache.store.set('https://files/whole.bin', file);
    expect(await isDownloaded('https://files/whole.bin', 'models')).toBe(true);
  });

  it('checks the cache offline without asking the network', async () => {
    const cache = install();
    const { fetcher } = fakeFetch();
    expect(await isCached('https://files/none.bin', 'models')).toBe(false);
    cache.store.set('https://files/size.bin?size', new TextEncoder().encode('100'));
    expect(await isCached('https://files/size.bin', 'models')).toBe(false);
    cache.store.set('https://files/size.bin?chunk=0', file);
    expect(await isCached('https://files/size.bin', 'models')).toBe(true);
    cache.store.set('https://files/whole.bin', file);
    expect(await isCached('https://files/whole.bin', 'models')).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('forgets one file and leaves the others', async () => {
    const cache = install();
    cache.store.set('https://files/a.bin', file);
    cache.store.set('https://files/a.bin?size', new TextEncoder().encode('100'));
    cache.store.set('https://files/a.bin?chunk=0', file);
    cache.store.set('https://files/b.bin', file);
    await forgetDownload('https://files/a.bin', 'models');
    expect([...cache.store.keys()]).toEqual(['https://files/b.bin']);
  });
});
