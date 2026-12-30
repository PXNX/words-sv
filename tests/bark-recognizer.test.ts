import { describe, expect, it } from 'vitest';
import { SpeechSegmenter } from '../src/lib/voice/speechSegmenter';
import { LocalRecognizer } from '../src/lib/voice/localRecognizer';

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

class FakeLocalRecognizer extends LocalRecognizer {
  readonly calls: Array<{ resolve: (text: string) => void; reject: (error: unknown) => void }> = [];

  protected transcribe(): Promise<string> {
    return new Promise((resolve, reject) => this.calls.push({ resolve, reject }));
  }
}

function begin(rec: LocalRecognizer) {
  const internal = rec as unknown as { started: boolean; cancelled: boolean; session: number; results: unknown[] };
  internal.started = true;
  internal.cancelled = false;
  internal.session += 1;
  internal.results = [];
}

function enqueue(rec: LocalRecognizer, value: number) {
  (rec as unknown as { enqueue(utterance: Float32Array): void }).enqueue(new Float32Array([value]));
}

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('local recognizer lifecycle', () => {
  it('drops queued utterances and fires error and end once after failure', async () => {
    const rec = new FakeLocalRecognizer();
    const errors: Array<{ error: string; message?: string }> = [];
    let ends = 0;
    let results = 0;
    rec.onerror = (event) => errors.push(event);
    rec.onend = () => (ends += 1);
    rec.onresult = () => (results += 1);
    begin(rec);
    enqueue(rec, 1);
    enqueue(rec, 2);
    await flush();
    expect(rec.calls).toHaveLength(1);

    rec.calls[0]!.reject(new Error('boom'));
    await flush();
    expect(errors).toEqual([{ error: 'recognition-failed', message: 'boom' }]);
    expect(ends).toBe(1);
    expect(rec.calls).toHaveLength(1);
    expect(results).toBe(0);
  });

  it('ignores an in-flight transcription result after abort', async () => {
    const rec = new FakeLocalRecognizer();
    let events = 0;
    rec.onresult = () => (events += 1);
    rec.onend = () => (events += 1);
    rec.onerror = () => (events += 1);
    begin(rec);
    enqueue(rec, 1);
    await flush();
    expect(rec.calls).toHaveLength(1);

    rec.abort();
    rec.calls[0]!.resolve('too late');
    await flush();
    expect(events).toBe(0);
  });

  it('ignores an in-flight transcription failure after abort', async () => {
    const rec = new FakeLocalRecognizer();
    let events = 0;
    rec.onresult = () => (events += 1);
    rec.onend = () => (events += 1);
    rec.onerror = () => (events += 1);
    begin(rec);
    enqueue(rec, 1);
    await flush();
    expect(rec.calls).toHaveLength(1);

    rec.abort();
    rec.calls[0]!.reject(new Error('late failure'));
    await flush();
    expect(events).toBe(0);
  });
});
