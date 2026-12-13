import { describe, expect, it } from 'vitest';
import ar from '../src/lib/data/ar.a1.json';
import el from '../src/lib/data/el.a1.json';
import fa from '../src/lib/data/fa.a1.json';
import ja from '../src/lib/data/ja.a1.json';
import ru from '../src/lib/data/ru.a1.json';
import zh from '../src/lib/data/zh.a1.json';
import { addedLanguagePacks, existingArticles } from '../src/lib/data/languagePacks';
import { vocabularyLevels } from '../src/lib/data/vocabulary';

// The packs are merged into the vocabulary catalogs by scripts/merge-vocabulary-catalogs.ts, so a
// typo here becomes a broken word in the app: these checks keep the shape honest.
const languages = Object.keys(addedLanguagePacks) as Array<keyof typeof addedLanguagePacks>;
const packOf = (language: (typeof languages)[number]) => addedLanguagePacks[language];
const allWords = (language: (typeof languages)[number]): string[] =>
  Object.values(packOf(language).words).flat() as string[];

describe('added language packs', () => {
  it('has a pack for every supported learning language it names', () => {
    expect(languages.length).toBeGreaterThan(0);
  });

  it('uses known levels and lists every word once', () => {
    for (const language of languages) {
      const pack = packOf(language);
      for (const level of Object.keys(pack.words)) expect(vocabularyLevels, language).toContain(level);
      const words = allWords(language);
      expect(new Set(words).size, language).toBe(words.length);
      expect(
        words.every((word) => word.length > 0 && word === word.toLocaleUpperCase('de')),
        language,
      ).toBe(true);
    }
  });

  it('defines every A1 word it lists (the higher levels may stay partial)', () => {
    for (const language of languages) {
      const pack = packOf(language);
      const definitions = pack.definitions as Record<string, string>;
      const a1 = (pack.words as Record<string, readonly string[]>).a1 ?? [];
      expect(a1.length, language).toBeGreaterThan(0);
      for (const word of a1) expect(definitions[word], `${language}:${word}`).toBeTruthy();
    }
  });

  it('never defines a word it does not list', () => {
    for (const language of languages) {
      const words = new Set(allWords(language));
      for (const word of Object.keys(packOf(language).definitions))
        expect(words.has(word), `${language}:${word}`).toBe(true);
    }
  });

  it('only gives articles to its own words', () => {
    for (const language of languages) {
      const articles = packOf(language).articles as Record<string, string>;
      const words = new Set(allWords(language));
      for (const [word, article] of Object.entries(articles)) {
        expect(words.has(word), `${language}:${word}`).toBe(true);
        expect(article.trim().length, `${language}:${word}`).toBeGreaterThan(0);
      }
    }
  });

  // The merge script only knows the languages wired into the app so far. For the newer starter
  // languages, the level file and the pack are the only copies of the same words, so they must match.
  it('keeps the newer starter level files in sync with their packs', () => {
    const starterLevels: Record<string, Record<string, unknown>> = { ar, el, fa, ja, ru, zh };
    for (const [language, entries] of Object.entries(starterLevels)) {
      const pack = (addedLanguagePacks as unknown as Record<string, { words: Record<string, readonly string[]> }>)[
        language
      ];
      expect(pack, language).toBeTruthy();
      const fromPack = [...(pack!.words.a1 ?? [])].sort();
      const fromFile = Object.keys(entries)
        .map((word) => word.toLocaleUpperCase('de'))
        .sort();
      expect(fromPack, language).toEqual(fromFile);
    }
  });

  it('keeps the existing German articles as definite articles', () => {
    for (const [word, article] of Object.entries(existingArticles.de)) {
      expect(['der', 'die', 'das'], word).toContain(article);
    }
  });
});
