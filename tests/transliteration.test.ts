import { describe, expect, it } from 'vitest';
import { scriptDirection, scriptFor, transliterate } from '../src/lib/script/script.js';
import { playableLanguages } from '../src/lib/data/vocabulary.js';

describe('script tables', () => {
  it('knows the Ukrainian alphabet and leaves Latin-script languages alone', () => {
    expect(scriptFor('uk')?.letters).toHaveLength(33);
    expect(scriptFor('de')).toBeUndefined();
    expect(scriptFor('en')).toBeUndefined();
    expect(scriptFor('fr')).toBeUndefined();
  });

  it('reads Cyrillic words letter by letter', () => {
    expect(transliterate('uk', 'дім')).toBe('dim');
    expect(transliterate('uk', 'дим')).toBe('dym');
    expect(transliterate('uk', 'Щука')).toBe('Shchuka');
    expect(transliterate('uk', 'є')).toBe('ie');
    expect(transliterate('uk', 'хустка')).toBe('khustka');
  });

  it('reads Russian in the national romanisation', () => {
    expect(transliterate('ru', 'дом')).toBe('dom');
    expect(transliterate('ru', 'Щука')).toBe('Shchuka');
    expect(transliterate('ru', 'ёж')).toBe('yozh');
    expect(transliterate('ru', 'Москва')).toBe('Moskva');
  });

  it('reads Greek with the standard transliteration', () => {
    expect(transliterate('el', 'καφές')).toBe('kafes');
    expect(transliterate('el', 'Ελλάδα')).toBe('Ellada');
    expect(transliterate('el', 'ψυχή')).toBe('psychi');
  });

  it('reads Arabic letters without shouting the reading (Arabic has no case)', () => {
    expect(transliterate('ar', 'مرحبا')).toBe('mrḥba');
    expect(transliterate('ar', 'كتاب')).toBe('ktab');
    expect(transliterate('ar', 'سلام')).toBe('slam');
    expect(transliterate('ar', 'مدرسة')).toBe('mdrsa'); // ة is read "a" but the word is unvocalised
  });

  it('reads Persian, including its own letters', () => {
    expect(transliterate('fa', 'چای')).toBe('chay');
    expect(transliterate('fa', 'ژاله')).toBe('zhalh');
    expect(transliterate('fa', 'گل')).toBe('gl');
  });

  it('reads kana as romaji, preferring the longest kana', () => {
    expect(transliterate('ja', 'かな')).toBe('kana');
    expect(transliterate('ja', 'カナ')).toBe('kana');
    expect(transliterate('ja', 'きゃ')).toBe('kya');
    expect(transliterate('ja', 'こんにちは')).toBe('konnichiha');
  });

  it('doubles the consonant after a small っ', () => {
    expect(transliterate('ja', 'がっこう')).toBe('gakkou');
    expect(transliterate('ja', 'ちょっと')).toBe('chotto');
    expect(transliterate('ja', 'けっしん')).toBe('kesshin');
    expect(transliterate('ja', 'まっちゃ')).toBe('matcha'); // Hepburn writes っち as tchi
    expect(transliterate('ja', 'ガッコウ')).toBe('gakkou');
    expect(transliterate('ja', 'きって')).toBe('kitte');
  });

  it('has no letter-by-letter reading for Chinese characters', () => {
    expect(scriptFor('zh')?.letters).toHaveLength(0);
    expect(transliterate('zh', '中文')).toBe('');
  });

  it('marks Arabic and Persian as right-to-left', () => {
    expect(scriptDirection('ar')).toBe('rtl');
    expect(scriptDirection('fa')).toBe('rtl');
    expect(scriptDirection('ja')).toBe('ltr');
    expect(scriptDirection('de')).toBe('ltr');
    expect(scriptFor('ar')?.direction).toBe('rtl');
  });

  it('keeps right-to-left words in their logical order when transliterating', () => {
    // The reading follows the letters as written (first letter first), never the visual
    // right-to-left direction, so it must not come out reversed.
    expect(transliterate('ar', 'سلام')).toBe('slam');
    expect(transliterate('ar', 'مرحبا')).toBe('mrḥba');
    expect(transliterate('fa', 'چای')).toBe('chay');
    expect(scriptDirection('ar')).toBe('rtl');
  });

  it('reads a decomposed word like its composed (NFC) spelling', () => {
    // A base letter plus a combining accent must not leave the accent in the reading.
    expect(transliterate('el', 'α\u0301')).toBe(transliterate('el', 'ά'));
    expect(transliterate('ru', 'е\u0308ж')).toBe(transliterate('ru', 'ёж'));
    expect(transliterate('el', 'α\u0301')).toBe('a');
    expect(transliterate('ru', 'е\u0308ж')).toBe('yozh');
  });

  it('keeps the shape of the word and letters it does not know', () => {
    expect(transliterate('uk', 'ДИМ')).toBe('DYM');
    expect(transliterate('uk', 'кафе!')).toBe('kafe!');
  });

  it('answers nothing for Latin-script languages', () => {
    expect(transliterate('en', 'house')).toBe('');
  });
});

describe('playable languages', () => {
  it('gives every playable language a native label', () => {
    for (const { code, label } of playableLanguages) {
      expect(label.trim(), code).not.toBe('');
    }
    expect(playableLanguages.map(({ code }) => code)).toEqual([
      'de',
      'en',
      'fr',
      'it',
      'es',
      'pt',
      'uk',
      'ru',
      'el',
      'ar',
      'fa',
      'ja',
      'zh',
    ]);
  });
});
