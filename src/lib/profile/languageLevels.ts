/*
 * A learner's level per language, from the vocabulary progress kept on the device: each language
 * shows the highest CEFR level they have mostly mastered (at least LEVEL_DONE of its words), plus
 * the overall share. Used by the profile and invite pages - the identity card others see.
 */
import type { LanguageVocabularyProgress, LevelMastery } from '#lib/vocab/spacedRepetition.js';
import { vocabularyLevels, type VocabularyLevel } from '#lib/data/vocabulary.js';
import type { Language } from '#lib/data/vocabulary.js';

/** A level counts as reached once most of its words are mastered. */
export const LEVEL_DONE = 0.5;

export interface LanguageLevel {
  code: Language;
  label: string;
  /** The highest level mostly mastered, or null when none is. */
  level: VocabularyLevel | null;
  mastered: number;
  total: number;
  /** Share of all words mastered, 0..1. */
  share: number;
}

/** The highest level mastered at LEVEL_DONE, reading the levels from easiest to hardest. */
export function reachedLevel(breakdown: readonly LevelMastery[]): VocabularyLevel | null {
  let reached: VocabularyLevel | null = null;
  for (const entry of breakdown) {
    if (entry.totalWords > 0 && entry.masteredWords / entry.totalWords >= LEVEL_DONE) reached = entry.level;
  }
  return reached;
}

/** One entry per language that has any progress, the strongest first. */
export function languageLevels(progress: Readonly<Record<string, LanguageVocabularyProgress>>, languages: ReadonlyArray<{ code: Language; label: string }>): LanguageLevel[] {
  const levels: LanguageLevel[] = [];
  for (const language of languages) {
    const entry = progress[language.code];
    if (!entry || entry.wordsPracticed === 0) continue;
    levels.push({
      code: language.code,
      label: language.label,
      level: reachedLevel(entry.levelBreakdown),
      mastered: entry.masteredWords,
      total: entry.totalWords,
      share: entry.totalWords > 0 ? entry.masteredWords / entry.totalWords : 0
    });
  }
  const rank = (level: VocabularyLevel | null) => (level ? vocabularyLevels.indexOf(level) + 1 : 0);
  return levels.sort((left, right) => rank(right.level) - rank(left.level) || right.share - left.share || left.code.localeCompare(right.code));
}
