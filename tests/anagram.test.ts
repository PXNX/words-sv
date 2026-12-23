import { describe, expect, it } from 'vitest';
import {
  anagramCandidates,
  hintShare,
  isAnagramSolved,
  nextAnagramWord,
  rackColumns,
  rightPrefix,
  scrambleWord,
} from '../src/lib/anagram/anagram';
import { keyboardLayoutFor } from '../src/lib/wordle/keyboardLayouts';

const de = keyboardLayoutFor('de');
const fr = keyboardLayoutFor('fr');

describe('anagram', () => {
  it('only offers words of four to eight letters the keyboard can type', () => {
    expect(anagramCandidates(['Café', 'Haus', 'Haus', 'Tür', 'ab', 'Straße', 'E-Mail', 'Bahnhofstraße'], de)).toEqual([
      'HAUS',
      'STRASSE',
    ]);
    expect(anagramCandidates(['café'], fr)).toEqual(['CAFÉ']);
  });

  it('scrambles a word into the same letters in a different order', () => {
    const word = 'HAUS';
    const scrambled = scrambleWord(word, () => 0.1);
    expect(scrambled).toHaveLength(word.length);
    expect(Array.from(scrambled).sort().join('')).toBe(Array.from(word).sort().join(''));
    expect(scrambled).not.toBe(word);
  });

  it('leaves a word whose letters are all the same unchanged', () => {
    expect(scrambleWord('AAAA', () => 0.5)).toBe('AAAA');
  });

  it('picks a fresh word when possible, otherwise any candidate', () => {
    const candidates = ['HAUS', 'BAUM', 'KIND'];
    expect(nextAnagramWord(candidates, ['HAUS', 'BAUM'], () => 0)).toBe('KIND');
    expect(candidates).toContain(nextAnagramWord(candidates, candidates, () => 0.9));
  });

  it('detects a solved anagram', () => {
    expect(isAnagramSolved('HAUS', ['H', 'A', 'U', 'S'])).toBe(true);
    expect(isAnagramSolved('HAUS', ['H', 'U', 'A', 'S'])).toBe(false);
    expect(isAnagramSolved('', [])).toBe(false);
  });

  it('counts the letters that are right from the start on', () => {
    expect(rightPrefix('HAUS', ['H', 'A', 'S', 'U'])).toBe(2);
    expect(rightPrefix('HAUS', ['A', 'A', 'U', 'S'])).toBe(0);
    expect(rightPrefix('HAUS', ['H', 'A', 'U', 'S'])).toBe(4);
    expect(rightPrefix('HAUS', [])).toBe(0);
  });

  it('makes a word worth less with every hint, but never nothing', () => {
    expect([0, 1, 2, 3, 8].map(hintShare)).toEqual([1, 0.7, 0.4, 0.2, 0.2]);
  });

  it('lays long words out in two even rows', () => {
    expect([2, 4, 6, 7, 8].map(rackColumns)).toEqual([2, 4, 6, 4, 4]);
  });
});
