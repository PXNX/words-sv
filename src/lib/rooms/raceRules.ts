/*
 * How a race is scored (src/lib/rooms/protocol.ts has the limits the server applies). Every page
 * computes its own points; the same rules everywhere keep the players' scores comparable.
 */

/** Right answers in a row are worth a little more each, up to a point. */
const bonus = (combo: number, step: number, most: number) => Math.min(Math.max(0, combo - 1), most) * step;

const share = (left: number, total: number) => (total > 0 ? Math.min(1, Math.max(0, left / total)) : 0);

/** A solved Wordle: 100 for every row left including the last one, and up to 100 for the time left. */
export function wordlePoints(tries: number, maxTries: number, secondsLeft: number, seconds: number): number {
  return Math.max(1, maxTries + 1 - tries) * 100 + Math.round(100 * share(secondsLeft, seconds));
}

/** A lost Wordle still pays for what was found: 15 per green letter of the best row. */
export const wordleConsolation = (bestGreens: number): number => bestGreens * 15;

export const hangmanPoints = (livesLeft: number): number => 100 + 25 * Math.max(0, livesLeft);

export const anagramPoints = (combo: number): number => 100 + bonus(combo, 20, 5);

export const pairsPoints = (combo: number): number => 80 + bonus(combo, 15, 5);
export const PAIRS_MISS = 20;

/** A right quiz answer: at least 50, up to 100 when it comes at once. */
export function quizPoints(msLeft: number, ms: number, combo: number): number {
  return 50 + Math.round(50 * share(msLeft, ms)) + bonus(combo, 10, 5);
}

/** A found wheel word pays by its length. */
export const circlePoints = (word: string): number => [...word].length * 20;

/** Everything solved before the time is up: two points for each second that is left. */
export const finishBonus = (secondsLeft: number): number => 2 * Math.max(0, Math.floor(secondsLeft));

/** One to three stars for a result, by how much of the best possible was reached. */
export function starsFor(reached: number): 0 | 1 | 2 | 3 {
  if (reached >= 0.85) return 3;
  if (reached >= 0.55) return 2;
  return reached > 0 ? 1 : 0;
}
