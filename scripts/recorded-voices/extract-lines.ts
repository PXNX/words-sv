#!/usr/bin/env bun
/*
 * Collects the lines of a pre-recorded voice bank (see docs/voice-engines.md, "Pre-recorded
 * engines"). Writes one JSON file:
 *
 *   { speakers: { <id>: { gender, pitch } }, lines: [{ speaker, text }] }
 *
 * Stories are read in their pinned playthrough (storyKit.pinnedPlaythrough) - the same fixed
 * variant the app plays when recordings are on, so the audio always matches the text - and the
 * settings' voice test sample is included. `--words` collects the vocabulary instead of stories:
 * every word of the language, as the word bank speaks it. Lines with a {placeholder} are
 * skipped: their spoken text changes at runtime, so a fixed recording could never match.
 *
 *   bun scripts/recorded-voices/extract-lines.ts /tmp/stories-de.json --language de
 *   bun scripts/recorded-voices/extract-lines.ts /tmp/words-en.json --language en --words
 */
import { writeFileSync } from 'node:fs';
import { stories } from '../../src/lib/story/stories.ts';
import { germanStories } from '../../src/lib/story/germanStories.ts';
import { pinnedPlaythrough } from '../../src/lib/story/storyKit.ts';
import { priority, profiles } from '../../src/lib/story/voices.ts';
import { spokenWord, vocabularyLevels, warmLanguage, wordPools, type Language } from '../../src/lib/data/vocabulary.ts';

const args = process.argv.slice(2);
const option = (name: string) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
const output = args.find((arg, at) => !arg.startsWith('--') && !args[at - 1]?.startsWith('--')) ?? '/tmp/lines.json';
const language = (option('--language') ?? 'de') as Language;
const wordsOnly = args.includes('--words');

// The settings' voice test sample for German and English (VoicesPage.svelte), so the test
// button plays the pre-recorded voice too.
const voiceTest: Partial<Record<Language, string>> = {
  de: 'Guten Morgen! Heute gehen wir zusammen auf den Markt und kaufen frisches Brot.',
  en: 'Good morning! Today we are going to the market together to buy fresh bread.',
};

const seen = new Map<string, { speaker: string; text: string }>();
function add(speaker: string, text: string | undefined) {
  if (!text?.trim() || text.includes('{')) return;
  seen.set(`${speaker}|${text}`, { speaker, text });
}

if (wordsOnly) {
  await warmLanguage(language);
  for (const level of vocabularyLevels) {
    for (const word of wordPools[language][level]) add('narrator', spokenWord(language, word));
  }
} else {
  for (const story of [...stories, ...germanStories]) {
    if (story.languages && !story.languages.includes(language)) continue;
    for (const beat of pinnedPlaythrough(story).beats) {
      if (!('text' in beat)) continue;
      add(beat.kind === 'line' ? beat.speaker : 'narrator', beat.text[language]);
    }
  }
  add('narrator', voiceTest[language]);
}

const used = new Set([...seen.values()].map((line) => line.speaker));
const speakers = Object.fromEntries(
  priority
    .filter((speaker) => used.has(speaker))
    .map((speaker) => [speaker, { gender: profiles[speaker].gender, pitch: profiles[speaker].pitch }]),
);

writeFileSync(output, JSON.stringify({ speakers, lines: [...seen.values()] }));
console.log(`wrote ${output}: ${seen.size} lines, ${Object.keys(speakers).length} speakers`);
