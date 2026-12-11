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

describe('Russian sounds', () => {
  it('reads the Cyrillic letters', () => {
    expect(transcribeToIpa('шум', 'ru')).toBe('ʂum');
    expect(transcribeToIpa('щи', 'ru')).toBe('ɕːi');
    expect(transcribeToIpa('чай', 'ru')).toBe('tɕaj');
  });

  it('palatalises a consonant before a soft vowel and marks the soft sign', () => {
    expect(transcribeToIpa('привет', 'ru')).toBe('prʲivʲet');
    expect(transcribeToIpa('день', 'ru')).toBe('dʲenʲ');
  });

  it('reads the genitive ending -ого as -ovə', () => {
    expect(transcribeToIpa('красного', 'ru')).toBe('krasnovə');
  });
});

describe('Greek sounds', () => {
  it('reads the alphabet', () => {
    expect(transcribeToIpa('καλημέρα', 'el')).toBe('kalimera');
    expect(transcribeToIpa('ψυχή', 'el')).toBe('psixi');
  });

  it('merges the vowel digraphs', () => {
    expect(transcribeToIpa('ουρανός', 'el')).toBe('uranos');
    expect(transcribeToIpa('τσάι', 'el')).toBe('tsai');
  });

  it('reads the consonant digraphs as one sound', () => {
    expect(transcribeToIpa('μπαμπάς', 'el')).toBe('babas');
    expect(transcribeToIpa('ευχαριστώ', 'el')).toBe('evxaristo');
  });
});

describe('Arabic sounds', () => {
  it('reads the consonant letters and the long vowels', () => {
    expect(transcribeToIpa('كتاب', 'ar')).toBe('ktaːb');
    expect(transcribeToIpa('سلام', 'ar')).toBe('slaːm');
    expect(transcribeToIpa('مصر', 'ar')).toBe('msˤr');
  });

  it('ignores harakat, since they are optional marks', () => {
    expect(transcribeToIpa('كَتَبَ', 'ar')).toBe(transcribeToIpa('كتب', 'ar'));
    expect(transcribeToIpa('كتب', 'ar')).toBe('ktb');
  });

  it('reads a leading definite article as al, without sun-letter assimilation', () => {
    expect(transcribeToIpa('الشمس', 'ar')).toBe('alʃms');
  });
});

describe('Persian sounds', () => {
  it('reads the long vowels the letters carry', () => {
    expect(transcribeToIpa('شیر', 'fa')).toBe('ʃiːr');
    expect(transcribeToIpa('دو', 'fa')).toBe('duː');
    expect(transcribeToIpa('خواب', 'fa')).toBe('xɒːb');
  });

  it('reads و as a consonant at the start and as uː elsewhere', () => {
    expect(transcribeToIpa('وطن', 'fa').startsWith('v')).toBe(true);
    expect(transcribeToIpa('نور', 'fa')).toContain('uː');
  });

  it('leaves the short vowels out, as the script does', () => {
    expect(transcribeToIpa('پدر', 'fa')).toBe('pdr');
    expect(transcribeToIpa('پژگچ', 'fa')).toBe('pʒgtʃ');
  });
});

describe('Japanese sounds', () => {
  it('reads hiragana', () => {
    expect(transcribeToIpa('こんにちは', 'ja')).toBe('konɲitɕiha');
    expect(transcribeToIpa('しちつふじ', 'ja')).toBe('ɕitɕitsɯɸɯdʑi');
  });

  it('merges the small kana into one sound', () => {
    expect(transcribeToIpa('きゃく', 'ja')).toBe('kjakɯ');
  });

  it('folds katakana onto hiragana and keeps the long-vowel mark', () => {
    expect(transcribeToIpa('コーヒー', 'ja')).toBe('koːçiː');
  });

  it('doubles the consonant after っ and assimilates ん', () => {
    expect(transcribeToIpa('がっこう', 'ja')).toBe('gakkoɯ');
    expect(transcribeToIpa('まんが', 'ja')).toBe('maŋga');
  });

  it('passes kanji through unchanged', () => {
    expect(transcribeToIpa('日本語', 'ja')).toBe('日本語');
    expect(transcribeToIpa('漢字かな', 'ja')).toBe('漢字kana');
  });
});

describe('Chinese sounds', () => {
  it('passes Han characters through, because their reading is not spelled', () => {
    expect(transcribeToIpa('你好', 'zh')).toBe('你好');
  });

  it('keeps typed pinyin and drops only the tone marks', () => {
    expect(transcribeToIpa('nǐ hǎo', 'zh')).toBe('ni hao');
    expect(transcribeToIpa('zhōngguó', 'zh')).toBe('zhongguo');
    expect(transcribeToIpa('lǜ', 'zh')).toBe('lü');
    expect(transcribeToIpa('中国的zhōngguó', 'zh')).toBe('中国的zhongguo');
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
