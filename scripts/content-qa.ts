// Content QA: walks the learning content and reports what can be found mechanically, so mistakes
// are caught before a learner meets them. Errors make the script (and CI) fail; warnings are a
// list to work through.
//   - vocabulary packs (src/lib/data/<lang>.<level>.json): empty definitions, a definition that
//     gives the word away, nouns without gender, doubled spaces, missing end punctuation;
//   - German stories: empty beats, questions whose options repeat, answers that are also a wrong option;
//   - tense gaps and curated word-order sentences: duplicate ids, the answer among the wrong options.
// Usage: bun scripts/content-qa.ts [--json] [--warnings]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TENSE_GAPS } from '../src/lib/grammar/tenseGaps';
import { curatedExercises, matchOrder, orderExercisePool, sentenceTokens } from '../src/lib/grammar/sentenceBuilder';
import { findLanguageLeaks } from '../src/lib/story/languageLeak';
import { legacyShortBaseStoryIds, stories } from '../src/lib/story/stories';

type Finding = { severity: 'error' | 'warning'; where: string; problem: string };
const findings: Finding[] = [];
const error = (where: string, problem: string) => findings.push({ severity: 'error', where, problem });
const warning = (where: string, problem: string) => findings.push({ severity: 'warning', where, problem });

const data = join(import.meta.dirname, '../src/lib/data');
type Entry = { type?: string; genus?: string; article?: string; definition?: string };
const fold = (text: string) => text.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

for (const file of readdirSync(data).sort()) {
  const match = /^([a-z]{2})\.([a-c][12])\.json$/u.exec(file);
  if (!match) continue;
  const pack = JSON.parse(readFileSync(join(data, file), 'utf8')) as Record<string, Entry>;
  const seen = new Map<string, string>();
  for (const [word, entry] of Object.entries(pack)) {
    const where = `${match[1]}.${match[2]}:${word}`;
    if (!word.trim()) error(where, 'empty headword');
    const key = word.toLocaleLowerCase();
    // "Morgen" and "morgen" are two words; only an exact repeat in another spelling of spaces counts.
    if (seen.has(word.trim()) && seen.get(word.trim()) !== word)
      error(where, `same word as "${seen.get(word.trim())}"`);
    seen.set(word.trim(), word);
    if (!entry.type) warning(where, 'no word type');
    if (match[1] === 'de' && entry.type === 'noun' && (!entry.genus || !entry.article))
      warning(where, 'noun without gender or article');
    const definition = entry.definition;
    if (definition === undefined) continue;
    if (!definition.trim()) {
      error(where, 'empty definition');
      continue;
    }
    if (/\s{2,}/u.test(definition)) warning(where, 'doubled space in the definition');
    if (!/[.!?…。！？؟।)"”“]$/u.test(definition.trim())) warning(where, 'definition without end punctuation');
    // A definition that contains the word itself is no help in a quiz that asks for the meaning.
    if (
      key.length >= 4 &&
      new RegExp(`(?<![\\p{L}])${fold(key).replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}(?![\\p{L}])`, 'u').test(
        fold(definition),
      )
    )
      warning(where, 'the definition contains the word');
  }
}

const storyIds = new Set<string>();
const legacyShort = new Set<string>(legacyShortBaseStoryIds);
const storyLanguages = (story: (typeof stories)[number]): Array<'de' | 'en'> =>
  story.languages
    ? story.languages.filter((language): language is 'de' | 'en' => language === 'de' || language === 'en')
    : ['de', 'en'];
for (const story of stories) {
  if (storyIds.has(story.id)) error(`story:${story.id}`, 'duplicate story id');
  storyIds.add(story.id);
  const languages = storyLanguages(story);
  if (languages.length && story.beats.length < 10 && !legacyShort.has(story.id))
    error(`story:${story.id}`, `only ${story.beats.length} beats; German/English stories need at least 10`);
  for (const language of languages) {
    const titleWhere = `story:${story.id}:${language}`;
    if (!story.title[language]?.trim()) error(titleWhere, 'empty title');
    story.beats.forEach((beat, index) => {
      const where = `story:${story.id}:${language}:${index}`;
      if (beat.kind === 'line' || beat.kind === 'narration') {
        const text = beat.text[language] ?? '';
        if (!text.trim()) error(where, 'empty text');
        if (/\s{2,}/u.test(text)) warning(where, 'doubled space');
        if (/\blearner\b/iu.test(text)) error(where, 'meta narration about the learner');
      } else {
        if (beat.kind === 'question') {
          const prompt = beat.prompt[language] ?? '';
          if (!prompt.trim()) error(where, 'empty prompt');
          if (/\s{2,}/u.test(prompt)) warning(where, 'doubled space');
          if (/\blearner\b/iu.test(prompt)) error(where, 'meta narration about the learner');
          if (!prompt.trim().endsWith('?')) warning(where, 'question without a question mark');
        }
        const options = beat.options.map((option) => (option[language] ?? '').trim());
        if (options.some((option) => !option)) error(where, 'empty option');
        if (new Set(options.map(fold)).size !== options.length) error(where, 'the same option twice');
        if (options.length < 2) error(where, 'fewer than two options');
        if (options.some((option) => /\blearner\b/iu.test(option))) error(where, 'meta narration about the learner');
      }
    });
  }
}

for (const language of ['de', 'en'] as const) {
  const titles = new Map<string, string>();
  const prompts = new Map<string, string>();
  for (const story of stories) {
    if (story.languages && !story.languages.includes(language)) continue;
    const title = story.title[language]?.trim() ?? '';
    if (!title) continue;
    const previous = titles.get(title);
    if (previous) error(`story:${story.id}`, `duplicate ${language} title "${title}" (also ${previous})`);
    else titles.set(title, story.id);
    for (const beat of story.beats) {
      if (beat.kind !== 'question') continue;
      const prompt = (beat.prompt[language] ?? '').trim().toLocaleLowerCase();
      if (!prompt) continue;
      const owner = prompts.get(prompt);
      if (owner && owner !== story.id) warning(`story:${story.id}`, 'question prompt repeated in another story');
      else if (!owner) prompts.set(prompt, story.id);
    }
  }
}

for (const leak of findLanguageLeaks(stories)) {
  error(`story:${leak.story}:${leak.field}`, `wrong-language word "${leak.term}" in ${leak.language} text`);
}

const gapIds = new Set<string>();
for (const gap of TENSE_GAPS) {
  const where = `tense:${gap.id}`;
  if (gapIds.has(gap.id)) error(where, 'duplicate id');
  gapIds.add(gap.id);
  if (gap.wrong.includes(gap.correct)) error(where, 'the right answer is among the wrong ones');
  if (new Set(gap.wrong).size !== gap.wrong.length) error(where, 'the same wrong answer twice');
  if (!gap.features.length) warning(where, 'no grammar feature named');
  if (!/[.!?]$/u.test(`${gap.before}${gap.correct}${gap.after}`.trim()))
    warning(where, 'sentence without end punctuation');
}

for (const language of ['de', 'en'] as const) {
  const ids = new Set<string>();
  const poolIds = new Map<string, string>();
  for (const level of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const) {
    const own = curatedExercises(language, level);
    const ownIds = new Set(own.map((exercise) => exercise.id));
    for (const exercise of own) {
      const where = `order:${language}:${exercise.id}`;
      if (ids.has(exercise.id)) error(where, 'the same sentence twice');
      ids.add(exercise.id);
      if (exercise.tokens.length < 3) warning(where, 'fewer than three words to order');
      if (!/[.!?]$/u.test(exercise.answers[0]!)) warning(where, 'sentence without end punctuation');
    }
    const pool = orderExercisePool(language, level);
    if (pool.length < 10) error(`order-pool:${language}:${level}`, `only ${pool.length} exercises in the default pool`);
    const generatedStructures = new Map<string, number>();
    for (const exercise of pool) {
      const where = `order:${language}:${level}:${exercise.id}`;
      const previous = poolIds.get(exercise.id);
      if (previous) error(where, `exercise id also appears in the ${previous} pool`);
      poolIds.set(exercise.id, level);
      const expected = [...exercise.tokens]
        .map((token) => token.toLocaleLowerCase())
        .sort()
        .join(' ');
      for (const answer of exercise.answers) {
        const actual = [...sentenceTokens(answer)]
          .map((token) => token.toLocaleLowerCase())
          .sort()
          .join(' ');
        if (actual !== expected) error(where, `answer uses different words: ${answer}`);
        if (matchOrder(exercise, sentenceTokens(answer)) !== answer)
          error(where, `answer does not match itself: ${answer}`);
        if (/\b(muss .*brauchen|will .*verlieren|kann .*finden|must need|happy because .*washes)\b/iu.test(answer))
          error(where, `implausible sentence: ${answer}`);
      }
      if (exercise.structure === 'curated') {
        if (!ownIds.has(exercise.id)) error(where, `curated sentence from another level appears in the ${level} pool`);
      } else {
        generatedStructures.set(exercise.structure, (generatedStructures.get(exercise.structure) ?? 0) + 1);
      }
    }
    for (const id of ownIds) {
      if (!pool.some((exercise) => exercise.id === id))
        error(`order-pool:${language}:${level}`, `curated sentence missing from pool: ${id}`);
    }
    if (generatedStructures.size > 0) {
      const counts = [...generatedStructures.values()];
      if (Math.max(...counts) - Math.min(...counts) > 1)
        error(
          `order-pool:${language}:${level}`,
          `generated structures are unbalanced: ${JSON.stringify([...generatedStructures])}`,
        );
    }
    if ((level === 'c1' || level === 'c2') && generatedStructures.size > 0)
      error(`order-pool:${language}:${level}`, 'generated A1/A2 sentences appear at C1/C2');
  }
}

const errors = findings.filter((finding) => finding.severity === 'error');
const warnings = findings.filter((finding) => finding.severity === 'warning');
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ errors, warnings }, null, 2));
} else {
  for (const finding of errors) console.log(`error    ${finding.where}: ${finding.problem}`);
  if (process.argv.includes('--warnings'))
    for (const finding of warnings) console.log(`warning  ${finding.where}: ${finding.problem}`);
  else {
    const byProblem = new Map<string, number>();
    for (const finding of warnings) byProblem.set(finding.problem, (byProblem.get(finding.problem) ?? 0) + 1);
    for (const [problem, count] of [...byProblem].sort((a, b) => b[1] - a[1]))
      console.log(`warning  ${String(count).padStart(5)} × ${problem}`);
  }
  console.log(
    `\n${errors.length} errors, ${warnings.length} warnings${warnings.length && !process.argv.includes('--warnings') ? ' (list them with --warnings)' : ''}`,
  );
}
if (errors.length) process.exit(1);
