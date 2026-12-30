import { describe, expect, it } from 'vitest';
import { curatedExercises } from '../src/lib/grammar/sentenceBuilder';
import { findLanguageLeaks } from '../src/lib/story/languageLeak';
import { englishStories } from '../src/lib/story/englishStories';
import { stories, type Story } from '../src/lib/story/stories';

describe('story language leaks', () => {
  it('finds no German words in English texts or English words in German texts', () => {
    expect(findLanguageLeaks(stories)).toEqual([]);
  });

  it('catches a leaked kinship word in an English-only story', () => {
    const leaked: Story = {
      id: 'test-leak',
      level: 'a1',
      scene: 'home',
      cast: ['mia'],
      languages: ['en'],
      title: { de: 'Test', en: 'Test' } as Story['title'],
      beats: [{ kind: 'narration', text: { de: 'Test', en: 'Mia visits Oma next door.' } as Story['title'] }],
    };
    expect(findLanguageLeaks([leaked])).toMatchObject([
      { story: 'test-leak', language: 'en', field: 'beat[0].text', term: 'Oma' },
    ]);
  });

  it('catches lowercase leaks in both directions', () => {
    const story: Story = {
      id: 'test-lower-leak',
      level: 'a1',
      scene: 'home',
      cast: ['mia'],
      languages: ['en'],
      title: { de: 'Test', en: 'Test' } as Story['title'],
      beats: [{ kind: 'narration', text: { de: 'Test', en: 'Mia visits oma next door.' } as Story['title'] }],
    };
    expect(findLanguageLeaks([story])).toMatchObject([{ story: 'test-lower-leak', term: 'oma' }]);
    const german: Story = {
      ...story,
      id: 'test-lower-de-leak',
      languages: ['de'],
      beats: [{ kind: 'narration', text: { de: 'Mia sagt please.', en: 'Test' } as Story['title'] }],
    };
    expect(findLanguageLeaks([german])).toMatchObject([{ story: 'test-lower-de-leak', term: 'please' }]);
  });

  it('does not scan irrelevant language slots of language-limited stories', () => {
    const story: Story = {
      id: 'test-de-only',
      level: 'a1',
      scene: 'home',
      cast: ['mia'],
      languages: ['de'],
      title: { de: 'Omas Kuchen', en: 'Grandma cake' } as Story['title'],
      beats: [{ kind: 'narration', text: { de: 'Mia besucht Oma.', en: 'Mia visits Grandma.' } as Story['title'] }],
    };
    expect(findLanguageLeaks([story])).toEqual([]);
  });

  it('keeps every English-only story in English', () => {
    for (const story of englishStories) {
      expect(story.languages).toEqual(['en']);
      expect(story.title.en).toBeTruthy();
      for (const leak of findLanguageLeaks([story])) expect(leak.story).not.toBe(story.id);
    }
  });
});

describe('curated sentence agreement', () => {
  it('uses singular agreement with the nearer subject in the not-only construction', () => {
    const english = curatedExercises('en', 'c1').find((exercise) => exercise.id.includes('Not only citizens'));
    expect(english?.id).toBe('Not only citizens but also the administration demands more transparency.');
    const german = curatedExercises('de', 'c1').find((exercise) => exercise.id.includes('Nicht nur die Bürger'));
    expect(german?.id).toBe('Nicht nur die Bürger, sondern auch die Verwaltung fordert mehr Transparenz.');
  });
});
