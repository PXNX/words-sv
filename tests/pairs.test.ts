import { describe, expect, it } from 'vitest';
import { buildDeck, isMatch, pairsCandidates, pickPairs } from '../src/lib/pairs/pairs';
import { keyboardLayoutFor } from '../src/lib/wordle/keyboardLayouts';

const de = keyboardLayoutFor('de');

describe('pairs', () => {
  it('picks candidates that have definitions and typeable letters', () => {
    const defs = { HAUS: 'ein Gebäude', BAUM: 'eine Pflanze', CAFE: 'Ort' };
    const result = pairsCandidates(['Haus', 'Baum', 'Café', 'Xyz'], defs, de);
    expect(result).toEqual([
      { word: 'HAUS', definition: 'ein Gebäude' },
      { word: 'BAUM', definition: 'eine Pflanze' }
    ]);
  });

  it('picks fresh pairs when possible', () => {
    const candidates = [
      { word: 'HAUS', definition: 'a' },
      { word: 'BAUM', definition: 'b' },
      { word: 'KIND', definition: 'c' }
    ];
    const picked = pickPairs(candidates, 2, ['HAUS'], () => 0);
    expect(picked).toHaveLength(2);
    expect(picked.some((p) => p.word === 'HAUS')).toBe(false);
  });

  it('builds a shuffled deck with two cards per pair', () => {
    const deck = buildDeck([{ word: 'HAUS', definition: 'Gebäude' }], () => 0);
    expect(deck).toHaveLength(2);
    expect(deck.map((c) => c.kind).sort()).toEqual(['definition', 'word']);
    expect(deck.every((c) => c.pairId === 'HAUS')).toBe(true);
  });

  it('matches only cards from the same pair with different ids', () => {
    const [a, b] = buildDeck([{ word: 'HAUS', definition: 'Gebäude' }], () => 0);
    expect(isMatch(a!, b!)).toBe(true);
    expect(isMatch(a!, a!)).toBe(false);
  });
});
