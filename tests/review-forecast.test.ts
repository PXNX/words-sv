import { describe, expect, it } from 'vitest';
import { reviewForecast } from '../src/lib/review/forecast';
import type { ReviewEntry } from '../src/lib/review/ledger';

const NOW = new Date(2026, 11, 30, 21, 0).getTime();
const HOUR = 3_600_000;
const entry = (dueAt: number, lapses = 0): ReviewEntry => ({
  repetitions: 1,
  dueAt,
  lapses,
  source: 'vocab',
  updatedAt: 0,
});
const counts = (entries: ReviewEntry[]) => reviewForecast(entries, NOW).map((day) => day.count);

describe('review forecast', () => {
  it('puts everything due into today and the rest on its local day', () => {
    expect(counts([entry(NOW - 90 * HOUR), entry(NOW + HOUR), entry(NOW + 4 * HOUR), entry(NOW + 100 * HOUR)])).toEqual(
      [2, 1, 0, 0, 0, 1, 0],
    );
  });

  it('counts a lapsed word for today, whatever its date, and leaves out unscheduled ones', () => {
    expect(counts([entry(NOW + 50 * HOUR, 1), entry(0)])).toEqual([1, 0, 0, 0, 0, 0, 0]);
  });

  it('leaves out what lies beyond the week', () => {
    expect(counts([entry(NOW + 200 * HOUR)])).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('crosses the turn of the year', () => {
    const days = reviewForecast([], NOW);
    expect(days.map((day) => day.date.getDate())).toEqual([30, 31, 1, 2, 3, 4, 5]);
  });
});
