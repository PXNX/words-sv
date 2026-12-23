// A round of the Alltag mode: ten cards that take turns between everyday words and spoken numbers.
// Animals and colours are picked as pictures, so the picture is the answer and not a hint next to
// it; prepositions and numbers are picked as words. Pure, seeded by `random`.
import { shuffled } from '#lib/grammar/learning.js';
import { everydayRound, type EverydayKind } from './everyday.js';

export type AlltagCategory = 'Präpositionen' | 'Zahlen' | 'Farben' | 'Tiere';
export type AlltagWord = { word: string; meaning: string; category: AlltagCategory };

export const ALLTAG_ROUND = 10;

export const ALLTAG_WORDS: readonly AlltagWord[] = [
  { word: 'an', meaning: 'at / on', category: 'Präpositionen' },
  { word: 'auf', meaning: 'on / onto', category: 'Präpositionen' },
  { word: 'aus', meaning: 'from / out of', category: 'Präpositionen' },
  { word: 'bei', meaning: 'at / near', category: 'Präpositionen' },
  { word: 'durch', meaning: 'through', category: 'Präpositionen' },
  { word: 'für', meaning: 'for', category: 'Präpositionen' },
  { word: 'gegen', meaning: 'against / around', category: 'Präpositionen' },
  { word: 'mit', meaning: 'with', category: 'Präpositionen' },
  { word: 'nach', meaning: 'after / to', category: 'Präpositionen' },
  { word: 'ohne', meaning: 'without', category: 'Präpositionen' },
  { word: 'über', meaning: 'over / about', category: 'Präpositionen' },
  { word: 'unter', meaning: 'under', category: 'Präpositionen' },
  { word: '7', meaning: 'sieben', category: 'Zahlen' },
  { word: 'rot', meaning: 'red', category: 'Farben' },
  { word: 'blau', meaning: 'blue', category: 'Farben' },
  { word: 'gelb', meaning: 'yellow', category: 'Farben' },
  { word: 'grün', meaning: 'green', category: 'Farben' },
  { word: 'orange', meaning: 'orange', category: 'Farben' },
  { word: 'violett', meaning: 'purple', category: 'Farben' },
  { word: 'rosa', meaning: 'pink', category: 'Farben' },
  { word: 'braun', meaning: 'brown', category: 'Farben' },
  { word: 'schwarz', meaning: 'black', category: 'Farben' },
  { word: 'weiß', meaning: 'white', category: 'Farben' },
  { word: 'der Hund', meaning: 'dog', category: 'Tiere' },
  { word: 'die Katze', meaning: 'cat', category: 'Tiere' },
  { word: 'die Maus', meaning: 'mouse', category: 'Tiere' },
  { word: 'das Pferd', meaning: 'horse', category: 'Tiere' },
  { word: 'die Kuh', meaning: 'cow', category: 'Tiere' },
  { word: 'das Schwein', meaning: 'pig', category: 'Tiere' },
  { word: 'das Schaf', meaning: 'sheep', category: 'Tiere' },
  { word: 'der Vogel', meaning: 'bird', category: 'Tiere' },
  { word: 'der Fisch', meaning: 'fish', category: 'Tiere' },
  { word: 'der Hase', meaning: 'rabbit', category: 'Tiere' },
  { word: 'der Bär', meaning: 'bear', category: 'Tiere' },
  { word: 'die Ente', meaning: 'duck', category: 'Tiere' },
];

export type AlltagCard = {
  prompt: string;
  answer: string;
  options: string[];
} & (
  | { kind: 'word'; category: AlltagCategory; word: string; pictures: boolean; reverse: boolean }
  | { kind: 'drill'; drill: EverydayKind }
);

const NUMBER_WORDS = ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'acht', 'neun', 'zehn'];
const NUMBER_DIGITS = ['1', '2', '3', '4', '5', '6', '8', '9', '10'];

export function wordCard(item: AlltagWord, random: () => number): AlltagCard {
  const { category, word, meaning } = item;
  if (category === 'Zahlen') {
    const reverse = random() < 0.5;
    const answer = reverse ? word : meaning;
    const wrong = shuffled(reverse ? NUMBER_DIGITS : NUMBER_WORDS, random).slice(0, 3);
    const options = shuffled([answer, ...wrong], random);
    return {
      kind: 'word',
      category,
      word,
      pictures: false,
      reverse,
      prompt: reverse ? meaning : word,
      answer,
      options,
    };
  }
  const others = ALLTAG_WORDS.filter((other) => other.category === category && other.word !== word);
  const wrong = shuffled(others, random)
    .slice(0, 3)
    .map((other) => other.meaning);
  return {
    kind: 'word',
    category,
    word,
    pictures: category !== 'Präpositionen',
    reverse: false,
    prompt: word,
    answer: meaning,
    options: shuffled([meaning, ...wrong], random),
  };
}

/** The word cards of a round, the kinds mixed: no two of a kind in a row while others are left. */
function pickWords(count: number, random: () => number): AlltagWord[] {
  const of = (category: AlltagCategory) =>
    shuffled(
      ALLTAG_WORDS.filter((item) => item.category === category),
      random,
    );
  const decks = [of('Präpositionen'), of('Tiere'), of('Farben'), of('Präpositionen')];
  const picked: AlltagWord[] = [];
  for (let at = 0; picked.length < count; at += 1) {
    const next = decks[at % decks.length]!.find((item) => !picked.includes(item));
    if (next) picked.push(next);
  }
  // The one number word takes the last place now and then.
  if (random() < 0.3) picked[picked.length - 1] = ALLTAG_WORDS.find((item) => item.category === 'Zahlen')!;
  return picked;
}

/** `spoken` is the language of the number drills, or null where there are none. */
export function alltagRound(spoken: 'de' | 'en' | null, random: () => number, size = ALLTAG_ROUND): AlltagCard[] {
  const drills: AlltagCard[] = spoken
    ? everydayRound(spoken, Math.floor(size / 2), random).map(({ kind, prompt, correct, options }) => ({
        kind: 'drill',
        drill: kind,
        prompt,
        answer: correct,
        options,
      }))
    : [];
  const words = pickWords(size - drills.length, random).map((item) => wordCard(item, random));
  return words.flatMap((card, at) => (drills[at] ? [card, drills[at]] : [card]));
}

/** Where the hands of a clock stand for "14:30", in degrees. */
export function clockHands(time: string): { hour: number; minute: number } {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return { hour: (hours % 12) * 30 + minutes / 2, minute: minutes * 6 };
}
