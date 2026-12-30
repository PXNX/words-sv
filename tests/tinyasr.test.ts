import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resampleTo16k, TINYASR_SAMPLE_RATE } from '../src/lib/voice/tinyAsrAudio';
import { joinTinyAsrWords, parseTinyAsrWords } from '../src/lib/voice/tinyAsrText';
import { TINYASR_LANGUAGES, TINYASR_MODELS } from '../src/lib/voice/tinyAsrModels';
import { TINYASR_API_VERSION, TINYASR_WASM_FILES } from '../src/lib/voice/tinyAsrFiles';
import { instantiateTinyAsr } from '../src/lib/voice/tinyAsrCore';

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
