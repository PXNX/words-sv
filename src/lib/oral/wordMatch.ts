/*
 * Which words of a sentence the learner said or typed, for shadowing and the listening lab. Every
 * word of the sentence can be matched once, so repeating one word never reaches (or passes) 100 %.
 */
export type MatchedWord = { text: string; hit: boolean };
export type SentenceMatch = {
  /** The sentence as written, word by word, with its punctuation. */
  words: MatchedWord[];
  hits: number;
  total: number;
  percent: number;
};

const plain = (word: string) =>
  word
    .normalize('NFC')
    .toLowerCase()
    .replace(/ß/gu, 'ss')
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '');

export function matchWords(said: string, sentence: string): SentenceMatch {
  const heard = new Map<string, number>();
  for (const word of said.split(/\s+/u).map(plain)) if (word) heard.set(word, (heard.get(word) ?? 0) + 1);
  let hits = 0;
  let total = 0;
  const words = sentence
    .split(/\s+/u)
    .filter(Boolean)
    .map((text) => {
      const key = plain(text);
      // A lone dash is shown but is nothing to say.
      if (!key) return { text, hit: true };
      total += 1;
      const left = heard.get(key) ?? 0;
      if (left <= 0) return { text, hit: false };
      heard.set(key, left - 1);
      hits += 1;
      return { text, hit: true };
    });
  return { words, hits, total, percent: total ? Math.round((hits / total) * 100) : 0 };
}

/** What was typed without the word still being typed, so „in“ is not taken from „interessant“. */
export const typedWords = (text: string): string => text.replace(/\S+$/u, '');
