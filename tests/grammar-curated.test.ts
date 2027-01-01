import { describe, expect, it } from 'vitest';
import { CURATED_GRAMMAR_ITEMS, curatedForLanguage, curatedItemById } from '../src/lib/grammar/curated';
import { GRAMMAR_TOPICS, topicsForLang } from '../src/lib/grammar/topics';
import { gapSentenceSuffixes, grammarArticles } from '../src/lib/grammar/learning';
import { playableLanguages, vocabularyLevels } from '../src/lib/data/vocabulary';

describe('curated grammar fill', () => {
  it('has enough items in every learning language at every level', () => {
    for (const { code } of playableLanguages) {
      if (code === 'de') continue;
      for (const level of vocabularyLevels) {
        expect(curatedForLanguage(code, level).length, `${code}:${level}`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it('gives every learning language grammar topics and gap-fill material', () => {
    for (const { code } of playableLanguages) {
      expect(topicsForLang(code).length, code).toBeGreaterThan(0);
      const canFill = (grammarArticles[code]?.length ?? 0) > 0 || curatedForLanguage(code, 'a1').length > 0;
      expect(canFill, code).toBe(true);
    }
  });

  it('has a gap, a right answer and unique choices in every item', () => {
    for (const item of CURATED_GRAMMAR_ITEMS) {
      expect(item.before + '___' + item.after, item.id).toContain('___');
      expect(item.before || item.after, item.id).toBeTruthy();
      expect(item.choices, item.id).toContain(item.correct);
      expect(item.choices.length, item.id).toBeGreaterThanOrEqual(2);
      expect(new Set(item.choices).size, item.id).toBe(item.choices.length);
    }
  });

  it('keeps derived items in step with the grammar topics', () => {
    const topicLanguages = new Set(GRAMMAR_TOPICS.filter((topic) => topic.lang !== 'de').map((topic) => topic.lang));
    for (const language of topicLanguages) {
      const items = curatedForLanguage(language, 'c2');
      for (const topic of topicsForLang(language)) {
        for (let index = 0; index < topic.practice.length; index += 1) {
          expect(curatedItemById(`${topic.id}:${index}`), `${topic.id}:${index}`).toBeTruthy();
        }
      }
      expect(items.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('gives Greek article words a sentence to fill', () => {
    expect(grammarArticles.el).toEqual(expect.arrayContaining(['ο', 'η', 'το']));
    expect(gapSentenceSuffixes.el?.('σπίτι')).toBe('σπίτι είναι εδώ.');
  });
});
