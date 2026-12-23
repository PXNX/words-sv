// The best round of every exercise (play/run.ts) as a learner's record shelf: one entry per exercise
// of the current language, the highest round first.

export const RECORD_PAGES = {
  vocab: '/vocab',
  alltag: '/alltag',
  grammar: '/grammar',
  script: '/script',
  hangman: '/hangman',
  anagram: '/anagram',
  pairs: '/pairs',
  pronunciation: '/pronunciation',
  shadowing: '/shadowing',
  speaking: '/speaking',
} as const;

export type RecordMode = keyof typeof RECORD_PAGES;
export type RecordEntry = { mode: RecordMode; points: number };

/** `vocab:de:a1`, `grammar-fill:de:b1` or `grammar-topic:de-articles`: which exercise, which language? */
function parseKey(key: string): { mode: RecordMode; language: string } | null {
  const [name = '', rest = ''] = key.split(/:(.*)/s);
  const mode = name.startsWith('grammar-') ? 'grammar' : name;
  const language = /^[a-z]{2}(?=$|[:-])/.exec(rest)?.[0];
  return language && Object.hasOwn(RECORD_PAGES, mode) ? { mode: mode as RecordMode, language } : null;
}

export function recordsFor(bests: Record<string, number>, language: string): RecordEntry[] {
  const best = new Map<RecordMode, number>();
  for (const [key, points] of Object.entries(bests)) {
    const parsed = parseKey(key);
    if (parsed?.language !== language) continue;
    best.set(parsed.mode, Math.max(points, best.get(parsed.mode) ?? 0));
  }
  return [...best].map(([mode, points]) => ({ mode, points })).sort((a, b) => b.points - a.points);
}
