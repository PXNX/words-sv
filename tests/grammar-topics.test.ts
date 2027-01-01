import { describe, expect, it } from 'vitest';
import { GRAMMAR_TOPICS, shuffleChoices, topicById, topicsForLang, topicLangs } from '../src/lib/grammar/topics';
import { playableLanguages } from '../src/lib/data/vocabulary';

describe('grammar topics', () => {
  it('has topics for every learning language', () => {
    for (const { code } of playableLanguages) {
      expect(topicsForLang(code).length, code).toBeGreaterThan(0);
      expect(topicLangs(), code).toContain(code);
    }
    expect(topicLangs()).toEqual(expect.arrayContaining(['de', 'en']));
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
      for (const example of t.examples) {
        expect(example.de, t.id).toBeTruthy();
        expect(example.en, t.id).toBeTruthy();
        if (t.lang !== 'de' && t.lang !== 'en') expect(example.target, t.id).toBeTruthy();
      }
      for (const p of t.practice) {
        expect(p.choices).toContain(p.correct);
        expect(p.prompt.de).toBeTruthy();
        expect(p.explanation.en).toBeTruthy();
        if (t.lang !== 'de' && t.lang !== 'en') expect(p.target, t.id).toContain('___');
      }
    }
  });
});

describe('practice choice order', () => {
  it('keeps every choice exactly once', () => {
    const shuffled = shuffleChoices(['Der', 'Die', 'Das'], () => 0.5);
    expect([...shuffled].sort()).toEqual(['Das', 'Der', 'Die']);
    expect(shuffleChoices([], () => 0.5)).toEqual([]);
  });

  it('can put the right answer anywhere', () => {
    const firsts = new Set(
      Array.from({ length: 20 }, (_, index) => shuffleChoices(['Der', 'Die', 'Das'], () => (index % 10) / 10)[0]),
    );
    expect(firsts.size).toBeGreaterThan(1);
  });
});

describe('topic content', () => {
  it('has a right answer among unique choices in every practice', () => {
    for (const topic of GRAMMAR_TOPICS) {
      expect(topic.practice.length, topic.id).toBeGreaterThan(0);
      for (const practice of topic.practice) {
        expect(practice.choices, topic.id).toContain(practice.correct);
        expect(new Set(practice.choices).size, topic.id).toBe(practice.choices.length);
      }
    }
  });
});
