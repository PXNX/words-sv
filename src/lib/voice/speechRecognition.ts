/*
 * One way to hear the learner, whichever engine does it: the browser's own SpeechRecognition
 * (Chrome, Edge, Safari) or the on-device Bark model (bark.ts). The modes create a recognizer with
 * createRecognizer() and then use it exactly like the browser's: same properties, same events.
 *
 * Which engine runs: the learner's choice (settings.recognitionEngine), but Bark only hears
 * English, so every other language keeps the browser's recognizer. Where the browser has none,
 * Bark fills in for English.
 */
import { settings } from '#lib/state/settings.svelte.js';
import type { Language } from '#lib/data/vocabulary.js';
import { barkSupported } from './bark.js';
import { BarkRecognizer } from './barkRecognizer.js';

export type RecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
// `resultIndex` is the first result that changed, as the browser's events carry it.
export type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  // The browser's recognizer can be asked to run on the device; the local engine always does.
  processLocally?: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  onsoundstart: (() => void) | null;
  onsoundend: (() => void) | null;
};
export type RecognitionCtor = new () => Recognition;

/** The browser's recognizer constructor, where it has one. */
export function browserRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

/**
 * The engine that hears `language`: the chosen one where it can, else the browser's. Pure, for the
 * tests; the app asks recognitionEngineFor().
 */
export function recognitionEngine(
  chosen: 'browser' | 'bark',
  language: Language,
  available: { browser: boolean; bark: boolean },
): 'browser' | 'bark' | null {
  // Bark is an English model: other languages always go to the browser's recognizer. It also
  // fills in when the browser has no recognizer at all, like Piper does for the browser's voices.
  const bark = language === 'en' && available.bark && (chosen === 'bark' || !available.browser);
  if (bark) return 'bark';
  return available.browser ? 'browser' : null;
}

/** The engine that hears `language` on this device now. */
export function recognitionEngineFor(language: Language): 'browser' | 'bark' | null {
  return recognitionEngine(settings.recognitionEngine, language, {
    browser: browserRecognitionCtor() !== null,
    bark: barkSupported(),
  });
}

/** Whether some engine can hear the learner in `language`. */
export function recognitionSupported(language: Language): boolean {
  return recognitionEngineFor(language) !== null;
}

/**
 * Whether the local recognizer records the microphone itself, so a mode must not hold the
 * microphone for its own waveform at the same time.
 */
export function recognitionOwnsMic(language: Language): boolean {
  return recognitionEngineFor(language) === 'bark';
}

/** A recognizer for `language`, read aloud in `lang` (a BCP 47 tag like en-US). */
export function createRecognizer(options: { language: Language; lang: string }): Recognition | null {
  const engine = recognitionEngineFor(options.language);
  if (engine === 'bark') return new BarkRecognizer();
  const Ctor = browserRecognitionCtor();
  return Ctor ? new Ctor() : null;
}
