// Deterministic content statistics for planning the next German/English content wave.
//   bun scripts/content-stats.ts [--json]
// Reports story counts by language and level, source split, scenes/cast, story size, word-order
// exercise counts (curated + generated pool), and language-leak candidates. Read-only.
import { curatedExercises, orderExercisePool, type SentenceLanguage } from '../src/lib/grammar/sentenceBuilder';
import { vocabularyLevels } from '../src/lib/data/vocabulary';
import { englishStories } from '../src/lib/story/englishStories';
import { germanStories } from '../src/lib/story/germanStories';
import { findLanguageLeaks } from '../src/lib/story/languageLeak';
import { legacyShortBaseStoryIds, stories, type Story } from '../src/lib/story/stories';
import { readingTexts } from '../src/lib/story/readingTexts';

const asJson = process.argv.includes('--json');
const languages = ['de', 'en'] as const;
const levels = vocabularyLevels as readonly ('a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2')[];

function availableStories(language: 'de' | 'en'): Story[] {
  return stories.filter(
    (story) => (!story.languages || story.languages.includes(language)) && Boolean(story.title[language]),
  );
}

function countBy<T extends string>(values: readonly T[]): Record<string, number> {
  return Object.fromEntries([...values].sort().map((value) => [value, values.filter((item) => item === value).length]));
}

function storyWords(story: Story, language: 'de' | 'en'): number {
  return story.beats.reduce((total, beat) => {
    if (beat.kind !== 'line' && beat.kind !== 'narration') return total;
    const text = beat.text[language] ?? '';
    return total + text.split(/\s+/u).filter((word) => /\p{L}/u.test(word)).length;
  }, 0);
}

const baseStories = stories.filter((story) => !germanStories.includes(story) && !englishStories.includes(story));
const legacyShort = new Set<string>(legacyShortBaseStoryIds);
const storyStats = Object.fromEntries(
  languages.map((language) => {
    const available = availableStories(language);
    const byLevel = Object.fromEntries(
      levels.map((level) => {
        const list = available.filter((story) => story.level === level);
        const base = list.filter((story) => baseStories.includes(story));
        const germanOnly = list.filter((story) => germanStories.includes(story));
        const englishOnly = list.filter((story) => englishStories.includes(story));
        const beats = list.map((story) => story.beats.length);
        const words = list.map((story) => storyWords(story, language));
        const questions = list.map((story) => story.beats.filter((beat) => beat.kind === 'question').length);
        const sortedWords = [...words].sort((a, b) => a - b);
        return [
          level,
          {
            total: list.length,
            base: base.length,
            baseGermanOnly: base.filter((story) => story.languages?.length === 1 && story.languages[0] === 'de').length,
            germanFile: germanOnly.length,
            englishFile: englishOnly.length,
            legacyShort: base.filter((story) => legacyShort.has(story.id)).length,
            beats: {
              min: beats.length ? Math.min(...beats) : 0,
              max: beats.length ? Math.max(...beats) : 0,
              total: beats.reduce((sum, count) => sum + count, 0),
            },
            words: {
              min: sortedWords[0] ?? 0,
              median: sortedWords.length ? sortedWords[Math.floor(sortedWords.length / 2)]! : 0,
              max: sortedWords.at(-1) ?? 0,
            },
            questions: {
              min: questions.length ? Math.min(...questions) : 0,
              max: questions.length ? Math.max(...questions) : 0,
            },
          },
        ];
      }),
    );
    return [
      language,
      {
        total: available.length,
        byLevel,
        scenes: countBy(available.map((story) => story.scene)),
        casts: countBy(available.flatMap((story) => story.cast)),
        questions: available.reduce(
          (sum, story) => sum + story.beats.filter((beat) => beat.kind === 'question' || beat.kind === 'reply').length,
          0,
        ),
      },
    ];
  }),
);

const sentenceStats = Object.fromEntries(
  languages.map((language) => {
    const lang = language as SentenceLanguage;
    return [
      language,
      Object.fromEntries(
        levels.map((level) => {
          const curated = curatedExercises(lang, level);
          const pool = orderExercisePool(lang, level);
          return [level, { curated: curated.length, pool: pool.length }];
        }),
      ),
    ];
  }),
);

const leaks = findLanguageLeaks(stories);
const titleCounts = (language: 'de' | 'en') => {
  const map = new Map<string, number>();
  for (const story of availableStories(language)) {
    const title = story.title[language] ?? '';
    map.set(title, (map.get(title) ?? 0) + 1);
  }
  return [...map.entries()].filter(([, count]) => count > 1).map(([title, count]) => ({ title, count }));
};

const duplicatePrompts = Object.fromEntries(
  languages.map((language) => {
    const map = new Map<string, Set<string>>();
    for (const story of availableStories(language)) {
      for (const beat of story.beats) {
        if (beat.kind !== 'question') continue;
        const prompt = (beat.prompt[language] ?? '').trim().toLocaleLowerCase();
        if (!prompt) continue;
        const owners = map.get(prompt) ?? new Set<string>();
        owners.add(story.id);
        map.set(prompt, owners);
      }
    }
    return [
      language,
      [...map.entries()]
        .filter(([, owners]) => owners.size > 1)
        .map(([prompt, owners]) => ({ prompt, stories: [...owners] })),
    ];
  }),
);

const readingStats = Object.fromEntries(
  languages.map((language) => [
    language,
    Object.fromEntries(
      levels.map((level) => [
        level,
        readingTexts.filter((text) => text.level === level && (!text.languages || text.languages.includes(language)))
          .length,
      ]),
    ),
  ]),
);

const report = {
  generatedAt: 'deterministic',
  totals: {
    storiesInCorpus: stories.length,
    germanStoriesFile: germanStories.length,
    englishStoriesFile: englishStories.length,
    baseStories: baseStories.length,
    baseOfferedDe: availableStories('de').filter((story) => baseStories.includes(story)).length,
    baseOfferedEn: availableStories('en').filter((story) => baseStories.includes(story)).length,
    baseGermanOnly: baseStories.filter((story) => story.languages?.length === 1 && story.languages[0] === 'de').length,
    germanOffered: availableStories('de').length,
    englishOffered: availableStories('en').length,
    legacyShortBaseStories: legacyShortBaseStoryIds.length,
    storyLanguageLeaks: leaks.length,
  },
  stories: storyStats,
  sentences: sentenceStats,
  duplicateTitles: { de: titleCounts('de'), en: titleCounts('en') },
  duplicatePrompts,
  readingTexts: readingStats,
  legacyShortBaseStoryIds: [...legacyShortBaseStoryIds],
  languageLeaks: leaks,
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(
    `Stories: ${report.totals.storiesInCorpus} total (base ${report.totals.baseStories}: ` +
      `${report.totals.baseOfferedDe} offered in German, ${report.totals.baseOfferedEn} in English, ` +
      `${report.totals.baseGermanOnly} German-only; ${report.totals.germanStoriesFile} German-file entries, ` +
      `${report.totals.englishStoriesFile} English-file entries); ` +
      `legacy short base stories: ${report.totals.legacyShortBaseStories}; ` +
      `language leaks: ${report.totals.storyLanguageLeaks}`,
  );
  for (const language of languages) {
    const stats = storyStats[language]!;
    console.log(`\n[${language.toUpperCase()}] ${stats.total} stories`);
    for (const level of levels) {
      const row = stats.byLevel[level]!;
      console.log(
        `  ${level}: ${row.total} (base ${row.base}, German file ${row.germanFile}, ` +
          `English file ${row.englishFile}); beats ${row.beats.min}-${row.beats.max}; ` +
          `words ${row.words.min}/${row.words.median}/${row.words.max}; questions ${row.questions.min}-${row.questions.max}; ` +
          `reading texts ${readingStats[language]![level]}; ` +
          `sentences curated ${sentenceStats[language]![level]!.curated}, pool ${sentenceStats[language]![level]!.pool}`,
      );
    }
    console.log(
      `  scenes: ${Object.entries(stats.scenes)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')}`,
    );
    console.log(
      `  casts: ${Object.entries(stats.casts)
        .slice(0, 12)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ')} ...`,
    );
  }
  const dupsText = (language: 'de' | 'en') => {
    const list = report.duplicateTitles[language];
    return list.length ? list.map((d) => `${d.title} x${d.count}`).join('; ') : 'none';
  };
  console.log(`\nDuplicate titles: de: ${dupsText('de')}; en: ${dupsText('en')}`);
  console.log(`Duplicate question prompts: de ${duplicatePrompts.de!.length}, en ${duplicatePrompts.en!.length}`);
  if (leaks.length) {
    console.log('\nLanguage leaks:');
    for (const leak of leaks.slice(0, 50))
      console.log(`  ${leak.story} [${leak.language}] ${leak.field}: ${leak.term}`);
    if (leaks.length > 50) console.log(`  ... ${leaks.length - 50} more`);
  }
}
