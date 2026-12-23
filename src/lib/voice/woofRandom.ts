/*
 * The random noise Woof reads while it speaks, matching the reference runtime so a seed
 * reproduces a take: MT19937 (the Mersenne Twister torch and numpy share) seeded like numpy's
 * legacy seeding, then the same 24-bit uniforms and Box-Muller pairing torch's randn uses -
 * 16 uniforms at a time, eight cosines then eight sines. Ported from underdog_woof/runtime.py.
 */

const N = 624;
const M = 397;
const MATRIX_A = 0x9908b0df;
const UPPER_MASK = 0x80000000;
const LOWER_MASK = 0x7fffffff;

export class WoofRandom {
  private readonly state = new Uint32Array(N);
  private index = N;

  constructor(seed = 0) {
    this.seed(seed);
  }

  /** init_genrand(seed): the seeding numpy's legacy MT19937 and torch use. */
  seed(seed: number) {
    const state = this.state;
    state[0] = seed >>> 0;
    for (let i = 1; i < N; i += 1) {
      const previous = state[i - 1]!;
      state[i] = (Math.imul(1812433253, previous ^ (previous >>> 30)) + i) >>> 0;
    }
    this.index = N;
  }

  /** One tempered 32-bit output. */
  next(): number {
    const state = this.state;
    if (this.index >= N) {
      for (let i = 0; i < N; i += 1) {
        const y = (state[i]! & UPPER_MASK) | (state[(i + 1) % N]! & LOWER_MASK);
        state[i] = state[(i + M) % N]! ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0);
      }
      this.index = 0;
    }
    let y = state[this.index++]!;
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  /** torch.randn(count) on the CPU backend: count must be a multiple of 16. */
  randn(count: number): Float32Array {
    const uniforms = new Float64Array(count);
    for (let i = 0; i < count; i += 1) uniforms[i] = (this.next() & 0xffffff) * 2 ** -24;
    const out = new Float32Array(count);
    for (let group = 0; group < count / 16; group += 1) {
      const base = group * 16;
      for (let j = 0; j < 8; j += 1) {
        const radius = Math.sqrt(-2 * Math.log(1 - uniforms[base + j]!));
        const angle = 2 * Math.PI * uniforms[base + 8 + j]!;
        out[base + j] = radius * Math.cos(angle);
        out[base + 8 + j] = radius * Math.sin(angle);
      }
    }
    return out;
  }
}
