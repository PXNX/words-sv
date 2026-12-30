import type { Language } from '#lib/data/vocabulary.js';

type Progress = { loaded: number; total: number };

/** Live download/load progress of TinyASR packs, keyed by app language, for UI in any mode. */
export const tinyAsrProgress = $state<Partial<Record<Language, Progress>>>({});

export function setTinyAsrProgress(language: Language, loaded: number, total: number) {
  tinyAsrProgress[language] = { loaded, total };
}

export function clearTinyAsrProgress(language: Language) {
  delete tinyAsrProgress[language];
}
