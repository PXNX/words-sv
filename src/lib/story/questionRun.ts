/*
 * What the questions of a text or story are worth in its round (a share between 0 and 1 for PlayRun).
 * They stay open until the right option is found, so a miss does not cost anything: the answer that
 * follows it is just worth less, and never counts as right the first time.
 */
export function questionShare(misses: number): number {
  if (misses <= 0) return 1;
  return misses === 1 ? 0.4 : 0.2;
}

type Solved = Readonly<Record<number, unknown>>;
type Wrong = Readonly<Record<number, readonly unknown[]>>;

/** The shares of the questions that are solved already, to pick a round up where it was left. */
export function solvedShares(count: number, solved: Solved, wrong: Wrong): number[] {
  return Array.from({ length: count }, (_, index) => index)
    .filter((index) => solved[index])
    .map((index) => questionShare(wrong[index]?.length ?? 0));
}
