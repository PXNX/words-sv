import { describe, expect, it } from 'vitest';
import {
  BARK_FEATURES,
  BARK_SAMPLE_RATE,
  barkEncoderInput,
  barkFeatures,
  decodeBarkTokens,
  parseBarkTokens,
  resampleToBark,
} from '../src/lib/voice/barkFeatures';

const sine = (seconds: number, hz: number, sampleRate = BARK_SAMPLE_RATE) =>
  Float32Array.from({ length: Math.round(seconds * sampleRate) }, (_, i) =>
    Math.sin((2 * Math.PI * hz * i) / sampleRate),
  );

describe('bark speech features', () => {
  it('makes one 128-bin frame every 10 ms, centered like kaldi', () => {
    const { frames } = barkFeatures(sine(1, 440));
    expect(frames).toBe(Math.floor((BARK_SAMPLE_RATE + 160 / 2) / 160));
  });

  it('normalizes each mel bin to zero mean and unit variance', () => {
    const { data, frames } = barkFeatures(sine(0.5, 300));
    for (let m = 0; m < BARK_FEATURES; m += 1) {
      let mean = 0;
      for (let t = 0; t < frames; t += 1) mean += data[t * BARK_FEATURES + m]!;
      mean /= frames;
      let variance = 0;
      for (let t = 0; t < frames; t += 1) variance += (data[t * BARK_FEATURES + m]! - mean) ** 2;
      expect(Math.abs(mean)).toBeLessThan(1e-5);
      expect(Math.sqrt(variance / frames)).toBeCloseTo(1, 3);
    }
  });

  it('returns nothing for audio shorter than a frame', () => {
    expect(barkFeatures(new Float32Array(0))).toEqual({ data: new Float32Array(0), frames: 0 });
  });

  it('lays the features out bin-major for the encoder', () => {
    const { data, frames } = barkFeatures(sine(0.2, 500));
    const input = barkEncoderInput(data, frames);
    for (let t = 0; t < frames; t += 1) {
      for (let m = 0; m < BARK_FEATURES; m += 1) {
        expect(input[m * frames + t]).toBe(data[t * BARK_FEATURES + m]);
      }
    }
  });
});

describe('bark tokens', () => {
  const table = parseBarkTokens('▁The 10\n qu 11\nick 12\n<blk> 13\ngarbage\n');

  it('reads "token id" lines and skips the rest', () => {
    expect(table).toHaveLength(14);
    expect(table[10]).toBe('▁The');
    expect(table[13]).toBe('<blk>');
  });

  it('joins sentence-piece tokens with word spaces', () => {
    expect(decodeBarkTokens([10, 11, 12], table)).toBe('The quick');
  });

  it('drops the leading word space', () => {
    expect(decodeBarkTokens([10], table)).toBe('The');
  });
});

describe('bark resampling', () => {
  it('passes 16 kHz audio through untouched', () => {
    const pcm = sine(0.1, 440);
    expect(resampleToBark(pcm, BARK_SAMPLE_RATE)).toBe(pcm);
  });

  it('keeps the duration when converting from 48 kHz', () => {
    const pcm = sine(0.25, 440, 48000);
    const resampled = resampleToBark(pcm, 48000);
    expect(resampled).toHaveLength(Math.floor(pcm.length / 3));
    // The tone survives the conversion: a 440 Hz wave still crosses zero at the same rate.
    let crossings = 0;
    for (let i = 1; i < resampled.length; i += 1) if (resampled[i - 1]! < 0 !== resampled[i]! < 0) crossings += 1;
    expect(crossings).toBeGreaterThan(440 * 0.25 * 2 - 4);
    expect(crossings).toBeLessThan(440 * 0.25 * 2 + 4);
  });
});
