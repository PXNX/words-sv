/*
 * The word of the day: one word from what the learner has not learned yet or keeps getting wrong,
 * picked deterministically for a day (same word all day, a new one tomorrow) so it can be shown
 * anywhere without saving anything. Pure; the caller supplies the words and their state.
 */
import type { ReviewProgress } from '#lib/vocab/spacedRepetition.js';

export interface WordOfDayPick {
  word: string;
  /** True when the word was recently answered wrong somewhere, not just never seen. */
  missed: boolean;
  /** True when the spaced repetition schedule says it is due. */
  due: boolean;
  /** Repetitions so far (0 = never practised). */
  repetitions: number;
}

/** A small, stable hash of a string (FNV-1a), for the daily pick. */
export function dayHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

/**
 * Words worth offering today, best first: words answered wrong (more misses first), then words
 * due for review, then words never practised, then the shaky ones. Fully mastered words are left out.
 */
export function wordOfDayPool(
  words: readonly string[],
  states: ReadonlyArray<ReviewProgress | undefined>,
  missed: ReadonlyMap<string, number>,
  masteredAt: number,
  now = Date.now(),
): WordOfDayPick[] {
  const pool: Array<WordOfDayPick & { rank: number }> = [];
  for (const [index, word] of words.entries()) {
    const state = states[index];
    const repetitions = state?.repetitions ?? 0;
    if (repetitions >= masteredAt) continue;
    const wrong = missed.get(word) ?? 0;
    const due = state !== undefined && state.dueAt <= now;
    const rank = wrong > 0 ? 3 : due && repetitions > 0 ? 2 : repetitions === 0 ? 1 : 0;
    pool.push({ word, missed: wrong > 0, due, repetitions, rank });
  }
  return pool
    .sort(
      (left, right) =>
        right.rank - left.rank ||
        (missed.get(right.word) ?? 0) - (missed.get(left.word) ?? 0) ||
        left.repetitions - right.repetitions ||
        left.word.localeCompare(right.word),
    )
    .map(({ rank: _rank, ...pick }) => pick);
}

/**
 * The pick for a day: the same word for the same day and language, a new one on the next day. It
 * comes from the best tier of the (sorted) pool, so missed words really are preferred over the rest.
 */
export function pickWordOfDay(pool: readonly WordOfDayPick[], dateKey: string, salt = ''): WordOfDayPick | null {
  if (!pool.length) return null;
  const tier = (pick: WordOfDayPick) =>
    pick.missed ? 3 : pick.due && pick.repetitions > 0 ? 2 : pick.repetitions === 0 ? 1 : 0;
  const best = tier(pool[0]!);
  const candidates = pool.filter((pick) => tier(pick) === best);
  return candidates[dayHash(`${dateKey}|${salt}`) % candidates.length] ?? null;
}
