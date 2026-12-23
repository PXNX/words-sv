import { describe, expect, it } from 'vitest';
import { triesHistogram } from '../src/lib/wordle/wordleTries';

type Entry = Parameters<typeof triesHistogram>[0][number];
const solved = (word: string, tries: number, lang = 'de'): Entry => {
  const attempts = Array.from(word).length + 1;
  return {
    mode: 'wordle',
    lang,
    itemId: `${lang}:WORDLE:${word}`,
    correct: true,
    score: (attempts + 1 - tries) / attempts,
  } as Entry;
};

describe('wordle tries', () => {
  it('reads back how many tries each solved word took', () => {
    const events = [solved('TASSE', 1), solved('AMPEL', 3), solved('KETTE', 3), solved('ANZUG', 6)];
    expect(triesHistogram(events, 'de', 5)).toEqual([1, 0, 2, 0, 0, 1]);
  });

  it('leaves out lost words, other lengths, languages and modes', () => {
    const events = [
      { ...solved('TASSE', 2), correct: false, score: 0 },
      solved('HAUS', 2),
      solved('TASTE', 2, 'en'),
      { ...solved('KETTE', 2), mode: 'hangman' } as Entry,
    ];
    expect(triesHistogram(events, 'de', 5)).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
