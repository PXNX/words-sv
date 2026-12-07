import { describe, expect, it } from 'vitest';
import { transcribeToIpa } from '../src/lib/vocab/ipa';

// A heuristic transcription: the exact symbols matter less than the features it must get right.
describe('German sounds', () => {
  it('reads the common letters', () => {
    expect(transcribeToIpa('Haus', 'de')).toBe('haʊs');
    expect(transcribeToIpa('Zeit', 'de').startsWith('ts')).toBe(true);
    expect(transcribeToIpa('Wasser', 'de')).toMatch(/^va/);
    expect(transcribeToIpa('Straße', 'de')).not.toContain('ß');
    expect(transcribeToIpa('schön', 'de')).toContain('ø');
  });

  it('tells the two ch apart', () => {
    expect(transcribeToIpa('ich', 'de')).toBe('iç');
    expect(transcribeToIpa('Buch', 'de')).toBe('bux');
  });

  it('spells sch as one sound and ignores case', () => {
    expect(transcribeToIpa('Schule', 'de').startsWith('ʃ')).toBe(true);
    expect(transcribeToIpa('haus', 'de')).toBe(transcribeToIpa('Haus', 'de'));
  });
});

describe('English sounds', () => {
  it('reads the common letters', () => {
    expect(transcribeToIpa('house', 'en')).toBe('haʊs');
    expect(transcribeToIpa('think', 'en').startsWith('θ')).toBe(true);
    expect(transcribeToIpa('shout', 'en')).toBe('ʃaʊt');
    expect(transcribeToIpa('book', 'en')).toContain('uː');
    expect(transcribeToIpa('see', 'en')).toContain('iː');
    expect(transcribeToIpa('queen', 'en').startsWith('kwiː')).toBe(true);
  });
});

describe('both', () => {
  it('gives the same sounds for the same word', () => {
    expect(transcribeToIpa('Haus', 'de')).toBe(transcribeToIpa('house', 'en'));
  });

  it('answers nothing for nothing', () => {
    expect(transcribeToIpa('', 'de')).toBe('');
    expect(transcribeToIpa('   ', 'en')).toBe('');
  });
});
