/*
 * The front end of the Bark speech-recognition engine (bark.worker.ts): turns microphone audio
 * into the log-mel features its acoustic model reads, and its output tokens into text.
 *
 * The features are NeMo's: 128 mel bins over a 512-point FFT, a 25 ms Povey window every 10 ms,
 * pre-emphasis, a log with NeMo's zero guard, and per-feature (per mel bin) mean/variance
 * normalization over the utterance. They are bit-identical to kaldi-native-fbank's NeMo
 * configuration, the front end sherpa-onnx runs this model family with (verified against it
 * during the port; see docs/voice-engines.md).
 */

export const BARK_SAMPLE_RATE = 16000;
/** Mel bins the model's encoder expects. */
export const BARK_FEATURES = 128;

const N_FFT = 512;
const WINDOW = 400; // 25 ms
const HOP = 160; // 10 ms
const HIGH_FREQ = 7600; // 16 kHz Nyquist minus 400 Hz, as sherpa-onnx configures NeMo models
const LOG_GUARD = 2 ** -24;
const PREEMPHASIS = 0.97;

// The Slaney mel scale (linear below 1 kHz, logarithmic above), as librosa uses it.
function hzToMel(hz: number): number {
  return hz >= 1000 ? 15 + (Math.log(hz / 1000) / Math.log(6.4)) * 27 : hz / (200 / 3);
}
function melToHz(mel: number): number {
  return mel >= 15 ? 1000 * Math.pow(6.4, (mel - 15) / 27) : mel * (200 / 3);
}

const melFilters = (() => {
  const melLow = hzToMel(0);
  const melHigh = hzToMel(HIGH_FREQ);
  const delta = (melHigh - melLow) / (BARK_FEATURES + 1);
  const bins = N_FFT / 2 + 1;
  const binWidth = BARK_SAMPLE_RATE / N_FFT;
  const filters: Float32Array[] = [];
  for (let m = 0; m < BARK_FEATURES; m += 1) {
    const left = melToHz(melLow + m * delta);
    const center = melToHz(melLow + (m + 1) * delta);
    const right = melToHz(melLow + (m + 2) * delta);
    const filter = new Float32Array(bins);
    for (let k = 0; k < bins; k += 1) {
      const hz = binWidth * k;
      if (hz > left && hz < right) {
        const weight = hz <= center ? (hz - left) / (center - left) : (right - hz) / (right - center);
        // Slaney area normalization, as librosa's filters.mel(norm="slaney").
        filter[k] = weight * (2 / (right - left));
      }
    }
    filters.push(filter);
  }
  return filters;
})();

const poveyWindow = (() => {
  const window = new Float32Array(WINDOW);
  for (let i = 0; i < WINDOW; i += 1) {
    window[i] = Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (WINDOW - 1)), 0.85);
  }
  return window;
})();

// Power spectrum of one zero-padded frame (in-place iterative radix-2 FFT).
function powerSpectrum(frame: Float32Array): Float32Array {
  const n = N_FFT;
  const re = new Float32Array(n);
  const im = new Float32Array(n);
  re.set(frame);
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let swap = re[i]!;
      re[i] = re[j]!;
      re[j] = swap;
      swap = im[i]!;
      im[i] = im[j]!;
      im[j] = swap;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    for (let start = 0; start < n; start += len) {
      let curRe = 1;
      let curIm = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const uRe = re[start + k]!;
        const uIm = im[start + k]!;
        const vRe = re[start + k + len / 2]! * curRe - im[start + k + len / 2]! * curIm;
        const vIm = re[start + k + len / 2]! * curIm + im[start + k + len / 2]! * curRe;
        re[start + k] = uRe + vRe;
        im[start + k] = uIm + vIm;
        re[start + k + len / 2] = uRe - vRe;
        im[start + k + len / 2] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
  const power = new Float32Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k += 1) power[k] = re[k]! * re[k]! + im[k]! * im[k]!;
  return power;
}

/**
 * NeMo log-mel features of 16 kHz mono audio, one row of 128 bins per frame, each bin
 * normalized to zero mean and unit variance over the utterance (what the encoder reads).
 */
export function barkFeatures(pcm: Float32Array): { data: Float32Array; frames: number } {
  // snip_edges=false: frames are centered, the first at sample -120 (reflected at the edges).
  const frames = Math.floor((pcm.length + HOP / 2) / HOP);
  if (frames === 0) return { data: new Float32Array(0), frames: 0 };
  const data = new Float32Array(frames * BARK_FEATURES);
  for (let t = 0; t < frames; t += 1) {
    const begin = t * HOP + HOP / 2 - WINDOW / 2;
    const frame = new Float32Array(WINDOW);
    for (let s = 0; s < WINDOW; s += 1) {
      let index = s + begin;
      // Kaldi's reflection: -1 -> 0, -2 -> 1, len -> len - 1, len + 1 -> len - 2.
      while (index < 0 || index >= pcm.length) index = index < 0 ? -index - 1 : 2 * pcm.length - 1 - index;
      frame[s] = pcm[index]!;
    }
    // Pre-emphasis per frame, from the last sample down (kaldi's order), then the window.
    for (let i = WINDOW - 1; i > 0; i -= 1) frame[i] = frame[i]! - PREEMPHASIS * frame[i - 1]!;
    frame[0] = frame[0]! - PREEMPHASIS * frame[0]!;
    for (let i = 0; i < WINDOW; i += 1) frame[i] = frame[i]! * poveyWindow[i]!;
    const padded = new Float32Array(N_FFT);
    padded.set(frame);
    const power = powerSpectrum(padded);
    for (let m = 0; m < BARK_FEATURES; m += 1) {
      const filter = melFilters[m]!;
      let energy = 0;
      for (let k = 0; k < power.length; k += 1) energy += filter[k]! * power[k]!;
      data[t * BARK_FEATURES + m] = Math.log(energy + LOG_GUARD);
    }
  }
  // Per-feature normalization (population variance, NeMo's +1e-5 on the deviation).
  for (let m = 0; m < BARK_FEATURES; m += 1) {
    let mean = 0;
    for (let t = 0; t < frames; t += 1) mean += data[t * BARK_FEATURES + m]!;
    mean /= frames;
    let variance = 0;
    for (let t = 0; t < frames; t += 1) {
      const delta = data[t * BARK_FEATURES + m]! - mean;
      variance += delta * delta;
    }
    const deviation = Math.sqrt(variance / frames) + 1e-5;
    for (let t = 0; t < frames; t += 1) data[t * BARK_FEATURES + m] = (data[t * BARK_FEATURES + m]! - mean) / deviation;
  }
  return { data, frames };
}

/** The same frames laid out [bin][frame], the encoder's input order ([1, 128, frames]). */
export function barkEncoderInput(features: Float32Array, frames: number): Float32Array {
  const input = new Float32Array(frames * BARK_FEATURES);
  for (let t = 0; t < frames; t += 1) {
    for (let m = 0; m < BARK_FEATURES; m += 1) input[m * frames + t] = features[t * BARK_FEATURES + m]!;
  }
  return input;
}

/** "token id" per line of the model's tokens.txt, as a table indexed by id. */
export function parseBarkTokens(text: string): string[] {
  const table: string[] = [];
  for (const line of text.split('\n')) {
    const match = line.match(/^(.*) (\d+)$/);
    if (match) table[Number(match[2])] = match[1]!;
  }
  return table;
}

/** SentencePiece pieces joined back into text: a leading "▁" is a word space. */
export function decodeBarkTokens(ids: readonly number[], table: readonly string[]): string {
  let text = '';
  for (const id of ids) {
    const token = table[id] ?? '';
    text += token.startsWith('▁') ? ` ${token.slice(1)}` : token;
  }
  return text.trim();
}

/**
 * Resamples mono audio to 16 kHz with a windowed-sinc kernel (32 taps each side, cutoff at the
 * lower Nyquist), for microphones that record at 44.1 or 48 kHz.
 */
export function resampleToBark(pcm: Float32Array, sampleRate: number): Float32Array {
  if (sampleRate === BARK_SAMPLE_RATE) return pcm;
  const ratio = BARK_SAMPLE_RATE / sampleRate;
  const length = Math.floor(pcm.length * ratio);
  const output = new Float32Array(length);
  const cutoff = Math.min(sampleRate, BARK_SAMPLE_RATE) / 2 / sampleRate;
  const taps = 32;
  for (let i = 0; i < length; i += 1) {
    const center = i / ratio;
    const base = Math.floor(center);
    let sum = 0;
    let weight = 0;
    for (let k = base - taps + 1; k <= base + taps; k += 1) {
      if (k < 0 || k >= pcm.length) continue;
      const x = center - k;
      const sinc = 2 * cutoff * (x === 0 ? 1 : Math.sin(2 * Math.PI * cutoff * x) / (2 * Math.PI * cutoff * x));
      const w = sinc * (0.5 - 0.5 * Math.cos((Math.PI * (x + taps)) / taps));
      sum += pcm[k]! * w;
      weight += w;
    }
    output[i] = weight ? sum / weight : 0;
  }
  return output;
}
