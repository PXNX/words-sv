import { describe, expect, it } from 'vitest';
import { speakingKeyAction } from '../src/lib/oral/speakingKeys';

describe('speaking prompt shortcuts', () => {
  it('maps L, M and N, in any case', () => {
    expect(speakingKeyAction('l', { supported: true })).toBe('listen');
    expect(speakingKeyAction('M', { supported: true })).toBe('mic');
    expect(speakingKeyAction('n', { supported: true })).toBe('next');
  });

  it('never opens the mic where speech cannot be recognised', () => {
    expect(speakingKeyAction('m', { supported: false })).toBeNull();
    expect(speakingKeyAction('l', { supported: false })).toBe('listen');
  });

  it('ignores other keys', () => {
    expect(speakingKeyAction('x', { supported: true })).toBeNull();
    expect(speakingKeyAction('Enter', { supported: true })).toBeNull();
  });
});
