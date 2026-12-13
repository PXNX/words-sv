import { afterEach, describe, expect, it, vi } from 'vitest';
import { WordMarks } from '../src/lib/story/wordMarks.svelte';
import { wordsOf } from '../src/lib/story/speech';

// The class schedules with window timers; in node that is a thin wrapper over the (faked) globals.
function stubWindow() {
  vi.stubGlobal('window', {
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('word marks', () => {
  it('marks the word being spoken at a known time', () => {
    const marks = new WordMarks();
    const words = wordsOf('Hallo Welt.');
    marks.mark(2, 10, 'Hallo Welt.', words[1]!.start);
    expect(marks.current).toEqual({ beat: 2, start: 10 + words[1]!.start, end: 10 + words[1]!.end });
    // Before the first word the first one is shown.
    marks.mark(0, 0, 'Hallo Welt.', -5);
    expect(marks.current).toEqual({ beat: 0, start: words[0]!.start, end: words[0]!.end });
  });

  it('paces the highlight through the sentence with timers', () => {
    vi.useFakeTimers();
    stubWindow();
    const marks = new WordMarks();
    marks.pace(1, 0, 'Eins zwei drei.', 300);
    expect(marks.current).toBeNull();
    vi.advanceTimersByTime(0);
    expect(marks.current?.start).toBe(0);
    vi.advanceTimersByTime(300);
    expect(marks.current?.end).toBe(wordsOf('Eins zwei drei.').at(-1)!.end);
  });

  it('follows the audio clock when it is known and falls back otherwise', () => {
    const marks = new WordMarks();
    // No requestAnimationFrame in node: the first tick runs directly, and at the end of the clip
    // it does not ask for another one.
    marks.follow(0, 0, 'Hallo Welt.', 0.001, () => 1);
    expect(marks.current).toEqual({
      beat: 0,
      start: wordsOf('Hallo Welt.').at(-1)!.start,
      end: wordsOf('Hallo Welt.').at(-1)!.end,
    });

    vi.useFakeTimers();
    stubWindow();
    marks.clear();
    marks.follow(0, 0, 'Hallo Welt.', 0, () => 0);
    expect(marks.current).toBeNull();
    vi.advanceTimersByTime(0);
    expect(marks.current?.start).toBe(0);
  });

  it('clears the highlight and its timers', () => {
    vi.useFakeTimers();
    stubWindow();
    const marks = new WordMarks();
    marks.pace(0, 0, 'Eins zwei.', 200);
    marks.clear();
    vi.advanceTimersByTime(500);
    expect(marks.current).toBeNull();
  });
});
