<script lang="ts">
  import { recordAnswer } from '#lib/profile/cosmetics.svelte.js';
  import { untrack } from 'svelte';
  import { page } from '$app/state';
  import { playSuccessSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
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
  import GrammarScenery from '#lib/grammar/GrammarScenery.svelte';
  import GrammarHud from '#lib/grammar/GrammarHud.svelte';
  import GrammarWorksheet from '#lib/grammar/GrammarWorksheet.svelte';
  import GrammarSlip from '#lib/grammar/GrammarSlip.svelte';
  import GrammarFeedback from '#lib/grammar/GrammarFeedback.svelte';
  import GrammarNotice from '#lib/grammar/GrammarNotice.svelte';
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
    orderKeyAction,
    shuffleTiles,
  } from '#lib/grammar/sentenceBuilder.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import { gradeFromAnswer } from '#lib/review/scheduler.js';
  import { insertLearningRepeat } from '#lib/vocab/learning.js';
  import IconClose from '~icons/material-symbols/close-rounded';

  type AnswerStatus = 'correct' | 'wrong' | null;

  const labels = $derived({
    title: m.grammar_title({}, { locale: settings.interfaceLocale }),
    unavailable: m.grammar_unavailable({}, { locale: settings.interfaceLocale }),
    unsupported: m.grammar_unsupported({}, { locale: settings.interfaceLocale }),
    chooseArticle: m.grammar_choose_article({}, { locale: settings.interfaceLocale }),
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
  // False friends exist for learning German and English, seen from the interface language.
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
            : legacyArticleWords.map((word) => `article:${word}`),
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
            : articleUniverse.length > 0,
  );

  let section = $state<string[]>([]);
  let queue = $state<string[]>([]);
  let position = $state(0);
  // When the current prompt appeared, so the answer can be graded by how long it took.
  let shownAt = 0;
  // A missed item comes back a few prompts later, not at the very end: spaced, but still fresh.
  function requeue(key: string) {
    queue = insertLearningRepeat(queue, position, key);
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
  // The typed form in the Formen mode and how much credit it earned.
  let typedForm = $state('');
  let formScore = $state<FormScore | null>(null);
  // The Continue button that takes focus once a verdict lands.
  let continueButton = $state<HTMLButtonElement | null>(null);

  const currentKey = $derived(queue[position] ?? '');
  const currentOrderExercise = $derived(
    currentKey.startsWith('order:')
      ? (orderPool.find((exercise) => exercise.id === currentKey.slice('order:'.length)) ?? null)
      : null,
  );
  // The task stamped on the exercise page: the generator's own task line when it has one,
  // otherwise the name of the mode (some generators, like the adjective drill, have no line).
  const worksheetTag = $derived(prompt?.question ? questionText(prompt.question) : modeTitle);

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
  function startSection() {
    reviewProgress = loadProgress();
    const prioritized = prioritizeLearningWords(eligibleKeys, reviewProgress);
    // Words the learner marked in reading (or got wrong elsewhere) take up to three slots, so the
    // shared review ledger actually changes what grammar asks next.
    const dueKeys = new Set(dueReviewEntries(settings.lang).map(({ item }) => item));
    const dueFirst = prioritized.filter((key) => dueKeys.has(key.toLocaleUpperCase()));
    const focus = dueFirst.slice(0, 3);
    const rest = prioritized.filter((key) => !focus.includes(key));
    section = [...focus, ...pickRandomSection(rest, random, 6 - focus.length)];
    queue = [...section];
    position = 0;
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
    if (right) {
      playSuccessSound(settings.sound, 'grammar');
      void settings.recordStreak('grammar_correct');
    } else {
      playErrorSound(settings.sound, 'grammar');
      recordMissedGrammarWord(currentKey);
      requeue(currentKey);
    }
  }
  function resetPrompt() {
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
  function chooseOrderWord(index: number) {
    if (answerStatus || selectedOrder.includes(index)) return;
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
      if (answerStatus === 'correct') {
        playSuccessSound(settings.sound, 'grammar');
        void settings.recordStreak('grammar_correct');
      } else {
        playErrorSound(settings.sound, 'grammar');
        requeue(currentKey);
      }
      const grade = gradeNow(answerStatus === 'correct');
      reviewProgress = updateReviewProgress(reviewProgress, currentKey, answerStatus === 'correct', Date.now(), grade);
      persistProgress();
      recordReview(settings.lang, currentKey, answerStatus === 'correct', 'grammar', Date.now(), grade);
    }
  }
  function resetOrder() {
    selectedOrder = [];
    answerStatus = null;
    orderSolution = null;
  }
  // On a desktop: a number picks a word tile or an answer, Backspace takes the last tile back,
  // and Enter moves on once the verdict is in.
  function handleGrammarKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    if (grammarMode === 'order') {
      const action = orderKeyAction(event.key, orderWords.length, selectedOrder, answerStatus !== null);
      if (!action) return;
      event.preventDefault();
      if (action.type === 'pick') chooseOrderWord(action.index);
      else selectedOrder = selectedOrder.slice(0, -1);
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
  // The words picked so far, read as the start of a sentence, with the target's closing mark so a question shows as one.
  function orderPreview() {
    if (orderSolution) return orderSolution;
    if (selectedOrder.length === 0) return '…';
    const text = selectedOrder.map((index) => orderWords[index]).join(' ');
    const mark =
      selectedOrder.length === orderWords.length ? (currentOrderExercise?.answers[0]?.slice(-1) ?? '') : ' …';
    return `${text.charAt(0).toLocaleUpperCase()}${text.slice(1)}${mark}`;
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
    if (correct) {
      playSuccessSound(settings.sound, 'grammar');
      void settings.recordStreak('grammar_correct');
    } else {
      playErrorSound(settings.sound, 'grammar');
      recordMissedGrammarWord(currentKey);
      requeue(currentKey);
    }
  }
  // Word-based grammar prompts (noun:…, adj:…, verb:…, article:…) feed the story mode's practice list.
  function recordMissedGrammarWord(key: string) {
    const [kind, word] = key.split(':');
    if (kind && word && ['noun', 'adj', 'verb', 'article'].includes(kind)) recordMissedWord(settings.lang, word);
  }
  function continueLearning() {
    const next = position >= queue.length - 1 ? 0 : position + 1;
    // With a one-item queue (or a wrap back onto the same prompt) nothing would change, so the
    // prompt is reset directly instead of leaving Continue without effect.
    if (queue[next] === currentKey && next === position) resetPrompt();
    position = next;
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
    const nextChoiceKey = `${currentKey}|${position}`;
    if (nextChoiceKey === choiceKey) return;
    choiceKey = nextChoiceKey;
    untrack(() => resetPrompt());
  });
  $effect(() => {
    // Answering disables the pressed slip, so focus would fall to <body> and Enter could not
    // continue; hand it to the Continue button instead.
    if (answerStatus && continueButton) continueButton.focus();
  });
</script>

<svelte:window onkeydown={handleGrammarKeydown} />

<section
  class="grammar-stage quiz-stage flex-1 min-h-0 grid justify-items-center overflow-x-hidden overflow-y-auto p-[clamp(1rem,4vw,2rem)]"
  data-mode={grammarMode}
  aria-label={labels.title}
>
  <GrammarScenery />

  <div class="grammar-play">
    <header class="grammar-head">
      <div class="grammar-head-text">
        <span class="grammar-kicker">{labels.title} · {settings.vocabularyLevel.toLocaleUpperCase()}</span>
        <h1 class="grammar-title">{modeTitle}</h1>
      </div>
      <Companion
        id="tom"
        mood={answerStatus === 'correct' ? 'happy' : answerStatus === 'wrong' ? 'sad' : 'curious'}
        size="sm"
      />
    </header>

    <GrammarHud
      mode={modeTitle}
      level={settings.vocabularyLevel}
      done={Math.min(position + 1, queue.length)}
      total={queue.length || 6}
    />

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
    {:else}
      {#if grammarMode === 'order'}
        <div class="grammar-card-wrap">
          {#key position}<GrammarWorksheet
              class="learn-card-in"
              mode="order"
              tag={worksheetTag}
              after={orderPreview()}
              question
              lang={settings.lang}
              direction={scriptDirection(settings.lang)}
              status={answerStatus}
            />{/key}
        </div>

        <div
          class="order-tiles"
          class:is-correct={answerStatus === 'correct'}
          class:is-wrong={answerStatus === 'wrong'}
          lang={settings.lang}
          dir={scriptDirection(settings.lang)}
          role="group"
          aria-label={labels.orderPrompt}
        >
          {#each orderWords as word, index}
            <button
              type="button"
              class="order-tile"
              class:picked={selectedOrder.includes(index)}
              onclick={() => chooseOrderWord(index)}
              disabled={selectedOrder.includes(index) || answerStatus !== null}
              aria-pressed={selectedOrder.includes(index)}
            >
              <span class="order-tile-num" aria-hidden="true">{index + 1}</span>
              {word}
            </button>
          {/each}
        </div>

        <!-- The number shortcuts stop at 9, so the hint does too even when the sentence has more tiles. -->
        <p class="grammar-keys" aria-hidden="true">
          {m.order_keys({ count: Math.min(orderWords.length, 9) }, { locale: settings.interfaceLocale })}
        </p>

        <!-- The feedback has its own slot, so the word tiles above stay where they are. -->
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
          {#key position}<GrammarWorksheet
              class="learn-card-in"
              mode={grammarMode}
              tag={worksheetTag}
              before={prompt.before}
              after={prompt.after}
              highlight={prompt.highlight ?? null}
              question={Boolean(prompt.question)}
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
            <!-- The verdict and Continue, with their room reserved once they appear. -->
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
          </form>
        {:else if prompt.choices.length >= 2}
          <section class="grammar-choices" aria-label={labels.chooseArticle}>
            <p class="grammar-choices-kicker">{labels.chooseArticle}</p>
            <!-- Room for two rows of answers on every card, so the button below keeps its place. -->
            <div
              class="grammar-choices-grid"
              style={`grid-template-columns:repeat(${grammarMode === 'determine' ? 2 : Math.min(prompt.choices.length, 3)},minmax(0,1fr));`}
            >
              {#each prompt.choices as choice, index}
                {@const flag = slipFlag(choice)}
                <GrammarSlip
                  {choice}
                  state={slipState(choice)}
                  {flag}
                  disabled={answerStatus !== null}
                  lang={grammarMode === 'falsefriends' ? falseFriends?.source : undefined}
                  {index}
                  verdictLabel={flag === 'check' ? labels.correct : labels.tryAgain}
                  onpick={() => chooseAnswer(choice)}
                />
              {/each}
            </div>
            <!-- The verdict slot stays below the choices; it only takes height once answered. -->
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
          </section>
        {/if}
      {/if}
    {/if}
  </div>
</section>

<style>
  /* The stage: the scenery paints the wall, this keeps the page above it and sets the accent. */
  .grammar-stage {
    position: relative;
    isolation: isolate;
    /* The scenery paints the wall; this is the same colour underneath, so a page taller than
       the viewport never shows the body's paper through in dark mode. */
    background-color: #f1e8d8;
    --mode-accent: var(--skill-grammar);
  }
  :global(html.dark) .grammar-stage {
    background-color: #172a45;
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
    justify-items: center;
    align-content: start;
    gap: clamp(0.7rem, 2.4vw, 1rem);
    width: 100%;
    max-width: 64rem;
    justify-self: center;
  }

  /* ---- header ------------------------------------------------------------------------- */
  .grammar-head {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 0.6rem;
  }
  .grammar-head-text {
    display: grid;
    justify-items: center;
    gap: 0.08rem;
    text-align: center;
  }
  .grammar-kicker {
    color: var(--mode-accent);
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .grammar-title {
    margin: 0.16rem 0 0.1rem;
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.7rem, 7vw, 2.65rem);
    font-weight: 400;
    line-height: 1;
  }

  /* ---- exercise page and answer slips -------------------------------------------------- */
  .grammar-card-wrap {
    display: grid;
    justify-items: center;
    width: 100%;
  }

  .order-tiles {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;
    width: min(100%, 28rem);
  }
  .order-tile {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 2.55rem;
    padding: 0.4rem 0.8rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 9px 5px 8px 6px / 6px 8px 5px 9px;
    background: #fffdf7;
    color: #172a45;
    box-shadow: 2px 2px 0 var(--play-line, #172a45);
    font-size: 0.9rem;
    font-weight: 800;
    line-height: 1.2;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      translate 0.16s var(--ease-spring),
      box-shadow 0.16s var(--ease-spring),
      background-color 0.16s ease,
      border-color 0.16s ease,
      opacity 0.16s ease;
  }
  :global(html.dark) .order-tile {
    background: #213a5d;
    color: #fffdf7;
    border-color: #0b1626;
    box-shadow: 2px 2px 0 #0b1626;
  }
  @media (hover: hover) {
    .order-tile:not(:disabled):hover {
      translate: 0 -2px;
      box-shadow: 3px 4px 0 var(--play-line, #172a45);
      background-color: color-mix(in oklch, var(--mode-accent) 8%, #fffdf7);
    }
  }
  .order-tile:not(:disabled):active {
    translate: 1px 1px;
    box-shadow: 1px 1px 0 var(--play-line, #172a45);
  }
  .order-tile:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
  }
  .order-tile-num {
    display: inline-grid;
    place-items: center;
    width: 1.05rem;
    height: 1.05rem;
    border: 1px solid currentColor;
    border-radius: 50%;
    font-size: 0.62rem;
    font-weight: 900;
    opacity: 0.55;
  }
  /* A picked word is spent: it stays in place, faded and flat, so the sentence above can grow. */
  .order-tile.picked {
    opacity: 0.35;
    translate: 0 1px;
    border-style: dashed;
    box-shadow: none;
  }
  .order-tiles.is-correct .order-tile.picked {
    opacity: 0.9;
    border-style: solid;
    border-color: var(--go);
    background: color-mix(in oklch, var(--go) 14%, #fffdf7);
    color: color-mix(in oklch, var(--go) 75%, #172a45);
    box-shadow: 2px 2px 0 color-mix(in oklch, var(--go) 45%, #172a45);
  }
  .order-tiles.is-wrong .order-tile.picked {
    opacity: 0.9;
    border-style: solid;
    border-color: var(--no);
    background: color-mix(in oklch, var(--no) 12%, #fffdf7);
    color: color-mix(in oklch, var(--no) 75%, #172a45);
    box-shadow: 2px 2px 0 color-mix(in oklch, var(--no) 40%, #172a45);
  }
  :global(html.dark) .order-tiles.is-correct .order-tile.picked {
    background: color-mix(in oklch, var(--go) 28%, #213a5d);
    color: #d8f0dd;
  }
  :global(html.dark) .order-tiles.is-wrong .order-tile.picked {
    background: color-mix(in oklch, var(--no) 28%, #213a5d);
    color: #ffc2b8;
  }

  .grammar-keys {
    margin: 0.35rem 0 0;
    color: color-mix(in oklch, var(--color-base-content) 60%, transparent);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-align: center;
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
    gap: 0.55rem;
    width: min(100%, 28rem);
  }
  .grammar-choices-kicker {
    margin: 0;
    color: var(--mode-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-align: center;
    text-transform: uppercase;
  }
  .grammar-choices-grid {
    display: grid;
    align-content: start;
    gap: 0.45rem;
    min-height: 6.7rem;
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
    .order-tile {
      font-size: 0.84rem;
      padding-inline: 0.65rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .order-tile {
      transition: none;
    }
  }
</style>
