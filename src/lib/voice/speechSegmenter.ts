/*
 * Cuts a stream of microphone samples into utterances with light energy endpointing: speech
 * starts a few frames above the noise floor, ends after a pause. Pure and independent of the
 * engine that transcribes the utterances (Bark, TinyASR), so it is testable with plain arrays.
 */
/** One 20 ms analysis frame, and how long a pause ends an utterance. */
const FRAME_SECONDS = 0.02;
const END_SILENCE_SECONDS = 0.7;
const START_VOICED_FRAMES = 3;
const PREROLL_SECONDS = 0.3;
const MIN_UTTERANCE_SECONDS = 0.25;
const MAX_UTTERANCE_SECONDS = 20;

export type SegmenterEvent = { speechStart?: boolean; speechEnd?: boolean; utterance?: Float32Array };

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
