import { describe, expect, test } from 'bun:test';
import { linkWords, spaced, writingGoals, writingShares } from '../src/lib/sentence/goals';

const short = { lang: 'de', level: 'a2', mode: 'short' } as const;
const full = { lang: 'de', level: 'a2', mode: 'full', targetWords: 60 } as const;
const done = (text: string, options: Parameters<typeof writingGoals>[1] = short) =>
  writingGoals(text, options)
    .filter((goal) => goal.done)
    .map((goal) => goal.key);

describe('writing goals', () => {
  test('an empty page has every goal open', () => {
    expect(done('')).toEqual([]);
    expect(writingGoals('', short).map((goal) => goal.key)).toEqual(['words', 'sentences', 'links', 'clean']);
  });

  test('they light up one by one', () => {
    expect(done('Ich gehe heute')).toEqual([]);
    expect(done('Ich gehe heute in den Park.')).toEqual(['clean']);
    expect(done('Ich gehe heute in den Park, weil die Sonne scheint. Das')).toEqual(['words', 'links', 'clean']);
    expect(done('Ich gehe heute in den Park, weil die Sonne scheint. Das ist schön.')).toEqual([
      'words',
      'sentences',
      'links',
      'clean',
    ]);
  });

  test('a small first letter keeps the page from being clean, an unfinished sentence does not', () => {
    expect(done('ich gehe in den Park.')).not.toContain('clean');
    expect(done('Ich gehe in den Park. und dann')).toContain('clean');
  });

  test('a whole text also wants paragraphs and the words of its task', () => {
    const goals = writingGoals('Eins zwei.\n\nDrei vier.', full);
    expect(goals.map((goal) => goal.key)).toEqual(['words', 'sentences', 'paragraphs', 'links', 'clean']);
    expect(goals.find((goal) => goal.key === 'paragraphs')?.done).toBe(true);
    expect(goals.find((goal) => goal.key === 'words')).toMatchObject({ value: 4, target: 60, done: false });
  });

  test('languages without a list of linking words skip that goal', () => {
    expect(writingGoals('', { ...short, lang: 'es' }).map((goal) => goal.key)).not.toContain('links');
    expect(linkWords('', 'es', 'a2')).toEqual([]);
  });

  test('a missed goal is no right answer but still worth something', () => {
    const shares = writingShares(writingGoals('Ich gehe heute in den', short), 0.7);
    expect(shares).toHaveLength(5);
    expect(shares[0]).toBeGreaterThan(0);
    expect(Math.max(...shares.slice(0, 4))).toBeLessThan(0.5);
    expect(shares[4]).toBe(0.7);
  });
});

describe('linking words', () => {
  test('the own level comes first and used ones are marked', () => {
    const words = linkWords('Ich bleibe, Weil es regnet.', 'de', 'a2');
    expect(words[0]?.word).toBe('dass');
    expect(words.find((entry) => entry.word === 'weil')?.used).toBe(true);
    expect(words.find((entry) => entry.word === 'denn')?.used).toBe(false);
  });

  test('go in with spaces and a capital where a sentence starts', () => {
    expect(spaced('', 0, 0, 'zuerst')).toBe('Zuerst ');
    expect(spaced('Ich bleibe,', 11, 11, 'weil')).toBe(' weil ');
    expect(spaced('Ich bleibe. ', 12, 12, 'dann')).toBe('Dann ');
    expect(spaced('Brot  Butter', 5, 5, 'und')).toBe('und');
  });
});
