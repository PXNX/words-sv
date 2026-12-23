import { describe, expect, it } from 'vitest';
import {
  cardinal,
  encodeWoofText,
  normalizeWoofText,
  ordinal,
  splitWoofText,
  WOOF_CHARS,
  WOOF_START,
  WOOF_UNKNOWN,
} from '../src/lib/voice/woofText';

describe('woof numbers', () => {
  it('reads cardinals the way the reference front end does', () => {
    expect(cardinal(0)).toBe('zero');
    expect(cardinal(7)).toBe('seven');
    expect(cardinal(21)).toBe('twenty one');
    expect(cardinal(105)).toBe('one hundred five');
    expect(cardinal(1234)).toBe('one thousand two hundred thirty four');
    expect(cardinal(2_000_024)).toBe('two million twenty four');
  });

  it('makes ordinals with the irregular ones right', () => {
    expect(ordinal(1)).toBe('first');
    expect(ordinal(2)).toBe('second');
    expect(ordinal(3)).toBe('third');
    expect(ordinal(12)).toBe('twelfth');
    expect(ordinal(21)).toBe('twenty first');
    expect(ordinal(40)).toBe('fortieth');
  });
});

describe('woof text normalization', () => {
  it('reads times, money and ordinals as words', () => {
    expect(normalizeWoofText('at 14:30')).toBe('at two thirty');
    expect(normalizeWoofText('at 9:05')).toBe('at nine oh five');
    expect(normalizeWoofText('12.50 euros')).toBe('twelve euros and fifty cents');
    expect(normalizeWoofText('the 3rd of May')).toBe('the third of May');
  });

  it('reads plain and long numbers', () => {
    expect(normalizeWoofText('room 42')).toBe('room forty two');
    expect(normalizeWoofText('in 2024')).toBe('in two thousand twenty four');
    expect(normalizeWoofText('call 5551234')).toBe('call five five five one two three four');
    expect(normalizeWoofText('3.5 stars')).toBe('three point five stars');
  });

  it('says symbols and common abbreviations', () => {
    expect(normalizeWoofText('salt & pepper')).toBe('salt and pepper');
    expect(normalizeWoofText('50% off')).toBe('fifty percent off');
    expect(normalizeWoofText('e.g. this')).toBe('for example this');
    expect(normalizeWoofText('Dr. Smith')).toBe('Doctor Smith');
  });

  it('leaves plain text alone', () => {
    expect(normalizeWoofText('Hello there, this is a test.')).toBe('Hello there, this is a test.');
  });
});

describe('woof text splitting', () => {
  it('gives every sentence its own utterance', () => {
    expect(splitWoofText('One. Two! Three?')).toEqual(['One.', 'Two!', 'Three?']);
  });

  it('splits a long sentence at its clauses without losing words', () => {
    const sentence = `${'a'.repeat(70)}, ${'b'.repeat(70)} and ${'c'.repeat(20)}.`;
    const pieces = splitWoofText(sentence);
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces.join(' ').replace(/\s+/g, ' ')).toBe(sentence.replace(/\s+/g, ' '));
  });

  it('splits a long clause at a conjunction near the middle', () => {
    const pieces = splitWoofText(`${'word '.repeat(20)}and ${'more '.repeat(20)}.`);
    expect(pieces.length).toBeGreaterThan(1);
    expect(pieces[0]!.length).toBeLessThanOrEqual(120);
  });
});

describe('woof text encoding', () => {
  it('maps characters through the model vocabulary with start and unknown ids', () => {
    const ids = encodeWoofText('a b');
    expect(ids[0]).toBe(WOOF_START);
    expect(ids[1]).toBe(WOOF_CHARS.indexOf('a') + 3);
    expect(ids[2]).toBe(WOOF_CHARS.indexOf(' ') + 3);
    expect(ids[3]).toBe(WOOF_CHARS.indexOf('b') + 3);
    expect(encodeWoofText('ü')).toEqual([WOOF_START, WOOF_UNKNOWN]);
  });
});
