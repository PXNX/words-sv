<script lang="ts">
  import { reportGroupScore } from '#lib/games/groupGame.svelte.js';
  import { vocabScore } from '#lib/games/groupGameRules.js';
  import { recordAnswer } from '#lib/profile/cosmetics.svelte.js';
  import { onMount, tick, untrack } from 'svelte';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordPools, wordDefinitions } from '#lib/data/vocabulary.js';
  import { m } from '#lib/paraglide/messages.js';
  import { definitionChoiceWords, insertLearningRepeat, pickReviewSection } from '#lib/vocab/learning.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import Companion from '#lib/story/Companion.svelte';
  import { naturalNarratorVoice, naturalState, naturalSupported } from '#lib/story/naturalVoices.svelte.js';
  import WordBankLoader from '#lib/audio/WordBankLoader.svelte';
  import SpeakingBars from '#lib/audio/SpeakingBars.svelte';
  import { createSpeaking } from '#lib/audio/speaking.svelte.js';
  import {
    cancelWordBank,
    hasWordAudio,
    playWordClip,
    prepareWordBank,
    wordBankState,
    wordBankStateKey,
  } from '#lib/audio/wordBank.svelte.js';
  import {
    VOCABULARY_REVIEW_STORAGE_PREFIX,
    markWordForRepeat,
    updateReviewProgress,
  } from '#lib/vocab/spacedRepetition.js';
  import { REPAIR_WORDS } from '#lib/streak/clientStreak.js';
  import { recordReview } from '#lib/review/ledger.js';
  import { DUE_SESSION_SIZE, dueLevelWords } from '#lib/review/dueWords.js';
  import { page } from '$app/state';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import GenderedWord from '#lib/learn/GenderedWord.svelte';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import SessionDots, { type DotState } from '#lib/learn/SessionDots.svelte';
  import { gradeFromAnswer, type Grade } from '#lib/review/scheduler.js';
  import type { ReviewProgress } from '#lib/vocab/spacedRepetition.js';
  import { checkTyped, isBuildable, pickPromptKind, scrambleLetters, type PromptKind } from '#lib/learn/modality.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { pictureFor } from '#lib/learn/pictures.js';
  import { wordMetadata } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import PhysicsTiles from '#lib/app/PhysicsTiles.svelte';
  import IconHint from '~icons/material-symbols/lightbulb-rounded';
  import IconBackspace from '~icons/material-symbols/backspace-rounded';

  type AnswerStatus = 'correct' | 'wrong' | null;

  const REVIEW_STORAGE_KEY = VOCABULARY_REVIEW_STORAGE_PREFIX;

  const labels = $derived({
    title: m.learning_title({}, { locale: settings.interfaceLocale }),
    listen: m.learning_listen({}, { locale: settings.interfaceLocale }),
    section: m.learning_section({}, { locale: settings.interfaceLocale }),
    unavailable: m.learning_unavailable({}, { locale: settings.interfaceLocale }),
    speechUnavailable: m.learning_speech_unavailable({}, { locale: settings.interfaceLocale }),
    chooseDefinition: m.learning_choose_definition({}, { locale: settings.interfaceLocale }),
    chooseWord: m.learning_choose_word({}, { locale: settings.interfaceLocale }),
    audioPrompt: m.learning_audio_prompt({}, { locale: settings.interfaceLocale }),
    picturePrompt: m.learning_picture_prompt({}, { locale: settings.interfaceLocale }),
    typePrompt: m.learning_type_prompt({}, { locale: settings.interfaceLocale }),
    dictationPrompt: m.learning_dictation_prompt({}, { locale: settings.interfaceLocale }),
    buildPrompt: m.learning_build_prompt({}, { locale: settings.interfaceLocale }),
    check: m.learning_check({}, { locale: settings.interfaceLocale }),
    hint: m.learning_hint({}, { locale: settings.interfaceLocale }),
    keys: (count: number) => m.quiz_keys({ count }, { locale: settings.interfaceLocale }),
    almost: m.learning_almost({}, { locale: settings.interfaceLocale }),
    answerWas: m.learning_answer_was({}, { locale: settings.interfaceLocale }),
    typePlaceholder: m.learning_type_placeholder({}, { locale: settings.interfaceLocale }),
    removeLetter: m.learning_remove_letter({}, { locale: settings.interfaceLocale }),
    continue: m.continue_button({}, { locale: settings.interfaceLocale }),
    correct: m.learning_correct({}, { locale: settings.interfaceLocale }),
    tryAgain: m.learning_try_again({}, { locale: settings.interfaceLocale }),
    rateHint: m.learning_rate_hint({}, { locale: settings.interfaceLocale }),
    again: m.learning_again({}, { locale: settings.interfaceLocale }),
    hard: m.learning_hard({}, { locale: settings.interfaceLocale }),
    known: m.learning_known({}, { locale: settings.interfaceLocale }),
    recapScore: (correct: number, total: number) =>
      m.vocab_recap_score({ correct, total }, { locale: settings.interfaceLocale }),
    recapTricky: m.vocab_recap_tricky({}, { locale: settings.interfaceLocale }),
    recapPractise: (count: number) => m.vocab_recap_practise({ count }, { locale: settings.interfaceLocale }),
    recapNew: m.vocab_recap_new({}, { locale: settings.interfaceLocale }),
    recapNone: m.vocab_recap_none({}, { locale: settings.interfaceLocale }),
    repairTitle: m.streak_repair_title({}, { locale: settings.interfaceLocale }),
    repairHint: (count: number, need: number) =>
      m.streak_repair_hint({ count, need }, { locale: settings.interfaceLocale }),
    repairProgress: (done: number, need: number) =>
      m.streak_repair_progress({ done, need }, { locale: settings.interfaceLocale }),
    repairDone: (count: number) => m.streak_repair_done({ count }, { locale: settings.interfaceLocale }),
    repairNone: m.streak_repair_none({}, { locale: settings.interfaceLocale }),
    home: m.home_button({}, { locale: settings.interfaceLocale }),
    progress: m.stats_title({}, { locale: settings.interfaceLocale }),
    bankLoading: m.word_bank_loading({}, { locale: settings.interfaceLocale }),
  });
  const words = $derived(wordPools[settings.lang][settings.vocabularyLevel]);
  const definitions = $derived(wordDefinitions[settings.lang]);
  // Natural word audio only plays when the learner chose the neural voices; every other setup keeps
  // the browser voice and sees no loading screen.
  const naturalMode = $derived(settings.clipVoices && naturalSupported());
  const bankKey = $derived(wordBankStateKey(settings.lang, settings.vocabularyLevel));
  const bankDone = $derived(wordBankState.done[bankKey] ?? 0);
  const bankTotal = $derived(wordBankState.total[bankKey] ?? words.length);
  const bankProgress = $derived(
    naturalState.status[settings.lang] === 'loading'
      ? (naturalState.progress[settings.lang] ?? 0)
      : bankTotal
        ? bankDone / bankTotal
        : 0,
  );
  const bankVoice = $derived(naturalNarratorVoice(settings.lang));
  // While the voice model downloads, its own estimate says how much longer the wait is.
  const bankEta = $derived(naturalState.remaining[settings.lang] ?? 0);

  let section = $state<string[]>([]);
  let queue = $state<string[]>([]);
  let position = $state(0);
  let speechSupported = $state(false);
  let voices = $state<SpeechSynthesisVoice[]>([]);
  let speechStatus = $state('');
  let choiceWords = $state<string[]>([]);
  let promptKind = $state<PromptKind>('meaning');
  // Recall cards: what was typed, how many letters the hint gave away, and the tiles placed so far.
  let typed = $state('');
  let typedClose = $state(false);
  let hintLetters = $state(0);
  let tiles = $state<string[]>([]);
  let placed = $state<number[]>([]);
  let buildWrong = $state(false);
  // What each word's first card asked, so its second card uses another channel.
  let firstKinds: Record<string, PromptKind> = {};
  let answerStatus = $state<AnswerStatus>(null);
  let selectedChoice = $state<string | null>(null);
  // The verdict's main button, so a submitted typed answer can hand focus over from its readonly field.
  let answerControl = $state<HTMLButtonElement | null>(null);
  let sourceKey = $state('');
  let choiceKey = $state('');
  let reviewProgress = $state<Record<string, ReviewProgress>>({});
  // When the current card appeared, so the answer can be graded by how long it took.
  let shownAt = 0;
  // The word's schedule before this answer, so a rating button re-grades it instead of stacking.
  let beforeAnswer: ReviewProgress | undefined;
  // A session now has an ending: after the second pass it stops and shows what to repeat,
  // instead of circling the same queue forever.
  let sessionDone = $state(false);
  let groupRun = 0;
  function endGroupRun() {
    if (groupRun > 0) void reportGroupScore('vocab', vocabScore(groupRun));
    groupRun = 0;
  }
  $effect(() => {
    if (sessionDone) endGroupRun();
  });
  const run = new PlayRun();
  let sessionId = $state(0);
  let attempted = $state<string[]>([]);
  let tricky = $state<string[]>([]);
  let firstTry = $state<string[]>([]);
  // The first round waits for its own six words; the rest of the level keeps rendering behind the
  // scenes, so the loading screen is never in the way for long.
  let audioReady = $state(true);
  let audioRun = 0;
  let naturalPlayback: { stop: () => void } | null = null;
  // Drives the listen buttons' bars: they dance while a word is heard, not while it is rendered.
  const wordSpeaking = createSpeaking();
  const canHear = $derived(speechSupported || naturalMode);
  const dots = $derived<DotState[]>(
    queue.map((word, index) =>
      index === position && !sessionDone
        ? 'current'
        : index < position || sessionDone
          ? firstTry.includes(word)
            ? 'right'
            : 'missed'
          : 'pending',
    ),
  );

  // `/vocab?due=1` is the Repeat hub's mixed session: only words that the shared ledger says are
  // due, drawn from reading marks, grammar answers, pronunciation and earlier vocabulary rounds.
  // `/vocab?repair=1` is the short session that restores a streak broken by exactly one missed day.
  const repairMode = $derived(page.url.searchParams.get('repair') === '1');
  let repairCount = $state(0);
  let repairDone = $state(false);
  let repairAvailable = $state(false);
  // The length of the streak that can be brought back (not the best one ever).
  let repairLength = $state(0);
  const dueMode = $derived(page.url.searchParams.get('due') === '1');
  const currentWord = $derived(queue[position] ?? '');
  const currentDefinition = $derived(definitions[currentWord] ?? '');
  // The word and its definition are shown in the learning language, so they follow its direction.
  const direction = $derived(scriptDirection(settings.lang));
  const currentDisplayWord = $derived(displayWord(currentWord));
  const definitionWords = $derived(
    words.map((word) => word.trim().toUpperCase()).filter((word) => Boolean(definitions[word])),
  );
  const isDefinitionPrompt = $derived(promptKind === 'meaning');
  // The word as it is written, without its article: what a recall card asks for.
  const currentSpelling = $derived(wordMetadata[settings.lang]?.[currentWord]?.spelling ?? currentWord);
  const currentPicture = $derived(currentWord ? pictureFor(settings.lang, currentWord) : null);
  const heardFirst = $derived(promptKind === 'listen' || promptKind === 'dictation');
  const builtWord = $derived(placed.map((index) => tiles[index]).join(''));
  const promptLabel = $derived(
    promptKind === 'meaning'
      ? labels.chooseDefinition
      : promptKind === 'picture'
        ? labels.picturePrompt
        : promptKind === 'listen'
          ? labels.chooseWord
          : promptKind === 'type'
            ? labels.typePrompt
            : promptKind === 'dictation'
              ? labels.dictationPrompt
              : labels.buildPrompt,
  );

  function random() {
    return Math.random();
  }
  function speechLocale() {
    return (
      (
        {
          de: 'de-DE',
          en: 'en-US',
          fr: 'fr-FR',
          it: 'it-IT',
          es: 'es-ES',
          pt: 'pt-PT',
          uk: 'uk-UA',
          ru: 'ru-RU',
          el: 'el-GR',
          ar: 'ar-SA',
          fa: 'fa-IR',
          ja: 'ja-JP',
          zh: 'zh-CN',
        } as Record<string, string>
      )[settings.lang] ?? settings.lang
    );
  }
  // Pools are uppercased for matching; the shared helper restores the dictionary spelling and the
  // article, so German nouns read "Abfahrt" rather than "ABFAHRT".
  function displayWord(word: string) {
    return spokenWord(settings.lang, word);
  }
  function cancelSpeech() {
    wordSpeaking.stop();
    naturalPlayback?.stop();
    naturalPlayback = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }
  function sleep(ms: number) {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
  }
  // Renders the level's word bank and leaves the loading screen as soon as this round can be heard.
  async function prepareAudio(priority: string[]) {
    const run = ++audioRun;
    if (!naturalMode) {
      audioReady = true;
      return;
    }
    const lang = settings.lang;
    const level = settings.vocabularyLevel;
    audioReady = !priority.length;
    void prepareWordBank(lang, level, priority).catch(() => undefined);
    while (run === audioRun) {
      if (priority.every((word) => hasWordAudio(lang, word))) break;
      if (wordBankState.status[wordBankStateKey(lang, level)] !== 'loading') break;
      await sleep(110);
    }
    if (run === audioRun) audioReady = true;
  }
  // The loader's escape hatch: the round falls back to the browser voice for anything not ready yet.
  function skipAudioPrep() {
    audioRun += 1;
    cancelWordBank();
    audioReady = true;
  }
  async function speak() {
    if (!currentWord) {
      speechStatus = labels.speechUnavailable;
      return;
    }
    speechStatus = '';
    cancelSpeech();
    if (naturalMode) {
      try {
        const playback = await playWordClip(settings.lang, currentWord);
        if (playback) {
          naturalPlayback = playback;
          wordSpeaking.play(playback.done);
          return;
        }
      } catch {
        /* fall back to the browser voice */
      }
    }
    if (!speechSupported) {
      speechStatus = labels.speechUnavailable;
      return;
    }
    const utterance = new SpeechSynthesisUtterance(currentWord);
    utterance.lang = speechLocale();
    utterance.rate = 0.84;
    utterance.voice =
      voices.find((voice) => voice.lang.toLowerCase().startsWith(settings.lang)) ??
      voices.find((voice) => voice.default) ??
      null;
    const ended = new Promise<void>((resolve) => {
      utterance.onend = () => resolve();
      utterance.onerror = () => {
        speechStatus = labels.speechUnavailable;
        resolve();
      };
    });
    wordSpeaking.play(ended);
    window.speechSynthesis.speak(utterance);
  }
  function persistProgress() {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      `${REVIEW_STORAGE_KEY}:${settings.lang}:${settings.vocabularyLevel}`,
      JSON.stringify(reviewProgress),
    );
  }
  function loadProgress() {
    if (typeof localStorage === 'undefined') return {};
    try {
      const parsed: unknown = JSON.parse(
        localStorage.getItem(`${REVIEW_STORAGE_KEY}:${settings.lang}:${settings.vocabularyLevel}`) ?? '{}',
      );
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, { repetitions: number; dueAt: number }>)
        : {};
    } catch {
      return {};
    }
  }
  function resetSessionState() {
    sessionDone = false;
    attempted = [];
    tricky = [];
    firstTry = [];
    repairCount = 0;
    repairDone = false;
    firstKinds = {};
    run.restart();
    sessionId += 1;
  }
  function startSection() {
    cancelSpeech();
    reviewProgress = loadProgress();
    const due = dueMode
      ? dueLevelWords(settings.lang, settings.vocabularyLevel)
          .filter((item) => definitionWords.includes(item))
          .slice(0, DUE_SESSION_SIZE)
      : [];
    const remaining = definitionWords.filter((word) => !due.includes(word));
    section = due.length
      ? [...due, ...pickReviewSection(remaining, reviewProgress, random, 6 - due.length)]
      : pickReviewSection(definitionWords, reviewProgress, random, 6);
    queue = [...section, ...section].sort(() => random() - 0.5);
    position = 0;
    resetSessionState();
    void prepareAudio(section);
  }
  // The recap's primary action: the same words that were still wrong at the end come back,
  // twice, so a second ending is earned rather than skipped.
  function startTricky() {
    cancelSpeech();
    reviewProgress = loadProgress();
    section = [...tricky];
    queue = [...section, ...section].sort(() => random() - 0.5);
    position = 0;
    resetSessionState();
    void prepareAudio(section);
  }
  function resetPrompt() {
    answerStatus = null;
    selectedChoice = null;
    typed = '';
    typedClose = false;
    hintLetters = 0;
    placed = [];
    buildWrong = false;
    shownAt = performance.now();
    if (!currentWord || !currentDefinition) {
      choiceWords = [];
      return;
    }
    const word = currentWord;
    const pass = firstKinds[word] ? 2 : 1;
    promptKind = pickPromptKind({
      style: settings.learningStyle,
      pass,
      index: position,
      repetitions: reviewProgress[word]?.repetitions ?? 0,
      hasPicture: Boolean(currentPicture),
      canHear,
      buildable: isBuildable(currentSpelling),
      firstKind: firstKinds[word],
    });
    if (pass === 1) firstKinds[word] = promptKind;
    tiles = promptKind === 'build' ? scrambleLetters(currentSpelling, random) : [];
    choiceWords = definitionChoiceWords(word, [...section, ...definitionWords], definitions, random);
    // A card that starts with the ear plays by itself; the button is there to hear it again.
    if (promptKind === 'listen' || promptKind === 'dictation') void speak();
  }
  function chooseAnswer(event: MouseEvent) {
    const chosenWord = (event.currentTarget as HTMLButtonElement).value;
    if (!chosenWord) return;
    chooseWord(chosenWord);
  }
  function chooseWord(chosenWord: string) {
    if (answerStatus || !currentWord || sessionDone) return;
    selectedChoice = chosenWord;
    resolveAnswer(chosenWord === currentWord);
  }
  // On a desktop the quiz is playable without the pointer: 1-4 answer, Enter rates or continues.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // A settings or flag sheet is open over the quiz: its keys win, the quiz must not answer behind it.
    if (document.querySelector('[role="dialog"]')) return;
    // A submitted typed answer leaves its input focused but readonly; Enter still has to continue.
    const field = event.target as HTMLInputElement | null;
    const lockedAnswer = field?.tagName === 'INPUT' && field.readOnly === true;
    if (isTypingTarget(event.target) && !lockedAnswer) return;
    const action = quizKeyAction(event.key, { choices: choiceWords.length, answer: answerStatus });
    if (!action) return;
    event.preventDefault();
    if (action.type === 'choose') {
      const word = choiceWords[action.index];
      if (word) chooseWord(word);
    } else if (action.type === 'continue') {
      continueLearning();
    } else if (action.type === 'rate') {
      rateAnswer(action.grade);
    }
  }
  // Typed answers: capitals and the article do not matter, one slip in a longer word still counts.
  async function checkTypedAnswer(event?: Event) {
    event?.preventDefault();
    if (answerStatus || !currentWord || sessionDone || !typed.trim()) return;
    const result = checkTyped(currentSpelling, typed, settings.lang);
    typedClose = result === 'close';
    resolveAnswer(result !== 'wrong', result === 'close' || hintLetters > 0);
    // The field is readonly now; hand focus to the verdict's button so Enter and Tab keep working.
    await tick();
    answerControl?.focus();
  }
  function showHint() {
    if (answerStatus) return;
    hintLetters = Math.min(hintLetters + 1, Math.max(1, [...currentSpelling].length - 1));
    typed = [...currentSpelling].slice(0, hintLetters).join('');
  }
  function placeTile(index: number) {
    if (answerStatus || placed.includes(index)) return;
    buildWrong = false;
    placed = [...placed, index];
    if (placed.length < tiles.length) return;
    if (builtWord === currentSpelling) {
      resolveAnswer(true, hintLetters > 0);
      return;
    }
    // A full but wrong row shakes and clears once; the second wrong row counts as a miss.
    if (!buildWrong && hintLetters === 0) {
      buildWrong = true;
      hintLetters = 1;
      playErrorSound(settings.sound, 'vocab');
      setTimeout(() => {
        if (buildWrong) {
          placed = [];
          buildWrong = false;
        }
      }, 520);
      return;
    }
    resolveAnswer(false);
  }
  function removeTile() {
    if (answerStatus || buildWrong) return;
    placed = placed.slice(0, -1);
  }
  /** Books an answer; `shaky` marks a right answer that needed help, so it comes back sooner. */
  function resolveAnswer(correct: boolean, shaky = false) {
    const word = currentWord;
    const firstAttempt = !attempted.includes(word);
    answerStatus = correct ? 'correct' : 'wrong';
    if (firstAttempt) attempted = [...attempted, word];
    // Only first attempts count towards the reward's run; a repeated card is practice.
    if (firstAttempt && !repairMode) recordAnswer('vocab', correct);
    // A group game scores the run of first-try answers; it is reported when it breaks or the session ends.
    if (firstAttempt && !repairMode) {
      if (correct) groupRun += 1;
      else endGroupRun();
    }
    if (correct) {
      if (firstAttempt) {
        firstTry = [...firstTry, word];
        if (repairMode && repairAvailable && repairCount < REPAIR_WORDS) {
          repairCount += 1;
          if (repairCount >= REPAIR_WORDS) finishRepair();
        }
      }
      tricky = tricky.filter((item) => item !== word);
    } else if (!tricky.includes(word)) {
      tricky = [...tricky, word];
    }
    // Quick and sure spaces the word further out, a long hesitation keeps it close (review/scheduler.ts).
    const timed = gradeFromAnswer(correct, shownAt ? performance.now() - shownAt : null, firstAttempt);
    const grade: Grade = correct && shaky ? 'hard' : timed;
    beforeAnswer = reviewProgress[word];
    reviewProgress = updateReviewProgress(reviewProgress, word, correct, Date.now(), grade);
    persistProgress();
    recordReview(settings.lang, word, correct, 'vocab', Date.now(), grade, {
      presentation: { image: Boolean(currentPicture), animation: false },
    });
    const combo = run.answer(correct ? (shaky ? 0.6 : 1) : 0);
    if (correct) {
      playComboSound(settings.sound, combo);
      // The repair reward qualifies the day itself; a normal event would race its sync.
      if (!(repairMode && repairAvailable)) void settings.recordStreak('vocab_correct');
    } else {
      playErrorSound(settings.sound, 'vocab');
      recordMissedWord(settings.lang, word);
      queue = insertLearningRepeat(queue, position, word);
    }
    // Hearing the word once more with its answer ties sound to spelling; skipped where it was just heard.
    if (settings.sound && canHear && !(heardFirst && correct))
      setTimeout(
        () => {
          if (queue[position] === word && answerStatus) void speak();
        },
        correct ? 420 : 650,
      );
  }
  function finishRepair() {
    repairDone = true;
    sessionDone = true;
    void settings.repairStreak().then(() => {
      repairAvailable = false;
    });
  }
  // A correct answer can still feel shaky. The three buttons steer the next review without
  // punishing a learner who simply wants to move on.
  function regrade(word: string, grade: Grade) {
    const before = { ...reviewProgress };
    if (beforeAnswer) before[word] = beforeAnswer;
    else delete before[word];
    reviewProgress = updateReviewProgress(before, word, grade !== 'again', Date.now(), grade);
    persistProgress();
  }
  function rateAnswer(kind: 'again' | 'hard' | 'good') {
    const word = currentWord;
    if (!word || answerStatus !== 'correct') return;
    if (kind === 'again') {
      regrade(word, 'again');
      recordReview(settings.lang, word, false, 'vocab');
      recordMissedWord(settings.lang, word);
      firstTry = firstTry.filter((item) => item !== word);
      if (!tricky.includes(word)) tricky = [...tricky, word];
      queue = insertLearningRepeat(queue, position, word);
      playErrorSound(settings.sound, 'vocab');
    } else if (kind === 'hard') {
      // A lapse moves the word ahead of unseen material in the next session and in the Repeat hub.
      markWordForRepeat(settings.lang, word, Date.now(), 'vocab');
      reviewProgress = loadProgress();
      regrade(word, 'hard');
      if (!tricky.includes(word)) tricky = [...tricky, word];
    }
    continueLearning();
  }
  function finishSession() {
    cancelSpeech();
    // Only a fresh round of six words can be compared with others; the short ones after it have no record.
    const fresh = !dueMode && !repairMode && section.length === 6;
    run.finish(fresh ? `vocab:${settings.lang}:${settings.vocabularyLevel}` : undefined);
    sessionDone = true;
  }
  function continueLearning() {
    cancelSpeech();
    if (position >= queue.length - 1) {
      finishSession();
      return;
    }
    position += 1;
  }
  function optionStateClasses(word: string) {
    // The verdict settles with the same spring (and shake) the learning cards use elsewhere.
    if (answerStatus === 'wrong' && word === currentWord) return 'bg-success text-[#fffdf7] !opacity-100 learn-reveal';
    if (answerStatus !== null && word === currentWord) return 'bg-success text-[#fffdf7] !opacity-100 learn-correct';
    if (answerStatus === 'wrong' && word === selectedChoice)
      return 'border-[#c0392b] bg-[#fdecea] text-[#b03224] shadow-none !opacity-100 learn-wrong dark:border-[#f08a7e] dark:bg-[#5a2420] dark:text-[#ffc2b8]';
    return '';
  }

  onMount(() => {
    const candidate = repairMode ? settings.repairCandidate() : null;
    repairAvailable = Boolean(candidate);
    repairLength = candidate?.streakCount ?? 0;
    speechSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    if (!speechSupported) {
      if (!naturalMode) speechStatus = labels.speechUnavailable;
      // The word bank keeps rendering in the background after leaving (see wordBank.svelte.ts).
      return () => {
        cancelSpeech();
      };
    }
    const refreshVoices = () => {
      voices = window.speechSynthesis.getVoices();
      speechStatus = '';
    };
    refreshVoices();
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
      cancelSpeech();
    };
  });

  $effect(() => {
    const nextSourceKey = `${settings.lang}|${settings.vocabularyLevel}|${settings.voiceQuality}|${settings.naturalModel}|${words.join('|')}|${dueMode}`;
    if (nextSourceKey === sourceKey) return;
    sourceKey = nextSourceKey;
    untrack(() => startSection());
  });
  $effect(() => {
    const nextChoiceKey = `${currentWord}|${section.join('|')}|${position}|${sessionId}|${settings.learningStyle}`;
    if (nextChoiceKey === choiceKey) return;
    choiceKey = nextChoiceKey;
    untrack(() => resetPrompt());
  });
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';
  import LearningStylePicker from '#lib/learn/LearningStylePicker.svelte';
  import FlagButton from '#lib/content/FlagButton.svelte';
</script>

<GameToolbar>
  {#snippet gameSettings()}<LearningStylePicker /><AiModeSettings voice />{/snippet}
</GameToolbar>

<svelte:window onkeydown={handleKeydown} />

<section class="vocab-page" aria-label={labels.title}>
  <header class="vocab-head">
    <div class="vocab-heading">
      <span class="vocab-kicker">{labels.section} · {settings.vocabularyLevel.toUpperCase()}</span>
      <h1 class="vocab-title">{labels.title}</h1>
      {#if audioReady}<div class="vocab-dots">
          <SessionDots
            {dots}
            label={`${sessionDone ? queue.length : Math.min(position + 1, queue.length)} / ${queue.length || 6}`}
          />
        </div>{/if}
    </div>
    <Companion
      id="mia"
      mood={answerStatus === 'correct' ? 'happy' : answerStatus === 'wrong' ? 'sad' : sessionDone ? 'happy' : 'curious'}
      size="sm"
    />
  </header>
  {#if audioReady && !sessionDone && currentWord}<RunHud {run} />{/if}
  {#if audioReady && repairMode && !sessionDone}
    <div class="vocab-repair panel-play" aria-live="polite">
      <p class="vocab-repair-title">{labels.repairTitle}</p>
      {#if repairAvailable}
        <p class="vocab-repair-hint">{labels.repairHint(repairLength, REPAIR_WORDS)}</p>
        <p class="vocab-repair-progress">{labels.repairProgress(repairCount, REPAIR_WORDS)}</p>
      {:else}
        <p class="vocab-repair-hint">{labels.repairNone}</p>
      {/if}
    </div>
  {/if}
  {#if !audioReady}
    <div class="vocab-stage">
      <WordBankLoader
        level={settings.vocabularyLevel}
        label={labels.bankLoading}
        progress={bankProgress}
        done={bankDone}
        total={bankTotal}
        voice={bankVoice}
        eta={bankEta}
        oncontinue={skipAudioPrep}
      />
    </div>
  {:else if repairMode && repairDone}
    <div class="vocab-stage repair-done panel-play">
      <p class="vocab-repair-title">{labels.repairTitle}</p>
      <p class="repair-done-title">{labels.repairDone(settings.streak.streakCount)}</p>
      <div class="repair-done-actions">
        <a class="btn-play btn-play-ink" href="/progress">{labels.progress}</a>
        <a class="btn-play btn-play-soft" href="/">{labels.home}</a>
      </div>
    </div>
  {:else if sessionDone}
    <div class="vocab-stage">
      <RunResult {run}>
        {#if firstTry.length}<PhysicsTiles mode="rain" letters={[...(firstTry[0] ?? '')].slice(0, 9)} size={30} />{/if}
        <p class="recap-score">{labels.recapScore(firstTry.length, attempted.length)}</p>
        {#if tricky.length}
          <p class="recap-label">{labels.recapTricky}</p>
          <ul class="recap-tricky">
            {#each tricky as word (word)}<li lang={settings.lang} dir={direction}>{displayWord(word)}</li>{/each}
          </ul>
        {:else}
          <p class="recap-none">{labels.recapNone}</p>
        {/if}
        {#snippet actions()}
          {#if tricky.length}<button type="button" class="btn-play btn-play-go" onclick={startTricky}
              >{labels.recapPractise(tricky.length)}</button
            >{/if}
          <button
            type="button"
            class="btn-play {tricky.length ? 'btn-play-soft' : 'btn-play-go'}"
            onclick={startSection}>{labels.recapNew}</button
          >
        {/snippet}
      </RunResult>
    </div>
  {:else if !currentWord}
    <div class="vocab-stage vocab-notice">{labels.unavailable}</div>
  {:else}
    {#key `${position}|${sessionId}`}
      <article
        class="quiz-card learn-card-in panel-play kind-{promptKind}"
        class:learn-correct={answerStatus === 'correct'}
        class:learn-wrong={answerStatus === 'wrong'}
      >
        {#if answerStatus !== null || promptKind === 'meaning'}
          <!-- The word itself: on a meaning card from the start, on every other card as the answer. -->
          <div class="quiz-word-row">
            {#if currentPicture}<span class="quiz-picture small" aria-hidden="true">{currentPicture}</span>{/if}
            <p class="quiz-word" class:learn-fade-in={promptKind !== 'meaning'}>
              <GenderedWord word={currentWord} language={settings.lang} withTransliteration />
            </p>
            <button
              class="btn-play btn-play-soft btn-play-round"
              onclick={speak}
              disabled={!canHear}
              aria-label={labels.listen}
              title={labels.listen}
              >{#if wordSpeaking.playing}<SpeakingBars class="listen-bars" playing />{:else}<IconVolume
                  aria-hidden="true"
                />{/if}</button
            >
          </div>
          <!-- The definition's lines are kept from the start on a meaning card, so the word above never moves. -->
          <p
            class="quiz-definition {isDefinitionPrompt ? 'invisible' : 'learn-fade-in'}"
            aria-hidden={isDefinitionPrompt}
            lang={settings.lang}
            dir={direction}
          >
            {currentDefinition}
          </p>
        {:else if promptKind === 'picture'}
          <span class="quiz-picture pop-in" role="img" aria-label={labels.picturePrompt}>{currentPicture}</span>
        {:else if heardFirst}
          <button class="quiz-listen" onclick={speak} disabled={!canHear} aria-label={labels.listen}
            ><IconVolume aria-hidden="true" /><SpeakingBars
              class="listen-bars"
              playing={wordSpeaking.playing}
            /></button
          >
          <p class="quiz-cue">{labels.audioPrompt}</p>
        {:else}
          <!-- Type or build: the meaning (and the picture, when there is one) is the cue. -->
          {#if currentPicture}<span class="quiz-picture small pop-in" aria-hidden="true">{currentPicture}</span>{/if}
          <p class="quiz-definition cue" lang={settings.lang} dir={direction}>{currentDefinition}</p>
        {/if}
        <p class="quiz-status" aria-live="polite">{speechStatus}</p>
        <span class="quiz-flag"
          ><FlagButton
            item={`${settings.lang}:${currentWord}`}
            kind="word"
            text={`${currentDisplayWord}: ${currentDefinition}`}
          /></span
        >
      </article>
    {/key}
    <section class="quiz-answer" aria-label={promptLabel}>
      <p class="quiz-prompt">{answerStatus === 'correct' && typedClose ? labels.almost : promptLabel}</p>
      {#if promptKind === 'type' || promptKind === 'dictation'}
        <form class="quiz-type" onsubmit={checkTypedAnswer}>
          <!-- svelte-ignore a11y_autofocus -->
          <input
            class="field-play"
            class:right={answerStatus === 'correct'}
            class:wrong={answerStatus === 'wrong'}
            type="text"
            bind:value={typed}
            readonly={answerStatus !== null}
            placeholder={labels.typePlaceholder}
            aria-label={promptLabel}
            lang={settings.lang}
            dir={direction}
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="done"
            autofocus
          />
          <button
            type="button"
            class="btn-play btn-play-soft btn-play-round {answerStatus === null ? '' : 'invisible'}"
            onclick={showHint}
            disabled={answerStatus !== null}
            aria-label={labels.hint}
            title={labels.hint}><IconHint aria-hidden="true" /></button
          >
          <!-- The check button gives way to the verdict in the same spot. -->
          <span class="quiz-check">
            {#if answerStatus === null}<button type="submit" class="btn-play btn-play-ink" disabled={!typed.trim()}
                >{labels.check}</button
              >
            {:else if answerStatus === 'correct'}<span
                class="answer-mark answer-mark-right"
                role="img"
                aria-label={labels.correct}><IconCheck aria-hidden="true" /></span
              >
            {:else}<span class="answer-mark answer-mark-wrong" role="img" aria-label={labels.tryAgain}
                ><IconClose aria-hidden="true" /></span
              >{/if}
          </span>
        </form>
        <p class="quiz-solution" class:invisible={answerStatus !== 'wrong'} aria-hidden={answerStatus !== 'wrong'}>
          {labels.answerWas} <strong lang={settings.lang} dir={direction}>{currentSpelling}</strong>
        </p>
      {:else if promptKind === 'build'}
        <div
          class="quiz-slots"
          class:learn-wrong={buildWrong}
          class:right={answerStatus === 'correct'}
          class:wrong={answerStatus === 'wrong'}
          aria-live="polite"
          aria-label={builtWord}
        >
          {#each tiles as _, slot (slot)}
            <span class:filled={slot < placed.length}>{slot < placed.length ? tiles[placed[slot]!] : ''}</span>
          {/each}
        </div>
        <p class="quiz-solution" class:invisible={answerStatus !== 'wrong'} aria-hidden={answerStatus !== 'wrong'}>
          {labels.answerWas} <strong lang={settings.lang} dir={direction}>{currentSpelling}</strong>
        </p>
        <!-- The tiles stay where they are after the answer; the last one turns into the verdict. -->
        <div class="quiz-tiles">
          <!-- Placed tiles stay focusable (disabled would drop keyboard focus to the page top);
               placeTile ignores a second press on one. -->
          {#each tiles as letter, index (index)}
            <button
              type="button"
              class="quiz-tile"
              class:used={placed.includes(index) || answerStatus !== null}
              aria-disabled={placed.includes(index) || answerStatus !== null}
              onclick={() => placeTile(index)}>{letter}</button
            >
          {/each}
          {#if answerStatus === null}<button
              type="button"
              class="quiz-tile back"
              onclick={removeTile}
              disabled={!placed.length}
              aria-label={labels.removeLetter}><IconBackspace aria-hidden="true" /></button
            >
          {:else if answerStatus === 'correct'}<span
              class="answer-mark answer-mark-right"
              role="img"
              aria-label={labels.correct}><IconCheck aria-hidden="true" /></span
            >
          {:else}<span class="answer-mark answer-mark-wrong" role="img" aria-label={labels.tryAgain}
              ><IconClose aria-hidden="true" /></span
            >{/if}
        </div>
      {:else if choiceWords.length >= 3}
        <div class="grid gap-[.55rem]">
          {#each choiceWords as word}
            <button
              type="button"
              value={word}
              onclick={chooseAnswer}
              disabled={answerStatus !== null}
              class="btn-play btn-play-choice justify-between gap-[.65rem] text-left touch-manipulation disabled:opacity-100 {isDefinitionPrompt
                ? 'two-lines'
                : ''} {optionStateClasses(word)}"
              ><span class="flex-1" lang={settings.lang} dir={direction}
                >{#if isDefinitionPrompt}{definitions[word]}{:else}<GenderedWord
                    {word}
                    language={settings.lang}
                    withTransliteration
                  />{/if}</span
              ><span class="choice-mark"
                >{#if answerStatus !== null && word === currentWord}<IconCheck
                    class="text-[#fffdf7]"
                    aria-label={labels.correct}
                  />{:else if answerStatus === 'wrong' && word === selectedChoice}<IconClose
                    class="text-[#c0392b] dark:text-[#ffc2b8]"
                    aria-label={labels.tryAgain}
                  />{/if}</span
              ></button
            >
          {/each}
        </div>
        <p class="quiz-keys" aria-hidden="true">{labels.keys(choiceWords.length)}</p>
      {:else}
        <p class="quiz-definition" lang={settings.lang} dir={direction}>{currentDefinition || labels.unavailable}</p>
      {/if}
      <!-- One fixed slot for the answer buttons, so nothing jumps when they appear. -->
      <div class="answer-slot">
        {#if answerStatus === 'correct'}
          <div class="grid gap-[.4rem]">
            <p class="m-0 text-center text-base-content/60 text-[.8125rem] font-extrabold">{labels.rateHint}</p>
            <div class="flex flex-wrap justify-center gap-[.5rem]">
              <button class="btn-play btn-play-soft" onclick={() => rateAnswer('again')}>{labels.again}</button>
              <button class="btn-play btn-play-soft" onclick={() => rateAnswer('hard')}>{labels.hard}</button>
              <button class="btn-play btn-play-ink" bind:this={answerControl} onclick={() => rateAnswer('good')}
                >{labels.known}</button
              >
            </div>
          </div>
        {:else if answerStatus === 'wrong'}
          <div class="flex justify-center">
            <button class="btn-play btn-play-ink" bind:this={answerControl} onclick={continueLearning}
              >{labels.continue}</button
            >
          </div>
        {/if}
      </div>
    </section>
  {/if}
</section>

<style>
  .vocab-page {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--mode-gap);
    padding: var(--mode-pad-top) var(--layout-gutter) var(--mode-pad-bottom);
    overflow-x: hidden;
    overflow-y: auto;
    background-color: #ede4d5;
    background-image:
      radial-gradient(circle at 50% 15%, rgba(230, 165, 39, 0.18), transparent 34%),
      linear-gradient(rgba(23, 42, 69, 0.018) 1px, transparent 1px),
      linear-gradient(90deg, rgba(23, 42, 69, 0.018) 1px, transparent 1px);
    background-size:
      auto,
      24px 24px,
      24px 24px;
  }
  :global(html.dark) .vocab-page {
    background-color: #213a5d;
  }
  .vocab-head {
    display: flex;
    flex: none;
    align-items: flex-end;
    justify-content: center;
    gap: 0.6rem;
    text-align: center;
  }
  .vocab-heading {
    display: grid;
    justify-items: center;
    gap: 0.16rem;
  }
  .vocab-kicker {
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .vocab-title {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.7rem, 7vw, 2.4rem);
    font-weight: 400;
    line-height: 1;
  }
  .vocab-dots {
    margin-block-start: 0.35rem;
    color: color-mix(in srgb, var(--text) 70%, transparent);
  }
  .vocab-repair {
    flex: none;
    display: grid;
    gap: 0.3rem;
    width: min(100%, 28rem);
    padding: 0.65rem 0.9rem;
    text-align: center;
  }
  .vocab-repair-title {
    margin: 0;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .vocab-repair-hint {
    margin: 0;
    color: color-mix(in srgb, var(--text) 70%, transparent);
    font-size: 0.875rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .vocab-repair-progress {
    margin: 0;
    color: var(--text);
    font-size: 0.9rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
  .vocab-stage {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.7rem;
    width: min(100%, 30rem);
    margin-block: auto;
  }
  .repair-done {
    width: min(100%, 28rem);
    padding: clamp(1.2rem, 6vw, 2rem);
    text-align: center;
  }
  .repair-done-title {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.3rem, 6vw, 1.9rem);
    line-height: 1.15;
  }
  .repair-done-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }
  .vocab-notice {
    max-width: 24rem;
    padding: 1.2rem;
    border: 1px solid color-mix(in srgb, var(--color-accent) 42%, transparent);
    background: rgba(255, 253, 247, 0.8);
    color: var(--color-accent);
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.45;
    text-align: center;
  }
  :global(html.dark) .vocab-notice {
    background: rgba(33, 58, 93, 0.85);
  }
  .recap-score,
  .recap-label,
  .recap-none {
    margin: 0;
    font-weight: 800;
    text-align: center;
  }
  .recap-score,
  .recap-label {
    color: color-mix(in srgb, var(--text) 70%, transparent);
    font-size: 0.9rem;
  }
  .recap-none {
    color: var(--color-success);
  }
  :global(html.dark) .recap-none {
    color: #8ed8a2;
  }
  .recap-tricky {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .recap-tricky li {
    padding: 0.25rem 0.55rem;
    border: 1px solid color-mix(in srgb, var(--color-accent) 35%, transparent);
    border-radius: 999px;
    background: #f7e2b0;
    color: #172a45;
    font-size: 0.875rem;
    font-weight: 800;
  }
  .answer-slot {
    min-height: 5.4rem;
    display: grid;
    align-content: start;
  }
  .quiz-keys {
    margin: 0;
    text-align: center;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .quiz-keys {
      display: none;
    }
  }
  .quiz-tiles :global(.answer-mark) {
    width: 2.9rem;
    height: 2.9rem;
  }
  /* One height for every kind of card, before and after the answer. On phones the card sits
     centered between the header and the answers, which stay pinned to the bottom edge. */
  .quiz-card {
    flex: none;
    margin-block: auto;
    width: min(100%, 28rem);
    height: clamp(13.2rem, 29svh, 17rem);
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.55rem;
    padding: 0.9rem clamp(1rem, 5vw, 1.6rem);
    overflow: hidden;
    text-align: center;
  }
  .quiz-word-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    max-width: 100%;
  }
  /* Pinned to the card's foot, so a message about the voice never pushes the word. */
  .quiz-card {
    position: relative;
  }
  .quiz-flag {
    position: absolute;
    top: 0.2rem;
    inset-inline-end: 0.2rem;
  }
  .quiz-status {
    position: absolute;
    inset: auto 0.6rem 0.35rem;
    margin: 0;
    color: var(--color-accent);
    font-size: 0.6875rem;
    font-weight: 800;
    line-height: 1.1;
  }
  .quiz-check {
    flex: none;
    display: grid;
    justify-items: end;
    min-width: 5.6rem;
  }
  .quiz-card.kind-listen,
  .quiz-card.kind-dictation {
    background-image: linear-gradient(145deg, transparent, color-mix(in oklch, var(--skill-hear) 16%, transparent));
  }
  .quiz-card.kind-picture {
    background-image: linear-gradient(145deg, transparent, color-mix(in oklch, var(--skill-words) 20%, transparent));
  }
  .quiz-word {
    margin: 0;
    min-width: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 7.5vw, 2.5rem);
    font-weight: 400;
    letter-spacing: 0.03em;
    line-height: 1.05;
    overflow-wrap: anywhere;
  }
  .quiz-picture {
    font-size: clamp(4.2rem, 22vw, 6rem);
    line-height: 1.1;
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  }
  .quiz-picture.small {
    flex: none;
    font-size: clamp(2.2rem, 10vw, 2.8rem);
  }
  .quiz-definition {
    margin: 0;
    max-width: 22rem;
    min-height: 2.9em;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.45;
  }
  .quiz-definition.cue {
    color: var(--text);
    font-size: 1.05rem;
    font-weight: 700;
    -webkit-line-clamp: 4;
    line-clamp: 4;
  }
  .quiz-cue {
    margin: 0;
    color: var(--clay-text);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.35;
  }
  /* The big listen button: a speaker with three bars that dance while the word is heard. */
  .quiz-listen {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.28rem;
    width: 6.2rem;
    height: 6.2rem;
    border: 2px solid var(--ink);
    border-radius: 50% 46% 52% 48% / 48% 52% 46% 50%;
    background: var(--skill-hear);
    box-shadow: var(--play-shadow);
    color: var(--paper);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      translate var(--dur-move) var(--ease-spring),
      box-shadow var(--dur-move) var(--ease-spring);
  }
  .quiz-listen:active {
    translate: 2px 2px;
    box-shadow: var(--play-shadow-press);
  }
  .quiz-listen:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .quiz-listen:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 4px;
  }
  .quiz-listen :global(svg) {
    width: 2.2rem;
    height: 2.2rem;
  }
  .quiz-listen :global(.listen-bars) {
    font-size: 1.5rem;
  }
  .quiz-word-row :global(.listen-bars) {
    font-size: 1.1rem;
  }
  .quiz-answer {
    flex: none;
    width: min(100%, 28rem);
    display: grid;
    gap: 0.65rem;
  }
  .quiz-answer :global(.btn-play-choice.bg-success .gender-article) {
    color: inherit;
  }
  .quiz-answer :global(.btn-play-choice.bg-success .gender-shape) {
    background: currentColor;
  }
  /* The mark's place is kept in every choice, so the text never re-wraps when it appears. */
  .choice-mark {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.3rem;
    height: 1.3rem;
  }
  .choice-mark :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
  }
  .quiz-answer :global(.btn-play-choice.two-lines) {
    min-height: 3.9rem;
  }
  .quiz-prompt {
    margin: 0;
    color: var(--skill-read);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.08em;
    text-align: center;
    text-transform: uppercase;
  }
  .quiz-type {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .quiz-type input {
    flex: 1;
    min-width: 0;
    height: 3.1rem;
    padding: 0 0.9rem;
    border-width: 2px;
    border-color: var(--ink);
    color: var(--ink);
    font-size: 1.15rem;
    font-weight: 700;
    box-shadow: var(--play-shadow);
  }
  .quiz-type input.right {
    border-color: var(--go);
    background: var(--go-soft);
  }
  .quiz-type input.wrong {
    border-color: var(--no);
    background: var(--no-soft);
    text-decoration: line-through;
    text-decoration-thickness: 0.08em;
  }
  .quiz-solution {
    margin: 0;
    min-height: 1.6rem;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    text-align: center;
  }
  .quiz-solution strong {
    color: var(--go);
    font-size: 1.15rem;
  }
  .quiz-slots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.3rem;
    min-height: 2.9rem;
  }
  .quiz-slots span {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.6rem;
    border-bottom: 3px solid var(--ink);
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.6rem;
    line-height: 1;
  }
  .quiz-slots span.filled {
    animation: play-pop 0.28s var(--ease-spring) both;
  }
  .quiz-slots.right span {
    border-bottom-color: var(--go);
    color: var(--go);
  }
  .quiz-slots.wrong span {
    border-bottom-color: var(--no);
    color: var(--no);
  }
  .quiz-tiles {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;
  }
  .quiz-tile {
    display: grid;
    place-items: center;
    width: 2.9rem;
    height: 2.9rem;
    border: 2px solid var(--ink);
    border-radius: 12px 8px 11px 9px / 9px 11px 8px 12px;
    background: var(--paper);
    box-shadow: var(--play-shadow);
    color: var(--ink);
    font-family: var(--font-display);
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    transition:
      translate var(--dur-move) var(--ease-spring),
      scale var(--dur-move) var(--ease-spring),
      opacity var(--dur-quick) ease,
      box-shadow var(--dur-move) var(--ease-spring);
  }
  .quiz-tile:nth-child(odd) {
    rotate: -2deg;
  }
  .quiz-tile:nth-child(3n) {
    rotate: 2.5deg;
  }
  .quiz-tile:not(.used):active {
    translate: 2px 2px;
    scale: 0.94;
    box-shadow: var(--play-shadow-press);
  }
  .quiz-tile.used {
    opacity: 0.18;
    box-shadow: none;
    scale: 0.9;
  }
  .quiz-tile.back {
    background: var(--paper-3);
    rotate: 0deg;
  }
  .quiz-tile.back:disabled {
    opacity: 0.35;
  }
  .quiz-tile :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
  }
  .quiz-tile:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
  }
  :global(html.dark) .quiz-type input {
    border-color: var(--ink-deep);
    background: var(--surface-2);
    color: var(--paper);
  }
  :global(html.dark) .quiz-type input.right {
    background: color-mix(in oklch, var(--go) 35%, var(--surface-2));
  }
  :global(html.dark) .quiz-type input.wrong {
    background: color-mix(in oklch, var(--no) 35%, var(--surface-2));
  }
  :global(html.dark) .quiz-slots span {
    border-bottom-color: var(--paper);
  }
  :global(html.dark) .quiz-solution strong,
  :global(html.dark) .quiz-slots.right span {
    color: #8ed8a2;
  }
  :global(html.dark) .quiz-listen {
    border-color: var(--ink-deep);
    color: var(--ink);
  }
  :global(html.dark) .quiz-tile {
    border-color: var(--ink-deep);
    background: var(--surface);
    color: var(--paper);
  }
  :global(html.dark) .quiz-tile.back {
    background: var(--surface-2);
  }
  /* A tablet or desktop has a wider sheet: let the word card and its answers use more of it. */
  @media (min-width: 1024px) {
    .quiz-card {
      width: min(100%, 34rem);
    }
    .quiz-answer {
      width: min(100%, 34rem);
    }
    .quiz-definition {
      max-width: 28rem;
    }
  }
  @media (max-width: 480px) and (max-height: 700px) {
    .vocab-page {
      gap: 0.45rem;
    }
    .vocab-kicker {
      display: none;
    }
    .vocab-title {
      font-size: 1.45rem;
    }
    .quiz-card {
      height: auto;
      min-height: 9rem;
      padding-block: 0.65rem;
      gap: 0.35rem;
    }
    .quiz-picture {
      font-size: 3.6rem;
    }
    .quiz-picture.small {
      font-size: 2rem;
    }
    .quiz-definition {
      min-height: 2.5em;
      line-height: 1.35;
    }
    .quiz-definition.cue {
      -webkit-line-clamp: 3;
      line-clamp: 3;
    }
    .quiz-keys {
      display: none;
    }
    .quiz-answer {
      gap: 0.4rem;
    }
    .quiz-answer > :global(div.grid) {
      gap: 0.4rem;
    }
    .quiz-answer :global(.btn-play-choice) {
      min-height: 2.85rem;
    }
    .answer-slot {
      min-height: 4.6rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .quiz-slots span.filled {
      animation: none;
    }
    .quiz-tile {
      rotate: 0deg;
      transition: none;
    }
  }
</style>
