import { afterEach, describe, expect, it } from 'vitest';
import { withStorage } from './support/storage';
import {
  cosmeticState,
  checkInviteRewards,
  checkLanguageRewards,
  dismissUnlock,
  isLocked,
  rewardIds,
  unlockCosmetic,
} from '../src/lib/profile/cosmetics.svelte';
import { INVITE_REWARD_TARGET, LANGUAGE_REWARD_TARGET } from '../src/lib/profile/cosmetics';

const reset = () => {
  cosmeticState.unlocked = [];
  cosmeticState.justUnlocked = null;
  cosmeticState.waiting = [];
};
afterEach(reset);

describe('cosmetic unlocks', () => {
  it('unlocks once, remembers it, and shows what was unlocked', async () => {
    await withStorage({}, () => {
      expect(unlockCosmetic('reading')).toBe(true);
      expect(unlockCosmetic('reading')).toBe(false);
      expect(cosmeticState.justUnlocked).toBe('reading');
      expect(cosmeticState.unlocked).toContain('reading');
      dismissUnlock();
      expect(cosmeticState.justUnlocked).toBeNull();
    });
  });

  it('shows what was unlocked at the same time one after the other', async () => {
    await withStorage({}, () => {
      const [first, second, third, fourth] = rewardIds;
      for (const id of [first!, second!, third!, fourth!]) unlockCosmetic(id);
      expect(cosmeticState.justUnlocked).toBe(first!);
      dismissUnlock();
      expect(cosmeticState.justUnlocked).toBe(second!);
      dismissUnlock();
      expect(cosmeticState.justUnlocked).toBe(third!);
      dismissUnlock();
      // Two may wait; the rest is unlocked all the same.
      expect(cosmeticState.justUnlocked).toBeNull();
      expect(cosmeticState.unlocked).toContain(fourth!);
    });
  });

  it('unlocks the language item at its target', () => {
    checkLanguageRewards({ de: LANGUAGE_REWARD_TARGET - 1 });
    expect(cosmeticState.unlocked).toEqual([]);
    checkLanguageRewards({ de: LANGUAGE_REWARD_TARGET });
    expect(cosmeticState.unlocked.length).toBeGreaterThan(0);
  });

  it('unlocks the invite item once enough friends joined', () => {
    checkInviteRewards(INVITE_REWARD_TARGET - 1);
    expect(cosmeticState.unlocked).toEqual([]);
    checkInviteRewards(INVITE_REWARD_TARGET);
    expect(cosmeticState.unlocked).toContain('invite_ten');
  });

  it('knows which items are still locked', () => {
    expect(isLocked('top', '#2aabee', [])).toBe(true);
    expect(isLocked('top', '#2aabee', ['invite_ten'])).toBe(false);
  });
});
