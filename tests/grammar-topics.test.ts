import { describe, expect, it } from 'vitest';
import { GRAMMAR_TOPICS, shuffleChoices, topicById, topicsForLang, topicLangs } from '../src/lib/grammar/topics';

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
