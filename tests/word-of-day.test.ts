import { describe, expect, it } from 'vitest';
import { dayHash, pickWordOfDay, wordOfDayPool } from '../src/lib/dictionary/wordOfDay';
import type { ReviewProgress } from '../src/lib/vocab/spacedRepetition';

const state = (repetitions: number): ReviewProgress => ({ repetitions, dueAt: 0, stability: 0, difficulty: 0, lastReviewAt: 0, totalLapses: 0, intervalDays: 0, ease: 0 });

describe('word of the day', () => {
  it('hashes stably', () => {
    expect(dayHash('2026-12-07|de')).toBe(dayHash('2026-12-07|de'));
    expect(dayHash('2026-12-07|de')).not.toBe(dayHash('2026-12-08|de'));
  });

  it('prefers missed words, then due ones, then unseen ones, and drops mastered words', () => {
    const due = { ...state(3), dueAt: 5 };
    const later = { ...state(2), dueAt: 1000 };
    const pool = wordOfDayPool(['Haus', 'Baum', 'Katze', 'Mond', 'Stern'], [undefined, state(3), state(20), due, later], new Map([['Baum', 2]]), 20, 100);
    expect(pool.map((pick) => pick.word)).toEqual(['Baum', 'Mond', 'Haus', 'Stern']);
    expect(pool[0]).toMatchObject({ word: 'Baum', missed: true });
    expect(pool[1]).toMatchObject({ word: 'Mond', repetitions: 3 });
    expect(pool[2]).toMatchObject({ word: 'Haus', missed: false, repetitions: 0 });
  });

  it('picks one word per day, the same for the same day', () => {
    const pool = wordOfDayPool(['Haus', 'Baum', 'Katze'], [undefined, undefined, undefined], new Map(), 20);
    const first = pickWordOfDay(pool, '2026-12-07', 'de');
    expect(first).not.toBeNull();
    expect(pickWordOfDay(pool, '2026-12-07', 'de')).toBe(first);
    expect(pool.some((pick) => pick.word === first!.word)).toBe(true);
    expect(pickWordOfDay([], '2026-12-07')).toBeNull();
  });
});
