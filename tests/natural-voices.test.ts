import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import {
  activeEngine,
  naturalMegabytes,
  naturalNarratorVoice,
  naturalSupported,
  piperMegabytes,
} from '../src/lib/story/naturalVoices.svelte';
import { settings } from '../src/lib/state/settings.svelte';

afterEach(() => vi.unstubAllGlobals());

describe('which engine speaks', () => {
  it('uses the chosen engine where it can speak the language', async () => {
    await withStorage({}, () => {
      settings.setVoiceQuality('standard');
      expect(activeEngine('de')).toBe('standard');
      settings.setVoiceQuality('kokoro');
      // Kokoro is English only, so German falls back to Piper.
      expect(activeEngine('de')).toBe('natural');
      expect(activeEngine('en')).toBe('kokoro');
    });
  });

  it('knows whether voices can run here at all', () => {
    expect(naturalSupported()).toBe(false);
    vi.stubGlobal('window', { Worker: class {}, caches: {}, AudioContext: class {} });
    expect(naturalSupported()).toBe(true);
  });
});

describe('voice sizes', () => {
  it('reports the chosen engine footprint, or the Piper pack', async () => {
    await withStorage({}, () => {
      settings.setVoiceQuality('kokoro');
      expect(naturalMegabytes('en')).toBeGreaterThan(0);
      expect(naturalMegabytes('de')).toBe(piperMegabytes('de'));
    });
  });

  it('reports the same Piper download whichever engine is chosen', async () => {
    await withStorage({}, () => {
      settings.setVoiceQuality('standard');
      const withStandard = piperMegabytes('de');
      settings.setVoiceQuality('supertonic3');
      expect(piperMegabytes('de')).toBe(withStandard);
      expect(withStandard).toBeGreaterThan(0);
    });
  });

  it('names the narrator voice of a language', async () => {
    await withStorage({}, () => {
      expect(typeof naturalNarratorVoice('de')).toBe('string');
      expect(naturalNarratorVoice('de').length).toBeGreaterThan(0);
    });
  });

  it('downloads nothing for the recorded Kartoffel voice', async () => {
    await withStorage({}, () => {
      settings.setVoiceQuality('kartoffel');
      expect(naturalMegabytes('de')).toBe(0);
      expect(naturalNarratorVoice('de')).toBe('Kartoffel-TinyVoca');
      // Another language falls back to Piper, which does download.
      expect(naturalMegabytes('en')).toBe(piperMegabytes('en'));
    });
  });
});
