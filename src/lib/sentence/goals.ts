/*
 * Goals for a text while it is being written: enough words, whole sentences, linking words, a clean page.
 * They only read the text (the same signals the graders look at) and light up as the learner types; the
 * grade itself comes from grading.ts and levelRubric.ts.
 */
import type { Level } from '#lib/domain/types.js';
import { GOOD_SENTENCES, GOOD_WORDS, type GradeMode } from './grading.js';
import { connectorsFor, LEVEL_TARGETS, scoreRubric } from './levelRubric.js';

export type WritingGoalKey = 'words' | 'sentences' | 'paragraphs' | 'links' | 'clean';
export type WritingGoal = { key: WritingGoalKey; value: number; target: number; done: boolean };

/** Sentences that already have their end mark; the one being typed does not count yet. */
const finishedSentences = (text: string) =>
  (text.match(/[^.!?…]+[.!?…]+["“”»«„'’)]*/gu) ?? []).filter((sentence) => /\p{L}/u.test(sentence));

const wordsIn = (text: string) => text.trim().split(/\s+/u).filter(Boolean);

export function writingGoals(
  text: string,
  { lang, level, mode, targetWords }: { lang: string; level: Level; mode: GradeMode; targetWords?: number | undefined },
): WritingGoal[] {
  const goal = (key: WritingGoalKey, value: number, target: number): WritingGoal => ({
    key,
    value,
    target,
    done: value >= target,
  });
  const finished = finishedSentences(text);
  const goals = [
    goal('words', wordsIn(text).length, targetWords ?? GOOD_WORDS[mode]),
    goal('sentences', finished.length, GOOD_SENTENCES[mode]),
  ];
  if (mode === 'full') goals.push(goal('paragraphs', text.split(/\n\s*\n/u).filter((part) => part.trim()).length, 2));
  const links = connectorsFor(lang, level);
  if (links.length) {
    const written = new Set(wordsIn(text).map((word) => bare(word, lang)));
    const used = links.filter((link) => written.has(link)).length;
    goals.push(goal('links', used, mode === 'full' ? LEVEL_TARGETS[level].connectors : 1));
  }
  // Only finished sentences are judged, so the goal does not flicker with every new word.
  const accuracy = scoreRubric(finished.join(' ').replace(/\s+/gu, ' '), lang, level).criteria.find(
    (criterion) => criterion.key === 'accuracy',
  );
  goals.push(goal('clean', finished.length && accuracy?.value === 0 ? 1 : 0, 1));
  return goals;
}

/** What a graded text is worth in a run: a share per goal (a missed one keeps a little) and the grade. */
export const writingShares = (goals: readonly WritingGoal[], score: number): number[] => [
  ...goals.map((goal) => (goal.done ? 1 : (0.45 * goal.value) / goal.target)),
  score,
];

const bare = (word: string, lang: string) => word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').toLocaleLowerCase(lang);

/** Linking words to offer, the learner's own level first, and whether the text already has them. */
export function linkWords(
  text: string,
  lang: string,
  level: Level,
  count = 12,
): Array<{ word: string; used: boolean }> {
  const written = new Set(wordsIn(text).map((word) => bare(word, lang)));
  return connectorsFor(lang, level)
    .reverse()
    .slice(0, count)
    .map((word) => ({ word, used: written.has(word) }));
}

/** `word` as it goes in at `start`..`end`: spaced off its neighbours, and with a capital at a sentence start. */
export function spaced(text: string, start: number, end: number, word: string): string {
  const before = text.slice(0, start);
  const after = text.slice(end);
  const opens = /(^|[.!?…]["“”»«'’)]*)\s*$/u.test(before);
  const cased = opens ? word.charAt(0).toLocaleUpperCase() + word.slice(1) : word;
  return `${before && !/\s$/u.test(before) ? ' ' : ''}${cased}${/^[\s.,;:!?…]/u.test(after) ? '' : ' '}`;
}
