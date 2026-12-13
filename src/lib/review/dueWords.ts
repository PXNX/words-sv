// The words the shared review ledger says are due and that the word quiz can actually ask: they
// belong to the current level and have a definition. Home, Repeat, the exam coach and the
// `/vocab?due=1` session all count from here, so every "N words due" matches the session it opens.
import { wordDefinitions, wordPools, type Language, type VocabularyLevel } from '#lib/data/vocabulary.js';
import { dueReviewEntries, readReviewLedger, type ReviewLedger } from './ledger.js';

/** How many due words one `/vocab?due=1` session asks before topping up with fresh ones. */
export const DUE_SESSION_SIZE = 4;

export function dueLevelWords(
  language: Language,
  level: VocabularyLevel,
  now: number = Date.now(),
  ledger: ReviewLedger = readReviewLedger(),
): string[] {
  const due = dueReviewEntries(language, now, ledger);
  const pool = new Set(wordPools[language]?.[level] ?? []);
  // Before the level's words have loaded, the word-sourced entries are the best estimate.
  if (pool.size === 0)
    return due.filter(({ entry }) => entry.source === 'vocab' || entry.source === 'reading').map(({ item }) => item);
  const definitions = wordDefinitions[language] ?? {};
  return due.filter(({ item }) => pool.has(item) && Boolean(definitions[item])).map(({ item }) => item);
}
