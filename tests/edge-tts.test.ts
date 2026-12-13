import { afterEach, describe, expect, it, vi } from 'vitest';

// Fresh module registry per test, so the voice cache and the settings start empty.
async function fresh({ key = 'test-key', region = 'westeurope' } = {}) {
  vi.resetModules();
  const [{ settings }, edge] = await Promise.all([
    import('../src/lib/state/settings.svelte.js'),
    import('../src/lib/voice/edgeTts.js'),
  ]);
  settings.edgeKey = key;
  settings.edgeRegion = region;
  return edge;
}
const voice = { voiceId: 'de-DE-KatjaNeural', locale: 'de-DE', gender: 'female' as const };

afterEach(() => vi.unstubAllGlobals());

describe('Edge voices', () => {
  it('lists and caches the voices from the Azure endpoint', async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(
          JSON.stringify([
            { ShortName: 'de-DE-KatjaNeural', Gender: 'Female', Locale: 'de-DE' },
            { ShortName: 'de-DE-ConradNeural', Gender: 'Male', Locale: 'de-DE' },
          ]),
          { status: 200 },
        ),
    );
    vi.stubGlobal('fetch', fetcher);
    const { listEdgeVoices } = await fresh();
    await expect(listEdgeVoices()).resolves.toEqual([
      { voiceId: 'de-DE-KatjaNeural', locale: 'de-DE', gender: 'female' },
      { voiceId: 'de-DE-ConradNeural', locale: 'de-DE', gender: 'male' },
    ]);
    await listEdgeVoices();
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://westeurope.tts.speech.microsoft.com/cognitiveservices/voices/list');
    expect((init.headers as Record<string, string>)['Ocp-Apim-Subscription-Key']).toBe('test-key');
  });

  it('reports a refused key', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('nope', { status: 403 })),
    );
    const { listEdgeVoices } = await fresh();
    await expect(listEdgeVoices()).rejects.toThrow('refused');
  });

  it('needs a key before it lists anything', async () => {
    const { listEdgeVoices } = await fresh({ key: '' });
    await expect(listEdgeVoices()).rejects.toThrow('speech key');
  });
});

describe('speaking through Edge', () => {
  it('posts the escaped SSML with the key and returns the audio', async () => {
    const fetcher = vi.fn(async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }));
    vi.stubGlobal('fetch', fetcher);
    const { speakEdge } = await fresh();
    await expect(speakEdge('Hallo & Welt', voice, 1.2, 0.9)).resolves.toEqual(new Uint8Array([1, 2, 3]).buffer);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1');
    expect(init.method).toBe('POST');
    const headers = init.headers as Record<string, string>;
    expect(headers['Ocp-Apim-Subscription-Key']).toBe('test-key');
    expect(headers['Content-Type']).toBe('application/ssml+xml');
    expect(headers['X-Microsoft-OutputFormat']).toContain('mp3');
    expect(init.body).toContain('Hallo &amp; Welt');
    expect(init.body).toContain("rate='+20%'");
    expect(init.body).toContain("pitch='-10%'");
    expect(init.body).toContain('de-DE-KatjaNeural');
  });

  it('reports a refused key and needs one', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('nope', { status: 401 })),
    );
    const { speakEdge } = await fresh();
    await expect(speakEdge('Hallo', voice)).rejects.toThrow('refused');

    const without = await fresh({ key: '' });
    await expect(without.speakEdge('Hallo', voice)).rejects.toThrow('speech key');
  });

  it('never builds a URL out of a wild region', async () => {
    const fetcher = vi.fn(
      async (_url: string, _init?: RequestInit) => new Response(new Uint8Array([1]), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetcher);
    const { speakEdge } = await fresh({ region: 'evil.example/x' });
    await speakEdge('Hallo', voice);
    expect(fetcher.mock.calls[0]?.[0]).toBe('https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1');
  });
});
