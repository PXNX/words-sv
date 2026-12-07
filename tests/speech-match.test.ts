import { describe, expect, it } from 'vitest';
import { evaluateAttempt, ipaDiff, ipaUnits, levenshteinDistance } from '../src/lib/vocab/speechMatch';

describe('speech matching', () => {
  it('measures the edit distance of sequences', () => {
    expect(levenshteinDistance([], [])).toBe(0);
    expect(levenshteinDistance('', 'abc')).toBe(3);
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
    expect(levenshteinDistance([1, 2, 3], [1, 3])).toBe(1);
  });

  it('splits IPA into sound units, keeping modifiers with their base', () => {
    expect(ipaUnits('haʊs')).toEqual(['h', 'a', 'ʊ', 's']);
    expect(ipaUnits('ɛ̃ː')).toEqual(['ɛ̃ː']);
    expect(ipaUnits('aːb')).toEqual(['aː', 'b']);
    expect(ipaUnits('')).toEqual([]);
  });

  it('accepts the same word and homophones, and rejects a different word', () => {
    expect(evaluateAttempt(['Haus'], 'Haus', 'de')).toEqual({ matched: true, heard: 'Haus' });
    expect(evaluateAttempt(['haus'], 'Haus', 'de').matched).toBe(true);
    // Final devoicing: Rad and Rat sound the same.
    expect(evaluateAttempt(['Rat'], 'Rad', 'de').matched).toBe(true);
    const wrong = evaluateAttempt(['Maus'], 'Haus', 'de');
    expect(wrong.matched).toBe(false);
    expect(wrong.heard).toBe('Maus');
  });

  it('finds the target among filler words and spelled-out numbers', () => {
    expect(evaluateAttempt(['the word is house'], 'house', 'en').matched).toBe(true);
    expect(evaluateAttempt(['3'], 'drei', 'de').matched).toBe(true);
  });

  it('annotates the spoken sounds against the target', () => {
    const same = ipaDiff('haʊs', 'haʊs');
    expect(same.every((segment) => segment.status === 'match')).toBe(true);
    const missing = ipaDiff('has', 'haʊs');
    expect(missing.map((segment) => segment.status)).toContain('missing');
    const extra = ipaDiff('haʊst', 'haʊs');
    expect(extra.some((segment) => segment.status === 'extra')).toBe(true);
  });
});
