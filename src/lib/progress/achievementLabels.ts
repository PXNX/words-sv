// Achievement names, so the pure model (achievements.ts) only deals with ids and numbers.
import { m } from '#lib/paraglide/messages.js';
import type { AchievementId } from './achievements.js';

import type { Locale as AppLocale } from '#lib/paraglide/runtime.js';

type Locale = { locale: AppLocale };

const LABELS: Record<AchievementId, (locale: Locale) => string> = {
  first_step: (locale) => m.achievement_first_step({}, locale),
  vocab_100: (locale) => m.achievement_vocab_100({}, locale),
  story_5: (locale) => m.achievement_story_5({}, locale),
  reading_5: (locale) => m.achievement_reading_5({}, locale),
  grammar_50: (locale) => m.achievement_grammar_50({}, locale),
  perfect_10: (locale) => m.achievement_perfect_10({}, locale),
  streak_3: (locale) => m.achievement_streak_3({}, locale),
  streak_7: (locale) => m.achievement_streak_7({}, locale),
  mastered_50: (locale) => m.achievement_mastered_50({}, locale),
  all_rounder: (locale) => m.achievement_all_rounder({}, locale),
  streak_14: (locale) => m.achievement_streak_14({}, locale),
  vocab_500: (locale) => m.achievement_vocab_500({}, locale),
  perfect_30: (locale) => m.achievement_perfect_30({}, locale),
  reading_15: (locale) => m.achievement_reading_15({}, locale),
  story_15: (locale) => m.achievement_story_15({}, locale),
  grammar_200: (locale) => m.achievement_grammar_200({}, locale),
  mastered_200: (locale) => m.achievement_mastered_200({}, locale),
  streak_30: (locale) => m.achievement_streak_30({}, locale),
  scribble_champion: (locale) => m.achievement_scribble_champion({}, locale),
  scribble_legend: (locale) => m.achievement_scribble_legend({}, locale),
};

export const isAchievementId = (id: string): id is AchievementId => Object.hasOwn(LABELS, id);

/** The achievement's name in the interface language; null for an id this version does not know. */
export function achievementLabel(id: string, locale: Locale): string | null {
  return isAchievementId(id) ? LABELS[id](locale) : null;
}
