/*
 * One round of a grammar drill: which missed item comes back when, the solved line of a card for the
 * end of the round, and which words of a wrong word order already stood in the right place.
 */
import { answerRun, EMPTY_RUN, runStars } from '#lib/play/run.js';
import type { GrammarPrompt } from './cases.js';
import { exampleMeaning, exampleSentence, practiceGloss, practiceSentence, type GrammarTopic } from './topics.js';

/** How often one card is asked in a round, so a hard one does not keep the round from ending. */
const MAX_SHOWS = 3;

/**
 * A missed item comes back a few cards later, not at the very end: spaced, but still fresh. The keys
 * (`noun:HUND`, `order:Heute kaufe ich Brot.`) are case-sensitive, so they go back in as they are.
 */
export function requeueMissed(queue: readonly string[], position: number, key: string, delay = 3): string[] {
  if (queue.filter((entry) => entry === key).length >= MAX_SHOWS) return [...queue];
  const at = Math.min(position + delay, queue.length);
  return [...queue.slice(0, at), key, ...queue.slice(at)];
}

/** A card with its answer written in. `after` is empty when the answer is about the whole sentence. */
export type SolvedLine = { before: string; form: string; after: string; about: boolean };

export function solvedLine(prompt: Pick<GrammarPrompt, 'before' | 'after' | 'correct' | 'question'>): SolvedLine {
  if (prompt.question)
    return { before: `${prompt.before}${prompt.after}`.trim(), form: prompt.correct, after: '', about: true };
  return { before: prompt.before.trimEnd(), form: prompt.correct, after: prompt.after.trimStart(), about: false };
}

const plain = (word: string) => word.replace(/^[„“"«]+|[,.!?;:„“"»]+$/gu, '').toLocaleLowerCase();

/** Which of the placed words stand where the closest correct sentence has them. */
export function orderHits(placed: readonly string[], answers: readonly string[]): boolean[] {
  const words = placed.map(plain);
  return answers
    .map((answer) => {
      const wanted = answer.split(/\s+/u).map(plain);
      return words.map((word, index) => word === wanted[index]);
    })
    .reduce<boolean[]>(
      (best, hits) => (hits.filter(Boolean).length > best.filter(Boolean).length ? hits : best),
      words.map(() => false),
    );
}

/**
 * How the answers of a gap card stand: side by side and large when they are short, smaller when their
 * longest word needs the room, and below each other when it would break in a phone's narrow column.
 */
export function choiceGrid(choices: readonly string[]): { columns: number; size: 'large' | 'small' } {
  const columns = choices.length === 4 ? 2 : Math.max(1, Math.min(choices.length, 3));
  const longest = Math.max(0, ...choices.flatMap((choice) => choice.split(/\s+/u)).map((word) => word.length));
  const [large, small] = columns === 3 ? [5, 8] : [10, 14];
  if (longest <= large) return { columns, size: 'large' };
  if (longest <= small) return { columns, size: 'small' };
  return { columns: 1, size: 'large' };
}

/** The best round of a topic is kept under this key (see play/run.ts). */
export const topicRunKey = (id: string) => `grammar-topic:${id}`;

/**
 * The stars a topic's best round was worth. Only its points are kept, but a round this short gives
 * them away: even with the longest combo, fewer right answers never reach the points of more.
 */
export function topicStars(points: number, questions: number): 0 | 1 | 2 | 3 {
  if (points <= 0 || questions <= 0) return 0;
  let run = EMPTY_RUN;
  let right = 0;
  while (right < questions && run.points < points) {
    run = answerRun(run, 1);
    right += 1;
  }
  return runStars({ right, answered: questions });
}

export type TopicStop = { topic: GrammarTopic; stars: 0 | 1 | 2 | 3; next: boolean };

const LEVEL_ORDER: readonly GrammarTopic['level'][] = ['A1', 'A2', 'B1'];

/** The topics as a path: easiest level first, each with its stars, the first open one marked as next. */
export function topicPath(topics: readonly GrammarTopic[], best: Readonly<Record<string, number>>): TopicStop[] {
  const stops = [...topics]
    .sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level))
    .map((topic) => ({ topic, stars: topicStars(best[topicRunKey(topic.id)] ?? 0, topicRound(topic).length) }));
  const next = stops.findIndex((stop) => stop.stars === 0);
  return stops.map((stop, index) => ({ ...stop, next: index === next }));
}

/** A question of a topic's round: one of its written practices, or an example to recognise by its meaning. */
export type TopicQuestion = {
  /** Stable name for the event log. */
  id: string;
  kind: 'practice' | 'example';
  /** The sentence in the language being learned; empty for an example, where it is the answer. */
  prompt: string;
  gloss: { de: string; en: string } | null;
  choices: string[];
  correct: string;
  explanation: { de: string; en: string } | null;
};

const ROUND_EXAMPLES = 2;

/**
 * A topic's round. The written practices alone are one to four questions, so two of the examples from
 * the rule card come first as a warm-up: read the meaning, pick the sentence. Examples whose two sides
 * are the same (English sentences without a translation) cannot be asked this way.
 */
export function topicRound(topic: GrammarTopic, interfaceLocale = 'en'): TopicQuestion[] {
  const pairs = topic.examples.filter(
    (example) => exampleMeaning(example, topic.lang, interfaceLocale) !== exampleSentence(example, topic.lang),
  );
  const warmUp = pairs.length < 3 ? [] : pairs.slice(0, ROUND_EXAMPLES);
  return [
    ...warmUp.map<TopicQuestion>((example, index) => ({
      id: `${topic.id}:example-${index}`,
      kind: 'example',
      prompt: exampleMeaning(example, topic.lang, interfaceLocale),
      gloss: null,
      choices: pairs.map((pair) => exampleSentence(pair, topic.lang)),
      correct: exampleSentence(example, topic.lang),
      explanation: example.note ?? null,
    })),
    ...topic.practice.map<TopicQuestion>((practice, index) => ({
      id: `${topic.id}:${index}`,
      kind: 'practice',
      prompt: practiceSentence(practice, topic.lang),
      gloss: practiceGloss(practice, topic.lang),
      choices: practice.choices,
      correct: practice.correct,
      explanation: practice.explanation,
    })),
  ];
}

/** The word each topic turns on, written on its stop along the path. */
const TOPIC_SIGNS: Record<string, string> = {
  'de-articles': 'der',
  'de-akkusativ': 'den',
  'de-dativ': 'dem',
  'de-perfekt': 'habe',
  'de-word-order': '1 · 2',
  'de-adjektivendung': '-en',
  'de-modalverben': 'kann',
  'de-praepositionen': 'mit',
  'de-weil-dass': 'weil',
  'de-konjunktiv-2': 'wäre',
  'de-passiv': 'wird',
  'de-wechselpraepositionen': 'wo?',
  'en-present-simple': 'does',
  'en-past-simple': 'did',
  'en-articles': 'a / an',
  'en-present-continuous': '-ing',
  'en-present-perfect': 'have',
  'en-conditionals': 'if',
  'en-comparatives': '-er',
  'fr-present': 'suis',
  'fr-passe-compose': 'ai',
  'it-present': 'sono',
  'it-passato-prossimo': 'ho',
  'es-present': 'soy',
  'es-pasado': 'comí',
  'pt-present': 'sou',
  'pt-passado': 'comi',
  'ru-present': 'живу',
  'ru-past': '-л',
  'uk-present': 'живе',
  'uk-past': '-в',
  'el-present': 'είμαι',
  'el-aorist': '-σα',
  'ar-present': 'أشرب',
  'ar-past': 'كتب',
  'fa-present': 'می‌رود',
  'fa-past': 'رفت',
  'ja-particles': 'は',
  'ja-past': 'ました',
  'zh-basic': '是',
  'zh-past': '了',
};
export const topicSign = (id: string) => TOPIC_SIGNS[id] ?? '…';
