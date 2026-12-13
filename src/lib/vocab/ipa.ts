import type { Language } from '#lib/data/vocabulary.js';

// Approximate grapheme-to-phoneme transcription used only to give learners a rough
// pronunciation hint next to a word. These are heuristic rule sets, not a full
// phonological analyser, so they won't always match a dictionary's IPA exactly.

type Rule = [RegExp, string];

function applyRules(word: string, multiCharRules: Rule[], singleCharMap: Record<string, string>): string {
  let working = word;
  const placeholderIpa: string[] = [];
  multiCharRules.forEach(([pattern, ipa], index) => {
    const placeholder = String.fromCodePoint(0xe000 + index);
    working = working.replace(pattern, placeholder);
    placeholderIpa[index] = ipa;
  });
  const mapped = [...working]
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (code >= 0xe000 && code < 0xe000 + placeholderIpa.length) return placeholderIpa[code - 0xe000];
      return singleCharMap[char] ?? char;
    })
    .join('');
  return mapped;
}

function germanIpa(word: string): string {
  const multiCharRules: Rule[] = [
    [/tsch/g, 'tʃ'],
    [/sch/g, 'ʃ'],
    [/chs/g, 'ks'],
    [/ck/g, 'k'],
    [/pf/g, 'pf'],
    [/ph/g, 'f'],
    [/th/g, 't'],
    [/qu/g, 'kv'],
    [/ng/g, 'ŋ'],
    [/nk/g, 'ŋk'],
    [/ie/g, 'iː'],
    [/ei/g, 'aɪ'],
    [/ai/g, 'aɪ'],
    [/äu/g, 'ɔʏ'],
    [/eu/g, 'ɔʏ'],
    [/au/g, 'aʊ'],
    [/aa/g, 'aː'],
    [/ee/g, 'eː'],
    [/oo/g, 'oː'],
    [/(?<=[aou])h/g, 'ː'],
    [/(?<=[aou])ch/g, 'x'],
    [/ch/g, 'ç'],
    [/ß/g, 's'],
    [/^s(?=[aeiouäöü])/g, 'z'],
    [/v/g, 'f'],
    [/w/g, 'v'],
    [/z/g, 'ts'],
    [/ä/g, 'ɛ'],
    [/ö/g, 'ø'],
    [/ü/g, 'y'],
    [/c(?=[eiäöü])/g, 'ts'],
    [/r$/g, 'ɐ'],
    [/r/g, 'ʁ'],
  ];
  const singleCharMap: Record<string, string> = { j: 'j', c: 'k', y: 'y' };
  return applyRules(word, multiCharRules, singleCharMap);
}

function englishIpa(word: string): string {
  const multiCharRules: Rule[] = [
    [/tion/g, 'ʃən'],
    [/sion/g, 'ʒən'],
    [/igh/g, 'aɪ'],
    [/ough/g, 'ʌf'],
    [/augh/g, 'ɔː'],
    [/eigh/g, 'eɪ'],
    [/ee/g, 'iː'],
    [/oo/g, 'uː'],
    [/ea/g, 'iː'],
    [/ay/g, 'eɪ'],
    [/ai/g, 'eɪ'],
    [/oa/g, 'oʊ'],
    [/ow/g, 'oʊ'],
    [/ou/g, 'aʊ'],
    [/wh/g, 'w'],
    [/th/g, 'θ'],
    [/sh/g, 'ʃ'],
    [/ch/g, 'tʃ'],
    [/ph/g, 'f'],
    [/ck/g, 'k'],
    [/ng/g, 'ŋ'],
    [/qu/g, 'kw'],
    [/g(?=[eiy])/g, 'dʒ'],
    [/c(?=[eiy])/g, 's'],
    [/j/g, 'dʒ'],
    [/x/g, 'ks'],
    [/a/g, 'æ'],
    [/e$/g, ''],
    [/e/g, 'ɛ'],
    [/i/g, 'ɪ'],
    [/o/g, 'ɒ'],
    [/u/g, 'ʌ'],
    [/y/g, 'ɪ'],
  ];
  return applyRules(word, multiCharRules, {});
}

function frenchIpa(word: string): string {
  const multiCharRules: Rule[] = [
    [/eau/g, 'o'],
    [/eu/g, 'ø'],
    [/au/g, 'o'],
    [/ou/g, 'u'],
    [/oi/g, 'wa'],
    [/ille/g, 'ij'],
    [/gn/g, 'ɲ'],
    [/ch/g, 'ʃ'],
    [/qu/g, 'k'],
    [/ain|ein/g, 'ɛ̃'],
    [/ai|ei/g, 'ɛ'],
    [/an|en/g, 'ɑ̃'],
    [/on/g, 'ɔ̃'],
    [/un/g, 'œ̃'],
    [/in/g, 'ɛ̃'],
    [/ç/g, 's'],
    [/é/g, 'e'],
    [/è|ê/g, 'ɛ'],
    [/ô/g, 'o'],
    [/h/g, ''],
    [/[sdtxz]$/g, ''],
    [/e$/g, ''],
    [/g(?=[eiy])/g, 'ʒ'],
    [/c(?=[eiy])/g, 's'],
    [/j/g, 'ʒ'],
    [/r/g, 'ʁ'],
  ];
  return applyRules(word, multiCharRules, {});
}

function italianIpa(word: string): string {
  const multiCharRules: Rule[] = [
    [/gli/g, 'ʎi'],
    [/gn/g, 'ɲ'],
    [/sch(?=[ei])/g, 'sk'],
    [/sc(?=[ei])/g, 'ʃ'],
    [/ch/g, 'k'],
    [/gh/g, 'g'],
    [/gi(?=[aeou])/g, 'dʒ'],
    [/g(?=[ei])/g, 'dʒ'],
    [/ci(?=[aeou])/g, 'tʃ'],
    [/c(?=[ei])/g, 'tʃ'],
    [/zz|z/g, 'ts'],
    [/qu/g, 'kw'],
  ];
  return applyRules(word, multiCharRules, {});
}

function spanishIpa(word: string): string {
  const multiCharRules: Rule[] = [
    [/ch/g, 'tʃ'],
    [/ll/g, 'ʎ'],
    [/rr/g, 'r'],
    [/ñ/g, 'ɲ'],
    [/gü/g, 'gw'],
    [/gu(?=[ei])/g, 'g'],
    [/qu/g, 'k'],
    [/j/g, 'x'],
    [/g(?=[ei])/g, 'x'],
    [/z/g, 'θ'],
    [/c(?=[ei])/g, 'θ'],
    [/v/g, 'b'],
    [/h/g, ''],
    [/^r/g, 'r'],
    [/r/g, 'ɾ'],
  ];
  return applyRules(word, multiCharRules, {});
}

function portugueseIpa(word: string): string {
  const multiCharRules: Rule[] = [
    [/lh/g, 'ʎ'],
    [/nh/g, 'ɲ'],
    [/ch/g, 'ʃ'],
    [/ão/g, 'ɐ̃w̃'],
    [/õe/g, 'õj'],
    [/qu(?=[ei])/g, 'k'],
    [/gu(?=[ei])/g, 'g'],
    [/ç/g, 's'],
    [/j/g, 'ʒ'],
    [/g(?=[ei])/g, 'ʒ'],
    [/rr/g, 'ʁ'],
    [/^r/g, 'ʁ'],
    [/s(?=[aeiouáéíóúâêîôû])/g, 'z'],
  ];
  return applyRules(word, multiCharRules, {});
}

function ukrainianIpa(word: string): string {
  const singleCharMap: Record<string, string> = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'ɦ',
    ґ: 'g',
    д: 'd',
    е: 'e',
    є: 'je',
    ж: 'ʒ',
    з: 'z',
    и: 'ɪ',
    і: 'i',
    ї: 'ji',
    й: 'j',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'x',
    ц: 'ts',
    ч: 'tʃ',
    ш: 'ʃ',
    ю: 'ju',
    я: 'ja',
    ь: 'ʲ',
    "'": '',
  };
  const multiCharRules: Rule[] = [[/щ/g, 'ʃtʃ']];
  return applyRules(word, multiCharRules, singleCharMap);
}

function russianIpa(word: string): string {
  // Russian stress is not written, so the vowel reduction of unstressed syllables
  // (аканье/иканье) is not modelled: every vowel keeps its full value.
  const multiCharRules: Rule[] = [
    [/дж/g, 'dʐ'],
    [/ого$/g, 'ovə'],
    // A soft vowel palatalises the preceding consonant; elsewhere it has a /j/ onset.
    [/(?<=[бвгдзклмнпрстфх])я/g, 'ʲa'],
    [/(?<=[бвгдзклмнпрстфх])е/g, 'ʲe'],
    [/(?<=[бвгдзклмнпрстфх])ё/g, 'ʲo'],
    [/(?<=[бвгдзклмнпрстфх])ю/g, 'ʲu'],
    [/(?<=[бвгдзклмнпрстфх])и/g, 'ʲi'],
  ];
  const singleCharMap: Record<string, string> = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'je',
    ё: 'jo',
    ж: 'ʐ',
    з: 'z',
    и: 'i',
    й: 'j',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'x',
    ц: 'ts',
    ч: 'tɕ',
    ш: 'ʂ',
    щ: 'ɕː',
    ъ: '',
    ы: 'ɨ',
    ь: 'ʲ',
    э: 'ɛ',
    ю: 'ju',
    я: 'ja',
  };
  return applyRules(word, multiCharRules, singleCharMap);
}

function greekIpa(word: string): string {
  // Modern Greek. Vowel digraphs first, then consonant digraphs. The voiced/voiceless
  // split of αυ/ευ is not conditioned on the following sound, and the palatal
  // allophones of γ/κ/χ before front vowels are not modelled.
  const multiCharRules: Rule[] = [
    [/ου/g, 'u'],
    [/αι/g, 'e'],
    [/ει/g, 'i'],
    [/οι/g, 'i'],
    [/υι/g, 'i'],
    [/αυ/g, 'av'],
    [/ευ/g, 'ev'],
    [/ηυ/g, 'iv'],
    [/γγ/g, 'ŋg'],
    [/γκ/g, 'g'],
    [/ντ/g, 'd'],
    [/μπ/g, 'b'],
    [/τσ/g, 'ts'],
    [/τζ/g, 'dz'],
    [/γχ/g, 'ŋx'],
  ];
  const singleCharMap: Record<string, string> = {
    α: 'a',
    ά: 'a',
    β: 'v',
    γ: 'ɣ',
    δ: 'ð',
    ε: 'e',
    έ: 'e',
    ζ: 'z',
    η: 'i',
    ή: 'i',
    θ: 'θ',
    ι: 'i',
    ί: 'i',
    ϊ: 'i',
    ΐ: 'i',
    κ: 'k',
    λ: 'l',
    μ: 'm',
    ν: 'n',
    ξ: 'ks',
    ο: 'o',
    ό: 'o',
    π: 'p',
    ρ: 'r',
    σ: 's',
    ς: 's',
    τ: 't',
    υ: 'i',
    ύ: 'i',
    ϋ: 'i',
    ΰ: 'i',
    φ: 'f',
    χ: 'x',
    ψ: 'ps',
    ω: 'o',
    ώ: 'o',
  };
  return applyRules(word, multiCharRules, singleCharMap);
}

function arabicIpa(word: string): string {
  // Arabic script is an abjad: the short vowels (harakat) are usually not written and
  // many letters have context-dependent sounds, so this reads the consonant skeleton
  // plus the long vowels the letters carry - consonants keep their citation value
  // (e.g. و = w, ي = j even where they spell uː/iː). The sun-letter assimilation of
  // the definite article (ال + ش → aʃʃ) is ignored; it is always read as al.
  const multiCharRules: Rule[] = [
    [/[\u064b-\u0652\u0670\u0640]/g, ''],
    [/لا/g, 'laː'],
    [/^ال/g, 'al'],
  ];
  const singleCharMap: Record<string, string> = {
    ء: 'ʔ',
    آ: 'ʔaː',
    أ: 'ʔ',
    إ: 'ʔ',
    ؤ: 'ʔ',
    ئ: 'ʔ',
    ا: 'aː',
    ب: 'b',
    ت: 't',
    ث: 'θ',
    ج: 'dʒ',
    ح: 'ħ',
    خ: 'x',
    د: 'd',
    ذ: 'ð',
    ر: 'r',
    ز: 'z',
    س: 's',
    ش: 'ʃ',
    ص: 'sˤ',
    ض: 'dˤ',
    ط: 'tˤ',
    ظ: 'ðˤ',
    ع: 'ʕ',
    غ: 'ɣ',
    ف: 'f',
    ق: 'q',
    ك: 'k',
    ل: 'l',
    م: 'm',
    ن: 'n',
    ه: 'h',
    و: 'w',
    ي: 'j',
    ى: 'aː',
    ة: 'a',
  };
  return applyRules(word, multiCharRules, singleCharMap);
}

function persianIpa(word: string): string {
  // Persian writes the long vowels but not the short ones, and و/ی double as
  // consonants. The reading is positional: و is v word-initially and uː elsewhere,
  // ی is j word-initially and iː elsewhere - which is wrong for e.g. ولی (vali) -
  // and final ه is always read h, although it often spells -e.
  const multiCharRules: Rule[] = [
    [/[\u064b-\u0652\u0670\u0640]/g, ''],
    [/^و/g, 'v'],
    [/خوا/g, 'xɒː'],
    [/و/g, 'uː'],
    [/^ی/g, 'j'],
    [/ی/g, 'iː'],
  ];
  const singleCharMap: Record<string, string> = {
    ا: 'ɒː',
    آ: 'ɒː',
    ب: 'b',
    پ: 'p',
    ت: 't',
    ث: 's',
    ج: 'dʒ',
    چ: 'tʃ',
    ح: 'h',
    خ: 'x',
    د: 'd',
    ذ: 'z',
    ر: 'r',
    ز: 'z',
    ژ: 'ʒ',
    س: 's',
    ش: 'ʃ',
    ص: 's',
    ض: 'z',
    ط: 't',
    ظ: 'z',
    ع: 'ʔ',
    غ: 'ɣ',
    ف: 'f',
    ق: 'ɢ',
    ک: 'k',
    گ: 'g',
    ل: 'l',
    م: 'm',
    ن: 'n',
    ه: 'h',
    ء: 'ʔ',
    أ: 'ʔ',
    إ: 'ʔ',
    ؤ: 'ʔ',
    ئ: 'ʔ',
    ة: 'h',
    ى: 'ɒː',
    ۀ: 'e',
  };
  return applyRules(word, multiCharRules, singleCharMap);
}

function japaneseIpa(word: string): string {
  // Katakana are folded onto hiragana (same shapes, offset by 0x60) so one kana table
  // covers both scripts. Kanji is left untouched: its reading is lexical, not spelled.
  const hiragana = word.replace(/[\u30a1-\u30f6]/g, (char) => String.fromCodePoint((char.codePointAt(0) ?? 0) - 0x60));
  const multiCharRules: Rule[] = [
    // ん assimilates to a following nasal or velar, before the kana get merged.
    [/ん(?=[まみむめもばびぶべぼぱぴぷぺぽ])/g, 'm'],
    [/ん(?=[かきくけこがぎぐげご])/g, 'ŋ'],
    [/きゃ/g, 'kja'],
    [/きゅ/g, 'kjɯ'],
    [/きょ/g, 'kjo'],
    [/しゃ/g, 'ɕa'],
    [/しゅ/g, 'ɕɯ'],
    [/しょ/g, 'ɕo'],
    [/ちゃ/g, 'tɕa'],
    [/ちゅ/g, 'tɕɯ'],
    [/ちょ/g, 'tɕo'],
    [/にゃ/g, 'ɲa'],
    [/にゅ/g, 'ɲɯ'],
    [/にょ/g, 'ɲo'],
    [/ひゃ/g, 'ça'],
    [/ひゅ/g, 'çɯ'],
    [/ひょ/g, 'ço'],
    [/みゃ/g, 'mja'],
    [/みゅ/g, 'mjɯ'],
    [/みょ/g, 'mjo'],
    [/りゃ/g, 'ɾja'],
    [/りゅ/g, 'ɾjɯ'],
    [/りょ/g, 'ɾjo'],
    [/ぎゃ/g, 'gja'],
    [/ぎゅ/g, 'gjɯ'],
    [/ぎょ/g, 'gjo'],
    [/じゃ/g, 'dʑa'],
    [/じゅ/g, 'dʑɯ'],
    [/じょ/g, 'dʑo'],
    [/ぢゃ/g, 'dʑa'],
    [/ぢゅ/g, 'dʑɯ'],
    [/ぢょ/g, 'dʑo'],
    [/びゃ/g, 'bja'],
    [/びゅ/g, 'bjɯ'],
    [/びょ/g, 'bjo'],
    [/ぴゃ/g, 'pja'],
    [/ぴゅ/g, 'pjɯ'],
    [/ぴょ/g, 'pjo'],
  ];
  const singleCharMap: Record<string, string> = {
    あ: 'a',
    い: 'i',
    う: 'ɯ',
    え: 'e',
    お: 'o',
    か: 'ka',
    き: 'ki',
    く: 'kɯ',
    け: 'ke',
    こ: 'ko',
    さ: 'sa',
    し: 'ɕi',
    す: 'sɯ',
    せ: 'se',
    そ: 'so',
    た: 'ta',
    ち: 'tɕi',
    つ: 'tsɯ',
    て: 'te',
    と: 'to',
    な: 'na',
    に: 'ɲi',
    ぬ: 'nɯ',
    ね: 'ne',
    の: 'no',
    は: 'ha',
    ひ: 'çi',
    ふ: 'ɸɯ',
    へ: 'he',
    ほ: 'ho',
    ま: 'ma',
    み: 'mi',
    む: 'mɯ',
    め: 'me',
    も: 'mo',
    や: 'ja',
    ゆ: 'jɯ',
    よ: 'jo',
    ら: 'ɾa',
    り: 'ɾi',
    る: 'ɾɯ',
    れ: 'ɾe',
    ろ: 'ɾo',
    わ: 'wa',
    ゐ: 'i',
    ゑ: 'e',
    を: 'o',
    ん: 'n',
    が: 'ga',
    ぎ: 'gi',
    ぐ: 'gɯ',
    げ: 'ge',
    ご: 'go',
    ざ: 'za',
    じ: 'dʑi',
    ず: 'zɯ',
    ぜ: 'ze',
    ぞ: 'zo',
    だ: 'da',
    ぢ: 'dʑi',
    づ: 'zɯ',
    で: 'de',
    ど: 'do',
    ば: 'ba',
    び: 'bi',
    ぶ: 'bɯ',
    べ: 'be',
    ぼ: 'bo',
    ぱ: 'pa',
    ぴ: 'pi',
    ぷ: 'pɯ',
    ぺ: 'pe',
    ぽ: 'po',
    ゔ: 'vɯ',
    っ: 'Q',
    ー: 'ː',
    ぁ: 'a',
    ぃ: 'i',
    ぅ: 'ɯ',
    ぇ: 'e',
    ぉ: 'o',
    ゃ: 'ja',
    ゅ: 'jɯ',
    ょ: 'jo',
  };
  const mapped = applyRules(hiragana, multiCharRules, singleCharMap);
  // っ is kept as a marker until the next sound is known, then doubles its consonant.
  return mapped.replace(/Q([kɡŋtdnɲɾsbzɕʑçɸmhpjwbv])/g, '$1$1').replace(/Q/g, '');
}

function chineseIpa(word: string): string {
  // Mandarin is written with characters whose reading is lexical: there is no
  // grapheme-to-phoneme rule that turns 漢 into hàn without a dictionary, so Han
  // characters are passed through unchanged. Latin pinyin that is already typed in
  // is kept, only its tone marks are dropped - they are diacritics, not sounds.
  return word
    .normalize('NFD')
    .replace(/[\u0300\u0301\u0304\u030c]/g, '')
    .normalize('NFC');
}

// Languages with a hand-written transcriber; anything else falls back to the plain word
// (see transcribeToIpa), which still matches exact spellings.
const transcribers: Partial<Record<Language, (word: string) => string>> = {
  de: germanIpa,
  en: englishIpa,
  fr: frenchIpa,
  it: italianIpa,
  es: spanishIpa,
  pt: portugueseIpa,
  uk: ukrainianIpa,
  ru: russianIpa,
  el: greekIpa,
  ar: arabicIpa,
  fa: persianIpa,
  ja: japaneseIpa,
  zh: chineseIpa,
};

export function transcribeToIpa(word: string, language: Language): string {
  const trimmed = word.trim();
  if (!trimmed) return '';
  const transcriber = transcribers[language] ?? ((value: string) => value);
  // NFC so a base letter with a combining accent matches the rules written for the composed form.
  return transcriber(trimmed.normalize('NFC').toLocaleLowerCase());
}
