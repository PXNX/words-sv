import { describe, expect, it } from 'vitest';
import { pronunciationKeyAction } from '../src/lib/vocab/pronunciationKeys';

const idle = { speaking: false, micSupported: true };

describe('pronunciation shortcuts', () => {
  it('plays the sample with L or Space, but not while it plays', () => {
    expect(pronunciationKeyAction('l', idle)).toBe('play');
    expect(pronunciationKeyAction(' ', idle)).toBe('play');
    expect(pronunciationKeyAction('l', { ...idle, speaking: true })).toBeNull();
    expect(pronunciationKeyAction(' ', { ...idle, speaking: true })).toBeNull();
  });

  it('toggles the mic only when it is supported, and moves on', () => {
    expect(pronunciationKeyAction('m', idle)).toBe('mic');
    expect(pronunciationKeyAction('M', { ...idle, micSupported: false })).toBeNull();
    expect(pronunciationKeyAction('n', idle)).toBe('next');
    expect(pronunciationKeyAction('d', idle)).toBe('definition');
  });

  it('ignores other keys', () => {
    expect(pronunciationKeyAction('x', idle)).toBeNull();
    expect(pronunciationKeyAction('Enter', idle)).toBeNull();
  });
});
