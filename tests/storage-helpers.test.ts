import { describe, expect, it } from 'vitest';
import { atTime, memoryStorage, withStorage } from './support/storage';
import { lastSeenVersion, markVersionSeen } from '../src/lib/app/changelogSeen';
import { hasVisitedMode, markModeVisited, visitedModes } from '../src/lib/today/modeVisits';

describe('the test storage helpers', () => {
  it('behaves like Storage', () => {
    const storage = memoryStorage({ a: '1' });
    storage.setItem('b', '2');
    expect(storage.length).toBe(2);
    expect(storage.key(0)).toBe('a');
    expect(storage.getItem('b')).toBe('2');
    storage.removeItem('a');
    expect(storage.getItem('a')).toBeNull();
  });

  it('installs and restores the global, even after a throw', async () => {
    await expect(
      withStorage({ x: 'y' }, () => {
        expect(localStorage.getItem('x')).toBe('y');
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
    expect(typeof localStorage).toBe('undefined');
  });

  it('fixes the clock', async () => {
    await atTime('2026-12-07T10:00:00Z', () => {
      expect(new Date().toISOString()).toBe('2026-12-07T10:00:00.000Z');
    });
    expect(Date.now()).not.toBe(Date.parse('2026-12-07T10:00:00Z'));
  });
});

describe('changelog seen state', () => {
  it('remembers the newest day and rejects anything that is not one', async () => {
    await withStorage({}, () => {
      expect(lastSeenVersion()).toBeNull();
      markVersionSeen('2026-12-07');
      expect(lastSeenVersion()).toBe('2026-12-07');
    });
    await withStorage({ 'wordcircle-changelog-seen-v1': '2.28.0' }, () => {
      expect(lastSeenVersion()).toBeNull();
    });
  });
});

describe('visited modes', () => {
  it('marks a mode once and reads them back', async () => {
    await withStorage({}, () => {
      expect(visitedModes().size).toBe(0);
      markModeVisited('wordle');
      markModeVisited('wordle');
      markModeVisited('pairs');
      expect(hasVisitedMode('wordle')).toBe(true);
      expect(hasVisitedMode('circle')).toBe(false);
      expect([...visitedModes()].sort()).toEqual(['pairs', 'wordle']);
    });
  });

  it('survives broken storage content', async () => {
    await withStorage({ 'wordcircle-mode-visits-v1': 'not json' }, () => {
      expect(visitedModes().size).toBe(0);
      markModeVisited('hangman');
      expect(hasVisitedMode('hangman')).toBe(true);
    });
  });
});
