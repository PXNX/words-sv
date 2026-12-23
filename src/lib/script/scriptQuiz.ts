// The script trainer's rounds. An alphabet is learned in sheets of ten letters, in its own order,
// and each sheet has a quiz that asks all of its letters once. Pure, seeded by `random`.
import { shuffled } from '#lib/grammar/learning.js';
import { RIGHT_POINTS } from '#lib/play/run.js';
import type { ScriptLetter } from './script.js';

export const SHEET_LETTERS = 10;
/** A shorter rest joins the sheet before it: a quiz needs four different answers. */
const SHORTEST_SHEET = 5;

export type ScriptQuestion = {
  letter: ScriptLetter;
  /** Shown as a letter and asked for its sound, or the other way round. */
  askScript: boolean;
  options: readonly ScriptLetter[];
};

export function letterSheets(letters: readonly ScriptLetter[]): ScriptLetter[][] {
  const sheets: ScriptLetter[][] = [];
  for (let at = 0; at < letters.length; at += SHEET_LETTERS) sheets.push(letters.slice(at, at + SHEET_LETTERS));
  const last = sheets.at(-1);
  if (sheets.length > 1 && last && last.length < SHORTEST_SHEET) sheets.splice(-2, 2, [...sheets.at(-2)!, ...last]);
  return sheets;
}

/** Signs without a sound of their own (っ, ー, Ъ) have nothing to ask for. */
export const askable = (letter: ScriptLetter) => letter.latin !== '';

/** What the learner reads on an answer. */
export const optionText = (option: ScriptLetter, askScript: boolean) => (askScript ? option.letter : option.latin);

export function sheetQuiz(
  sheet: readonly ScriptLetter[],
  alphabet: readonly ScriptLetter[],
  random: () => number,
): ScriptQuestion[] {
  return shuffled(sheet.filter(askable), random).map((letter) => {
    // Two letters can share a Latin reading (И and Й are both "y"): only one of them is ever on
    // offer, or a right answer would be marked wrong.
    const options = [letter];
    for (const other of [...shuffled([...sheet], random), ...shuffled([...alphabet], random)]) {
      if (options.length === 4) break;
      if (askable(other) && !options.some((option) => option.latin === other.latin)) options.push(other);
    }
    return { letter, askScript: random() < 0.5, options: shuffled(options, random) };
  });
}

export type Medal = 'gold' | 'silver' | 'bronze' | null;

/** A sheet's medal from its best round, so nothing but the points has to be kept. */
export function sheetMedal(best: number | undefined, sheet: readonly ScriptLetter[]): Medal {
  if (!best) return null;
  const share = best / (sheet.filter(askable).length * RIGHT_POINTS);
  return share >= 1.2 ? 'gold' : share >= 0.75 ? 'silver' : 'bronze';
}
