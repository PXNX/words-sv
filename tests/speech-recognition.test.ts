import { describe, expect, it } from 'vitest';
import { recognitionEngine } from '../src/lib/voice/speechRecognition';

const both = { browser: true, bark: true };

describe('choosing the speech recognizer', () => {
  it('runs Bark when it is chosen and the language is English', () => {
    expect(recognitionEngine('bark', 'en', both)).toBe('bark');
  });

  it('keeps the browser recognizer for other languages (Bark hears English only)', () => {
    expect(recognitionEngine('bark', 'de', both)).toBe('browser');
    expect(recognitionEngine('bark', 'fa', both)).toBe('browser');
  });

  it('falls back to the browser when Bark cannot run here', () => {
    expect(recognitionEngine('bark', 'en', { browser: true, bark: false })).toBe('browser');
  });

  it('uses the browser when it is chosen', () => {
    expect(recognitionEngine('browser', 'en', both)).toBe('browser');
  });

  it('lets Bark fill in where the browser has no recognizer', () => {
    expect(recognitionEngine('bark', 'en', { browser: false, bark: true })).toBe('bark');
    expect(recognitionEngine('browser', 'en', { browser: false, bark: true })).toBe('bark');
  });

  it('answers null when nothing can hear the learner', () => {
    expect(recognitionEngine('browser', 'en', { browser: false, bark: false })).toBeNull();
    expect(recognitionEngine('bark', 'de', { browser: false, bark: true })).toBeNull();
  });
});
