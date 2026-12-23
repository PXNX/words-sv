/*
 * The text side of the Woof voice engine (woof.worker.ts): Underdog Woof reads characters, so this
 * turns a line into its token ids - with the sentence splitting and the number/date/symbol
 * rewriting the model was trained on, as the reference front end (Conway's Underdog-Woof,
 * underdog_woof/normalize.py and textsplit.py) does it. The rules here cover what the app speaks:
 * plain words, numbers, ordinals, money, times, percentages and common symbols. Exotic
 * identifiers and Roman numerals fall back to the reference's spell-it-out behaviour.
 */

// The model's character vocabulary (runtime.py CHARS), with its two special ids: 1 starts a
// line, 2 is an unknown character, the rest follow the list (id = index + 3).
export const WOOF_CHARS = [
  ...' abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?;:\'"-()&/%$€£@#+=*_<>[]',
  '…',
  '—',
];
export const WOOF_START = 1;
export const WOOF_UNKNOWN = 2;

export function encodeWoofText(text: string): number[] {
  const ids: number[] = [WOOF_START];
  for (const character of text) {
    const index = WOOF_CHARS.indexOf(character);
    ids.push(index === -1 ? WOOF_UNKNOWN : index + 3);
  }
  return ids;
}

const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEENS = [
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORDINAL_IRREGULAR: Record<string, string> = {
  one: 'first',
  two: 'second',
  three: 'third',
  five: 'fifth',
  eight: 'eighth',
  nine: 'ninth',
  twelve: 'twelfth',
};
const SCALES: Array<[number, string]> = [
  [1_000_000_000, 'billion'],
  [1_000_000, 'million'],
  [1_000, 'thousand'],
];

/** 1234 -> "one thousand two hundred thirty four" (the reference's short scale). */
export function cardinal(value: number): string {
  if (!Number.isFinite(value) || value < 0) return DIGITS[0]!;
  if (value === 0) return 'zero';
  const words: string[] = [];
  let rest = Math.floor(value);
  for (const [scale, name] of SCALES) {
    if (rest >= scale) {
      words.push(`${cardinal(Math.floor(rest / scale))} ${name}`);
      rest %= scale;
    }
  }
  if (rest >= 100) {
    words.push(`${DIGITS[Math.floor(rest / 100)]} hundred`);
    rest %= 100;
  }
  if (rest >= 20) {
    words.push(TENS[Math.floor(rest / 10)]!);
    rest %= 10;
  } else if (rest >= 10) {
    words.push(TEENS[rest - 10]!);
    rest = 0;
  }
  if (rest > 0) words.push(DIGITS[rest]!);
  return words.filter(Boolean).join(' ');
}

/** 21 -> "twenty first"; read as a cardinal with the last word ordinated. */
export function ordinal(value: number): string {
  const words = cardinal(value).split(' ');
  const last = words.pop() ?? '';
  const irregular = ORDINAL_IRREGULAR[last];
  const made = irregular ?? (last.endsWith('y') ? `${last.slice(0, -1)}ieth` : `${last}th`);
  return [...words, made].join(' ');
}

/** 12:05 -> "twelve oh five", 14:30 -> "two thirty". */
function clock(hours: number, minutes: number): string {
  const twelve = ((hours + 11) % 12) + 1;
  if (minutes === 0) return `${cardinal(twelve)} o'clock`;
  const spoken = minutes < 10 ? `oh ${DIGITS[minutes]}` : cardinal(minutes);
  return `${cardinal(twelve)} ${spoken}`;
}

/** Digits (a year, a price, a code) read one by one: "4 0 2". */
function spellDigits(text: string): string {
  return [...text]
    .map((character) => (/\d/.test(character) ? DIGITS[Number(character)]! : character))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SYMBOLS: Array<[RegExp, string]> = [
  [/&/g, ' and '],
  [/%/g, ' percent'],
  [/\+/g, ' plus '],
  [/=/g, ' equals '],
  [/@/g, ' at '],
  [/°/g, ' degrees'],
  [/€/g, ' euros '],
  [/\$/g, ' dollars '],
  [/£/g, ' pounds '],
  [/…/g, '...'],
  [/[“”„«»]/g, '"'],
  [/[‘’]/g, "'"],
  [/[–—]/g, ', '],
];

/**
 * Rewrites a line into what the model should read: symbols and numbers as words, the
 * abbreviations English text uses most. Plain words and punctuation pass through.
 */
export function normalizeWoofText(text: string): string {
  let out = text;
  for (const [pattern, replacement] of SYMBOLS) out = out.replace(pattern, replacement);
  // Times before plain numbers: 14:30 stays a time, not a ratio.
  out = out.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, hours: string, minutes: string) =>
    clock(Number(hours), Number(minutes)),
  );
  // Money: 12.50 euros, 3 dollars.
  out = out.replace(
    /(\d+)[.,](\d{2})\s*(euros?|dollars?|pounds?)/gi,
    (_, whole: string, cents: string, unit: string) => {
      const fraction = Number(cents) === 0 ? '' : ` and ${cardinal(Number(cents))} cents`;
      return `${cardinal(Number(whole))} ${unit.toLowerCase()}${fraction}`;
    },
  );
  // Ordinals written with their suffix: 3rd -> third, 11th -> eleventh.
  out = out.replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, (_, value: string) => ordinal(Number(value)));
  // Decimals first: 3.5 -> three point five (before the whole-number rules see the 3 and the 5).
  out = out.replace(/\b\d+\.\d+\b/g, (value) => {
    const [whole, fraction] = value.split('.');
    return `${cardinal(Number(whole))} point ${[...fraction!].map((digit) => DIGITS[Number(digit)]).join(' ')}`;
  });
  // Long numbers (codes, phone-like) one digit at a time.
  out = out.replace(/\b\d{5,}\b/g, (value) => spellDigits(value));
  // Years and plain numbers: 2024 -> two thousand twenty four.
  out = out.replace(/\b\d{4}\b/g, (value) => cardinal(Number(value)));
  out = out.replace(/\b\d{1,3}\b/g, (value) => cardinal(Number(value)));
  const abbreviations: Array<[RegExp, string]> = [
    [/\be\.\s?g\./gi, 'for example'],
    [/\bi\.\s?e\./gi, 'that is'],
    [/\betc\./gi, 'et cetera'],
    [/\bvs\./gi, 'versus'],
    [/\bMr\./g, 'Mister'],
    [/\bMrs\./g, 'Missus'],
    [/\bDr\./g, 'Doctor'],
    [/\bSt\./g, 'Saint'],
  ];
  for (const [pattern, replacement] of abbreviations) out = out.replace(pattern, replacement);
  return out.replace(/\s+/g, ' ').trim();
}

export const WOOF_CLAUSE_MAX = 120;
const MIN_PIECE = 30;
const CONJUNCTION =
  /\b(?:and|but|or|nor|that|which|who|whom|whose|when|where|while|because|although|though|so|if|as|than|until)\b/g;

// Splits at a conjunction near the middle, as textsplit.py does when a piece is still too long.
function splitConjunction(sentence: string, clauseMax: number): string[] {
  if (sentence.length <= clauseMax) return [sentence];
  const cuts = [...sentence.matchAll(CONJUNCTION)]
    .map((match) => match.index)
    .filter((index) => index >= MIN_PIECE && sentence.length - index >= MIN_PIECE);
  if (!cuts.length) return [sentence];
  const cut = cuts.reduce((best, index) =>
    Math.abs(index - sentence.length / 2) < Math.abs(best - sentence.length / 2) ? index : best,
  );
  return [
    ...splitConjunction(sentence.slice(0, cut).trim(), clauseMax),
    ...splitConjunction(sentence.slice(cut).trim(), clauseMax),
  ];
}

/**
 * Splits a line into the utterances the model reads one at a time: every sentence on its own,
 * long sentences at clause punctuation, then at conjunctions (textsplit.py).
 */
export function splitWoofText(text: string, clauseMax = WOOF_CLAUSE_MAX): string[] {
  const pieces: string[] = [];
  for (const sentence of text.trim().split(/(?<=[.!?…])\s+/)) {
    if (!sentence) continue;
    if (sentence.length <= clauseMax) {
      pieces.push(sentence);
      continue;
    }
    const clauses = sentence.split(/(?<=[,;:])\s+|(?<=—)\s*|(?<=--)\s*/).filter(Boolean);
    const merged: string[] = [];
    let current = '';
    for (const clause of clauses) {
      if (current && current.length + 1 + clause.length > clauseMax) {
        merged.push(current);
        current = clause;
      } else {
        current = !current
          ? clause
          : current.endsWith('—') || current.endsWith('--')
            ? current + clause
            : `${current} ${clause}`;
      }
    }
    if (current) merged.push(current);
    for (const piece of merged) pieces.push(...splitConjunction(piece, clauseMax));
  }
  return pieces;
}
