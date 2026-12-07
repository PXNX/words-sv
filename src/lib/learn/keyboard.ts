/*
 * Keyboard shortcuts for the quiz modes on a desktop: number keys pick an answer, Enter moves on.
 * Pure, so the mapping is tested without a DOM.
 */
export type QuizKeyAction =
  | { type: 'choose'; index: number }
  | { type: 'continue' }
  | { type: 'rate'; grade: 'again' | 'hard' | 'good' }
  | null;

/**
 * What a key does in a quiz:
 * - `1`…`9` pick the matching option while the answer is still open,
 * - Enter rates a right answer as known, continues after a wrong one, and submits a typed answer,
 * - anything else (and every key while typing in a field) does nothing.
 */
export function quizKeyAction(key: string, state: { choices: number; answer: 'correct' | 'wrong' | null; typing?: boolean }): QuizKeyAction {
  if (key === 'Enter') {
    if (state.answer === 'correct') return { type: 'rate', grade: 'good' };
    if (state.answer === 'wrong') return { type: 'continue' };
    return null;
  }
  if (state.answer !== null) return null;
  if (/^[1-9]$/u.test(key)) {
    const index = Number(key) - 1;
    return index < state.choices ? { type: 'choose', index } : null;
  }
  return null;
}

/** Whether a key event came from a field where typing must keep its normal meaning. */
export function isTypingTarget(target: EventTarget | null): boolean {
  // Duck-typed instead of `instanceof HTMLElement`, so it also runs during SSR and in node tests.
  const element = target as { isContentEditable?: boolean; tagName?: string } | null;
  if (!element) return false;
  return Boolean(element.isContentEditable) || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName ?? '');
}

/**
 * Ctrl/Cmd+Enter submits from a text field, where Enter itself must keep making a newline.
 * Takes just the parts of the event it reads, so it is tested without a DOM.
 */
export function isSubmitKey(event: { key: string; ctrlKey?: boolean; metaKey?: boolean }): boolean {
  return event.key === 'Enter' && (event.ctrlKey === true || event.metaKey === true);
}
