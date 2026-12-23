import { describe, expect, it } from 'vitest';
import {
  answerRun,
  comboHeat,
  EMPTY_RUN,
  readBestRuns,
  RIGHT_POINTS,
  runStars,
  type Run,
} from '../src/lib/play/run.js';
import { isSyncedKey, mergeJson } from '../src/lib/sync/progressMerge.js';
import { BEST_RUNS_KEY } from '../src/lib/play/run.js';

const play = (...shares: number[]): Run => shares.reduce(answerRun, EMPTY_RUN);

describe('a practice round', () => {
  it('pays more for every right answer in a row, up to a limit', () => {
    const gains = Array.from({ length: 8 }, (_, at) => {
      const before = play(...Array<number>(at).fill(1));
      return answerRun(before, 1).points - before.points;
    });
    expect(gains).toEqual([10, 12, 14, 16, 18, 20, 20, 20]);
    expect(gains[0]).toBe(RIGHT_POINTS);
  });

  it('ends the combo with a wrong answer, but takes no points away', () => {
    const run = play(1, 1, 1, 0);
    expect(run).toEqual({ points: 36, combo: 0, bestCombo: 3, right: 3, answered: 4 });
    expect(answerRun(run, 1).points).toBe(46);
  });

  it('counts a half-right answer as right and a weaker one as a try, with points for the part', () => {
    expect(play(0.5)).toMatchObject({ points: 5, right: 1, combo: 1 });
    expect(play(0.3)).toMatchObject({ points: 3, right: 0, combo: 0 });
    expect(play(7, -2)).toMatchObject({ points: 10, answered: 2 });
  });

  it('gives stars by the share of right answers', () => {
    const stars = (right: number, answered: number) => runStars({ right, answered });
    expect([stars(0, 0), stars(0, 5), stars(1, 6), stars(3, 5), stars(8, 9), stars(9, 10)]).toEqual([0, 0, 1, 2, 2, 3]);
  });

  it('heats up with the combo', () => {
    expect([0, 1, 2, 3, 4, 6, 7, 30].map(comboHeat)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  it('keeps the best rounds, whatever is stored, and the higher one of two devices', () => {
    expect(readBestRuns(null)).toEqual({});
    expect(readBestRuns('nonsense')).toEqual({});
    expect(readBestRuns('[1]')).toEqual({});
    expect(readBestRuns('{"vocab:de:a1":80,"bad":"9","worse":-1}')).toEqual({ 'vocab:de:a1': 80 });
    expect(isSyncedKey(BEST_RUNS_KEY)).toBe(true);
    expect(mergeJson({ a: 10, b: 5 }, { a: 7, c: 3 })).toEqual({ a: 10, b: 5, c: 3 });
  });
});
