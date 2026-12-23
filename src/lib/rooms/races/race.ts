import type { Language } from '#lib/data/vocabulary.js';
import type { RaceVocabulary } from '../raceContent.js';

export type RaceReport = {
  score: number;
  /** 0 to 1: how far through the match. */
  progress: number;
  /** For the others' little boards; never anything that gives a word away. */
  detail: number[];
  done: boolean;
};

export type RaceProps = {
  vocabulary: RaceVocabulary;
  language: Language;
  seed: number;
  /** How long the match lasts, and what is left of it right now, in seconds. */
  seconds: number;
  left: () => number;
  /** False during the countdown and once the time is up. */
  live: boolean;
  onreport: (report: RaceReport) => void;
};

/** How long an answer stays on screen before the next word. */
export const ANSWER_MS = 1900;
