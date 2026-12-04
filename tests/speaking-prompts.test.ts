import { describe, expect, it } from 'vitest';
import { SPEAKING_PROMPTS, promptsForLang } from '../src/lib/oral/speakingPrompts';

describe('speaking prompts', () => {
  it('has prompts for de and en', () => {
    expect(promptsForLang('de').length).toBeGreaterThan(0);
    expect(promptsForLang('en').length).toBeGreaterThan(0);
  });

  it('each prompt has keywords and text', () => {
    for (const p of SPEAKING_PROMPTS) {
      expect(p.prompt.de).toBeTruthy();
      expect(p.prompt.en).toBeTruthy();
      expect(p.keywords.length).toBeGreaterThan(0);
    }
  });
});
