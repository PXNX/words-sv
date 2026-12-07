import { isLetterWord, normalizePlayableWord } from '../wordle/wordleWords';
import type { KeyboardLayout } from '../wordle/keyboardLayouts';

export type PairsCard = {
  id: number;
  pairId: string;
  kind: 'word' | 'definition';
  text: string;
};

export type PairsPair = { word: string; definition: string };

/** Words that have a definition and are typeable on the layout. */
export function pairsCandidates(
  words: string[],
  definitions: Record<string, string> | undefined,
  layout: KeyboardLayout
): PairsPair[] {
  const letters = new Set([...layout.rows.flatMap((row) => Array.from(row)), ...layout.extras]);
  const seen = new Set<string>();
  const result: PairsPair[] = [];
  for (const raw of words) {
    const word = normalizePlayableWord(raw);
    if (seen.has(word)) continue;
    if (!isLetterWord(word, 3, 10)) continue;
    if (!Array.from(word).every((letter) => letters.has(letter))) continue;
    const definition = definitions?.[word]?.trim();
    if (!definition) continue;
    seen.add(word);
    result.push({ word, definition });
  }
  return result;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Picks `count` pairs, preferring words not seen recently. */
export function pickPairs(
  candidates: readonly PairsPair[],
  count: number,
  recent: readonly string[],
  random: () => number = Math.random
): PairsPair[] {
  const fresh = candidates.filter((pair) => !recent.includes(pair.word));
  const pool = fresh.length >= count ? fresh : candidates;
  return shuffle([...pool], random).slice(0, Math.min(count, pool.length));
}

/** Builds a shuffled deck of word+definition cards for the given pairs. */
export function buildDeck(pairs: readonly PairsPair[], random: () => number = Math.random): PairsCard[] {
  let id = 0;
  const cards: PairsCard[] = [];
  for (const pair of pairs) {
    cards.push({ id: id++, pairId: pair.word, kind: 'word', text: pair.word });
    cards.push({ id: id++, pairId: pair.word, kind: 'definition', text: pair.definition });
  }
  return shuffle(cards, random);
}

export function isMatch(a: PairsCard, b: PairsCard): boolean {
  return a.id !== b.id && a.pairId === b.pairId;
}

export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

/**
 * Where the focus goes when an arrow key is pressed on a card grid: left/right stay inside the row,
 * up/down move a row and stop at the edges. In a right-to-left interface the horizontal keys
 * follow what the learner sees. `-1` (nothing focused yet) starts at the first or last card.
 */
export function moveInGrid(index: number, key: GridKey, columns: number, count: number, rtl = false): number {
  if (count <= 0 || columns <= 0) return -1;
  if (index < 0 || index >= count) return key === 'ArrowLeft' || key === 'ArrowUp' ? count - 1 : 0;
  const row = Math.floor(index / columns);
  const rowStart = row * columns;
  const rowEnd = Math.min(count - 1, rowStart + columns - 1);
  if (key === 'ArrowUp') return Math.max(0, index - columns);
  if (key === 'ArrowDown') return Math.min(count - 1, index + columns);
  const step = (key === 'ArrowRight') !== rtl ? 1 : -1;
  return Math.min(rowEnd, Math.max(rowStart, index + step));
}
