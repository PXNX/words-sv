import { describe, expect, it } from 'vitest';
import {
  changedEntries,
  collectSnapshot,
  isSyncedKey,
  mergeEntry,
  mergeSnapshots,
  snapshotFingerprint,
} from '../src/lib/sync/progressMerge.js';

function storage(entries: Record<string, string>) {
  const keys = Object.keys(entries);
  return {
    length: keys.length,
    key: (index: number) => keys[index] ?? null,
    getItem: (key: string) => entries[key] ?? null,
  };
}

describe('progress snapshot', () => {
  it('collects the app entries that belong to the learner, not to the device', () => {
    const snapshot = collectSnapshot(
      storage({
        'wordcircle-review-ledger-v1': '{}',
        'wordcircle-first-name-v1': 'Ana',
        'wordcircle-streak-device-v1': 'secret-device-id',
        'wordcircle-theme': 'dark',
        'other-app': 'x',
      }),
    );
    expect(snapshot).toEqual({ 'wordcircle-review-ledger-v1': '{}', 'wordcircle-first-name-v1': 'Ana' });
    expect(isSyncedKey('wordcircle-chat-model-v1')).toBe(false);
  });
});

describe('progress merge', () => {
  it('keeps the newer version of every review entry and adds the ones only one side has', () => {
    const local = JSON.stringify({
      'de:HUND': { repetitions: 2, updatedAt: 10 },
      'de:KATZE': { repetitions: 1, updatedAt: 50 },
    });
    const remote = JSON.stringify({
      'de:HUND': { repetitions: 5, updatedAt: 40 },
      'de:BAUM': { repetitions: 3, updatedAt: 30 },
    });
    expect(JSON.parse(mergeEntry('wordcircle-review-ledger-v1', local, remote))).toEqual({
      'de:HUND': { repetitions: 5, updatedAt: 40 },
      'de:KATZE': { repetitions: 1, updatedAt: 50 },
      'de:BAUM': { repetitions: 3, updatedAt: 30 },
    });
  });

  it('joins activity timelines in order without duplicates', () => {
    const local = JSON.stringify([
      { kind: 'vocab', at: 1 },
      { kind: 'wordle', at: 5 },
    ]);
    const remote = JSON.stringify([
      { kind: 'vocab', at: 1 },
      { kind: 'story', at: 3 },
    ]);
    expect(
      JSON.parse(mergeEntry('wordcircle-activity-v1', local, remote)).map((event: { at: number }) => event.at),
    ).toEqual([1, 3, 5]);
  });

  it('joins unlocked rewards', () => {
    expect(JSON.parse(mergeEntry('wordcircle-cosmetics-v1', '["vocab"]', '["wordle","vocab"]'))).toEqual([
      'vocab',
      'wordle',
    ]);
  });

  it('takes the newer day of the streak whole, keeping the best streak ever', () => {
    const today = JSON.stringify({ dateKey: '2026-11-05', vocabCorrect: 2, streakCount: 3, bestStreak: 3 });
    const yesterday = JSON.stringify({ dateKey: '2026-11-04', vocabCorrect: 12, streakCount: 9, bestStreak: 20 });
    expect(JSON.parse(mergeEntry('wordcircle-streak-state-v1', yesterday, today))).toEqual({
      dateKey: '2026-11-05',
      vocabCorrect: 2,
      streakCount: 3,
      bestStreak: 20,
    });
  });

  it('carries a live streak into a day this device has not played yet', () => {
    const fresh = JSON.stringify({
      dateKey: '2026-11-05',
      vocabCorrect: 0,
      qualified: false,
      streakCount: 0,
      lastQualifiedDay: null,
      freezes: 0,
      qualifiedDays: 0,
      bestStreak: 0,
    });
    const account = JSON.stringify({
      dateKey: '2026-11-04',
      vocabCorrect: 12,
      qualified: true,
      streakCount: 40,
      lastQualifiedDay: '2026-11-04',
      freezes: 2,
      qualifiedDays: 120,
      bestStreak: 40,
    });
    expect(JSON.parse(mergeEntry('wordcircle-streak-state-v1', fresh, account))).toEqual({
      dateKey: '2026-11-05',
      vocabCorrect: 0,
      qualified: false,
      streakCount: 40,
      lastQualifiedDay: '2026-11-04',
      freezes: 2,
      qualifiedDays: 120,
      bestStreak: 40,
    });
  });

  it('does not revive a streak that ended days ago', () => {
    const fresh = JSON.stringify({ dateKey: '2026-11-05', streakCount: 0, lastQualifiedDay: null, bestStreak: 0 });
    const old = JSON.stringify({
      dateKey: '2026-11-01',
      streakCount: 40,
      lastQualifiedDay: '2026-11-01',
      bestStreak: 40,
    });
    expect(JSON.parse(mergeEntry('wordcircle-streak-state-v1', fresh, old))).toMatchObject({
      streakCount: 0,
      lastQualifiedDay: null,
      bestStreak: 40,
    });
  });

  it('keeps this device’s daily goal on a shared day', () => {
    const a = JSON.stringify({ dateKey: '2026-11-05', vocabularyGoal: 5, vocabCorrect: 1 });
    const b = JSON.stringify({ dateKey: '2026-11-05', vocabularyGoal: 12, vocabCorrect: 3 });
    expect(JSON.parse(mergeEntry('wordcircle-streak-state-v1', a, b))).toEqual({
      dateKey: '2026-11-05',
      vocabularyGoal: 5,
      vocabCorrect: 3,
    });
  });

  it('adds up a shared day by keeping the higher counters and every finished mode', () => {
    const a = JSON.stringify({ dateKey: '2026-11-05', vocabCorrect: 2, wordleCompleted: true, circleCompleted: false });
    const b = JSON.stringify({ dateKey: '2026-11-05', vocabCorrect: 6, wordleCompleted: false, circleCompleted: true });
    expect(JSON.parse(mergeEntry('wordcircle-streak-state-v1', a, b))).toEqual({
      dateKey: '2026-11-05',
      vocabCorrect: 6,
      wordleCompleted: true,
      circleCompleted: true,
    });
  });

  it('keeps this device’s settings but the higher counters', () => {
    expect(mergeEntry('wordcircle-language-v1', 'de', 'fr')).toBe('de');
    expect(mergeEntry('wordcircle-daily-goal-v1', '5', '12')).toBe('5');
    expect(mergeEntry('wordcircle-completed-rounds-v1', '4', '9')).toBe('9');
  });

  it('fills a fresh device from the account and reports only what changes', () => {
    const local = { 'wordcircle-interface-locale-v1': 'en' };
    const remote = {
      'wordcircle-first-name-v1': 'Ana',
      'wordcircle-interface-locale-v1': 'de',
      'wordcircle-streak-device-v1': 'not-mine',
    };
    const merged = mergeSnapshots(local, remote);
    expect(merged).toEqual({ 'wordcircle-first-name-v1': 'Ana', 'wordcircle-interface-locale-v1': 'en' });
    expect(changedEntries(local, merged)).toEqual({ 'wordcircle-first-name-v1': 'Ana' });
    expect(mergeSnapshots(local, null)).toEqual(local);
  });

  it('fingerprints snapshots independent of key order', () => {
    expect(snapshotFingerprint({ a: '1', b: '2' })).toBe(snapshotFingerprint({ b: '2', a: '1' }));
    expect(snapshotFingerprint({ a: '1' })).not.toBe(snapshotFingerprint({ a: '2' }));
  });
});

describe('credentials stay on the device', () => {
  const secrets = {
    'wordcircle-openrouter-v1': JSON.stringify({ apiKey: 'sk-or-secret', model: 'x' }),
    'wordcircle-edge-speech-key-v1': 'edge-secret',
    'wordcircle-edge-speech-region-v1': 'westeurope',
    'wordcircle-admin-stats-key': 'admin-secret',
  };

  it('never puts an API key into the snapshot', () => {
    const snapshot = collectSnapshot(storage({ ...secrets, 'wordcircle-first-name-v1': 'Ana' }));
    expect(snapshot).toEqual({ 'wordcircle-first-name-v1': 'Ana' });
    for (const key of Object.keys(secrets)) expect(isSyncedKey(key)).toBe(false);
  });

  it('treats any credential-like key name as device-only', () => {
    expect(isSyncedKey('wordcircle-some-service-token-v1')).toBe(false);
    expect(isSyncedKey('wordcircle-other-api-key')).toBe(false);
    expect(isSyncedKey('wordcircle-keyboard-layout-v1')).toBe(true);
  });

  it('ignores credentials an older snapshot of the account still carries', () => {
    const local = { 'wordcircle-first-name-v1': 'Ana' };
    const remote = {
      'wordcircle-openrouter-v1': JSON.stringify({ apiKey: 'sk-or-someone-else' }),
      'wordcircle-edge-speech-key-v1': 'other-edge-key',
      'wordcircle-edge-speech-region-v1': 'eastus',
      'wordcircle-first-name-v1': 'Ana',
    };
    const merged = mergeSnapshots(local, remote);
    expect(merged).toEqual(local);
    expect(changedEntries(local, merged)).toEqual({});
  });
});

describe('a shared streak day', () => {
  const day = '2026-11-05';
  const streak = (overrides: Record<string, unknown>) =>
    JSON.stringify({
      dateKey: day,
      vocabCorrect: 0,
      circleCompleted: false,
      qualified: false,
      streakCount: 10,
      bestStreak: 10,
      lastQualifiedDay: '2026-11-04',
      freezes: 0,
      embers: 0,
      rewardCollected: false,
      qualifiedDays: 30,
      ...overrides,
    });

  it('takes embers, freezes and the reward from one side instead of the best of each', () => {
    // This device forged a freeze from its embers today; the account still has the full embers.
    const local = streak({
      qualified: true,
      circleCompleted: true,
      streakCount: 11,
      bestStreak: 11,
      lastQualifiedDay: day,
      qualifiedDays: 31,
      rewardCollected: true,
      embers: 0,
      freezes: 1,
    });
    const remote = streak({ vocabCorrect: 3, embers: 6, freezes: 0 });
    const merged = JSON.parse(mergeEntry('wordcircle-streak-state-v1', local, remote));
    expect(merged).toMatchObject({ embers: 0, freezes: 1, rewardCollected: true, qualifiedDays: 31 });
    expect(merged).toMatchObject({ vocabCorrect: 3, circleCompleted: true, qualified: true, streakCount: 11 });
  });

  it('takes the ledger of the side that is further along, even when it is the account', () => {
    const local = streak({ embers: 6, freezes: 0, vocabCorrect: 5 });
    const remote = streak({
      qualified: true,
      wordleCompleted: true,
      streakCount: 11,
      bestStreak: 11,
      lastQualifiedDay: day,
      qualifiedDays: 31,
      rewardCollected: true,
      embers: 0,
      freezes: 1,
    });
    const merged = JSON.parse(mergeEntry('wordcircle-streak-state-v1', local, remote));
    expect(merged).toMatchObject({
      embers: 0,
      freezes: 1,
      rewardCollected: true,
      qualifiedDays: 31,
      streakCount: 11,
      lastQualifiedDay: day,
      vocabCorrect: 5,
      wordleCompleted: true,
      qualified: true,
    });
  });

  it('prefers the side that collected the reward when both qualified', () => {
    const base = { qualified: true, qualifiedDays: 31, streakCount: 11, lastQualifiedDay: day };
    const local = streak({ ...base, rewardCollected: false, embers: 6, freezes: 0 });
    const remote = streak({ ...base, rewardCollected: true, embers: 0, freezes: 1 });
    const merged = JSON.parse(mergeEntry('wordcircle-streak-state-v1', local, remote));
    expect(merged).toMatchObject({ rewardCollected: true, embers: 0, freezes: 1 });
  });
});
