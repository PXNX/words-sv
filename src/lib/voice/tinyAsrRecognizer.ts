/*
 * The TinyASR-backed recognizer (speechRecognition.ts): records the microphone, cuts the recording
 * into utterances where the learner speaks and pauses, and transcribes each with the on-device
 * TinyASR model (tinyAsr.ts). It answers the same properties and events as the browser's
 * SpeechRecognition, so the modes do not know which one they hold.
 *
 * TinyASR was trained on raw microphone audio, so the capture asks the browser not to apply echo
 * cancellation, noise suppression or automatic gain control (like the upstream web demo). Unlike
 * Bark it covers every app language.
 */
import type { Language } from '#lib/data/vocabulary.js';
import { LocalRecognizer } from './localRecognizer.js';
import { transcribeTinyAsr } from './tinyAsr.js';

const RAW_AUDIO: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
};

export class TinyAsrRecognizer extends LocalRecognizer {
  private readonly language: Language;

  constructor(options: { language: Language; lang: string }) {
    super({ lang: options.lang, audio: RAW_AUDIO });
    this.language = options.language;
  }

  protected transcribe(utterance: Float32Array, sampleRate: number): Promise<string> {
    return transcribeTinyAsr(utterance, sampleRate, this.language);
  }
}
