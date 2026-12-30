/*
 * Language-leak checks for the story corpus: English-only stories must not contain German
 * everyday/kinship words (and German-only stories must not contain their English equivalents),
 * because `english()` / `german()` repeat one string in every language slot and a missed
 * translation is otherwise invisible to the type system and structural tests.
 */
import type { Story, StoryBeat } from './stories';

// Case-insensitive: a lowercase Oma or English please in the wrong language is still a leak.
const ENGLISH_LEAK_TERMS =
  /\b(Oma|Opa|Muh|Miau|Wuff|Herr|Frau|Danke|Bitte|Hallo|Tschüss|Moin|Guten|Morgen|Straße|Küche|Wohnung|Bahnhof|Flughafen|Krankenhaus|Geschwister|Großmutter|Großvater|Enkel|Mädchen|Frühstück|Mittagessen|Abendessen|Regenschirm|Zettel|Brötchen|Schlüssel|Fahrrad|Flugzeug)\b/giu;
const GERMAN_LEAK_TERMS =
  /\b(Grandma|Grandpa|Grandmother|Grandfather|Moo|Meow|Woof|Mrs|Mr|Thanks|Thank|Please|Hello|Goodbye|Morning|Evening|School|House|Street|Kitchen|Station|Airport|Breakfast|Dinner|Friend|Family|Children|Water|Bread|Coffee|Milk|Apple|Dog|Cat|Country|Garden|Holiday|Weather)\b/giu;

export type LanguageLeak = {
  story: string;
  language: 'en' | 'de';
  field: string;
  term: string;
  text: string;
};

type TextedBeat = Extract<StoryBeat, { text: unknown }> | Extract<StoryBeat, { prompt: unknown }>;

function stringsOf(story: Story, language: 'en' | 'de'): Array<{ field: string; text: string }> {
  const result: Array<{ field: string; text: string }> = [];
  const add = (field: string, text: string | undefined) => {
    if (text) result.push({ field, text });
  };
  add('title', story.title[language]);
  story.beats.forEach((beat: StoryBeat, index: number) => {
    const texted = beat as TextedBeat;
    if (beat.kind === 'narration' || beat.kind === 'line') {
      add(`beat[${index}].text`, (texted as Extract<StoryBeat, { kind: 'narration' | 'line' }>).text[language]);
    } else if (beat.kind === 'question') {
      add(`beat[${index}].prompt`, beat.prompt[language]);
      beat.options.forEach((option, optionIndex) => add(`beat[${index}].option[${optionIndex}]`, option[language]));
    } else {
      beat.options.forEach((option, optionIndex) => add(`beat[${index}].option[${optionIndex}]`, option[language]));
    }
  });
  return result;
}

/** Finds German words in English texts and English words in German texts, with their story/field. */
export function findLanguageLeaks(stories: readonly Story[]): LanguageLeak[] {
  const leaks: LanguageLeak[] = [];
  for (const story of stories) {
    const offeredEn = !story.languages || story.languages.includes('en');
    const offeredDe = !story.languages || story.languages.includes('de');
    if (offeredEn) {
      for (const { field, text } of stringsOf(story, 'en')) {
        for (const match of text.matchAll(ENGLISH_LEAK_TERMS)) {
          leaks.push({ story: story.id, language: 'en', field, term: match[0], text });
        }
      }
    }
    if (offeredDe) {
      for (const { field, text } of stringsOf(story, 'de')) {
        for (const match of text.matchAll(GERMAN_LEAK_TERMS)) {
          leaks.push({ story: story.id, language: 'de', field, term: match[0], text });
        }
      }
    }
  }
  return leaks;
}
