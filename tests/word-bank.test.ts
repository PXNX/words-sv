import { afterEach, beforeAll, describe, expect, it, test, vi } from 'vitest';
import { fakeIndexedDb } from './support/indexedDb';
import { withStorage } from './support/storage';
import { orderWords } from '../src/lib/audio/wordBankWords.js';
import { articleFor, loadLevel, spokenWord, vocabularyLevels } from '../src/lib/data/vocabulary.js';

// The vocabulary files are fetched lazily at runtime, so the lookups need the level cache warmed.
beforeAll(async () => {
  for (const level of vocabularyLevels) await loadLevel('de', level);
});

describe('orderWords', () => {
  test('puts the current round first without losing the rest of the level', () => {
    const pool = ['APFEL', 'BROT', 'HAUS', 'TISCH', 'WASSER'];
    expect(orderWords(pool, ['TISCH', 'BROT'])).toEqual(['TISCH', 'BROT', 'APFEL', 'HAUS', 'WASSER']);
  });

  test('ignores priority words that are not in the level and repeated entries', () => {
    const pool = ['APFEL', 'BROT', 'HAUS'];
    expect(orderWords(pool, ['HAUS', 'HAUS', 'AUTO'])).toEqual(['HAUS', 'APFEL', 'BROT']);
  });

  test('keeps the pool order when there is nothing to prioritise', () => {
    const pool = ['APFEL', 'BROT', 'HAUS'];
    expect(orderWords(pool)).toEqual(pool);
    expect(orderWords([])).toEqual([]);
  });
});

describe('spokenWord', () => {
  test('reads German nouns with their article and the dictionary spelling', () => {
    expect(articleFor('de', 'HAUS')).toBe('das');
    expect(spokenWord('de', 'HAUS')).toBe('das Haus');
    expect(articleFor('de', 'ABFAHRT')).toBe('die');
    expect(spokenWord('de', 'ABFAHRT')).toBe('die Abfahrt');
  });

  test('leaves words without an article alone', () => {
    expect(articleFor('de', 'LAUFEN')).toBe('');
    expect(spokenWord('de', 'LAUFEN')).toBe('laufen');
  });

  test('returns unknown words unchanged', () => {
    expect(articleFor('de', 'GIBTESNICHT')).toBe('');
    expect(spokenWord('de', 'GIBTESNICHT')).toBe('GIBTESNICHT');
  });
});

// The voice models are browser-only; this test is about the bank around the store.
const h = vi.hoisted(() => ({
  clipFromPcm: vi.fn((samples: Int16Array, sampleRate: number, playbackRate: number, volume: number) => ({
    buffer: { duration: samples.length / sampleRate },
    playbackRate,
    volume,
  })),
  playNatural: vi.fn(async () => ({ done: Promise.resolve(), seconds: 0.1, position: () => 0, stop: () => {} })),
  naturalSupported: vi.fn(() => true),
  naturalReady: vi.fn(() => true),
  prepareNatural: vi.fn(async () => undefined),
  synthesizeNaturalOnce: vi.fn(async () => ({ buffer: { duration: 1 }, playbackRate: 1, volume: 1 })),
  pcmFromClip: vi.fn(() => new Int16Array([1, 2, 3])),
}));
vi.mock('#lib/story/naturalVoices.svelte.js', () => h);

// Fresh modules and database per test: the bank keeps its known words in memory.
async function fresh() {
  vi.resetModules();
  vi.stubGlobal('indexedDB', fakeIndexedDb());
  const { settings } = await import('../src/lib/state/settings.svelte');
  const store = await import('../src/lib/audio/wordAudioStore');
  const bank = await import('../src/lib/audio/wordBank.svelte');
  return { settings, store, bank };
}

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('the shared word bank', () => {
  it('reads a stored clip and then knows it', async () => {
    await withStorage({}, async () => {
      const { settings, store, bank } = await fresh();
      await store.writeWordAudio(`${settings.clipVoiceKey}|de|Haus`, {
        samples: Int16Array.from([1, 2, 3]),
        sampleRate: 24_000,
        playbackRate: 1,
        volume: 1,
        savedAt: 1,
      });
      expect(bank.hasWordAudio('de', 'Haus')).toBe(false);
      const clip = await bank.loadWordClip('de', 'Haus');
      expect(clip).not.toBeNull();
      expect(h.clipFromPcm).toHaveBeenCalledWith(expect.any(Int16Array), 24_000, 1, 1);
      expect(bank.hasWordAudio('de', 'Haus')).toBe(true);
      // The second read comes from memory, not the store.
      await bank.loadWordClip('de', 'Haus');
      expect(h.clipFromPcm).toHaveBeenCalledTimes(1);
    });
  });

  it('gives nothing for a word that was never rendered', async () => {
    await withStorage({}, async () => {
      const { bank } = await fresh();
      await expect(bank.loadWordClip('de', 'Nope')).resolves.toBeNull();
      await expect(bank.playWordClip('de', 'Nope')).resolves.toBeNull();
      expect(h.playNatural).not.toHaveBeenCalled();
    });
  });

  it('plays a stored clip', async () => {
    await withStorage({}, async () => {
      const { settings, store, bank } = await fresh();
      await store.writeWordAudio(`${settings.clipVoiceKey}|de|Baum`, {
        samples: Int16Array.from([4]),
        sampleRate: 24_000,
        playbackRate: 1,
        volume: 1,
        savedAt: 1,
      });
      await bank.playWordClip('de', 'Baum');
      expect(h.playNatural).toHaveBeenCalledOnce();
    });
  });

  it('forgets the known words when the audio is deleted', async () => {
    await withStorage({}, async () => {
      const { settings, store, bank } = await fresh();
      await store.writeWordAudio(`${settings.clipVoiceKey}|de|Haus`, {
        samples: Int16Array.from([1]),
        sampleRate: 24_000,
        playbackRate: 1,
        volume: 1,
        savedAt: 1,
      });
      await bank.loadWordClip('de', 'Haus');
      expect(bank.hasWordAudio('de', 'Haus')).toBe(true);
      bank.forgetWordAudio();
      expect(bank.hasWordAudio('de', 'Haus')).toBe(false);
    });
  });
});
