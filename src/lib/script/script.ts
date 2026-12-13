// The writing systems behind the playable languages. Latin-script languages have no entry, so a
// word is shown exactly as it is written; the others list their letters with the Latin sound each
// one stands for. The table drives two things: the script mode's letter cards, and the small
// transliteration that sits under a word wherever the app shows it.
import type { Language } from '#lib/data/vocabulary.js';

export type ScriptLetter = { letter: string; latin: string; name?: string; geminate?: boolean };
export type ScriptInfo = { direction: 'ltr' | 'rtl'; letters: readonly ScriptLetter[] };

// The Ukrainian alphabet in its usual order, with the national romanisation. A letter's name is
// what it is called aloud ("be", not "b"), ready for the day the mode speaks the alphabet.
const UKRAINIAN: ScriptInfo = {
  direction: 'ltr',
  letters: [
    { letter: 'А', latin: 'a', name: 'а' },
    { letter: 'Б', latin: 'b', name: 'бе' },
    { letter: 'В', latin: 'v', name: 'ве' },
    { letter: 'Г', latin: 'h', name: 'ге' },
    { letter: 'Ґ', latin: 'g', name: 'ґе' },
    { letter: 'Д', latin: 'd', name: 'де' },
    { letter: 'Е', latin: 'e', name: 'е' },
    { letter: 'Є', latin: 'ie', name: 'є' },
    { letter: 'Ж', latin: 'zh', name: 'же' },
    { letter: 'З', latin: 'z', name: 'зе' },
    { letter: 'И', latin: 'y', name: 'и' },
    { letter: 'І', latin: 'i', name: 'і' },
    { letter: 'Ї', latin: 'yi', name: 'ї' },
    { letter: 'Й', latin: 'y', name: 'йот' },
    { letter: 'К', latin: 'k', name: 'ка' },
    { letter: 'Л', latin: 'l', name: 'ел' },
    { letter: 'М', latin: 'm', name: 'ем' },
    { letter: 'Н', latin: 'n', name: 'ен' },
    { letter: 'О', latin: 'o', name: 'о' },
    { letter: 'П', latin: 'p', name: 'пе' },
    { letter: 'Р', latin: 'r', name: 'ер' },
    { letter: 'С', latin: 's', name: 'ес' },
    { letter: 'Т', latin: 't', name: 'те' },
    { letter: 'У', latin: 'u', name: 'у' },
    { letter: 'Ф', latin: 'f', name: 'еф' },
    { letter: 'Х', latin: 'kh', name: 'ха' },
    { letter: 'Ц', latin: 'ts', name: 'це' },
    { letter: 'Ч', latin: 'ch', name: 'че' },
    { letter: 'Ш', latin: 'sh', name: 'ша' },
    { letter: 'Щ', latin: 'shch', name: 'ща' },
    { letter: 'Ь', latin: '’', name: 'м’який знак' },
    { letter: 'Ю', latin: 'iu', name: 'ю' },
    { letter: 'Я', latin: 'ia', name: 'я' },
  ],
};

// The Russian alphabet in order, with the practical (BGN/PCGN-style) romanisation: х is kh, ц is
// ts, щ is shch, and the hard and soft signs have no sound of their own. Й and Ы share "y", and Е
// and Э share "e" - the quiz never offers such twins next to each other.
const RUSSIAN: ScriptInfo = {
  direction: 'ltr',
  letters: [
    { letter: 'А', latin: 'a', name: 'а' },
    { letter: 'Б', latin: 'b', name: 'бэ' },
    { letter: 'В', latin: 'v', name: 'вэ' },
    { letter: 'Г', latin: 'g', name: 'гэ' },
    { letter: 'Д', latin: 'd', name: 'дэ' },
    { letter: 'Е', latin: 'e', name: 'е' },
    { letter: 'Ё', latin: 'yo', name: 'ё' },
    { letter: 'Ж', latin: 'zh', name: 'жэ' },
    { letter: 'З', latin: 'z', name: 'зэ' },
    { letter: 'И', latin: 'i', name: 'и' },
    { letter: 'Й', latin: 'y', name: 'и краткое' },
    { letter: 'К', latin: 'k', name: 'ка' },
    { letter: 'Л', latin: 'l', name: 'эль' },
    { letter: 'М', latin: 'm', name: 'эм' },
    { letter: 'Н', latin: 'n', name: 'эн' },
    { letter: 'О', latin: 'o', name: 'о' },
    { letter: 'П', latin: 'p', name: 'пэ' },
    { letter: 'Р', latin: 'r', name: 'эр' },
    { letter: 'С', latin: 's', name: 'эс' },
    { letter: 'Т', latin: 't', name: 'тэ' },
    { letter: 'У', latin: 'u', name: 'у' },
    { letter: 'Ф', latin: 'f', name: 'эф' },
    { letter: 'Х', latin: 'kh', name: 'ха' },
    { letter: 'Ц', latin: 'ts', name: 'цэ' },
    { letter: 'Ч', latin: 'ch', name: 'че' },
    { letter: 'Ш', latin: 'sh', name: 'ша' },
    { letter: 'Щ', latin: 'shch', name: 'ща' },
    { letter: 'Ъ', latin: '', name: 'твёрдый знак' },
    { letter: 'Ы', latin: 'y', name: 'ы' },
    { letter: 'Ь', latin: '’', name: 'мягкий знак' },
    { letter: 'Э', latin: 'e', name: 'э' },
    { letter: 'Ю', latin: 'yu', name: 'ю' },
    { letter: 'Я', latin: 'ya', name: 'я' },
  ],
};

// The Greek alphabet in order with the standard (ELOT-style) transliteration: β is v, η and ι are
// both i, θ is th, χ is ch. The final sigma and the tonos forms are listed after the 24 letters so
// accented words still read; matching is case-insensitive, so only one case per letter is needed.
const GREEK: ScriptInfo = {
  direction: 'ltr',
  letters: [
    { letter: 'Α', latin: 'a', name: 'άλφα' },
    { letter: 'Β', latin: 'v', name: 'βήτα' },
    { letter: 'Γ', latin: 'g', name: 'γάμα' },
    { letter: 'Δ', latin: 'd', name: 'δέλτα' },
    { letter: 'Ε', latin: 'e', name: 'έψιλον' },
    { letter: 'Ζ', latin: 'z', name: 'ζήτα' },
    { letter: 'Η', latin: 'i', name: 'ήτα' },
    { letter: 'Θ', latin: 'th', name: 'θήτα' },
    { letter: 'Ι', latin: 'i', name: 'ιώτα' },
    { letter: 'Κ', latin: 'k', name: 'κάπα' },
    { letter: 'Λ', latin: 'l', name: 'λάμδα' },
    { letter: 'Μ', latin: 'm', name: 'μι' },
    { letter: 'Ν', latin: 'n', name: 'νι' },
    { letter: 'Ξ', latin: 'x', name: 'ξι' },
    { letter: 'Ο', latin: 'o', name: 'όμικρον' },
    { letter: 'Π', latin: 'p', name: 'πι' },
    { letter: 'Ρ', latin: 'r', name: 'ρο' },
    { letter: 'Σ', latin: 's', name: 'σίγμα' },
    { letter: 'Τ', latin: 't', name: 'ταυ' },
    { letter: 'Υ', latin: 'y', name: 'ύψιλον' },
    { letter: 'Φ', latin: 'f', name: 'φι' },
    { letter: 'Χ', latin: 'ch', name: 'χι' },
    { letter: 'Ψ', latin: 'ps', name: 'ψι' },
    { letter: 'Ω', latin: 'o', name: 'ωμέγα' },
    { letter: 'ς', latin: 's', name: 'τελικό σίγμα' },
    { letter: 'Ά', latin: 'a' },
    { letter: 'Έ', latin: 'e' },
    { letter: 'Ή', latin: 'i' },
    { letter: 'Ί', latin: 'i' },
    { letter: 'Ό', latin: 'o' },
    { letter: 'Ύ', latin: 'y' },
    { letter: 'Ώ', latin: 'o' },
    { letter: 'Ϊ', latin: 'i' },
    { letter: 'Ϋ', latin: 'y' },
  ],
};

// The Arabic alphabet in the hijāʾī order with a common Latin transliteration: emphatics carry a
// dot (ṣ ḍ ṭ ẓ), ح is ḥ (while ه stays h), ع is ʿ. The hamza forms and the tāʾ marbūṭa follow the
// 28 letters; short vowels are not listed, as unvocalised words do not carry them.
const ARABIC: ScriptInfo = {
  direction: 'rtl',
  letters: [
    { letter: 'ا', latin: 'a' },
    { letter: 'ب', latin: 'b' },
    { letter: 'ت', latin: 't' },
    { letter: 'ث', latin: 'th' },
    { letter: 'ج', latin: 'j' },
    { letter: 'ح', latin: 'ḥ' },
    { letter: 'خ', latin: 'kh' },
    { letter: 'د', latin: 'd' },
    { letter: 'ذ', latin: 'dh' },
    { letter: 'ر', latin: 'r' },
    { letter: 'ز', latin: 'z' },
    { letter: 'س', latin: 's' },
    { letter: 'ش', latin: 'sh' },
    { letter: 'ص', latin: 'ṣ' },
    { letter: 'ض', latin: 'ḍ' },
    { letter: 'ط', latin: 'ṭ' },
    { letter: 'ظ', latin: 'ẓ' },
    { letter: 'ع', latin: 'ʿ' },
    { letter: 'غ', latin: 'gh' },
    { letter: 'ف', latin: 'f' },
    { letter: 'ق', latin: 'q' },
    { letter: 'ك', latin: 'k' },
    { letter: 'ل', latin: 'l' },
    { letter: 'م', latin: 'm' },
    { letter: 'ن', latin: 'n' },
    { letter: 'ه', latin: 'h' },
    { letter: 'و', latin: 'w' },
    { letter: 'ي', latin: 'y' },
    { letter: 'ء', latin: 'ʾ' },
    { letter: 'أ', latin: 'a' },
    { letter: 'إ', latin: 'i' },
    { letter: 'آ', latin: 'ā' },
    { letter: 'ؤ', latin: 'u' },
    { letter: 'ئ', latin: 'i' },
    { letter: 'ة', latin: 'a' },
    { letter: 'ى', latin: 'a' },
  ],
};

// The Persian alphabet as taught in Iran (32 letters) with a common transliteration. The four
// Persian-only letters پ چ ژ گ are included; Arabic-only letters Persian does not use as letters
// (ة, ى, and the Arabic forms ك and ي) are left out. آ is a variant of ا and is listed next to it.
// و is read v and ی y, the letter values; short vowels are not written in ordinary Persian text.
const PERSIAN: ScriptInfo = {
  direction: 'rtl',
  letters: [
    { letter: 'ا', latin: 'a' },
    { letter: 'آ', latin: 'ā' },
    { letter: 'ب', latin: 'b' },
    { letter: 'پ', latin: 'p' },
    { letter: 'ت', latin: 't' },
    { letter: 'ث', latin: 's' },
    { letter: 'ج', latin: 'j' },
    { letter: 'چ', latin: 'ch' },
    { letter: 'ح', latin: 'h' },
    { letter: 'خ', latin: 'kh' },
    { letter: 'د', latin: 'd' },
    { letter: 'ذ', latin: 'z' },
    { letter: 'ر', latin: 'r' },
    { letter: 'ز', latin: 'z' },
    { letter: 'ژ', latin: 'zh' },
    { letter: 'س', latin: 's' },
    { letter: 'ش', latin: 'sh' },
    { letter: 'ص', latin: 's' },
    { letter: 'ض', latin: 'z' },
    { letter: 'ط', latin: 't' },
    { letter: 'ظ', latin: 'z' },
    { letter: 'ع', latin: 'ʿ' },
    { letter: 'غ', latin: 'gh' },
    { letter: 'ف', latin: 'f' },
    { letter: 'ق', latin: 'q' },
    { letter: 'ک', latin: 'k' },
    { letter: 'گ', latin: 'g' },
    { letter: 'ل', latin: 'l' },
    { letter: 'م', latin: 'm' },
    { letter: 'ن', latin: 'n' },
    { letter: 'و', latin: 'v' },
    { letter: 'ه', latin: 'h' },
    { letter: 'ی', latin: 'y' },
  ],
};

// Kana are written as "kana:romaji" pairs in gojūon order, one line per row. Combination kana
// (きゃ, シャ) are entries of their own: transliterate() tries the longest grapheme first, so they
// win over their two parts. っ/ッ have no sound of their own: they double the consonant after
// them (がっこう reads gakkou), which transliterate() does once it sees that consonant. ー (the
// long-vowel mark) reads as nothing, as its length depends on the vowel before it.
function kana(table: string): ScriptLetter[] {
  return table
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [letter, latin] = pair.split(':');
      const geminate = letter === 'っ' || letter === 'ッ';
      return { letter: letter!, latin: latin!, ...(geminate ? { geminate } : {}) };
    });
}

const JAPANESE: ScriptInfo = {
  direction: 'ltr',
  letters: kana(`
    あ:a い:i う:u え:e お:o
    か:ka き:ki く:ku け:ke こ:ko
    さ:sa し:shi す:su せ:se そ:so
    た:ta ち:chi つ:tsu て:te と:to
    な:na に:ni ぬ:nu ね:ne の:no
    は:ha ひ:hi ふ:fu へ:he ほ:ho
    ま:ma み:mi む:mu め:me も:mo
    や:ya ゆ:yu よ:yo
    ら:ra り:ri る:ru れ:re ろ:ro
    わ:wa を:wo ん:n
    が:ga ぎ:gi ぐ:gu げ:ge ご:go
    ざ:za じ:ji ず:zu ぜ:ze ぞ:zo
    だ:da ぢ:ji づ:zu で:de ど:do
    ば:ba び:bi ぶ:bu べ:be ぼ:bo
    ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po
    きゃ:kya きゅ:kyu きょ:kyo
    しゃ:sha しゅ:shu しょ:sho
    ちゃ:cha ちゅ:chu ちょ:cho
    にゃ:nya にゅ:nyu にょ:nyo
    ひゃ:hya ひゅ:hyu ひょ:hyo
    みゃ:mya みゅ:myu みょ:myo
    りゃ:rya りゅ:ryu りょ:ryo
    ぎゃ:gya ぎゅ:gyu ぎょ:gyo
    じゃ:ja じゅ:ju じょ:jo
    びゃ:bya びゅ:byu びょ:byo
    ぴゃ:pya ぴゅ:pyu ぴょ:pyo
    ぁ:a ぃ:i ぅ:u ぇ:e ぉ:o ゃ:ya ゅ:yu ょ:yo っ: ー:
    ア:a イ:i ウ:u エ:e オ:o
    カ:ka キ:ki ク:ku ケ:ke コ:ko
    サ:sa シ:shi ス:su セ:se ソ:so
    タ:ta チ:chi ツ:tsu テ:te ト:to
    ナ:na ニ:ni ヌ:nu ネ:ne ノ:no
    ハ:ha ヒ:hi フ:fu ヘ:he ホ:ho
    マ:ma ミ:mi ム:mu メ:me モ:mo
    ヤ:ya ユ:yu ヨ:yo
    ラ:ra リ:ri ル:ru レ:re ロ:ro
    ワ:wa ヲ:wo ン:n
    ガ:ga ギ:gi グ:gu ゲ:ge ゴ:go
    ザ:za ジ:ji ズ:zu ゼ:ze ゾ:zo
    ダ:da ヂ:ji ヅ:zu デ:de ド:do
    バ:ba ビ:bi ブ:bu ベ:be ボ:bo
    パ:pa ピ:pi プ:pu ペ:pe ポ:po
    キャ:kya キュ:kyu キョ:kyo
    シャ:sha シュ:shu ショ:sho
    チャ:cha チュ:chu チョ:cho
    ニャ:nya ニュ:nyu ニョ:nyo
    ヒャ:hya ヒュ:hyu ヒョ:hyo
    ミャ:mya ミュ:myu ミョ:myo
    リャ:rya リュ:ryu リョ:ryo
    ギャ:gya ギュ:gyu ギョ:gyo
    ジャ:ja ジュ:ju ジョ:jo
    ビャ:bya ビュ:byu ビョ:byo
    ピャ:pya ピュ:pyu ピョ:pyo
    ァ:a ィ:i ゥ:u ェ:e ォ:o ャ:ya ュ:yu ョ:yo ッ:
  `),
};

// Chinese is written in characters, not letters: there is no alphabet, and a character's reading
// (pinyin) cannot be derived from it without a dictionary. The entry therefore lists no letters,
// and transliterate() returns '' for it - no reading is shown under a Chinese word.
const CHINESE: ScriptInfo = { direction: 'ltr', letters: [] };

const scripts: Partial<Record<Language, ScriptInfo>> = {
  uk: UKRAINIAN,
  ru: RUSSIAN,
  el: GREEK,
  ar: ARABIC,
  fa: PERSIAN,
  ja: JAPANESE,
  zh: CHINESE,
};

/** A language's writing system, or undefined when it is written in Latin letters. */
export function scriptFor(language: Language): ScriptInfo | undefined {
  return scripts[language];
}

/** The writing direction to set on an element that shows `language`: right-to-left for Arabic
 * and Persian, left-to-right for every other language (Latin letters included). */
export function scriptDirection(language: Language): ScriptInfo['direction'] {
  return scripts[language]?.direction ?? 'ltr';
}

/** The Latin reading of a word, letter by letter: "дім" reads "dim", "Щука" reads "Shchuka".
 * Letters the script does not know pass through, so a mixed word stays readable. A script with
 * no letters (Chinese characters) has no letter-by-letter reading, so it answers ''. The word is
 * normalized to NFC first, so a composed and a decomposed spelling read the same. */
export function transliterate(language: Language, word: string): string {
  const info = scripts[language];
  if (!info || !word || info.letters.length === 0) return '';
  // NFC keeps a word one grapheme per letter even when the source wrote a base and a combining mark.
  const normalized = word.normalize('NFC');
  const graphemes = [...info.letters].sort((a, b) => b.letter.length - a.letter.length);
  const chars = [...normalized];
  let out = '';
  // A っ has no reading of its own: it doubles the consonant of the next grapheme.
  let geminate = false;
  for (let index = 0; index < chars.length; index += 1) {
    const rest = chars.slice(index).join('');
    const grapheme = graphemes.find((entry) => rest.toLowerCase().startsWith(entry.letter.toLowerCase()));
    if (grapheme) {
      index += [...grapheme.letter].length - 1;
      if (grapheme.geminate) {
        geminate = true;
        continue;
      }
      out += geminate ? geminated(grapheme.latin) : grapheme.latin;
      geminate = false;
    } else {
      geminate = false;
      out += chars[index]!;
    }
  }
  // Keep the word's shape: a shouted word stays shouted, a capitalised one keeps its cap. Scripts
  // without letter case (Arabic, Persian, kana) are left alone instead of shouting the reading.
  const cased = chars.some((char) => char.toLowerCase() !== char.toUpperCase());
  if (!cased) return out;
  if (normalized === normalized.toUpperCase()) return out.toUpperCase();
  const first = chars[0]!;
  return first === first.toUpperCase() ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

/** The reading a っ gives the next sound: it doubles the consonant (がっこう → gakkou). Hepburn
 * writes っち as tchi (まっちゃ → matcha), so a "ch" takes a leading t instead of a doubled c. */
function geminated(latin: string): string {
  if (latin.startsWith('ch')) return `t${latin}`;
  return /^[bcdfghjklmnpqrstvz]/.test(latin) ? latin[0]! + latin : latin;
}
