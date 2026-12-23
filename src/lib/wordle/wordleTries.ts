import type { LearningEvent } from '#lib/progress/events.js';

/**
 * How many tries solved words of this length took, from the learning log: index 0 counts words solved
 * at the first try. The log keeps a solved round as a share of the tries that were left, see `submit`
 * in WordleMode.
 */
export function triesHistogram(
  events: readonly Pick<LearningEvent, 'mode' | 'lang' | 'itemId' | 'correct' | 'score'>[],
  language: string,
  wordLength: number,
): number[] {
  const attempts = wordLength + 1;
  const counts = Array<number>(attempts).fill(0);
  for (const event of events) {
    if (event.mode !== 'wordle' || event.lang !== language || !event.correct || !event.score) continue;
    const word = event.itemId.slice(event.itemId.lastIndexOf(':') + 1);
    if (Array.from(word).length !== wordLength) continue;
    const tries = attempts + 1 - Math.round(event.score * attempts);
    if (tries >= 1 && tries <= attempts) counts[tries - 1]! += 1;
  }
  return counts;
}
