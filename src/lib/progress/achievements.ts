/*
 * Achievements are the badges on the profile page. Like the milestones they are a pure view over
 * data the app already keeps (activity log, streak, vocabulary progress), so nothing is invented
 * and a fresh install simply has everything still locked.
 */
import { completedIds, countActivity, type ActivityEvent, type ActivityKind } from './activity.js';

export type AchievementId =
  | 'first_step'
  | 'vocab_100'
  | 'story_5'
  | 'reading_5'
  | 'grammar_50'
  | 'perfect_10'
  | 'streak_3'
  | 'streak_7'
  | 'mastered_50'
  | 'all_rounder'
  | 'streak_14'
  | 'vocab_500'
  | 'perfect_30'
  | 'reading_15'
  | 'story_15'
  | 'grammar_200'
  | 'mastered_200'
  | 'streak_30'
  | 'scribble_champion'
  | 'scribble_legend';

export type Achievement = {
  id: AchievementId;
  value: number;
  target: number;
  done: boolean;
};

export type AchievementInput = {
  activity: ActivityEvent[];
  bestStreak: number;
  masteredWords: number;
  /** Scribble matches won in Telegram groups (src/lib/scribble/scribbleWins.ts). */
  scribbleWins?: number;
  /** Achievements finished earlier (see `readEarnedAchievements`); they stay finished. */
  earned?: readonly string[];
};

// Every mode that leaves an event in the activity log; clearing tricky words is a bonus, not a mode.
const MODES: ActivityKind[] = [
  'vocab',
  'grammar',
  'reading',
  'story',
  'listen',
  'pronunciation',
  'circle',
  'wordle',
  'hangman',
  'taboo',
  'alltag',
];

function distinctModes(activity: ActivityEvent[]): number {
  const seen = new Set<ActivityKind>();
  for (const event of activity) if (MODES.includes(event.kind)) seen.add(event.kind);
  return seen.size;
}

// Quick wins first, so the grid fills up early and the long roads stay motivating.
const ORDER: { id: AchievementId; target: number; value: (input: AchievementInput) => number }[] = [
  { id: 'first_step', target: 1, value: (input) => input.activity.length },
  { id: 'streak_3', target: 3, value: (input) => input.bestStreak },
  { id: 'vocab_100', target: 100, value: (input) => countActivity(input.activity, 'vocab') },
  { id: 'story_5', target: 5, value: (input) => completedIds(input.activity, 'story').length },
  { id: 'reading_5', target: 5, value: (input) => completedIds(input.activity, 'reading').length },
  {
    id: 'perfect_10',
    target: 10,
    value: (input) =>
      countActivity(input.activity, 'pronunciation', 0, Number.MAX_SAFE_INTEGER, (event) => event.perfect === true),
  },
  { id: 'streak_7', target: 7, value: (input) => input.bestStreak },
  { id: 'grammar_50', target: 50, value: (input) => countActivity(input.activity, 'grammar') },
  { id: 'mastered_50', target: 50, value: (input) => input.masteredWords },
  { id: 'all_rounder', target: MODES.length, value: (input) => distinctModes(input.activity) },
  // The long roads: each brings a new face, eyes or nose for the learner's character.
  { id: 'streak_14', target: 14, value: (input) => input.bestStreak },
  { id: 'vocab_500', target: 500, value: (input) => countActivity(input.activity, 'vocab') },
  {
    id: 'perfect_30',
    target: 30,
    value: (input) =>
      countActivity(input.activity, 'pronunciation', 0, Number.MAX_SAFE_INTEGER, (event) => event.perfect === true),
  },
  { id: 'reading_15', target: 15, value: (input) => completedIds(input.activity, 'reading').length },
  { id: 'story_15', target: 15, value: (input) => completedIds(input.activity, 'story').length },
  { id: 'grammar_200', target: 200, value: (input) => countActivity(input.activity, 'grammar') },
  { id: 'mastered_200', target: 200, value: (input) => input.masteredWords },
  { id: 'streak_30', target: 30, value: (input) => input.bestStreak },
  // Winning a five-round Scribble match in a Telegram group: once, and ten times.
  { id: 'scribble_champion', target: 1, value: (input) => input.scribbleWins ?? 0 },
  { id: 'scribble_legend', target: 10, value: (input) => input.scribbleWins ?? 0 },
];

export function buildAchievements(input: AchievementInput): Achievement[] {
  return ORDER.map(({ id, target, value }) => {
    // The activity log only keeps the latest events, so its counts can fall again; an achievement
    // that was reached once must not lock itself after enough other activity.
    const current = input.earned?.includes(id) ? target : Math.max(0, value(input));
    return { id, value: Math.min(current, target), target, done: current >= target };
  });
}

// The finished achievements, kept apart from the capped activity log. The key starts with
// `wordcircle-`, so it travels with the progress sync (lists of ids are joined).
export const EARNED_ACHIEVEMENTS_KEY = 'wordcircle-achievements-earned-v1';

export function readEarnedAchievements(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): string[] {
  try {
    const saved: unknown = JSON.parse(storage?.getItem(EARNED_ACHIEVEMENTS_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** Remembers every finished achievement; returns the ids now stored. */
export function rememberEarnedAchievements(
  achievements: Achievement[],
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = globalThis.localStorage,
): string[] {
  const earned = readEarnedAchievements(storage);
  const added = achievements
    .filter((achievement) => achievement.done && !earned.includes(achievement.id))
    .map((achievement) => achievement.id);
  if (!added.length) return earned;
  const next = [...earned, ...added];
  try {
    storage?.setItem(EARNED_ACHIEVEMENTS_KEY, JSON.stringify(next));
  } catch {
    /* full storage: the next check tries again */
  }
  return next;
}

export function unlockedCount(achievements: Achievement[]): number {
  return achievements.filter((achievement) => achievement.done).length;
}
