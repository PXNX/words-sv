#!/usr/bin/env bun
/*
 * Collects every German line the story mode can speak, for a pre-recorded voice bank
 * (see docs/voice-engines.md, "Pre-recorded engines"). Writes one JSON file:
 *
 *   { speakers: { <id>: { gender, pitch } }, lines: [{ speaker, text }] }
 *
 * `speakers` follows the priority order in story/voices.ts (the narrator first), so the
 * renderer hands out the best-matching voice first. Lines with a {placeholder} are skipped:
 * their spoken text changes at runtime, so a fixed recording could never match.
 *
 *   bun scripts/recorded-voices/extract-lines.ts /tmp/lines.json
 */
import { writeFileSync } from 'node:fs';
import { germanStories } from '../../src/lib/story/germanStories.ts';
import { priority, profiles } from '../../src/lib/story/voices.ts';

// The settings' voice test sample for German (VoicesPage.svelte), so the test button plays the
// pre-recorded voice too.
const voiceTest = 'Guten Morgen! Heute gehen wir zusammen auf den Markt und kaufen frisches Brot.';

const seen = new Map<string, { speaker: string; text: string }>();
function add(speaker: string, text: string) {
  if (!text.trim() || text.includes('{')) return;
  seen.set(`${speaker}|${text}`, { speaker, text });
}

for (const story of germanStories) {
  for (const beat of story.beats) {
    if (!('text' in beat)) continue;
    add(beat.kind === 'line' ? beat.speaker : 'narrator', beat.text.de);
  }
}
add('narrator', voiceTest);

const used = new Set([...seen.values()].map((line) => line.speaker));
const speakers = Object.fromEntries(
  priority
    .filter((speaker) => used.has(speaker))
    .map((speaker) => [speaker, { gender: profiles[speaker].gender, pitch: profiles[speaker].pitch }]),
);

const output = process.argv[2] ?? '/tmp/lines.json';
writeFileSync(output, JSON.stringify({ speakers, lines: [...seen.values()] }));
console.log(`wrote ${output}: ${seen.size} lines, ${Object.keys(speakers).length} speakers`);
