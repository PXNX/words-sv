import { describe, expect, it } from 'vitest';
import { LEVEL_DONE, languageLevels, levelRank, reachedLevel, risenLevels, type LanguageLevel } from '../src/lib/profile/languageLevels';
import type { LanguageVocabularyProgress } from '../src/lib/vocab/spacedRepetition';

const mastery = (level: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2', mastered: number, total: number) => ({ level, masteredWords: mastered, totalWords: total, percentage: Math.round((mastered / total) * 100) });
const progress = (breakdown: ReturnType<typeof mastery>[], wordsPracticed = 10): LanguageVocabularyProgress => ({
  wordsPracticed, totalRepetitions: 20, mostRepeated: [], masteredWords: breakdown.reduce((sum, entry) => sum + entry.masteredWords, 0),
  totalWords: breakdown.reduce((sum, entry) => sum + entry.totalWords, 0), percentage: 0, levelBreakdown: breakdown
});

describe('language levels', () => {
  it('counts a level as reached at half its words', () => {
    expect(LEVEL_DONE).toBe(0.5);
    expect(reachedLevel([mastery('a1', 5, 10)])).toBe('a1');
    expect(reachedLevel([mastery('a1', 4, 10)])).toBeNull();
    expect(reachedLevel([mastery('a1', 9, 10), mastery('a2', 2, 10), mastery('b1', 6, 10)])).toBe('b1');
  });

  it('lists languages with progress, strongest first', () => {
    const levels = languageLevels({
      de: progress([mastery('a1', 8, 10), mastery('a2', 6, 10)]),
      en: progress([mastery('a1', 9, 10)]),
      uk: progress([], 0)
    }, [{ code: 'de', label: 'Deutsch' }, { code: 'en', label: 'English' }, { code: 'uk', label: 'Українська' }]);
    expect(levels.map((entry) => entry.code)).toEqual(['de', 'en']);
    expect(levels[0]).toMatchObject({ level: 'a2', mastered: 14 });
    expect(levels[1]).toMatchObject({ level: 'a1', total: 10 });
  });
});

describe('level ups', () => {
  const entry = (code: 'de' | 'en', level: 'a1' | 'a2' | 'b1' | null): LanguageLevel => ({ code, label: code.toUpperCase(), level, mastered: 0, total: 0, share: 0 });

  it('ranks levels on the CEFR ladder', () => {
    expect(levelRank('a1')).toBeLessThan(levelRank('b1'));
    expect(levelRank(null)).toBe(-1);
  });

  it('only reports levels that rose', () => {
    expect(risenLevels({ de: 'a1', en: 'b1' }, [entry('de', 'a2'), entry('en', 'b1')]).map((e) => e.code)).toEqual(['de']);
    expect(risenLevels({ de: 'a2' }, [entry('de', 'a1')])).toEqual([]);
    expect(risenLevels({}, [entry('de', 'a1')]).map((e) => e.code)).toEqual(['de']);
    expect(risenLevels({}, [entry('de', null)])).toEqual([]);
  });

  it('sorts the strongest rise first', () => {
    expect(risenLevels({}, [entry('de', 'a1'), entry('en', 'b1')]).map((e) => e.code)).toEqual(['en', 'de']);
  });
});
