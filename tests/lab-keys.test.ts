import { describe, expect, it } from 'vitest';
import { labKeyAction } from '../src/lib/listening/labKeys';

const idle = { playing: false, hasText: false, revealed: false };

describe('listening lab shortcuts', () => {
  it('plays with Space or P while nothing plays', () => {
    expect(labKeyAction(' ', idle)).toBe('play');
    expect(labKeyAction('P', idle)).toBe('play');
    expect(labKeyAction(' ', { ...idle, playing: true })).toBeNull();
    expect(labKeyAction('p', { ...idle, playing: true })).toBeNull();
  });

  it('plays slowly, moves on and reveals', () => {
    expect(labKeyAction('s', idle)).toBe('slow');
    expect(labKeyAction('S', { ...idle, playing: true })).toBeNull();
    expect(labKeyAction('n', idle)).toBe('next');
    expect(labKeyAction('r', idle)).toBe('reveal');
    expect(labKeyAction('r', { ...idle, revealed: true })).toBeNull();
  });

  it('checks only something typed, and ignores other keys', () => {
    expect(labKeyAction('Enter', { ...idle, hasText: true })).toBe('check');
    expect(labKeyAction('Enter', idle)).toBeNull();
    expect(labKeyAction('x', { ...idle, hasText: true })).toBeNull();
  });
});
