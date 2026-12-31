<script lang="ts">
  import { logAnswer, readEvents } from '#lib/progress/eventLog.js';
  import { num } from '#lib/format/num.svelte.js';
  import { evaluateWordleGuess, fiveLetterWords, isValidWordleGuess, normalizePlayableWord } from './wordleWords';
  import { readWordleState, WORDLE_STATE_KEY, writeWordleState } from './wordleState';
  import {
    keyboardLayoutFor,
    keyboardMarksFrom,
    layoutLetters,
    physicalKeyAction,
    typeableWords,
    type WordleMark,
  } from './keyboardLayouts';
  import { scriptDirection } from '#lib/script/script.js';
  import WordleGrid from './WordleGrid.svelte';
  import WordleKeyboard from './WordleKeyboard.svelte';
  import WordleTries from './WordleTries.svelte';
  import { triesHistogram } from './wordleTries';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { holdPopups } from '#lib/play/playing.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordDefinitions, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import IconHelp from '~icons/material-symbols/question-mark-rounded';
  import IconProgressActivity from '~icons/material-symbols/progress-activity';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import IconLength from '~icons/material-symbols/grid-view-rounded';
  import IconKey from '~icons/material-symbols/keyboard-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import { tick, untrack } from 'svelte';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';

  type Entry = { word: string; marks: WordleMark[] };
  type Labels = { title: string; empty: string; input: string; win: string; invalid: string; again: string };
  type TutorialRound = { target: string; warmup: string };

  const WORDLE_TUTORIAL_KEY = 'wordcircle-wordle-tutorial-v1';
  const tutorialRounds: Record<'de' | 'en', TutorialRound> = {
    de: { target: 'TASSE', warmup: 'TASES' },
    en: { target: 'TASTE', warmup: 'TATES' },
  };
  function isTutorialLanguage(value: string): value is 'de' | 'en' {
    return value === 'de' || value === 'en';
  }

  let {
    words,
    level,
    language,
    wordLength = 5,
    labels,
    practice = false,
    onGreen = () => {},
    onWin = () => {},
  }: {
    words: string[];
    level: string;
    language: string;
    wordLength?: number;
    labels: Labels;
    practice?: boolean;
    onGreen?: () => void;
    onWin?: (attempts: number) => void;
  } = $props();

  let target = $state('');
  let guess = $state('');
  let entries = $state<Entry[]>([]);
  let notice = $state('');
  let practiceActive = $state(untrack(() => practice));
  let practiceStep = $state(0);
  let loadingNextRound = $state(false);
  let explanationWord = $state<string | null>(null);
  // Briefly true after a rejected guess, so the current row shakes.
  let invalid = $state(false);
  let invalidTimer: ReturnType<typeof setTimeout> | undefined;
  // The row that was just checked flips tile by tile; restored rows show at once.
  let revealRow = $state(-1);
  // How many tries earlier words of this length took, read from the learning log when a word is solved.
  let history = $state.raw<number[] | null>(null);
  // Read out by screen readers after each checked row; the tiles alone would be five bare letters.
  let announcement = $state('');

  const keyLetters = $derived(layoutLetters(keyboardLayoutFor(language)));
  // Definitions and the revealed word are read in the learning language's direction.
  const direction = $derived(scriptDirection(language as Language));
  const candidates = $derived(typeableWords(fiveLetterWords(words, wordLength), keyLetters));
  const won = $derived(entries.some((entry) => entry.word === target));
  const maxAttempts = $derived(wordLength + 1);
  const exhausted = $derived(entries.length >= maxAttempts && !won);
  const keyboardMarks = $derived(keyboardMarksFrom(entries));
  // The HUD reads the round as it stands: distinct letters tried, and how many rows are left.
  const triedLetters = $derived(Object.keys(keyboardMarks));
  const lettersTried = $derived(triedLetters.length);
  // Lilith cheers along with the latest guess: the more green letters, the bigger her reaction.
  const lastGreens = $derived(entries.at(-1)?.marks.filter((mark) => mark === 'correct').length ?? 0);
  const lilithMood = $derived<Mood>(
    won ? 'happy' : exhausted ? 'sad' : lastGreens >= 3 ? 'surprised' : lastGreens >= 1 ? 'happy' : 'curious',
  );
  const tutorialRound = $derived(isTutorialLanguage(language) ? tutorialRounds[language] : null);
  const practiceExpectedWord = $derived(
    tutorialRound ? (practiceStep === 0 ? tutorialRound.warmup : tutorialRound.target) : '',
  );
  const practiceFinished = $derived(practiceStep >= 2);
  const practicePromptLabel = $derived(m.wordle_tutorial_prompt({}, { locale: settings.interfaceLocale }));
  const practiceCompleteLabel = $derived(m.wordle_tutorial_complete({}, { locale: settings.interfaceLocale }));
  const practiceContinueLabel = $derived(m.tutorial_start({}, { locale: settings.interfaceLocale }));
  // What the game announces after a guess is heard in the language being learnt.
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const alreadyTriedLabel = $derived(m.wordle_already_tried({}, learn));
  const tooShortLabel = $derived(m.wordle_too_short({}, learn));
  const markLabels = $derived<Record<WordleMark, string>>({
    correct: m.wordle_mark_correct({}, learn),
    present: m.wordle_mark_present({}, learn),
    absent: m.wordle_mark_absent({}, learn),
  });
  const noDefinitionLabel = $derived(m.wordle_no_definition({}, learn));
  const deleteLabel = $derived(m.wordle_delete({}, { locale: settings.interfaceLocale }));
  const revealLabel = $derived(m.wordle_reveal({}, learn));
  const solvedLabel = $derived(m.wordle_solved_in({ attempts: num(entries.length), max: num(maxAttempts) }, learn));
  const explanation = $derived(explanationWord ? wordInfo(explanationWord) : null);
  // Once a round is over, the answer is shown with its article and meaning, won or lost.
  const roundOver = $derived(won || exhausted);
  // The last row turns over and the word is read before anything pops up over them.
  $effect(() => {
    if (!roundOver) return holdPopups();
  });
  const answer = $derived(roundOver && target ? wordInfo(target) : null);
  // The result waits until the last row has finished turning over.
  const revealDelay = $derived(`${(wordLength - 1) * 110 + 460}ms`);
  // The HUD's spoken labels reuse the game's own texts where one already fits.
  const lengthLabel = $derived(`${m.wordle_length({}, { locale: settings.interfaceLocale })}: ${num(wordLength)}`);
  const triesLabel = $derived(won ? solvedLabel : `${num(entries.length)} / ${num(maxAttempts)}`);

  function wordInfo(word: string) {
    const key = language as keyof typeof wordDefinitions;
    const metadata = wordMetadata[key]?.[word];
    const spelling = metadata?.spelling ?? word;
    return {
      spelling,
      article: metadata?.article ?? '',
      definition: wordDefinitions[key]?.[word] ?? null,
      href: wiktionaryUrl(key, spelling),
    };
  }

  function describeRow(entry: Entry): string {
    return `${entry.word}: ${Array.from(entry.word)
      .map((letter, index) => `${letter} ${markLabels[entry.marks[index]!]}`)
      .join(', ')}`;
  }

  function start() {
    // `candidates` always has at least one word.
    target = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)]! : '';
    guess = '';
    entries = [];
    notice = '';
    explanationWord = null;
    invalid = false;
    revealRow = -1;
    history = null;
    announcement = '';
    if (typeof localStorage !== 'undefined') localStorage.removeItem(WORDLE_STATE_KEY);
  }

  async function continueRound() {
    if (loadingNextRound) return;
    loadingNextRound = true;
    // Yield once so the busy indicator is painted before the next round starts.
    await tick();
    start();
    loadingNextRound = false;
  }

  function restoreOrStart() {
    if (typeof localStorage === 'undefined' || candidates.length === 0) {
      start();
      return;
    }
    const saved = readWordleState(localStorage.getItem(WORDLE_STATE_KEY), { language, level, wordLength, candidates });
    if (!saved) {
      start();
      return;
    }
    target = saved.target;
    entries = saved.entries;
    guess = saved.guess;
    notice = '';
    invalid = false;
    revealRow = -1;
  }

  /** Rejects the current row: a shake, a short buzz and a reason. The letters stay so one can be fixed. */
  function reject(message: string) {
    notice = message;
    haptic('error');
    clearTimeout(invalidTimer);
    invalid = false;
    // Re-adding the class on the next frame restarts the shake for a repeated rejection.
    requestAnimationFrame(() => {
      invalid = true;
      invalidTimer = setTimeout(() => (invalid = false), 450);
    });
  }

  function submit() {
    const normalized = normalizePlayableWord(guess);
    if (won || exhausted) return;
    if (Array.from(normalized).length < wordLength) {
      reject(tooShortLabel);
      return;
    }
    if (entries.some((entry) => entry.word === normalized)) {
      reject(alreadyTriedLabel);
      return;
    }
    if (!isValidWordleGuess(candidates, normalized, wordLength)) {
      reject(labels.invalid);
      return;
    }
    const marks = evaluateWordleGuess(target, normalized) as WordleMark[];
    entries = [...entries, { word: normalized, marks }];
    revealRow = entries.length - 1;
    guess = '';
    if (marks.some((mark) => mark === 'correct')) onGreen();
    notice = '';
    const row = describeRow(entries[entries.length - 1]!);
    // A finished round goes into the learning log: solved or not, scored by the tries it took.
    const finished = normalized === target || entries.length >= maxAttempts;
    if (finished && !practiceActive)
      logAnswer(language, 'wordle', `WORDLE:${target}`, normalized === target, {
        level,
        score: normalized === target ? (maxAttempts + 1 - entries.length) / maxAttempts : 0,
      });
    if (normalized === target) {
      if (!practiceActive) {
        winCombo += 1;
        const solved = normalized;
        void readEvents().then((events) => {
          if (target === solved) history = triesHistogram(events, language, wordLength);
        });
      }
      announcement = `${row}. ${labels.win} ${solvedLabel}`;
      onWin(entries.length);
    } else if (entries.length >= maxAttempts) {
      if (!practiceActive) winCombo = 0;
      announcement = `${row}. ${revealLabel} ${target}`;
    } else announcement = row;
  }

  function press(letter: string) {
    if (won || exhausted) return;
    const nextGuess = Array.from(normalizePlayableWord(`${guess}${letter}`))
      .slice(0, wordLength)
      .join('');
    guess = nextGuess;
    if (Array.from(nextGuess).length === wordLength) submit();
    else notice = '';
  }

  function removeLetter() {
    guess = Array.from(guess).slice(0, -1).join('');
    notice = '';
  }

  // Typing on a physical keyboard: letters the layout has keys for, Backspace, and Enter to check a
  // full row again or move on to the next word once the round is over.
  function onKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const action = physicalKeyAction(event.key, keyLetters);
    if (!action) return;
    // A focused button handles its own Enter, except the on-screen keys, which would retype their letter.
    if (action.kind === 'enter' && target?.closest('button, a') && !target.closest('.wordle-key')) return;
    event.preventDefault();
    if (practiceActive) {
      if (action.kind === 'letters') for (const letter of Array.from(action.value)) practicePress(letter);
      else if (action.kind === 'remove') practiceRemoveLetter();
      else if (practiceFinished) finishPractice();
      return;
    }
    if (candidates.length === 0) return;
    if (action.kind === 'letters') for (const letter of Array.from(action.value)) press(letter);
    else if (action.kind === 'remove') removeLetter();
    else if (won || exhausted) void continueRound();
    else submit();
  }

  function practicePress(letter: string) {
    if (!tutorialRound || practiceFinished) return;
    const expectedLetter = practiceExpectedWord[guess.length];
    if (letter !== expectedLetter) return;
    const nextGuess = `${guess}${letter}`;
    guess = nextGuess;
    if (nextGuess.length === 5) {
      const marks = evaluateWordleGuess(tutorialRound.target, nextGuess) as WordleMark[];
      entries = [...entries, { word: nextGuess, marks }];
      revealRow = entries.length - 1;
      guess = '';
      practiceStep = practiceStep === 0 ? 1 : 2;
    }
  }

  function practiceRemoveLetter() {
    guess = Array.from(guess).slice(0, -1).join('');
  }

  function finishPractice() {
    if (typeof localStorage !== 'undefined') localStorage.setItem(WORDLE_TUTORIAL_KEY, 'complete');
    practiceActive = false;
  }

  $effect(() => {
    if (practiceActive && !tutorialRound) practiceActive = false;
  });

  // The round the board was last set up for. A finished round has already dropped its saved game,
  // so a new `words` list for the same language, level and length must not swap the word while the
  // answer is still on show; only a real change of round starts over.
  let roundKey = '';
  $effect(() => {
    words;
    candidates;
    const key = `${language}:${level}:${wordLength}`;
    if (practiceActive) return;
    const sameRound = key === roundKey;
    roundKey = key;
    if (sameRound && untrack(() => roundOver && target !== '')) return;
    untrack(() => restoreOrStart());
  });

  // A lost round's word goes on the story mode's practice list.
  let recordedLoss = '';
  let winCombo = $state(0);
  $effect(() => {
    if (!exhausted || practiceActive || !target || recordedLoss === target) return;
    recordedLoss = target;
    recordMissedWord(language, target);
  });

  // The game in progress survives leaving the page. A submitted guess and the end of a round are
  // written at once; letters typed into the current guess only half a second after typing stops,
  // and a pending write is flushed when the page is left or the tab is closed (pagehide).
  const SAVE_DELAY_MS = 500;
  let pendingSave: string | null = null;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  let savedEntries = -1;
  function flushSave() {
    clearTimeout(saveTimer);
    saveTimer = undefined;
    if (pendingSave === null) return;
    const snapshot = pendingSave;
    pendingSave = null;
    try {
      localStorage.setItem(WORDLE_STATE_KEY, snapshot);
    } catch {
      // Ignore quota or privacy-mode failures.
    }
  }
  $effect(() => {
    if (typeof localStorage === 'undefined') return;
    if (!target) return flushSave();
    if (won || exhausted) {
      clearTimeout(saveTimer);
      pendingSave = null;
      localStorage.removeItem(WORDLE_STATE_KEY);
      return;
    }
    pendingSave = writeWordleState({ language, level, target, entries, guess });
    clearTimeout(saveTimer);
    if (entries.length !== savedEntries) {
      savedEntries = entries.length;
      flushSave();
    } else {
      saveTimer = setTimeout(flushSave, SAVE_DELAY_MS);
    }
  });
  $effect(() => flushSave);
</script>

<svelte:window onkeydown={onKeydown} onpagehide={flushSave} />

<section class="wordle-world flex-1 min-h-0 overflow-x-hidden overflow-y-auto" aria-label={labels.title}>
  <div class="wordle-inner">
    <header class="wordle-head grid justify-items-center gap-2">
      <h1 class="sr-only">{labels.title}</h1>
      <div class="wordle-head-row flex flex-wrap items-center justify-center gap-[.6rem]">
        <Companion id="lilith" mood={practiceActive ? 'happy' : lilithMood} size="sm" />
        {#if !practiceActive}
          <div class="wordle-hud flex flex-wrap items-center justify-center gap-[.4rem]">
            <span class="wordle-chip" role="img" aria-label={lengthLabel}>
              <IconLength class="wordle-chip-icon" aria-hidden="true" />
              <b class="wordle-chip-value">{num(wordLength)}</b>
            </span>
            <span class="wordle-chip wordle-tries" role="img" aria-label={triesLabel}>
              {#each Array(maxAttempts) as _, index}
                <span
                  class="wordle-dot"
                  class:used={index < entries.length}
                  class:current={index === entries.length && !roundOver}
                ></span>
              {/each}
            </span>
            <span class="wordle-chip" role="img" aria-label={triedLetters.length ? triedLetters.join(' ') : '–'}>
              <IconKey class="wordle-chip-icon" aria-hidden="true" />
              <b class="wordle-chip-value">{num(lettersTried)}</b>
            </span>
          </div>
        {/if}
      </div>
    </header>

    {#if practiceActive && tutorialRound}
      <div class="wordle-play grid content-center justify-items-center gap-[.65rem] min-h-0">
        <div class="wordle-tray wordle-tray-practice">
          <WordleGrid
            rows={2}
            wordLength={5}
            {entries}
            currentGuess={practiceFinished ? '' : guess}
            {revealRow}
            ariaLabel={labels.title}
            playing={!practiceFinished}
            compact
            {language}
            {direction}
          />
        </div>
        {#if practiceFinished}
          <p class="wordle-prompt wordle-prompt-done m-0 text-center text-accent text-sm font-extrabold">
            {practiceCompleteLabel}
          </p>
          <button class="btn-play btn-play-go" onclick={finishPractice}>{practiceContinueLabel}</button>
        {:else}
          <p class="wordle-prompt m-0 text-center text-accent text-sm font-extrabold">
            {practicePromptLabel} <b>{practiceExpectedWord}</b>
          </p>
        {/if}
      </div>
      {#if !practiceFinished}
        <div class="wordle-keys grid">
          <WordleKeyboard
            {language}
            expectedLetter={practiceExpectedWord[guess.length]}
            ariaLabel={labels.input}
            onPress={practicePress}
            onRemove={practiceRemoveLetter}
          />
        </div>
      {/if}
    {:else if candidates.length === 0}
      <div
        class="wordle-empty note-play justify-self-center self-center max-w-[28rem] p-[1.25rem] text-center text-accent text-[.9rem] font-extrabold"
      >
        {labels.empty}
      </div>
    {:else}
      <div class="wordle-play grid content-center justify-items-center gap-[.65rem] min-h-0">
        <div class="wordle-tray">
          <span class="wordle-reg tl" aria-hidden="true"></span>
          <span class="wordle-reg tr" aria-hidden="true"></span>
          <span class="wordle-reg bl" aria-hidden="true"></span>
          <span class="wordle-reg br" aria-hidden="true"></span>
          {#if winCombo >= 2}
            {#key winCombo}
              <p class="wordle-combo" aria-live="polite">
                <IconFire class="wordle-combo-icon" aria-hidden="true" />
                {m.game_combo({ count: num(winCombo) }, { locale: settings.interfaceLocale })}
              </p>
            {/key}
          {/if}
          <WordleGrid
            rows={maxAttempts}
            {wordLength}
            {entries}
            currentGuess={guess}
            {invalid}
            {revealRow}
            {markLabels}
            playing={!roundOver}
            ariaLabel={labels.title}
            explainLabel={(word) => m.wordle_explain({ word }, { locale: settings.interfaceLocale })}
            onExplain={(word) => (explanationWord = explanationWord === word ? null : word)}
            {language}
            {direction}
          />
        </div>
        {#if explanation}<div
            class="note-play pop-in flex items-start gap-[.45rem] max-w-[min(100%,28rem)] p-[.55rem_.7rem] text-accent text-[.84rem] font-bold leading-[1.35]"
          >
            <IconHelp class="w-[.9rem] h-[.9rem] flex-none mt-[.05rem]" aria-hidden="true" /><span
              lang={language}
              dir={direction}
              >{explanation.definition ?? noDefinitionLabel}<a
                class="ms-1 font-extrabold underline underline-offset-2"
                href={explanation.href}
                target="_blank"
                rel="noreferrer">Wiktionary</a
              ></span
            >
          </div>{/if}
        <p
          class="wordle-notice min-h-4 m-0 text-center text-accent text-sm font-extrabold"
          role="status"
          aria-live="polite"
        >
          {notice}
        </p>
        <p class="sr-only" aria-live="polite">{announcement}</p>
      </div>

      <div class="wordle-keys grid">
        {#if answer}
          <div class="wordle-result" style:--reveal-delay={revealDelay}>
            <ConfettiBurst active={won} />
            <span class="wordle-seal" class:won class:lost={exhausted} aria-hidden="true">
              {#if won}<IconCheck />{:else}<IconClose />{/if}
            </span>
            <p class="wordle-result-kicker m-0 text-accent text-[.86rem] font-black tracking-[.02em]" class:won>
              {won ? `${labels.win} ${solvedLabel}` : revealLabel}
            </p>
            <p
              class="wordle-result-word m-0 font-['DM_Serif_Display'] text-[1.5rem] leading-[1.1]"
              lang={language}
              dir={direction}
            >
              {#if answer.article}<span class="wordle-result-article" dir={direction}>{answer.article}</span
                >{' '}{/if}{answer.spelling}
            </p>
            <p class="wordle-result-def m-0 text-[.84rem] font-bold leading-[1.35]" lang={language} dir={direction}>
              {answer.definition ?? noDefinitionLabel}<a
                class="ms-1 font-extrabold text-accent underline underline-offset-2"
                href={answer.href}
                target="_blank"
                rel="noreferrer">Wiktionary</a
              >
            </p>
            {#if history}<WordleTries counts={history} current={entries.length} />{/if}
            <button
              class="wordle-replay btn-play btn-play-go mt-[.35rem] disabled:cursor-wait disabled:opacity-80"
              onclick={continueRound}
              disabled={loadingNextRound}
              aria-busy={loadingNextRound}
            >
              {#if loadingNextRound}<IconProgressActivity
                  class="w-[1rem] h-[1rem] animate-[startup-spin_1s_linear_infinite] motion-reduce:animate-none"
                  aria-hidden="true"
                />{/if}
              <span>{labels.again}</span>
            </button>
          </div>
        {:else}
          <WordleKeyboard
            {language}
            marks={keyboardMarks}
            ariaLabel={labels.input}
            {markLabels}
            removeLabel={deleteLabel}
            onPress={press}
            onRemove={removeLetter}
          />
        {/if}
      </div>
    {/if}
  </div>
</section>

<style>
  /* The stage: a letterpress workshop. */
  .wordle-world {
    position: relative;
    container: wordle / size;
    background: linear-gradient(180deg, #f1e9d9, #fffdf7 72%);
  }
  :global(html.dark) .wordle-world {
    background: linear-gradient(180deg, #213a5d, #172a45);
  }
  .wordle-inner {
    /* What the sheet leaves for the rows once the head and the keys have their place. */
    --board-room: calc(100cqb - 27rem);
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-rows: auto 1fr auto;
    align-content: stretch;
    gap: var(--mode-gap);
    width: 100%;
    max-width: 38rem;
    min-height: 100%;
    margin-inline: auto;
    padding-block: var(--mode-pad-top) var(--mode-pad-bottom);
    padding-inline: var(--layout-gutter);
  }
  .wordle-head,
  .wordle-play,
  .wordle-keys {
    position: relative;
    z-index: 1;
  }
  .wordle-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.26rem;
    min-height: 1.9rem;
    padding: 0.14rem 0.5rem;
    border: 1.5px solid color-mix(in oklch, var(--text) 30%, transparent);
    border-radius: 10px 7px 10px 8px;
    background: color-mix(in oklch, var(--surface) 82%, transparent);
    box-shadow: 2px 2px 0 color-mix(in oklch, var(--text) 16%, transparent);
    color: var(--text);
    font-size: 0.78rem;
    font-weight: 900;
  }
  :global(html.dark) .wordle-chip {
    border-color: color-mix(in oklch, var(--text) 22%, transparent);
    box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.35);
  }
  :global(.wordle-chip-icon) {
    width: 0.95rem;
    height: 0.95rem;
    flex: none;
    color: color-mix(in oklch, var(--text) 60%, transparent);
  }
  .wordle-chip-value {
    font-variant-numeric: tabular-nums;
  }
  .wordle-tries {
    gap: 0.18rem;
    padding-inline: 0.45rem;
  }
  .wordle-dot {
    width: 0.42rem;
    height: 0.42rem;
    border: 1.5px solid color-mix(in oklch, var(--text) 38%, transparent);
    border-radius: 50%;
    background: transparent;
  }
  .wordle-dot.used {
    border-color: var(--color-success);
    background: var(--color-success);
    animation: wordle-dot-fill 0.32s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  .wordle-dot.current {
    border-color: var(--skill-play);
    background: color-mix(in oklch, var(--skill-play) 45%, transparent);
    animation: wordle-dot-pulse 1.8s ease-in-out infinite;
  }
  @keyframes wordle-dot-fill {
    from {
      scale: 0.3;
    }
  }
  @keyframes wordle-dot-pulse {
    50% {
      box-shadow: 0 0 0 3px color-mix(in oklch, var(--skill-play) 22%, transparent);
    }
  }

  /* The composing tray the board sits in, with printer's registration marks at its corners. */
  .wordle-tray {
    position: relative;
    padding: clamp(0.5rem, 2.4vw, 0.85rem) clamp(0.45rem, 2vw, 0.8rem);
    border: 2px solid color-mix(in oklch, var(--text) 22%, transparent);
    border-radius: 18px 12px 16px 13px;
    background: color-mix(in oklch, var(--surface) 62%, transparent);
    box-shadow:
      inset 0 0 0 1px color-mix(in oklch, var(--text) 8%, transparent),
      inset 0 6px 18px -12px rgba(23, 42, 69, 0.5),
      0 10px 26px -18px rgba(23, 42, 69, 0.55);
  }
  .wordle-tray-practice {
    padding: clamp(0.4rem, 2vw, 0.6rem);
  }
  .wordle-reg {
    position: absolute;
    width: 0.7rem;
    height: 0.7rem;
    border: 0 solid color-mix(in oklch, var(--text) 40%, transparent);
  }
  .wordle-reg.tl {
    top: 0.3rem;
    inset-inline-start: 0.3rem;
    border-top-width: 2px;
    border-inline-start-width: 2px;
  }
  .wordle-reg.tr {
    top: 0.3rem;
    inset-inline-end: 0.3rem;
    border-top-width: 2px;
    border-inline-end-width: 2px;
  }
  .wordle-reg.bl {
    bottom: 0.3rem;
    inset-inline-start: 0.3rem;
    border-bottom-width: 2px;
    border-inline-start-width: 2px;
  }
  .wordle-reg.br {
    bottom: 0.3rem;
    inset-inline-end: 0.3rem;
    border-bottom-width: 2px;
    border-inline-end-width: 2px;
  }

  .wordle-prompt-done {
    color: var(--color-success);
  }

  /* End of round: a printed result card with a stamped seal. */
  .wordle-result {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.28rem;
    max-width: min(100%, 28rem);
    padding: 0.85rem 1rem 0.9rem;
    text-align: center;
    border: 2px solid color-mix(in oklch, var(--text) 30%, transparent);
    border-radius: 16px 10px 14px 11px;
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--surface) 94%, transparent),
      color-mix(in oklch, var(--surface) 78%, transparent)
    );
    box-shadow:
      3px 3px 0 color-mix(in oklch, var(--text) 16%, transparent),
      0 14px 30px -20px rgba(23, 42, 69, 0.6);
    overflow: visible;
    animation: wordle-result 0.32s cubic-bezier(0.34, 1.3, 0.64, 1) backwards;
    animation-delay: var(--reveal-delay, 0ms);
  }
  .wordle-result::before {
    content: '';
    position: absolute;
    inset: 0.3rem;
    border: 1px dashed color-mix(in oklch, var(--text) 18%, transparent);
    border-radius: inherit;
    pointer-events: none;
  }
  .wordle-seal {
    position: relative;
    margin-top: -1.55rem;
    display: grid;
    place-items: center;
    width: 2.4rem;
    height: 2.4rem;
    border: 2px solid currentColor;
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: color-mix(in oklch, var(--surface) 92%, transparent);
    rotate: -10deg;
    animation: wordle-seal 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
    animation-delay: calc(var(--reveal-delay, 0ms) + 240ms);
  }
  .wordle-seal :global(svg) {
    width: 1.35rem;
    height: 1.35rem;
  }
  .wordle-seal.won {
    color: var(--color-success);
  }
  .wordle-seal.lost {
    color: var(--color-error);
  }
  .wordle-result-kicker.won {
    color: var(--color-success);
  }
  :global(html.dark) :is(.wordle-result-kicker, .wordle-seal).won {
    color: color-mix(in srgb, var(--color-success) 50%, #fffdf7);
  }
  .wordle-result-word {
    color: var(--text);
  }
  .wordle-result-article {
    color: color-mix(in oklch, var(--text) 55%, transparent);
    font-size: 1rem;
  }
  .wordle-result-def {
    color: color-mix(in oklch, var(--text) 78%, transparent);
  }

  /* The answer and the next-word button arrive once the last row has turned over. */
  @keyframes wordle-result {
    from {
      opacity: 0;
      translate: 0 0.4rem;
    }
  }
  @keyframes wordle-seal {
    from {
      opacity: 0;
      scale: 1.6;
      rotate: 6deg;
    }
  }
  /* A sticker on the tray's edge, so a combo never pushes the board down. */
  .wordle-combo {
    position: absolute;
    inset-block-start: -1rem;
    inset-inline-end: -0.5rem;
    z-index: 2;
    margin: 0;
    rotate: 4deg;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.28rem 0.75rem;
    border: 2px solid #d97706;
    border-radius: 999px;
    background: #fdeec2;
    color: #92400e;
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.02em;
    box-shadow: 2px 2px 0 rgba(146, 64, 14, 0.18);
    animation: combo-pop 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .wordle-combo :global(.wordle-combo-icon) {
    width: 1rem;
    height: 1rem;
    flex: none;
  }
  :global(html.dark) .wordle-combo {
    background: #3a3a44;
    color: #fcd34d;
    border-color: #f59e0b;
  }
  @keyframes combo-pop {
    0% {
      opacity: 0;
      transform: scale(0.7) translateY(0.3rem);
    }
    60% {
      transform: scale(1.08) translateY(-0.05rem);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .wordle-keys {
    justify-items: center;
  }
  .wordle-keys > :global(.wordle-keyboard) {
    width: 100%;
  }
  /* On a wide sheet the keyboard takes a little more vertical room. */
  @container wordle (min-width: 40rem) {
    .wordle-inner {
      --board-room: calc(100cqb - 31rem);
    }
  }
  /* A short landscape phone breaks the game into two columns: board left, keys right.
     A wider low window does the same once both columns have room. */
  @container wordle (min-width: 36rem) and (max-height: 28rem) {
    .wordle-inner {
      --board-room: calc(100cqb - 12.5rem);
      max-width: 56rem;
      grid-template-columns: auto minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      gap: 0.5rem clamp(1.2rem, 4cqi, 3rem);
      padding-block-end: max(0.35rem, env(safe-area-inset-bottom, 0px));
    }
    .wordle-head {
      grid-column: 1 / -1;
    }
    .wordle-keys {
      align-content: center;
    }
    .wordle-play {
      gap: 0.45rem;
    }
    .wordle-notice {
      min-height: 0;
    }
  }
  @container wordle (min-width: 48rem) and (max-height: 44rem) {
    .wordle-inner {
      --board-room: calc(100cqb - 12.5rem);
      max-width: 56rem;
      grid-template-columns: auto minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      gap: 0.5rem clamp(1.2rem, 4cqi, 3rem);
      padding-block-end: max(0.35rem, env(safe-area-inset-bottom, 0px));
    }
    .wordle-head {
      grid-column: 1 / -1;
    }
    .wordle-keys {
      align-content: center;
    }
    .wordle-play {
      gap: 0.45rem;
    }
    .wordle-notice {
      min-height: 0;
    }
  }
  /* A small phone keeps the end of a round on one screen without the chart. */
  @container wordle (max-width: 44rem) and (max-height: 43rem) {
    .wordle-result :global(.wordle-tries-chart) {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wordle-result,
    .wordle-seal,
    .wordle-combo,
    .wordle-dot.used,
    .wordle-dot.current {
      animation: none;
    }
  }
</style>
