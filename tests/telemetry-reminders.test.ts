import { describe, expect, it } from 'vitest';
import { atTime, withStorage } from './support/storage';
import { formatDurationShort, todayTotals, totalsByMode } from '../src/lib/stats/telemetrySummary';
import { isWeeklyRecapDay, unfinishedReadingTitle } from '../src/lib/reminders/reminderSnapshot';
import { kumarStandIn, setKumarStandIn } from '../src/lib/story/standIn';

const TELEMETRY_KEY = 'wordcircle-telemetry-v1';
const bucket = (day: string, mode: string, seconds: number, rounds = 1, correct = 1, wrong = 0) => ({
  day,
  mode,
  seconds,
  rounds,
  correct,
  wrong,
});
const telemetry = (buckets: ReturnType<typeof bucket>[]) => JSON.stringify({ buckets, lastFlushAt: 0 });

describe('telemetry summaries', () => {
  it('formats short durations', () => {
    expect(formatDurationShort(0)).toBe('0m');
    expect(formatDurationShort(59)).toBe('0m');
    expect(formatDurationShort(61)).toBe('1m');
    expect(formatDurationShort(60 * 60 + 5 * 60)).toBe('1h 5m');
  });

  it('sums today and the last 30 days by mode', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const old = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    await withStorage(
      {
        [TELEMETRY_KEY]: telemetry([
          bucket(today, 'vocab', 60, 2, 1, 1),
          bucket(today, 'vocab', 30),
          bucket(today, 'pairs', 15),
          bucket(old, 'vocab', 999),
        ]),
      },
      () => {
        expect(todayTotals()).toEqual({ seconds: 105, rounds: 4, correct: 3, wrong: 1 });
        const modes = totalsByMode();
        expect(modes.map((entry) => entry.mode)).toEqual(['vocab', 'pairs']);
        expect(modes[0]).toMatchObject({ mode: 'vocab', seconds: 90, rounds: 3 });
        expect(modes[1]).toMatchObject({ mode: 'pairs', seconds: 15 });
      },
    );
  });

  it('reads an empty or broken log as nothing', async () => {
    await withStorage({ [TELEMETRY_KEY]: 'not json' }, () => {
      expect(todayTotals()).toEqual({ seconds: 0, rounds: 0, correct: 0, wrong: 0 });
      expect(totalsByMode()).toEqual([]);
    });
  });
});

describe('reminder snapshot', () => {
  it('calls Monday recap day', () => {
    expect(isWeeklyRecapDay(new Date('2026-12-07T09:00:00Z'))).toBe(true); // a Monday
    expect(isWeeklyRecapDay(new Date('2026-12-08T09:00:00Z'))).toBe(false);
  });

  it('names the unfinished text only for the current setup', async () => {
    const saved = (overrides: Record<string, unknown> = {}) =>
      JSON.stringify({
        fingerprint: 'de|a1|false',
        id: 'text-1',
        title: 'Ein Tag in der Stadt',
        remaining: 2,
        ...overrides,
      });
    await withStorage({ 'wordcircle-reading-progress-v1': saved() }, () => {
      expect(unfinishedReadingTitle('de', 'a1', false)).toBe('Ein Tag in der Stadt');
      expect(unfinishedReadingTitle('de', 'a1', true)).toBeNull();
      expect(unfinishedReadingTitle('en', 'a1', false)).toBeNull();
    });
    await withStorage({ 'wordcircle-reading-progress-v1': saved({ remaining: 0 }) }, () => {
      expect(unfinishedReadingTitle('de', 'a1', false)).toBeNull();
    });
    await withStorage({ 'wordcircle-reading-progress-v1': 'broken' }, () => {
      expect(unfinishedReadingTitle('de', 'a1', false)).toBeNull();
    });
  });

  it('still answers times and dates without a saved reading', async () => {
    await atTime('2026-12-09T08:00:00Z', () => {
      expect(isWeeklyRecapDay()).toBe(false);
      expect(unfinishedReadingTitle('de', 'a2', false)).toBeNull();
    });
  });
});

describe('the learner standing in for Kumar', () => {
  it('remembers the name and forgets it again', () => {
    setKumarStandIn('Alex');
    expect(kumarStandIn()).toBe('Alex');
    setKumarStandIn(null);
    expect(kumarStandIn()).toBeNull();
  });
});
