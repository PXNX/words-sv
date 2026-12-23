import { beforeEach, describe, expect, test } from 'vitest';
import type { ClientStreak } from '../src/lib/streak/clientStreak.js';

const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
    store.set(key, String(value));
  },
  removeItem: (key: string) => {
    store.delete(key);
  },
  clear: () => {
    store.clear();
  },
  key: () => null,
  length: 0,
} as Storage;

const {
  applyLocalEvent,
  ALLTAG_GOAL,
  FREEZE_EVERY,
  MAX_FREEZES,
  rewardReady,
  dateKey,
  modeDone,
  previousDate,
  readStreak,
  readPaidFreezes,
  syncPaidFreezes,
  repairCandidate,
  repairStreak,
  dismissRepair,
  lilithMood,
} = await import('../src/lib/streak/clientStreak.js');

const NOW = new Date('2026-10-26T12:00:00Z');
const TODAY = dateKey(NOW);
const YESTERDAY = previousDate(TODAY);
const DAY_BEFORE = previousDate(YESTERDAY);

function seed(overrides: Record<string, unknown> = {}) {
  store.set(
    'wordcircle-streak-state-v1',
    JSON.stringify({
      dateKey: DAY_BEFORE,
      vocabCorrect: 8,
      circleCompleted: false,
      wordleCompleted: false,
      readingCompleted: false,
      storyCompleted: false,
      grammarCorrect: 0,
      listenCompleted: false,
      pronunciationAttempts: 0,
      qualified: true,
      streakCount: 12,
      bestStreak: 12,
      lastQualifiedDay: DAY_BEFORE,
      vocabularyGoal: 8,
      freezes: 0,
      qualifiedDays: 40,
      ...overrides,
    }),
  );
}

describe('streak repair', () => {
  beforeEach(() => store.clear());

  test('one missed day without a freeze offers a repair after the streak resets', () => {
    seed();
    expect(readStreak(NOW).streakCount).toBe(0);
    expect(repairCandidate(NOW)).toMatchObject({ streakCount: 12, dateKey: TODAY });
  });

  test('a freeze bridges the missed day instead of offering a repair', () => {
    seed({ freezes: 1 });
    const state = readStreak(NOW);
    expect(state.streakCount).toBe(12);
    expect(state.freezes).toBe(0);
    expect(repairCandidate(NOW)).toBeNull();
  });

  test('a Stars-bought freeze bridges a missed day after earned ones ran out', () => {
    seed({ freezes: 0 });
    store.set('wordcircle-paid-freezes-v1', '1');
    const state = readStreak(NOW);
    expect(state.streakCount).toBe(12);
    expect(state.paidFreezes).toBe(0);
    expect(readPaidFreezes()).toBe(0);
    expect(repairCandidate(NOW)).toBeNull();
  });

  test('a spent Stars-bought freeze stores today fresh, not yesterday’s progress', () => {
    seed({ freezes: 0, circleCompleted: true, rewardCollected: true, vocabCorrect: 8, embers: 3 });
    store.set('wordcircle-paid-freezes-v1', '1');
    const state = readStreak(NOW);
    const stored = JSON.parse(store.get('wordcircle-streak-state-v1')!) as Record<string, unknown>;
    expect(stored).toMatchObject({
      dateKey: TODAY,
      qualified: false,
      circleCompleted: false,
      rewardCollected: false,
      vocabCorrect: 0,
      streakCount: 12,
      lastQualifiedDay: YESTERDAY,
      embers: 3,
      paidFreezes: 0,
    });
    // Reading again neither spends another freeze nor changes the day.
    expect(readStreak(NOW)).toEqual(state);
  });

  test('a spent Stars-bought freeze stays spent when the store refreshes', () => {
    seed({ freezes: 0 });
    store.set('wordcircle-paid-freezes-v1', '1');
    readStreak(NOW);
    expect(readPaidFreezes()).toBe(0);
    // The account still reports its one lifetime purchase.
    syncPaidFreezes(1);
    expect(readPaidFreezes()).toBe(0);
    // A second purchase grants exactly one more.
    syncPaidFreezes(2);
    expect(readPaidFreezes()).toBe(1);
  });

  test('repairing restores the count and qualifies today', () => {
    seed();
    const repaired = repairStreak(NOW);
    expect(repaired.qualified).toBe(true);
    expect(repaired.streakCount).toBe(13);
    expect(repaired.lastQualifiedDay).toBe(TODAY);
    expect(repairCandidate(NOW)).toBeNull();
  });

  test('a dismissed repair stays dismissed for the day', () => {
    seed();
    dismissRepair(NOW);
    expect(repairCandidate(NOW)).toBeNull();
    expect(readStreak(NOW).streakCount).toBe(0);
  });
});

describe('every game mode counts toward the streak', () => {
  beforeEach(() => store.clear());

  const today = (): ClientStreak => ({
    ...readStreak(NOW),
    dateKey: TODAY,
    qualified: false,
    streakCount: 0,
    lastQualifiedDay: YESTERDAY,
  });

  test('definitions, hangman, taboo and Alltag each qualify today', () => {
    const definitions = applyLocalEvent(today(), 'definitions_completed', NOW);
    expect(definitions.qualified).toBe(true);
    expect(definitions.streakCount).toBe(1);
    expect(modeDone(definitions, 'definitions')).toBe(true);

    store.clear();
    const hangman = applyLocalEvent(today(), 'hangman_completed', NOW);
    expect(hangman.qualified).toBe(true);
    expect(modeDone(hangman, 'hangman')).toBe(true);

    store.clear();
    const taboo = applyLocalEvent(today(), 'taboo_completed', NOW);
    expect(taboo.qualified).toBe(true);
    expect(modeDone(taboo, 'taboo')).toBe(true);

    store.clear();
    let alltag = today();
    for (let index = 0; index < ALLTAG_GOAL - 1; index += 1) alltag = applyLocalEvent(alltag, 'alltag_correct', NOW);
    expect(alltag.qualified).toBe(false);
    expect(modeDone(alltag, 'alltag')).toBe(false);
    alltag = applyLocalEvent(alltag, 'alltag_correct', NOW);
    expect(alltag.qualified).toBe(true);
    expect(alltag.streakCount).toBe(1);
    expect(modeDone(alltag, 'alltag')).toBe(true);
  });
});

describe('daily reward', () => {
  beforeEach(() => store.clear());

  const qualified = (overrides: Partial<ClientStreak> = {}): ClientStreak => ({
    ...readStreak(NOW),
    qualified: true,
    lastQualifiedDay: TODAY,
    ...overrides,
  });

  test('a reward only waits once today is qualified', () => {
    expect(rewardReady({ ...readStreak(NOW), qualified: false })).toBe(false);
    expect(rewardReady(qualified())).toBe(true);
  });

  test('collecting adds one ember and only once a day', () => {
    const once = applyLocalEvent(qualified({ embers: 2 }), 'reward_collected', NOW);
    expect(once.embers).toBe(3);
    expect(once.rewardCollected).toBe(true);
    expect(applyLocalEvent(once, 'reward_collected', NOW).embers).toBe(3);
  });

  test('a full set of embers forges a freeze', () => {
    const forged = applyLocalEvent(qualified({ embers: FREEZE_EVERY - 1, freezes: 0 }), 'reward_collected', NOW);
    expect(forged.freezes).toBe(1);
    expect(forged.embers).toBe(0);
  });

  test('embers stay full while every freeze slot is stocked', () => {
    const full = applyLocalEvent(
      qualified({ embers: FREEZE_EVERY - 1, freezes: MAX_FREEZES }),
      'reward_collected',
      NOW,
    );
    expect(full.freezes).toBe(MAX_FREEZES);
    expect(full.embers).toBe(FREEZE_EVERY);
  });

  test('qualifying no longer hands out freezes by itself', () => {
    const state = applyLocalEvent(
      { ...readStreak(NOW), qualified: false, qualifiedDays: FREEZE_EVERY - 1, freezes: 0 },
      'wordle_completed',
      NOW,
    );
    expect(state.qualified).toBe(true);
    expect(state.freezes).toBe(0);
  });

  test('an old save keeps its progress toward the next freeze and a new day resets the claim', () => {
    seed({ qualifiedDays: 40, rewardCollected: true });
    const state = readStreak(NOW);
    expect(state.embers).toBe(40 % FREEZE_EVERY);
    expect(state.rewardCollected).toBe(false);
  });
});

describe('Lilith streak moods', () => {
  beforeEach(() => store.clear());

  const state = (overrides: Partial<ClientStreak>) => ({ ...readStreak(NOW), ...overrides });

  test('a five-day streak turns loving even before today is done', () => {
    expect(lilithMood(state({ streakCount: 5, qualified: false }))).toBe('loving');
  });

  test('a qualified day makes her happy', () => {
    expect(lilithMood(state({ streakCount: 2, qualified: true }))).toBe('happy');
  });

  test('a broken streak from a previous best makes her sad', () => {
    expect(lilithMood(state({ streakCount: 0, bestStreak: 4, qualified: false }))).toBe('sad');
  });

  test('a repairable streak makes her sad even before the reset is read', () => {
    expect(
      lilithMood(state({ streakCount: 0, bestStreak: 0 }), { dateKey: TODAY, streakCount: 9, bestStreak: 9 }),
    ).toBe('sad');
  });

  test('a live streak waiting for today gets a surprised face', () => {
    expect(lilithMood(state({ streakCount: 3, bestStreak: 3, qualified: false }))).toBe('surprised');
  });
});

describe('server streak merge', async () => {
  const { mergeServerStreak } = await import('../src/lib/streak/clientStreak.js');
  test('fields the server sent win, missing ones keep the device values', () => {
    const local = readStreak(NOW);
    const merged = mergeServerStreak(
      { ...local, vocabCorrect: 4, embers: 2 },
      { dateKey: TODAY, qualified: true, streakCount: 7, lastQualifiedDay: TODAY, vocabCorrect: 6, embers: undefined },
    );
    expect(merged).toMatchObject({ vocabCorrect: 6, embers: 2, streakCount: 7, qualified: true });
  });

  test('answers given while the request was on its way are not taken back', () => {
    const local = {
      ...readStreak(NOW),
      dateKey: TODAY,
      vocabCorrect: 3,
      circleCompleted: true,
      streakCount: 4,
      lastQualifiedDay: YESTERDAY,
    };
    const merged = mergeServerStreak(local, {
      dateKey: TODAY,
      qualified: false,
      streakCount: 4,
      lastQualifiedDay: YESTERDAY,
      vocabCorrect: 1,
      circleCompleted: false,
    });
    // The finished circle qualifies the day on top of the server's streak.
    expect(merged).toMatchObject({
      vocabCorrect: 3,
      circleCompleted: true,
      qualified: true,
      streakCount: 5,
      lastQualifiedDay: TODAY,
    });
  });
});

describe('server replies that lag behind', async () => {
  const { mergeServerStreak, collectReward } = await import('../src/lib/streak/clientStreak.js');
  test('a reply that has not seen the collected reward does not take it back', () => {
    store.clear();
    const qualified = applyLocalEvent(readStreak(NOW), 'circle_completed', NOW);
    const collected = collectReward({ ...qualified, embers: 2 });
    const merged = mergeServerStreak(collected, {
      dateKey: TODAY,
      qualified: true,
      streakCount: collected.streakCount,
      lastQualifiedDay: TODAY,
      rewardCollected: false,
      embers: 2,
      freezes: 0,
    });
    expect(merged).toMatchObject({ rewardCollected: true, embers: 3 });
  });

  test('a new day from the server still starts without a collected reward', () => {
    const local = { ...readStreak(NOW), rewardCollected: true, embers: 3 };
    const tomorrow = '2099-01-01';
    const merged = mergeServerStreak(local, {
      dateKey: tomorrow,
      qualified: false,
      streakCount: 0,
      lastQualifiedDay: null,
      rewardCollected: false,
      embers: 3,
    });
    expect(merged.rewardCollected).toBe(false);
  });
});

describe('a clock that went back', () => {
  test('qualifying on a day before the last qualified one keeps the streak', () => {
    store.clear();
    seed({ dateKey: TODAY, lastQualifiedDay: TODAY, streakCount: 31, bestStreak: 31 });
    const earlier = new Date(NOW.getTime() - 24 * 60 * 60 * 1000);
    const next = applyLocalEvent(readStreak(earlier), 'circle_completed', earlier);
    expect(next).toMatchObject({ qualified: true, streakCount: 31, lastQualifiedDay: TODAY });
  });
});
