/*
 * Greedy TDT (token-and-duration transducer) decoding, as sherpa-onnx's NeMo decoder runs it:
 * walk the encoder frames, ask the joiner for token and duration logits, keep the best token
 * (a non-blank one also advances the decoder) and step by the best duration. The model calls are
 * injected, so the loop is testable without ONNX; bark.worker.ts supplies them from its sessions.
 */

export type TdtParts = {
  /** Token ids the joiner predicts, including the blank one at `vocab - 1`. */
  vocab: number;
  /** How many duration classes the joiner adds after the tokens (0..n-1 subsampled frames). */
  durations: number;
  /** Runs the decoder on the start token (blank) with fresh state; its output feeds the first joiner call. */
  start: () => Promise<Float32Array>;
  /** Runs the decoder on `token`, keeping its state; the output feeds the next joiner call. */
  step: (token: number) => Promise<Float32Array>;
  /** The joiner's logits for one encoder frame and one decoder output ([vocab + durations]). */
  join: (frame: Float32Array, decoder: Float32Array) => Promise<Float32Array>;
};

// The most non-blank tokens one frame may emit before the decoder is forced on by one frame.
const MAX_TOKENS_PER_FRAME = 5;

function argmax(values: Float32Array, start: number, end: number): number {
  let best = start;
  for (let i = start + 1; i < end; i += 1) if (values[i]! > values[best]!) best = i;
  return best - start;
}

/** The non-blank token ids the frames produce, in order. */
export async function greedyTdtDecode(
  parts: TdtParts,
  rows: number,
  frameAt: (index: number) => Float32Array,
): Promise<number[]> {
  const blank = parts.vocab - 1;
  let decoder = await parts.start();
  const tokens: number[] = [];
  let tokensThisFrame = 0;
  for (let t = 0; t < rows;) {
    const logits = await parts.join(frameAt(t), decoder);
    const token = argmax(logits, 0, parts.vocab);
    // A duration of 0 is allowed, so a frame can emit several tokens; the guards below keep the
    // loop moving (the same rules as sherpa-onnx's greedy TDT decoder).
    let skip = argmax(logits, parts.vocab, parts.vocab + parts.durations);
    if (token !== blank) {
      tokens.push(token);
      decoder = await parts.step(token);
      tokensThisFrame += 1;
    }
    if (skip > 0) tokensThisFrame = 0;
    if (tokensThisFrame >= MAX_TOKENS_PER_FRAME) {
      tokensThisFrame = 0;
      skip = 1;
    }
    if (token === blank && skip === 0) {
      tokensThisFrame = 0;
      skip = 1;
    }
    t += skip;
  }
  return tokens;
}
