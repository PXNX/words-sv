import { describe, expect, it } from 'vitest';
import { answerRun, EMPTY_RUN, runStars } from '../src/lib/play/run';
import {
  choiceGrid,
  orderHits,
  requeueMissed,
  solvedLine,
  topicPath,
  topicRound,
  topicRunKey,
  topicSign,
  topicStars,
} from '../src/lib/grammar/round';
import { GRAMMAR_TOPICS, topicsForLang } from '../src/lib/grammar/topics';
import { pickRandomSection } from '../src/lib/grammar/learning';

describe('a missed grammar card', () => {
  it('comes back three cards later with its key untouched', () => {
    expect(requeueMissed(['noun:A', 'verb:B', 'adj:C', 'noun:D'], 0, 'noun:A')).toEqual([
      'noun:A',
      'verb:B',
      'adj:C',
      'noun:A',
      'noun:D',
    ]);
    expect(requeueMissed(['noun:A', 'order:Heute kaufe ich Brot.'], 1, 'order:Heute kaufe ich Brot.')).toEqual([
      'noun:A',
      'order:Heute kaufe ich Brot.',
      'order:Heute kaufe ich Brot.',
    ]);
  });

  it('comes back twice at most, so every round ends', () => {
    let queue = ['noun:A', 'noun:B'];
    for (let position = 0; position < queue.length; position += 1)
      queue = requeueMissed(queue, position, queue[position]!);
    expect(queue).toHaveLength(6);
    expect(queue.filter((key) => key === 'noun:A')).toHaveLength(3);
  });

  it('is shown solved: the form in its gap, or the answer behind the whole sentence', () => {
    expect(solvedLine({ before: 'Das ist ', after: 'Hund.', correct: 'der' })).toEqual({
      before: 'Das ist',
      form: 'der',
      after: 'Hund.',
      about: false,
    });
    expect(solvedLine({ before: '', after: 'Stadium', correct: 'stage', question: 'What?' })).toEqual({
      before: 'Stadium',
      form: 'stage',
      after: '',
      about: true,
    });
  });
});

describe('orderHits', () => {
  it('compares with the closest correct order and ignores case and punctuation', () => {
    const answers = ['Sie geht heute ins Kino.', 'Heute geht sie ins Kino.'];
    expect(orderHits(['heute', 'sie', 'geht', 'ins', 'Kino'], answers)).toEqual([true, false, false, true, true]);
    expect(orderHits(['sie', 'geht', 'heute', 'ins', 'Kino'], answers)).toEqual([true, true, true, true, true]);
  });

  it('has nothing right without an answer', () => {
    expect(orderHits(['a', 'b'], [])).toEqual([false, false]);
  });
});

describe('the topic path', () => {
  it('reads the stars back from the points of every possible round', () => {
    for (let questions = 1; questions <= 6; questions += 1)
      for (let answers = 0; answers < 2 ** questions; answers += 1) {
        let run = EMPTY_RUN;
        for (let at = 0; at < questions; at += 1) run = answerRun(run, (answers >> at) & 1);
        expect(topicStars(run.points, questions), `${questions}: ${answers.toString(2)}`).toBe(runStars(run));
      }
  });

  it('starts with the easiest level and marks the first topic without stars', () => {
    const topics = topicsForLang('de');
    const first = topicPath(topics, {});
    expect(first).toHaveLength(topics.length);
    expect(first.map((stop) => stop.topic.level)).toEqual(first.map((stop) => stop.topic.level).sort());
    expect(first.findIndex((stop) => stop.next)).toBe(0);
    const id = first[0]!.topic.id;
    const later = topicPath(topics, { [topicRunKey(id)]: 500 });
    expect(later[0]!.stars).toBe(3);
    expect(later.findIndex((stop) => stop.next)).toBe(1);
  });

  it('has a sign for every topic', () => {
    for (const topic of GRAMMAR_TOPICS) expect(topicSign(topic.id), topic.id).not.toBe('…');
  });

  it('asks every written practice, and examples only when they have a meaning to read', () => {
    for (const topic of GRAMMAR_TOPICS) {
      const round = topicRound(topic);
      expect(round.filter((question) => question.kind === 'practice')).toHaveLength(topic.practice.length);
      expect(round.length, topic.id).toBeLessThanOrEqual(6);
      for (const question of round) {
        expect(question.choices, topic.id).toContain(question.correct);
        expect(new Set(question.choices).size, topic.id).toBe(question.choices.length);
        expect(question.choices).not.toContain(question.prompt);
      }
    }
    expect(topicRound(topicsForLang('de')[0]!)[0]!.kind).toBe('example');
    expect(topicRound(topicsForLang('en')[0]!).every((question) => question.kind === 'practice')).toBe(true);
    const french = topicRound(topicsForLang('fr')[0]!, 'de');
    expect(french[0]!.kind).toBe('example');
    expect(french.some((question) => question.kind === 'practice')).toBe(true);
    expect(french[0]!.prompt).toMatch(/Ich bin Student/);
  });
});

describe('the answers of a gap card', () => {
  it('stand side by side while their longest word fits a phone', () => {
    expect(choiceGrid(['der', 'die', 'das'])).toEqual({ columns: 3, size: 'large' });
    expect(choiceGrid(['gemacht', 'gemachen', 'machte'])).toEqual({ columns: 3, size: 'small' });
    expect(choiceGrid(['absolute', 'absoluten'])).toEqual({ columns: 2, size: 'large' });
    expect(choiceGrid(['ein kleiner Hund', 'einen kleinen Hund'])).toEqual({ columns: 2, size: 'large' });
  });

  it('stand below each other when a word would break, and four stand two by two', () => {
    expect(choiceGrid(['fantastischer', 'fantastischen', 'fantastisches'])).toEqual({ columns: 1, size: 'large' });
    expect(choiceGrid(['am', 'im', 'auf', 'an']).columns).toBe(2);
    expect(choiceGrid([])).toEqual({ columns: 1, size: 'large' });
  });
});

describe('a fresh grammar section', () => {
  it('avoids the previous round when enough other keys are available', () => {
    const keys = Array.from({ length: 12 }, (_, index) => `order:${index}`);
    const previous = keys.slice(0, 6);
    const next = pickRandomSection(keys, () => 0.42, 6, previous);
    expect(next).toHaveLength(6);
    expect(next.every((key) => !previous.includes(key))).toBe(true);
    expect(new Set(next).size).toBe(6);
  });

  it('fills up from the previous round when the pool is too small', () => {
    const keys = ['a', 'b', 'c', 'd'];
    const next = pickRandomSection(keys, () => 0.1, 3, ['a', 'b']);
    expect(next).toHaveLength(3);
    expect(new Set(next).size).toBe(3);
    expect(next).toContain('c');
    expect(next).toContain('d');
    expect(next.filter((key) => ['a', 'b'].includes(key))).toHaveLength(1);
  });

  it('does not change the pick without a previous section', () => {
    const keys = ['a', 'b', 'c', 'd'];
    expect(pickRandomSection(keys, () => 0, 2)).toEqual(pickRandomSection(keys, () => 0, 2, []));
  });
});
