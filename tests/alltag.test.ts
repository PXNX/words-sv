import { describe, expect, it } from 'vitest';
import {
  ALLTAG_ROUND,
  alltagGlossLanguage,
  alltagRound,
  alltagWordsFor,
  clockHands,
  wordCard,
} from '../src/lib/vocab/alltag';
import type { Language } from '../src/lib/data/vocabulary';

function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648;
}

const LANGUAGES: readonly Language[] = ['de', 'en', 'fr', 'it', 'es', 'pt', 'uk', 'ru', 'el', 'ar', 'fa', 'ja', 'zh'];

describe('alltag rounds', () => {
  it('always has ten cards with distinct options in every language', () => {
    for (const language of LANGUAGES) {
      const gloss = alltagGlossLanguage('en', language);
      for (let seed = 1; seed < 30; seed += 1) {
        const round = alltagRound(language, gloss, seeded(seed));
        expect(round, language).toHaveLength(ALLTAG_ROUND);
        for (const card of round) {
          expect(card.options, `${language}: ${card.prompt}`).toContain(card.answer);
          expect(new Set(card.options).size, `${language}: ${card.prompt}`).toBe(card.options.length);
          expect(card.options.length, `${language}: ${card.prompt}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('takes turns between words and number drills in German and English', () => {
    for (const language of ['de', 'en'] as const) {
      const round = alltagRound(language, alltagGlossLanguage('en', language), seeded(4));
      expect(round.map((card) => card.kind)).toEqual(Array.from({ length: 5 }, () => ['word', 'drill']).flat());
      const prompts = round.filter((card) => card.kind === 'word').map((card) => card.prompt);
      expect(new Set(prompts).size).toBe(prompts.length);
    }
  });

  it('offers a full round of word cards for every other language too', () => {
    for (const language of LANGUAGES.filter((code) => code !== 'de' && code !== 'en')) {
      const round = alltagRound(language, alltagGlossLanguage('en', language), seeded(4));
      expect(round).toHaveLength(ALLTAG_ROUND);
      expect(
        round.every((card) => card.kind === 'word'),
        language,
      ).toBe(true);
      const prompts = round.map((card) => card.prompt);
      expect(new Set(prompts).size, language).toBe(prompts.length);
    }
  });

  it('has everyday words in every learning language', () => {
    for (const language of LANGUAGES) {
      const words = alltagWordsFor(language, alltagGlossLanguage('en', language));
      const animals = words.filter((item) => item.category === 'animal');
      const colors = words.filter((item) => item.category === 'color');
      const numbers = words.filter((item) => item.category === 'number');
      const prepositions = words.filter((item) => item.category === 'preposition');
      expect(animals, language).toHaveLength(12);
      expect(colors, language).toHaveLength(10);
      expect(numbers, language).toHaveLength(10);
      expect(prepositions.length, language).toBeGreaterThanOrEqual(10);
      expect(
        words.every((item) => item.word.trim().length > 0 && item.meaning.trim().length > 0),
        language,
      ).toBe(true);
    }
  });

  it('shows meanings in the interface language when it differs from the learning language', () => {
    expect(alltagGlossLanguage('de', 'fr')).toBe('de');
    expect(alltagGlossLanguage('en', 'de')).toBe('en');
    expect(alltagGlossLanguage('en', 'en')).toBe('de');
    expect(alltagGlossLanguage('hi', 'fr')).toBe('en');
    const french = alltagWordsFor('fr', 'de');
    const dog = french.find((item) => item.category === 'animal' && item.key === 'dog');
    expect(dog).toMatchObject({ word: 'le chien', meaning: 'der Hund' });
    const english = alltagWordsFor('en', alltagGlossLanguage('en', 'en'));
    expect(english.find((item) => item.category === 'animal' && item.key === 'cat')).toMatchObject({
      word: 'cat',
      meaning: 'die Katze',
    });
  });

  it('asks animals and colours with pictures, prepositions with scenes', () => {
    const words = alltagWordsFor('de', 'en');
    for (const item of words.filter((entry) => entry.category === 'animal' || entry.category === 'color')) {
      const card = wordCard(item, words, seeded(9));
      expect(card.kind === 'word' && card.pictures).toBe(true);
      expect(card.kind === 'word' && card.optionWords?.[item.key]).toBe(item.word);
    }
    for (const item of words.filter((entry) => entry.category === 'preposition')) {
      const card = wordCard(item, words, seeded(9));
      expect(card.kind === 'word' && card.pictures).toBe(false);
      expect(card.kind === 'word' && card.scene).toBe(item.key);
    }
  });

  it('sets the clock hands', () => {
    expect(clockHands('14:30')).toEqual({ hour: 75, minute: 180 });
    expect(clockHands('00:00')).toEqual({ hour: 0, minute: 0 });
    expect(clockHands('09:45')).toEqual({ hour: 292.5, minute: 270 });
  });
});
