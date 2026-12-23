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
  layout: KeyboardLayout,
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

/**
 * Picks `count` pairs, preferring words not seen recently. No two of them share a meaning, or a board
 * would show two cards that look like the right one.
 */
export function pickPairs(
  candidates: readonly PairsPair[],
  count: number,
  recent: readonly string[],
  random: () => number = Math.random,
): PairsPair[] {
  const fresh = candidates.filter((pair) => !recent.includes(pair.word));
  const pool = shuffle([...(fresh.length >= count ? fresh : candidates)], random);
  const meanings = new Set<string>();
  const picked: PairsPair[] = [];
  for (const pair of pool) {
    if (picked.length === count) break;
    if (meanings.has(pair.definition)) continue;
    meanings.add(pair.definition);
    picked.push(pair);
  }
  return picked;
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

/** Pairs on the boards of one round: a warm-up, then a bit more to remember each time. */
export const PAIRS_BOARDS: readonly number[] = [4, 5, 6];

/** The boards a level can fill: with only a few words every board is as big as they allow. */
export const boardSizes = (candidates: number): number[] =>
  candidates < 2 ? [] : PAIRS_BOARDS.map((pairs) => Math.min(pairs, candidates));

/** How many turns back a card counts as just seen. */
const FRESH_TURNS = 3;

/**
 * Whether a wrong turn was a slip of the memory: the partner of the first card had lain open only a
 * moment ago. Anything else is exploring, which is how the game is played and costs nothing.
 * `seen` holds the turn each card was last open.
 */
export function isMemorySlip(
  deck: readonly PairsCard[],
  seen: ReadonlyMap<number, number>,
  firstId: number,
  turn: number,
): boolean {
  const first = deck.find((card) => card.id === firstId);
  const partner = deck.find((card) => card.pairId === first?.pairId && card.id !== firstId);
  const last = partner && seen.get(partner.id);
  return last !== undefined && turn - last <= FRESH_TURNS;
}

/** Letters of the longest part that cannot wrap, which decides how large a card can set its text. */
export const longestPart = (text: string): number =>
  Math.max(1, ...text.split(/[\s-]+/).map((part) => Array.from(part).length));

/** Columns and rows of a board: tall on a phone, wide on a bigger screen. */
export function boardShape(cards: number, wide: boolean): { columns: number; rows: number } {
  const columns = wide ? (cards === 10 ? 5 : cards > 6 ? 4 : cards / 2) : cards > 10 ? 3 : 2;
  return { columns, rows: Math.ceil(cards / columns) };
}
