export type Language = 'de' | 'en' | 'fr' | 'it' | 'es' | 'pt' | 'uk' | 'ru' | 'fa' | 'ar' | 'ja' | 'zh' | 'el';
export type VocabularyLevel = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';
export type VocabularyGender = 'masculine' | 'feminine' | 'neuter';
export type VocabularyMetadata = {
  spelling: string;
  type: string;
  gender?: VocabularyGender | undefined;
  article?: string | undefined;
};
export type VocabularyEntry = { definition?: string; type?: string; genus?: VocabularyGender; article?: string };

export const vocabularyLevels: VocabularyLevel[] = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

export const playableLanguages: ReadonlyArray<{ code: Language; label: string }> = [
  { code: 'de', label: 'Deutsch' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'it', label: 'Italiano' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'uk', label: 'Українська' },
  { code: 'ru', label: 'Русский' },
  { code: 'el', label: 'Ελληνικά' },
  { code: 'ar', label: 'العربية' },
  { code: 'fa', label: 'فارسی' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
];

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && playableLanguages.some((language) => language.code === value);
}

export function isVocabularyLevel(value: unknown): value is VocabularyLevel {
  return typeof value === 'string' && vocabularyLevels.includes(value as VocabularyLevel);
}

// Each `<language>.<level>.json` file is keyed by the word's properly cased spelling
// (e.g. "Haus", "arbeiten") — the key itself is the spelling, there is no separate field
// for it. Values hold { definition, type, genus, article }. Levels are split into separate
// files so a word's full metadata lives in exactly the level file(s) it belongs to.
//
// The files are fetched from the CDN at runtime (see `loadLevel`) instead of being bundled
// into the JavaScript. That keeps the initial bundle small and lets the browser cache the
// vocabulary across visits; only the language the learner actually uses is ever fetched.
const levelFiles = import.meta.glob('./??.??.json') as Record<
  string,
  () => Promise<{ default: Record<string, VocabularyEntry> }>
>;

const cache = new Map<string, Record<string, VocabularyEntry>>();
const warmPromises = new Map<Language, Promise<void>>();

export async function loadLevel(language: Language, level: VocabularyLevel): Promise<Record<string, VocabularyEntry>> {
  const key = `${language}.${level}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const loader = levelFiles[`./${language}.${level}.json`];
  const data: Record<string, VocabularyEntry> = loader ? ((await loader()).default ?? {}) : {};
  cache.set(key, data);
  return data;
}

/** Warms the cache for one language so its pools, definitions and metadata are available
 * synchronously. Called at app startup for the learner's current language. */
export async function warmLanguage(language: Language): Promise<void> {
  let request = warmPromises.get(language);
  if (!request) {
    request = Promise.all(vocabularyLevels.map((level) => loadLevel(language, level)))
      .then(() => undefined)
      .catch((error: unknown) => {
        // A failed fetch is not remembered: the next try loads the language again.
        warmPromises.delete(language);
        throw error;
      });
    warmPromises.set(language, request);
  }
  await request;
}

function entriesFor(language: Language, level: VocabularyLevel): Record<string, VocabularyEntry> {
  return cache.get(`${language}.${level}`) ?? {};
}

// The views below are rebuilt only when the data behind them changes. A level loads once and
// loadLevel then replaces its cache entry, so the entry's identity is the level's version: same
// entry, same view. Without this every read of a language's definitions or a level's pool rebuilt
// and re-uppercased thousands of entries, and components read them on every answer.
type LevelView<T> = { source: Record<string, VocabularyEntry> | undefined; value: T };
type LanguageView<T> = {
  sources: ReadonlyArray<Record<string, VocabularyEntry> | undefined>;
  value: T;
};

function levelSources(language: Language): Array<Record<string, VocabularyEntry> | undefined> {
  return vocabularyLevels.map((level) => cache.get(`${language}.${level}`));
}

function unchanged<T>(
  view: LanguageView<T> | undefined,
  sources: ReadonlyArray<Record<string, VocabularyEntry> | undefined>,
): view is LanguageView<T> {
  if (!view || view.sources.length !== sources.length) return false;
  return view.sources.every((source, index) => source === sources[index]);
}

const poolViews = new Map<string, LevelView<string[]>>();

function poolFor(language: Language, level: VocabularyLevel): string[] {
  const key = `${language}.${level}`;
  const source = cache.get(key);
  const view = poolViews.get(key);
  if (view && view.source === source) return view.value;
  const value = Object.keys(source ?? {}).map((word) => word.toLocaleUpperCase());
  poolViews.set(key, { source, value });
  return value;
}

const languageAccessors = new Map<Language, Record<VocabularyLevel, string[]>>();

// Game logic (crossword letter wheels, wordle guesses) matches words case-insensitively and
// normalizes to uppercase, so pools, definitions and metadata are all indexed by the
// uppercased word; the original properly-cased spelling is preserved on the metadata entry.
export const wordPools: Record<Language, Record<VocabularyLevel, string[]>> = new Proxy(
  {} as Record<Language, Record<VocabularyLevel, string[]>>,
  {
    get(_target, prop) {
      if (typeof prop !== 'string') return undefined;
      const language = prop as Language;
      let accessor = languageAccessors.get(language);
      if (!accessor) {
        accessor = new Proxy({} as Record<VocabularyLevel, string[]>, {
          get(_t, p) {
            if (typeof p !== 'string') return undefined;
            return poolFor(language, p as VocabularyLevel);
          },
        });
        languageAccessors.set(language, accessor);
      }
      return accessor;
    },
  },
);

const definitionViews = new Map<Language, LanguageView<Record<string, string>>>();

export const wordDefinitions: Record<Language, Record<string, string>> = new Proxy(
  {} as Record<Language, Record<string, string>>,
  {
    get(_target, prop) {
      if (typeof prop !== 'string') return undefined;
      const language = prop as Language;
      const sources = levelSources(language);
      const view = definitionViews.get(language);
      if (unchanged(view, sources)) return view.value;
      const value: Record<string, string> = {};
      for (const source of sources) {
        for (const [word, entry] of Object.entries(source ?? {})) {
          if (typeof entry.definition === 'string') value[word.toLocaleUpperCase()] = entry.definition;
        }
      }
      definitionViews.set(language, { sources, value });
      return value;
    },
  },
);

const metadataViews = new Map<Language, LanguageView<Record<string, VocabularyMetadata>>>();

export const wordMetadata: Record<Language, Record<string, VocabularyMetadata>> = new Proxy(
  {} as Record<Language, Record<string, VocabularyMetadata>>,
  {
    get(_target, prop) {
      if (typeof prop !== 'string') return undefined;
      const language = prop as Language;
      const sources = levelSources(language);
      const view = metadataViews.get(language);
      if (unchanged(view, sources)) return view.value;
      const value: Record<string, VocabularyMetadata> = {};
      for (const source of sources) {
        for (const [word, entry] of Object.entries(source ?? {})) {
          value[word.toLocaleUpperCase()] = {
            spelling: word,
            type: entry.type ?? '',
            gender: entry.genus,
            article: entry.article,
          };
        }
      }
      metadataViews.set(language, { sources, value });
      return value;
    },
  },
);

// All words that have a definition anywhere — used to decide which words are hintable.
// Built lazily from the cache, so it only contains warmed languages.
export const hintableBaseWords = new Set<string>();

export function refreshHintableBaseWords(): void {
  hintableBaseWords.clear();
  for (const { code } of playableLanguages) {
    for (const level of vocabularyLevels) {
      for (const [word, entry] of Object.entries(entriesFor(code, level))) {
        if (typeof entry.definition === 'string') hintableBaseWords.add(word.toLocaleUpperCase());
      }
    }
  }
}

// German nouns take their article from the entry (or, for older entries, from the gender).
const articlesByGender: Partial<Record<Language, Record<string, string>>> = {
  de: { masculine: 'der', feminine: 'die', neuter: 'das' },
};

/** The article a word is shown with, e.g. "die" for "Abfahrt"; empty when it takes none. */
export function articleFor(language: Language, word: string) {
  const entry = wordMetadata[language]?.[word];
  if (!entry || entry.type !== 'noun') return '';
  if (entry.article) return entry.article;
  return entry.gender ? (articlesByGender[language]?.[entry.gender] ?? '') : '';
}

/** The properly cased word as a learner should hear it, with the article for nouns. */
export function spokenWord(language: Language, word: string) {
  const entry = wordMetadata[language]?.[word];
  const article = articleFor(language, word);
  const spelling = entry?.spelling ?? word;
  return article ? `${article} ${spelling}` : spelling;
}
