import { describe, expect, it } from 'vitest';
import { HOME_MODES, modesForLanguage } from '../src/lib/today/homeModes';

describe('pairs wiring', () => {
  it('is registered as a home mode with pairs streak', () => {
    const pairs = HOME_MODES.find((mode) => mode.id === 'pairs');
    expect(pairs).toBeTruthy();
    expect(pairs?.streak).toBe('pairs');
    expect(pairs?.href).toBe('/pairs');
  });

  it('is available for languages with vocabulary', () => {
    const modes = modesForLanguage('de');
    expect(modes.some((mode) => mode.id === 'pairs')).toBe(true);
  });
});
