/*
 * TinyASR wants 16 kHz mono float audio. A microphone usually runs at 44.1 or 48 kHz, so these
 * helpers resample a whole utterance with the same shape the upstream web demo's AudioWorklet
 * uses: a 3-tap average when downsampling by 2x or more (a cheap low-pass filter), then linear
 * interpolation. Kept pure so the behaviour is testable without a browser.
 */
export const TINYASR_SAMPLE_RATE = 16000;

export function resampleTo16k(pcm: Float32Array, sampleRate: number): Float32Array {
  if (sampleRate === TINYASR_SAMPLE_RATE || pcm.length === 0) return pcm;
  if (!(sampleRate > 0)) return pcm;
  const ratio = sampleRate / TINYASR_SAMPLE_RATE;
  let samples = pcm;
  if (ratio >= 2) {
    const smoothed = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i += 1) {
      const prev = pcm[i > 0 ? i - 1 : i]!;
      const current = pcm[i]!;
      const next = pcm[i + 1 < pcm.length ? i + 1 : i]!;
      smoothed[i] = (prev + current + next) / 3;
    }
    samples = smoothed;
  }
  const length = Math.max(1, Math.round(pcm.length / ratio));
  const out = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    const position = i * ratio;
    const lo = Math.min(samples.length - 1, Math.floor(position));
    const hi = Math.min(samples.length - 1, lo + 1);
    const t = Math.min(1, position - lo);
    out[i] = samples[lo]! * (1 - t) + samples[hi]! * t;
  }
  return out;
}
