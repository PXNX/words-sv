import { describe, expect, it } from 'vitest';
import { ensureStoryPacks, loadReadingCatalog, storiesFor } from '../src/lib/story/storyPacks.svelte';

describe('the story packs', () => {
  it('loads a level and answers with its stories', async () => {
    await ensureStoryPacks('de', 'a1', false);
    const stories = storiesFor('de', 'a1', false);
    expect(stories.length).toBeGreaterThan(0);
    expect(stories.every((story) => story.level === 'a1')).toBe(true);
  });

  it('adds the lower levels when asked', async () => {
    await ensureStoryPacks('de', 'a2', true);
    const stories = storiesFor('de', 'a2', true);
    expect(new Set(stories.map((story) => story.level)).size).toBeGreaterThan(1);
  });

  it('catalogs written texts and stories as prose, with the learner name filled in', async () => {
    const items = await loadReadingCatalog('de', 'a1', false, 'Alex');
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((item) => item.kind === 'story')).toBe(true);
    expect(items.map((item) => item.title).join(' ')).not.toMatch(/\{name\}/u);
  });
});
