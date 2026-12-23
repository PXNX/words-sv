import { beforeAll, describe, expect, it } from 'vitest';
import {
  anagramRace,
  circleRace,
  hangmanRace,
  levelOrder,
  pairsRace,
  QUIZ_OPTIONS,
  quizRace,
  tabooWords,
  wordleRace,
  type RaceVocabulary,
} from '../src/lib/rooms/raceContent.js';
import {
  anagramPoints,
  circlePoints,
  finishBonus,
  hangmanPoints,
  pairsPoints,
  quizPoints,
  starsFor,
  wordlePoints,
} from '../src/lib/rooms/raceRules.js';
import { gameSpeaks, MAX_SCORE, RACE_GAMES, type RaceGame } from '../src/lib/rooms/protocol.js';
import {
  playableLanguages,
  vocabularyLevels,
  warmLanguage,
  wordDefinitions,
  wordPools,
  type Language,
  type VocabularyLevel,
} from '../src/lib/data/vocabulary.js';
import { keyboardLayoutFor } from '../src/lib/wordle/keyboardLayouts.js';
import { pictureFor } from '../src/lib/learn/pictures.js';

const vocabulary = (language: Language, level: VocabularyLevel): RaceVocabulary => ({
  level,
  pools: wordPools[language],
  definitions: wordDefinitions[language],
  layout: keyboardLayoutFor(language),
  picture: (word) => pictureFor(language, word),
});

const BUILD: Record<RaceGame, (vocabulary: RaceVocabulary, seed: number) => unknown> = {
  wordle: wordleRace,
  hangman: hangmanRace,
  anagram: anagramRace,
  pairs: pairsRace,
  quiz: quizRace,
  circle: circleRace,
};

beforeAll(async () => {
  await Promise.all(playableLanguages.map(({ code }) => warmLanguage(code)));
});

describe('what a race is made of', () => {
  for (const { code } of playableLanguages)
    it(`has a full match for every offered game and level in ${code}`, () => {
      for (const game of RACE_GAMES) {
        if (!gameSpeaks(game, code)) continue;
        for (const level of vocabularyLevels)
          for (const seed of [1, 4_000_000_000])
            expect(BUILD[game](vocabulary(code, level), seed), `${game} ${code} ${level}`).not.toBeNull();
      }
    });

  it('is the same for everybody with the same seed, and another one with another', () => {
    for (const game of RACE_GAMES) {
      const build = (seed: number) => JSON.stringify(BUILD[game](vocabulary('de', 'a1'), seed));
      expect(build(42)).toBe(build(42));
      expect(build(42)).not.toBe(build(43));
    }
  });

  it('has more than a few letter wheels for every level it is offered in', () => {
    for (const code of ['de', 'en'] as const)
      for (const level of vocabularyLevels) {
        const wheels = Array.from({ length: 12 }, (_, seed) => circleRace(vocabulary(code, level), seed * 519_019_003));
        expect(wheels.every((wheel) => wheel && wheel.words.length >= 6)).toBe(true);
        expect(new Set(wheels.map((wheel) => wheel!.letters.join(''))).size, `${code} ${level}`).toBeGreaterThan(5);
      }
  });

  it('has enough words to explain in every language and level, none too short to guess', () => {
    for (const { code } of playableLanguages)
      for (const level of vocabularyLevels) {
        const words = tabooWords(vocabulary(code, level));
        expect(words.length, `${code} ${level}`).toBeGreaterThanOrEqual(40);
        expect(words.filter((word) => [...word].length < 2)).toEqual([]);
        expect(new Set(words).size).toBe(words.length);
      }
  });

  it('borrows from the easier levels before the harder ones', () => {
    expect(levelOrder('b1')).toEqual(['b1', 'a2', 'a1', 'b2', 'c1', 'c2']);
    expect(levelOrder('a1')).toEqual([...vocabularyLevels]);
  });

  it('asks quiz questions with exactly one right answer', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const de = vocabulary('de', 'a1');
      for (const { word, kind, prompt, options } of quizRace(de, seed)!) {
        expect(new Set(options).size).toBe(QUIZ_OPTIONS);
        const means = (option: string) => (kind === 'picture' ? de.picture!(option) : de.definitions[option]!.trim());
        expect(options.filter((option) => means(option) === prompt)).toEqual([word]);
      }
    }
  });

  it('pairs every word on a board with one definition, none used twice', () => {
    for (const board of pairsRace(vocabulary('en', 'b1'), 9)!) {
      expect(board.definitions.map(({ word }) => word).toSorted()).toEqual(board.words.toSorted());
      expect(new Set(board.definitions.map(({ text }) => text)).size).toBe(board.words.length);
    }
  });

  it('scrambles anagrams for real, easy ones first', () => {
    const words = anagramRace(vocabulary('de', 'a1'), 11)!;
    for (const { word, letters } of words) {
      expect(letters.join('')).not.toBe(word);
      expect(letters.toSorted()).toEqual([...word].toSorted());
    }
    const lengths = words.map(({ word }) => [...word].length);
    expect(lengths).toEqual(lengths.toSorted((a, b) => a - b));
  });

  it('checks Wordle guesses only where the list is long enough to be fair', () => {
    const german = wordleRace(vocabulary('de', 'a1'), 3)!;
    expect(german.length).toBe(5);
    expect(german.accepts('xxxxx')).toBe(false);
    expect(german.accepts(german.words[0]!.toLocaleLowerCase())).toBe(true);
    expect(wordleRace(vocabulary('it', 'a1'), 3)!.accepts('xxxxx')).toBe(true);
  });
});

describe('race points', () => {
  it('pay for being right, quick and in a row', () => {
    expect(wordlePoints(1, 6, 240, 240)).toBe(700);
    expect(wordlePoints(6, 6, 0, 240)).toBe(100);
    expect(hangmanPoints(6)).toBe(250);
    expect([1, 2, 6, 20].map(anagramPoints)).toEqual([100, 120, 200, 200]);
    expect([1, 3, 9].map(pairsPoints)).toEqual([80, 110, 155]);
    expect(quizPoints(10_000, 10_000, 1)).toBe(100);
    expect(quizPoints(-5, 10_000, 1)).toBe(50);
    expect(circlePoints('WORT')).toBe(80);
    expect(finishBonus(12.9)).toBe(24);
    expect(finishBonus(-3)).toBe(0);
  });

  it('stay below what the server accepts, even in a perfect match', () => {
    expect(2 * wordlePoints(1, 7, 1, 1)).toBeLessThan(MAX_SCORE);
    expect(10 * anagramPoints(10) + finishBonus(120)).toBeLessThan(MAX_SCORE);
    expect(10 * pairsPoints(10) + finishBonus(120)).toBeLessThan(MAX_SCORE);
    expect(10 * quizPoints(1, 1, 10)).toBeLessThan(MAX_SCORE);
    expect(12 * circlePoints('ABCDEFGH') + finishBonus(180)).toBeLessThan(MAX_SCORE);
  });

  it('give stars by how much was reached', () => {
    expect([0, 0.2, 0.6, 0.9].map(starsFor)).toEqual([0, 1, 2, 3]);
  });
});
