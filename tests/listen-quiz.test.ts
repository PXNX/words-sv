import { describe, expect, it } from 'vitest';
import { listenQuestions } from '../src/lib/story/listenQuiz';
import type { Story, StoryBeat, Text } from '../src/lib/story/stories';

const text = (de: string) => ({ de }) as Text;
const story = (beats: StoryBeat[]): Story => ({
  id: 'test',
  level: 'a1',
  scene: 'cafe',
  cast: ['mia'],
  title: text('Test'),
  beats,
});

describe('questions after listening', () => {
  it('takes the questions with the right answer first and fills in the name', () => {
    const questions = listenQuestions(
      story([
        { kind: 'narration', text: text('Mia trinkt Tee.') },
        { kind: 'question', prompt: text('Was trinkt Mia, {name}?'), options: [text('Tee'), text('Kaffee')] },
        { kind: 'reply', to: 'mia', options: [text('Hallo!'), text('Nein.')] },
      ]),
      'de',
      'Ada',
    );
    expect(questions).toEqual([{ prompt: 'Was trinkt Mia, Ada?', options: ['Tee', 'Kaffee'] }]);
  });

  it('leaves out what a saved audio cannot know, and what is no choice', () => {
    const questions = listenQuestions(
      story([
        { kind: 'question', prompt: text('Welche Farbe?'), options: [text('{colour}'), text('Rot')] },
        { kind: 'question', prompt: text('Wer?'), options: [text('Mia'), text('Mia')] },
      ]),
      'de',
      'Ada',
    );
    expect(questions).toEqual([]);
  });

  it('asks a handful at most', () => {
    const many = Array.from({ length: 9 }, (_, at) => ({
      kind: 'question' as const,
      prompt: text(`Frage ${at}`),
      options: [text('Ja'), text('Nein')],
    }));
    expect(listenQuestions(story(many), 'de', 'Ada')).toHaveLength(5);
  });
});
