/*
 * The Bark-backed recognizer (speechRecognition.ts): records the microphone, cuts the recording
 * into utterances where the learner speaks and pauses, and transcribes each with the on-device
 * Bark model (bark.ts). It answers the same properties and events as the browser's
 * SpeechRecognition, so the modes do not know which one they hold.
 *
 * Bark is an English model and keeps the browser's default microphone processing. The shared
 * microphone and endpointing plumbing lives in localRecognizer.ts and speechSegmenter.ts.
 */
import { transcribeBark } from './bark.js';
import { LocalRecognizer } from './localRecognizer.js';

export { SpeechSegmenter } from './speechSegmenter.js';

export class BarkRecognizer extends LocalRecognizer {
  protected transcribe(utterance: Float32Array, sampleRate: number): Promise<string> {
    return transcribeBark(utterance, sampleRate);
  }
}
