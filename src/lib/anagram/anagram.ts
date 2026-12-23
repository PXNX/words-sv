import { isLetterWord, normalizePlayableWord } from '../wordle/wordleWords';
import type { KeyboardLayout } from '../wordle/keyboardLayouts';

/** Words that can be played: between `minimum` and eight letters, every letter typeable on the layout. */
export function anagramCandidates(words: string[], layout: KeyboardLayout, minimum = 4): string[] {
  const letters = new Set([...layout.rows.flatMap((row) => Array.from(row)), ...layout.extras]);
  return [
    ...new Set(
      words
        .map(normalizePlayableWord)
        .filter((word) => isLetterWord(word, minimum, 8) && Array.from(word).every((letter) => letters.has(letter))),
    ),
  ];
}

/** Shuffles letters until the result differs from the original (or gives up after a few tries). */
export function scrambleWord(word: string, random = Math.random): string {
  const letters = Array.from(word);
  if (new Set(letters).size < 2) return word;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    for (let index = letters.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [letters[index], letters[swap]] = [letters[swap]!, letters[index]!];
    }
    const scrambled = letters.join('');
    if (scrambled !== word) return scrambled;
  }
  // Fallback: rotate once so a word like "AAAB" still moves.
  return word.slice(1) + word[0];
}

/** Picks a word the player hasn't seen recently, preferring fresh ones. */
export function nextAnagramWord(
  candidates: readonly string[],
  recent: readonly string[],
  random = Math.random,
): string {
  const fresh = candidates.filter((word) => !recent.includes(word));
  const pool = fresh.length > 0 ? fresh : candidates;
  return pool[Math.floor(random() * pool.length)]!;
}

export function isAnagramSolved(target: string, answer: readonly string[]): boolean {
  return target.length > 0 && answer.join('') === target;
}

/** Words in one round. */
export const ANAGRAM_ROUND = 5;

/** How many letters from the start on are already in their place. */
export function rightPrefix(target: string, answer: readonly string[]): number {
  const letters = Array.from(target);
  let count = 0;
  while (count < answer.length && count < letters.length && answer[count] === letters[count]) count += 1;
  return count;
}

/** What a solved word is worth, 0 to 1: every hint takes a part, and from two on the word ends the combo. */
export const hintShare = (hints: number): number => Math.max(0.2, (10 - 3 * hints) / 10);

/** Tiles per row on the table: words of up to six letters lie in one row, longer ones in two even rows. */
export const rackColumns = (letters: number): number => (letters <= 6 ? letters : Math.ceil(letters / 2));
