import { describe, expect, it } from 'vitest';
import { resetTutorials } from '../src/lib/app/tutorials';

describe('tutorials', () => {
  it('forgets every seen tutorial', () => {
    const removed: string[] = [];
    resetTutorials({ removeItem: (key) => { removed.push(key); } });
    expect(removed).toEqual([
      'wordcircle-tutorial-state-v1',
      'wordcircle-wordle-tutorial-v1',
      'wordcircle-hangman-tutorial-v1',
      'wordcircle-taboo-tutorial-v1'
    ]);
  });

  it('survives a storage that refuses', () => {
    expect(() => resetTutorials({ removeItem: () => { throw new Error('blocked'); } })).not.toThrow();
  });
});
