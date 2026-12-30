import type { VocabularyGender, VocabularyLevel, VocabularyMetadata } from '#lib/data/vocabulary.js';
import { vocabularyLevels } from '#lib/data/vocabulary.js';
import { definiteArticlesByCase, declineNoun, indefiniteArticlesByCase, type GrammarCase } from './cases';
import { inflectAdjective } from './adjectives';
import { verbConjugations } from './verbs';

/*
 * Sentence builder for the word-order drill ("Satzbau"). It composes German and English sentences
 * from a small hand-checked lexicon instead of free vocabulary, because only words with known
 * properties can be put together safely: every noun knows its gender (German), whether it is
 * countable and which pronoun replaces it; every verb knows its conjugation (German forms come
 * from `verbConjugations`), who can do it and what it can take as an object; every adjective knows
 * which nouns it fits. The templates then get the grammar right:
 *
 * - German: articles and adjective endings by case and gender (weak after der, mixed after ein and
 *   kein, strong without an article), weak masculine nouns (dem Jungen), the finite verb in second
 *   position with inversion after a fronted time or object, verb first in yes/no questions, the
 *   verb at the end after dass and weil, kein vs. nicht for negation, and modal + infinitive.
 * - English: third-person -s (buys, carries, washes, has), a vs. an, no article for uncountable
 *   nouns, do-support for questions and negation, and modals with the bare infinitive.
 *
 * Generated exercises list the natural orders the generator builds, not only the one it was
 * built from: in German a constituent can open a main clause and a time adverb can move within the
 * middle field; curated exercises add the common natural alternatives of their sentence.
 * Structures the lexicon can't build (perfect tense, separable verbs, relative clauses …) come from
 * a growing list of hand-checked sentences per level.
 */

export type SentenceLanguage = 'de' | 'en';
export type SentenceStructure =
  'statement' | 'inversion' | 'question' | 'wquestion' | 'negation' | 'modal' | 'dative' | 'dass' | 'weil' | 'curated';
export type Determiner = 'definite' | 'indefinite';
type NounKind = 'person' | 'animal' | 'food' | 'drink' | 'reading' | 'thing';

export type OrderExercise = {
  /** The sentence as built, also the review key. */
  id: string;
  language: SentenceLanguage;
  structure: SentenceStructure;
  /** The words in the order of `answers[0]`, cased as they stand inside a sentence. */
  tokens: string[];
  /** Every correct sentence made of exactly these tokens; the first is the canonical one. */
  answers: string[];
  /** The constituents of `answers[0]` in order, for checks like verb-second. Empty for curated sentences. */
  parts: Part[];
};

export function isSentenceLanguage(language: string): language is SentenceLanguage {
  return language === 'de' || language === 'en';
}

// ---------------------------------------------------------------------------------------------
// Lexicon. Ids are English; `level` is the first level a word shows up at.

type GermanNoun = { word: string; gender: VocabularyGender; mass?: true };
type EnglishNoun = { word: string; mass?: true; pronoun?: 'he' | 'she' | 'it' };
type NounEntry = { level: VocabularyLevel; kind: NounKind; de: GermanNoun; en: EnglishNoun; adjectives: string[] };

const NOUNS: Record<string, NounEntry> = {
  woman: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Frau', gender: 'feminine' },
    en: { word: 'woman', pronoun: 'she' },
    adjectives: ['young', 'old', 'friendly'],
  },
  man: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Mann', gender: 'masculine' },
    en: { word: 'man', pronoun: 'he' },
    adjectives: ['young', 'old', 'tired'],
  },
  child: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Kind', gender: 'neuter' },
    en: { word: 'child' },
    adjectives: ['small', 'tired'],
  },
  boy: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Junge', gender: 'masculine' },
    en: { word: 'boy', pronoun: 'he' },
    adjectives: ['small', 'friendly'],
  },
  girl: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Mädchen', gender: 'neuter' },
    en: { word: 'girl', pronoun: 'she' },
    adjectives: ['small', 'friendly'],
  },
  teacher: {
    level: 'b1',
    kind: 'person',
    de: { word: 'Lehrerin', gender: 'feminine' },
    en: { word: 'teacher' },
    adjectives: ['young', 'friendly'],
  },
  grandma: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Oma', gender: 'feminine' },
    en: { word: 'grandmother', pronoun: 'she' },
    adjectives: ['old', 'tired'],
  },
  neighbour: {
    level: 'a2',
    kind: 'person',
    de: { word: 'Nachbar', gender: 'masculine' },
    en: { word: 'neighbour' },
    adjectives: ['old', 'friendly'],
  },
  student: {
    level: 'a1',
    kind: 'person',
    de: { word: 'Student', gender: 'masculine' },
    en: { word: 'student' },
    adjectives: ['young', 'tired'],
  },
  dog: {
    level: 'a1',
    kind: 'animal',
    de: { word: 'Hund', gender: 'masculine' },
    en: { word: 'dog', pronoun: 'it' },
    adjectives: ['small', 'black', 'old'],
  },
  cat: {
    level: 'a2',
    kind: 'animal',
    de: { word: 'Katze', gender: 'feminine' },
    en: { word: 'cat', pronoun: 'it' },
    adjectives: ['small', 'black', 'white'],
  },

  apple: {
    level: 'a1',
    kind: 'food',
    de: { word: 'Apfel', gender: 'masculine' },
    en: { word: 'apple' },
    adjectives: ['red', 'green', 'fresh', 'sour'],
  },
  banana: {
    level: 'a1',
    kind: 'food',
    de: { word: 'Banane', gender: 'feminine' },
    en: { word: 'banana' },
    adjectives: ['yellow', 'sweet'],
  },
  cake: {
    level: 'a1',
    kind: 'food',
    de: { word: 'Kuchen', gender: 'masculine' },
    en: { word: 'cake' },
    adjectives: ['sweet', 'big'],
  },
  egg: { level: 'a1', kind: 'food', de: { word: 'Ei', gender: 'neuter' }, en: { word: 'egg' }, adjectives: ['fresh'] },
  bread: {
    level: 'a1',
    kind: 'food',
    de: { word: 'Brot', gender: 'neuter' },
    en: { word: 'bread', mass: true },
    adjectives: ['fresh'],
  },
  soup: {
    level: 'a2',
    kind: 'food',
    de: { word: 'Suppe', gender: 'feminine' },
    en: { word: 'soup', mass: true },
    adjectives: ['hot', 'warm'],
  },
  coffee: {
    level: 'a1',
    kind: 'drink',
    de: { word: 'Kaffee', gender: 'masculine', mass: true },
    en: { word: 'coffee', mass: true },
    adjectives: ['hot', 'black'],
  },
  tea: {
    level: 'a1',
    kind: 'drink',
    de: { word: 'Tee', gender: 'masculine', mass: true },
    en: { word: 'tea', mass: true },
    adjectives: ['hot', 'green'],
  },
  milk: {
    level: 'a1',
    kind: 'drink',
    de: { word: 'Milch', gender: 'feminine', mass: true },
    en: { word: 'milk', mass: true },
    adjectives: ['cold', 'warm', 'fresh'],
  },
  water: {
    level: 'a1',
    kind: 'drink',
    de: { word: 'Wasser', gender: 'neuter', mass: true },
    en: { word: 'water', mass: true },
    adjectives: ['cold'],
  },
  juice: {
    level: 'a1',
    kind: 'drink',
    de: { word: 'Saft', gender: 'masculine', mass: true },
    en: { word: 'juice', mass: true },
    adjectives: ['cold', 'sweet'],
  },

  book: {
    level: 'a1',
    kind: 'reading',
    de: { word: 'Buch', gender: 'neuter' },
    en: { word: 'book' },
    adjectives: ['new', 'old', 'interesting', 'heavy'],
  },
  newspaper: {
    level: 'a1',
    kind: 'reading',
    de: { word: 'Zeitung', gender: 'feminine' },
    en: { word: 'newspaper' },
    adjectives: ['new', 'old'],
  },
  letter: {
    level: 'a1',
    kind: 'reading',
    de: { word: 'Brief', gender: 'masculine' },
    en: { word: 'letter' },
    adjectives: ['long', 'short'],
  },
  bag: {
    level: 'a1',
    kind: 'thing',
    de: { word: 'Tasche', gender: 'feminine' },
    en: { word: 'bag' },
    adjectives: ['red', 'black', 'heavy', 'expensive'],
  },
  car: {
    level: 'a1',
    kind: 'thing',
    de: { word: 'Auto', gender: 'neuter' },
    en: { word: 'car' },
    adjectives: ['new', 'old', 'red', 'expensive'],
  },
  bike: {
    level: 'a1',
    kind: 'thing',
    de: { word: 'Fahrrad', gender: 'neuter' },
    en: { word: 'bike' },
    adjectives: ['new', 'old', 'blue'],
  },
  key: {
    level: 'a1',
    kind: 'thing',
    de: { word: 'Schlüssel', gender: 'masculine' },
    en: { word: 'key' },
    adjectives: ['small', 'old'],
  },
  ball: {
    level: 'a2',
    kind: 'thing',
    de: { word: 'Ball', gender: 'masculine' },
    en: { word: 'ball' },
    adjectives: ['red', 'blue', 'small', 'big'],
  },
  jacket: {
    level: 'a1',
    kind: 'thing',
    de: { word: 'Jacke', gender: 'feminine' },
    en: { word: 'jacket' },
    adjectives: ['warm', 'new', 'blue'],
  },
  lamp: {
    level: 'a2',
    kind: 'thing',
    de: { word: 'Lampe', gender: 'feminine' },
    en: { word: 'lamp' },
    adjectives: ['new', 'old', 'small'],
  },
  umbrella: {
    level: 'a2',
    kind: 'thing',
    de: { word: 'Regenschirm', gender: 'masculine' },
    en: { word: 'umbrella' },
    adjectives: ['black', 'old', 'big'],
  },
  present: {
    level: 'a1',
    kind: 'thing',
    de: { word: 'Geschenk', gender: 'neuter' },
    en: { word: 'present' },
    adjectives: ['small', 'big', 'expensive'],
  },
};

const ADJECTIVES: Record<string, { level: VocabularyLevel; de: string; en: string }> = {
  red: { level: 'a1', de: 'rot', en: 'red' },
  green: { level: 'a1', de: 'grün', en: 'green' },
  yellow: { level: 'a1', de: 'gelb', en: 'yellow' },
  blue: { level: 'a1', de: 'blau', en: 'blue' },
  black: { level: 'a1', de: 'schwarz', en: 'black' },
  white: { level: 'a1', de: 'weiß', en: 'white' },
  big: { level: 'a1', de: 'groß', en: 'big' },
  small: { level: 'a1', de: 'klein', en: 'small' },
  new: { level: 'a1', de: 'neu', en: 'new' },
  old: { level: 'a1', de: 'alt', en: 'old' },
  young: { level: 'a1', de: 'jung', en: 'young' },
  long: { level: 'a1', de: 'lang', en: 'long' },
  short: { level: 'a1', de: 'kurz', en: 'short' },
  hot: { level: 'a1', de: 'heiß', en: 'hot' },
  cold: { level: 'a1', de: 'kalt', en: 'cold' },
  warm: { level: 'a1', de: 'warm', en: 'warm' },
  fresh: { level: 'a1', de: 'frisch', en: 'fresh' },
  sweet: { level: 'a1', de: 'süß', en: 'sweet' },
  tired: { level: 'a1', de: 'müde', en: 'tired' },
  friendly: { level: 'a1', de: 'freundlich', en: 'friendly' },
  heavy: { level: 'a2', de: 'schwer', en: 'heavy' },
  expensive: { level: 'a2', de: 'teuer', en: 'expensive' },
  sour: { level: 'a2', de: 'sauer', en: 'sour' },
  interesting: { level: 'a2', de: 'interessant', en: 'interesting' },
};

type VerbEntry = {
  level: VocabularyLevel;
  /** Key into `verbConjugations`. */
  de: string;
  /** Bare infinitive, plus the -s form when it isn't regular, and any particle ("look for"). */
  en: { base: string; third?: string; particle?: string };
  subjects: Array<'person' | 'animal'>;
  objects: NounKind[];
  /**
   * The object kinds a time phrase ("every day") fits with: "liest jeden Abend ein Buch", but not
   * "kauft jeden Morgen ein Auto". Empty when the verb takes none ("hat heute einen Hund").
   */
  time: NounKind[];
  /** Takes a person in the dative (German) / as indirect object (English) before the thing. */
  recipient?: true;
  /** Only sounds right with a known, definite object ("mag den Kuchen", not "mag einen Kuchen"). */
  definiteOnly?: true;
  /** Narrows `objects` to these nouns ("macht Kaffee", but not "makes water"). */
  only?: string[];
  /** Nouns of the allowed kinds that still don't fit ("kauft einen Brief"). */
  except?: string[];
  /** Doesn't go with a modal ("will den Kuchen mögen"). */
  noModal?: true;
  /** A was-question means something else ("Was hat er?" asks what is wrong with him). */
  noWh?: true;
  /** Nothing to be glad about, so it stays out of "… is happy because …" and modal sentences. */
  unwelcome?: true;
  /** Plausible cause for "… is happy because …"; only these verbs enter the weil frame. */
  happyCause?: true;
};

const VERBS: Record<string, VerbEntry> = {
  buy: {
    level: 'a1',
    de: 'KAUFEN',
    en: { base: 'buy' },
    subjects: ['person'],
    objects: ['food', 'drink', 'reading', 'thing'],
    time: ['food', 'drink', 'reading'],
    except: ['letter'],
    happyCause: true,
  },
  eat: {
    level: 'a1',
    de: 'ESSEN',
    en: { base: 'eat' },
    subjects: ['person'],
    objects: ['food'],
    time: ['food'],
    happyCause: true,
  },
  drink: {
    level: 'a1',
    de: 'TRINKEN',
    en: { base: 'drink' },
    subjects: ['person'],
    objects: ['drink'],
    time: ['drink'],
    happyCause: true,
  },
  read: {
    level: 'a1',
    de: 'LESEN',
    en: { base: 'read' },
    subjects: ['person'],
    objects: ['reading'],
    time: ['reading'],
    happyCause: true,
  },
  write: {
    level: 'a1',
    de: 'SCHREIBEN',
    en: { base: 'write' },
    subjects: ['person'],
    objects: ['reading'],
    time: ['reading'],
    only: ['letter', 'book'],
    happyCause: true,
  },
  search: {
    level: 'a1',
    de: 'SUCHEN',
    en: { base: 'look', particle: 'for' },
    subjects: ['person', 'animal'],
    objects: ['thing', 'animal'],
    time: ['thing', 'animal'],
  },
  see: {
    level: 'a1',
    de: 'SEHEN',
    en: { base: 'see' },
    subjects: ['person', 'animal'],
    objects: ['animal', 'thing'],
    time: ['animal'],
    happyCause: true,
  },
  find: {
    level: 'a1',
    de: 'FINDEN',
    en: { base: 'find' },
    subjects: ['person', 'animal'],
    objects: ['thing'],
    time: [],
    noModal: true,
    happyCause: true,
  },
  need: {
    level: 'a1',
    de: 'BRAUCHEN',
    en: { base: 'need' },
    subjects: ['person'],
    objects: ['thing', 'food', 'drink'],
    time: ['food', 'drink'],
    noModal: true,
  },
  have: {
    level: 'a1',
    de: 'HABEN',
    en: { base: 'have', third: 'has' },
    subjects: ['person'],
    objects: ['thing', 'animal'],
    time: [],
    noWh: true,
    happyCause: true,
  },
  like: {
    level: 'a1',
    de: 'MÖGEN',
    en: { base: 'like' },
    subjects: ['person', 'animal'],
    objects: ['food', 'drink', 'animal'],
    time: [],
    definiteOnly: true,
    noModal: true,
    noWh: true,
  },
  cook: {
    level: 'a1',
    de: 'KOCHEN',
    en: { base: 'make' },
    subjects: ['person'],
    objects: ['drink', 'food'],
    time: ['drink', 'food'],
    only: ['coffee', 'tea', 'soup'],
    happyCause: true,
  },
  take: {
    level: 'a1',
    de: 'NEHMEN',
    en: { base: 'take' },
    subjects: ['person'],
    objects: ['food', 'thing'],
    time: ['food', 'thing'],
  },
  carry: {
    level: 'a2',
    de: 'TRAGEN',
    en: { base: 'carry' },
    subjects: ['person'],
    objects: ['thing', 'reading'],
    time: ['thing', 'reading'],
    only: ['bag', 'ball', 'umbrella', 'present', 'book', 'newspaper'],
  },
  wash: {
    level: 'a2',
    de: 'WASCHEN',
    en: { base: 'wash' },
    subjects: ['person'],
    objects: ['thing'],
    time: ['thing'],
    only: ['car', 'bike', 'jacket', 'bag', 'ball'],
  },
  lose: {
    level: 'a2',
    de: 'VERLIEREN',
    en: { base: 'lose' },
    subjects: ['person'],
    objects: ['thing'],
    time: ['thing'],
    only: ['key', 'ball', 'bag', 'umbrella', 'jacket'],
    unwelcome: true,
  },
  give: {
    level: 'a2',
    de: 'GEBEN',
    en: { base: 'give' },
    subjects: ['person'],
    objects: ['food', 'thing', 'reading'],
    time: ['food', 'thing', 'reading'],
    recipient: true,
  },
  show: {
    level: 'a2',
    de: 'ZEIGEN',
    en: { base: 'show' },
    subjects: ['person'],
    objects: ['thing', 'reading'],
    time: ['thing', 'reading'],
    recipient: true,
  },
  bring: {
    level: 'a2',
    de: 'BRINGEN',
    en: { base: 'bring' },
    subjects: ['person'],
    objects: ['food', 'drink', 'thing', 'reading'],
    time: ['food', 'drink', 'thing', 'reading'],
    recipient: true,
  },
};

const MODALS: Record<string, { level: VocabularyLevel; de: string; en: string }> = {
  can: { level: 'a2', de: 'KÖNNEN', en: 'can' },
  must: { level: 'a2', de: 'MÜSSEN', en: 'must' },
  want: { level: 'a2', de: 'WOLLEN', en: 'want to' },
  wouldLike: { level: 'a2', de: 'MÖCHTEN', en: 'would like to' },
};

// English has no habitual reading for "today" or "now" with the simple present, so those stay German.
const TIMES: Record<string, { de: string; en: string }> = {
  today: { de: 'heute', en: '' },
  tomorrow: { de: 'morgen', en: '' },
  now: { de: 'jetzt', en: '' },
  everyDay: { de: 'jeden Tag', en: 'every day' },
  everyMorning: { de: 'jeden Morgen', en: 'every morning' },
  evening: { de: 'am Abend', en: 'in the evening' },
  sunday: { de: 'am Sonntag', en: 'on Sundays' },
};

// German main clauses for dass, English for that; the subordinate clause follows.
const DASS_FRAMES: Record<string, { de: string; en: string }> = {
  think: { de: 'ich glaube', en: 'I think' },
  know: { de: 'ich weiß', en: 'I know' },
  hope: { de: 'wir hoffen', en: 'we hope' },
};

export type Pronoun = 'i' | 'you' | 'he' | 'she' | 'we' | 'youPlural' | 'they';
// German person index into the conjugation table: ich, du, er/sie/es, wir, ihr, sie.
const PRONOUNS: Record<Pronoun, { de: string; en: string; person: number }> = {
  i: { de: 'ich', en: 'I', person: 0 },
  you: { de: 'du', en: 'you', person: 1 },
  he: { de: 'er', en: 'he', person: 2 },
  she: { de: 'sie', en: 'she', person: 2 },
  we: { de: 'wir', en: 'we', person: 3 },
  youPlural: { de: 'ihr', en: 'you', person: 4 },
  they: { de: 'sie', en: 'they', person: 5 },
};
const PRONOUN_IDS = Object.keys(PRONOUNS) as Pronoun[];

// ---------------------------------------------------------------------------------------------
// German forms.

const weakEndings: Record<GrammarCase, Record<VocabularyGender, string>> = {
  nominative: { masculine: 'e', feminine: 'e', neuter: 'e' },
  accusative: { masculine: 'en', feminine: 'e', neuter: 'e' },
  dative: { masculine: 'en', feminine: 'en', neuter: 'en' },
};
const mixedEndings: Record<GrammarCase, Record<VocabularyGender, string>> = {
  nominative: { masculine: 'er', feminine: 'e', neuter: 'es' },
  accusative: { masculine: 'en', feminine: 'e', neuter: 'es' },
  dative: { masculine: 'en', feminine: 'en', neuter: 'en' },
};
const strongEndings: Record<GrammarCase, Record<VocabularyGender, string>> = {
  nominative: { masculine: 'er', feminine: 'e', neuter: 'es' },
  accusative: { masculine: 'en', feminine: 'e', neuter: 'es' },
  dative: { masculine: 'em', feminine: 'er', neuter: 'em' },
};
const GERMAN_PERSONAL_PRONOUN: Record<VocabularyGender, string> = { masculine: 'er', feminine: 'sie', neuter: 'es' };

/**
 * A German noun phrase in the singular: "einen roten Apfel", "dem Jungen", "kalte Milch",
 * "keinen Kaffee". `negative` turns an indefinite article into kein; a mass noun without an
 * article ("indefinite") takes strong adjective endings.
 */
export function germanNounPhrase(
  noun: GermanNoun,
  grammarCase: GrammarCase,
  determiner: Determiner,
  adjective?: string,
  negative = false,
): string[] {
  const form = declineNoun(noun.word, noun.gender, grammarCase);
  let article: string | null;
  let endings: Record<GrammarCase, Record<VocabularyGender, string>>;
  if (determiner === 'definite') {
    article = definiteArticlesByCase[grammarCase][noun.gender];
    endings = weakEndings;
  } else if (negative) {
    article = `k${indefiniteArticlesByCase[grammarCase][noun.gender]}`;
    endings = mixedEndings;
  } else if (noun.mass) {
    article = null;
    endings = strongEndings;
  } else {
    article = indefiniteArticlesByCase[grammarCase][noun.gender];
    endings = mixedEndings;
  }
  const words = adjective ? [inflectAdjective(adjective, endings[grammarCase][noun.gender]), form] : [form];
  return article ? [article, ...words] : words;
}

// ---------------------------------------------------------------------------------------------
// English forms.

/** "buy" → "buys", "carry" → "carries", "wash" → "washes", "go" → "goes", "have" → "has". */
export function englishThirdPerson(base: string): string {
  const irregular: Record<string, string> = { have: 'has', be: 'is', do: 'does', go: 'goes' };
  if (irregular[base]) return irregular[base];
  if (/[^aeiou]y$/u.test(base)) return `${base.slice(0, -1)}ies`;
  if (/(s|sh|ch|x|z|o)$/u.test(base)) return `${base}es`;
  return `${base}s`;
}

// Spelled with a vowel but said with a consonant (a university), or the other way round (an hour).
const CONSONANT_SOUND = /^(uni|use|usu|uti|eu|one|once|ewe)/u;
const VOWEL_SOUND = /^(hour|honest|honou?r|heir)/u;

/** "a" or "an" by the sound of the next word. */
export function englishIndefiniteArticle(nextWord: string): 'a' | 'an' {
  const lower = nextWord.toLocaleLowerCase();
  if (VOWEL_SOUND.test(lower)) return 'an';
  if (CONSONANT_SOUND.test(lower)) return 'a';
  return /^[aeiou]/u.test(lower) ? 'an' : 'a';
}

/** "a red apple", "an old car", "the bread", "cold milk", "an egg". */
export function englishNounPhrase(noun: EnglishNoun, determiner: Determiner, adjective?: string): string[] {
  const words = adjective ? [adjective, noun.word] : [noun.word];
  if (determiner === 'definite') return ['the', ...words];
  if (noun.mass) return words;
  return [englishIndefiniteArticle(words[0]!), ...words];
}

// ---------------------------------------------------------------------------------------------
// Constituents and their orders.

export type Role =
  'frame' | 'conj' | 'wh' | 'subject' | 'verb' | 'time' | 'recipient' | 'object' | 'neg' | 'infinitive' | 'predicate';
export type Part = {
  role: Role;
  tokens: string[];
  /** A pronoun subject must stay right after the verb or conjunction. */
  pronoun?: true;
  /** An indefinite or article-less noun phrase: a time adverb doesn't follow it. */
  indefinite?: true;
  grammarCase?: GrammarCase;
  gender?: VocabularyGender;
};

const part = (role: Role, tokens: string[], extra: Partial<Part> = {}): Part => ({ role, tokens, ...extra });

/**
 * German middle field orders: the noun phrases keep their order (subject, dative, accusative) and
 * a time adverb may sit anywhere among them, except before a pronoun subject or after an
 * indefinite noun phrase ("kauft heute einen Apfel", not "kauft einen Apfel heute").
 */
function germanMiddleFields(core: Part[], time: Part | undefined, keepTimeBeforeEnd = false): Part[][] {
  if (!time) return [core];
  const orders: Part[][] = [];
  for (let index = 0; index <= core.length; index += 1) {
    if (keepTimeBeforeEnd && index === core.length) continue;
    const before = core.slice(0, index);
    if (before.some((item) => item.indefinite)) break;
    if (index === 0 && core[0]?.role === 'subject' && core[0].pronoun) continue;
    orders.push([...before, time, ...core.slice(index)]);
  }
  return orders;
}

/** Every correct German main-clause order: one constituent in front, then the finite verb. */
function germanMainClauseOrders(parts: Part[], fronted: Role): Part[][] {
  const verb = parts.find((item) => item.role === 'verb')!;
  const time = parts.find((item) => item.role === 'time');
  const core = parts.filter((item) => ['subject', 'recipient', 'object'].includes(item.role));
  const tail = parts.filter((item) => ['neg', 'infinitive'].includes(item.role));
  // In a dative sentence with both objects, neutral German keeps the time phrase before the
  // accusative object rather than at the very end ("zeigt der Lehrerin am Abend den Schirm").
  const keepTimeBeforeEnd =
    core.some((item) => item.role === 'recipient') && core.some((item) => item.role === 'object');
  const orders: Part[][] = [];
  const frontable = [
    fronted,
    ...(['subject', 'time', 'recipient', 'object'] as Role[]).filter((role) => role !== fronted),
  ];
  for (const role of frontable) {
    const front = parts.find((item) => item.role === role);
    if (!front) continue;
    const rest = core.filter((item) => item !== front);
    for (const middle of germanMiddleFields(rest, front === time ? undefined : time, keepTimeBeforeEnd))
      orders.push([front, verb, ...middle, ...tail]);
  }
  return orders;
}

function flatten(order: Part[]): string[] {
  return order.flatMap((item) => item.tokens);
}

const SUBORDINATORS = new Set(['dass', 'weil']);

/** Joins tokens into a sentence: capital first letter, commas before dass/weil, final punctuation. */
export function renderSentence(tokens: string[], punctuation: '.' | '?', commaAfter: number[] = []): string {
  let text = '';
  tokens.forEach((token, index) => {
    if (index > 0) text += SUBORDINATORS.has(token) ? ', ' : ' ';
    text += index === 0 ? token.charAt(0).toLocaleUpperCase() + token.slice(1) : token;
    if (commaAfter.includes(index)) text += ',';
  });
  return `${text}${punctuation}`;
}

/** The words of a sentence without punctuation, for comparing orders. */
export function sentenceTokens(sentence: string): string[] {
  return sentence
    .split(/\s+/u)
    .map((token) => token.replace(/^[„“"«]+|[,.!?;:„“"»]+$/gu, ''))
    .filter(Boolean);
}

/** The correct sentence the learner's order matches, or null. Case is ignored: the tiles are fixed. */
export function matchOrder(exercise: OrderExercise, chosen: string[]): string | null {
  const wanted = chosen.map((token) => token.toLocaleLowerCase()).join(' ');
  return (
    exercise.answers.find(
      (answer) =>
        sentenceTokens(answer)
          .map((token) => token.toLocaleLowerCase())
          .join(' ') === wanted,
    ) ?? null
  );
}

// ---------------------------------------------------------------------------------------------
// Composing one sentence.

export type SentenceSpec = {
  structure: Exclude<SentenceStructure, 'curated'>;
  /** A noun id or a pronoun. */
  subject: { noun: string; determiner?: Determiner; adjective?: string } | { pronoun: Pronoun };
  verb: string;
  object?: { noun: string; determiner: Determiner; adjective?: string };
  recipient?: { noun: string; determiner: Determiner };
  time?: string;
  modal?: string;
  /** For dass/that clauses. */
  frame?: string;
};

/** Whether the verb can take this noun as its object. */
function fitsObject(verb: VerbEntry, nounId: string): boolean {
  const noun = NOUNS[nounId];
  if (!noun || !verb.objects.includes(noun.kind)) return false;
  if (verb.only && !verb.only.includes(nounId)) return false;
  return !verb.except?.includes(nounId);
}

function nounEntry(id: string | undefined): NounEntry | undefined {
  return id ? NOUNS[id] : undefined;
}

function subjectKind(spec: SentenceSpec): NounKind {
  return 'noun' in spec.subject ? (nounEntry(spec.subject.noun)?.kind ?? 'thing') : 'person';
}

/** Whether the parts of a spec go together (lexicon, structure and language), before any words are built. */
function isCompatible(language: SentenceLanguage, spec: SentenceSpec): boolean {
  const verb = VERBS[spec.verb];
  if (!verb) return false;
  const kind = subjectKind(spec);
  if (kind !== 'person' && kind !== 'animal') return false;
  if (!verb.subjects.includes(kind)) return false;
  if (
    'noun' in spec.subject &&
    spec.subject.adjective &&
    !NOUNS[spec.subject.noun]!.adjectives.includes(spec.subject.adjective)
  )
    return false;
  const needsObject = spec.structure !== 'wquestion';
  const object = nounEntry(spec.object?.noun);
  if (needsObject && (!object || !fitsObject(verb, spec.object!.noun))) return false;
  if (!needsObject && spec.object) return false;
  if (object && spec.object?.adjective && !object.adjectives.includes(spec.object.adjective)) return false;
  if (object && verb.definiteOnly && spec.object?.determiner !== 'definite') return false;
  if ('noun' in spec.subject && spec.object && spec.subject.noun === spec.object.noun) return false;
  if (spec.structure === 'dative') {
    if (!verb.recipient || !spec.recipient || nounEntry(spec.recipient.noun)?.kind !== 'person') return false;
    if ('noun' in spec.subject && spec.subject.noun === spec.recipient.noun) return false;
  } else if (spec.recipient) return false;
  if (
    spec.structure === 'wquestion' &&
    (verb.noWh || !verb.objects.some((item) => item !== 'person' && item !== 'animal'))
  )
    return false;
  if (spec.time) {
    const time = TIMES[spec.time];
    if (!time || !time[language] || verb.time.length === 0) return false;
    if (object && !verb.time.includes(object.kind)) return false;
    // "Jeden Tag keinen Apfel" reads as an awkward scope clash; German negation stays without a time phrase.
    if (language === 'de' && spec.structure === 'negation') return false;
  }
  if (spec.structure === 'inversion' && !spec.time) return false;
  if (spec.structure === 'modal') {
    const modal = spec.modal ? MODALS[spec.modal] : undefined;
    if (!modal || !modal[language] || verb.noModal || verb.unwelcome) return false;
  } else if (spec.modal) return false;
  if (spec.structure === 'dass' && !(spec.frame && DASS_FRAMES[spec.frame])) return false;
  if (spec.structure !== 'dass' && spec.frame) return false;
  // "weil" restates the subject as a pronoun, so a noun subject needs one; English nouns like
  // "teacher" have none that is safe. Only verbs that can plausibly make someone happy fit.
  if (spec.structure === 'weil' && 'noun' in spec.subject && language === 'en' && !NOUNS[spec.subject.noun]!.en.pronoun)
    return false;
  if ((spec.structure === 'dass' || spec.structure === 'weil') && !('noun' in spec.subject)) return false;
  if (spec.structure === 'weil' && (!verb.happyCause || verb.unwelcome)) return false;
  return true;
}

function germanExercise(spec: SentenceSpec): OrderExercise {
  const verb = VERBS[spec.verb]!;
  const forms = verbConjugations[verb.de]!.forms;
  const subjectNoun = 'noun' in spec.subject ? NOUNS[spec.subject.noun]!.de : null;
  const person = 'pronoun' in spec.subject ? PRONOUNS[spec.subject.pronoun].person : 2;
  const subjectPart = (() => {
    if ('pronoun' in spec.subject)
      return part('subject', [PRONOUNS[spec.subject.pronoun].de], { pronoun: true, grammarCase: 'nominative' });
    const adjective = spec.subject.adjective ? ADJECTIVES[spec.subject.adjective]!.de : undefined;
    return part(
      'subject',
      germanNounPhrase(subjectNoun!, 'nominative', spec.subject.determiner ?? 'definite', adjective),
      {
        grammarCase: 'nominative',
        gender: subjectNoun!.gender,
        ...(spec.subject.determiner === 'indefinite' ? { indefinite: true as const } : {}),
      },
    );
  })();
  const negative = spec.structure === 'negation';
  const object = spec.object ? NOUNS[spec.object.noun]!.de : null;
  // Negation: kein replaces an indefinite article (or the missing one of a mass noun); a definite object keeps its article and takes nicht at the end.
  const usesKein = negative && spec.object?.determiner === 'indefinite';
  const objectPart =
    object && spec.object
      ? part(
          'object',
          germanNounPhrase(
            object,
            'accusative',
            spec.object.determiner,
            spec.object.adjective ? ADJECTIVES[spec.object.adjective]!.de : undefined,
            usesKein,
          ),
          {
            grammarCase: 'accusative',
            gender: object.gender,
            ...(spec.object.determiner === 'indefinite' ? { indefinite: true as const } : {}),
          },
        )
      : undefined;
  const recipientNoun = spec.recipient ? NOUNS[spec.recipient.noun]!.de : null;
  const recipientPart =
    recipientNoun && spec.recipient
      ? part('recipient', germanNounPhrase(recipientNoun, 'dative', spec.recipient.determiner), {
          grammarCase: 'dative',
          gender: recipientNoun.gender,
          ...(spec.recipient.determiner === 'indefinite' ? { indefinite: true as const } : {}),
        })
      : undefined;
  const timePart = spec.time ? part('time', TIMES[spec.time]!.de.split(' ')) : undefined;
  const negPart = negative && !usesKein ? part('neg', ['nicht']) : undefined;
  const modalForms = spec.modal ? verbConjugations[MODALS[spec.modal]!.de]!.forms : null;
  const finite = modalForms ? modalForms[person]! : forms[person]!;
  const verbPart = part('verb', [finite]);
  const infinitivePart = modalForms ? part('infinitive', [verb.de.toLocaleLowerCase()]) : undefined;
  const core = [subjectPart, recipientPart, objectPart].filter((item): item is Part => Boolean(item));
  const tail = [negPart, infinitivePart].filter((item): item is Part => Boolean(item));
  const all = [subjectPart, verbPart, timePart, recipientPart, objectPart, ...tail].filter((item): item is Part =>
    Boolean(item),
  );

  let orders: Part[][];
  let punctuation: '.' | '?' = '.';
  switch (spec.structure) {
    case 'question':
      punctuation = '?';
      orders = germanMiddleFields(core, timePart).map((middle) => [verbPart, ...middle, ...tail]);
      // Canonical: time right after the subject.
      orders.sort((a, b) => Number(a[1] !== subjectPart) - Number(b[1] !== subjectPart));
      break;
    case 'wquestion': {
      punctuation = '?';
      const wh = part('wh', ['was']);
      orders = germanMiddleFields(core, timePart).map((middle) => [wh, verbPart, ...middle]);
      orders.sort((a, b) => Number(a[2] !== subjectPart) - Number(b[2] !== subjectPart));
      break;
    }
    case 'dass':
    case 'weil': {
      const frame =
        spec.structure === 'dass'
          ? part('frame', DASS_FRAMES[spec.frame!]!.de.split(' '))
          : part('frame', [...subjectPart.tokens, 'ist', 'glücklich']);
      const conj = part('conj', [spec.structure]);
      // After weil the subject is restated as er/sie/es.
      const clauseSubject =
        spec.structure === 'weil'
          ? part('subject', [GERMAN_PERSONAL_PRONOUN[subjectNoun!.gender]], {
              pronoun: true,
              grammarCase: 'nominative',
            })
          : subjectPart;
      const clauseCore = [clauseSubject, recipientPart, objectPart].filter((item): item is Part => Boolean(item));
      orders = germanMiddleFields(clauseCore, timePart).map((middle) => [frame, conj, ...middle, ...tail, verbPart]);
      orders.sort((a, b) => Number(a[2] !== clauseSubject) - Number(b[2] !== clauseSubject));
      // The clause may also come first; it then fills position one and the main clause inverts:
      // "Weil er heute Brot kauft, ist der Mann glücklich." / "Dass sie kommt, glaube ich."
      // "ich glaube" turns into "glaube ich", "der Mann ist glücklich" into "ist der Mann glücklich".
      const verbAt = spec.structure === 'dass' ? 1 : frame.tokens.length - 2;
      const invertedFrame = part('frame', [
        frame.tokens[verbAt]!,
        ...frame.tokens.slice(0, verbAt),
        ...frame.tokens.slice(verbAt + 1),
      ]);
      orders.push(...orders.map((order) => [...order.slice(1), invertedFrame]));
      break;
    }
    default: {
      const fronted: Role = spec.structure === 'inversion' ? 'time' : 'subject';
      orders = germanMainClauseOrders(all, fronted);
      // Canonical: the fronted part, the verb, then the subject and time right after it.
      const canonicalIndex = orders.findIndex(
        (order) => order[0]!.role === fronted && (fronted === 'time' || !timePart || order[2] === timePart),
      );
      if (canonicalIndex > 0) orders.unshift(...orders.splice(canonicalIndex, 1));
    }
  }
  return finishExercise('de', spec.structure, orders, punctuation);
}

function englishExercise(spec: SentenceSpec): OrderExercise {
  const verb = VERBS[spec.verb]!;
  const subjectNoun = 'noun' in spec.subject ? NOUNS[spec.subject.noun]!.en : null;
  const pronoun = 'pronoun' in spec.subject ? spec.subject.pronoun : null;
  const thirdSingular = pronoun ? pronoun === 'he' || pronoun === 'she' : true;
  const subjectTokens = pronoun
    ? [PRONOUNS[pronoun].en]
    : englishNounPhrase(
        subjectNoun!,
        (spec.subject as { determiner?: Determiner }).determiner ?? 'definite',
        (spec.subject as { adjective?: string }).adjective
          ? ADJECTIVES[(spec.subject as { adjective: string }).adjective]!.en
          : undefined,
      );
  const subjectPart = part('subject', subjectTokens, pronoun ? { pronoun: true } : {});
  const object = spec.object ? NOUNS[spec.object.noun]!.en : null;
  const objectPart =
    object && spec.object
      ? part(
          'object',
          englishNounPhrase(
            object,
            spec.object.determiner,
            spec.object.adjective ? ADJECTIVES[spec.object.adjective]!.en : undefined,
          ),
        )
      : undefined;
  const recipientPart = spec.recipient
    ? part('recipient', englishNounPhrase(NOUNS[spec.recipient.noun]!.en, spec.recipient.determiner))
    : undefined;
  const timePart = spec.time ? part('time', TIMES[spec.time]!.en.split(' ')) : undefined;
  const particle = verb.en.particle ? [verb.en.particle] : [];
  const finiteLexical = thirdSingular ? (verb.en.third ?? englishThirdPerson(verb.en.base)) : verb.en.base;
  const doForm = thirdSingular ? 'does' : 'do';
  const objects = [recipientPart, objectPart].filter((item): item is Part => Boolean(item));

  let orders: Part[][];
  let punctuation: '.' | '?' = '.';
  switch (spec.structure) {
    case 'question':
      punctuation = '?';
      orders = [
        [
          part('verb', [doForm]),
          subjectPart,
          part('infinitive', [verb.en.base, ...particle]),
          ...objects,
          ...(timePart ? [timePart] : []),
        ],
      ];
      break;
    case 'wquestion':
      punctuation = '?';
      orders = [
        [
          part('wh', ['what']),
          part('verb', [doForm]),
          subjectPart,
          part('infinitive', [verb.en.base, ...particle]),
          ...(timePart ? [timePart] : []),
        ],
      ];
      break;
    case 'negation':
      orders = [
        [
          subjectPart,
          part('verb', [doForm]),
          part('neg', ['not']),
          part('infinitive', [verb.en.base, ...particle]),
          ...objects,
        ],
      ];
      if (timePart)
        orders = [
          [...orders[0]!, timePart],
          [timePart, ...orders[0]!],
        ];
      break;
    case 'dass': {
      const frame = part('frame', DASS_FRAMES[spec.frame!]!.en.split(' '));
      orders = [
        [
          frame,
          part('conj', ['that']),
          subjectPart,
          part('verb', [finiteLexical, ...particle]),
          ...objects,
          ...(timePart ? [timePart] : []),
        ],
      ];
      break;
    }
    case 'weil': {
      const frame = part('frame', [...subjectPart.tokens, 'is', 'happy']);
      const restated = part('subject', [subjectNoun!.pronoun!], { pronoun: true });
      const clause = [
        part('conj', ['because']),
        restated,
        part('verb', [finiteLexical, ...particle]),
        ...objects,
        ...(timePart ? [timePart] : []),
      ];
      // "The man is happy because …" or, with a comma, "Because …, the man is happy."
      orders = [
        [frame, ...clause],
        [...clause, frame],
      ];
      break;
    }
    default: {
      const modalWords = spec.structure === 'modal' ? MODALS[spec.modal!]!.en.split(' ') : [];
      if (modalWords[0] === 'want' && thirdSingular) modalWords[0] = 'wants';
      const verbParts =
        spec.structure === 'modal'
          ? [part('verb', modalWords), part('infinitive', [verb.en.base, ...particle])]
          : [part('verb', [finiteLexical, ...particle])];
      const base = [subjectPart, ...verbParts, ...objects];
      // A time phrase goes at the end or, set off by a comma, in front.
      const atEnd = timePart ? [...base, timePart] : base;
      const inFront = timePart ? [timePart, ...base] : null;
      orders = spec.structure === 'inversion' && inFront ? [inFront, atEnd] : inFront ? [atEnd, inFront] : [atEnd];
    }
  }
  return finishExercise('en', spec.structure, orders, punctuation, true);
}

function finishExercise(
  language: SentenceLanguage,
  structure: SentenceStructure,
  orders: Part[][],
  punctuation: '.' | '?',
  commaAfterFrontedTime = false,
): OrderExercise {
  const answers = [
    ...new Set(
      orders.map((order) => {
        const tokens = flatten(order);
        const comma =
          commaAfterFrontedTime && order[0]!.role === 'time' && order.length > 1 ? [order[0]!.tokens.length - 1] : [];
        // A subordinate clause in front ends with a comma before the main clause.
        const frameAt = order[0]!.role === 'conj' ? order.findIndex((item) => item.role === 'frame') : -1;
        if (frameAt > 0) comma.push(flatten(order.slice(0, frameAt)).length - 1);
        return renderSentence(tokens, punctuation, comma);
      }),
    ),
  ];
  return { id: answers[0]!, language, structure, tokens: flatten(orders[0]!), answers, parts: orders[0]! };
}

/** Builds one exercise from an explicit spec, or null when its words don't go together. */
export function composeSentence(language: SentenceLanguage, spec: SentenceSpec): OrderExercise | null {
  if (!isCompatible(language, spec)) return null;
  return language === 'de' ? germanExercise(spec) : englishExercise(spec);
}

// ---------------------------------------------------------------------------------------------
// Hand-checked sentences for structures the builder doesn't make. Alternatives list the common
// natural orders of the same words, not every grammatically possible permutation.

type CuratedSentence = { level: VocabularyLevel; answers: string[] };

const CURATED: Record<SentenceLanguage, CuratedSentence[]> = {
  de: [
    {
      level: 'a1',
      answers: ['Ich lerne jeden Tag Deutsch.', 'Jeden Tag lerne ich Deutsch.', 'Deutsch lerne ich jeden Tag.'],
    },
    { level: 'a1', answers: ['Heute geht sie ins Kino.', 'Sie geht heute ins Kino.', 'Ins Kino geht sie heute.'] },
    { level: 'a1', answers: ['Der Hund schläft im Garten.', 'Im Garten schläft der Hund.'] },
    {
      level: 'a1',
      answers: ['Morgen fährt er nach Berlin.', 'Er fährt morgen nach Berlin.', 'Nach Berlin fährt er morgen.'],
    },
    { level: 'a1', answers: ['Die Kinder spielen im Park.', 'Im Park spielen die Kinder.'] },
    { level: 'a2', answers: ['Ich habe einen Kaffee bestellt.', 'Einen Kaffee habe ich bestellt.'] },
    {
      level: 'a2',
      answers: ['Am Abend liest sie ein Buch.', 'Sie liest am Abend ein Buch.', 'Ein Buch liest sie am Abend.'],
    },
    {
      level: 'a2',
      answers: [
        'Wir stehen jeden Morgen um sieben Uhr auf.',
        'Jeden Morgen stehen wir um sieben Uhr auf.',
        'Um sieben Uhr stehen wir jeden Morgen auf.',
      ],
    },
    {
      level: 'a2',
      answers: ['Er ruft heute seine Mutter an.', 'Heute ruft er seine Mutter an.', 'Seine Mutter ruft er heute an.'],
    },
    { level: 'b1', answers: ['Ich bleibe zu Hause, weil ich krank bin.', 'Weil ich krank bin, bleibe ich zu Hause.'] },
    { level: 'b1', answers: ['Sie sagt, dass sie morgen kommt.', 'Dass sie morgen kommt, sagt sie.'] },
    { level: 'b1', answers: ['Wenn es regnet, nehme ich den Bus.', 'Ich nehme den Bus, wenn es regnet.'] },
    {
      level: 'b2',
      answers: ['Obwohl er müde war, hat er noch gearbeitet.', 'Er hat noch gearbeitet, obwohl er müde war.'],
    },
    { level: 'b2', answers: ['Das Buch, das ich gestern gekauft habe, ist spannend.'] },
    {
      level: 'c1',
      answers: [
        'Hätte ich mehr Zeit gehabt, wäre ich mitgekommen.',
        'Ich wäre mitgekommen, hätte ich mehr Zeit gehabt.',
      ],
    },
    {
      level: 'c1',
      answers: [
        'Der Brief wurde gestern von meiner Schwester geschrieben.',
        'Gestern wurde der Brief von meiner Schwester geschrieben.',
        'Von meiner Schwester wurde der Brief gestern geschrieben.',
      ],
    },
    { level: 'c2', answers: ['Je länger ich darüber nachdenke, desto weniger verstehe ich es.'] },
    { level: 'c2', answers: ['Es wäre besser gewesen, früher damit anzufangen.'] },
    // A2: the verb bracket (Perfekt, modal verbs, separable verbs) and time before place.
    {
      level: 'a2',
      answers: [
        'Gestern sind wir mit dem Zug nach Hamburg gefahren.',
        'Wir sind gestern mit dem Zug nach Hamburg gefahren.',
        'Mit dem Zug sind wir gestern nach Hamburg gefahren.',
        'Nach Hamburg sind wir gestern mit dem Zug gefahren.',
      ],
    },
    { level: 'a2', answers: ['Ich muss morgen früh aufstehen.', 'Morgen muss ich früh aufstehen.'] },
    { level: 'a2', answers: ['Kannst du mir bitte das Salz geben?', 'Kannst du mir das Salz bitte geben?'] },
    {
      level: 'a2',
      answers: [
        'Am Wochenende kaufe ich immer auf dem Markt ein.',
        'Ich kaufe am Wochenende immer auf dem Markt ein.',
        'Auf dem Markt kaufe ich am Wochenende immer ein.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Sie hat ihrem Bruder ein Buch geschenkt.',
        'Ihrem Bruder hat sie ein Buch geschenkt.',
        'Ein Buch hat sie ihrem Bruder geschenkt.',
      ],
    },
    { level: 'a2', answers: ['Warum bist du gestern nicht gekommen?'] },
    // B1: subordinate clauses send the verb to the end; a clause in front counts as position one.
    { level: 'b1', answers: ['Ich weiß nicht, ob er heute Zeit hat.'] },
    {
      level: 'b1',
      answers: ['Als ich klein war, wohnten wir auf dem Land.', 'Wir wohnten auf dem Land, als ich klein war.'],
    },
    {
      level: 'b1',
      answers: ['Er lernt Deutsch, um in Wien zu studieren.', 'Um in Wien zu studieren, lernt er Deutsch.'],
    },
    { level: 'b1', answers: ['Ich freue mich darauf, dich bald wiederzusehen.'] },
    {
      level: 'b1',
      answers: ['Bevor wir essen, waschen wir uns die Hände.', 'Wir waschen uns die Hände, bevor wir essen.'],
    },
    { level: 'b1', answers: ['Kannst du mir sagen, wo der Bahnhof ist?'] },
    { level: 'b1', answers: ['Das ist der Mann, der mir geholfen hat.'] },
    {
      level: 'b1',
      answers: [
        'Ich würde gern mehr reisen, wenn ich mehr Zeit hätte.',
        'Wenn ich mehr Zeit hätte, würde ich gern mehr reisen.',
      ],
    },
    // B2: relative clauses with prepositions, passive with modal verbs, two-part connectors.
    {
      level: 'b2',
      answers: [
        'Nachdem sie gegessen hatten, gingen sie spazieren.',
        'Sie gingen spazieren, nachdem sie gegessen hatten.',
      ],
    },
    {
      level: 'b2',
      answers: ['Die Rechnung muss bis Freitag bezahlt werden.', 'Bis Freitag muss die Rechnung bezahlt werden.'],
    },
    {
      level: 'b2',
      answers: ['Er spricht sowohl Englisch als auch Spanisch.', 'Er spricht sowohl Spanisch als auch Englisch.'],
    },
    {
      level: 'b2',
      answers: [
        'Entweder kommst du mit, oder du bleibst zu Hause.',
        'Entweder du kommst mit, oder du bleibst zu Hause.',
        'Du kommst entweder mit, oder du bleibst zu Hause.',
      ],
    },
    { level: 'b2', answers: ['Ich habe weder Zeit noch Lust.', 'Ich habe weder Lust noch Zeit.'] },
    { level: 'b2', answers: ['Das ist die Kollegin, mit der ich zusammenarbeite.'] },
    {
      level: 'b2',
      answers: [
        'Statt zu lernen, hat er den ganzen Abend ferngesehen.',
        'Er hat den ganzen Abend ferngesehen, statt zu lernen.',
      ],
    },
    { level: 'b2', answers: ['Sie tat so, als ob sie nichts gehört hätte.'] },
    {
      level: 'b2',
      answers: ['Trotz des Regens sind wir spazieren gegangen.', 'Wir sind trotz des Regens spazieren gegangen.'],
    },
    {
      level: 'b2',
      answers: [
        'Ich lasse mein Auto morgen reparieren.',
        'Morgen lasse ich mein Auto reparieren.',
        'Mein Auto lasse ich morgen reparieren.',
      ],
    },
    {
      level: 'b2',
      answers: ['Er ist nicht nur klug, sondern auch fleißig.', 'Er ist nicht nur fleißig, sondern auch klug.'],
    },
    {
      level: 'b2',
      answers: [
        'Seitdem er in Berlin wohnt, sehen wir uns selten.',
        'Wir sehen uns selten, seitdem er in Berlin wohnt.',
      ],
    },
    {
      level: 'b2',
      answers: ['Ohne ein Wort zu sagen, verließ sie den Raum.', 'Sie verließ den Raum, ohne ein Wort zu sagen.'],
    },
    { level: 'b2', answers: ['Je mehr ich übe, desto besser spreche ich.'] },
    // C1: conditional clauses without wenn, passive alternatives, three verbs at the end.
    {
      level: 'c1',
      answers: ['Sollte es morgen regnen, fällt das Konzert aus.', 'Das Konzert fällt aus, sollte es morgen regnen.'],
    },
    {
      level: 'c1',
      answers: ['Das Problem lässt sich nicht so einfach lösen.', 'So einfach lässt sich das Problem nicht lösen.'],
    },
    { level: 'c1', answers: ['Er behauptet, den Vertrag nie unterschrieben zu haben.'] },
    { level: 'c1', answers: ['Ich weiß, dass er das nicht hätte sagen sollen.'] },
    {
      level: 'c1',
      answers: [
        'Wäre sie früher losgefahren, hätte sie den Zug erreicht.',
        'Sie hätte den Zug erreicht, wäre sie früher losgefahren.',
      ],
    },
    { level: 'c1', answers: ['Die Ergebnisse, auf die wir so lange gewartet haben, liegen endlich vor.'] },
    {
      level: 'c1',
      answers: [
        'Anstatt sich zu beschweren, sollte man selbst etwas ändern.',
        'Man sollte selbst etwas ändern, anstatt sich zu beschweren.',
      ],
    },
    {
      level: 'c1',
      answers: ['Der Antrag ist bis Ende des Monats einzureichen.', 'Bis Ende des Monats ist der Antrag einzureichen.'],
    },
    {
      level: 'c1',
      answers: [
        'Wie sich später herausstellte, war alles ein Missverständnis.',
        'Alles war ein Missverständnis, wie sich später herausstellte.',
      ],
    },
    { level: 'c1', answers: ['Es wird vermutet, dass der Brand absichtlich gelegt wurde.'] },
    {
      level: 'c1',
      answers: [
        'Soweit ich weiß, ist die Entscheidung noch nicht gefallen.',
        'Die Entscheidung ist, soweit ich weiß, noch nicht gefallen.',
      ],
    },
    {
      level: 'c1',
      answers: [
        'Dadurch, dass er täglich übt, macht er schnelle Fortschritte.',
        'Er macht dadurch schnelle Fortschritte, dass er täglich übt.',
      ],
    },
    { level: 'c1', answers: ['Kaum hatte er das Haus verlassen, begann es zu regnen.'] },
    { level: 'c1', answers: ['Sie scheint die Nachricht noch nicht gelesen zu haben.'] },
    // C2: extended participle phrases, concessive clauses and the full verb cluster.
    { level: 'c2', answers: ['Die von der Regierung beschlossenen Maßnahmen stoßen auf Kritik.'] },
    { level: 'c2', answers: ['Wie dem auch sei, wir müssen heute eine Entscheidung treffen.'] },
    { level: 'c2', answers: ['So sehr er sich auch bemühte, es gelang ihm nicht.'] },
    {
      level: 'c2',
      answers: [
        'Er soll das Geld schon vor Jahren ins Ausland gebracht haben.',
        'Schon vor Jahren soll er das Geld ins Ausland gebracht haben.',
        'Das Geld soll er schon vor Jahren ins Ausland gebracht haben.',
      ],
    },
    { level: 'c2', answers: ['Das Angebot war zu gut, als dass man es hätte ablehnen können.'] },
    { level: 'c2', answers: ['Mag er auch recht haben, sein Ton war unangemessen.'] },
    { level: 'c2', answers: ['Nicht dass ich wüsste, aber ich frage gern noch einmal nach.'] },
    {
      level: 'c2',
      answers: [
        'Ohne dass es jemand bemerkt hätte, war sie verschwunden.',
        'Sie war verschwunden, ohne dass es jemand bemerkt hätte.',
      ],
    },
    { level: 'c2', answers: ['Wer auch immer das behauptet hat, der irrt sich.'] },
    { level: 'c2', answers: ['Es bleibt abzuwarten, ob sich die Lage bessern wird.'] },
    {
      level: 'c2',
      answers: [
        'Dem Bericht zufolge hätte der Unfall vermieden werden können.',
        'Der Unfall hätte dem Bericht zufolge vermieden werden können.',
      ],
    },
    { level: 'c2', answers: ['Kaum dass er angekommen war, musste er schon wieder aufbrechen.'] },
    { level: 'c2', answers: ['Was auch immer geschehen mag, ich stehe zu dir.'] },
    { level: 'c2', answers: ['Gesetzt den Fall, er sagt ab, wer übernimmt dann die Leitung?'] },
    {
      level: 'a1',
      answers: [
        'Am Morgen trinkt sie einen warmen Tee.',
        'Sie trinkt am Morgen einen warmen Tee.',
        'Einen warmen Tee trinkt sie am Morgen.',
      ],
    },
    {
      level: 'a1',
      answers: ['Meine Schwester wohnt in einer kleinen Stadt.', 'In einer kleinen Stadt wohnt meine Schwester.'],
    },
    {
      level: 'a1',
      answers: ['Der Zug fährt um acht Uhr ab.', 'Um acht Uhr fährt der Zug ab.'],
    },
    {
      level: 'a1',
      answers: [
        'Wir gehen heute mit dem Hund spazieren.',
        'Heute gehen wir mit dem Hund spazieren.',
        'Mit dem Hund gehen wir heute spazieren.',
      ],
    },
    {
      level: 'a1',
      answers: ['Die Katze schläft auf dem warmen Sofa.', 'Auf dem warmen Sofa schläft die Katze.'],
    },
    { level: 'a1', answers: ['Kannst du mir bitte das Fenster öffnen?'] },
    {
      level: 'a2',
      answers: [
        'Ich habe gestern meiner Großmutter einen Brief geschrieben.',
        'Gestern habe ich meiner Großmutter einen Brief geschrieben.',
        'Meiner Großmutter habe ich gestern einen Brief geschrieben.',
        'Einen Brief habe ich gestern meiner Großmutter geschrieben.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Wir müssen noch die Fahrkarten am Schalter kaufen.',
        'Wir müssen die Fahrkarten noch am Schalter kaufen.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Nach dem Frühstück räumt er die Küche auf.',
        'Er räumt nach dem Frühstück die Küche auf.',
        'Die Küche räumt er nach dem Frühstück auf.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Die Kinder haben im Garten einen Schneemann gebaut.',
        'Im Garten haben die Kinder einen Schneemann gebaut.',
        'Einen Schneemann haben die Kinder im Garten gebaut.',
      ],
    },
    {
      level: 'a2',
      answers: ['Ich freue mich schon auf den nächsten Urlaub.', 'Auf den nächsten Urlaub freue ich mich schon.'],
    },
    { level: 'a2', answers: ['Wohin hast du meine blaue Jacke gelegt?'] },
    {
      level: 'b1',
      answers: [
        'Nachdem wir zu Abend gegessen hatten, gingen wir noch eine Runde spazieren.',
        'Wir gingen noch eine Runde spazieren, nachdem wir zu Abend gegessen hatten.',
      ],
    },
    { level: 'b1', answers: ['Ich habe ihn gefragt, ob er uns am Samstag helfen kann.'] },
    { level: 'b1', answers: ['Der Mann, dessen Auto vor unserem Haus steht, ist mein Nachbar.'] },
    { level: 'b1', answers: ['Je früher wir losfahren, desto eher erreichen wir den Berg.'] },
    { level: 'b1', answers: ['Sie hat sich entschieden, ein Jahr im Ausland zu arbeiten.'] },
    { level: 'b1', answers: ['Während ich den Tisch deckte, klingelte plötzlich das Telefon.'] },
    { level: 'b2', answers: ['Trotz der schlechten Wettervorhersage entschieden wir uns für eine Wanderung.'] },
    { level: 'b2', answers: ['Der Antrag, den sie gestern eingereicht hat, wird nächste Woche geprüft.'] },
    { level: 'b2', answers: ['Infolge des starken Regens wurden mehrere Straßen gesperrt.'] },
    { level: 'b2', answers: ['Es wird erwartet, dass die Verhandlungen bis Freitag abgeschlossen werden.'] },
    { level: 'b2', answers: ['Nicht nur die Mieten, sondern auch die Lebensmittel sind teurer geworden.'] },
    {
      level: 'b2',
      answers: [
        'Anstatt die Fehler zu vertuschen, sollte die Firma offen darüber sprechen.',
        'Die Firma sollte offen darüber sprechen, anstatt die Fehler zu vertuschen.',
      ],
    },
    {
      level: 'b2',
      answers: [
        'Wenn ich mehr Geld hätte, würde ich eine Weltreise machen.',
        'Ich würde eine Weltreise machen, wenn ich mehr Geld hätte.',
      ],
    },
    { level: 'c1', answers: ['Je länger die Verhandlungen dauerten, desto größer wurde das Misstrauen.'] },
    { level: 'c1', answers: ['Es sei darauf hingewiesen, dass die Frist nicht verlängert wird.'] },
    { level: 'c1', answers: ['Der Bericht, auf den sich die Ministerin beruft, ist umstritten.'] },
    { level: 'c1', answers: ['Hätte die Gemeinde frühzeitig investiert, wäre der Schaden geringer ausgefallen.'] },
    { level: 'c1', answers: ['Die Maßnahme ist sowohl wirtschaftlich als auch ökologisch sinnvoll.'] },
    { level: 'c1', answers: ['Kaum war das Konzert beendet, strömten die Besucher auf den Platz.'] },
    { level: 'c2', answers: ['Die zur Abstimmung gestellte Reform wurde mit knapper Mehrheit angenommen.'] },
    { level: 'c2', answers: ['Mag die Kritik auch berechtigt sein, so ändert sie nichts an der Entscheidung.'] },
    {
      level: 'c2',
      answers: ['Nicht zuletzt deshalb, weil die Kosten explodiert sind, fordert die Opposition einen Neuanfang.'],
    },
    { level: 'c2', answers: ['Dem Gutachten zufolge hätte die Sanierung deutlich günstiger ausfallen können.'] },
    { level: 'c2', answers: ['Wer glaubt, eine solche Frage lasse sich mit einer Statistik beantworten, irrt.'] },
    { level: 'c2', answers: ['Ohne dass die Öffentlichkeit davon erfahren hätte, wurde der Vertrag unterzeichnet.'] },
    {
      level: 'a1',
      answers: ['Der Bäcker verkauft warmes Brot.', 'Warmes Brot verkauft der Bäcker.'],
    },
    {
      level: 'a1',
      answers: ['Am Samstag spielt mein Bruder Fußball.', 'Mein Bruder spielt am Samstag Fußball.'],
    },
    {
      level: 'a1',
      answers: ['Die Kinder gehen in die Schule.', 'In die Schule gehen die Kinder.'],
    },
    {
      level: 'a1',
      answers: [
        'Ich trinke morgens einen Kaffee.',
        'Morgens trinke ich einen Kaffee.',
        'Einen Kaffee trinke ich morgens.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Wir haben am Wochenende unsere Freunde besucht.',
        'Am Wochenende haben wir unsere Freunde besucht.',
        'Unsere Freunde haben wir am Wochenende besucht.',
      ],
    },
    {
      level: 'a2',
      answers: ['Die Lehrerin erklärt uns die neue Aufgabe.', 'Uns erklärt die Lehrerin die neue Aufgabe.'],
    },
    {
      level: 'a2',
      answers: [
        'Er möchte im Sommer nach Italien fahren.',
        'Im Sommer möchte er nach Italien fahren.',
        'Nach Italien möchte er im Sommer fahren.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Ich habe meinen Schlüssel in der Tasche gefunden.',
        'In der Tasche habe ich meinen Schlüssel gefunden.',
        'Meinen Schlüssel habe ich in der Tasche gefunden.',
      ],
    },
    {
      level: 'b1',
      answers: [
        'Obwohl es stark regnete, gingen die Kinder nach draußen.',
        'Die Kinder gingen nach draußen, obwohl es stark regnete.',
      ],
    },
    { level: 'b1', answers: ['Mein Nachbar, der aus Polen kommt, spricht vier Sprachen.'] },
    { level: 'b1', answers: ['Sie fragte mich, warum ich so spät gekommen war.'] },
    { level: 'b1', answers: ['Je mehr ich lese, desto besser verstehe ich die Texte.'] },
    { level: 'b2', answers: ['Die Entscheidung, die gestern getroffen wurde, hat viele überrascht.'] },
    {
      level: 'b2',
      answers: ['Dank der neuen Technik sparen wir viel Zeit.', 'Wir sparen dank der neuen Technik viel Zeit.'],
    },
    { level: 'b2', answers: ['Es ist wichtig, dass alle die Regeln kennen.'] },
    { level: 'b2', answers: ['Mir wurde gesagt, dass der Termin verschoben wurde.'] },
    {
      level: 'c1',
      answers: [
        'Sofern die Finanzierung gesichert ist, beginnt das Projekt im Herbst.',
        'Das Projekt beginnt im Herbst, sofern die Finanzierung gesichert ist.',
      ],
    },
    { level: 'c1', answers: ['Die Ergebnisse der Studie legen nahe, dass die Maßnahme wirkt.'] },
    { level: 'c1', answers: ['Anders als erwartet verlief die Abstimmung friedlich.'] },
    { level: 'c1', answers: ['Es lässt sich nicht leugnen, dass das System an Grenzen stößt.'] },
    { level: 'c2', answers: ['Der Vorwurf, die Behörde habe versagt, ist nicht von der Hand zu weisen.'] },
    {
      level: 'c2',
      answers: [
        'Ungeachtet der Kritik hielt die Ministerin an ihrem Plan fest.',
        'Die Ministerin hielt ungeachtet der Kritik an ihrem Plan fest.',
      ],
    },
    { level: 'c2', answers: ['Die Folgen der Entscheidung werden erst nach Generationen sichtbar.'] },
    {
      level: 'c2',
      answers: [
        'Was immer die Beweggründe des Täters waren, die Tat bleibt unentschuldbar.',
        'Die Tat bleibt unentschuldbar, was immer die Beweggründe des Täters waren.',
      ],
    },
    { level: 'a1', answers: ['Die Sonne scheint heute besonders hell.', 'Heute scheint die Sonne besonders hell.'] },
    {
      level: 'a1',
      answers: [
        'Mein Vater kocht am Sonntag eine Suppe.',
        'Am Sonntag kocht mein Vater eine Suppe.',
        'Eine Suppe kocht mein Vater am Sonntag.',
      ],
    },
    { level: 'a1', answers: ['Wo wohnt deine neue Nachbarin?'] },
    {
      level: 'a2',
      answers: [
        'Ich habe das Fenster geöffnet und die Küche geputzt.',
        'Ich habe die Küche geputzt und das Fenster geöffnet.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Sie will nächste Woche ihre Tante in Hamburg besuchen.',
        'Nächste Woche will sie ihre Tante in Hamburg besuchen.',
      ],
    },
    { level: 'a2', answers: ['Hast du deine Medikamente schon genommen?'] },
    { level: 'b1', answers: ['Der Film, den wir gestern gesehen haben, war sehr spannend.'] },
    {
      level: 'b1',
      answers: [
        'Sie zog nach Berlin, weil sie dort studieren wollte.',
        'Weil sie dort studieren wollte, zog sie nach Berlin.',
      ],
    },
    { level: 'b1', answers: ['Kannst du mir erklären, wie dieses Gerät funktioniert?'] },
    { level: 'b2', answers: ['Je höher die Mieten steigen, desto mehr Familien verlassen die Innenstadt.'] },
    { level: 'b2', answers: ['Es wird angenommen, dass die Zustimmung langsam zunimmt.'] },
    { level: 'b2', answers: ['Die Regierung steht unter Druck, schnelle Lösungen zu finden.'] },
    { level: 'c1', answers: ['Die Maßnahme wurde trotz erheblicher Bedenken in Kraft gesetzt.'] },
    { level: 'c1', answers: ['Soweit ich die Diskussion verfolgt habe, gibt es noch keinen Kompromiss.'] },
    { level: 'c1', answers: ['Nicht nur die Bürger, sondern auch die Verwaltung fordert mehr Transparenz.'] },
    { level: 'c2', answers: ['Die Ergebnisse lassen darauf schließen, dass die Reform ihre Ziele verfehlt hat.'] },
    { level: 'c2', answers: ['Obgleich die Prognosen düster waren, blieb der Markt überraschend stabil.'] },
    { level: 'c2', answers: ['Wenngleich das Vorhaben scheiterte, hat es die Debatte verändert.'] },
  ],
  en: [
    { level: 'a1', answers: ['I learn English every day.', 'Every day, I learn English.'] },
    { level: 'a1', answers: ['The dog sleeps in the garden.', 'In the garden, the dog sleeps.'] },
    { level: 'a1', answers: ['He drives to London on Mondays.', 'On Mondays, he drives to London.'] },
    { level: 'a1', answers: ['The children play in the park.', 'In the park, the children play.'] },
    { level: 'a1', answers: ['We buy fresh bread every morning.', 'Every morning, we buy fresh bread.'] },
    { level: 'a2', answers: ['I have ordered a coffee.'] },
    { level: 'a2', answers: ['She reads a book in the evening.', 'In the evening, she reads a book.'] },
    {
      level: 'a2',
      answers: [
        'We get up at seven every morning.',
        'Every morning, we get up at seven.',
        'At seven every morning, we get up.',
      ],
    },
    { level: 'a2', answers: ['Does he call his mother every day?'] },
    { level: 'b1', answers: ['I am staying at home because I am ill.', 'Because I am ill, I am staying at home.'] },
    { level: 'b1', answers: ['She says that she will come tomorrow.'] },
    { level: 'b1', answers: ['If it rains, I take the bus.', 'I take the bus if it rains.'] },
    { level: 'b2', answers: ['Although he was tired, he kept working.', 'He kept working although he was tired.'] },
    { level: 'b2', answers: ['The book that I bought yesterday is exciting.'] },
    {
      level: 'c1',
      answers: ['Had I had more time, I would have come along.', 'I would have come along had I had more time.'],
    },
    {
      level: 'c1',
      answers: [
        'The letter was written by my sister yesterday.',
        'Yesterday, the letter was written by my sister.',
        'The letter was written yesterday by my sister.',
      ],
    },
    { level: 'c2', answers: ['The longer I think about it, the less I understand it.'] },
    {
      level: 'c2',
      answers: ['Never have I seen such a beautiful sunset.', 'I have never seen such a beautiful sunset.'],
    },
    { level: 'a1', answers: ['My sister lives in a small town.'] },
    {
      level: 'a1',
      answers: ['We go to school by bus every morning.', 'Every morning, we go to school by bus.'],
    },
    {
      level: 'a1',
      answers: ['The cat is sleeping on the warm sofa.', 'On the warm sofa, the cat is sleeping.'],
    },
    { level: 'a1', answers: ['Can you open the window for me, please?'] },
    { level: 'a1', answers: ['My brother has a red bike and a blue helmet.'] },
    { level: 'a1', answers: ['Do you like green tea or black coffee?'] },
    { level: 'a1', answers: ['There is a small park behind our house.'] },
    {
      level: 'a2',
      answers: [
        'Yesterday, we visited our grandmother in the countryside.',
        'We visited our grandmother in the countryside yesterday.',
      ],
    },
    {
      level: 'a2',
      answers: ['She is going to start her new job next Monday.', 'Next Monday, she is going to start her new job.'],
    },
    { level: 'a2', answers: ['I have already finished my homework, but I still need to practise the piano.'] },
    { level: 'a2', answers: ['The train was so late that we missed the last bus.'] },
    { level: 'a2', answers: ['Could you tell me where the nearest pharmacy is?'] },
    { level: 'a2', answers: ['If it rains tomorrow, we will stay at home and watch a film.'] },
    {
      level: 'b1',
      answers: [
        'I have been learning Spanish for three years, and I still make mistakes.',
        'For three years, I have been learning Spanish, and I still make mistakes.',
      ],
    },
    { level: 'b1', answers: ['The man who lives next door works as a nurse at the local hospital.'] },
    {
      level: 'b1',
      answers: [
        'Although the museum was crowded, we managed to see every exhibition.',
        'We managed to see every exhibition, although the museum was crowded.',
      ],
    },
    { level: 'b1', answers: ['My parents asked me whether I wanted to study abroad next year.'] },
    { level: 'b1', answers: ['You should recharge the battery before it goes completely flat.'] },
    { level: 'b1', answers: ['The café that opened last month serves excellent homemade cake.'] },
    { level: 'b2', answers: ['Not only did the company cut costs, but it also reduced its carbon emissions.'] },
    {
      level: 'b2',
      answers: [
        'Had the council acted earlier, the bridge would not have collapsed.',
        'The bridge would not have collapsed had the council acted earlier.',
      ],
    },
    { level: 'b2', answers: ['The report, which was published yesterday, criticises the lack of affordable housing.'] },
    {
      level: 'b2',
      answers: [
        'Despite having little experience, she was offered the position of team leader.',
        'She was offered the position of team leader despite having little experience.',
      ],
    },
    { level: 'b2', answers: ['It is essential that every employee be informed about the new safety rules.'] },
    {
      level: 'b2',
      answers: ['The more we invest in public transport, the fewer cars there will be in the city centre.'],
    },
    { level: 'c1', answers: ['Scarcely had the meeting begun when the fire alarm went off.'] },
    { level: 'c1', answers: ['Were the government to raise taxes again, public support would fall sharply.'] },
    { level: 'c1', answers: ['The proposal, having been rejected twice, was finally withdrawn by its author.'] },
    { level: 'c1', answers: ['It is by no means certain that the new policy will reduce inequality.'] },
    {
      level: 'c1',
      answers: ['What the committee failed to recognise was that the data had been collected inconsistently.'],
    },
    { level: 'c1', answers: ['Seldom have so many people relied on a single fragile system.'] },
    { level: 'c2', answers: ['Only after the last witness had spoken did the jury begin its deliberations.'] },
    { level: 'c2', answers: ['But for the intervention of a passing stranger, the outcome might have been fatal.'] },
    { level: 'c2', answers: ['The extent to which social media shapes public opinion remains fiercely contested.'] },
    { level: 'c2', answers: ['It is not so much the cost that worries residents as the loss of green space.'] },
    { level: 'c2', answers: ['Having been warned about the storm, the sailors decided to remain in harbour.'] },
    { level: 'c2', answers: ['Under no circumstances should such sensitive information be shared without consent.'] },
    {
      level: 'a1',
      answers: ['The baker sells warm bread every morning.', 'Every morning, the baker sells warm bread.'],
    },
    {
      level: 'a1',
      answers: ['My brother plays football on Saturdays.', 'On Saturdays, my brother plays football.'],
    },
    {
      level: 'a1',
      answers: ['The children go to school by bike.', 'By bike, the children go to school.'],
    },
    {
      level: 'a1',
      answers: ['I drink a cup of coffee every morning.', 'Every morning, I drink a cup of coffee.'],
    },
    {
      level: 'a2',
      answers: ['We visited our friends at the weekend.', 'At the weekend, we visited our friends.'],
    },
    { level: 'a2', answers: ['The teacher explained the new task to us.'] },
    {
      level: 'a2',
      answers: ['He wants to travel to Italy in the summer.', 'In the summer, he wants to travel to Italy.'],
    },
    {
      level: 'a2',
      answers: ['I found my key in the pocket of my coat.', 'In the pocket of my coat, I found my key.'],
    },
    {
      level: 'b1',
      answers: [
        'Although it rained heavily, the children went outside.',
        'The children went outside, although it rained heavily.',
      ],
    },
    { level: 'b1', answers: ['My neighbour, who comes from Poland, speaks four languages.'] },
    { level: 'b1', answers: ['She asked me why I had come home so late.'] },
    { level: 'b1', answers: ['The more I read, the better I understand the texts.'] },
    { level: 'b2', answers: ['The decision that was made yesterday surprised many people.'] },
    {
      level: 'b2',
      answers: [
        'Thanks to the new technology, we save a lot of time.',
        'We save a lot of time thanks to the new technology.',
      ],
    },
    { level: 'b2', answers: ['It is important that everyone knows the rules.'] },
    { level: 'b2', answers: ['I was told that the meeting had been postponed.'] },
    {
      level: 'c1',
      answers: [
        'Provided that the funding is secured, the project will start in autumn.',
        'The project will start in autumn, provided that the funding is secured.',
      ],
    },
    { level: 'c1', answers: ['The findings of the study suggest that the measure is effective.'] },
    { level: 'c1', answers: ['Contrary to expectations, the vote passed peacefully.'] },
    { level: 'c1', answers: ['It cannot be denied that the system is reaching its limits.'] },
    { level: 'c2', answers: ['The accusation that the authority had failed cannot simply be dismissed.'] },
    {
      level: 'c2',
      answers: [
        'Despite the criticism, the minister stuck to her plan.',
        'The minister stuck to her plan despite the criticism.',
      ],
    },
    { level: 'c2', answers: ['The consequences of the decision will only become clear to future generations.'] },
    {
      level: 'c2',
      answers: [
        'Whatever the motives of the offender were, the act remains inexcusable.',
        'The act remains inexcusable, whatever the motives of the offender were.',
      ],
    },
    { level: 'a1', answers: ['The sun is very bright today.', 'Today, the sun is very bright.'] },
    { level: 'a1', answers: ['My father cooks soup on Sundays.', 'On Sundays, my father cooks soup.'] },
    { level: 'a1', answers: ['Where does your new neighbour live?'] },
    {
      level: 'a2',
      answers: ['I opened the window and cleaned the kitchen.', 'I cleaned the kitchen and opened the window.'],
    },
    {
      level: 'a2',
      answers: [
        'She wants to visit her aunt in London next week.',
        'Next week, she wants to visit her aunt in London.',
      ],
    },
    { level: 'a2', answers: ['Have you taken your medicine yet?'] },
    { level: 'b1', answers: ['The film that we saw yesterday was really exciting.'] },
    {
      level: 'b1',
      answers: [
        'She moved to Berlin because she wanted to study there.',
        'Because she wanted to study there, she moved to Berlin.',
      ],
    },
    { level: 'b1', answers: ['Can you explain to me how this machine works?'] },
    { level: 'b2', answers: ['The higher the rent, the more families leave the city centre.'] },
    { level: 'b2', answers: ['It is assumed that public support is slowly increasing.'] },
    { level: 'b2', answers: ['The government is under pressure to find quick solutions.'] },
    { level: 'c1', answers: ['The measure was introduced despite considerable concerns.'] },
    { level: 'c1', answers: ['As far as I can follow the debate, there is no compromise yet.'] },
    { level: 'c1', answers: ['Not only citizens but also the administration demands more transparency.'] },
    { level: 'c2', answers: ['The results suggest that the reform has failed to meet its aims.'] },
    { level: 'c2', answers: ['Although the forecasts were grim, the market remained surprisingly stable.'] },
    { level: 'c2', answers: ['Even though the project failed, it changed the debate.'] },
    // A2 depth wave: everyday situations with past, future and connectors.
    { level: 'a2', answers: ['The blue jacket was too expensive, so she bought the red one.'] },
    {
      level: 'a2',
      answers: [
        'While we were waiting for the bus, it began to rain.',
        'It began to rain while we were waiting for the bus.',
      ],
    },
    {
      level: 'a2',
      answers: [
        'Before we left the house, we turned off all the lights.',
        'We turned off all the lights before we left the house.',
      ],
    },
    { level: 'a2', answers: ['The children have already eaten their sandwiches in the park.'] },
    // B1 depth wave: relatives, conditionals, past perfect, purpose and connectors.
    {
      level: 'b1',
      answers: [
        'My neighbour has been repairing his old bicycle since Monday.',
        'Since Monday, my neighbour has been repairing his old bicycle.',
      ],
    },
    {
      level: 'b1',
      answers: [
        'If you leave the window open, the cat will jump onto the table.',
        'The cat will jump onto the table if you leave the window open.',
      ],
    },
    {
      level: 'b1',
      answers: [
        'The station was closed for two hours because of the storm.',
        'Because of the storm, the station was closed for two hours.',
      ],
    },
    { level: 'b1', answers: ['She asked her brother to help her carry the shopping upstairs.'] },
    {
      level: 'b1',
      answers: [
        'By the time we arrived at the cinema, the film had already started.',
        'The film had already started by the time we arrived at the cinema.',
      ],
    },
    {
      level: 'b1',
      answers: [
        'Although the instructions were clear, nobody knew how to open the box.',
        'Nobody knew how to open the box although the instructions were clear.',
      ],
    },
    { level: 'b1', answers: ['We are looking forward to hearing from you as soon as possible.'] },
    { level: 'b1', answers: ['You must not park your car in front of the fire station.'] },
    // B2 depth wave: inversion, conditionals, relative clauses and formal connectors.
    {
      level: 'b2',
      answers: [
        'Had we known about the roadworks, we would have left home much earlier.',
        'We would have left home much earlier had we known about the roadworks.',
      ],
    },
    { level: 'b2', answers: ['The new bridge, which took three years to build, was opened to traffic last Friday.'] },
    {
      level: 'b2',
      answers: [
        'If the negotiations had gone differently, the contract might never have been signed.',
        'The contract might never have been signed if the negotiations had gone differently.',
      ],
    },
    { level: 'b2', answers: ['The more carefully you plan the journey, the less stressful the first day will be.'] },
    { level: 'b2', answers: ['Having finished the report early, she decided to take the afternoon off.'] },
    { level: 'b2', answers: ['Neither the manager nor the employees wanted to accept the new schedule.'] },
    {
      level: 'b2',
      answers: ['The village relies on tourism, which brings in most of its income during the summer.'],
    },
    {
      level: 'b2',
      answers: [
        'Despite the heavy rain, the outdoor concert continued as planned.',
        'The outdoor concert continued as planned despite the heavy rain.',
      ],
    },
    { level: 'b2', answers: ['The company is committed to reducing its waste by half before the end of next year.'] },
    // C1 depth wave: formal inversion, cleft sentences and concessive structures.
    {
      level: 'c1',
      answers: [
        'Should the weather improve, we will continue the hike along the ridge.',
        'We will continue the hike along the ridge should the weather improve.',
      ],
    },
    { level: 'c1', answers: ['Not until the results had been checked twice did the team publish its conclusions.'] },
    { level: 'c1', answers: ['The extent to which the new rules affect small businesses remains unclear.'] },
    {
      level: 'c1',
      answers: ['Had it not been for her quick thinking, the situation might have become far worse.'],
    },
    {
      level: 'c1',
      answers: ['What is often overlooked is the amount of unpaid work that goes into caring for relatives.'],
    },
    {
      level: 'c1',
      answers: [
        'Despite being criticised by several experts, the proposal was accepted without amendment.',
        'The proposal was accepted without amendment despite being criticised by several experts.',
      ],
    },
    { level: 'c1', answers: ['It remains to be seen whether the agreement will hold for more than a few months.'] },
    { level: 'c1', answers: ['The more we rely on automated decisions, the harder it becomes to challenge them.'] },
    { level: 'c1', answers: ['Such was the demand for tickets that the theatre added a second performance.'] },
    {
      level: 'c1',
      answers: ['Rather than waiting for instructions, she took the initiative and contacted the supplier herself.'],
    },
    {
      level: 'c1',
      answers: ['Little did the residents suspect how much the new road would change their neighbourhood.'],
    },
    // C2 depth wave: marked inversion, cleft structures and nuanced argument.
    {
      level: 'c2',
      answers: ['Were it not for the generosity of local volunteers, the shelter would have closed years ago.'],
    },
    {
      level: 'c2',
      answers: ['No sooner had the minister begun speaking than the protesters rose to their feet.'],
    },
    { level: 'c2', answers: ['So ingrained are these habits that people rarely question where they come from.'] },
    {
      level: 'c2',
      answers: ['It is precisely because the evidence is incomplete that the committee has postponed its verdict.'],
    },
    {
      level: 'c2',
      answers: ['What the report fails to address is the extent to which poverty shapes educational outcomes.'],
    },
    {
      level: 'c2',
      answers: ['Much as I admire her determination, I cannot support a strategy that ignores its costs.'],
    },
    {
      level: 'c2',
      answers: ['The question is not whether automation will change work, but on whose terms it will do so.'],
    },
    {
      level: 'c2',
      answers: ['To have preserved such a fragile ecosystem for so long is a remarkable achievement.'],
    },
    {
      level: 'c2',
      answers: ['Scarcely had the agreement been signed when both sides began accusing each other of bad faith.'],
    },
    {
      level: 'c2',
      answers: [
        'Notwithstanding the criticism it attracted, the reform produced measurable improvements in access to care.',
      ],
    },
    {
      level: 'c2',
      answers: ['The more carefully the assumptions are examined, the more questionable the conclusion appears.'],
    },
    { level: 'c2', answers: ['It would be misleading to suggest that the two approaches are mutually exclusive.'] },
  ],
};

// Words that keep their capital at the start of a sentence too: English "I" and German nouns
// that open a curated sentence (none do today besides those listed).
const KEEP_CAPITAL = new Set(['I', 'Deutsch', 'English', 'London', 'Berlin']);

function curatedExercise(language: SentenceLanguage, sentence: CuratedSentence): OrderExercise {
  const [first, ...rest] = sentenceTokens(sentence.answers[0]!);
  const tokens = [KEEP_CAPITAL.has(first!) ? first! : first!.toLocaleLowerCase(), ...rest];
  return { id: sentence.answers[0]!, language, structure: 'curated', tokens, answers: sentence.answers, parts: [] };
}

export function curatedExercises(language: SentenceLanguage, level: VocabularyLevel): OrderExercise[] {
  return CURATED[language]
    .filter((sentence) => sentence.level === level)
    .map((sentence) => curatedExercise(language, sentence));
}

// ---------------------------------------------------------------------------------------------
// The pool for one language and level.

const STRUCTURES_BY_LEVEL: Record<VocabularyLevel, Array<Exclude<SentenceStructure, 'curated'>>> = {
  a1: ['statement', 'inversion', 'question', 'negation'],
  a2: ['statement', 'inversion', 'question', 'wquestion', 'negation', 'modal', 'dative'],
  b1: ['inversion', 'question', 'wquestion', 'negation', 'modal', 'dative', 'dass', 'weil'],
  b2: ['inversion', 'wquestion', 'modal', 'dative', 'dass', 'weil'],
  c1: [],
  c2: [],
};

/**
 * Generated sentences come from the A1/A2 lexicon only, so high levels get none and B1/B2 get a
 * small, balanced set on top of their curated sentences.
 */
const GENERATED_LIMITS_BY_LEVEL: Record<VocabularyLevel, number> = {
  a1: 28,
  a2: 28,
  b1: 16,
  b2: 12,
  c1: 0,
  c2: 0,
};

function atOrBelow(level: VocabularyLevel, limit: VocabularyLevel): boolean {
  return vocabularyLevels.indexOf(level) <= vocabularyLevels.indexOf(limit);
}

/** A small seeded generator, so a level's pool (and so its review keys) stays the same across visits. */
export function seededRandom(seed: string): () => number {
  let state = 0;
  for (let index = 0; index < seed.length; index += 1) state = (Math.imul(state, 31) + seed.charCodeAt(index)) | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(values: readonly T[], random: () => number): T | undefined {
  return values.length > 0 ? values[Math.floor(random() * values.length)] : undefined;
}

export type PoolOptions = {
  /** How many generated sentences to aim for, capped by the level's limit (curated ones come on top). */
  count?: number;
  random?: () => number;
  /**
   * The vocabulary's metadata for the language, keyed by uppercased word. A German noun whose
   * entry names a different gender than the lexicon is left out rather than trusted either way.
   */
  metadata?: Readonly<Record<string, VocabularyMetadata>>;
};

/** Generated plus hand-checked word-order exercises for one language and level. */
export function orderExercisePool(
  language: SentenceLanguage,
  level: VocabularyLevel,
  options: PoolOptions = {},
): OrderExercise[] {
  const random = options.random ?? seededRandom(`${language}:${level}`);
  const levelLimit = GENERATED_LIMITS_BY_LEVEL[level];
  const limit = Math.max(0, Math.min(options.count ?? levelLimit, levelLimit));
  const metadata = options.metadata;
  const nounIds = Object.keys(NOUNS).filter((id) => {
    const entry = NOUNS[id]!;
    if (!atOrBelow(entry.level, level)) return false;
    if (language !== 'de' || !metadata) return true;
    const known = metadata[entry.de.word.toLocaleUpperCase()];
    return !known?.gender || known.gender === entry.de.gender;
  });
  const verbIds = Object.keys(VERBS).filter(
    (id) => atOrBelow(VERBS[id]!.level, level) && Boolean(verbConjugations[VERBS[id]!.de]),
  );
  const people = nounIds.filter((id) => NOUNS[id]!.kind === 'person');
  const subjects = nounIds.filter((id) => ['person', 'animal'].includes(NOUNS[id]!.kind));
  const modalIds = Object.keys(MODALS).filter(
    (id) => atOrBelow(MODALS[id]!.level, level) && Boolean(MODALS[id]![language]),
  );
  const timeIds = Object.keys(TIMES).filter((id) => Boolean(TIMES[id]![language]));
  const structures = STRUCTURES_BY_LEVEL[level];
  const generated = new Map<string, OrderExercise>();

  const buildCandidate = (structure: Exclude<SentenceStructure, 'curated'>): OrderExercise | null => {
    const verbPool = verbIds.filter((id) => {
      const entry = VERBS[id]!;
      if (structure === 'dative') return Boolean(entry.recipient);
      if (structure === 'modal') return !entry.noModal && !entry.unwelcome;
      if (structure === 'weil') return Boolean(entry.happyCause) && !entry.unwelcome;
      return true;
    });
    const verbId = pick(verbPool, random);
    if (!verbId) return null;
    const verb = VERBS[verbId]!;
    const usePronoun = structure !== 'dass' && structure !== 'weil' && random() < 0.3;
    const subjectPool = subjects.filter((id) => {
      if (!verb.subjects.includes(NOUNS[id]!.kind as 'person' | 'animal')) return false;
      if (structure === 'weil' && language === 'en' && !NOUNS[id]!.en.pronoun) return false;
      return true;
    });
    const subjectId = pick(subjectPool, random);
    if (!usePronoun && !subjectId) return null;
    const subjectAdjectives = subjectId
      ? NOUNS[subjectId]!.adjectives.filter((id) => atOrBelow(ADJECTIVES[id]!.level, level))
      : [];
    const adjectiveOn = random();
    const subject: SentenceSpec['subject'] = usePronoun
      ? { pronoun: pick(PRONOUN_IDS, random)! }
      : {
          noun: subjectId!,
          determiner: 'definite',
          ...(adjectiveOn < 0.2 && subjectAdjectives.length > 0 ? { adjective: pick(subjectAdjectives, random)! } : {}),
        };
    const objectId = pick(
      nounIds.filter((id) => fitsObject(verb, id) && id !== subjectId),
      random,
    );
    if (structure !== 'wquestion' && !objectId) return null;
    const objectAdjectives = objectId
      ? NOUNS[objectId]!.adjectives.filter((id) => atOrBelow(ADJECTIVES[id]!.level, level))
      : [];
    const object =
      structure === 'wquestion' || !objectId
        ? undefined
        : {
            noun: objectId,
            determiner: (verb.definiteOnly || random() < 0.4 ? 'definite' : 'indefinite') as Determiner,
            ...(adjectiveOn >= 0.2 && adjectiveOn < 0.7 && objectAdjectives.length > 0
              ? { adjective: pick(objectAdjectives, random)! }
              : {}),
          };
    const recipientId =
      structure === 'dative'
        ? pick(
            people.filter((id) => id !== subjectId),
            random,
          )
        : undefined;
    if (structure === 'dative' && !recipientId) return null;
    const objectKind = object && objectId ? NOUNS[objectId]!.kind : undefined;
    const canTakeTime =
      structure !== 'negation' && verb.time.length > 0 && (!objectKind || verb.time.includes(objectKind));
    if (structure === 'inversion' && !canTakeTime) return null;
    const wantsTime = structure === 'inversion' || (canTakeTime && random() < 0.5);
    const time = wantsTime && canTakeTime ? pick(timeIds, random) : undefined;
    if (structure === 'inversion' && !time) return null;
    const modalId = structure === 'modal' ? pick(modalIds, random) : undefined;
    if (structure === 'modal' && !modalId) return null;
    const spec: SentenceSpec = {
      structure,
      subject,
      verb: verbId,
      ...(object ? { object } : {}),
      ...(recipientId ? { recipient: { noun: recipientId, determiner: 'definite' as Determiner } } : {}),
      ...(time ? { time } : {}),
      ...(modalId ? { modal: modalId } : {}),
      ...(structure === 'dass' ? { frame: pick(Object.keys(DASS_FRAMES), random)! } : {}),
    };
    return composeSentence(language, spec);
  };

  if (limit > 0 && structures.length > 0) {
    const base = Math.floor(limit / structures.length);
    const remainder = limit % structures.length;
    structures.forEach((structure, index) => {
      const quota = base + (index < remainder ? 1 : 0);
      let made = 0;
      let attempts = 0;
      const maxAttempts = Math.max(120, quota * 240);
      while (made < quota && attempts < maxAttempts) {
        attempts += 1;
        const exercise = buildCandidate(structure);
        if (exercise && !generated.has(exercise.id)) {
          generated.set(exercise.id, exercise);
          made += 1;
        }
      }
    });
  }

  const pool = new Map<string, OrderExercise>();
  for (const exercise of generated.values()) pool.set(exercise.id, exercise);
  for (const exercise of curatedExercises(language, level)) {
    if (!pool.has(exercise.id)) pool.set(exercise.id, exercise);
  }
  return [...pool.values()];
}

/** Shuffles the tiles so they don't already spell out a correct answer, when that is possible. */
export function shuffleTiles(
  exercise: OrderExercise,
  shuffle: <T>(values: T[], random: () => number) => T[],
  random: () => number,
): string[] {
  let tiles = shuffle(exercise.tokens, random);
  for (let attempt = 0; attempt < 8 && matchOrder(exercise, tiles); attempt += 1)
    tiles = shuffle(exercise.tokens, random);
  return tiles;
}

export type OrderKeyAction = { type: 'pick'; index: number } | { type: 'undo' } | null;

export type OrderKeyStep = { action: OrderKeyAction; buffer: string; handled: boolean };

/** How long a typed number waits for a possible second digit before it commits to the tile. */
export const orderKeyTimeoutMs = 800;

/**
 * What a single key does while ordering a sentence's words: a number (1, or a multi-digit tile
 * number like 12) picks that tile (if it is still free), Backspace takes the last picked one back.
 * Nothing happens once the order is checked.
 */
export function orderKeyAction(
  key: string,
  tiles: number,
  selected: readonly number[],
  checked = false,
): OrderKeyAction {
  if (checked) return null;
  if (key === 'Backspace') return selected.length ? { type: 'undo' } : null;
  if (!/^[1-9][0-9]*$/u.test(key)) return null;
  const index = Number(key) - 1;
  return index < tiles && !selected.includes(index) ? { type: 'pick', index } : null;
}

/** Commits a pending multi-digit number to its tile (Enter or the digit timeout in the page). */
export function orderKeyboardCommit(
  tiles: number,
  selected: readonly number[],
  buffer: string,
  checked = false,
): OrderKeyStep {
  if (checked || !buffer) return { action: null, buffer: '', handled: false };
  const index = Number(buffer) - 1;
  const action =
    Number.isInteger(index) && index >= 0 && index < tiles && !selected.includes(index)
      ? { type: 'pick' as const, index }
      : null;
  return { action, buffer: '', handled: true };
}

/**
 * What a key does in the multi-digit tile picker. Numbers that could still become a longer tile
 * (for example "1" when there are 12 tiles) wait in the buffer for the next digit, Enter or the
 * timeout; a number that can only mean one tile picks it right away.
 */
export function orderKeyboardStep(
  key: string,
  tiles: number,
  selected: readonly number[],
  buffer = '',
  checked = false,
): OrderKeyStep {
  if (checked) return { action: null, buffer: '', handled: false };
  if (key === 'Enter') return orderKeyboardCommit(tiles, selected, buffer, checked);
  if (key === 'Backspace') {
    if (buffer) return { action: null, buffer: buffer.slice(0, -1), handled: true };
    return { action: selected.length ? { type: 'undo' } : null, buffer: '', handled: selected.length > 0 };
  }
  if (!/^[0-9]$/u.test(key)) return { action: null, buffer, handled: false };
  const next = `${buffer}${key}`;
  if (next.startsWith('0')) return { action: null, buffer, handled: true };
  const number = Number(next);
  if (!Number.isInteger(number) || number < 1 || number > tiles) {
    return { action: null, buffer, handled: true };
  }
  if (number * 10 <= tiles) return { action: null, buffer: next, handled: true };
  const index = number - 1;
  const action = !selected.includes(index) ? { type: 'pick' as const, index } : null;
  return { action, buffer: '', handled: true };
}
