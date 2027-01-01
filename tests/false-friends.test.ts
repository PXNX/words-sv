import { describe, expect, it } from 'vitest';
import { buildFalseFriendPrompt, falseFriendSets, falseFriendsFor } from '../src/lib/grammar/falseFriends';

describe('false friends', () => {
  it('picks the set of the interface language', () => {
    expect(falseFriendsFor('de', 'ru')?.source).toBe('ru');
    expect(falseFriendsFor('en', 'pt-BR')?.source).toBe('pt');
    expect(falseFriendsFor('en', 'de')?.source).toBe('de');
  });

  it('falls back to English for every language without a set, German for English', () => {
    expect(falseFriendsFor('de', 'fa')?.source).toBe('en');
    expect(falseFriendsFor('de', 'de')?.source).toBe('en');
    expect(falseFriendsFor('en', 'en')?.source).toBe('de');
    expect(falseFriendsFor('fr', 'ja')?.source).toBe('en');
  });

  it('has a non-empty set for every learning language', () => {
    const languages = ['de', 'en', 'fr', 'it', 'es', 'pt', 'uk', 'ru', 'el', 'ar', 'fa', 'ja', 'zh'] as const;
    for (const language of languages) {
      const set = falseFriendsFor(language, 'en');
      expect(set.pairs.length, language).toBeGreaterThan(0);
    }
  });

  it('keeps every false-friend set deep enough for varied rounds', () => {
    for (const [language, sets] of Object.entries(falseFriendSets)) {
      for (const [source, pairs] of Object.entries(sets)) {
        expect(pairs!.length, `${language}/${source}`).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it('has no duplicate words and never the trap as the answer', () => {
    for (const sets of Object.values(falseFriendSets)) {
      for (const pairs of Object.values(sets)) {
        const words = pairs!.map((pair) => pair.word);
        expect(new Set(words).size).toBe(words.length);
        for (const pair of pairs!) expect(pair.correctMeaning).not.toBe(pair.trapMeaning);
      }
    }
  });

  it('offers the real meaning, the trap and one more', () => {
    const { pairs } = falseFriendsFor('de', 'ru')!;
    const prompt = buildFalseFriendPrompt(
      pairs[0]!,
      pairs,
      () => 0,
      (values) => values,
      'Q?',
    );
    expect(prompt.choices).toEqual(expect.arrayContaining([pairs[0]!.correctMeaning, pairs[0]!.trapMeaning]));
    expect(prompt.choices).toHaveLength(3);
    expect(prompt.question).toBe('Q?');
  });
});
