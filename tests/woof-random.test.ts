import { describe, expect, it } from 'vitest';
import { WoofRandom } from '../src/lib/voice/woofRandom';

// numpy.random.MT19937(0); _legacy_seeding(seed); random_raw(5) - the stream torch and numpy share.
const raw = (seed: number, count: number) => {
  const random = new WoofRandom(seed);
  return Array.from({ length: count }, () => random.next());
};

describe('woof noise', () => {
  it('reproduces numpy MT19937 from the same seed', () => {
    expect(raw(0, 5)).toEqual([2357136044, 2546248239, 3071714933, 3626093760, 2588848963]);
    expect(raw(42, 5)).toEqual([1608637542, 3421126067, 4083286876, 787846414, 3143890026]);
  });

  it('restarts the stream when reseeded', () => {
    const random = new WoofRandom(7);
    const first = random.randn(16);
    random.seed(7);
    expect(random.randn(16)).toEqual(first);
  });

  it('draws torch-shaped randn: 24-bit uniforms through Box-Muller, eight cosines then eight sines', () => {
    // numpy reference for the same seed: the first eight values of torch.randn(16).
    const expected = [
      -1.1258398232095088, -1.1523602107916826, -0.2505785708238044, -0.4338788516481781, 0.8487103130872694,
      0.6920092426674799, -0.3160127736638397, -2.1152194879753585,
    ];
    const values = new WoofRandom(0).randn(16);
    for (let i = 0; i < expected.length; i += 1) expect(values[i]).toBeCloseTo(expected[i]!, 5);
  });

  it('gives standard-normal values on average', () => {
    const random = new WoofRandom(3);
    let sum = 0;
    let squares = 0;
    const count = 16 * 2000;
    for (let i = 0; i < count; i += 16) {
      for (const value of random.randn(16)) {
        sum += value;
        squares += value * value;
      }
    }
    expect(Math.abs(sum / count)).toBeLessThan(0.02);
    expect(squares / count).toBeCloseTo(1, 1);
  });
});
