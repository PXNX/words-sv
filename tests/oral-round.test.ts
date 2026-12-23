import { describe, expect, it } from 'vitest';
import { attemptShare, drawRound, keywordShare, matchShare, usedKeywords } from '../src/lib/oral/round';
import { matchWords, typedWords } from '../src/lib/oral/wordMatch';

describe('matching a sentence word by word', () => {
  it('ignores capitals and punctuation and keeps the written words', () => {
    const match = matchWords('trinkt das kind saft', 'Trinkt das müde Kind Saft?');
    expect(match.words.map((word) => word.text)).toEqual(['Trinkt', 'das', 'müde', 'Kind', 'Saft?']);
    expect(match.words.map((word) => word.hit)).toEqual([true, true, false, true, true]);
    expect(match).toMatchObject({ hits: 4, total: 5, percent: 80 });
  });

  it('counts a repeated word once', () => {
    expect(matchWords('das das das', 'Das Kind isst.').percent).toBe(33);
    expect(matchWords('der Hund und der Mann', 'Der Mann und der Hund').percent).toBe(100);
  });

  it('accepts ss for ß and does not ask for a lone dash', () => {
    expect(matchWords('die strasse ist lang', 'Die Straße – ist lang.').percent).toBe(100);
  });

  it('has nothing to give for an empty answer', () => {
    expect(matchWords('  ', 'Das Kind isst.')).toMatchObject({ hits: 0, percent: 0 });
    expect(matchWords('Hallo', '')).toMatchObject({ total: 0, percent: 0 });
  });
});

describe('oral rounds', () => {
  const items = Array.from({ length: 12 }, (_, index) => index);
  const random = () => 0.4;

  it('draws a round without repeats', () => {
    const round = drawRound(items, 8, random);
    expect(round).toHaveLength(8);
    expect(new Set(round).size).toBe(8);
  });

  it('takes what was not in the round before first', () => {
    const before = drawRound(items, 8, random);
    const after = drawRound(items, 8, random, before);
    expect(after.slice(0, 4).every((item) => !before.includes(item))).toBe(true);
    expect(drawRound([1, 2], 8, random, [1, 2])).toHaveLength(2);
  });

  it('gives full marks at once and less after a miss, never something for a miss', () => {
    expect(attemptShare('good', 0)).toBe(1);
    expect(attemptShare('good', 2)).toBe(0.7);
    expect(attemptShare('close', 0)).toBe(0.6);
    expect(attemptShare('retry', 0)).toBe(0);
  });

  it('counts a free answer as right from the first keyword on', () => {
    expect(keywordShare(0, 4)).toBe(0);
    expect(keywordShare(1, 4)).toBeGreaterThanOrEqual(0.5);
    expect(keywordShare(4, 4)).toBe(1);
  });

  it('finds whole keywords only', () => {
    expect(usedKeywords('Nicht heute, ich GEHE!', ['heute', 'ich', 'gehe', 'nich'])).toEqual(['heute', 'ich', 'gehe']);
  });
});

describe('typing a dictated sentence', () => {
  it('opens a word only when it is finished', () => {
    expect(typedWords('Das ist in')).toBe('Das ist ');
    expect(typedWords('Das ist in ')).toBe('Das ist in ');
    expect(typedWords('Das')).toBe('');
  });

  it('counts a passed sentence as right and a failed one never', () => {
    expect(matchShare(100, 55)).toBe(1);
    expect(matchShare(60, 55)).toBe(0.6);
    expect(matchShare(54, 55)).toBeLessThan(0.5);
    expect(matchShare(0, 55)).toBe(0);
  });
});
