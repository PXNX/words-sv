import { describe, expect, it } from 'vitest';
import { holdPopups, isPlaying } from '../src/lib/play/playing.svelte';

describe('holding pop-ups back', () => {
  it('lasts until everything that is being played has ended', () => {
    expect(isPlaying()).toBe(false);
    const round = holdPopups();
    const match = holdPopups();
    round();
    expect(isPlaying()).toBe(true);
    match();
    expect(isPlaying()).toBe(false);
  });

  it('is released once, however often it is asked to', () => {
    const round = holdPopups();
    const next = holdPopups();
    round();
    round();
    expect(isPlaying()).toBe(true);
    next();
    expect(isPlaying()).toBe(false);
  });
});
