/*
 * What a practice round is worth: points for right answers, a combo that makes them worth more, stars
 * at the end and the best round per exercise. A wrong answer only ends the combo; learning never costs
 * points.
 */

export type Run = {
  points: number;
  /** Right answers in a row, up to now. */
  combo: number;
  bestCombo: number;
  right: number;
  answered: number;
};

export const EMPTY_RUN: Run = { points: 0, combo: 0, bestCombo: 0, right: 0, answered: 0 };

export const RIGHT_POINTS = 10;
const COMBO_POINTS = 2;
const MAX_COMBO_STEPS = 5;

/** `share` is how right the answer was: 1, or less with a hint or for a graded task. 0 is wrong. */
export function answerRun(run: Run, share: number): Run {
  const part = Math.min(1, Math.max(0, share));
  const right = part >= 0.5;
  const combo = right ? run.combo + 1 : 0;
  const bonus = right ? Math.min(combo - 1, MAX_COMBO_STEPS) * COMBO_POINTS : 0;
  return {
    points: run.points + Math.round(RIGHT_POINTS * part) + bonus,
    combo,
    bestCombo: Math.max(run.bestCombo, combo),
    right: run.right + (right ? 1 : 0),
    answered: run.answered + 1,
  };
}

/** How hot the combo runs: 0 not yet, 1 from two in a row, 2 from four, 3 from seven. */
export const comboHeat = (combo: number): 0 | 1 | 2 | 3 => (combo >= 7 ? 3 : combo >= 4 ? 2 : combo >= 2 ? 1 : 0);

/** Three stars from 90 % right, two from 60 %, one for anything right. */
export function runStars({ right, answered }: Pick<Run, 'right' | 'answered'>): 0 | 1 | 2 | 3 {
  if (right <= 0 || answered <= 0) return 0;
  const share = right / answered;
  return share >= 0.9 ? 3 : share >= 0.6 ? 2 : 1;
}

/** The best round per exercise, synced: two devices' records merge to the higher one. */
export const BEST_RUNS_KEY = 'wordcircle-best-runs-v1';

export function readBestRuns(raw: string | null): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(raw ?? '{}');
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, number] => typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] > 0,
      ),
    );
  } catch {
    return {};
  }
}
