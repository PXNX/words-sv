/*
 * Shared microphone plumbing for the on-device recognizers (Bark in barkRecognizer.ts, TinyASR in
 * tinyAsrRecognizer.ts): records the microphone, cuts the recording into utterances where the
 * learner speaks and pauses, sends each utterance to the subclass's transcribe() and exposes the
 * browser SpeechRecognition properties and events, so the modes do not know which engine runs.
 *
 * Local recognizers transcribe whole utterances, not live: results arrive when an utterance ends
 * (or when stop() is called), always final, never interim.
 */
import { createAudioContext } from '#lib/audio/audioContext.js';
import { SpeechSegmenter, type SegmenterEvent } from './speechSegmenter.js';
import type { Recognition, RecognitionEvent, RecognitionError, RecognitionResult } from './speechRecognition.js';

export function resultOf(transcript: string): RecognitionResult {
  const result = [{ transcript }] as { transcript: string }[] & { isFinal: boolean };
  result.isFinal = true;
  return result;
}

export type LocalRecognizerOptions = {
  lang?: string;
  /** Passed to getUserMedia({ audio }). TinyASR asks for raw audio; Bark keeps browser processing. */
  audio?: boolean | MediaTrackConstraints;
};

export abstract class LocalRecognizer implements Recognition {
  lang: string;
  continuous = false;
  interimResults = true;
  maxAlternatives = 1;
  onresult: ((event: RecognitionEvent) => void) | null = null;
  onerror: ((event: RecognitionError) => void) | null = null;
  onend: (() => void) | null = null;
  onsoundstart: (() => void) | null = null;
  onsoundend: (() => void) | null = null;

  private readonly audio: boolean | MediaTrackConstraints;
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private sink: GainNode | null = null;
  private segmenter: SpeechSegmenter | null = null;
  private results: RecognitionResult[] = [];
  private work: Promise<void> = Promise.resolve();
  private started = false;
  private cancelled = false;
  // Bumped by every start and abort, so a stop's delayed onend cannot end a later session.
  private session = 0;

  constructor({ lang = 'en-US', audio = true }: LocalRecognizerOptions = {}) {
    this.lang = lang;
    this.audio = audio;
  }

  /** Transcribes one utterance recorded at `sampleRate` (mono). Subclasses implement the engine. */
  protected abstract transcribe(utterance: Float32Array, sampleRate: number): Promise<string>;

  start() {
    if (this.started) return;
    this.started = true;
    this.cancelled = false;
    this.session += 1;
    this.results = [];
    void this.capture();
  }

  private async capture() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.fail('audio-capture');
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: this.audio });
    } catch {
      this.fail('not-allowed');
      return;
    }
    // Stopped or aborted while the permission prompt was open.
    if (!this.started || this.cancelled) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    this.stream = stream;
    let context: AudioContext;
    try {
      context = createAudioContext();
    } catch {
      this.fail('audio-capture');
      return;
    }
    this.context = context;
    if (context.state === 'suspended') await context.resume().catch(() => undefined);
    if (!this.started || this.cancelled) {
      this.release();
      return;
    }
    this.segmenter = new SpeechSegmenter(context.sampleRate);
    this.source = context.createMediaStreamSource(stream);
    this.processor = context.createScriptProcessor(4096, 1, 1);
    this.processor.onaudioprocess = (event) => this.consume(event.inputBuffer.getChannelData(0));
    // The processor only runs while connected, but the mic must not be played back: through a
    // muted gain to the destination.
    this.sink = context.createGain();
    this.sink.gain.value = 0;
    this.source.connect(this.processor);
    this.processor.connect(this.sink);
    this.sink.connect(context.destination);
  }

  private consume(samples: Float32Array) {
    const events: SegmenterEvent[] = this.segmenter?.push(samples.slice()) ?? [];
    for (const event of events) {
      if (event.speechStart) this.onsoundstart?.();
      if (event.speechEnd) this.onsoundend?.();
      if (event.utterance) this.enqueue(event.utterance);
    }
  }

  private enqueue(utterance: Float32Array) {
    const sampleRate = this.context?.sampleRate ?? 48000;
    const session = this.session;
    this.work = this.work.then(async () => {
      if (this.cancelled || session !== this.session) return;
      let text: string;
      try {
        text = await this.transcribe(utterance, sampleRate);
      } catch (error) {
        if (this.cancelled || session !== this.session) return;
        this.fail('recognition-failed', error instanceof Error ? error.message : String(error));
        return;
      }
      if (this.cancelled || session !== this.session || !text) return;
      this.results.push(resultOf(text));
      this.onresult?.({ resultIndex: this.results.length - 1, results: this.results.slice() });
      // Like the browser's recognizer without `continuous`: one utterance ends the session.
      if (!this.continuous) this.stop();
    });
  }

  /** Stops recording, transcribes what was captured, then fires onend. */
  stop() {
    if (!this.started) return;
    this.started = false;
    const tail = this.segmenter?.flush();
    this.segmenter = null;
    if (tail) this.enqueue(tail);
    this.release();
    const session = this.session;
    void this.work.then(() => {
      if (!this.cancelled && session === this.session) this.onend?.();
    });
  }

  /** Stops without transcribing or firing anything (the modes aborted this attempt). */
  abort() {
    this.started = false;
    this.cancelled = true;
    this.session += 1;
    this.segmenter = null;
    this.release();
  }

  private fail(error: string, message?: string) {
    if (this.cancelled) return;
    this.started = false;
    this.cancelled = true;
    this.session += 1;
    this.segmenter = null;
    this.release();
    this.onerror?.({ error, ...(message ? { message } : {}) });
    this.onend?.();
  }

  private release() {
    if (this.processor) this.processor.onaudioprocess = null;
    this.processor?.disconnect();
    this.source?.disconnect();
    this.sink?.disconnect();
    this.processor = null;
    this.source = null;
    this.sink = null;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    void this.context?.close().catch(() => undefined);
    this.context = null;
  }
}
