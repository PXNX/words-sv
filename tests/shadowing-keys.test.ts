import { describe, expect, it } from 'vitest';
import { shadowingKeyAction } from '../src/lib/oral/shadowingKeys';

describe('shadowing shortcuts', () => {
  it('hears the sentence with L or Space, in any case', () => {
    expect(shadowingKeyAction('l', { supported: true })).toBe('listen');
    expect(shadowingKeyAction('L', { supported: true })).toBe('listen');
    expect(shadowingKeyAction(' ', { supported: false })).toBe('listen');
  });

  it('toggles the mic only where speech is supported, and moves on', () => {
    expect(shadowingKeyAction('m', { supported: true })).toBe('mic');
    expect(shadowingKeyAction('M', { supported: false })).toBeNull();
    expect(shadowingKeyAction('n', { supported: true })).toBe('next');
  });

  it('ignores other keys', () => {
    expect(shadowingKeyAction('Enter', { supported: true })).toBeNull();
    expect(shadowingKeyAction('x', { supported: true })).toBeNull();
  });
});
