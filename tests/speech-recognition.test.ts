import { describe, expect, it } from 'vitest';
import { recognitionEngine } from '../src/lib/voice/speechRecognition';

const both = { browser: true, bark: true, tinyasr: true };
const none = { browser: false, bark: false, tinyasr: false };

describe('choosing the speech recognizer', () => {
  it('runs Bark when it is chosen and the language is English', () => {
    expect(recognitionEngine('bark', 'en', both)).toBe('bark');
  });

  it('prefers on-device TinyASR for other languages when Bark is chosen', () => {
    expect(recognitionEngine('bark', 'de', both)).toBe('tinyasr');
    expect(recognitionEngine('bark', 'fa', both)).toBe('tinyasr');
    expect(recognitionEngine('bark', 'de', { ...both, tinyasr: false })).toBe('browser');
    expect(recognitionEngine('bark', 'fa', { ...both, tinyasr: false })).toBe('browser');
  });

  it('falls back to the browser when Bark cannot run here', () => {
    expect(recognitionEngine('bark', 'en', { browser: true, bark: false, tinyasr: false })).toBe('browser');
  });

  it('uses the browser when it is chosen', () => {
    expect(recognitionEngine('browser', 'en', both)).toBe('browser');
  });

  it('lets Bark fill in for English when TinyASR cannot run and the browser has no recognizer', () => {
    expect(recognitionEngine('bark', 'en', { browser: false, bark: true, tinyasr: false })).toBe('bark');
    expect(recognitionEngine('browser', 'en', { browser: false, bark: true, tinyasr: false })).toBe('bark');
  });

  it('answers null when nothing can hear the learner', () => {
    expect(recognitionEngine('browser', 'en', none)).toBeNull();
    expect(recognitionEngine('bark', 'de', { browser: false, bark: true, tinyasr: false })).toBeNull();
  });

  it('runs TinyASR when it is chosen and available', () => {
    expect(recognitionEngine('tinyasr', 'en', both)).toBe('tinyasr');
    expect(recognitionEngine('tinyasr', 'de', both)).toBe('tinyasr');
    expect(recognitionEngine('tinyasr', 'ja', both)).toBe('tinyasr');
  });

  it('falls back from TinyASR to the browser when TinyASR is unavailable', () => {
    expect(recognitionEngine('tinyasr', 'de', { browser: true, bark: false, tinyasr: false })).toBe('browser');
  });

  it('lets TinyASR fill in for any language when the browser has no recognizer', () => {
    expect(recognitionEngine('browser', 'de', { browser: false, bark: false, tinyasr: true })).toBe('tinyasr');
    expect(recognitionEngine('tinyasr', 'fa', { browser: false, bark: false, tinyasr: true })).toBe('tinyasr');
  });

  it('prefers TinyASR over Bark as the browserless fallback unless Bark was explicitly chosen', () => {
    expect(recognitionEngine('browser', 'en', { browser: false, bark: true, tinyasr: true })).toBe('tinyasr');
    expect(recognitionEngine('bark', 'en', { browser: false, bark: true, tinyasr: true })).toBe('bark');
  });
});
