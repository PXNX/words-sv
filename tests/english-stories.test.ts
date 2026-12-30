import { describe, expect, it } from 'vitest';
import { englishStories, english } from '../src/lib/story/englishStories.js';
import { selectStories } from '../src/lib/story/levelSelect.js';
import { stories } from '../src/lib/story/stories.js';

describe('english stories', () => {
  it('offers a varied set at every level', () => {
    for (const level of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const) {
      expect(selectStories(stories, 'en', level, false).length, level).toBeGreaterThanOrEqual(10);
    }
    expect(englishStories.length).toBeGreaterThanOrEqual(30);
  });

  it('gives every story a unique title and a real title', () => {
    const titles = new Map<string, string>();
    for (const story of stories.filter((story) => !story.languages || story.languages.includes('en'))) {
      const title = story.title.en;
      expect(titles.get(title), `${story.id} repeats ${titles.get(title)}`).toBeUndefined();
      titles.set(title, story.id);
      expect(title).not.toMatch(/^Extra /u);
    }
    for (const story of englishStories) {
      expect(story.title.en).toBe(english(story.title.en).en);
      expect(story.languages).toEqual(['en']);
    }
  });

  it('keeps the correct answer apart from the wrong options and uses at least three options', () => {
    const problems = englishStories.flatMap((story) =>
      story.beats.flatMap((beat, index) => {
        if (beat.kind !== 'question' && beat.kind !== 'reply') return [];
        const [correct, ...wrong] = beat.options.map((option) => option.en.trim());
        const found: string[] = [];
        if (!correct) found.push(`${story.id} #${index}: empty correct option`);
        if (wrong.length < 2) found.push(`${story.id} #${index}: fewer than three options`);
        if (wrong.includes(correct ?? '')) found.push(`${story.id} #${index}: correct answer repeated`);
        if (new Set(beat.options.map((option) => option.en.trim())).size !== beat.options.length)
          found.push(`${story.id} #${index}: repeated option`);
        return found;
      }),
    );
    expect(problems).toEqual([]);
  });

  it('addresses every reply to the character who spoke just before it', () => {
    const misaddressed = englishStories.flatMap((story) => {
      let lastSpeaker: string | null = null;
      return story.beats.flatMap((beat, index) => {
        if (beat.kind === 'line') lastSpeaker = beat.speaker;
        return beat.kind === 'reply' && beat.to !== lastSpeaker
          ? [`${story.id} #${index}: to ${beat.to}, last spoke ${lastSpeaker}`]
          : [];
      });
    });
    expect(misaddressed).toEqual([]);
  });

  it('only lets the story’s cast speak and be replied to', () => {
    const strangers = englishStories.flatMap((story) =>
      story.beats.flatMap((beat, index) => {
        const who = beat.kind === 'line' ? beat.speaker : beat.kind === 'reply' ? beat.to : null;
        return who && !story.cast.includes(who) ? [`${story.id} #${index}: ${who}`] : [];
      }),
    );
    expect(strangers).toEqual([]);
  });

  it('tells a story of real length instead of listing words', () => {
    const short = englishStories.filter((story) => story.beats.length < 10).map((story) => story.id);
    expect(short).toEqual([]);
    const openings = new Map<string, string>();
    for (const story of englishStories) {
      const opening = story.beats
        .map((beat) => (beat.kind === 'line' || beat.kind === 'narration' ? beat.text.en : ''))
        .join(' ')
        .slice(0, 160);
      expect(openings.get(opening), `${story.id} starts like ${openings.get(opening)}`).toBeUndefined();
      openings.set(opening, story.id);
    }
  });

  it('names every story after its level and keeps every id unique in the whole corpus', () => {
    const ids = new Set<string>();
    for (const story of stories) {
      expect(ids.has(story.id), `duplicate story id ${story.id}`).toBe(false);
      ids.add(story.id);
    }
    for (const story of englishStories) {
      const prefix = /^([abc][12])-/u.exec(story.id)?.[1];
      expect(prefix, story.id).toBe(story.level);
    }
  });
});
