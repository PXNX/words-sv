/*
 * What a race is made of. Every page builds the match from the room's seed, language and level, so
 * all players get the same words in the same order without the server ever knowing them. Pure
 * functions: the same seed and vocabulary always give the same match (tests/race-content.test.ts).
 *
 * Some levels have only a handful of words. A match then borrows from the neighbouring levels, the
 * easier ones first, in an order that is the same for everybody.
 */
import { buildRound, canSpell, makeRng, shuffle, type Round } from '#lib/circle/engine.js';
import { vocabularyLevels, type VocabularyLevel } from '#lib/data/vocabulary.js';
import { anagramCandidates, scrambleWord } from '#lib/anagram/anagram.js';
import { hangmanCandidates } from '#lib/hangman/hangman.js';
import { layoutLetters, typeableWords, type KeyboardLayout } from '#lib/wordle/keyboardLayouts.js';
import { fiveLetterWords, isLetterWord, normalizePlayableWord } from '#lib/wordle/wordleWords.js';

export type RaceVocabulary = {
  level: VocabularyLevel;
  pools: Readonly<Record<VocabularyLevel, readonly string[]>>;
  definitions: Readonly<Record<string, string>>;
  layout: KeyboardLayout;
  /** The picture of a word, where there is one (learn/pictures.ts). */
  picture?: (word: string) => string | null;
};

export const WORDLE_WORDS = 2;
export const HANGMAN_WORDS = 4;
export const ANAGRAM_WORDS = 10;
export const PAIRS_BOARDS = 2;
export const PAIRS_PER_BOARD = 5;
export const QUIZ_QUESTIONS = 10;
export const QUIZ_OPTIONS = 4;
/** A wheel needs at least this many words inside its base word. */
const WHEEL_WORDS = 5;
const WHEEL_POOL_MIN = 700;
/** With fewer known words than this, a guess is not checked against the list: nobody could know it. */
const DICTIONARY_MIN = 150;
/** Long definitions do not fit a card, and reading them would decide the race. */
const DEFINITION_MAX = 90;

/** The match's level, then the easier ones from the nearest down, then the harder ones upwards. */
export function levelOrder(level: VocabularyLevel): VocabularyLevel[] {
  const at = vocabularyLevels.indexOf(level);
  return [level, ...vocabularyLevels.slice(0, at).reverse(), ...vocabularyLevels.slice(at + 1)];
}

/** Items of the match's level, topped up from the next levels until there are `enough`. */
function gather(
  vocabulary: RaceVocabulary,
  enough: number,
  candidates: (words: string[]) => readonly string[],
): string[] {
  const found = new Set<string>();
  for (const level of levelOrder(vocabulary.level)) {
    for (const word of candidates([...vocabulary.pools[level]])) found.add(word);
    if (found.size >= enough) break;
  }
  return [...found];
}

const allWords = (vocabulary: RaceVocabulary) =>
  levelOrder(vocabulary.level).flatMap((level) => vocabulary.pools[level]);

export type WordleRace = { length: number; words: string[]; accepts: (word: string) => boolean };

/** Two words of one length: five letters where the language has enough of them, else its most common length. */
export function wordleRace(vocabulary: RaceVocabulary, seed: number): WordleRace | null {
  const letters = layoutLetters(vocabulary.layout);
  const ofLength = (length: number) => (words: string[]) => typeableWords(fiveLetterWords(words, length), letters);
  let length = 5;
  let words = gather(vocabulary, 12, ofLength(5));
  if (words.length < 12)
    for (const other of [4, 6, 3, 7, 2]) {
      const candidates = gather(vocabulary, 12, ofLength(other));
      if (candidates.length > words.length) [length, words] = [other, candidates];
    }
  if (words.length < WORDLE_WORDS) return null;
  const dictionary = new Set(ofLength(length)(allWords(vocabulary)));
  return {
    length,
    words: shuffle(words, makeRng(seed)).slice(0, WORDLE_WORDS),
    accepts: (word) => dictionary.size < DICTIONARY_MIN || dictionary.has(normalizePlayableWord(word)),
  };
}

export function hangmanRace(vocabulary: RaceVocabulary, seed: number): string[] | null {
  const pick = (minimum: number) =>
    gather(vocabulary, HANGMAN_WORDS * 3, (words) => hangmanCandidates(words, vocabulary.layout, minimum));
  let words = pick(4);
  if (words.length < HANGMAN_WORDS) words = pick(2);
  return words.length < HANGMAN_WORDS ? null : shuffle(words, makeRng(seed)).slice(0, HANGMAN_WORDS);
}

export type AnagramWord = { word: string; letters: string[] };

export function anagramRace(vocabulary: RaceVocabulary, seed: number): AnagramWord[] | null {
  const rng = makeRng(seed);
  // A word like "OTTO" or "AA" has too little to put in order.
  const varied = (word: string) => new Set(word).size >= 2;
  const pick = (minimum: number) =>
    gather(vocabulary, ANAGRAM_WORDS * 2, (words) =>
      anagramCandidates(words, vocabulary.layout, minimum).filter(varied),
    );
  let words = pick(4);
  if (words.length < ANAGRAM_WORDS) words = pick(2);
  if (words.length < ANAGRAM_WORDS) return null;
  // Short words first, so the race starts quickly and gets harder.
  const chosen = shuffle(words, rng).slice(0, ANAGRAM_WORDS);
  chosen.sort((a, b) => [...a].length - [...b].length);
  return chosen.map((word) => ({ word, letters: [...scrambleWord(word, rng)] }));
}

/** Words with a definition that fits a card and does not say the word itself. */
function defined(vocabulary: RaceVocabulary, enough: number): string[] {
  return gather(vocabulary, enough, (words) =>
    words.filter((word) => {
      const definition = vocabulary.definitions[word]?.trim();
      return (
        Boolean(definition) &&
        [...definition!].length <= DEFINITION_MAX &&
        !definition!.toLocaleUpperCase().includes(word) &&
        !word.includes(' ')
      );
    }),
  );
}

/** Words worth describing: known, defined, and long enough to be guessed letter by letter. */
export const tabooWords = (vocabulary: RaceVocabulary): string[] =>
  defined(vocabulary, 60).filter((word) => [...word].length >= 2);

export type PairsBoard = { words: string[]; definitions: Array<{ word: string; text: string }> };

export function pairsRace(vocabulary: RaceVocabulary, seed: number): PairsBoard[] | null {
  const rng = makeRng(seed);
  const count = PAIRS_BOARDS * PAIRS_PER_BOARD;
  // Two words with the same definition would make a right answer wrong.
  const seen = new Set<string>();
  const words = shuffle(defined(vocabulary, count * 2), rng).filter((word) => {
    const text = vocabulary.definitions[word]!.trim().toLocaleLowerCase();
    return seen.has(text) ? false : seen.add(text);
  });
  if (words.length < count) return null;
  return Array.from({ length: PAIRS_BOARDS }, (_, board) => {
    const chosen = words.slice(board * PAIRS_PER_BOARD, (board + 1) * PAIRS_PER_BOARD);
    return {
      words: chosen,
      definitions: shuffle(chosen, rng).map((word) => ({ word, text: vocabulary.definitions[word]!.trim() })),
    };
  });
}

export type QuizQuestion = {
  word: string;
  /** What is asked with: the word's meaning, or its picture. */
  kind: 'definition' | 'picture';
  prompt: string;
  options: string[];
};

export function quizRace(vocabulary: RaceVocabulary, seed: number): QuizQuestion[] | null {
  const rng = makeRng(seed);
  const words = shuffle(defined(vocabulary, QUIZ_QUESTIONS * 3), rng);
  if (words.length < QUIZ_QUESTIONS + QUIZ_OPTIONS) return null;
  return words.slice(0, QUIZ_QUESTIONS).map((word, index) => {
    const picture = index % 3 === 1 ? (vocabulary.picture?.(word) ?? null) : null;
    const wrong: string[] = [];
    for (const other of shuffle(words, rng)) {
      if (wrong.length === QUIZ_OPTIONS - 1) break;
      if (other === word || vocabulary.definitions[other] === vocabulary.definitions[word]) continue;
      if (picture && vocabulary.picture?.(other) === picture) continue;
      wrong.push(other);
    }
    return {
      word,
      kind: picture ? 'picture' : 'definition',
      prompt: picture ?? vocabulary.definitions[word]!.trim(),
      options: shuffle([word, ...wrong], rng),
    };
  });
}

/**
 * A letter wheel with its crossword. The base word is drawn first and only the words inside it are
 * handed to the crossword builder, which would otherwise compare every word with every other one.
 */
export function circleRace(vocabulary: RaceVocabulary, seed: number): Round | null {
  let pool: string[] = [];
  for (const [index, level] of levelOrder(vocabulary.level).entries()) {
    const added = vocabulary.pools[level].map(normalizePlayableWord).filter((word) => isLetterWord(word, 3, 8));
    pool = [...new Set([...pool, ...added])];
    // A small level has the same few wheels every time: it plays together with the next one.
    if (index === 0 && pool.length < WHEEL_POOL_MIN) continue;
    const bases = pool.filter((word) => [...word].length >= 5);
    for (const base of shuffle(bases, makeRng(seed))) {
      const letters = [...base];
      const inside = pool.filter((word) => word !== base && canSpell(word, letters));
      if (inside.length < WHEEL_WORDS) continue;
      const round = buildRound([base, ...inside], seed);
      if (round.words.length > WHEEL_WORDS) return round;
    }
  }
  return null;
}
