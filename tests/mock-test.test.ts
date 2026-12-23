import { describe, expect, it } from 'vitest';
import {
  appendMockResult,
  bestMockResult,
  buildMockTest,
  comprehensionTexts,
  eliminateWrongOption,
  formatClock,
  mockBand,
  mockMinutes,
  mockMistakes,
  mockStars,
  mockTrend,
  recentMockResults,
  mockSections,
  MOCK_LENGTH_SIZES,
  MOCK_QUICK_SIZES,
  MOCK_SIZES,
  MOCK_SPEAKING_SECONDS,
  parseMockLength,
  MOCK_WRITING_SECONDS,
  parseMockResults,
  plannedSections,
  scoreMockTest,
  sectionGuide,
  sectionSeconds,
  weakMockSections,
  writingStarter,
} from '../src/lib/assessment/mockTest';
import { seededRandom } from '../src/lib/assessment/placement';
import a1 from '../src/lib/data/de.a1.json';
import b1 from '../src/lib/data/de.b1.json';
import type { ExamAnswer } from '../src/lib/assessment/examItems';

type Entries = Record<
  string,
  { definition?: string; type?: string; genus?: 'masculine' | 'feminine' | 'neuter'; article?: string }
>;

describe('mock test', () => {
  it('builds every section for German without asking a word twice', () => {
    const test = buildMockTest('de', 'a1', a1 as Entries, seededRandom(4));
    expect(test.items.reading).toHaveLength(MOCK_SIZES.reading);
    expect(test.items.listening).toHaveLength(MOCK_SIZES.listening);
    expect(test.items.language.length).toBeGreaterThan(2);
    const words = [...test.items.reading, ...test.items.listening].map((item) => item.word);
    expect(new Set(words).size).toBe(words.length);
    expect(mockSections(test)).toEqual(['reading', 'listening', 'language', 'writing']);
    expect(test.writing.de).toBeTruthy();
    expect(test.writing.en).toBeTruthy();
  });

  it('leaves out the language section where there is no grammar', () => {
    // Any language other than German: the same entries, but no articles or grammar gaps.
    const test = buildMockTest('nl', 'a1', a1 as Entries, seededRandom(5));
    expect(mockSections(test)).toEqual(['reading', 'listening', 'writing']);
  });

  it('passes with right answers and a good text, and fails on a weak section', () => {
    const test = buildMockTest('de', 'b1', b1 as Entries, seededRandom(6));
    const right = (section: 'reading' | 'listening' | 'language'): ExamAnswer[] =>
      test.items[section].map((item) => ({ item, chosen: item.correct }));
    const text =
      'Ich arbeite seit einem Jahr von zu Hause, und meiner Meinung nach hat das viele Vorteile. Zuerst spare ich jeden Tag eine Stunde, weil ich nicht mit dem Zug fahren muss. Außerdem kann ich mir die Zeit besser einteilen. Obwohl ich meine Kollegen manchmal vermisse, bin ich zufriedener als früher. Trotzdem gibt es auch Nachteile: Man bewegt sich weniger, und die Grenze zwischen Arbeit und Freizeit verschwimmt. Deshalb gehe ich jeden Abend spazieren. Ein Beispiel aus meinem Alltag zeigt das gut: Letzte Woche habe ich bis spät in die Nacht gearbeitet, aber danach habe ich mir einen freien Vormittag genommen.';
    const passed = scoreMockTest(
      test,
      { reading: right('reading'), listening: right('listening'), language: right('language') },
      text,
      'de',
      1,
    );
    expect(passed.sections.reading).toBe(1);
    expect(passed.sections.writing).toBeGreaterThan(0.6);
    expect(passed.passed).toBe(true);
    const noWriting = scoreMockTest(
      test,
      { reading: right('reading'), listening: right('listening'), language: right('language') },
      '',
      'de',
      2,
    );
    expect(noWriting.total).toBeGreaterThanOrEqual(0.6);
    expect(noWriting.passed).toBe(false);
  });

  it('counts unanswered questions as not known', () => {
    const test = buildMockTest('de', 'a1', a1 as Entries, seededRandom(7));
    expect(scoreMockTest(test, {}, '', 'de').sections.reading).toBe(0);
  });

  it('stores, parses and picks the best result', () => {
    const test = buildMockTest('de', 'a1', a1 as Entries, seededRandom(8));
    const first = scoreMockTest(test, {}, '', 'de', 1);
    const second = { ...first, at: 2, total: 0.7 };
    const stored = appendMockResult(appendMockResult([], first), second);
    expect(parseMockResults(JSON.stringify(stored))).toHaveLength(2);
    expect(parseMockResults('{bad')).toEqual([]);
    expect(bestMockResult(stored, 'de', 'a1')?.at).toBe(2);
    expect(bestMockResult(stored, 'de', 'b1')).toBeNull();
  });

  it('adds speaking only where speech can be transcribed, and scores the transcript', () => {
    const test = buildMockTest('de', 'a1', a1 as Entries, seededRandom(9));
    expect(mockSections(test, { speaking: true }).at(-1)).toBe('speaking');
    expect(test.speaking.de).toBeTruthy();
    const withSpeech = scoreMockTest(
      test,
      {},
      '',
      'de',
      1,
      'ich heiße anna und ich komme aus spanien ich wohne in berlin und ich lerne deutsch',
    );
    expect(withSpeech.sections.speaking).toBeGreaterThan(0);
    expect(scoreMockTest(test, {}, '', 'de', 1).sections.speaking).toBeUndefined();
  });

  it('asks comprehension questions on a text when the level has one', () => {
    const question = (prompt: string) => ({
      prompt,
      options: ['richtig', 'falsch', 'steht nicht im Text'],
      answer: 'richtig',
    });
    const texts = [
      { id: 'short', title: 'Kurz', blocks: ['…'], questions: [question('Eins?')] },
      {
        id: 'long',
        title: 'Lang',
        blocks: ['…'],
        questions: [question('Eins?'), question('Zwei?'), question('Drei?'), question('Vier?')],
      },
    ];
    expect(comprehensionTexts(texts).map((text) => text.id)).toEqual(['long']);
    const test = buildMockTest('de', 'a1', a1 as Entries, seededRandom(10), texts);
    expect(test.text?.id).toBe('long');
    expect(test.items.text).toHaveLength(4);
    // The questions are drawn in a fresh order every time.
    expect(test.items.text.map((item) => item.word).sort()).toEqual(['Drei?', 'Eins?', 'Vier?', 'Zwei?']);
    expect(test.items.text.every((item) => item.kind === 'comprehension' && item.correct === 'richtig')).toBe(true);
    expect(mockSections(test)).toEqual(['reading', 'text', 'listening', 'language', 'writing']);
    const right = test.items.text.map((item) => ({ item, chosen: item.correct }));
    expect(scoreMockTest(test, { text: right }, '', 'de').sections.text).toBe(1);
  });

  it('gives section guidance and kind starters', () => {
    for (const section of ['reading', 'text', 'listening', 'language', 'writing', 'speaking'] as const) {
      const guide = sectionGuide(section);
      expect(guide.section).toBe(section);
      expect(guide.en.length).toBeGreaterThan(20);
      expect(guide.tipDe.length).toBeGreaterThan(10);
    }
    expect(writingStarter('a1', 'en')).toContain('Hello');
    expect(writingStarter('b2', 'de').length).toBeGreaterThan(10);
  });

  it('weights weak words first when building a test', () => {
    const weighted = buildMockTest(
      'en',
      'a1',
      a1 as Entries,
      seededRandom(11),
      [],
      new Map([
        ['Haus', 100],
        ['Kind', 80],
      ]),
    );
    const words = weighted.items.reading.map((item) => item.word);
    expect(words.slice(0, 4)).toEqual(expect.arrayContaining(['Haus', 'Kind']));
  });

  it('eliminates one wrong option and reports mistakes', () => {
    const item = {
      id: 'x',
      kind: 'meaning' as const,
      level: 'a1' as const,
      word: 'x',
      options: ['right', 'w1', 'w2'],
      correct: 'right',
    };
    const eliminated = eliminateWrongOption(item, () => 0);
    expect(eliminated).not.toBe('right');
    expect(['w1', 'w2']).toContain(eliminated);

    const test = buildMockTest('de', 'a1', a1 as Entries, seededRandom(12));
    const answers = {
      reading: test.items.reading.map((entry, index) => ({
        item: entry,
        chosen: index === 0 ? entry.correct : (entry.options.find((o) => o !== entry.correct) ?? null),
      })),
    };
    const result = scoreMockTest(test, answers, '', 'de', 1);
    const mistakes = mockMistakes(test, answers);
    expect(mistakes.length).toBeGreaterThan(0);
    expect(mistakes.every((miss) => miss.chosen !== miss.item.correct)).toBe(true);
    expect(weakMockSections({ ...result, sections: { reading: 0.1, listening: 0.9 } })).toEqual(['reading']);
  });
});

describe('exam timing', () => {
  it('gives each section a realistic time budget', () => {
    expect(sectionSeconds(10, 'reading')).toBe(350);
    expect(sectionSeconds(5, 'text')).toBe(390);
    expect(sectionSeconds(5, 'listening')).toBe(150);
    expect(sectionSeconds(0, 'language')).toBe(60);
    expect(sectionSeconds(0, 'writing')).toBe(MOCK_WRITING_SECONDS);
    expect(sectionSeconds(0, 'speaking')).toBe(MOCK_SPEAKING_SECONDS);
  });

  it('formats the countdown', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(59)).toBe('0:59');
    expect(formatClock(245)).toBe('4:05');
    expect(formatClock(-3)).toBe('0:00');
  });
});

describe('mock history', () => {
  const result = (at: number, total: number, lang = 'de') => ({
    at,
    lang,
    level: 'a1' as const,
    sections: {},
    total,
    passed: total >= 0.6,
  });

  it('lists the newest attempts first, by language', () => {
    const results = [result(1, 0.4), result(3, 0.7), result(2, 0.5), result(4, 0.9, 'en')];
    expect(recentMockResults(results, 'de').map((entry) => entry.at)).toEqual([3, 2, 1]);
    expect(recentMockResults(results, 'de', 1).map((entry) => entry.at)).toEqual([3]);
  });

  it('compares the newest attempt with the previous one', () => {
    expect(mockTrend([result(1, 0.4), result(2, 0.55)], 'de')).toBe(15);
    expect(mockTrend([result(1, 0.4)], 'de')).toBeNull();
    expect(mockTrend([], 'de')).toBeNull();
  });
});

describe('result band', () => {
  it('reads the total as ready, close or practice', () => {
    expect(mockBand(0.9)).toBe('ready');
    expect(mockBand(0.8)).toBe('ready');
    expect(mockBand(0.6)).toBe('close');
    expect(mockBand(0.59)).toBe('practice');
    expect(mockBand(0)).toBe('practice');
  });
});

describe('exam length', () => {
  it('builds a shorter test with the quick sizes, and the full one by default', () => {
    const entries = Object.fromEntries(
      Array.from({ length: 40 }, (_, index) => [`Wort${index}`, { definition: `Bedeutung ${index}`, type: 'noun' }]),
    );
    const random = seededRandom(7);
    const quick = buildMockTest('de', 'a1', entries as Entries, random, [], undefined, MOCK_LENGTH_SIZES.quick);
    expect(quick.items.reading).toHaveLength(MOCK_QUICK_SIZES.reading);
    expect(quick.items.listening).toHaveLength(MOCK_QUICK_SIZES.listening);
    const full = buildMockTest('de', 'a1', entries as Entries, seededRandom(7));
    expect(full.items.reading).toHaveLength(MOCK_SIZES.reading);
    expect(MOCK_LENGTH_SIZES.full).toBe(MOCK_SIZES);
  });
});

describe('the length setting', () => {
  it('reads only a known length, the full test otherwise', () => {
    expect(parseMockLength('quick')).toBe('quick');
    expect(parseMockLength('full')).toBe('full');
    expect(parseMockLength('huge')).toBe('full');
    expect(parseMockLength(null)).toBe('full');
  });
});

describe('the start page and the report', () => {
  it('gives stars for the way there, not only for a pass', () => {
    expect(mockStars({ total: 0.85, passed: true })).toBe(3);
    expect(mockStars({ total: 0.65, passed: true })).toBe(2);
    // One part under the minimum: a good average alone is no pass.
    expect(mockStars({ total: 0.85, passed: false })).toBe(1);
    expect(mockStars({ total: 0, passed: false })).toBe(0);
  });

  it('announces the parts a test of this language has', () => {
    const built = buildMockTest('de', 'a1', a1 as Entries, seededRandom(4));
    const planned = plannedSections('de', { speaking: true });
    for (const section of mockSections(built, { speaking: true })) expect(planned).toContain(section);
    expect(plannedSections('fr')).not.toContain('language');
    expect(plannedSections('fr')).not.toContain('speaking');
  });

  it('adds up the clocks of the parts', () => {
    expect(mockMinutes('quick', ['writing'])).toBe(MOCK_WRITING_SECONDS / 60);
    expect(mockMinutes('quick', ['writing', 'speaking'])).toBe((MOCK_WRITING_SECONDS + MOCK_SPEAKING_SECONDS) / 60);
    const parts = plannedSections('de');
    expect(mockMinutes('full', parts)).toBeGreaterThan(mockMinutes('quick', parts));
  });
});
