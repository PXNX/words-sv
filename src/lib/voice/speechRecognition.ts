/*
 * One way to hear the learner, whichever engine does it: the browser's own SpeechRecognition
 * (Chrome, Edge, Safari), the on-device Bark model (English only), or TinyASR (all languages).
 * The modes create a recognizer with createRecognizer() and then use it exactly like the browser's:
 * same properties, same events.
 *
 * Which engine runs: the learner's choice (settings.recognitionEngine). Bark only hears English;
 * choosing it for another language prefers the on-device TinyASR before the browser. Where the
 * browser has no recognizer, a local model fills in: TinyASR (all app languages) unless the learner
 * explicitly chose Bark for English, because TinyASR is much smaller than Bark's 685 MB model.
 */
import { m } from '#lib/paraglide/messages.js';
import { settings } from '#lib/state/settings.svelte.js';
import type { Language } from '#lib/data/vocabulary.js';
import { barkSupported } from './bark.js';
import { BarkRecognizer } from './barkRecognizer.js';
import { tinyAsrSupported } from './tinyAsr.js';
import { TinyAsrRecognizer } from './tinyAsrRecognizer.js';

export type RecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
// `resultIndex` is the first result that changed, as the browser's events carry it.
export type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
export type RecognitionError = { error: string; message?: string };

/**
 * A user-visible message for a recognition failure, or null when the event only carries a
 * conventional error code the mode already handles. Known local errors are translated; other
 * messages (download integrity, worker crash) are passed through unchanged.
 */
export function recognitionErrorMessage(event: RecognitionError): string | null {
  const message = event.message?.trim();
  if (!message) return null;
  const locale = settings.interfaceLocale;
  if (message === 'download-declined') return m.recognition_download_declined({}, { locale });
  if (message === 'timeout') return m.recognition_error_timeout({}, { locale });
  return message;
}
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
  onerror: ((event: RecognitionError) => void) | null;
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
  chosen: 'browser' | 'bark' | 'tinyasr',
  language: Language,
  available: { browser: boolean; bark: boolean; tinyasr: boolean },
): 'browser' | 'bark' | 'tinyasr' | null {
  if (chosen === 'tinyasr' && available.tinyasr) return 'tinyasr';
  // Bark is an English model: choosing it runs for English, and for other languages the on-device
  // TinyASR is preferred over a browser recognizer that may send audio to a provider.
  if (chosen === 'bark') {
    if (language === 'en' && available.bark) return 'bark';
    if (language !== 'en' && available.tinyasr) return 'tinyasr';
  }
  if (available.browser) return 'browser';
  // No browser recognizer: TinyASR can hear every app language and downloads only 30-39 MB per
  // language group, so it fills in before Bark's ~685 MB English model.
  if (available.tinyasr) return 'tinyasr';
  if (language === 'en' && available.bark) return 'bark';
  return null;
}

/** The engine that hears `language` on this device now. */
export function recognitionEngineFor(language: Language): 'browser' | 'bark' | 'tinyasr' | null {
  return recognitionEngine(settings.recognitionEngine, language, {
    browser: browserRecognitionCtor() !== null,
    bark: barkSupported(),
    tinyasr: tinyAsrSupported(),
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
  const engine = recognitionEngineFor(language);
  return engine === 'bark' || engine === 'tinyasr';
}

/** A recognizer for `language`, read aloud in `lang` (a BCP 47 tag like en-US). */
export function createRecognizer(options: { language: Language; lang: string }): Recognition | null {
  const engine = recognitionEngineFor(options.language);
  if (engine === 'tinyasr') return new TinyAsrRecognizer(options);
  if (engine === 'bark') return new BarkRecognizer();
  const Ctor = browserRecognitionCtor();
  return Ctor ? new Ctor() : null;
}
