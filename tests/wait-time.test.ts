import { describe, expect, it } from 'vitest';
import { remainingSeconds, splitWait } from '../src/lib/story/waitTime';

describe('the time a story still needs', () => {
  it('turns measured milliseconds into seconds', () => {
    // Two parts took 1.4 s, eleven are left: 7.7 s, not 7700.
    expect(remainingSeconds(1400, 2, 11)).toBeCloseTo(7.7);
    expect(remainingSeconds(500, 0, 3)).toBeCloseTo(1.5);
    expect(remainingSeconds(500, 4, 0)).toBe(0);
  });

  it('rounds up and splits off minutes', () => {
    expect(splitWait(3.2)).toEqual({ minutes: 0, seconds: 4 });
    expect(splitWait(60)).toEqual({ minutes: 1, seconds: 0 });
    expect(splitWait(134.5)).toEqual({ minutes: 2, seconds: 15 });
    expect(splitWait(-1)).toEqual({ minutes: 0, seconds: 0 });
  });
});
