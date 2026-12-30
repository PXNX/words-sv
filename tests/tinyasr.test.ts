import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resampleTo16k, TINYASR_SAMPLE_RATE } from '../src/lib/voice/tinyAsrAudio';
import { joinTinyAsrWords, parseTinyAsrWords } from '../src/lib/voice/tinyAsrText';
import {
  TINYASR_LANGUAGES,
  TINYASR_MODELS,
  assertTinyAsrLanguage,
  tinyAsrLanguageSupported,
  tinyAsrModelForFile,
} from '../src/lib/voice/tinyAsrModels';
import {
  TINYASR_API_VERSION,
  TINYASR_VAD_BYTES,
  TINYASR_WASM_FILES,
  sha256Hex,
  tinyAsrDownloadBytes,
  tinyAsrLanguageBytes,
  tinyAsrMissingBytes,
  verifyTinyAsrSha256,
  deleteTinyAsrLanguage,
  tinyAsrModelUrl,
  tinyAsrVadUrl,
} from '../src/lib/voice/tinyAsrFiles';
import { instantiateTinyAsr, loadTinyAsrModel } from '../src/lib/voice/tinyAsrCore';
import { clearTinyAsrProgress, setTinyAsrProgress, tinyAsrProgress } from '../src/lib/voice/tinyAsrProgress.svelte';
import {
  createWorkerClient,
  type Call,
  type Port,
  type ReplyMessage,
  type RequestMessage,
} from '../src/lib/workers/protocol';

describe('TinyASR language packs', () => {
  it('maps every app language to a valid pack and language code', () => {
    expect(TINYASR_LANGUAGES).toEqual(['de', 'en', 'fr', 'it', 'es', 'pt', 'uk', 'ru', 'el', 'ar', 'fa', 'ja', 'zh']);
    const packs = new Map<string, { bytes: number; sha256: string }>();
    for (const language of TINYASR_LANGUAGES) {
      const model = TINYASR_MODELS[language];
      expect(model.file).toMatch(/^[a-z-]+\.tzf\.gz$/u);
      expect(model.lang).toBeTruthy();
      expect(model.bytes).toBeGreaterThan(30_000_000);
      expect(model.sha256).toMatch(/^[0-9a-f]{64}$/u);
      const previous = packs.get(model.file);
      if (previous) {
        expect(previous.bytes).toBe(model.bytes);
        expect(previous.sha256).toBe(model.sha256);
      } else {
        packs.set(model.file, { bytes: model.bytes, sha256: model.sha256 });
      }
    }
    expect(packs.size).toBe(8);
  });
});

describe('TinyASR words', () => {
  it('parses the file API JSON and spaces Latin words', () => {
    const words = parseTinyAsrWords(
      '[{"text":"And","start":0.48,"end":0.52},{"text":"so","start":0.8,"end":0.84},{"text":"Americans.","start":1.68,"end":2.2}]',
    );
    expect(words).toEqual([
      { text: 'And', start: 0.48, end: 0.52 },
      { text: 'so', start: 0.8, end: 0.84 },
      { text: 'Americans.', start: 1.68, end: 2.2 },
    ]);
    expect(joinTinyAsrWords(words)).toBe('And so Americans.');
  });

  it('does not insert spaces before join=true words (Chinese characters)', () => {
    const words = [
      { text: '你', start: 0, end: 0.2 },
      { text: '好', start: 0.2, end: 0.4, join: true },
      { text: '，', start: 0.4, end: 0.5, join: true },
      { text: '世界', start: 0.5, end: 0.8, join: true },
      { text: '！', start: 0.8, end: 0.9, join: true },
    ];
    expect(joinTinyAsrWords(words)).toBe('你好，世界！');
  });

  it('keeps paragraph breaks without doubling spaces and rejects malformed JSON', () => {
    expect(joinTinyAsrWords([{ text: 'Hello' }, { text: '\n\n' }, { text: 'World' }])).toBe('Hello\n\nWorld');
    expect(joinTinyAsrWords([])).toBe('');
    expect(() => parseTinyAsrWords('{}')).toThrow();
    expect(() => parseTinyAsrWords('[{"start":1}]')).toThrow();
    expect(parseTinyAsrWords('[]')).toEqual([]);
  });
});

describe('TinyASR resampling', () => {
  it('leaves 16 kHz audio alone and resamples other rates to 16 kHz', () => {
    const samples = Float32Array.from({ length: 480 }, (_, i) => Math.sin((i / 480) * Math.PI * 2));
    expect(resampleTo16k(samples, TINYASR_SAMPLE_RATE)).toBe(samples);
    expect(resampleTo16k(samples, 48000)).toHaveLength(160);
    expect(resampleTo16k(samples, 44100)).toHaveLength(Math.round((480 * 16000) / 44100));
    expect(resampleTo16k(new Float32Array(0), 48000)).toHaveLength(0);
  });

  it('averages three taps when downsampling by 2x or more', () => {
    const impulse = new Float32Array(48);
    impulse[4] = 3;
    const out = resampleTo16k(impulse, 48000);
    expect(out).toHaveLength(16);
    expect(out[1]).toBeCloseTo(1, 5);
    expect(out[0]).toBeCloseTo(0, 5);
    expect(out[2]).toBeCloseTo(0, 5);
  });
});

describe('TinyASR WASM builds', () => {
  const root = join(import.meta.dirname, '..');

  for (const build of TINYASR_WASM_FILES) {
    it(`${build.name} validates and reports API version ${TINYASR_API_VERSION}`, () => {
      const bytes = readFileSync(join(root, 'static', 'tinyasr', build.name));
      expect(WebAssembly.validate(bytes)).toBe(true);
      const wasm = instantiateTinyAsr(new Uint8Array(bytes));
      expect(wasm.tinyasr_version()).toBe(TINYASR_API_VERSION);
    });
  }
});

describe('TinyASR integrity and download helpers', () => {
  it('hashes bytes and rejects mismatches with a clear error', async () => {
    const bytes = new TextEncoder().encode('abc');
    await expect(sha256Hex(bytes)).resolves.toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    await expect(
      verifyTinyAsrSha256(bytes, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'test.bin'),
    ).resolves.toBeUndefined();
    await expect(verifyTinyAsrSha256(bytes, '0'.repeat(64), 'model.tzf.gz')).rejects.toThrow(
      /model\.tzf\.gz.*SHA-256/u,
    );
  });

  it('does not count the shared VAD again when it is already cached', () => {
    const model = { bytes: 1_000 };
    expect(tinyAsrDownloadBytes(model)).toBe(1_000 + TINYASR_VAD_BYTES);
    expect(tinyAsrDownloadBytes(model, { vadCached: true })).toBe(1_000);
    expect(tinyAsrMissingBytes(model, { packCached: false, vadCached: false })).toBe(1_000 + TINYASR_VAD_BYTES);
    expect(tinyAsrMissingBytes(model, { packCached: false, vadCached: true })).toBe(1_000);
    expect(tinyAsrMissingBytes(model, { packCached: true, vadCached: false })).toBe(TINYASR_VAD_BYTES);
    expect(tinyAsrMissingBytes(model, { packCached: true, vadCached: true })).toBe(0);
  });

  it('finds pack metadata by file and checks the pack language list', () => {
    expect(tinyAsrModelForFile('en-ru-uk.tzf.gz')).toMatchObject({ file: 'en-ru-uk.tzf.gz', lang: 'en' });
    expect(tinyAsrModelForFile('missing.tzf.gz')).toBeNull();
    expect(tinyAsrLanguageSupported(['en', 'ru'], 'en')).toBe(true);
    expect(tinyAsrLanguageSupported(['en', 'ru'], 'de')).toBe(false);
    expect(() => assertTinyAsrLanguage(['en', 'ru'], 'de', 'en-ru-uk.tzf.gz')).toThrow(/no language de.*en, ru/u);
    expect(() => assertTinyAsrLanguage(['en'], 'en', 'en.tzf.gz')).not.toThrow();
  });

  it('deletes one language pack and keeps the shared VAD while another pack remains', async () => {
    const entries = new Map<string, Response>();
    const keyOf = (key: unknown) => (typeof key === 'string' ? key : (key as Request).url);
    const cache = {
      match: async (key: unknown) => entries.get(keyOf(key)),
      keys: async () => [...entries.keys()].map((url) => ({ url }) as Request),
      delete: async (key: unknown) => entries.delete(keyOf(key)),
    };
    vi.stubGlobal('caches', { open: async () => cache });
    try {
      entries.set(tinyAsrModelUrl('fr-de.tzf.gz'), new Response(new Uint8Array([1])));
      entries.set(tinyAsrModelUrl('en-ru-uk.tzf.gz'), new Response(new Uint8Array([2])));
      entries.set(tinyAsrVadUrl(), new Response(new Uint8Array([3])));
      await expect(tinyAsrLanguageBytes('de')).resolves.toBe(TINYASR_MODELS.de.bytes);
      await deleteTinyAsrLanguage('de');
      expect(entries.has(tinyAsrModelUrl('fr-de.tzf.gz'))).toBe(false);
      expect(entries.has(tinyAsrModelUrl('en-ru-uk.tzf.gz'))).toBe(true);
      expect(entries.has(tinyAsrVadUrl())).toBe(true);
      await deleteTinyAsrLanguage('en');
      expect(entries.has(tinyAsrModelUrl('en-ru-uk.tzf.gz'))).toBe(false);
      expect(entries.has(tinyAsrVadUrl())).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('tracks and clears per-language download progress', () => {
    setTinyAsrProgress('de', 10, 100);
    setTinyAsrProgress('en', 25, 50);
    expect(tinyAsrProgress.de).toEqual({ loaded: 10, total: 100 });
    expect(tinyAsrProgress.en).toEqual({ loaded: 25, total: 50 });
    clearTinyAsrProgress('de');
    expect(tinyAsrProgress.de).toBeUndefined();
    expect(tinyAsrProgress.en).toEqual({ loaded: 25, total: 50 });
    clearTinyAsrProgress('en');
  });

  it('rejects a zero allocation before touching WASM memory', () => {
    const wasm = {
      memory: new WebAssembly.Memory({ initial: 1 }),
      tinyasr_alloc: () => 0,
      tinyasr_dealloc: () => {
        throw new Error('should not deallocate');
      },
    } as unknown as Parameters<typeof loadTinyAsrModel>[0];
    expect(() => loadTinyAsrModel(wasm, new Uint8Array([1]), new Uint8Array([2]))).toThrow(/could not allocate/iu);
  });
});

type ProbeProtocol = { work: Call<Record<never, never>, string> };

describe('worker client restart reporting', () => {
  it('reports timeouts and worker crashes to onRestart and fails waiting calls', async () => {
    vi.useFakeTimers();
    try {
      const listeners = new Map<string, (event: unknown) => void>();
      const port = {
        postMessage: vi.fn(),
        addEventListener(type: string, listener: (event: unknown) => void) {
          listeners.set(type, listener);
        },
        terminate: vi.fn(),
      } as unknown as Port<ReplyMessage<ProbeProtocol>, RequestMessage<ProbeProtocol>>;
      const reasons: string[] = [];
      const client = createWorkerClient<ProbeProtocol>(() => port, {
        onRestart: (reason) => reasons.push(reason),
        crashMessage: 'worker_crashed',
      });
      const timedOut = client.request('work', {}, { timeoutMs: 50 });
      const timeoutAssertion = expect(timedOut).rejects.toThrow('timeout');
      await vi.advanceTimersByTimeAsync(50);
      await timeoutAssertion;
      expect(reasons).toEqual(['timeout']);
      expect(port.terminate).toHaveBeenCalledOnce();

      const crashed = client.request('work', {});
      const crashAssertion = expect(crashed).rejects.toThrow('worker_crashed');
      listeners.get('error')?.({ message: '' });
      await crashAssertion;
      expect(reasons).toEqual(['timeout', 'worker_crashed']);
    } finally {
      vi.useRealTimers();
    }
  });
});
