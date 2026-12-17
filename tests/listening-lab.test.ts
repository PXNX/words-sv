import { describe, expect, it } from 'vitest';
import { ACCENT_PROFILES, NOISE_ENVS, accentsForLang, envById, pickVoice } from '../src/lib/listening/listeningLab';

describe('listening lab', () => {
  it('has noise environments including requested ones', () => {
    const ids = NOISE_ENVS.map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(['clean', 'airport', 'train', 'construction']));
  });

  it('has requested accent profiles', () => {
    const ids = ACCENT_PROFILES.map((a) => a.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'en-scotland',
        'en-india',
        'en-au',
        'en-manchester',
        'de-bavaria',
        'de-swiss',
        'de-berlin',
      ]),
    );
  });

  it('filters accents by language', () => {
    expect(accentsForLang('en').every((a) => a.lang === 'en')).toBe(true);
    expect(accentsForLang('de').every((a) => a.lang === 'de')).toBe(true);
  });

  it('envById falls back to clean', () => {
    expect(envById('airport').id).toBe('airport');
    expect(envById('nope' as never).id).toBe('clean');
  });

  it('pickVoice prefers matching hint', () => {
    const voices = [
      { lang: 'en-US', name: 'US' },
      { lang: 'en-IN', name: 'Indian' },
    ] as SpeechSynthesisVoice[];
    const profile = ACCENT_PROFILES.find((a) => a.id === 'en-india')!;
    expect(pickVoice(voices, profile)?.lang).toBe('en-IN');
  });

  it('every accent has a tip and voice hints', () => {
    for (const a of ACCENT_PROFILES) {
      expect(a.voiceHints.length).toBeGreaterThan(0);
      expect(a.tip.de.length).toBeGreaterThan(5);
      expect(a.tip.en.length).toBeGreaterThan(5);
    }
  });

  it('noise envs have labels and levels', () => {
    for (const e of NOISE_ENVS) {
      expect(e.label.de).toBeTruthy();
      expect(e.level).toBeGreaterThanOrEqual(0);
      expect(e.level).toBeLessThanOrEqual(1);
    }
  });
});
