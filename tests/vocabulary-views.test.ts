import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadLevel, wordDefinitions, wordMetadata, wordPools } from '../src/lib/data/vocabulary.js';

const load = (name: string): Record<string, any> =>
  JSON.parse(readFileSync(new URL(`../src/lib/data/${name}`, import.meta.url), 'utf8'));

// The three views are cached between reads (their data only changes when a level loads), so the
// one thing that must never break: a level loaded after a first read still shows up in them.
// The dictionary and the word of the day read them right after loadLevel.
test('pools, definitions and metadata pick up a level loaded after the first read', async () => {
  const a1 = load('en.a1.json') as Record<string, Record<string, any>>;
  assert.deepEqual(wordPools.en.a1, []);
  assert.deepEqual(wordDefinitions.en, {});
  assert.deepEqual(wordMetadata.en, {});

  await loadLevel('en', 'a1');

  assert.deepEqual(
    wordPools.en.a1,
    Object.keys(a1).map((word) => word.toLocaleUpperCase()),
  );
  for (const [word, entry] of Object.entries(a1)) {
    const key = word.toLocaleUpperCase();
    if (typeof entry.definition === 'string') assert.equal(wordDefinitions.en[key], entry.definition);
    assert.equal(wordMetadata.en[key]?.spelling, word);
  }
  // Reads between loads come from the cache: same data, same object.
  assert.equal(wordPools.en.a1, wordPools.en.a1);
  assert.equal(wordDefinitions.en, wordDefinitions.en);
});
