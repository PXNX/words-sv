import { describe, expect, it } from 'vitest';
import { greedyTdtDecode, type TdtParts } from '../src/lib/voice/barkTransducer';

// A joiner scripted per frame: token logits first, then the duration logits.
type Script = { tokens?: Record<number, number>; duration: number };
const BLANK = 5;

function parts(script: (frame: number) => Script, log: { frames: number[]; steps: number[] }): TdtParts {
  return {
    vocab: 6,
    durations: 3,
    start: async () => {
      log.steps.push(-1);
      return new Float32Array(1);
    },
    step: async (token) => {
      log.steps.push(token);
      return new Float32Array(1);
    },
    join: async (frame, _decoder) => {
      const at = frame[0]!;
      log.frames.push(at);
      const { tokens = {}, duration } = script(at);
      const logits = new Float32Array(6 + 3);
      for (const [id, value] of Object.entries(tokens)) logits[Number(id)] = value;
      logits[BLANK] = Object.keys(tokens).length ? 0 : 1;
      logits[6 + duration] = 1;
      return logits;
    },
  };
}

const frameAt = (index: number) => new Float32Array([index]);

describe('greedy TDT decoding', () => {
  it('emits a token and advances by its duration', async () => {
    const log = { frames: [] as number[], steps: [] as number[] };
    // Frame 0: token 1, duration 2. Frame 2: blank, duration 1. Frame 3: token 2, duration 1.
    const script = (frame: number): Script =>
      frame === 0
        ? { tokens: { 1: 2 }, duration: 2 }
        : frame === 3
          ? { tokens: { 2: 2 }, duration: 1 }
          : { duration: 1 };
    const tokens = await greedyTdtDecode(parts(script, log), 5, frameAt);
    expect(tokens).toEqual([1, 2]);
    // The decoder ran on the start token and then on each emitted token, in order.
    expect(log.steps).toEqual([-1, 1, 2]);
    expect(log.frames).toEqual([0, 2, 3, 4]);
  });

  it('never stays on a frame: a blank with zero duration moves on by one', async () => {
    const log = { frames: [] as number[], steps: [] as number[] };
    const tokens = await greedyTdtDecode(
      parts(() => ({ duration: 0 }), log),
      3,
      frameAt,
    );
    expect(tokens).toEqual([]);
    expect(log.frames).toEqual([0, 1, 2]);
  });

  it('stops emitting after five tokens on one frame', async () => {
    const log = { frames: [] as number[], steps: [] as number[] };
    // Always a token with zero duration: without the cap this frame would never end.
    const tokens = await greedyTdtDecode(
      parts(() => ({ tokens: { 1: 2 }, duration: 0 }), log),
      1,
      frameAt,
    );
    expect(tokens).toEqual([1, 1, 1, 1, 1]);
    expect(log.frames).toEqual([0, 0, 0, 0, 0]);
  });
});
