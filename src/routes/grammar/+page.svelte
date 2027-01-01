<script lang="ts">
  import { recordAnswer } from '#lib/profile/cosmetics.svelte.js';
  import { onDestroy, untrack } from 'svelte';
  import { page } from '$app/state';
  import { playComboSound, playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { topicsForLang } from '#lib/grammar/topics.js';
  import { curatedForLanguage, curatedItemById } from '#lib/grammar/curated.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { wordPools, wordMetadata } from '#lib/data/vocabulary.js';
  import { m } from '#lib/paraglide/messages.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import Companion from '#lib/story/Companion.svelte';
  import { prioritizeLearningWords, updateReviewProgress } from '#lib/vocab/spacedRepetition.js';
  import { dueReviewEntries, recordReview } from '#lib/review/ledger.js';
  import {
    articleChoiceOptions,
    gapSentenceSuffixes,
    grammarArticles,
    pickRandomSection,
    shuffled,
    GRAMMAR_REVIEW_STORAGE_PREFIX,
  } from '#lib/grammar/learning.js';
  import {
    buildNounCasePrompt,
    buildNounPropertyPrompt,
    genderFeature,
    isDeclinableNoun,
    type GrammarPrompt,
  } from '#lib/grammar/cases.js';
  import { adjectiveStem, buildAdjectivePrompt, isEligibleAdjective } from '#lib/grammar/adjectives.js';
  import { fittingNouns } from '#lib/grammar/nounClasses.js';
  import RuleChain from '#lib/grammar/RuleChain.svelte';
  import GrammarHud from '#lib/grammar/GrammarHud.svelte';
  import GrammarWorksheet from '#lib/grammar/GrammarWorksheet.svelte';
  import GrammarSlip from '#lib/grammar/GrammarSlip.svelte';
  import GrammarFeedback from '#lib/grammar/GrammarFeedback.svelte';
  import GrammarNotice from '#lib/grammar/GrammarNotice.svelte';
  import GrammarMisses from '#lib/grammar/GrammarMisses.svelte';
  import OrderBoard from '#lib/grammar/OrderBoard.svelte';
  import { choiceGrid, requeueMissed, solvedLine, type SolvedLine } from '#lib/grammar/round.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import { variant } from '#lib/experiments/experiments.svelte.js';
  // Half of the devices see the rule chain build itself, the other half see it standing still.
  const animateRules = typeof window !== 'undefined' && variant('teaching-animations') === 'on';
  import { formCountsAsRight, scoreForm, type FormScore } from '#lib/grammar/formAnswer.js';
  import { buildVerbPrompt, buildVerbPropertyPrompt, verbConjugations } from '#lib/grammar/verbs.js';
  import { buildFalseFriendPrompt, falseFriendsFor } from '#lib/grammar/falseFriends.js';
  import { buildTenseGapPrompt, tenseGapsFor } from '#lib/grammar/tenseGaps.js';
  import {
    isSentenceLanguage,
    matchOrder,
    orderExercisePool,
    orderKeyboardCommit,
    orderKeyboardStep,
    orderKeyTimeoutMs,
    shuffleTiles,
  } from '#lib/grammar/sentenceBuilder.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import { gradeFromAnswer } from '#lib/review/scheduler.js';
  import IconClose from '~icons/material-symbols/close-rounded';

  type AnswerStatus = 'correct' | 'wrong' | null;

  const labels = $derived({
    title: m.grammar_title({}, { locale: settings.interfaceLocale }),
    unavailable: m.grammar_unavailable({}, { locale: settings.interfaceLocale }),
    unsupported: m.grammar_unsupported({}, { locale: settings.interfaceLocale }),
    chooseArticle: m.grammar_choose_article({}, { locale: settings.interfaceLocale }),
    repeat: m.dock_repeat({}, { locale: settings.interfaceLocale }),
    another: m.run_again({}, { locale: settings.interfaceLocale }),
    topics: m.mode_grammar_topics({}, { locale: settings.interfaceLocale }),
    continue: m.continue_button({}, { locale: settings.interfaceLocale }),
    correct: m.learning_correct({}, { locale: settings.interfaceLocale }),
    tryAgain: m.learning_try_again({}, { locale: settings.interfaceLocale }),
    orderTitle: m.grammar_order({}, { locale: settings.interfaceLocale }),
    orderPrompt: m.grammar_order_prompt({}, { locale: settings.interfaceLocale }),
    orderReset: m.grammar_order_reset({}, { locale: settings.interfaceLocale }),
    orderUnsupported: m.grammar_order_unsupported({}, { locale: settings.interfaceLocale }),
    formsTitle: m.grammar_forms({}, { locale: settings.interfaceLocale }),
    formsPrompt: m.grammar_forms_prompt({}, { locale: settings.interfaceLocale }),
    formsCheck: m.grammar_forms_check({}, { locale: settings.interfaceLocale }),
    formsUnsupported: m.grammar_forms_unsupported({}, { locale: settings.interfaceLocale }),
    formsVerdict: (verdict: FormScore['verdict'], correct: string) =>
      verdict === 'case'
        ? m.grammar_forms_case({ correct }, { locale: settings.interfaceLocale })
        : verdict === 'spelling'
          ? m.grammar_forms_spelling({ correct }, { locale: settings.interfaceLocale })
          : verdict === 'typo'
            ? m.grammar_forms_typo({ correct }, { locale: settings.interfaceLocale })
            : m.grammar_forms_wrong({ correct }, { locale: settings.interfaceLocale }),
  });

  // German gets the full case/adjective/verb engine below (`cases.ts`, `adjectives.ts`,
  // `verbs.ts`); every other supported language falls back to the original single
  // nominative-article drill, since only German has case, adjective-ending and
  // hand-checked verb-conjugation data to draw on.
  const isGerman = $derived(settings.lang === 'de');
  // False friends exist for every learning language, seen from the interface language.
  const falseFriends = $derived(falseFriendsFor(settings.lang, settings.interfaceLocale));
  const falseFriendPairs = $derived(falseFriends?.pairs ?? []);
  const grammarMode = $derived(
    page.url.searchParams.get('mode') === 'determine'
      ? 'determine'
      : page.url.searchParams.get('mode') === 'order'
        ? 'order'
        : page.url.searchParams.get('mode') === 'falsefriends'
          ? 'falsefriends'
          : page.url.searchParams.get('mode') === 'forms'
            ? 'forms'
            : 'fill',
  );
  const modeTitle = $derived(
    grammarMode === 'order'
      ? labels.orderTitle
      : grammarMode === 'determine'
        ? m.grammar_determine({}, { locale: settings.interfaceLocale })
        : grammarMode === 'falsefriends'
          ? m.grammar_false_friends({}, { locale: settings.interfaceLocale })
          : grammarMode === 'forms'
            ? labels.formsTitle
            : m.grammar_fill({}, { locale: settings.interfaceLocale }),
  );
  // The generators write their task line in German; the page says it in the interface language.
  const questionText = (question: string) =>
    question === 'Bestimme Kasus, Genus und Numerus.'
      ? m.grammar_determine_case({}, { locale: settings.interfaceLocale })
      : question === 'Bestimme Person und Tempus.'
        ? m.grammar_determine_verb({}, { locale: settings.interfaceLocale })
        : question;
  const metadata = $derived(wordMetadata[settings.lang]);
  // Word order works for German and English: generated sentences plus hand-checked ones for the
  // level (`sentenceBuilder.ts`). The vocabulary's genders veto any lexicon noun they disagree with.
  const orderPool = $derived(
    grammarMode === 'order' && isSentenceLanguage(settings.lang)
      ? orderExercisePool(settings.lang, settings.vocabularyLevel, { metadata })
      : [],
  );
  const articleUniverse = $derived(grammarArticles[settings.lang] ?? []);
  const curatedItems = $derived(curatedForLanguage(settings.lang, settings.vocabularyLevel));
  const words = $derived(wordPools[settings.lang][settings.vocabularyLevel]);

  const nounPool = $derived(
    words.filter(
      (word) =>
        Boolean(metadata[word]?.article) &&
        Boolean(metadata[word]?.gender) &&
        isDeclinableNoun(metadata[word]?.spelling ?? word),
    ),
  );
  const adjectivePool = $derived(
    words.filter(
      (word) => metadata[word]?.type === 'adjective' && isEligibleAdjective(metadata[word]?.spelling ?? word),
    ),
  );
  const verbPool = $derived(words.filter((word) => Boolean(verbConjugations[word])));
  const legacyArticleWords = $derived(words.filter((word) => Boolean(metadata[word]?.article)));

  const eligibleKeys = $derived(
    grammarMode === 'falsefriends'
      ? falseFriendPairs.map((pair) => `ff:${pair.word}`)
      : grammarMode === 'order'
        ? orderPool.map((exercise) => `order:${exercise.id}`)
        : grammarMode === 'forms'
          ? isGerman
            ? [...verbPool.map((word) => `verb:${word}`), ...adjectivePool.map((word) => `adj:${word}`)]
            : []
          : isGerman
            ? grammarMode === 'determine'
              ? [...nounPool.map((word) => `noun:${word}`), ...verbPool.map((word) => `verb:${word}`)]
              : [
                  ...nounPool.map((word) => `noun:${word}`),
                  ...adjectivePool.map((word) => `adj:${word}`),
                  ...verbPool.map((word) => `verb:${word}`),
                  ...tenseGapsFor(settings.vocabularyLevel).map((gap) => `tense:${gap.id}`),
                ]
            : [...legacyArticleWords.map((word) => `article:${word}`), ...curatedItems.map((item) => `g:${item.id}`)],
  );
  const isSupported = $derived(
    grammarMode === 'falsefriends'
      ? falseFriendPairs.length > 0
      : grammarMode === 'order'
        ? orderPool.length > 0
        : grammarMode === 'forms'
          ? isGerman && verbPool.length + adjectivePool.length > 0
          : isGerman
            ? nounPool.length + adjectivePool.length + verbPool.length > 0
            : articleUniverse.length > 0 || curatedItems.length > 0,
  );

  let section = $state<string[]>([]);
  let queue = $state<string[]>([]);
  let position = $state(0);
  // When the current prompt appeared, so the answer can be graded by how long it took.
  let shownAt = 0;
  // The round's points, combo and end. Every card counts once: a second go at the same card (after
  // "Reset order") only sounds right, and the card comes back later anyway.
  const run = new PlayRun();
  let done = $state(false);
  let roundId = $state(0);
  // Only a new round of six cards can be compared with others; repeating the missed ones has no record.
  let fresh = false;
  let secondGo = false;
  let missed = $state<Array<{ key: string; line: SolvedLine }>>([]);
  /** Books an answer: `share` is 1 for right, less for a slip, 0 for wrong. */
  function book(share: number) {
    if (secondGo) {
      if (share > 0) playSuccessSound(settings.sound, 'grammar');
      else playErrorSound(settings.sound, 'grammar');
      return;
    }
    const combo = run.answer(share);
    if (share > 0) {
      playComboSound(settings.sound, combo);
      return;
    }
    playErrorSound(settings.sound, 'grammar');
    queue = requeueMissed(queue, position, currentKey);
    if (prompt && !missed.some(({ key }) => key === currentKey))
      missed = [...missed, { key: currentKey, line: solvedLine(prompt) }];
  }
  function gradeNow(correct: boolean) {
    return gradeFromAnswer(
      correct,
      shownAt ? performance.now() - shownAt : null,
      queue.indexOf(currentKey) === position && !queue.slice(0, position).includes(currentKey),
    );
  }
  let answerStatus = $state<AnswerStatus>(null);
  let selectedChoice = $state<string | null>(null);
  let prompt = $state<GrammarPrompt | null>(null);
  let sourceKey = $state('');
  let choiceKey = $state('');
  let reviewProgress = $state<Record<string, { repetitions: number; dueAt: number }>>({});
  let orderWords = $state<string[]>([]);
  let selectedOrder = $state<number[]>([]);
  // The correct sentence the learner built, with its punctuation, once it matches.
  let orderSolution = $state<string | null>(null);
  // A typed number that may still become a multi-digit tile (1 → tile 1, 10 or 12).
  let orderKeyBuffer = $state('');
  let orderKeyTimer: ReturnType<typeof setTimeout> | undefined;
  // The typed form in the Formen mode and how much credit it earned.
  let typedForm = $state('');
  let formScore = $state<FormScore | null>(null);
  // The Continue button that takes focus once a verdict lands, and the first button at the end.
  let continueButton = $state<HTMLButtonElement | null>(null);
  let againButton = $state<HTMLButtonElement | null>(null);

  const currentKey = $derived(queue[position] ?? '');
  const currentOrderExercise = $derived(
    currentKey.startsWith('order:')
      ? (orderPool.find((exercise) => exercise.id === currentKey.slice('order:'.length)) ?? null)
      : null,
  );
  // The task stamped on the exercise page: the generator's own task line when it has one,
  // otherwise nothing - a gap in a sentence says what to do.
  const worksheetTag = $derived(prompt?.question ? questionText(prompt.question) : null);
  // What stands in the gap: the form being typed, then the right one, with a wrong pick struck out.
  const gapFill = $derived(answerStatus ? (prompt?.correct ?? null) : typedForm.trim() || null);
  const gapStruck = $derived(
    answerStatus === 'wrong' ? (grammarMode === 'forms' ? typedForm.trim() || null : selectedChoice) : null,
  );

  // Meanings can be long words, so false friends stand below each other.
  const choiceStand = $derived(
    grammarMode === 'falsefriends'
      ? { columns: 1, size: '' }
      : grammarMode === 'determine'
        ? { columns: 2, size: '' }
        : choiceGrid(prompt?.choices ?? []),
  );

  function random() {
    return Math.random();
  }
  function persistProgress() {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      `${GRAMMAR_REVIEW_STORAGE_PREFIX}:${settings.lang}:${settings.vocabularyLevel}`,
      JSON.stringify(reviewProgress),
    );
  }
  function loadProgress() {
    if (typeof localStorage === 'undefined') return {};
    try {
      const parsed: unknown = JSON.parse(
        localStorage.getItem(`${GRAMMAR_REVIEW_STORAGE_PREFIX}:${settings.lang}:${settings.vocabularyLevel}`) ?? '{}',
      );
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, { repetitions: number; dueAt: number }>)
        : {};
    } catch {
      return {};
    }
  }
  function clearOrderKeys() {
    if (orderKeyTimer !== undefined) {
      clearTimeout(orderKeyTimer);
      orderKeyTimer = undefined;
    }
    orderKeyBuffer = '';
  }
  onDestroy(clearOrderKeys);
  function startSection() {
    clearOrderKeys();
    reviewProgress = loadProgress();
    const prioritized = prioritizeLearningWords(eligibleKeys, reviewProgress);
    // Words the learner marked in reading (or got wrong elsewhere) take up to three slots, so the
    // shared review ledger actually changes what grammar asks next.
    const dueKeys = new Set(dueReviewEntries(settings.lang).map(({ item }) => item));
    const dueFirst = prioritized.filter((key) => dueKeys.has(key.toLocaleUpperCase()));
    const focus = dueFirst.slice(0, 3);
    const rest = prioritized.filter((key) => !focus.includes(key));
    const previous = section;
    section = [...focus, ...pickRandomSection(rest, random, 6 - focus.length, previous)];
    startRound(section);
    fresh = section.length === 6;
  }
  function startRound(keys: string[]) {
    fresh = false;
    queue = [...keys];
    position = 0;
    missed = [];
    done = false;
    roundId += 1;
    run.restart();
  }
  function finishRound() {
    run.finish(fresh ? `grammar-${grammarMode}:${settings.lang}:${settings.vocabularyLevel}` : undefined);
    done = true;
  }
  function buildPromptForKey(key: string): GrammarPrompt | null {
    const separator = key.indexOf(':');
    const kind = key.slice(0, separator);
    const word = key.slice(separator + 1);
    if (kind === 'order')
      return currentOrderExercise
        ? {
            before: '',
            after: '',
            correct: currentOrderExercise.answers[0]!,
            choices: [],
            question: labels.orderPrompt,
          }
        : null;
    if (kind === 'ff') {
      const pair = falseFriendPairs.find((candidate) => candidate.word === word);
      return pair
        ? buildFalseFriendPrompt(
            pair,
            falseFriendPairs,
            random,
            shuffled,
            m.false_friends_question({}, { locale: settings.interfaceLocale }),
          )
        : null;
    }
    if (kind === 'g') {
      const item = curatedItemById(word);
      if (!item) return null;
      return {
        before: item.before,
        after: item.after,
        correct: item.correct,
        choices: shuffled(item.choices, random),
      };
    }
    if (kind === 'article') {
      const article = metadata[word]?.article;
      if (!article) return null;
      const spelling = metadata[word]?.spelling ?? word;
      const after = gapSentenceSuffixes[settings.lang]?.(spelling) ?? spelling;
      const choices = articleChoiceOptions(article, articleUniverse, random);
      if (choices.length < 2) return null;
      const gender = metadata[word]?.gender;
      return {
        before: '',
        after,
        correct: article,
        choices,
        ...(settings.lang === 'de' && gender ? { features: [genderFeature(gender)] } : {}),
      };
    }
    if (kind === 'noun') {
      const gender = metadata[word]?.gender;
      if (!gender) return null;
      return grammarMode === 'determine'
        ? buildNounPropertyPrompt(metadata[word]?.spelling ?? word, gender, random, shuffled)
        : buildNounCasePrompt(metadata[word]?.spelling ?? word, gender, random, shuffled);
    }
    if (kind === 'adj') {
      if (nounPool.length === 0) return null;
      const adjectiveSpelling = metadata[word!]?.spelling ?? word!;
      // People get adjectives for people, things adjectives for things (grammar/nounClasses.ts).
      const fitting = fittingNouns(adjectiveSpelling, nounPool, (noun) => metadata[noun]?.spelling ?? noun);
      const pairedNoun = fitting[Math.floor(random() * fitting.length)]!;
      const gender = metadata[pairedNoun]?.gender;
      if (!gender) return null;
      const nounSpelling = metadata[pairedNoun]?.spelling ?? pairedNoun;
      return buildAdjectivePrompt(adjectiveSpelling, nounSpelling, gender, random, shuffled);
    }
    if (kind === 'tense') return buildTenseGapPrompt(word, random, shuffled);
    if (kind === 'verb')
      return grammarMode === 'determine'
        ? buildVerbPropertyPrompt(word, random, shuffled)
        : buildVerbPrompt(word, random, shuffled);
    return null;
  }
  // The dictionary form shown under a Formen gap, and the word's other forms (never counted as typos).
  function formLemma(key: string): string {
    const [kind, word = ''] = key.split(':');
    return kind === 'verb' ? word.toLocaleLowerCase('de') : (metadata[word]?.spelling ?? word).toLocaleLowerCase('de');
  }
  function otherForms(key: string): string[] {
    const [kind, word = ''] = key.split(':');
    if (kind === 'verb') return [...(verbConjugations[word]?.forms ?? []), word.toLocaleLowerCase('de')];
    const stem = adjectiveStem(metadata[word]?.spelling ?? word);
    return ['e', 'en', 'er', 'es', 'em'].map((ending) => `${stem}${ending}`);
  }
  function checkForm(event: SubmitEvent) {
    event.preventDefault();
    if (answerStatus || !prompt || !typedForm.trim()) return;
    const score = scoreForm(typedForm, prompt.correct, otherForms(currentKey));
    formScore = score;
    const right = formCountsAsRight(score);
    answerStatus = right ? 'correct' : 'wrong';
    recordAnswer('grammar', score.verdict === 'exact');
    // A slip still counts as known, but as a hard answer, so it comes back sooner.
    const grade = score.verdict === 'exact' ? gradeNow(true) : right ? 'hard' : gradeNow(false);
    reviewProgress = updateReviewProgress(reviewProgress, currentKey, right, Date.now(), grade);
    persistProgress();
    recordReview(settings.lang, currentKey, right, 'grammar', Date.now(), grade, {
      score: score.credit,
      ...(prompt.features ? { features: prompt.features } : {}),
    });
    book(right ? score.credit : 0);
    if (right) void settings.recordStreak('grammar_correct');
    else recordMissedGrammarWord(currentKey);
  }
  function resetPrompt() {
    clearOrderKeys();
    secondGo = false;
    typedForm = '';
    formScore = null;
    answerStatus = null;
    selectedChoice = null;
    shownAt = performance.now();
    selectedOrder = [];
    orderSolution = null;
    orderWords =
      grammarMode === 'order' && currentOrderExercise ? shuffleTiles(currentOrderExercise, shuffled, random) : [];
    prompt = currentKey ? buildPromptForKey(currentKey) : null;
  }
  function toggleOrderWord(index: number) {
    if (answerStatus) return;
    clearOrderKeys();
    haptic('tap');
    if (selectedOrder.includes(index)) selectedOrder = selectedOrder.filter((item) => item !== index);
    else chooseOrderWord(index);
  }
  function chooseOrderWord(index: number) {
    if (answerStatus || selectedOrder.includes(index)) return;
    clearOrderKeys();
    const next = [...selectedOrder, index];
    selectedOrder = next;
    if (next.length === orderWords.length && currentOrderExercise) {
      // Any correct order counts, e.g. "Heute kauft sie …" as well as "Sie kauft heute …".
      orderSolution = matchOrder(
        currentOrderExercise,
        next.map((item) => orderWords[item]!),
      );
      answerStatus = orderSolution ? 'correct' : 'wrong';
      recordAnswer('grammar', answerStatus === 'correct');
      const grade = gradeNow(answerStatus === 'correct');
      book(answerStatus === 'correct' ? 1 : 0);
      if (answerStatus === 'correct') void settings.recordStreak('grammar_correct');
      reviewProgress = updateReviewProgress(reviewProgress, currentKey, answerStatus === 'correct', Date.now(), grade);
      persistProgress();
      recordReview(settings.lang, currentKey, answerStatus === 'correct', 'grammar', Date.now(), grade);
    }
  }
  function resetOrder() {
    clearOrderKeys();
    secondGo = true;
    selectedOrder = [];
    answerStatus = null;
    orderSolution = null;
  }
  function handleOrderKey(key: string): boolean {
    const step = orderKeyboardStep(key, orderWords.length, selectedOrder, orderKeyBuffer, answerStatus !== null);
    if (!step.handled) return false;
    if (orderKeyTimer !== undefined) {
      clearTimeout(orderKeyTimer);
      orderKeyTimer = undefined;
    }
    orderKeyBuffer = step.buffer;
    if (step.action?.type === 'pick') chooseOrderWord(step.action.index);
    else if (step.action?.type === 'undo') selectedOrder = selectedOrder.slice(0, -1);
    if (orderKeyBuffer) {
      orderKeyTimer = setTimeout(() => {
        orderKeyTimer = undefined;
        const pending = orderKeyBuffer;
        orderKeyBuffer = '';
        const committed = orderKeyboardCommit(orderWords.length, selectedOrder, pending, answerStatus !== null);
        if (committed.action?.type === 'pick') chooseOrderWord(committed.action.index);
      }, orderKeyTimeoutMs);
    }
    return true;
  }
  // On a desktop: a number picks a word tile or an answer, multi-digit tile numbers wait briefly
  // for the next digit or Enter, Backspace takes the last tile back, and Enter moves on once the
  // verdict is in.
  function handleGrammarKeydown(event: KeyboardEvent) {
    if (done || event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    if (grammarMode === 'order') {
      if (handleOrderKey(event.key)) event.preventDefault();
      return;
    }
    // Choices and forms share the quiz keys: digits pick a slip, Enter continues after an answer.
    const action = quizKeyAction(event.key, { choices: prompt?.choices.length ?? 0, answer: answerStatus });
    if (!action) return;
    if (action.type === 'choose') {
      const choice = prompt?.choices[action.index];
      if (!choice) return;
      event.preventDefault();
      chooseAnswer(choice);
      return;
    }
    event.preventDefault();
    continueLearning();
  }
  function chooseAnswer(chosen: string) {
    if (answerStatus || !prompt) return;
    if (!chosen) return;
    const correct = chosen === prompt.correct;
    selectedChoice = chosen;
    answerStatus = correct ? 'correct' : 'wrong';
    recordAnswer('grammar', correct);
    const grade = gradeNow(correct);
    reviewProgress = updateReviewProgress(reviewProgress, currentKey, correct, Date.now(), grade);
    persistProgress();
    recordReview(settings.lang, currentKey, correct, 'grammar', Date.now(), grade, {
      ...(settings.lang === 'de' && prompt.features ? { features: prompt.features } : {}),
      // Cards with a rule chain say whether it was animated, for the experiment's comparison.
      ...(prompt.why ? { presentation: { image: false, animation: animateRules } } : {}),
    });
    book(correct ? 1 : 0);
    if (correct) void settings.recordStreak('grammar_correct');
    else recordMissedGrammarWord(currentKey);
  }
  // Word-based grammar prompts (noun:…, adj:…, verb:…, article:…) feed the story mode's practice list.
  function recordMissedGrammarWord(key: string) {
    const [kind, word] = key.split(':');
    if (kind && word && ['noun', 'adj', 'verb', 'article'].includes(kind)) recordMissedWord(settings.lang, word);
  }
  function continueLearning() {
    if (position >= queue.length - 1) finishRound();
    else position += 1;
  }
  // The slips' ink and flag, read from the same answer state the old button classes used.
  function slipState(choice: string): 'correct' | 'wrong' | 'muted' | 'idle' {
    if (!prompt || answerStatus === null) return 'idle';
    if (choice === prompt.correct) return 'correct';
    if (answerStatus === 'wrong' && choice === selectedChoice) return 'wrong';
    return 'muted';
  }
  function slipFlag(choice: string): 'check' | 'cross' | null {
    if (!prompt || answerStatus === null) return null;
    if (choice === prompt.correct) return 'check';
    if (answerStatus === 'wrong' && choice === selectedChoice) return 'cross';
    return null;
  }

  $effect(() => {
    const nextSourceKey = `${settings.lang}|${settings.vocabularyLevel}|${grammarMode}|${eligibleKeys.join('|')}`;
    if (nextSourceKey === sourceKey) return;
    sourceKey = nextSourceKey;
    untrack(() => startSection());
  });
  $effect(() => {
    // A wrong answer requeues the current prompt, changing queue.length without
    // changing the prompt being displayed. Keep the red cross and Continue button
    // visible until the learner explicitly advances.
    const nextChoiceKey = `${roundId}|${currentKey}|${position}`;
    if (nextChoiceKey === choiceKey) return;
    choiceKey = nextChoiceKey;
    untrack(() => resetPrompt());
  });
  $effect(() => {
    // Answering disables the pressed slip, so focus would fall to <body> and Enter could not
    // continue; hand it to the Continue button instead.
    if (answerStatus && continueButton) continueButton.focus();
  });
  $effect(() => {
    if (done) againButton?.focus({ preventScroll: true });
  });
</script>

<svelte:window onkeydown={handleGrammarKeydown} />

<section
  class="grammar-stage quiz-stage flex-1 min-h-0 grid justify-items-center overflow-x-hidden overflow-y-auto p-[clamp(1rem,4vw,2rem)]"
  data-mode={grammarMode}
  aria-label={labels.title}
>
  <div class="grammar-play">
    <header class="grammar-head">
      <h1 class="grammar-title">{modeTitle}</h1>
      {#if !done}<Companion
          id="tom"
          mood={answerStatus === 'correct'
            ? run.combo >= 4
              ? 'laughing'
              : 'happy'
            : answerStatus === 'wrong'
              ? 'sad'
              : 'curious'}
          size="sm"
        />{/if}
    </header>

    {#if !done}
      <GrammarHud
        mode={modeTitle}
        level={settings.vocabularyLevel}
        done={Math.min(position + 1, queue.length)}
        total={queue.length || 6}
        {run}
      />
    {/if}

    {#if !isSupported}
      <GrammarNotice
        text={grammarMode === 'falsefriends'
          ? m.grammar_false_friends_unsupported({}, { locale: settings.interfaceLocale })
          : grammarMode === 'order'
            ? labels.orderUnsupported
            : grammarMode === 'forms'
              ? labels.formsUnsupported
              : labels.unsupported}
        tone="unsupported"
      />
    {:else if !prompt}
      <GrammarNotice text={labels.unavailable} tone="waiting" />
    {:else if done}
      <RunResult {run} character="tom">
        {#if missed.length}
          <GrammarMisses
            lines={missed.map(({ line }) => line)}
            lang={settings.lang}
            direction={scriptDirection(settings.lang)}
          />
        {/if}
        {#snippet actions()}
          {#if missed.length}
            <button
              type="button"
              class="btn-play btn-play-go"
              bind:this={againButton}
              onclick={() => startRound(missed.map(({ key }) => key))}>{labels.repeat} ({num(missed.length)})</button
            >
            <button type="button" class="btn-play btn-play-soft" onclick={startSection}>{labels.another}</button>
          {:else}
            <button type="button" class="btn-play btn-play-go" bind:this={againButton} onclick={startSection}
              >{labels.another}</button
            >
          {/if}
          {#if topicsForLang(settings.lang).length}
            <a class="btn-play btn-play-soft" href="/grammar/topics">{labels.topics}</a>
          {/if}
        {/snippet}
      </RunResult>
    {:else}
      {#if grammarMode === 'order'}
        {#key `${roundId}-${position}`}<OrderBoard
            tag={worksheetTag ?? labels.orderPrompt}
            label={labels.orderPrompt}
            words={orderWords}
            placed={selectedOrder}
            answers={currentOrderExercise?.answers ?? []}
            solution={orderSolution}
            status={answerStatus}
            lang={settings.lang}
            direction={scriptDirection(settings.lang)}
            ontoggle={toggleOrderWord}
          />{/key}

        <!-- Multi-digit tile numbers wait for the next digit, Enter or a short timeout. -->
        {#if answerStatus === null}
          <p class="grammar-keys" aria-hidden="true">
            {m.order_keys({ count: orderWords.length }, { locale: settings.interfaceLocale })}
            {#if orderKeyBuffer}
              <span class="grammar-key-buffer">{orderKeyBuffer}</span>
            {/if}
          </p>
        {/if}

        <div class="grammar-feedback grammar-feedback-order" class:is-filled={answerStatus !== null}>
          {#if answerStatus}
            <GrammarFeedback
              status={answerStatus === 'correct' ? 'correct' : 'wrong'}
              title={answerStatus === 'correct' ? labels.correct : labels.tryAgain}
              answer={answerStatus === 'wrong' ? (currentOrderExercise?.answers[0] ?? null) : null}
              answerLang={settings.lang}
              answerDir={scriptDirection(settings.lang)}
            >
              {#if answerStatus === 'wrong'}
                <button class="btn-play btn-play-soft" onclick={resetOrder}>{labels.orderReset}</button>
              {/if}
              <button class="btn-play btn-play-ink" onclick={continueLearning} bind:this={continueButton}
                >{labels.continue}</button
              >
            </GrammarFeedback>
          {/if}
        </div>
      {:else}
        <div class="grammar-card-wrap">
          {#key `${roundId}-${position}`}<GrammarWorksheet
              class="learn-card-in"
              mode={grammarMode}
              tag={worksheetTag}
              before={prompt.before}
              after={prompt.after}
              highlight={prompt.highlight ?? null}
              question={Boolean(prompt.question)}
              fill={gapFill}
              struck={gapStruck}
              lang={settings.lang}
              direction={scriptDirection(settings.lang)}
              status={answerStatus}
            />{/key}
        </div>

        {#if grammarMode === 'forms'}
          <form class="forms-card" onsubmit={checkForm} aria-label={labels.formsPrompt}>
            <p class="forms-prompt">
              {labels.formsPrompt} ·
              <span class="forms-lemma" lang={settings.lang} dir={scriptDirection(settings.lang)}
                >{formLemma(currentKey)}</span
              >
            </p>
            <!-- The verdict and Continue, above the input so the input stays put when it appears. -->
            <div class="grammar-feedback grammar-feedback-forms" class:is-filled={answerStatus !== null}>
              {#if answerStatus && formScore && prompt}
                <GrammarFeedback
                  status={formScore.verdict === 'exact' ? 'correct' : formScore.credit >= 0.75 ? 'partial' : 'wrong'}
                  title={formScore.verdict === 'exact'
                    ? labels.correct
                    : labels.formsVerdict(formScore.verdict, prompt.correct)}
                >
                  <button
                    type="button"
                    class="btn-play btn-play-ink"
                    onclick={continueLearning}
                    bind:this={continueButton}>{labels.continue}</button
                  >
                </GrammarFeedback>
              {/if}
            </div>
            <div class="forms-row">
              <!-- svelte-ignore a11y_autofocus -->
              <input
                class="forms-input"
                bind:value={typedForm}
                lang={settings.lang}
                dir={scriptDirection(settings.lang)}
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                readonly={answerStatus !== null}
                aria-label={labels.formsPrompt}
                autofocus
              />
              <span class="forms-check">
                {#if answerStatus === null || !formScore}<button
                    type="submit"
                    class="btn-play btn-play-ink"
                    disabled={answerStatus !== null || !typedForm.trim()}>{labels.formsCheck}</button
                  >
                {:else if formScore.credit >= 0.75}<span
                    class="answer-mark answer-mark-right"
                    role="img"
                    aria-label={labels.correct}><IconCheck aria-hidden="true" /></span
                  >
                {:else}<span class="answer-mark answer-mark-wrong" role="img" aria-label={labels.tryAgain}
                    ><IconClose aria-hidden="true" /></span
                  >{/if}
              </span>
            </div>
          </form>
        {:else if prompt.choices.length >= 2}
          <section class="grammar-choices" aria-label={labels.chooseArticle}>
            <!-- The verdict sits above the choices, so answering never moves the row under a finger. -->
            <div class="grammar-feedback" class:is-filled={answerStatus !== null}>
              {#if answerStatus}
                <GrammarFeedback
                  status={answerStatus === 'correct' ? 'correct' : 'wrong'}
                  title={answerStatus === 'correct' ? labels.correct : labels.tryAgain}
                  answer={answerStatus === 'wrong' && !prompt.why ? prompt.correct : null}
                  answerLang={settings.lang}
                  answerDir={scriptDirection(settings.lang)}
                >
                  {#if grammarMode === 'fill' && isGerman && prompt.why}
                    <div class="grammar-rule">
                      <RuleChain why={prompt.why} form={prompt.correct} animate={animateRules} />
                    </div>
                  {/if}
                  <button class="btn-play btn-play-ink" onclick={continueLearning} bind:this={continueButton}
                    >{labels.continue}</button
                  >
                </GrammarFeedback>
              {/if}
            </div>
            {#key `${roundId}-${position}`}
              <div
                class="grammar-choices-grid {choiceStand.size}"
                style={`grid-template-columns:repeat(${choiceStand.columns},minmax(0,1fr));`}
              >
                {#each prompt.choices as choice, index}
                  {@const flag = slipFlag(choice)}
                  <GrammarSlip
                    {choice}
                    state={slipState(choice)}
                    {flag}
                    disabled={answerStatus !== null}
                    lang={grammarMode === 'falsefriends' ? falseFriends?.source : settings.lang}
                    direction={grammarMode === 'falsefriends' ? undefined : scriptDirection(settings.lang)}
                    {index}
                    verdictLabel={flag === 'check' ? labels.correct : labels.tryAgain}
                    onpick={() => chooseAnswer(choice)}
                  />
                {/each}
              </div>
            {/key}
          </section>
        {/if}
      {/if}
    {/if}
  </div>
</section>

<style>
  /* The stage sets the accent. */
  .grammar-stage {
    position: relative;
    isolation: isolate;
    --mode-accent: var(--skill-grammar);
  }
  .grammar-stage[data-mode='determine'] {
    --mode-accent: var(--skill-read);
  }
  .grammar-stage[data-mode='order'] {
    --mode-accent: var(--skill-hear);
  }
  .grammar-stage[data-mode='forms'] {
    --mode-accent: var(--skill-write);
  }
  .grammar-stage[data-mode='falsefriends'] {
    --mode-accent: var(--skill-speak);
  }

  .grammar-play {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    align-content: start;
    gap: clamp(0.6rem, 1.8svh, 1.1rem);
    width: 100%;
    max-width: 64rem;
    /* The stage keeps the top free for the home button; the short title fits beside it. */
    margin-block-start: calc(0.7rem - clamp(3.4rem, 9vh, 5.5rem));
    justify-self: center;
  }

  /* ---- header ------------------------------------------------------------------------- */
  .grammar-head {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    min-height: 3.1rem;
    padding-inline: 2.6rem;
  }
  .grammar-title {
    margin: 0;
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.45rem, 5.5vw, 2rem);
    font-weight: 400;
    line-height: 1.05;
    text-wrap: balance;
  }

  /* ---- exercise page and answer slips -------------------------------------------------- */
  .grammar-card-wrap {
    display: grid;
    justify-items: center;
    width: 100%;
  }

  .grammar-keys {
    margin: 0.35rem 0 0;
    color: color-mix(in srgb, var(--color-base-content) 60%, transparent);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-align: center;
  }
  .grammar-key-buffer {
    display: inline-block;
    margin-inline-start: 0.45em;
    padding: 0.05em 0.35em;
    border-radius: 0.3em;
    background: var(--mode-accent);
    color: #fffdf7;
  }
  @media (pointer: coarse) {
    .grammar-keys {
      display: none;
    }
  }

  /* ---- forms -------------------------------------------------------------------------- */
  .forms-card {
    display: grid;
    gap: 0.55rem;
    width: min(100%, 28rem);
  }
  .forms-prompt {
    margin: 0;
    color: var(--mode-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-align: center;
    text-transform: uppercase;
  }
  .forms-lemma {
    letter-spacing: 0;
    text-transform: none;
  }
  .forms-row {
    display: flex;
    align-items: stretch;
    gap: 0.45rem;
  }
  .forms-input {
    flex: 1;
    min-width: 0;
    min-height: 2.9rem;
    padding: 0.35rem 0.7rem;
    border: 2px solid rgba(23, 42, 69, 0.5);
    border-radius: 9px 6px 9px 7px;
    background: #fffdf7;
    color: #172a45;
    font-size: 1rem;
    font-weight: 800;
  }
  .forms-input:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 2px;
  }
  :global(html.dark) .forms-input {
    background: #213a5d;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.4);
  }
  .forms-check {
    display: grid;
    justify-items: end;
    min-width: 5.6rem;
  }

  /* ---- choices ------------------------------------------------------------------------ */
  .grammar-choices {
    display: grid;
    gap: 0.9rem;
    width: min(100%, 28rem);
  }
  .grammar-choices-grid {
    display: grid;
    align-content: start;
    gap: 0.6rem;
  }
  /* Articles and endings are the whole answer, so they are set large. */
  .grammar-choices-grid.large {
    --slip-size: 1.25rem;
  }
  .grammar-choices-grid.small {
    --slip-pad: 0.5rem;
  }

  /* A desktop has a paper at least 740px wide, so the play cards can use more than a phone's
     28rem instead of staying a narrow column in the middle. */
  @media (min-width: 1024px) {
    .grammar-choices,
    .forms-card {
      width: min(100%, 36rem);
    }
  }

  /* ---- feedback slot: room is reserved only once a verdict exists, so an unanswered card
     stays compact while the verdict still gets its space -------------------------------- */
  .grammar-feedback:not(.is-filled) {
    display: none;
  }
  .grammar-feedback {
    display: grid;
    align-content: start;
    justify-items: center;
    gap: 0.5rem;
    width: 100%;
    min-height: 0;
    transition: min-height 0.25s var(--ease-out, ease);
  }
  .grammar-feedback.is-filled {
    min-height: 5.4rem;
  }
  .grammar-feedback-order.is-filled {
    min-height: 6.4rem;
  }
  .grammar-feedback-forms.is-filled {
    min-height: 6.6rem;
  }
  .grammar-rule {
    display: grid;
    align-content: center;
    min-height: 3.3rem;
  }

  @media (max-width: 420px) {
    .grammar-head {
      gap: 0.3rem;
    }
  }

  /* The exercise card sits centered between the header and the answers on every screen size.
     The answers stay in the bottom thumb zone, and the verdict grows upward, so choosing an answer
     never shifts the row under the finger or the cursor. In order mode the tiles are only removed
     once all words are placed, so the remaining sentence line is free to recenter. */
  .grammar-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-inline: var(--layout-gutter) !important;
    padding-bottom: var(--mode-pad-bottom) !important;
    scroll-padding-bottom: var(--mode-pad-bottom);
  }
  .grammar-play {
    flex: 1 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(0.55rem, 1.6svh, 0.9rem);
    min-height: 0;
    margin-block-start: calc(0.55rem - clamp(3.4rem, 9vh, 5.5rem));
  }
  .grammar-play > :global(*) {
    flex-shrink: 0;
  }
  .grammar-card-wrap,
  .grammar-play > :global(article),
  .grammar-play > :global(.run-result),
  .grammar-play > :global(.grammar-notice) {
    margin-block: auto;
  }
  .grammar-card-wrap {
    align-content: start;
  }
  .grammar-choices {
    display: flex;
    flex-direction: column;
  }
  .forms-card {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .forms-card .grammar-feedback-forms {
    width: 100%;
  }
  .grammar-rule {
    min-height: 0;
  }

  /* A short landscape screen keeps the exercise compact enough that the whole answer area fits. */
  @media (max-height: 520px) {
    .grammar-stage {
      padding-inline: clamp(0.75rem, 3vw, 1.25rem) !important;
      padding-bottom: max(0.45rem, env(safe-area-inset-bottom, 0px)) !important;
    }
    .grammar-play {
      gap: clamp(0.35rem, 1.2svh, 0.6rem);
      margin-block-start: calc(0.45rem - clamp(3.4rem, 9vh, 5.5rem));
    }
    .grammar-head {
      min-height: 2.2rem;
    }
    .grammar-title {
      font-size: clamp(1.2rem, 4.6vh, 1.5rem);
    }
    .grammar-choices,
    .grammar-choices-grid {
      gap: 0.4rem;
    }
  }
</style>
