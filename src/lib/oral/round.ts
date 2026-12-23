/*
 * Rounds for the speaking and listening modes: which items a round takes, and what an attempt is
 * worth in it (a share between 0 and 1 for PlayRun).
 */
export const ORAL_ROUND = 8;

/** `size` items in random order; the ones in `recent` (the round before) only fill up the rest. */
export function drawRound<T>(items: readonly T[], size: number, random: () => number, recent: readonly T[] = []): T[] {
  const mixed = [...items];
  for (let index = mixed.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [mixed[index], mixed[swap]] = [mixed[swap]!, mixed[index]!];
  }
  const fresh = mixed.filter((item) => !recent.includes(item));
  return [...fresh, ...mixed.filter((item) => recent.includes(item))].slice(0, size);
}

/** A repeated sentence or word: full marks at once, a little less after a miss or when only close. */
export function attemptShare(verdict: 'good' | 'close' | 'retry', misses: number): number {
  if (verdict === 'retry') return 0;
  if (verdict === 'close') return 0.6;
  return misses > 0 ? 0.7 : 1;
}

/** A free answer counts as right with its first keyword; every further one makes it worth more. */
export function keywordShare(used: number, total: number): number {
  if (used <= 0 || total <= 0) return 0;
  return Math.min(1, 0.5 + (used / total) * 0.5);
}

/** The keywords (whole words only: „ich“ is not in „nicht“) that `text` uses. */
export function usedKeywords(text: string, keywords: readonly string[]): string[] {
  const words = new Set(
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean),
  );
  return keywords.filter((keyword) => words.has(keyword.toLowerCase()));
}

/** A dictated sentence: as much as its words, but one that did not pass stays below half (not right). */
export function matchShare(percent: number, pass: number): number {
  const share = Math.max(0, Math.min(1, percent / 100));
  return percent >= pass ? Math.max(0.5, share) : Math.min(0.4, share);
}
