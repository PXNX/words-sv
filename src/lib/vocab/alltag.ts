// A round of the Everyday (Alltag) mode: ten cards that take turns between everyday words and,
// for German and English, spoken time/date/number/price drills. Animals and colours are picked as
// pictures, so the picture is the answer and not a hint next to it; prepositions, numbers and the
// drills are picked as words. Every playable learning language has its own word set, with the
// meaning options in the interface language (or English when the interface matches the language
// being learned). Pure, seeded by `random`.
import { shuffled } from '#lib/grammar/learning.js';
import type { Language } from '#lib/data/vocabulary.js';
import { everydayRound, type EverydayKind } from './everyday.js';
import {
  ALLTAG_ANIMALS,
  ALLTAG_COLORS,
  ALLTAG_LEXICON,
  ALLTAG_PREPOSITIONS,
  alltagGlossLanguage,
  type AlltagAnimal,
  type AlltagColor,
  type AlltagPreposition,
} from './alltagLexicon.js';

export { alltagGlossLanguage };
export type { AlltagAnimal, AlltagColor, AlltagPreposition };

export type AlltagCategory = 'preposition' | 'number' | 'color' | 'animal';

export type AlltagWord = {
  /** The word in the learning language; for numbers, its digit ("7"). */
  word: string;
  /** The meaning in the gloss language; for numbers, the number word in the learning language. */
  meaning: string;
  category: AlltagCategory;
  /** Stable concept key (picture/scene key for words, `number:7` for numbers). */
  key: string;
};

export const ALLTAG_ROUND = 10;

function glossFor(
  gloss: Language,
  category: 'animals' | 'colors' | 'prepositions',
  key: AlltagAnimal | AlltagColor | AlltagPreposition,
): string {
  const fromGloss = ALLTAG_LEXICON[gloss][category] as Record<string, string | undefined>;
  const fromEnglish = ALLTAG_LEXICON.en[category] as Record<string, string | undefined>;
  const fromGerman = ALLTAG_LEXICON.de[category] as Record<string, string | undefined>;
  return fromGloss[key] ?? fromEnglish[key] ?? fromGerman[key] ?? key;
}

/** All everyday words of one learning language with meanings in the gloss language. */
export function alltagWordsFor(language: Language, gloss: Language): AlltagWord[] {
  const own = ALLTAG_LEXICON[language];
  const words: AlltagWord[] = [];
  for (const key of ALLTAG_ANIMALS) {
    words.push({ word: own.animals[key], meaning: glossFor(gloss, 'animals', key), category: 'animal', key });
  }
  for (const key of ALLTAG_COLORS) {
    words.push({ word: own.colors[key], meaning: glossFor(gloss, 'colors', key), category: 'color', key });
  }
  for (const key of ALLTAG_PREPOSITIONS) {
    const word = own.prepositions[key];
    if (!word) continue;
    words.push({ word, meaning: glossFor(gloss, 'prepositions', key), category: 'preposition', key });
  }
  own.numbers.forEach((word, index) => {
    const digit = String(index + 1);
    words.push({ word: digit, meaning: word, category: 'number', key: `number:${digit}` });
  });
  return words;
}

export type AlltagCard = {
  prompt: string;
  answer: string;
  options: string[];
  /** Human-readable answer for the recap; falls back to `answer`. */
  answerLabel?: string;
} & (
  | {
      kind: 'word';
      category: AlltagCategory;
      word: string;
      pictures: boolean;
      reverse: boolean;
      /** German scene key for a preposition, so every language reuses the same illustration. */
      scene?: string;
      /** For picture options: the learning-language word behind each concept key. */
      optionWords?: Record<string, string>;
    }
  | { kind: 'drill'; drill: EverydayKind }
);

export function wordCard(item: AlltagWord, pool: readonly AlltagWord[], random: () => number): AlltagCard {
  const siblings = pool.filter((other) => other.category === item.category && other.key !== item.key);
  if (item.category === 'number') {
    const reverse = random() < 0.5;
    const answer = reverse ? item.word : item.meaning;
    const wrongPool = siblings
      .map((other) => (reverse ? other.word : other.meaning))
      .filter((value) => value !== answer);
    const wrong = shuffled([...new Set(wrongPool)], random).slice(0, 3);
    return {
      kind: 'word',
      category: 'number',
      word: item.word,
      pictures: false,
      reverse,
      prompt: reverse ? item.meaning : item.word,
      answer,
      answerLabel: answer,
      options: shuffled([answer, ...wrong], random),
    };
  }
  if (item.category === 'animal' || item.category === 'color') {
    const sameCategory = pool.filter((other) => other.category === item.category);
    const wrongOptions = shuffled(
      sameCategory.filter((other) => other.key !== item.key).map((other) => other.key),
      random,
    ).slice(0, 3);
    return {
      kind: 'word',
      category: item.category,
      word: item.word,
      pictures: true,
      reverse: false,
      prompt: item.word,
      answer: item.key,
      answerLabel: item.meaning,
      options: shuffled([item.key, ...wrongOptions], random),
      optionWords: Object.fromEntries(sameCategory.map((other) => [other.key, other.word])),
    };
  }
  const answer = item.meaning;
  const wrongPool = siblings.map((other) => other.meaning).filter((value) => value !== answer);
  const wrong = shuffled([...new Set(wrongPool)], random).slice(0, 3);
  return {
    kind: 'word',
    category: 'preposition',
    word: item.word,
    pictures: false,
    reverse: false,
    scene: item.key,
    prompt: item.word,
    answer,
    answerLabel: answer,
    options: shuffled([answer, ...wrong], random),
  };
}

const PICK_ORDER: readonly AlltagCategory[] = [
  'preposition',
  'animal',
  'color',
  'preposition',
  'animal',
  'number',
  'color',
  'preposition',
  'animal',
  'number',
];

/** The word cards of a round, cycling through the categories without asking a word twice. */
function pickWordCards(language: Language, gloss: Language, count: number, random: () => number): AlltagCard[] {
  const pool = alltagWordsFor(language, gloss);
  const picked: AlltagWord[] = [];
  const used = new Set<string>();
  for (let at = 0; picked.length < count && at < count * PICK_ORDER.length; at += 1) {
    const category = PICK_ORDER[at % PICK_ORDER.length]!;
    const candidates = shuffled(
      pool.filter((item) => item.category === category && !used.has(item.key)),
      random,
    );
    const next = candidates[0];
    if (!next) continue;
    picked.push(next);
    used.add(next.key);
  }
  return picked.map((item) => wordCard(item, pool, random));
}

/**
 * A round for any learning language. German and English mix in the time, date, number and price
 * drills; other languages get a full round of everyday word cards in their own language.
 */
export function alltagRound(
  language: Language,
  glossLanguage: Language,
  random: () => number,
  size = ALLTAG_ROUND,
): AlltagCard[] {
  const drills: AlltagCard[] =
    language === 'de' || language === 'en'
      ? everydayRound(language, Math.floor(size / 2), random).map(({ kind, prompt, correct, options }) => ({
          kind: 'drill' as const,
          drill: kind,
          prompt,
          answer: correct,
          options,
        }))
      : [];
  const words = pickWordCards(language, glossLanguage, size - drills.length, random);
  return words.flatMap((card, at) => (drills[at] ? [card, drills[at]] : [card]));
}

/** Where the hands of a clock stand for "14:30", in degrees. */
export function clockHands(time: string): { hour: number; minute: number } {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return { hour: (hours % 12) * 30 + minutes / 2, minute: minutes * 6 };
}
