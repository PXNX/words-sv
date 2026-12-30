import { describe, expect, it } from 'vitest';
import { SpeechSegmenter } from '../src/lib/voice/speechSegmenter';

const RATE = 16000;
const FRAME = Math.round(RATE * 0.02);

// Quiet room noise, speech (a loud tone) and silence, as separate chunks of whole frames.
const silence = (frames: number) => Float32Array.from({ length: frames * FRAME }, (_, i) => Math.sin(i * 1.7) * 0.0004);
const speech = (frames: number) =>
  Float32Array.from({ length: frames * FRAME }, (_, i) => Math.sin((2 * Math.PI * 200 * i) / RATE) * 0.3);

function collect(segmenter: SpeechSegmenter, chunks: Float32Array[]) {
  const events = chunks.flatMap((chunk) => segmenter.push(chunk));
  const tail = segmenter.flush();
  return {
    starts: events.filter((event) => event.speechStart).length,
    ends: events.filter((event) => event.speechEnd).length,
    utterances: [...events.flatMap((event) => (event.utterance ? [event.utterance] : [])), ...(tail ? [tail] : [])],
  };
}

describe('speech segmenter', () => {
  it('cuts an utterance at a pause, keeping a little of what came before', () => {
    const segmenter = new SpeechSegmenter(RATE);
    // 0.5 s quiet, 1 s speech, 1 s quiet (the pause ends the utterance), then nothing open.
    const { starts, ends, utterances } = collect(segmenter, [silence(25), speech(50), silence(50)]);
    expect(starts).toBe(1);
    expect(ends).toBe(1);
    expect(utterances).toHaveLength(1);
    // The 0.3 s pre-roll before the speech plus the 1 s of speech plus the 0.7 s pause.
    const seconds = utterances[0]!.length / RATE;
    expect(seconds).toBeGreaterThan(1.8);
    expect(seconds).toBeLessThan(2.2);
  });

  it('keeps listening after an utterance (continuous sessions)', () => {
    const segmenter = new SpeechSegmenter(RATE);
    const { utterances } = collect(segmenter, [speech(30), silence(50), speech(30), silence(50)]);
    expect(utterances).toHaveLength(2);
  });

  it('hands back an utterance still open when recording stops', () => {
    const segmenter = new SpeechSegmenter(RATE);
    const events = segmenter.push(speech(40));
    expect(events.some((event) => event.speechStart)).toBe(true);
    expect(segmenter.flush()).not.toBeNull();
    expect(segmenter.flush()).toBeNull();
  });

  it('drops a short blip instead of transcribing it', () => {
    const segmenter = new SpeechSegmenter(RATE);
    // Three frames of sound (the minimum to start) and then quiet: under the minimum length.
    const { utterances } = collect(segmenter, [speech(3), silence(50)]);
    expect(utterances).toHaveLength(0);
  });
});
