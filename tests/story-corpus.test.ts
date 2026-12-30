import { describe, expect, it } from 'vitest';
import { englishStories } from '../src/lib/story/englishStories.js';
import { germanStories } from '../src/lib/story/germanStories.js';
import { legacyShortBaseStoryIds, stories, type Story } from '../src/lib/story/stories.js';

const languages = ['de', 'en'] as const;
const baseStories = stories.filter((story) => !germanStories.includes(story) && !englishStories.includes(story));
const legacyShort = new Set<string>(legacyShortBaseStoryIds);
const offeredIn = (language: 'de' | 'en'): Story[] =>
  stories.filter((story) => (!story.languages || story.languages.includes(language)) && Boolean(story.title[language]));

describe('story corpus', () => {
  it('keeps the 29 legacy short base stories as the only stories under 10 beats', () => {
    expect(legacyShortBaseStoryIds.length).toBe(29);
    const baseIds = new Set(baseStories.map((story) => story.id));
    for (const id of legacyShortBaseStoryIds) {
      expect(baseIds.has(id), `legacy allowlist id ${id} is not a base story`).toBe(true);
    }
    for (const language of languages) {
      const short = offeredIn(language)
        .filter((story) => story.beats.length < 10)
        .map((story) => story.id)
        .sort();
      expect(short, `${language} stories under 10 beats`).toEqual([...legacyShortBaseStoryIds].sort());
    }
  });

  it('keeps every title unique across all stories offered in German and in English', () => {
    for (const language of languages) {
      const titles = new Map<string, string>();
      for (const story of offeredIn(language)) {
        const title = story.title[language]?.trim() ?? '';
        expect(title, `${story.id} has no ${language} title`).not.toBe('');
        expect(
          titles.get(title),
          `${story.id} repeats the ${language} title of ${titles.get(title)}: ${title}`,
        ).toBeUndefined();
        titles.set(title, story.id);
      }
    }
  });

  it('honours cast, reply, option and prompt invariants in every story', () => {
    const problems: string[] = [];
    for (const language of languages) {
      for (const story of offeredIn(language)) {
        let lastSpeaker: string | null = null;
        story.beats.forEach((beat, index) => {
          const where = `${story.id}:${language}#${index}`;
          if (beat.kind === 'line') {
            lastSpeaker = beat.speaker;
            if (!story.cast.includes(beat.speaker)) problems.push(`${where}: speaker ${beat.speaker} not in cast`);
            if (!beat.text[language]?.trim()) problems.push(`${where}: empty line`);
          } else if (beat.kind === 'narration') {
            if (!beat.text[language]?.trim()) problems.push(`${where}: empty narration`);
          } else if (beat.kind === 'question') {
            const prompt = beat.prompt[language]?.trim() ?? '';
            if (!prompt) problems.push(`${where}: empty prompt`);
            if (!prompt.endsWith('?')) problems.push(`${where}: question without a question mark: ${prompt}`);
          } else if (beat.kind === 'reply') {
            if (beat.to !== lastSpeaker) problems.push(`${where}: reply to ${beat.to}, last spoke ${lastSpeaker}`);
            if (!story.cast.includes(beat.to)) problems.push(`${where}: reply to ${beat.to} not in cast`);
          }
          if (beat.kind === 'question' || beat.kind === 'reply') {
            const options = beat.options.map((option) => option[language]?.trim() ?? '');
            const [correct, ...wrong] = options;
            if (!correct) problems.push(`${where}: empty correct option`);
            if (options.length < 3) problems.push(`${where}: fewer than three options (${options.length})`);
            if (options.some((option) => !option)) problems.push(`${where}: empty option`);
            if (wrong.includes(correct ?? '')) problems.push(`${where}: correct option repeated among wrong ones`);
            if (new Set(options).size !== options.length) problems.push(`${where}: repeated option`);
          }
        });
      }
    }
    expect(problems).toEqual([]);
  });

  it('rejects word-list filler outside the documented legacy base stories', () => {
    const checks: Array<{ language: 'de' | 'en'; pattern: RegExp }> = [
      {
        language: 'de',
        pattern:
          /\b(?:habe|haben|sehe|sehen|über) (?:einen|eine|ein) \p{Lu}\p{L}* und (?:einen|eine|ein) \p{Lu}\p{L}*\.$/u,
      },
      {
        language: 'en',
        pattern: /\b(?:have|has|see|sees) (?:a|an) \p{Lu}\p{L}* and (?:a|an) \p{Lu}\p{L}*\.$/u,
      },
    ];
    const fillers: string[] = [];
    for (const { language, pattern } of checks) {
      for (const story of offeredIn(language)) {
        if (legacyShort.has(story.id)) continue;
        story.beats.forEach((beat, index) => {
          if (beat.kind !== 'line' && beat.kind !== 'narration') return;
          for (const sentence of beat.text[language].split(/(?<=[.!?])\s+/u))
            if (pattern.test(sentence)) fillers.push(`${story.id}:${language}#${index}: ${sentence}`);
        });
      }
    }
    expect(fillers).toEqual([]);
  });

  it('keeps the learner name out of stories that play Kumar, so the stand-in cannot talk to itself', () => {
    const collisions: string[] = [];
    for (const story of stories) {
      for (const language of languages) {
        for (const beat of story.beats) {
          const texts: string[] = [];
          if (beat.kind === 'line' || beat.kind === 'narration') texts.push(beat.text[language] ?? '');
          else if (beat.kind === 'question') {
            texts.push(beat.prompt[language] ?? '');
            texts.push(...beat.options.map((option) => option[language] ?? ''));
          } else texts.push(...beat.options.map((option) => option[language] ?? ''));
          for (const text of texts) {
            if (text.includes('{name}') && /Kumar|Кумар/u.test(text))
              collisions.push(`${story.id}:${language}: ${text}`);
            if (beat.kind === 'line' && beat.speaker === 'kumar' && text.includes('{name}'))
              collisions.push(`${story.id}:${language}: Kumar speaks to {name}`);
          }
        }
      }
    }
    expect(collisions).toEqual([]);
  });

  it('contains no app-scaffold narration about the learner', () => {
    const hits: string[] = [];
    for (const language of languages) {
      for (const story of offeredIn(language)) {
        story.beats.forEach((beat, index) => {
          const texts: string[] = [];
          if (beat.kind === 'line' || beat.kind === 'narration') texts.push(beat.text[language]);
          else if (beat.kind === 'question')
            texts.push(beat.prompt[language], ...beat.options.map((option) => option[language]));
          else texts.push(...beat.options.map((option) => option[language]));
          for (const text of texts)
            if (/\blearner\b/iu.test(text)) hits.push(`${story.id}:${language}#${index}: ${text}`);
        });
      }
    }
    expect(hits).toEqual([]);
  });
});
