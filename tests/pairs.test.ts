import { describe, expect, it } from 'vitest';
import {
  boardShape,
  boardSizes,
  buildDeck,
  isMatch,
  isMemorySlip,
  longestPart,
  pairsCandidates,
  pickPairs,
  type PairsCard,
} from '../src/lib/pairs/pairs';
import { moveInGrid } from '../src/lib/learn/gridNav';
import { keyboardLayoutFor } from '../src/lib/wordle/keyboardLayouts';

const de = keyboardLayoutFor('de');

describe('pairs', () => {
  it('picks candidates that have definitions and typeable letters', () => {
    const defs = { HAUS: 'ein Gebäude', BAUM: 'eine Pflanze', CAFE: 'Ort' };
    const result = pairsCandidates(['Haus', 'Baum', 'Café', 'Xyz'], defs, de);
    expect(result).toEqual([
      { word: 'HAUS', definition: 'ein Gebäude' },
      { word: 'BAUM', definition: 'eine Pflanze' },
    ]);
  });

  it('picks fresh pairs when possible', () => {
    const candidates = [
      { word: 'HAUS', definition: 'a' },
      { word: 'BAUM', definition: 'b' },
      { word: 'KIND', definition: 'c' },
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

  it('does not match cards from different pairs', () => {
    const deck = buildDeck(
      [
        { word: 'HAUS', definition: 'Gebäude' },
        { word: 'BAUM', definition: 'Pflanze' },
      ],
      () => 0,
    );
    const hausWord = deck.find((c) => c.pairId === 'HAUS' && c.kind === 'word')!;
    const baumDef = deck.find((c) => c.pairId === 'BAUM' && c.kind === 'definition')!;
    expect(isMatch(hausWord, baumDef)).toBe(false);
  });

  it('matches by pair id, not by kind (deck never produces same-kind pair)', () => {
    const deck = buildDeck([{ word: 'HAUS', definition: 'Gebäude' }], () => 0);
    const word = deck.find((c) => c.kind === 'word')!;
    const word2 = { ...word, id: 99 };
    expect(isMatch(word, word2)).toBe(true);
  });

  it('falls back to recent words when not enough fresh candidates', () => {
    const candidates = [
      { word: 'HAUS', definition: 'a' },
      { word: 'BAUM', definition: 'b' },
    ];
    const picked = pickPairs(candidates, 2, ['HAUS', 'BAUM'], () => 0);
    expect(picked).toHaveLength(2);
  });

  it('returns empty when no candidates', () => {
    expect(pickPairs([], 3, [])).toEqual([]);
    expect(pairsCandidates([], { HAUS: 'x' }, de)).toEqual([]);
  });

  it('builds deterministic deck with rng', () => {
    const pairs = [
      { word: 'A', definition: '1' },
      { word: 'B', definition: '2' },
    ];
    const a = buildDeck(pairs, () => 0);
    const b = buildDeck(pairs, () => 0);
    expect(a.map((c) => `${c.pairId}:${c.kind}`)).toEqual(b.map((c) => `${c.pairId}:${c.kind}`));
  });
});

describe('arrow keys on the card grid', () => {
  it('stays inside a row and moves between rows', () => {
    // 10 cards in 4 columns: rows of 4, 4 and 2.
    expect(moveInGrid(1, 'ArrowRight', 4, 10)).toBe(2);
    expect(moveInGrid(3, 'ArrowRight', 4, 10)).toBe(3);
    expect(moveInGrid(8, 'ArrowRight', 4, 10)).toBe(9);
    expect(moveInGrid(0, 'ArrowLeft', 4, 10)).toBe(0);
    expect(moveInGrid(9, 'ArrowDown', 4, 10)).toBe(9);
    expect(moveInGrid(2, 'ArrowUp', 4, 10)).toBe(0);
    expect(moveInGrid(5, 'ArrowUp', 4, 10)).toBe(1);
    expect(moveInGrid(5, 'ArrowDown', 4, 10)).toBe(9);
  });

  it('follows the reading direction', () => {
    expect(moveInGrid(1, 'ArrowRight', 4, 10, true)).toBe(0);
    expect(moveInGrid(1, 'ArrowLeft', 4, 10, true)).toBe(2);
  });

  it('starts from an end when nothing is focused', () => {
    expect(moveInGrid(-1, 'ArrowDown', 4, 10)).toBe(0);
    expect(moveInGrid(-1, 'ArrowLeft', 4, 10)).toBe(9);
    expect(moveInGrid(0, 'ArrowDown', 4, 0)).toBe(-1);
  });
});

describe('a round of pairs', () => {
  it('grows from board to board and fits a level with few words', () => {
    expect(boardSizes(700)).toEqual([4, 5, 6]);
    expect(boardSizes(5)).toEqual([4, 5, 5]);
    expect(boardSizes(2)).toEqual([2, 2, 2]);
    expect(boardSizes(1)).toEqual([]);
  });

  it('fills whole rows on a phone and on a wide screen', () => {
    for (const cards of [4, 6, 8, 10, 12])
      for (const wide of [false, true]) {
        const { columns, rows } = boardShape(cards, wide);
        expect(columns * rows).toBe(cards);
      }
    expect(boardShape(12, false)).toEqual({ columns: 3, rows: 4 });
    expect(boardShape(12, true)).toEqual({ columns: 4, rows: 3 });
  });

  it('never puts two words with the same meaning on one board', () => {
    const twins = [
      { word: 'MAIL', definition: 'Eine Nachricht.' },
      { word: 'E-MAIL', definition: 'Eine Nachricht.' },
      { word: 'HAUS', definition: 'Ein Gebäude.' },
    ];
    expect(pickPairs(twins, 3, [], () => 0.4)).toHaveLength(2);
  });

  it('only calls it a slip when the partner lay open a moment ago', () => {
    const deck: PairsCard[] = [
      { id: 0, pairId: 'HAUS', kind: 'word', text: 'HAUS' },
      { id: 1, pairId: 'HAUS', kind: 'definition', text: 'Ein Gebäude.' },
      { id: 2, pairId: 'BAUM', kind: 'word', text: 'BAUM' },
    ];
    expect(isMemorySlip(deck, new Map(), 0, 1)).toBe(false);
    expect(isMemorySlip(deck, new Map([[1, 1]]), 0, 2)).toBe(true);
    expect(isMemorySlip(deck, new Map([[1, 1]]), 0, 9)).toBe(false);
    expect(isMemorySlip(deck, new Map([[1, 1]]), 2, 2)).toBe(false);
  });

  it('measures the longest part of a text', () => {
    expect(longestPart('Ein großes Gebäude')).toBe(7);
    expect(longestPart('')).toBe(1);
  });
});
