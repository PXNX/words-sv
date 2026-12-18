import type { Language } from '#lib/data/vocabulary.js';
import { characterNames, fillName, withDetails } from './storyKit';
import type { CharacterId, Story, StoryBeat } from './stories';
import { textIn } from './storyText';
import type { ReadingBlock, ReadingQuestion, SpeechStyle } from './readingTexts';

export type ReadingQuestionView = ReadingQuestion & { answer: string };

export type StoryProse = {
  blocks: ReadingBlock[];
  questions: ReadingQuestionView[];
};

// Third-person forms used when a spoken line is folded into prose.
const speechVerbs: Record<Language, Record<SpeechStyle, string>> = {
  de: {
    say: 'sagt',
    shout: 'ruft',
    whisper: 'flüstert',
    ask: 'fragt',
    answer: 'antwortet',
    laugh: 'lacht',
    sigh: 'seufzt',
    murmur: 'murmelt',
    call: 'ruft',
  },
  en: {
    say: 'says',
    shout: 'shouts',
    whisper: 'whispers',
    ask: 'asks',
    answer: 'answers',
    laugh: 'laughs',
    sigh: 'sighs',
    murmur: 'murmurs',
    call: 'calls',
  },
  fr: {
    say: 'dit',
    shout: 'crie',
    whisper: 'chuchote',
    ask: 'demande',
    answer: 'répond',
    laugh: 'rit',
    sigh: 'soupire',
    murmur: 'murmure',
    call: 'appelle',
  },
  it: {
    say: 'dice',
    shout: 'grida',
    whisper: 'sussurra',
    ask: 'chiede',
    answer: 'risponde',
    laugh: 'ride',
    sigh: 'sospira',
    murmur: 'mormora',
    call: 'chiama',
  },
  es: {
    say: 'dice',
    shout: 'grita',
    whisper: 'susurra',
    ask: 'pregunta',
    answer: 'responde',
    laugh: 'ríe',
    sigh: 'suspira',
    murmur: 'murmura',
    call: 'llama',
  },
  pt: {
    say: 'diz',
    shout: 'grita',
    whisper: 'sussurra',
    ask: 'pergunta',
    answer: 'responde',
    laugh: 'ri',
    sigh: 'suspira',
    murmur: 'murmura',
    call: 'chama',
  },
  uk: {
    say: 'каже',
    shout: 'кричить',
    whisper: 'шепоче',
    ask: 'питає',
    answer: 'відповідає',
    laugh: 'сміється',
    sigh: 'зітхає',
    murmur: 'бурмоче',
    call: 'кличе',
  },
  ru: {
    say: 'говорит',
    shout: 'кричит',
    whisper: 'шепчет',
    ask: 'спрашивает',
    answer: 'отвечает',
    laugh: 'смеётся',
    sigh: 'вздыхает',
    murmur: 'бормочет',
    call: 'зовёт',
  },
  el: {
    say: 'λέει',
    shout: 'φωνάζει',
    whisper: 'ψιθυρίζει',
    ask: 'ρωτάει',
    answer: 'απαντάει',
    laugh: 'γελάει',
    sigh: 'αναστενάζει',
    murmur: 'μουρμουρίζει',
    call: 'καλεί',
  },
  ar: {
    say: 'يقول',
    shout: 'يصرخ',
    whisper: 'يهمس',
    ask: 'يسأل',
    answer: 'يجيب',
    laugh: 'يضحك',
    sigh: 'يتنهد',
    murmur: 'يتمتم',
    call: 'ينادي',
  },
  fa: {
    say: 'می‌گوید',
    shout: 'فریاد می‌زند',
    whisper: 'زمزمه می‌کند',
    ask: 'می‌پرسد',
    answer: 'پاسخ می‌دهد',
    laugh: 'می‌خندد',
    sigh: 'آه می‌کشد',
    murmur: 'زیر لب می‌گوید',
    call: 'صدا می‌زند',
  },
  ja: {
    say: '言う',
    shout: '叫ぶ',
    whisper: 'ささやく',
    ask: '尋ねる',
    answer: '答える',
    laugh: '笑う',
    sigh: 'ため息をつく',
    murmur: 'つぶやく',
    call: '呼ぶ',
  },
  zh: {
    say: '说',
    shout: '喊',
    whisper: '低声说',
    ask: '问',
    answer: '回答',
    laugh: '笑',
    sigh: '叹气',
    murmur: '嘟囔',
    call: '叫',
  },
};

/** How a line is spoken, read from its explicit mood and from the shape of the German text. */
export function speechStyleFor(beat: Extract<StoryBeat, { kind: 'line' }>): SpeechStyle {
  if (beat.mood === 'angry') return 'shout';
  if (beat.mood === 'laughing') return 'laugh';
  if (beat.mood === 'sad') return 'murmur';
  if (beat.mood === 'sleepy') return 'murmur';
  const text = beat.text.de;
  if (/psst|ganz leise|flüster/i.test(text)) return 'whisper';
  if (beat.mood === 'curious') return /\?\s*$/.test(text) ? 'ask' : 'say';
  if (/\?\s*$/.test(text)) return 'ask';
  if (/!+\s*$/.test(text)) return beat.mood === 'worried' ? 'whisper' : 'shout';
  if (/…\s*$|\.\.\.\s*$/.test(text)) return 'whisper';
  return 'say';
}

/** "sagt Mia", "ruft Tom", "flüstert Lilith" in the learning language. */
export function attribution(speaker: string, style: SpeechStyle, language: Language): string {
  return `${speechVerbs[language][style]} ${speaker}`;
}

/** German attribution for the written texts, whose prose is always German. */
export function germanAttribution(speaker: string, style: SpeechStyle): string {
  return attribution(speaker, style, 'de');
}

// A tiny deterministic shuffle: the answer order stays put when the page renders again, and the
// correct answer is not always the first button.
function shuffleStable<T>(items: T[], seed: string): T[] {
  let state = 0;
  for (let index = 0; index < seed.length; index += 1) state = (state * 31 + seed.charCodeAt(index)) % 2147483647;
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (state * 1103515245 + 12345) % 2147483647;
    const swap = state % (index + 1);
    [copy[index], copy[swap]] = [copy[swap]!, copy[index]!];
  }
  return copy;
}

export function questionView(prompt: string, options: string[], seed: string): ReadingQuestionView {
  // A question always lists at least one option, so the first one is the answer.
  const answer = options[0]!;
  return { prompt, options: shuffleStable(options, seed), answer };
}

function pushParagraph(blocks: ReadingBlock[], text: string) {
  const last = blocks.at(-1);
  // Short narration beats are joined into one paragraph; a long one starts a new paragraph.
  if (last?.kind === 'paragraph' && last.text.length + text.length < 360) {
    last.text = `${last.text} ${text}`;
    return;
  }
  blocks.push({ kind: 'paragraph', text });
}

// The reading catalog shows the same text on every visit, so its details come from a seed rather
// than Math.random: the prose and its saved answers keep matching each other.
function seededRandom(seed: string): () => number {
  let state = 0;
  for (let index = 0; index < seed.length; index += 1) state = (state * 31 + seed.charCodeAt(index)) % 2147483647;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Turns a story into a continuous text: narration becomes paragraphs, dialogue becomes quoted
 * prose with a speech attribution, and comprehension questions move to the end instead of sitting
 * between the lines. The correct reply is woven in as the reader's own line.
 */
export function storyProse(story: Story, language: Language, name: string, seed = story.id): StoryProse {
  // Details are drawn first: they fill `{now}`, `{when#2}` and the other story variants, so no
  // placeholder can reach the prose or the answer options.
  const resolved = withDetails(story, seededRandom(seed));
  const blocks: ReadingBlock[] = [];
  const questions: ReadingQuestionView[] = [];
  for (const beat of resolved.beats) {
    if (beat.kind === 'narration') {
      pushParagraph(blocks, fillName(textIn(beat.text, language), name));
      continue;
    }
    if (beat.kind === 'line') {
      blocks.push({
        kind: 'quote',
        speaker: beat.speaker,
        text: fillName(textIn(beat.text, language), name),
        speech: speechStyleFor(beat),
      });
      continue;
    }
    if (beat.kind === 'reply') {
      blocks.push({
        kind: 'quote',
        speaker: 'you',
        text: fillName(textIn(beat.options[0]!, language), name),
        speech: 'answer',
      });
      continue;
    }
    questions.push(
      questionView(
        fillName(textIn(beat.prompt, language), name),
        beat.options.map((option) => fillName(textIn(option, language), name)),
        `${seed}:${questions.length}`,
      ),
    );
  }
  return { blocks, questions };
}

/** The speaker's display name, with the reader's own name for their replies. */
export function speakerName(speaker: CharacterId | 'you', language: Language, name: string): string {
  return speaker === 'you' ? name : textIn(characterNames[speaker], language);
}

const quoteMarks: Record<Language, { open: string; close: string }> = {
  de: { open: '„', close: '“' },
  en: { open: '“', close: '”' },
  fr: { open: '« ', close: ' »' },
  it: { open: '« ', close: ' »' },
  es: { open: '« ', close: ' »' },
  pt: { open: '« ', close: ' »' },
  uk: { open: '« ', close: ' »' },
  ru: { open: '« ', close: ' »' },
  el: { open: '« ', close: ' »' },
  ar: { open: '« ', close: ' »' },
  fa: { open: '« ', close: ' »' },
  ja: { open: '「', close: '」' },
  zh: { open: '「', close: '」' },
};

/**
 * Renders blocks as one continuous flow of plain paragraphs: section headings disappear and a
 * spoken line is folded into the paragraph it follows, quoted and attributed like a novel.
 */
export function readingParagraphs(blocks: ReadingBlock[], language: Language, name: string): string[] {
  const marks = quoteMarks[language];
  const reader = name || (language === 'de' ? 'du' : 'you');
  const paragraphs: string[] = [];

  for (const block of blocks) {
    if (block.kind === 'heading') continue;
    if (block.kind === 'paragraph') {
      const text = block.text.trim();
      if (text) paragraphs.push(text);
      continue;
    }

    const spoken = block.text.trim();
    const strong = /[?!…]$|\.\.\.$/.test(spoken);
    // The closing period belongs to the attribution, but an ellipsis stays inside the quote.
    const body = strong ? spoken : spoken.replace(/\.$/, '');
    const speaker = speakerName(block.speaker, language, reader);
    const verb = attribution(speaker, block.speech ?? 'say', language);
    const quote = `${marks.open}${body}${marks.close}${strong ? '' : ','} ${verb}.`;
    if (paragraphs.length) paragraphs[paragraphs.length - 1] += ` ${quote}`;
    else paragraphs.push(quote);
  }

  return paragraphs;
}

/** Scores a multiple-choice question against its stored answer. */
export function isCorrectAnswer(question: ReadingQuestionView, option: string): boolean {
  return option === question.answer;
}
