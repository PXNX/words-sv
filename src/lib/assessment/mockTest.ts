/*
 * A mock test for one language level, the same for every exam: reading (meanings of the level's
 * words), listening (words only heard), language (articles and grammar gaps, German) and writing
 * (a short text scored with the level rubric, sentence/levelRubric.ts), and speaking where the
 * browser can transcribe speech (a spoken answer scored with the spoken rubric). No feedback during the
 * test; every section is scored with formula scoring and counts the same. Pure and seeded.
 */
import type { Level } from '#lib/domain/types.js';
import { scoreRubric, scoreSpokenRubric } from '#lib/sentence/levelRubric.js';
import {
  articleItem,
  grammarItem,
  listeningItem,
  meaningItem,
  scoreExamLevel,
  type ExamAnswer,
  type ExamEntry,
  type ExamItem,
} from './examItems.js';

export type MockSection = 'reading' | 'text' | 'listening' | 'language' | 'writing' | 'speaking';

export const MOCK_SIZES = { reading: 10, text: 5, listening: 5, language: 6 } as const;
/** A short version of the same test, for a daily practice instead of a full sitting. */
export const MOCK_QUICK_SIZES = { reading: 5, text: 3, listening: 3, language: 3 } as const;
export type MockLength = 'full' | 'quick';
export type MockSizes = { reading: number; text: number; listening: number; language: number };
export const MOCK_LENGTH_SIZES: Record<MockLength, MockSizes> = { full: MOCK_SIZES, quick: MOCK_QUICK_SIZES };
/** A stored length setting: anything that is not "quick" means the full test. */
export function parseMockLength(value: unknown): MockLength {
  return value === 'quick' ? 'quick' : 'full';
}
export const MOCK_PASS = 0.6;
/** A section under this share fails the test even when the average passes, as in the real exams. */
export const MOCK_SECTION_MIN = 0.35;
export const MOCK_RESULTS_KEY = 'wordcircle-mock-tests-v1';
/** Seconds allowed per question, like the real exams' tight but doable pace. */
export const MOCK_SECONDS_PER_ITEM: Record<Exclude<MockSection, 'writing' | 'speaking'>, number> = {
  reading: 35,
  text: 60,
  listening: 30,
  language: 40,
};
/** The writing and speaking parts get a fixed block, as in the exam. */
export const MOCK_WRITING_SECONDS = 12 * 60;
export const MOCK_SPEAKING_SECONDS = 3 * 60;
/**
 * How long a section may take: questions are counted, the reading text adds its own reading
 * time, and writing/speaking get their fixed block.
 */
export function sectionSeconds(items: number, section: MockSection): number {
  if (section === 'writing') return MOCK_WRITING_SECONDS;
  if (section === 'speaking') return MOCK_SPEAKING_SECONDS;
  const pace = MOCK_SECONDS_PER_ITEM[section];
  const extra = section === 'text' ? 90 : 0;
  return Math.max(60, items * pace + extra);
}
/** `m:ss` for the countdown, e.g. `4:05`. */
export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

export interface WritingTask {
  id: string;
  /** The task in the interface languages; the learner writes in the language they learn. */
  de: string;
  en: string;
}

// One task per level, growing from a note to an argued text like the writing parts of the exams.
const WRITING_TASKS: Record<Level, WritingTask[]> = {
  a1: [
    {
      id: 'a1-intro',
      de: 'Stell dich vor: Name, Herkunft, Wohnort und ein Hobby.',
      en: 'Introduce yourself: name, where you are from, where you live and a hobby.',
    },
    {
      id: 'a1-note',
      de: 'Schreib einer Freundin eine Nachricht: Du kommst heute später. Warum? Wann kommst du?',
      en: 'Write a friend a message: you are coming later today. Why? When will you come?',
    },
  ],
  a2: [
    {
      id: 'a2-weekend',
      de: 'Erzähl in einer E-Mail von deinem letzten Wochenende: Was hast du gemacht, mit wem, wie war es?',
      en: 'Tell a friend in an email about your last weekend: what you did, with whom, how it was.',
    },
    {
      id: 'a2-invite',
      de: 'Lade Freunde zu deinem Geburtstag ein: wann, wo, was gibt es, was sollen sie mitbringen?',
      en: 'Invite friends to your birthday: when, where, what there is, what they should bring.',
    },
  ],
  b1: [
    {
      id: 'b1-opinion',
      de: 'Viele Menschen arbeiten von zu Hause. Schreib deine Meinung dazu mit Gründen und einem Beispiel.',
      en: 'Many people work from home. Give your opinion on it with reasons and an example.',
    },
    {
      id: 'b1-complaint',
      de: 'Deine Bestellung kam kaputt an. Schreib dem Shop: Was ist passiert, was erwartest du?',
      en: 'Your order arrived broken. Write to the shop: what happened and what you expect.',
    },
  ],
  b2: [
    {
      id: 'b2-cities',
      de: 'Sollten Autos aus den Innenstädten verbannt werden? Wäge Vor- und Nachteile ab und zieh ein Fazit.',
      en: 'Should cars be banned from city centres? Weigh up the pros and cons and come to a conclusion.',
    },
    {
      id: 'b2-letter',
      de: 'Schreib einen Leserbrief zu einem Artikel über Handyverbote an Schulen.',
      en: 'Write a letter to the editor about an article on phone bans at schools.',
    },
  ],
  c1: [
    {
      id: 'c1-ai',
      de: 'Erörtere, wie künstliche Intelligenz das Lernen von Sprachen verändert. Beziehe Gegenpositionen ein.',
      en: 'Discuss how artificial intelligence changes language learning. Take opposing views into account.',
    },
    {
      id: 'c1-report',
      de: 'Schreib einen Bericht für deine Stadt: Wie ließe sich das Ehrenamt unter jungen Menschen stärken?',
      en: 'Write a report for your town: how could volunteering among young people be strengthened?',
    },
  ],
  c2: [
    {
      id: 'c2-essay',
      de: 'Essay: „Wer eine Sprache spricht, denkt anders.“ Setz dich kritisch mit dieser These auseinander.',
      en: 'Essay: "Speaking a language makes you think differently." Examine this claim critically.',
    },
    {
      id: 'c2-review',
      de: 'Schreib eine Rezension eines Buchs oder Films, die Inhalt, Form und Wirkung bewertet.',
      en: 'Write a review of a book or film that assesses its content, form and effect.',
    },
  ],
};

// Speaking, like the oral parts of the exams: a monologue that grows from introducing yourself to a
// short talk on a question.
const SPEAKING_TASKS: Record<Level, WritingTask[]> = {
  a1: [
    {
      id: 'a1-speak-intro',
      de: 'Stell dich vor: Wie heißt du, woher kommst du, was machst du gern?',
      en: 'Introduce yourself: your name, where you are from, what you like doing.',
    },
  ],
  a2: [
    {
      id: 'a2-speak-day',
      de: 'Erzähl von deinem gestrigen Tag: Was hast du gemacht?',
      en: 'Talk about yesterday: what did you do?',
    },
  ],
  b1: [
    {
      id: 'b1-speak-plan',
      de: 'Ein Freund besucht dich. Schlag ein Programm für das Wochenende vor und begründe es.',
      en: 'A friend is visiting. Suggest a plan for the weekend and give reasons.',
    },
  ],
  b2: [
    {
      id: 'b2-speak-opinion',
      de: 'Sollten Schulen Hausaufgaben abschaffen? Nimm Stellung mit Argumenten.',
      en: 'Should schools abolish homework? Take a position with arguments.',
    },
  ],
  c1: [
    {
      id: 'c1-speak-talk',
      de: 'Halte einen kurzen Vortrag: Welche Rolle spielt Mehrsprachigkeit in deinem Leben?',
      en: 'Give a short talk: what role does speaking several languages play in your life?',
    },
  ],
  c2: [
    {
      id: 'c2-speak-debate',
      de: 'Diskutiere: Macht Technik uns freier oder abhängiger? Wäge ab und zieh ein Fazit.',
      en: 'Discuss: does technology make us freer or more dependent? Weigh it up and conclude.',
    },
  ],
};

/** A longer text with questions, for the reading comprehension part (from story/readingCatalog.ts). */
export interface MockText<Block = unknown> {
  id: string;
  title: string;
  blocks: Block[];
  questions: ReadonlyArray<{ prompt: string; options: readonly string[]; answer: string }>;
}

export interface MockTest<Block = unknown> {
  level: Level;
  items: Record<Exclude<MockSection, 'writing' | 'speaking'>, ExamItem[]>;
  /** The text the comprehension questions are about, when one was available at the level. */
  text: MockText<Block> | null;
  writing: WritingTask;
  speaking: WritingTask;
}

export interface MockResult {
  at: number;
  lang: string;
  level: Level;
  /** 0..1 per section that had questions. */
  sections: Partial<Record<MockSection, number>>;
  total: number;
  passed: boolean;
}

function shuffledOptions(options: readonly string[], random: () => number): string[] {
  return shuffle(options, random);
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other]!, copy[index]!];
  }
  return copy;
}

/** Texts long enough for the comprehension part: at least three questions with three or more options. */
export function comprehensionTexts<Block>(texts: readonly MockText<Block>[]): MockText<Block>[] {
  return texts.filter((text) => text.questions.filter((question) => question.options.length >= 3).length >= 3);
}

/** Builds the test for a level from its word entries (no word is asked twice) and, when given, one of the level's texts. */
export function buildMockTest<Block = unknown>(
  language: string,
  level: Level,
  entries: Readonly<Record<string, ExamEntry>>,
  random: () => number,
  texts: readonly MockText<Block>[] = [],
  weights?: ReadonlyMap<string, number>,
  sizes: MockSizes = MOCK_SIZES,
): MockTest<Block> {
  const base = Object.keys(entries).filter((word) => entries[word]!.definition);
  const words = weights
    ? base.toSorted((a, b) => (weights.get(b) ?? 0) - (weights.get(a) ?? 0) || random() - 0.5)
    : shuffle(base, random);
  const used = new Set<string>();
  const take = (count: number, make: (word: string) => ExamItem | null): ExamItem[] => {
    const out: ExamItem[] = [];
    for (const word of words) {
      if (out.length >= count) break;
      if (used.has(word)) continue;
      const item = make(word);
      if (!item) continue;
      used.add(word);
      out.push(item);
    }
    return out;
  };
  const reading = take(sizes.reading, (word) => meaningItem(word, entries, level, random));
  const listening = take(sizes.listening, (word) => listeningItem(word, entries, level, random));
  const language_: ExamItem[] = [];
  if (language === 'de') {
    if (level === 'a1' || level === 'a2')
      language_.push(...take(2, (word) => articleItem(word, entries[word]!, level, random)));
    for (let attempt = 0; language_.length < sizes.language && attempt < 20; attempt += 1) {
      const item = grammarItem(level, entries, random);
      if (item && !language_.some((existing) => existing.id === item.id)) language_.push(item);
    }
  }
  const tasks = WRITING_TASKS[level];
  const spoken = SPEAKING_TASKS[level];
  const candidates = comprehensionTexts(texts);
  const text = candidates.length ? candidates[Math.floor(random() * candidates.length)]! : null;
  const comprehension: ExamItem[] = text
    ? shuffle(
        text.questions.filter((question) => question.options.length >= 3),
        random,
      )
        .slice(0, sizes.text)
        .map((question, index) => ({
          id: `text:${text.id}:${index}`,
          kind: 'comprehension',
          level,
          word: question.prompt,
          options: shuffledOptions(question.options, random),
          correct: question.answer,
        }))
    : [];
  return {
    level,
    text,
    items: { reading, text: comprehension, listening, language: language_ },
    writing: tasks[Math.floor(random() * tasks.length)]!,
    speaking: spoken[Math.floor(random() * spoken.length)]!,
  };
}

/** The sections a test has, in the order they are taken; speaking only where speech can be transcribed. */
export function mockSections(test: MockTest, options: { speaking?: boolean } = {}): MockSection[] {
  return [
    ...(['reading', 'text', 'listening', 'language'] as const).filter((section) => test.items[section].length),
    'writing',
    ...(options.speaking ? ['speaking' as const] : []),
  ];
}

export type MockSectionGuide = {
  section: MockSection;
  /** Real exam-style instruction shown before the section starts. */
  de: string;
  en: string;
  /** A short kind tip the learner can reveal on request. */
  tipDe: string;
  tipEn: string;
};

const SECTION_GUIDES: Record<MockSection, MockSectionGuide> = {
  reading: {
    section: 'reading',
    de: 'Du siehst ein Wort. Wähle die passende Bedeutung. Lies ruhig und genau – im echten Test zählt jede Antwort.',
    en: 'You see a word. Choose the matching meaning. Read carefully — in the real exam every answer counts.',
    tipDe: 'Tipp: Lies alle Antworten, bevor du wählst. Schließe zuerst Antworten aus, die sicher nicht passen.',
    tipEn: 'Tip: Read all answers before choosing. First rule out options that clearly do not fit.',
  },
  text: {
    section: 'text',
    de: 'Lies den Text aufmerksam. Danach beantwortest du Fragen zum Inhalt. Du darfst im Text nachschauen.',
    en: 'Read the text carefully. Then answer questions about it. You may look back at the text.',
    tipDe: 'Tipp: Suche im Text nach Schlüsselwörtern aus der Frage. Die Antwort steht oft im selben Absatz.',
    tipEn: 'Tip: Look for keywords from the question in the text. The answer is often in the same paragraph.',
  },
  listening: {
    section: 'listening',
    de: 'Du hörst ein Wort. Wähle die richtige Bedeutung. Im echten Test wird nur kurz vorgespielt – du kannst hier bei Bedarf nochmal hören.',
    en: 'You hear a word. Choose the right meaning. In a real exam it plays only briefly — here you can listen again if you need to.',
    tipDe: 'Tipp: Höre auf den Wortklang und bekannte Wortteile. Wenn du unsicher bist, vergleiche die Optionen.',
    tipEn: 'Tip: Listen for the sound and familiar word parts. If unsure, compare the options.',
  },
  language: {
    section: 'language',
    de: 'Grammatik und Wortformen: Wähle die Form, die in den Satz passt. Achte auf Artikel, Endungen und Verbformen.',
    en: 'Grammar and word forms: choose the form that fits the sentence. Pay attention to articles, endings and verb forms.',
    tipDe: 'Tipp: Lies den ganzen Satz. Das Verb und der Kasus zeigen oft, welche Form richtig ist.',
    tipEn: 'Tip: Read the whole sentence. The verb and case often show which form is right.',
  },
  writing: {
    section: 'writing',
    de: 'Schreibe einen kurzen Text zur Aufgabe. Achte auf Inhalt, Satzbau und passende Wörter. Es muss nicht perfekt sein.',
    en: 'Write a short text for the task. Pay attention to content, sentence structure and fitting words. It does not need to be perfect.',
    tipDe:
      'Tipp: Plane kurz: Einleitung, 2–3 Punkte, Schluss. Einfache klare Sätze sind besser als komplizierte Fehler.',
    tipEn:
      'Tip: Plan briefly: opening, 2–3 points, ending. Simple clear sentences are better than complicated mistakes.',
  },
  speaking: {
    section: 'speaking',
    de: 'Sprich zur Aufgabe. Sprich deutlich und in ganzen Sätzen. Kleine Fehler sind normal – wichtig ist, dass du verstanden wirst.',
    en: 'Speak about the task. Speak clearly and in full sentences. Small mistakes are normal — what matters is being understood.',
    tipDe: 'Tipp: Beginne mit einem einfachen Satz zur Aufgabe. Wenn dir ein Wort fehlt, umschreibe es.',
    tipEn: 'Tip: Start with a simple sentence about the task. If a word is missing, describe it another way.',
  },
};

export function sectionGuide(section: MockSection): MockSectionGuide {
  return SECTION_GUIDES[section];
}

/** A gentle starter the learner can use when they feel stuck (on request). */
export function writingStarter(level: Level, lang: string): string {
  const de: Record<Level, string> = {
    a1: 'Hallo! Ich heiße ... Ich komme aus ...',
    a2: 'Hallo! Ich möchte dir von ... erzählen. Zuerst ...',
    b1: 'Meiner Meinung nach ist das Thema wichtig, weil ... Ein Beispiel ist ...',
    b2: 'Das Thema hat Vorteile und Nachteile. Einerseits ..., andererseits ... Meiner Ansicht nach ...',
    c1: 'Die Frage, wie ..., ist heute besonders relevant. Einerseits ..., andererseits ... Abschließend ...',
    c2: 'Die Behauptung, dass ..., wirft eine grundsätzliche Frage auf. Zwar ..., jedoch ... Insgesamt ...',
  };
  const en: Record<Level, string> = {
    a1: 'Hello! My name is ... I am from ...',
    a2: 'Hello! I want to tell you about ... First ...',
    b1: 'In my opinion this topic is important because ... One example is ...',
    b2: 'This topic has advantages and disadvantages. On the one hand ..., on the other hand ... In my view ...',
    c1: 'The question of how ... is especially relevant today. On the one hand ..., on the other hand ... In conclusion ...',
    c2: 'The claim that ... raises a fundamental question. Although ..., however ... Overall ...',
  };
  return (lang === 'de' ? de : en)[level];
}

export type MockMistake = {
  section: Exclude<MockSection, 'writing' | 'speaking'>;
  item: ExamItem;
  chosen: string | null;
};

/** Wrong or skipped answers, for a kind post-exam review. */
export function mockMistakes(
  test: MockTest,
  answers: Partial<Record<MockSection, readonly ExamAnswer[]>>,
): MockMistake[] {
  const mistakes: MockMistake[] = [];
  for (const section of ['reading', 'text', 'listening', 'language'] as const) {
    for (const item of test.items[section]) {
      const given = (answers[section] ?? []).find((answer) => answer.item.id === item.id);
      const chosen = given?.chosen ?? null;
      if (chosen !== item.correct) mistakes.push({ section, item, chosen });
    }
  }
  return mistakes;
}

/** Picks one wrong option to hide as a kind hint (never the correct one). */
export function eliminateWrongOption(item: ExamItem, random: () => number = Math.random): string | null {
  const wrong = item.options.filter((option) => option !== item.correct);
  if (!wrong.length) return null;
  return wrong[Math.floor(random() * wrong.length)] ?? null;
}

/** Sections under the pass line, weakest first, for targeted practice suggestions. */
export function weakMockSections(result: MockResult): MockSection[] {
  return (Object.entries(result.sections) as [MockSection, number][])
    .filter(([, score]) => score < MOCK_PASS)
    .sort((a, b) => a[1] - b[1])
    .map(([section]) => section);
}

/** Scores the answers per section and the writing text; the result passes at 60 % with no section under 35 %. */
export function scoreMockTest(
  test: MockTest,
  answers: Partial<Record<MockSection, readonly ExamAnswer[]>>,
  writing: string,
  lang: string,
  at = Date.now(),
  spoken?: string,
): MockResult {
  const sections: MockResult['sections'] = {};
  for (const section of ['reading', 'text', 'listening', 'language'] as const) {
    if (!test.items[section].length) continue;
    const given = answers[section] ?? [];
    // Unanswered questions count as "I don't know".
    const all = test.items[section].map(
      (item) => given.find((answer) => answer.item.id === item.id) ?? { item, chosen: null },
    );
    sections[section] = Math.max(0, scoreExamLevel(all).score);
  }
  sections.writing = scoreRubric(writing, lang, test.level).total;
  if (spoken !== undefined) sections.speaking = scoreSpokenRubric(spoken, lang, test.level).total;
  const values = Object.values(sections);
  const total = values.reduce((sum, value) => sum + value, 0) / values.length;
  return {
    at,
    lang,
    level: test.level,
    sections,
    total,
    passed: total >= MOCK_PASS && values.every((value) => value >= MOCK_SECTION_MIN),
  };
}

export function parseMockResults(raw: string | null): MockResult[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (entry): entry is MockResult =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as MockResult).at === 'number' &&
        typeof (entry as MockResult).level === 'string' &&
        typeof (entry as MockResult).total === 'number',
    );
  } catch {
    return [];
  }
}

/** Adds a result, keeping the last 30. */
export function appendMockResult(results: readonly MockResult[], result: MockResult): MockResult[] {
  return [...results, result].slice(-30);
}

/** The best earlier result for the language and level, for "your best so far". */
export function bestMockResult(results: readonly MockResult[], lang: string, level: Level): MockResult | null {
  return results
    .filter((entry) => entry.lang === lang && entry.level === level)
    .reduce<MockResult | null>((best, entry) => (!best || entry.total > best.total ? entry : best), null);
}

/** The last attempts for the language, newest first, for the intro's small history. */
export function recentMockResults(results: readonly MockResult[], lang: string, count = 3): MockResult[] {
  return results
    .filter((entry) => entry.lang === lang)
    .sort((a, b) => b.at - a.at)
    .slice(0, count);
}

/** How the newest attempt compares with the one before it, in share points (null without both). */
export function mockTrend(results: readonly MockResult[], lang: string): number | null {
  const [newest, previous] = recentMockResults(results, lang, 2);
  if (!newest || !previous) return null;
  return Math.round((newest.total - previous.total) * 100);
}

export type MockBand = 'ready' | 'close' | 'practice';

/** How the result reads: clearly ready, around the pass mark, or worth more practice. */
export function mockBand(total: number): MockBand {
  if (total >= 0.8) return 'ready';
  if (total >= MOCK_PASS) return 'close';
  return 'practice';
}

/** Stars for the report: three when clearly ready, two for a pass, one for any points on the way there. */
export function mockStars(result: Pick<MockResult, 'total' | 'passed'>): 0 | 1 | 2 | 3 {
  if (result.passed) return mockBand(result.total) === 'ready' ? 3 : 2;
  return result.total > 0 ? 1 : 0;
}

/** The parts to expect before a test is built; one falls away when the level has no fitting text or words. */
export function plannedSections(language: string, options: { speaking?: boolean } = {}): MockSection[] {
  return [
    'reading',
    'text',
    'listening',
    ...(language === 'de' ? (['language'] as const) : []),
    'writing',
    ...(options.speaking ? (['speaking'] as const) : []),
  ];
}

/** The most minutes a test of this length can take: the clocks of all its parts together. */
export function mockMinutes(length: MockLength, sections: readonly MockSection[]): number {
  const sizes = MOCK_LENGTH_SIZES[length];
  const seconds = sections.reduce(
    (sum, section) =>
      sum + sectionSeconds(section === 'writing' || section === 'speaking' ? 0 : sizes[section], section),
    0,
  );
  return Math.ceil(seconds / 60);
}
