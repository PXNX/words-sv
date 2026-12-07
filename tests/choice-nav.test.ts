import { describe, expect, it } from 'vitest';
import { radioStep } from '../src/lib/learn/choiceNav';

describe('arrow keys in a choice row', () => {
  it('steps and wraps horizontally, the other way in rtl', () => {
    expect(radioStep(0, 'ArrowRight', 3)).toBe(1);
    expect(radioStep(2, 'ArrowRight', 3)).toBe(0);
    expect(radioStep(0, 'ArrowLeft', 3)).toBe(2);
    expect(radioStep(0, 'ArrowRight', 3, true)).toBe(2);
    expect(radioStep(0, 'ArrowLeft', 3, true)).toBe(1);
  });

  it('steps with up and down, and ignores other keys', () => {
    expect(radioStep(1, 'ArrowDown', 3)).toBe(2);
    expect(radioStep(0, 'ArrowUp', 3)).toBe(2);
    expect(radioStep(1, 'Enter', 3)).toBeNull();
    expect(radioStep(1, 'ArrowRight', 0)).toBeNull();
  });
});
