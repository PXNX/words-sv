import { describe, expect, it } from 'vitest';
import { wiktionaryUrl } from '../src/lib/vocab/wiktionary';
import {
  addFlag,
  flagsAsText,
  normalizeFlags,
  readFlags,
  removeFlag,
  writeFlags,
  type ContentFlag,
} from '../src/lib/content/flags';
import { withStorage } from './support/storage';

describe('wiktionary links', () => {
  it('goes to the learning language wiki and encodes the word', () => {
    expect(wiktionaryUrl('de', 'Haus')).toBe('https://de.wiktionary.org/wiki/Haus');
    expect(wiktionaryUrl('uk', 'кіт')).toBe(`https://uk.wiktionary.org/wiki/${encodeURIComponent('кіт')}`);
    expect(wiktionaryUrl('en', 'ice cream')).toBe('https://en.wiktionary.org/wiki/ice%20cream');
  });
});

const flag = (overrides: Partial<ContentFlag> = {}): ContentFlag => ({
  item: 'de:HAUS',
  kind: 'word',
  language: 'de',
  text: 'Haus',
  note: '',
  ts: 1,
  ...overrides,
});

describe('content flags', () => {
  it('keeps the newest flag per item, first, and caps the list', () => {
    const one = addFlag([], flag({ ts: 1 }));
    const two = addFlag(one, flag({ item: 'de:BAUM', ts: 2 }));
    const updated = addFlag(two, flag({ note: 'wrong plural', ts: 3 }));
    expect(updated.map((entry) => entry.item)).toEqual(['de:HAUS', 'de:BAUM']);
    expect(updated[0]!.note).toBe('wrong plural');
    expect(addFlag(updated, flag({ item: 'de:BAUM' }))).toHaveLength(2);
    expect(removeFlag(updated, 'de:HAUS').map((entry) => entry.item)).toEqual(['de:BAUM']);
  });

  it('drops malformed entries', () => {
    expect(normalizeFlags(null)).toEqual([]);
    expect(normalizeFlags([{ item: 'x', kind: 'nope', language: 'de', ts: 1 }, flag(), 42])).toHaveLength(1);
    expect(normalizeFlags([flag({ item: '' })])).toEqual([]);
    expect(normalizeFlags([flag({ note: 'x'.repeat(900) })])[0]!.note).toHaveLength(500);
  });

  it('writes a readable report', () => {
    const text = flagsAsText([flag({ text: 'Haus', note: 'plural is Häuser' })]);
    expect(text).toContain('[word · de] de:HAUS');
    expect(text).toContain('Haus');
    expect(text).toContain('→ plural is Häuser');
  });

  it('round-trips through the device storage', async () => {
    await withStorage({}, () => {
      expect(readFlags()).toEqual([]);
      writeFlags([flag()]);
      expect(readFlags()).toEqual([flag()]);
    });
    await withStorage({ 'wordcircle-content-flags-v1': 'broken' }, () => {
      expect(readFlags()).toEqual([]);
    });
  });
});
