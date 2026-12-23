/* How long a story's audio still takes. Everything the learner sees is in whole seconds. */

/** Seconds left, from the milliseconds the finished parts took. */
export function remainingSeconds(elapsedMs: number, done: number, left: number): number {
  if (left <= 0) return 0;
  return Math.max(0, (left * elapsedMs) / Math.max(1, done) / 1000);
}

/** The same wait as minutes and seconds, rounded up so it never says 0 while there is work left. */
export function splitWait(seconds: number): { minutes: number; seconds: number } {
  const whole = Math.max(0, Math.ceil(seconds));
  return { minutes: Math.floor(whole / 60), seconds: whole % 60 };
}
