import { describe, expect, it } from 'vitest';
import { backgrounds, partnerFor, pickPartner, talkableCast } from '../src/lib/conversation/partners.js';
import { storiesFor } from '../src/lib/story/stories.js';

describe('conversation partners', () => {
  it('picks a cast member with a background from a story of the level, never the previous one', () => {
    const partner = pickPartner(storiesFor('en', 'a1', true), 'en', 'Mika', null, () => 0);
    expect(partner).not.toBeNull();
    expect(backgrounds[partner!.id]).toBeTruthy();
    expect(partner!.memory.length).toBeGreaterThan(0);
    expect(partner!.memory.join(' ')).not.toMatch(/[{}]/);
    const next = pickPartner(storiesFor('en', 'a1', true), 'en', 'Mika', partner!.id, () => 0);
    expect(next?.id).not.toBe(partner!.id);
  });

  it('keeps the German-only cast out of other languages', () => {
    for (let index = 0; index < 20; index += 1) {
      const partner = pickPartner(storiesFor('en', 'b1', true), 'en', '', null, () => index / 20);
      expect(['ludwig', 'ali', 'robert', 'fritz', 'tobias', 'selma', 'simon', 'banker', 'wirt']).not.toContain(
        partner?.id,
      );
    }
  });
});

describe('choosing a partner', () => {
  it('lists the talkable cast once each', () => {
    const cast = talkableCast(storiesFor('en', 'a1', true), 'en');
    expect(cast.length).toBeGreaterThan(0);
    expect(new Set(cast).size).toBe(cast.length);
  });

  it('builds the chosen partner from one of their stories', () => {
    const stories = storiesFor('de', 'a1', true);
    const id = talkableCast(stories, 'de')[0]!;
    const partner = partnerFor(id, stories, 'de', 'Mika', () => 0);
    expect(partner?.id).toBe(id);
    expect(partner?.memory.length).toBeGreaterThan(0);
    expect(partnerFor(id, [], 'de', 'Mika')).toBeNull();
  });
});
