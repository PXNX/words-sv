import { afterEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';

// A fresh module per test: the settings singleton reads the storage once, at import.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/format/num.svelte');
}

afterEach(() => vi.unstubAllGlobals());

describe('numbers in interface text', () => {
  it('uses the digits the interface language asks for', async () => {
    await withStorage(
      {
        'wordcircle-interface-locale-v1': 'fa',
        'wordcircle-format-source-v1': 'interface',
        'wordcircle-interface-digits-v1': 'native',
      },
      async () => {
        const { num } = await fresh();
        expect(num(1234)).toMatch(/[۰-۹]/u);
        expect(num(1234)).not.toMatch(/[0-9]/u);
      },
    );
  });

  it('keeps Latin digits by default', async () => {
    await withStorage({}, async () => {
      const { num } = await fresh();
      expect(num(1234)).toBe('1.234');
      expect(num(7)).toBe('7');
    });
  });

  it('groups thousands the way the language does', async () => {
    await withStorage({ 'wordcircle-language-v1': 'de' }, async () => {
      const { num } = await fresh();
      expect(num(1234567)).toBe('1.234.567');
    });
  });
});
