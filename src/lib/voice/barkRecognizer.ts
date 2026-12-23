/*
 * The Bark-backed recognizer (speechRecognition.ts): records the microphone, cuts the recording
 * into utterances where the learner speaks and pauses, and transcribes each with the on-device
 * Bark model (bark.ts). It answers the same properties and events as the browser's
 * SpeechRecognition, so the modes do not know which one they hold.
 *
 * Bark transcribes whole utterances, not live: results arrive when an utterance ends (or when
 * stop() is called), always final, never interim.
 */
import { transcribeBark } from './bark.js';
import type { Recognition, RecognitionEvent, RecognitionResult } from './speechRecognition.js';

/** One 20 ms analysis frame, and how long a pause ends an utterance. */
const FRAME_SECONDS = 0.02;
const END_SILENCE_SECONDS = 0.7;
const START_VOICED_FRAMES = 3;
const PREROLL_SECONDS = 0.3;
const MIN_UTTERANCE_SECONDS = 0.25;
const MAX_UTTERANCE_SECONDS = 20;

export type SegmenterEvent = { speechStart?: boolean; speechEnd?: boolean; utterance?: Float32Array };

/**
 * Cuts a stream of microphone samples into utterances with light energy endpointing: speech
 * starts a few frames above the noise floor, ends after a pause. Kept separate from the audio
 * plumbing so it is testable with plain arrays.
 */
export class SpeechSegmenter {
  private readonly frameSize: number;
  private readonly prerollFrames: number;
  private readonly endSilenceFrames: number;
  private readonly maxFrames: number;
  private pending: Float32Array = new Float32Array(0);
  private preroll: Float32Array[] = [];
  private frames: Float32Array[] = [];
  private noise = 0.004;
  private speaking = false;
  private voicedRun = 0;
  private voicedFrames = 0;
  private silentRun = 0;

  constructor(sampleRate: number) {
    this.frameSize = Math.round(sampleRate * FRAME_SECONDS);
    this.prerollFrames = Math.ceil(PREROLL_SECONDS / FRAME_SECONDS);
    this.endSilenceFrames = Math.ceil(END_SILENCE_SECONDS / FRAME_SECONDS);
    this.maxFrames = Math.ceil(MAX_UTTERANCE_SECONDS / FRAME_SECONDS);
  }

  push(chunk: Float32Array): SegmenterEvent[] {
    const events: SegmenterEvent[] = [];
    const joined = new Float32Array(this.pending.length + chunk.length);
    joined.set(this.pending);
    joined.set(chunk, this.pending.length);
    let offset = 0;
    while (offset + this.frameSize <= joined.length) {
      this.frame(joined.subarray(offset, offset + this.frameSize), events);
      offset += this.frameSize;
    }
    this.pending = joined.slice(offset);
    return events;
  }

  /** The utterance still open, if the learner was speaking when recording stopped. */
  flush(): Float32Array | null {
    if (!this.speaking) return null;
    const utterance = this.join();
    const longEnough = this.longEnough();
    this.reset();
    return longEnough ? utterance : null;
  }

  // Enough actual sound, not just pre-roll and trailing silence.
  private longEnough(): boolean {
    return this.voicedFrames * FRAME_SECONDS >= MIN_UTTERANCE_SECONDS;
  }

  private frame(samples: Float32Array, events: SegmenterEvent[]) {
    let energy = 0;
    for (let i = 0; i < samples.length; i += 1) energy += samples[i]! * samples[i]!;
    const rms = Math.sqrt(energy / samples.length);
    const voiced = rms > Math.max(0.008, this.noise * 3);
    if (!this.speaking) {
      // The floor follows the room between utterances, so a noisy room raises the bar.
      this.noise = this.noise * 0.95 + rms * 0.05;
      this.preroll.push(samples.slice());
      if (this.preroll.length > this.prerollFrames) this.preroll.shift();
      this.voicedRun = voiced ? this.voicedRun + 1 : 0;
      if (this.voicedRun >= START_VOICED_FRAMES) {
        this.speaking = true;
        this.frames = [...this.preroll];
        this.preroll = [];
        this.silentRun = 0;
        events.push({ speechStart: true });
      }
      return;
    }
    this.frames.push(samples.slice());
    if (voiced) this.voicedFrames += 1;
    this.silentRun = voiced ? 0 : this.silentRun + 1;
    if (this.silentRun >= this.endSilenceFrames || this.frames.length >= this.maxFrames) {
      const utterance = this.join();
      const longEnough = this.longEnough();
      this.reset();
      events.push({ speechEnd: true });
      // Short noises (a cough, a door) are dropped rather than sent to the model.
      if (longEnough) events.push({ utterance });
    }
  }

  private join(): Float32Array {
    const length = this.frames.reduce((sum, frame) => sum + frame.length, 0);
    const joined = new Float32Array(length);
    let offset = 0;
    for (const frame of this.frames) {
      joined.set(frame, offset);
      offset += frame.length;
    }
    return joined;
  }

  private reset() {
    this.speaking = false;
    this.frames = [];
    this.voicedRun = 0;
    this.voicedFrames = 0;
    this.silentRun = 0;
  }
}

function resultOf(transcript: string): RecognitionResult {
  const result = [{ transcript }] as { transcript: string }[] & { isFinal: boolean };
  result.isFinal = true;
  return result;
}

export class BarkRecognizer implements Recognition {
  lang = 'en-US';
  continuous = false;
  interimResults = true;
  maxAlternatives = 1;
  onresult: ((event: RecognitionEvent) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  onsoundstart: (() => void) | null = null;
  onsoundend: (() => void) | null = null;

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
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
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
    const context = new AudioContext();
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
    for (const event of this.segmenter?.push(samples.slice()) ?? []) {
      if (event.speechStart) this.onsoundstart?.();
      if (event.speechEnd) this.onsoundend?.();
      if (event.utterance) this.enqueue(event.utterance);
    }
  }

  private enqueue(utterance: Float32Array) {
    const sampleRate = this.context?.sampleRate ?? 48000;
    this.work = this.work.then(async () => {
      if (this.cancelled) return;
      const text = await transcribeBark(utterance, sampleRate).catch(() => '');
      if (this.cancelled || !text) return;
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

  private fail(error: string) {
    this.started = false;
    this.release();
    this.onerror?.({ error });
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
