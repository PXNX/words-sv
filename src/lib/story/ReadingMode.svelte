<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { unlockCosmetic } from '#lib/profile/cosmetics.svelte.js';
  import { onMount, tick, untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import { questionShare, solvedShares } from './questionRun';
  import ReadingCover from './ReadingCover.svelte';
  import { readingCatalog } from './storyPacks.svelte';
  import { isCorrectAnswer, readingParagraphs } from './prose';
  import { shelfProgress } from './shelfProgress';
  import { quizKeyAction } from '#lib/learn/keyboard.js';
  import {
    isReadingArticle,
    lookupReadingWord,
    matchReadingCharacter,
    readingArticleNoun,
    tokenizeReadingText,
    type ReadingToken,
    type ReadingWordInfo,
  } from './readingWords';
  import { characterNames } from './storyKit';
  import type { CharacterId } from './stories';
  import { textIn } from './storyText';
  import StoryCharacter from './StoryCharacter.svelte';
  import { clearMissedWord, readMissedWords, recordMissedWord } from './missedWords';
  import { recordActivity } from '#lib/progress/activity.js';
  import { clearWordRepeat, markWordForRepeat } from '#lib/vocab/spacedRepetition.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import IconMenuBook from '~icons/material-symbols/menu-book-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconChevronLeft from '~icons/material-symbols/chevron-left-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';
  import IconQuestion from '~icons/material-symbols/question-mark-rounded';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import { playWordClip } from '#lib/audio/wordBank.svelte.js';
  import { naturalSupported } from '#lib/story/naturalVoices.svelte.js';

  const PROGRESS_KEY = 'wordcircle-reading-progress-v1';
  type SavedReading = {
    fingerprint: string;
    id: string;
    solved: Record<string, Record<number, true>>;
    wrong: Record<string, Record<number, string[]>>;
    // Mirrored for the service worker and the home card, which cannot rebuild the catalogue cheaply.
    title?: string;
    remaining?: number;
  };

  const labels = $derived({
    kicker: m.reading_kicker({}, { locale: settings.interfaceLocale }),
    title: m.reading_title({}, { locale: settings.interfaceLocale }),
    shelf: m.reading_shelf({}, { locale: settings.interfaceLocale }),
    textKind: m.reading_text_kind({}, { locale: settings.interfaceLocale }),
    storyKind: m.reading_story_kind({}, { locale: settings.interfaceLocale }),
    questions: m.reading_questions({}, { locale: settings.interfaceLocale }),
    words: m.reading_words({}, { locale: settings.interfaceLocale }),
    previous: m.reading_previous({}, { locale: settings.interfaceLocale }),
    next: m.reading_next({}, { locale: settings.interfaceLocale }),
    empty: m.reading_empty({}, { locale: settings.interfaceLocale }),
    tapHint: m.reading_tap_hint({}, { locale: settings.interfaceLocale }),
    meaning: m.reading_word_meaning({}, { locale: settings.interfaceLocale }),
    cases: m.reading_word_cases({}, { locale: settings.interfaceLocale }),
    noun: m.reading_word_noun({}, { locale: settings.interfaceLocale }),
    verb: m.reading_word_verb({}, { locale: settings.interfaceLocale }),
    adjective: m.reading_word_adjective({}, { locale: settings.interfaceLocale }),
    otherType: m.reading_word_other({}, { locale: settings.interfaceLocale }),
    masculine: m.reading_word_gender_masculine({}, { locale: settings.interfaceLocale }),
    feminine: m.reading_word_gender_feminine({}, { locale: settings.interfaceLocale }),
    neuter: m.reading_word_gender_neuter({}, { locale: settings.interfaceLocale }),
    mark: m.reading_word_mark({}, { locale: settings.interfaceLocale }),
    unmark: m.reading_word_unmark({}, { locale: settings.interfaceLocale }),
    markHint: m.reading_word_mark_hint({}, { locale: settings.interfaceLocale }),
    noDefinition: m.reading_word_no_definition({}, { locale: settings.interfaceLocale }),
    close: m.reading_word_close({}, { locale: settings.interfaceLocale }),
    explain: m.explain({}, { locale: settings.interfaceLocale }),
    speak: m.reading_word_speak({}, { locale: settings.interfaceLocale }),
    nominative: m.reading_word_case_nominative({}, { locale: settings.interfaceLocale }),
    genitive: m.reading_word_case_genitive({}, { locale: settings.interfaceLocale }),
    accusative: m.reading_word_case_accusative({}, { locale: settings.interfaceLocale }),
    dative: m.reading_word_case_dative({}, { locale: settings.interfaceLocale }),
    singular: m.reading_word_singular({}, { locale: settings.interfaceLocale }),
    plural: m.reading_word_plural({}, { locale: settings.interfaceLocale }),
    currentCase: m.reading_word_current_case({}, { locale: settings.interfaceLocale }),
    character: m.reading_character({}, { locale: settings.interfaceLocale }),
    recapMark: m.reading_recap_mark({}, { locale: settings.interfaceLocale }),
    recapNext: m.reading_recap_next({}, { locale: settings.interfaceLocale }),
    allSolved: m.reading_all_solved({}, { locale: settings.interfaceLocale }),
  });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const name = $derived(settings.firstName);
  const fingerprint = $derived(`${settings.lang}|${settings.vocabularyLevel}|${settings.includeLowerVocabulary}`);
  const catalog = $derived(
    readingCatalog(settings.lang, settings.vocabularyLevel, settings.includeLowerVocabulary, name),
  );

  type Sheet = { kind: 'word'; info: ReadingWordInfo } | { kind: 'character'; id: CharacterId; name: string };
  type Highlight = { paragraph: number; start: number; end: number };

  let currentId = $state<string | null>(null);
  let solved = $state<Record<string, Record<number, true>>>({});
  let wrong = $state<Record<string, Record<number, string[]>>>({});
  let ready = $state(false);
  let view = $state<HTMLElement | null>(null);
  let paper = $state<HTMLElement | null>(null);
  let sheet = $state<Sheet | null>(null);
  let highlighted = $state<Highlight | null>(null);
  let markedWords = $state<Set<string>>(new Set());
  let closeButton = $state<HTMLButtonElement | null>(null);
  let sheetElement = $state<HTMLElement | null>(null);
  let wordTrigger: HTMLButtonElement | null = null;
  let speaking = $state(false);
  let lastAnswered = $state<number | null>(null);
  // Questions and options come in a fresh order each visit (kept while the page is open), so a
  // second read of the same text is not just memory. Progress stays keyed by the original index.
  const sessionSeed = Math.floor(Math.random() * 2 ** 31);
  function shuffled<T>(items: readonly T[], salt: number): T[] {
    const order = [...items];
    let seed = (sessionSeed + salt) >>> 0;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [order[index], order[swap]] = [order[swap]!, order[index]!];
    }
    return order;
  }
  // The questions of a text are one round. Its result only celebrates a text finished just now, not one
  // that was finished on an earlier visit.
  const run = new PlayRun();
  let justFinished = $state(false);
  let questionList = $state<HTMLElement | null>(null);
  let speechSupported = $state(false);
  let voices = $state<SpeechSynthesisVoice[]>([]);

  const current = $derived(catalog.find((item) => item.id === currentId) ?? catalog[0] ?? null);
  const paragraphs = $derived(current ? readingParagraphs(current.blocks, current.language, name) : []);
  const currentIndex = $derived(current ? catalog.findIndex((item) => item.id === current.id) : -1);
  const previousItem = $derived(currentIndex > 0 ? catalog[currentIndex - 1] : (catalog.at(-1) ?? null));
  const nextItem = $derived(currentIndex >= 0 ? (catalog[currentIndex + 1] ?? catalog[0] ?? null) : null);
  const currentSolved = $derived<Record<number, true>>(current ? (solved[current.id] ?? {}) : {});
  const currentWrong = $derived<Record<number, string[]>>(current ? (wrong[current.id] ?? {}) : {});
  const answered = $derived(current ? current.questions.filter((_, index) => currentSolved[index]).length : 0);
  const firstTry = $derived(
    current ? current.questions.filter((_, index) => currentSolved[index] && !currentWrong[index]?.length).length : 0,
  );

  // Every text starts its own round, with the points of the questions already solved in it.
  $effect(() => {
    const id = current?.id;
    if (!ready || !id) return;
    untrack(() => {
      run.restart();
      for (const share of solvedShares(current!.questions.length, currentSolved, currentWrong)) run.answer(share);
      run.gain = { id: 0, points: 0 };
      justFinished = false;
    });
  });

  function show(element: Element | null | undefined, block: ScrollLogicalPosition = 'center') {
    element?.scrollIntoView({ behavior: prefersReducedMotion.current ? 'auto' : 'smooth', block });
  }

  function readSaved(): SavedReading | null {
    try {
      const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? 'null') as Partial<SavedReading> | null;
      if (!parsed || parsed.fingerprint !== fingerprint || typeof parsed.id !== 'string') return null;
      return {
        fingerprint: parsed.fingerprint,
        id: parsed.id,
        solved: parsed.solved ?? {},
        wrong: parsed.wrong ?? {},
      };
    } catch {
      return null;
    }
  }

  function typeLabel(type: string) {
    if (type === 'noun') return labels.noun;
    if (type === 'verb') return labels.verb;
    if (type === 'adjective') return labels.adjective;
    return labels.otherType;
  }

  function genderLabel(gender: ReadingWordInfo['gender']) {
    if (gender === 'masculine') return labels.masculine;
    if (gender === 'feminine') return labels.feminine;
    if (gender === 'neuter') return labels.neuter;
    return null;
  }

  function caseLabel(grammarCase: ReadingWordInfo['cases'][number]['grammarCase']) {
    if (grammarCase === 'nominative') return labels.nominative;
    if (grammarCase === 'genitive') return labels.genitive;
    if (grammarCase === 'accusative') return labels.accusative;
    return labels.dative;
  }

  async function focusSheet(trigger: HTMLButtonElement) {
    wordTrigger = trigger;
    await tick();
    closeButton?.focus();
  }

  async function openWord(info: ReadingWordInfo, trigger: HTMLButtonElement) {
    sheet = { kind: 'word', info };
    highlighted = null;
    await focusSheet(trigger);
  }

  // An article opens the noun it belongs to and keeps that noun highlighted in the text, so the
  // reader can see both the grammar and where it sits in the sentence.
  async function openArticle(info: ReadingWordInfo, highlight: Highlight, trigger: HTMLButtonElement) {
    sheet = { kind: 'word', info };
    highlighted = highlight;
    await focusSheet(trigger);
  }

  async function openCharacter(id: CharacterId, trigger: HTMLButtonElement) {
    const language = current?.language ?? settings.lang;
    sheet = { kind: 'character', id, name: textIn(characterNames[id], language) };
    highlighted = null;
    await focusSheet(trigger);
  }

  function closeSheet() {
    sheet = null;
    highlighted = null;
    const trigger = wordTrigger;
    wordTrigger = null;
    // Return the reader to the word they tapped, not to the top of the page.
    if (trigger?.isConnected) trigger.focus();
  }

  // The word sheet is modal, so Tab cycles inside it instead of escaping to the page behind.
  function trapFocus(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !sheetElement) return;
    const focusable = [
      ...sheetElement.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0]!;
    const last = focusable.at(-1)!;
    const active = document.activeElement;
    const inside = active instanceof Node && sheetElement.contains(active);
    if (event.shiftKey && (active === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  }

  // The words of a text are one tab stop, not hundreds: a roving tabindex follows the arrow keys
  // and the last word focused stays the one Tab lands on.
  let activeWord: HTMLButtonElement | null = null;
  $effect(() => {
    const element = paper;
    const id = current?.id;
    if (!element || !id) return;
    const words = [...element.querySelectorAll<HTMLButtonElement>('.reading-word')];
    if (!words.length) return;
    const keep = activeWord && words.includes(activeWord) ? activeWord : words[0]!;
    for (const word of words) word.tabIndex = word === keep ? 0 : -1;
  });
  function handleWordFocus(event: FocusEvent) {
    const word = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.reading-word') : null;
    if (!word || !paper) return;
    activeWord = word;
    for (const other of paper.querySelectorAll<HTMLButtonElement>('.reading-word'))
      other.tabIndex = other === word ? 0 : -1;
  }
  function handleWordKeydown(event: KeyboardEvent) {
    if (!paper || event.altKey || event.metaKey || event.ctrlKey) return;
    const word = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.reading-word') : null;
    if (!word) return;
    const words = [...paper.querySelectorAll<HTMLButtonElement>('.reading-word')];
    const index = words.indexOf(word);
    if (index < 0) return;
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = Math.min(words.length - 1, index + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = Math.max(0, index - 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = words.length - 1;
    if (next === null || next === index) return;
    event.preventDefault();
    words[next]?.focus();
  }

  function isHighlighted(paragraph: number, token: ReadingToken) {
    return highlighted?.paragraph === paragraph && highlighted.start === token.start && highlighted.end === token.end;
  }

  // Marking a word does two things: it lands on the missed-word list (so stories and the
  // progress page see it) and its review progress takes a lapse, which floats it to the front
  // of the next vocabulary session until it is answered right.
  function toggleMark() {
    const info = sheet?.kind === 'word' ? sheet.info : null;
    if (!info) return;
    if (markedWords.has(info.word)) {
      clearWordRepeat(settings.lang, info.word);
      clearMissedWord(settings.lang, info.word);
    } else {
      markWordForRepeat(settings.lang, info.word);
      recordMissedWord(settings.lang, info.word);
    }
    markedWords = new Set(readMissedWords(settings.lang).map((entry) => entry.word));
  }

  // The end of a text offers its key words as tomorrow's review, without touching words the
  // learner already marked while reading.
  function markKeyWords() {
    for (const word of current?.keyWords ?? []) {
      if (markedWords.has(word.toLocaleUpperCase())) continue;
      markWordForRepeat(settings.lang, word);
      recordMissedWord(settings.lang, word);
    }
    markedWords = new Set(readMissedWords(settings.lang).map((entry) => entry.word));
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

  // Reads the tapped word aloud in the word sheet: the natural clip when the learner chose the
  // neural voices, otherwise the browser's own speech synthesis. Same fallback as the vocab mode.
  async function speakWord(word: string) {
    if (!word || speaking) return;
    speaking = true;
    try {
      if (settings.clipVoices && naturalSupported()) {
        const playback = await playWordClip(settings.lang, word);
        if (playback) {
          await playback.done;
          return;
        }
      }
      if (!speechSupported) return;
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = speechLocale();
      utterance.rate = 0.84;
      utterance.voice =
        voices.find((voice) => voice.lang.toLowerCase().startsWith(settings.lang)) ??
        voices.find((voice) => voice.default) ??
        null;
      await new Promise<void>((resolve) => {
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });
    } finally {
      speaking = false;
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && sheet) {
      closeSheet();
      return;
    }
    if (sheet || event.metaKey || event.ctrlKey || event.altKey) return;
    if (
      event.target instanceof Element &&
      event.target.closest('input, textarea, select, [contenteditable="true"], dialog')
    )
      return;
    // On a desktop the next open question answers by number, like the other quizzes.
    if (!current) return;
    // Same order as on screen: the questions and their options are shuffled the same way there.
    const shown = shuffled(
      current.questions.map((question, index) => ({ question, index })),
      0,
    );
    const next = shown.find(({ index }) => !currentSolved[index]);
    if (!next) return;
    const options = shuffled(next.question.options, next.index + 1);
    const action = quizKeyAction(event.key, { choices: options.length, answer: null });
    if (action?.type !== 'choose') return;
    const option = options[action.index];
    // An option already marked wrong is disabled on screen, so its key does nothing either.
    if (option === undefined || currentWrong[next.index]?.includes(option)) return;
    event.preventDefault();
    choose(option, next.index);
  }

  function choose(option: string, index: number) {
    const item = current;
    if (!item || currentSolved[index]) return;
    // Only the question just answered settles or shakes, not every solved one when you come back.
    lastAnswered = index;
    const question = item.questions[index]!;
    const correct = isCorrectAnswer(question, option);
    logAnswer(item.language ?? settings.lang, 'reading', `READING:${item.id}:${index}`, correct, { level: item.level });
    if (correct) {
      const nextSolved: Record<number, true> = { ...currentSolved, [index]: true };
      solved = { ...solved, [item.id]: nextSolved };
      // Every question answered ends the text, which is one of the ways to qualify the day.
      if (item.questions.length > 0 && item.questions.every((_, questionIndex) => nextSolved[questionIndex])) {
        recordActivity('reading', { id: item.id });
        // No wrong option picked in the whole text: the reading reward.
        if (Object.values(currentWrong).every((options) => options.length === 0)) unlockCosmetic('reading');
        void settings.recordStreak('reading_completed');
      }
      run.answer(questionShare(currentWrong[index]?.length ?? 0));
      playComboSound(settings.sound, run.combo);
      haptic('success');
      void moveOn(item, nextSolved);
    } else {
      wrong = { ...wrong, [item.id]: { ...currentWrong, [index]: [...(currentWrong[index] ?? []), option] } };
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
    }
  }

  // The right answer is seen landing first; then the next open question comes up, or the result.
  async function moveOn(item: NonNullable<typeof current>, answers: Record<number, true>) {
    const done = item.questions.every((_, index) => answers[index]);
    await new Promise((resolve) => setTimeout(resolve, 650));
    if (current?.id !== item.id) return;
    if (done) {
      run.finish(`reading:${item.language}:${item.id}`);
      justFinished = true;
      await tick();
    }
    show(questionList?.querySelector(done ? '.run-result' : 'li:not(.solved)'));
  }

  // The same text once more: its questions open up again.
  async function again() {
    const id = current?.id;
    if (!id) return;
    solved = { ...solved, [id]: {} };
    wrong = { ...wrong, [id]: {} };
    run.restart();
    justFinished = false;
    lastAnswered = null;
    await tick();
    show(paper, 'start');
  }

  async function select(id: string) {
    lastAnswered = null;
    currentId = id;
    await tick();
    view?.scrollTo({ top: 0, behavior: prefersReducedMotion.current ? 'auto' : 'smooth' });
  }

  onMount(() => {
    if (!settings.firstName) {
      void goto('/', { replace: true });
      return;
    }
    const saved = readSaved();
    if (saved) {
      solved = saved.solved;
      wrong = saved.wrong;
      if (catalog.some((item) => item.id === saved.id)) currentId = saved.id;
    }
    // A "continue" link from the home screen opens one specific text.
    const requested = page.url.searchParams.get('text');
    if (requested && catalog.some((item) => item.id === requested)) currentId = requested;
    speechSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    if (!speechSupported) {
      ready = true;
      return;
    }
    const synth = window.speechSynthesis;
    const refreshVoices = () => (voices = synth.getVoices());
    refreshVoices();
    synth.addEventListener('voiceschanged', refreshVoices);
    ready = true;
    return () => synth.removeEventListener('voiceschanged', refreshVoices);
  });

  // The chosen text and the answers survive leaving the page; the list is rebuilt per language and level.
  $effect(() => {
    const item = current;
    const answers = solved;
    const misses = wrong;
    if (!ready || !item) return;
    try {
      const answered = item.questions.filter((_, index) => answers[item.id]?.[index]).length;
      const snapshot: SavedReading = {
        fingerprint,
        id: item.id,
        solved: answers,
        wrong: misses,
        title: item.title,
        remaining: Math.max(0, item.questions.length - answered),
      };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(snapshot));
    } catch {
      // A full or blocked storage must not stop the reading.
    }
  });

  // Marks are per learning language, so switching language reloads the highlighted words.
  $effect(() => {
    const language = settings.lang;
    markedWords = new Set(readMissedWords(language).map((entry) => entry.word));
  });
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet readingWords(text: string, paragraph: number)}
  {#each tokenizeReadingText(text) as token, index (index)}
    {@const info = token.word
      ? lookupReadingWord(settings.lang, token.text, { text, start: token.start, end: token.end })
      : null}
    {@const character = token.word ? matchReadingCharacter(settings.lang, current?.cast ?? [], token.text) : null}
    {#if character}
      <button
        type="button"
        tabindex="-1"
        class="reading-word reading-character"
        class:highlighted={isHighlighted(paragraph, token)}
        onclick={(event) => void openCharacter(character, event.currentTarget)}>{token.text}</button
      >
    {:else if token.word && isReadingArticle(token.text)}
      {@const noun = readingArticleNoun(settings.lang, text, token.start, token.end)}
      {#if noun}
        {@const nounInfo = lookupReadingWord(settings.lang, noun.text, { text, start: noun.start, end: noun.end })}
        {#if nounInfo}
          <button
            type="button"
            tabindex="-1"
            class="reading-word reading-article"
            onclick={(event) =>
              void openArticle(nounInfo, { paragraph, start: noun.start, end: noun.end }, event.currentTarget)}
            >{token.text}</button
          >
        {:else}
          {token.text}
        {/if}
      {:else}
        {token.text}
      {/if}
    {:else if info}
      <button
        type="button"
        tabindex="-1"
        class="reading-word"
        class:marked={markedWords.has(info.word)}
        class:highlighted={isHighlighted(paragraph, token)}
        onclick={(event) => void openWord(info, event.currentTarget)}>{token.text}</button
      >
    {:else}
      {token.text}
    {/if}
  {/each}
{/snippet}

{#snippet recapActions()}
  {#if nextItem}
    <button type="button" class="btn-play btn-play-go reading-nav" onclick={() => void select(nextItem.id)}
      >{labels.recapNext}</button
    >
  {/if}
  <button type="button" class="btn-play btn-play-soft reading-nav" onclick={() => void again()}
    >{m.run_again({}, { locale: settings.interfaceLocale })}</button
  >
  {#if current?.keyWords.length}
    <button type="button" class="btn-play btn-play-soft reading-nav" onclick={markKeyWords}>{labels.recapMark}</button>
  {/if}
{/snippet}

<svelte:head>
  <title>{current ? `${current.title} · WordCircle` : `${labels.title} · WordCircle`}</title>
</svelte:head>

<section
  class="reading-view"
  bind:this={view}
  aria-label={labels.title}
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
  inert={sheet !== null}
>
  {#if current}
    <header class="reading-header">
      {#key current.id}<ReadingCover
          scene={current.scene}
          cast={current.cast}
          mood={justFinished ? 'happy' : 'neutral'}
        />{/key}
      <p class="reading-kicker">{labels.kicker} · {current.level.toUpperCase()}</p>
      <h1 lang={current.language} dir={scriptDirection(current.language)}>{current.title}</h1>
      <p class="reading-subtitle" lang={current.language} dir={scriptDirection(current.language)}>{current.subtitle}</p>
      <p class="reading-hint">{labels.tapHint}</p>
    </header>

    <details class="reading-shelf">
      <summary>
        <span><IconMenuBook aria-hidden="true" />{labels.shelf}</span>
        <small>{num(catalog.length)}</small>
      </summary>
      <ul>
        {#each catalog as item (item.id)}
          {@const shelf = shelfProgress(solved, item)}
          <li>
            <button type="button" class:active={item.id === current.id} onclick={() => select(item.id)}>
              <span class="reading-shelf-level">{item.level.toUpperCase()}</span>
              <span class="reading-shelf-title" lang={item.language} dir={scriptDirection(item.language)}
                >{item.title}</span
              >
              <span class="reading-shelf-kind">{item.kind === 'text' ? labels.textKind : labels.storyKind}</span>
              {#if shelf.done}
                <span class="reading-shelf-done" aria-label={labels.allSolved}><IconCheck /></span>
              {:else if shelf.answered > 0}
                <span class="reading-shelf-count">{num(shelf.answered)}/{num(shelf.total)}</span>
              {/if}
            </button>
          </li>
        {/each}
      </ul>
    </details>

    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <article
      class="reading-paper"
      bind:this={paper}
      lang={current.language}
      dir={scriptDirection(current.language)}
      onfocusin={handleWordFocus}
      onkeydown={handleWordKeydown}
    >
      {#each paragraphs as paragraph, index (index)}
        <p class="reading-paragraph">{@render readingWords(paragraph, index)}</p>
      {/each}
    </article>

    {#if current.keyWords.length}
      <details class="reading-words">
        <summary>{labels.words} <small>{num(current.keyWords.length)}</small></summary>
        <ul>
          {#each current.keyWords as word (word)}<li>{word}</li>{/each}
        </ul>
      </details>
    {/if}

    {#if current.questions.length}
      <section class="reading-questions" aria-label={labels.questions} bind:this={questionList}>
        <h2>{labels.questions}</h2>
        {#if !justFinished}<div class="reading-hud">
            <RunHud {run} done={answered} total={current.questions.length} />
          </div>{/if}
        <p class="reading-keys" aria-hidden="true">
          {m.reading_keys(
            {
              count:
                current.questions.find((_, index) => !currentSolved[index])?.options.length ??
                current.questions[0]!.options.length,
            },
            { locale: settings.interfaceLocale },
          )}
        </p>
        <ol>
          {#each shuffled( current.questions.map( (question, index) => ({ question, index }) ), 0 ) as { question, index } (index)}
            <li class:solved={currentSolved[index]}>
              <span class="reading-question-badge" aria-hidden="true"
                >{#if currentSolved[index]}<IconCheck />{:else}<IconQuestion />{/if}</span
              >
              <div>
                <p>{question.prompt}</p>
                <!-- The options stay in place after the answer: the right one turns green with a check,
                     a wrong pick red with a cross, so nothing below jumps. -->
                <div class="reading-options">
                  {#each shuffled(question.options, index + 1) as option (option)}
                    {@const missed = currentWrong[index]?.includes(option)}
                    {@const right = Boolean(currentSolved[index]) && isCorrectAnswer(question, option)}
                    <button
                      type="button"
                      class="btn-play btn-play-choice"
                      class:missed
                      class:right
                      class:learn-correct={lastAnswered === index && right}
                      class:learn-wrong={lastAnswered === index && missed}
                      disabled={missed || Boolean(currentSolved[index])}
                      onclick={() => choose(option, index)}
                      ><span>{option}</span><span class="reading-mark"
                        >{#if right}<IconCheck aria-hidden="true" />{:else if missed}<IconClose
                            aria-hidden="true"
                          />{/if}</span
                      ></button
                    >
                  {/each}
                </div>
              </div>
            </li>
          {/each}
        </ol>
        {#if justFinished}
          <RunResult {run} character={current.cast[0] ?? 'mia'}>
            {#snippet actions()}
              {@render recapActions()}
            {/snippet}
          </RunResult>
        {:else if answered === current.questions.length}
          <div class="reading-recap">
            <p class="reading-score">
              {m.story_score(
                { correct: num(firstTry), total: num(current.questions.length) },
                { locale: settings.interfaceLocale },
              )}
            </p>
            <div class="reading-recap-actions">{@render recapActions()}</div>
          </div>
        {/if}
      </section>
    {/if}

    <footer class="reading-footer">
      {#if previousItem}
        <button type="button" class="btn-play btn-play-soft reading-nav" onclick={() => void select(previousItem.id)}
          ><IconChevronLeft aria-hidden="true" class="rtl:rotate-180" /><span>{labels.previous}</span></button
        >
      {/if}
      {#if nextItem}
        <button type="button" class="btn-play btn-play-ink reading-nav" onclick={() => void select(nextItem.id)}
          ><span>{labels.next}</span><IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></button
        >
      {/if}
    </footer>
  {:else}
    <p class="reading-empty">{labels.empty}</p>
  {/if}
</section>

{#if sheet}
  <div class="word-sheet-layer">
    <button type="button" class="word-sheet-backdrop" tabindex="-1" aria-label={labels.close} onclick={closeSheet}
    ></button>
    <div
      class="word-sheet"
      bind:this={sheetElement}
      role="dialog"
      aria-modal="true"
      aria-labelledby="word-sheet-title"
      tabindex="-1"
      onkeydown={trapFocus}
    >
      <header>
        <div class="word-sheet-heading">
          {#if sheet.kind === 'character'}
            <p>{labels.character}</p>
            <h2 id="word-sheet-title" lang={current?.language}>{sheet.name}</h2>
          {:else}
            <p>
              {typeLabel(sheet.info.type)}{#if genderLabel(sheet.info.gender)}
                · {genderLabel(sheet.info.gender)}{/if}{#if sheet.info.type === 'noun'}
                · {sheet.info.number === 'plural' ? labels.plural : labels.singular}{/if}
            </p>
            <h2 id="word-sheet-title" lang={settings.lang} dir={scriptDirection(settings.lang)}>
              {sheet.info.display}
            </h2>
          {/if}
        </div>
        <button
          type="button"
          class="word-sheet-close"
          bind:this={closeButton}
          aria-label={labels.close}
          onclick={closeSheet}><IconClose aria-hidden="true" /></button
        >
      </header>

      {#if sheet.kind === 'character'}
        <div class="character-portrait" aria-hidden="true">
          <StoryCharacter id={sheet.id} still />
        </div>
      {:else}
        {@const info = sheet.info}
        <section class="word-sheet-block">
          <h3>{labels.meaning}</h3>
          <p>{info.definition || labels.noDefinition}</p>
        </section>

        {#if sheet.info.cases.length}
          <section class="word-sheet-block">
            <h3>{labels.cases}</h3>
            <dl class="word-sheet-cases">
              {#each sheet.info.cases as entry (entry.grammarCase)}
                <div class:current={sheet.info.currentCase === entry.grammarCase}>
                  <dt>
                    {caseLabel(entry.grammarCase)}
                    {#if sheet.info.currentCase === entry.grammarCase}<small>{labels.currentCase}</small>{/if}
                  </dt>
                  <dd lang={settings.lang} dir={scriptDirection(settings.lang)}>{entry.article} {entry.form}</dd>
                </div>
              {/each}
            </dl>
          </section>
        {/if}

        <div class="word-sheet-actions">
          <button
            type="button"
            class="btn-play btn-play-soft word-sheet-speak"
            onclick={() => void speakWord(info.spelling)}
            disabled={speaking}
            aria-label={labels.speak}
          >
            <IconVolume aria-hidden="true" /><span>{labels.speak}</span>
          </button>
          <button
            type="button"
            class="btn-play btn-play-soft word-sheet-mark"
            class:active={markedWords.has(sheet.info.word)}
            onclick={toggleMark}
          >
            {markedWords.has(sheet.info.word) ? labels.unmark : labels.mark}
          </button>
          <a class="word-sheet-link" href={`/dictionary?word=${encodeURIComponent(sheet.info.word)}`}
            >{m.dictionary_title({}, { locale: settings.interfaceLocale })}</a
          >
          <a
            class="word-sheet-link"
            href={wiktionaryUrl(settings.lang, sheet.info.spelling)}
            target="_blank"
            rel="noreferrer">{labels.explain}</a
          >
          <p class="word-sheet-hint">{labels.markHint}</p>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .reading-view {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    --side: clamp(0.7rem, 3.4vw, 1.35rem);
    padding: 0 var(--side) clamp(1rem, 3vw, 1.3rem);
    overflow-y: auto;
  }
  .reading-header {
    display: grid;
    justify-items: center;
    gap: 0.28rem;
    text-align: center;
  }
  .reading-header > :global(.reading-cover) {
    justify-self: stretch;
    margin-inline: calc(-1 * var(--side));
    margin-block-end: 0.5rem;
  }
  .reading-kicker {
    margin: 0;
    color: #a45e38;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  .reading-header h1 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.6rem, 7vw, 2.3rem);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1.02;
  }
  .reading-subtitle {
    max-width: 34rem;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.45;
  }
  .reading-hint {
    margin: 0.2rem 0 0;
    color: #5d6878;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 600;
    letter-spacing: 0;
    line-height: 1.4;
  }
  .reading-shelf {
    width: min(100%, 44rem);
    margin: 0 auto;
    border: 1px solid rgba(23, 42, 69, 0.16);
    border-radius: 0.9rem;
    background: rgba(255, 253, 247, 0.82);
  }
  .reading-shelf summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.72rem;
    cursor: pointer;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.03em;
    list-style: none;
  }
  .reading-shelf summary::-webkit-details-marker {
    display: none;
  }
  .reading-shelf summary span {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  .reading-shelf summary :global(svg) {
    width: 1rem;
    height: 1rem;
    color: #a45e38;
  }
  .reading-shelf summary small {
    color: #a45e38;
    font-size: 0.8125rem;
    font-weight: 900;
  }
  .reading-shelf ul {
    display: grid;
    gap: 0.25rem;
    margin: 0;
    padding: 0 0.45rem 0.55rem;
    list-style: none;
    max-height: 16rem;
    overflow-y: auto;
  }
  .reading-shelf button {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    padding: 0.42rem 0.5rem;
    border: 1px solid transparent;
    border-radius: 0.55rem;
    background: transparent;
    color: #172a45;
    text-align: start;
    cursor: pointer;
  }
  .reading-shelf button:hover {
    background: rgba(247, 226, 176, 0.45);
  }
  .reading-shelf button.active {
    border-color: rgba(23, 42, 69, 0.3);
    background: #f7e2b0;
  }
  .reading-shelf button:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  .reading-shelf-level {
    min-width: 1.5rem;
    color: #a45e38;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.06em;
  }
  .reading-shelf-title {
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 800;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .reading-shelf-kind {
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .reading-shelf-count {
    margin-inline-start: auto;
    color: #5d6878;
    font-size: 0.75rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .reading-shelf-done {
    margin-inline-start: auto;
    display: grid;
    place-items: center;
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 50%;
    background: #34824d;
    color: #fffdf7;
  }
  .reading-shelf-done :global(svg) {
    width: 0.75rem;
    height: 0.75rem;
  }
  .reading-paper {
    width: min(100%, 44rem);
    margin: 0 auto;
    padding: clamp(1.15rem, 5.4vw, 2.2rem) clamp(0.95rem, 5vw, 2.2rem);
    border: 1px solid rgba(23, 42, 69, 0.16);
    border-radius: 1.1rem;
    background: #fffdf7;
    box-shadow: 0 8px 22px rgba(23, 42, 69, 0.07);
    scroll-margin-top: 0.8rem;
  }
  .reading-paragraph {
    margin: 0 0 0.95em;
    color: #243449;
    font-family: 'DM Sans', sans-serif;
    font-size: clamp(0.94rem, 3.8vw, 1.02rem);
    font-weight: 500;
    line-height: 1.85;
    overflow-wrap: break-word;
    text-wrap: pretty;
  }
  .reading-paragraph:last-child {
    margin-bottom: 0;
  }
  .reading-word {
    display: inline;
    margin: 0;
    padding: 0 0.02em;
    border: 0;
    border-radius: 0.22rem;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: inherit;
    text-align: inherit;
    text-decoration-line: underline;
    text-decoration-style: dotted;
    text-decoration-color: transparent;
    text-underline-offset: 0.18em;
    cursor: pointer;
  }
  .reading-word:hover {
    background: rgba(247, 226, 176, 0.55);
    text-decoration-color: #e6a527;
  }
  .reading-word:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 1px;
  }
  .reading-word.marked {
    background: rgba(217, 123, 108, 0.2);
    text-decoration-color: #c9604e;
  }
  .reading-word.marked:hover {
    background: rgba(217, 123, 108, 0.3);
  }
  .reading-word.highlighted {
    background: #f7e2b0;
    text-decoration-color: #c9862b;
  }
  .reading-character {
    text-decoration-line: none;
  }
  .reading-character:hover {
    background: rgba(164, 94, 56, 0.14);
  }
  .reading-article {
    text-decoration-color: rgba(164, 94, 56, 0.32);
  }
  .reading-words {
    width: min(100%, 44rem);
    margin: 0 auto;
    border: 1px dashed rgba(23, 42, 69, 0.24);
    border-radius: 0.9rem;
    background: rgba(255, 253, 247, 0.7);
  }
  .reading-words summary {
    padding: 0.55rem 0.8rem;
    cursor: pointer;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 900;
    list-style: none;
  }
  .reading-words summary::-webkit-details-marker {
    display: none;
  }
  .reading-words summary small {
    color: #a45e38;
    font-size: 0.8125rem;
    font-weight: 900;
  }
  .reading-words ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin: 0;
    padding: 0 0.65rem 0.7rem;
    list-style: none;
  }
  .reading-words li {
    padding: 0.22rem 0.5rem;
    border: 1px solid rgba(23, 42, 69, 0.18);
    border-radius: 999px;
    background: #f7e2b0;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 800;
  }
  .reading-questions {
    --panel: #fffdf7;
    --panel-pad: clamp(0.85rem, 4vw, 1.2rem);
    width: min(100%, 44rem);
    margin: 0 auto;
    display: grid;
    gap: 0.55rem;
    padding: var(--panel-pad);
    border: 1px solid rgba(23, 42, 69, 0.2);
    border-radius: 1.15rem;
    background: var(--panel);
    box-shadow: 0 8px 20px rgba(23, 42, 69, 0.07);
  }
  .reading-questions h2 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    font-weight: 400;
  }
  /* The score stays in sight while the questions scroll by, in line with the home button. */
  .reading-hud {
    position: sticky;
    z-index: 2;
    inset-block-start: 0;
    margin-inline: calc(-1 * var(--panel-pad));
    padding: 0.7rem 2.9rem 0.4rem;
    border-radius: 0 0 1rem 1rem;
    background: var(--panel);
  }
  .reading-questions ol {
    display: grid;
    gap: 0.55rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .reading-questions li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.5rem;
    padding: 0.6rem 0.65rem;
    border: 1px solid rgba(23, 42, 69, 0.14);
    border-radius: 0.75rem;
    background: #fbf7ee;
  }
  .reading-question-badge {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 50%;
    background: #f7e2b0;
    color: #a45e38;
  }
  .reading-question-badge :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
  }
  .reading-questions li.solved .reading-question-badge {
    background: #cfe6d4;
    color: #34824d;
  }
  .reading-questions li p {
    margin: 0;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 800;
    line-height: 1.4;
  }
  .reading-options {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.45rem;
  }
  .reading-keys {
    margin: -0.15rem 0 0;
    color: #5d6878;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .reading-keys {
      display: none;
    }
  }
  .reading-options button {
    flex: 1 1 10rem;
  }
  /* a wrong pick turns red and stays readable (not greyed out like a disabled button) */
  .reading-options button {
    justify-content: space-between;
    gap: 0.5rem;
    text-align: start;
  }
  .reading-mark {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.2rem;
    height: 1.2rem;
  }
  .reading-mark :global(svg) {
    width: 1.2rem;
    height: 1.2rem;
  }
  .reading-options button:disabled:not(.missed):not(.right) {
    opacity: 0.45;
    box-shadow: var(--play-shadow-press);
  }
  .reading-options button.right {
    opacity: 1;
    border-color: var(--play-line);
    background: #34824d;
    color: #fffdf7;
    animation: play-pop 0.38s var(--play-ease) both;
  }
  .reading-options button.missed {
    opacity: 1;
    border-color: #c0392b;
    background: #fdecea;
    color: #b03224;
    box-shadow: none;
    animation: reading-shake 0.3s ease;
  }
  .reading-options button.missed :global(svg) {
    color: #c0392b;
  }
  @keyframes reading-shake {
    0%,
    100% {
      translate: 0 0;
    }
    25% {
      translate: -4px 0;
    }
    60% {
      translate: 3px 0;
    }
  }
  :global(html.dark) .reading-options button.missed {
    border-color: #f08a7e;
    background: rgba(192, 57, 43, 0.22);
    color: #ffc2b8;
  }
  @media (prefers-reduced-motion: reduce) {
    .reading-options button.missed,
    .reading-options button.right {
      animation: none;
    }
  }
  .reading-score {
    margin: 0;
    padding-top: 0.15rem;
    text-align: center;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 800;
  }
  .reading-recap {
    display: grid;
    gap: 0.5rem;
    padding: 0.35rem 0 0.1rem;
    border-top: 1px dashed rgba(23, 42, 69, 0.2);
  }
  .reading-recap-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
  }
  .reading-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;
    width: min(100%, 44rem);
    margin: 0 auto;
    padding-bottom: 0.4rem;
  }
  .reading-nav {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    min-height: 2.4rem;
    font-size: 0.875rem;
  }
  .reading-nav :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .reading-empty {
    margin: auto;
    max-width: 24rem;
    text-align: center;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 800;
  }
  .word-sheet-layer {
    position: fixed;
    inset: 0;
    z-index: 70;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .word-sheet-backdrop {
    position: absolute;
    inset: 0;
    border: 0;
    background: rgba(12, 24, 40, 0.52);
    cursor: pointer;
  }
  .word-sheet {
    position: relative;
    z-index: 1;
    display: grid;
    gap: 0.75rem;
    width: min(100%, 34rem);
    max-height: calc(100dvh - 2.5rem);
    overflow-y: auto;
    padding: 0.95rem 1rem calc(1rem + env(safe-area-inset-bottom));
    border: 1px solid rgba(23, 42, 69, 0.2);
    border-bottom: 0;
    border-radius: 1.1rem 1.1rem 0 0;
    background: #fffdf7;
    box-shadow: 0 -12px 34px rgba(23, 42, 69, 0.22);
    animation: word-sheet-in 0.17s ease-out;
  }
  .word-sheet header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.6rem;
  }
  .word-sheet-heading p {
    margin: 0;
    color: #a45e38;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .word-sheet-heading h2 {
    margin: 0.12rem 0 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.4rem, 6vw, 1.8rem);
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .word-sheet-close {
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    width: 2rem;
    height: 2rem;
    border: 1px solid rgba(23, 42, 69, 0.2);
    border-radius: 50%;
    background: #fbf7ee;
    color: #172a45;
    cursor: pointer;
  }
  .word-sheet-close:hover {
    background: #f7e2b0;
  }
  .word-sheet-close:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  .word-sheet-close :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .character-portrait {
    display: grid;
    place-items: center;
    width: min(11.5rem, 48vw);
    aspect-ratio: 120/150;
    margin: 0.15rem auto 0.35rem;
    padding: 0.5rem;
    border: 1px solid rgba(23, 42, 69, 0.14);
    border-radius: 0.9rem;
    background: radial-gradient(circle at 50% 34%, #f7e2b0 0%, #fffdf7 72%);
  }
  .character-portrait :global(svg) {
    width: 100%;
    height: 100%;
  }
  .word-sheet-block {
    display: grid;
    gap: 0.25rem;
  }
  .word-sheet-block h3 {
    margin: 0;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }
  .word-sheet-block p {
    margin: 0;
    color: #243449;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.6;
  }
  .word-sheet-cases {
    display: grid;
    gap: 0.28rem;
    margin: 0;
  }
  .word-sheet-cases div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.34rem 0.55rem;
    border: 1px solid rgba(23, 42, 69, 0.13);
    border-radius: 0.5rem;
    background: #fbf7ee;
  }
  .word-sheet-cases div.current {
    border-color: #e6a527;
    background: #f7e2b0;
  }
  .word-sheet-cases dt {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 800;
  }
  .word-sheet-cases div.current dt {
    color: #172a45;
    font-weight: 900;
  }
  .word-sheet-cases dt small {
    padding: 0.12rem 0.34rem;
    border-radius: 999px;
    background: #e6a527;
    color: #172a45;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.01em;
  }
  .word-sheet-cases dd {
    margin: 0;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .word-sheet-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    padding-top: 0.15rem;
  }
  .word-sheet-speak {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    flex: 0 1 auto;
    min-height: 2.4rem;
    font-size: 0.875rem;
  }
  .word-sheet-speak :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .word-sheet-speak[disabled] {
    opacity: 0.55;
    cursor: progress;
  }
  .word-sheet-mark {
    flex: 1 1 12rem;
    min-height: 2.4rem;
    font-size: 0.875rem;
  }
  .word-sheet-mark.active {
    border-color: rgba(201, 96, 78, 0.5);
    background: rgba(217, 123, 108, 0.22);
  }
  .word-sheet-link {
    flex: 1 1 10rem;
    padding: 0.5rem 0.6rem;
    border-radius: 0.65rem;
    color: #a45e38;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 900;
    text-align: center;
    text-decoration: underline;
    text-underline-offset: 0.16em;
  }
  .word-sheet-link:hover {
    background: rgba(247, 226, 176, 0.5);
  }
  .word-sheet-hint {
    flex: 1 1 100%;
    margin: 0;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.35;
    text-align: center;
  }
  @keyframes word-sheet-in {
    from {
      opacity: 0;
      transform: translateY(1.1rem);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .word-sheet {
      animation: none;
    }
  }
  /* On a desktop the word sheet is a centred dialog, not a bottom sheet. */
  @media (min-width: 700px) {
    .word-sheet-layer {
      align-items: center;
      padding: 1.5rem;
    }
    .word-sheet {
      max-height: calc(100dvh - 3rem);
      border-bottom: 1px solid rgba(23, 42, 69, 0.2);
      border-radius: 1.1rem;
      box-shadow: 0 20px 60px rgba(23, 42, 69, 0.3);
    }
  }
  @media (min-width: 640px) {
    .reading-header h1 {
      font-size: clamp(2rem, 5vw, 2.6rem);
    }
    .reading-subtitle {
      font-size: 0.95rem;
    }
    .reading-shelf-title {
      font-size: 0.9rem;
    }
    .reading-paragraph {
      font-size: 1.03rem;
    }
  }
  /* A desktop sheet has room for the text and its questions side by side. */
  @media (min-width: 1024px) {
    .reading-view {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
      grid-template-areas: 'header header' 'shelf shelf' 'paper questions' 'words questions' 'footer footer';
      align-content: start;
      align-items: start;
      gap: 0.9rem 1.1rem;
    }
    .reading-header {
      grid-area: header;
    }
    .reading-shelf {
      grid-area: shelf;
    }
    .reading-paper {
      grid-area: paper;
    }
    .reading-words {
      grid-area: words;
    }
    .reading-questions {
      grid-area: questions;
    }
    .reading-footer {
      grid-area: footer;
    }
  }
  :global(html.dark) .reading-header h1,
  :global(html.dark) .reading-shelf summary,
  :global(html.dark) .reading-shelf button,
  :global(html.dark) .reading-questions h2,
  :global(html.dark) .reading-questions li p,
  :global(html.dark) .reading-words summary {
    color: #fffdf7;
  }
  :global(html.dark) .reading-subtitle,
  :global(html.dark) .reading-shelf-kind,
  :global(html.dark) .reading-score {
    color: rgba(255, 253, 247, 0.68) !important;
  }
  :global(html.dark) .reading-shelf,
  :global(html.dark) .reading-words {
    border-color: rgba(255, 253, 247, 0.24);
    background: rgba(15, 30, 50, 0.7);
  }
  :global(html.dark) .reading-shelf button:hover {
    background: rgba(230, 165, 39, 0.16);
  }
  :global(html.dark) .reading-shelf button.active {
    border-color: #e6a527;
    background: #2b4a73;
  }
  :global(html.dark) .reading-paper,
  :global(html.dark) .reading-questions {
    border-color: rgba(255, 253, 247, 0.24);
    background: #152b47;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .reading-questions {
    --panel: #152b47;
  }
  :global(html.dark) .reading-paragraph {
    color: rgba(255, 253, 247, 0.9);
  }
  :global(html.dark) .reading-questions li {
    border-color: rgba(255, 253, 247, 0.14);
    background: rgba(255, 253, 247, 0.05);
  }
  :global(html.dark) .reading-recap {
    border-color: rgba(255, 253, 247, 0.24);
  }
  :global(html.dark) .reading-words li {
    border-color: rgba(255, 253, 247, 0.2);
    background: #2b4a73;
    color: #fffdf7;
  }
  :global(html.dark) .reading-hint {
    color: rgba(255, 253, 247, 0.6);
  }
  :global(html.dark) .reading-kicker {
    color: #e9b07d;
  }
  :global(html.dark) .reading-word:hover {
    background: rgba(230, 165, 39, 0.2);
  }
  :global(html.dark) .reading-word.marked {
    background: rgba(217, 123, 108, 0.28);
  }
  :global(html.dark) .reading-word.highlighted {
    background: rgba(230, 165, 39, 0.34);
    text-decoration-color: #e9b07d;
  }
  :global(html.dark) .reading-character:hover {
    background: rgba(233, 176, 125, 0.2);
  }
  :global(html.dark) .word-sheet {
    border-color: rgba(255, 253, 247, 0.24);
    background: #152b47;
    box-shadow: 0 -12px 34px rgba(0, 0, 0, 0.45);
  }
  :global(html.dark) .word-sheet-heading h2,
  :global(html.dark) .word-sheet-cases dd {
    color: #fffdf7;
  }
  :global(html.dark) .word-sheet-block h3,
  :global(html.dark) .word-sheet-cases dt {
    color: rgba(255, 253, 247, 0.7);
  }
  :global(html.dark) .word-sheet-block p {
    color: rgba(255, 253, 247, 0.9);
  }
  :global(html.dark) .word-sheet-close {
    border-color: rgba(255, 253, 247, 0.24);
    background: rgba(255, 253, 247, 0.08);
    color: #fffdf7;
  }
  :global(html.dark) .word-sheet-cases div {
    border-color: rgba(255, 253, 247, 0.14);
    background: rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .word-sheet-cases div.current {
    border-color: #e6a527;
    background: rgba(230, 165, 39, 0.18);
  }
  :global(html.dark) .word-sheet-cases div.current dt {
    color: #fffdf7;
  }
  :global(html.dark) .word-sheet-cases dt small {
    background: #e6a527;
    color: #152b47;
  }
  :global(html.dark) .word-sheet-hint {
    color: rgba(255, 253, 247, 0.62);
  }
  :global(html.dark) .character-portrait {
    border-color: rgba(255, 253, 247, 0.2);
    background: radial-gradient(circle at 50% 34%, #2b4a73 0%, #152b47 72%);
  }
  :global(html.dark) .reading-shelf-count,
  :global(html.dark) .reading-keys,
  :global(html.dark) .reading-hint {
    color: rgba(255, 253, 247, 0.72);
  }
</style>
