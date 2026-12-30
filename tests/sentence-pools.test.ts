import { describe, expect, it } from 'vitest';
import { vocabularyLevels } from '../src/lib/data/vocabulary';
import {
  composeSentence,
  curatedExercises,
  matchOrder,
  orderExercisePool,
  sentenceTokens,
  type OrderExercise,
  type SentenceLanguage,
} from '../src/lib/grammar/sentenceBuilder';

const languages = ['de', 'en'] as const;
const levels = vocabularyLevels;

const generated = (exercise: OrderExercise) => exercise.structure !== 'curated';

function tokenCounts(tokens: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    const key = token.toLocaleLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

const EXPECTED_STRUCTURES: Record<string, string[]> = {
  a1: ['statement', 'inversion', 'question', 'negation'],
  a2: ['statement', 'inversion', 'question', 'wquestion', 'negation', 'modal', 'dative'],
  b1: ['inversion', 'question', 'wquestion', 'negation', 'modal', 'dative', 'dass', 'weil'],
  b2: ['inversion', 'wquestion', 'modal', 'dative', 'dass', 'weil'],
  c1: [],
  c2: [],
};

const EXPECTED_GENERATED: Record<string, number> = {
  a1: 28,
  a2: 28,
  b1: 16,
  b2: 12,
  c1: 0,
  c2: 0,
};

describe('default sentence pools', () => {
  it('has at least 10 unique exercises at every language and level with no cross-level duplicate IDs', () => {
    for (const language of languages) {
      const seen = new Map<string, string>();
      for (const level of levels) {
        const pool = orderExercisePool(language, level);
        expect(pool.length, `${language} ${level}`).toBeGreaterThanOrEqual(10);
        expect(new Set(pool.map((exercise) => exercise.id)).size, `${language} ${level}`).toBe(pool.length);
        for (const exercise of pool) {
          expect(
            seen.get(exercise.id),
            `${language} ${level}: ${exercise.id} was already used at ${seen.get(exercise.id)}`,
          ).toBeUndefined();
          seen.set(exercise.id, level);
        }
      }
    }
  });

  it('uses only curated sentences from the current level, without spillover', () => {
    for (const language of languages) {
      for (const level of levels) {
        const pool = orderExercisePool(language, level);
        const own = curatedExercises(language, level);
        const ownIds = new Set(own.map((exercise) => exercise.id));
        for (const exercise of pool.filter((item) => item.structure === 'curated')) {
          expect(ownIds.has(exercise.id), `${language} ${level}: ${exercise.id}`).toBe(true);
        }
        for (const id of ownIds) {
          expect(
            pool.some((exercise) => exercise.id === id),
            `${language} ${level}: missing curated ${id}`,
          ).toBe(true);
        }
      }
    }
  });

  it('balances the generated structures and stops generating at C1/C2', () => {
    for (const language of languages) {
      for (const level of levels) {
        const pool = orderExercisePool(language, level);
        const generatedPool = pool.filter(generated);
        expect(generatedPool.length, `${language} ${level}`).toBe(EXPECTED_GENERATED[level]);
        if (EXPECTED_GENERATED[level] === 0) {
          expect(pool.every((exercise) => exercise.structure === 'curated')).toBe(true);
          expect(pool.length).toBeGreaterThanOrEqual(10);
          continue;
        }
        const counts = new Map<string, number>();
        for (const exercise of generatedPool) counts.set(exercise.structure, (counts.get(exercise.structure) ?? 0) + 1);
        const allowed = EXPECTED_STRUCTURES[level]!;
        expect([...counts.keys()].sort(), `${language} ${level}`).toEqual([...allowed].sort());
        const values = allowed.map((structure) => counts.get(structure) ?? 0);
        expect(Math.max(...values) - Math.min(...values), `${language} ${level}`).toBeLessThanOrEqual(1);
        for (const value of values) expect(value, `${language} ${level}`).toBeGreaterThan(0);
      }
    }
  });

  it('stays stable across repeated calls for every language and level', () => {
    for (const language of languages) {
      for (const level of levels) {
        const first = orderExercisePool(language, level);
        const second = orderExercisePool(language, level);
        expect(second.map((exercise) => exercise.id)).toEqual(first.map((exercise) => exercise.id));
        expect(second.map((exercise) => exercise.answers)).toEqual(first.map((exercise) => exercise.answers));
      }
    }
  });

  it('keeps the exact token multiplicity, including repeated words, in every answer', () => {
    let repeated = 0;
    for (const language of languages) {
      for (const level of levels) {
        for (const exercise of orderExercisePool(language, level)) {
          const expected = tokenCounts(exercise.tokens);
          if ([...expected.values()].some((count) => count > 1)) repeated += 1;
          for (const answer of exercise.answers) expect(tokenCounts(sentenceTokens(answer)), answer).toEqual(expected);
        }
      }
    }
    expect(repeated).toBeGreaterThan(0);
  });

  it('places commas correctly in generated clauses and fronted phrases', () => {
    for (const language of languages) {
      for (const level of levels) {
        for (const exercise of orderExercisePool(language, level).filter(generated)) {
          for (const answer of exercise.answers) {
            expect(answer, answer).not.toMatch(/,\s*[.?]$/u);
            expect(answer.match(/,/gu)?.length ?? 0, answer).toBeLessThanOrEqual(1);
            if (language === 'de' && exercise.structure === 'dass') {
              expect(answer.match(/,/gu)?.length ?? 0, answer).toBe(1);
              expect(answer.includes(', dass ') || /^Dass .+, \S/u.test(answer), answer).toBe(true);
            }
            if (language === 'de' && exercise.structure === 'weil') {
              expect(answer.match(/,/gu)?.length ?? 0, answer).toBe(1);
              expect(answer.includes(', weil ') || /^Weil .+, \S/u.test(answer), answer).toBe(true);
            }
            if (answer.startsWith('Because ')) expect(answer, answer).toMatch(/^Because .+, \S/u);
            if (/^(Every day|Every morning|In the evening|On Sundays)\b/u.test(answer))
              expect(answer, answer).toMatch(/^(Every day|Every morning|In the evening|On Sundays), /u);
          }
        }
      }
    }
  });

  it('keeps implausible modal and weil combinations out of every default pool', () => {
    const bannedModalDe = /^(brauch|verlier|find)/u;
    const bannedModalEn = new Set(['need', 'needs', 'lose', 'loses', 'find', 'finds']);
    const bannedWeilDe = /^(wasch|wäsch|tr[aä]g|brauch|verlier|nimm|nehm|such|geb|gib|zeig|bring|mag|möch)/u;
    const bannedWeilEn = /^(wash|carry|need|lose|take|look|give|show|bring|like)/u;
    const bannedText = [
      /muss .*brauchen/iu,
      /will .*verlieren/iu,
      /kann .*finden/iu,
      /must need/iu,
      /happy because .*washes/iu,
      /glücklich, weil .*wäscht/iu,
    ];
    for (const language of languages) {
      for (const level of levels) {
        for (const exercise of orderExercisePool(language, level)) {
          for (const answer of exercise.answers) {
            for (const pattern of bannedText) expect(answer, answer).not.toMatch(pattern);
            if (!generated(exercise)) continue;
            const words = sentenceTokens(answer).map((token) => token.toLocaleLowerCase());
            if (exercise.structure === 'modal') {
              for (const word of words) {
                if (language === 'de') expect(word, answer).not.toMatch(bannedModalDe);
                else expect(bannedModalEn.has(word), `${answer}: ${word}`).toBe(false);
              }
            }
            if (exercise.structure === 'weil') {
              for (const word of words) {
                if (language === 'de') expect(word, answer).not.toMatch(bannedWeilDe);
                else expect(bannedWeilEn.test(word), `${answer}: ${word}`).toBe(false);
              }
            }
          }
        }
      }
    }
    expect(
      composeSentence('en', {
        structure: 'modal',
        modal: 'must',
        subject: { noun: 'student' },
        verb: 'need',
        object: { noun: 'bread', determiner: 'indefinite', adjective: 'fresh' },
      }),
    ).toBeNull();
  });

  it('avoids awkward negation+time and dative+time orderings', () => {
    for (const level of levels) {
      for (const exercise of orderExercisePool('de', level).filter(generated)) {
        for (const answer of exercise.answers) {
          expect(answer, answer).not.toMatch(/\b(jeden Tag|jeden Morgen|am Abend|am Sonntag)\s+kein/u);
          if (exercise.structure === 'negation')
            expect(answer, answer).not.toMatch(/\b(heute|morgen|jetzt|jeden Tag|jeden Morgen|am Abend|am Sonntag)\b/u);
          if (exercise.structure === 'dative')
            expect(answer, answer).not.toMatch(/(?:heute|morgen|jetzt|jeden Tag|jeden Morgen|am Abend|am Sonntag)\.$/u);
        }
      }
    }
    expect(
      composeSentence('de', {
        structure: 'negation',
        subject: { noun: 'student' },
        verb: 'eat',
        object: { noun: 'apple', determiner: 'indefinite', adjective: 'fresh' },
        time: 'everyDay',
      }),
    ).toBeNull();
    const dative = composeSentence('de', {
      structure: 'dative',
      subject: { noun: 'student' },
      verb: 'show',
      recipient: { noun: 'teacher', determiner: 'definite' },
      object: { noun: 'umbrella', determiner: 'definite' },
      time: 'evening',
    });
    expect(dative).not.toBeNull();
    expect(dative!.answers).not.toContain('Der Student zeigt der Lehrerin den Regenschirm am Abend.');
    expect(dative!.answers).toContain('Der Student zeigt der Lehrerin am Abend den Regenschirm.');
  });

  it('finds a tight lexical distribution at lower levels and only curated at C1/C2', () => {
    for (const language of languages) {
      for (const level of ['c1', 'c2'] as const) {
        const pool = orderExercisePool(language, level);
        expect(pool.every((exercise) => exercise.structure === 'curated')).toBe(true);
        expect(pool.length).toBe(curatedExercises(language, level).length);
      }
      for (const level of ['a1', 'a2', 'b1', 'b2'] as const) {
        expect(orderExercisePool(language, level).filter(generated).length).toBe(EXPECTED_GENERATED[level]);
      }
    }
  });
});

describe('curated answer completeness', () => {
  const cases: Array<[SentenceLanguage, 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2', string, string]> = [
    ['de', 'a1', 'Wir gehen heute mit dem Hund spazieren.', 'Mit dem Hund gehen wir heute spazieren.'],
    ['de', 'a1', 'Mein Vater kocht am Sonntag eine Suppe.', 'Eine Suppe kocht mein Vater am Sonntag.'],
    [
      'de',
      'a2',
      'Ich habe gestern meiner Großmutter einen Brief geschrieben.',
      'Einen Brief habe ich gestern meiner Großmutter geschrieben.',
    ],
    ['de', 'a2', 'Er möchte im Sommer nach Italien fahren.', 'Nach Italien möchte er im Sommer fahren.'],
    ['de', 'a2', 'Wir haben am Wochenende unsere Freunde besucht.', 'Unsere Freunde haben wir am Wochenende besucht.'],
    [
      'de',
      'a2',
      'Ich habe meinen Schlüssel in der Tasche gefunden.',
      'Meinen Schlüssel habe ich in der Tasche gefunden.',
    ],
    ['en', 'a2', 'We get up at seven every morning.', 'At seven every morning, we get up.'],
  ];

  for (const [language, level, canonical, alternative] of cases) {
    it(`accepts the fronted alternative of ${canonical}`, () => {
      const exercise = curatedExercises(language, level).find((item) => item.answers[0] === canonical);
      expect(exercise, canonical).toBeDefined();
      expect(exercise!.answers).toContain(alternative);
      expect(matchOrder(exercise!, sentenceTokens(alternative))).toBe(alternative);
    });
  }

  it('keeps curated IDs unique across levels in both languages', () => {
    for (const language of languages) {
      const ids = levels.flatMap((level) => curatedExercises(language, level).map((exercise) => exercise.id));
      expect(new Set(ids).size, language).toBe(ids.length);
    }
  });
});
