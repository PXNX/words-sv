import { describe, expect, it } from 'vitest';
import { GRAMMAR_TOPICS, topicById, topicsForLang, topicLangs } from '../src/lib/grammar/topics';

describe('grammar topics', () => {
  it('has topics for de and en', () => {
    expect(topicLangs()).toEqual(expect.arrayContaining(['de', 'en']));
    expect(topicsForLang('de').length).toBeGreaterThan(0);
    expect(topicsForLang('en').length).toBeGreaterThan(0);
  });

  it('finds topic by id', () => {
    const t = topicById('de-articles');
    expect(t?.lang).toBe('de');
    expect(t?.practice.length).toBeGreaterThan(0);
  });

  it('every topic has required content', () => {
    for (const t of GRAMMAR_TOPICS) {
      expect(t.id).toBeTruthy();
      expect(t.title.de).toBeTruthy();
      expect(t.title.en).toBeTruthy();
      expect(t.rule.de.length).toBeGreaterThan(10);
      expect(t.examples.length).toBeGreaterThan(0);
      expect(t.practice.length).toBeGreaterThan(0);
      for (const p of t.practice) {
        expect(p.choices).toContain(p.correct);
        expect(p.prompt.de).toBeTruthy();
        expect(p.explanation.en).toBeTruthy();
      }
    }
  });
});
