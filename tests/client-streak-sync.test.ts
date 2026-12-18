import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { memoryStorage } from './support/storage';

type Reply = { body: Record<string, unknown>; resolve: (streak: Record<string, unknown>) => void };

// Requests stay pending until the test answers them, so replies can arrive in any order.
function deferredFetch() {
  const pending: Reply[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((resolve) => {
          pending.push({
            body: JSON.parse(String(init?.body)) as Record<string, unknown>,
            resolve: (streak) => resolve(new Response(JSON.stringify({ ok: true, streak }), { status: 200 })),
          });
        }),
    ),
  );
  return pending;
}

const NOW = new Date('2026-10-26T12:00:00Z');
let storage: ReturnType<typeof memoryStorage>;

async function load() {
  vi.resetModules();
  return await import('../src/lib/streak/clientStreak.js');
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  storage = memoryStorage();
  vi.stubGlobal('localStorage', storage);
  // The streak client only calls the server outside `vite dev`.
  vi.stubEnv('DEV', false);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const stored = () => JSON.parse(storage.getItem('wordcircle-streak-state-v1')!) as Record<string, unknown>;

describe('streak replies', () => {
  test('the goal sync merges its reply into what the device stores by then', async () => {
    const { applyLocalEvent, dateKey, readStreak, syncStreakGoal } = await load();
    const pending = deferredFetch();
    const today = dateKey(NOW);
    const request = syncStreakGoal(12, readStreak(NOW));
    // An answer counted while the goal request is on its way.
    applyLocalEvent(readStreak(NOW), 'vocab_correct', NOW);
    applyLocalEvent(readStreak(NOW), 'circle_completed', NOW);
    pending[0]!.resolve({ dateKey: today, qualified: false, streakCount: 0, lastQualifiedDay: null, vocabCorrect: 0 });
    const result = await request;
    expect(result).toMatchObject({ vocabCorrect: 1, circleCompleted: true, qualified: true, vocabularyGoal: 12 });
    expect(stored()).toMatchObject({ vocabCorrect: 1, circleCompleted: true, qualified: true });
  });

  test('a reply older than one already applied is ignored', async () => {
    const { dateKey, pushStreak, readStreak, syncStreak } = await load();
    const pending = deferredFetch();
    const today = dateKey(NOW);
    const first = syncStreak('circle_completed', readStreak(NOW));
    const collected = { ...readStreak(NOW) };
    const second = pushStreak('reward_collected', collected);
    const server = { dateKey: today, qualified: true, streakCount: 1, lastQualifiedDay: today, qualifiedDays: 1 };
    // The newer reply (the reward collected, a freeze forged) arrives first.
    pending[1]!.resolve({ ...server, rewardCollected: true, embers: 0, freezes: 1 });
    await second;
    expect(stored()).toMatchObject({ rewardCollected: true, freezes: 1, embers: 0 });
    // The older one, from before the reward, comes in late and must not undo it.
    pending[0]!.resolve({ ...server, rewardCollected: false, embers: 6, freezes: 0 });
    const late = await first;
    expect(stored()).toMatchObject({ rewardCollected: true, freezes: 1, embers: 0 });
    expect(late).toMatchObject({ rewardCollected: true, freezes: 1 });
  });
});
