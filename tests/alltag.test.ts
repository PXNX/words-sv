import { describe, expect, it } from 'vitest';
import { ALLTAG_ROUND, ALLTAG_WORDS, alltagRound, clockHands, wordCard } from '../src/lib/vocab/alltag';

function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648;
}

describe('alltag rounds', () => {
  it('always has ten cards, each with its answer among distinct options', () => {
    for (let seed = 1; seed < 60; seed += 1) {
      for (const spoken of ['de', 'en', null] as const) {
        const round = alltagRound(spoken, seeded(seed));
        expect(round).toHaveLength(ALLTAG_ROUND);
        for (const card of round) {
          expect(card.options).toContain(card.answer);
          expect(new Set(card.options).size).toBe(card.options.length);
          expect(card.options.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('takes turns between words and number drills, and never asks a word twice', () => {
    const round = alltagRound('de', seeded(4));
    expect(round.map((card) => card.kind)).toEqual(Array.from({ length: 5 }, () => ['word', 'drill']).flat());
    const words = alltagRound(null, seeded(4)).map((card) => card.kind === 'word' && card.word);
    expect(new Set(words).size).toBe(ALLTAG_ROUND);
  });

  it('asks animals and colours with pictures, prepositions with words', () => {
    for (const item of ALLTAG_WORDS) {
      const card = wordCard(item, seeded(9));
      expect(card.kind === 'word' && card.pictures).toBe(item.category === 'Tiere' || item.category === 'Farben');
    }
  });

  it('sets the clock hands', () => {
    expect(clockHands('14:30')).toEqual({ hour: 75, minute: 180 });
    expect(clockHands('00:00')).toEqual({ hour: 0, minute: 0 });
    expect(clockHands('09:45')).toEqual({ hour: 292.5, minute: 270 });
  });
});
