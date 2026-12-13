import { describe, expect, it } from 'vitest';
import { withStorage } from './support/storage';
import { readLocalTelemetry, recordModeResult, recordModeSeconds } from '../src/lib/stats/telemetry';
import { operator, isPlaceholder } from '../src/lib/legal/operator';

const TELEMETRY_KEY = 'wordcircle-telemetry-v1';
// A recent flush time keeps the test from trying to reach the stats endpoint.
const fresh = () => JSON.stringify({ buckets: [], lastFlushAt: Date.now() });

describe('local telemetry', () => {
  it('adds rounds, hits and seconds into one bucket per day and mode', async () => {
    await withStorage({ [TELEMETRY_KEY]: fresh() }, () => {
      recordModeResult('vocab', true);
      recordModeResult('vocab', false);
      recordModeResult('pairs', null);
      recordModeSeconds('vocab', 42);
      recordModeSeconds('vocab', 0);
      recordModeSeconds('vocab', Number.NaN);
      const buckets = readLocalTelemetry();
      expect(buckets.find((entry) => entry.mode === 'vocab')).toMatchObject({
        rounds: 2,
        correct: 1,
        wrong: 1,
        seconds: 42,
      });
      expect(buckets.find((entry) => entry.mode === 'pairs')).toMatchObject({
        rounds: 1,
        correct: 0,
        wrong: 0,
        seconds: 0,
      });
    });
  });

  it('reads a broken log as empty and writes nothing without storage', async () => {
    await withStorage({ [TELEMETRY_KEY]: 'not json' }, () => {
      expect(readLocalTelemetry()).toEqual([]);
      recordModeResult('vocab', true);
      expect(readLocalTelemetry()).toHaveLength(1);
    });
    // Outside a browser localStorage is undefined: recording is a quiet no-op.
    recordModeResult('vocab', true);
    expect(readLocalTelemetry()).toEqual([]);
  });
});

describe('the legal operator details', () => {
  it('marks bracketed values as still to fill in', () => {
    expect(isPlaceholder(operator.name)).toBe(true);
    expect(isPlaceholder('Friedrichstraße 1')).toBe(false);
    expect(operator.email).toContain('@');
    expect(operator.telegram).toMatch(/^https:\/\/t\.me\//);
  });
});
