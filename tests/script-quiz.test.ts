import { describe, expect, it } from 'vitest';
import { answerRun, EMPTY_RUN } from '../src/lib/play/run';
import { scriptFor } from '../src/lib/script/script';
import { askable, letterSheets, sheetMedal, sheetQuiz } from '../src/lib/script/scriptQuiz';

function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648;
}
const LANGUAGES = ['uk', 'ru', 'el', 'ar', 'fa', 'ja'] as const;

describe('script sheets', () => {
  it('hold every letter once, in order, and are long enough for a quiz', () => {
    for (const language of LANGUAGES) {
      const { letters } = scriptFor(language)!;
      const sheets = letterSheets(letters);
      expect(sheets.flat()).toEqual([...letters]);
      for (const sheet of sheets) expect(sheet.length).toBeGreaterThanOrEqual(5);
    }
    expect(letterSheets([])).toEqual([]);
  });

  it('ask each letter once, with four answers that all sound different', () => {
    for (const language of LANGUAGES) {
      const { letters } = scriptFor(language)!;
      for (const sheet of letterSheets(letters)) {
        const quiz = sheetQuiz(sheet, letters, seeded(5));
        expect(quiz).toHaveLength(sheet.filter(askable).length);
        for (const { letter, options } of quiz) {
          expect(options).toContain(letter);
          expect(new Set(options.map((option) => option.latin)).size).toBe(4);
          expect(options.every(askable)).toBe(true);
        }
      }
    }
  });

  it('give a medal for the best round', () => {
    const sheet = letterSheets(scriptFor('el')!.letters)[0]!;
    const round = (answers: boolean[]) => answers.reduce((run, right) => answerRun(run, Number(right)), EMPTY_RUN);
    const answers = (right: number) => Array.from({ length: 10 }, (_, at) => at < right);
    expect(sheetMedal(undefined, sheet)).toBeNull();
    expect(sheetMedal(round(answers(3)).points, sheet)).toBe('bronze');
    expect(sheetMedal(round(answers(6)).points, sheet)).toBe('silver');
    expect(sheetMedal(round(answers(10)).points, sheet)).toBe('gold');
  });
});
