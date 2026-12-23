import { describe, expect, it } from 'vitest';
import { questionShare, solvedShares } from '../src/lib/story/questionRun';

describe('the points of comprehension questions', () => {
  it('gives full marks at the first try and never counts a corrected answer as right', () => {
    expect(questionShare(0)).toBe(1);
    expect(questionShare(1)).toBeLessThan(0.5);
    expect(questionShare(1)).toBeGreaterThan(questionShare(2));
    expect(questionShare(5)).toBeGreaterThan(0);
  });

  it('picks a half finished text up again', () => {
    expect(solvedShares(4, { 0: true, 2: true }, { 1: ['a'], 2: ['b'] })).toEqual([1, 0.4]);
    expect(solvedShares(3, {}, { 0: ['a'] })).toEqual([]);
  });
});
