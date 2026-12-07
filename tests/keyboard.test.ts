import { describe, expect, it } from 'vitest';
import { isSubmitKey, isTypingTarget, quizKeyAction } from '../src/lib/learn/keyboard';

describe('quiz keyboard shortcuts', () => {
  it('picks an option by number while the answer is open', () => {
    expect(quizKeyAction('1', { choices: 4, answer: null })).toEqual({ type: 'choose', index: 0 });
    expect(quizKeyAction('4', { choices: 4, answer: null })).toEqual({ type: 'choose', index: 3 });
    expect(quizKeyAction('5', { choices: 4, answer: null })).toBeNull();
    expect(quizKeyAction('0', { choices: 4, answer: null })).toBeNull();
    expect(quizKeyAction('2', { choices: 4, answer: 'wrong' })).toBeNull();
  });

  it('uses Enter to rate, continue or do nothing', () => {
    expect(quizKeyAction('Enter', { choices: 4, answer: 'correct' })).toEqual({ type: 'rate', grade: 'good' });
    expect(quizKeyAction('Enter', { choices: 0, answer: 'wrong' })).toEqual({ type: 'continue' });
    expect(quizKeyAction('Enter', { choices: 4, answer: null })).toBeNull();
    expect(quizKeyAction('a', { choices: 4, answer: null })).toBeNull();
  });

  it('knows where typing keeps its normal meaning', () => {
    expect(isTypingTarget({ tagName: 'INPUT', isContentEditable: false } as unknown as EventTarget)).toBe(true);
    expect(isTypingTarget({ tagName: 'DIV', isContentEditable: false } as unknown as EventTarget)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe('submit shortcut', () => {
  it('is Ctrl or Cmd with Enter, nothing else', () => {
    expect(isSubmitKey({ key: 'Enter', ctrlKey: true })).toBe(true);
    expect(isSubmitKey({ key: 'Enter', metaKey: true })).toBe(true);
    expect(isSubmitKey({ key: 'Enter' })).toBe(false);
    expect(isSubmitKey({ key: 'Enter', shiftKey: true } as never)).toBe(false);
    expect(isSubmitKey({ key: 'a', ctrlKey: true })).toBe(false);
  });
});
