<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { untrack } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { recordHangmanResult, unlockCosmetic } from '#lib/profile/cosmetics.svelte.js';
  import { groupGame, reportGroupScore } from '#lib/games/groupGame.svelte.js';
  import { hangmanScore } from '#lib/games/groupGameRules.js';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import RoundWords from '#lib/games/RoundWords.svelte';
  import SessionDots, { type DotState } from '#lib/learn/SessionDots.svelte';
  import IconHint from '~icons/material-symbols/lightbulb-rounded';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordDefinitions, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import { keyboardLayoutFor, type WordleMark } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { isModalOpen } from '#lib/app/modal.js';
  import WordleKeyboard from '#lib/wordle/WordleKeyboard.svelte';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import {
    HANGMAN_LIVES,
    HANGMAN_STATE_KEY,
    hangmanCandidates,
    isHangmanLost,
    isHangmanWon,
    letterFromKey,
    readHangmanState,
    writeHangmanState,
    wrongLetters,
  } from './hangman';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  /** Words in one round. */
  const ROUND = 5;
  const run = new PlayRun();
  let played = $state.raw<{ word: string; clean: boolean }[]>([]);
  let over = $state(false);
  /** Lilith whispered the meaning; the word is worth a bit less then. */
  let hinted = $state(false);
  /** Right letters in a row, each a note higher than the last. */
  let hitsInRow = 0;
  let target = $state('');
  let guessed = $state<string[]>([]);
  // The last guess's outcome, shown under the word and announced to screen readers.
  let notice = $state<{ text: string; tone: 'hit' | 'miss' | 'info' } | null>(null);
  let figure = $state<SVGSVGElement>();

  const locale = $derived(settings.interfaceLocale);
  // Feedback about the word is heard in the language being learnt.
  const learn = $derived(learnLocale(settings.lang));
  const layout = $derived(keyboardLayoutFor(language));
  // The word slots, the revealed word and its definition follow the learning language's direction.
  const direction = $derived(scriptDirection(language as Language));
  const candidates = $derived(hangmanCandidates(words, layout, language === 'zh' ? 2 : 4));
  const letters = $derived(Array.from(target));
  const guessedSet = $derived(new Set(guessed));
  const wrongGuesses = $derived(wrongLetters(target, guessed).length);
  const triesLeft = $derived(Math.max(0, HANGMAN_LIVES - wrongGuesses));
  const won = $derived(isHangmanWon(target, guessed));
  const lost = $derived(isHangmanLost(target, guessed));
  const finished = $derived(won || lost);
  const triesLabel = $derived(m.hangman_tries_left({ count: num(triesLeft) }, { locale }));
  const keyboardMarks = $derived.by(() => {
    const marks: Record<string, WordleMark> = {};
    for (const letter of guessed) marks[letter] = target.includes(letter) ? 'correct' : 'absent';
    return marks;
  });
  const wordLabel = $derived(
    m.hangman_word_label(
      {
        count: num(letters.length),
        pattern: letters
          .map((letter) => (guessedSet.has(letter) || finished ? letter : m.hangman_blank({}, { locale })))
          .join(', '),
      },
      { locale },
    ),
  );
  const definition = $derived(target ? (wordDefinitions[language as Language]?.[target] ?? '') : '');
  // A group compares its players' words, so nobody gets help there.
  const canHint = $derived(!finished && !hinted && definition !== '' && groupGame.session?.game !== 'hangman');
  const dots = $derived<DotState[]>(
    Array.from({ length: ROUND }, (_, at) =>
      at < played.length ? (played[at]!.clean ? 'right' : 'missed') : at === played.length ? 'current' : 'pending',
    ),
  );
  // The reveal: the word as it is written (with its article) and what it means.
  const revealSpelling = $derived(finished ? spokenWord(language as Language, target) : '');
  const revealHref = $derived(
    finished
      ? wiktionaryUrl(language as Language, wordMetadata[language as Language]?.[target]?.spelling ?? target)
      : '#',
  );
  const resultText = $derived(
    won
      ? wrongGuesses === 0
        ? m.hangman_win_perfect({}, { locale: learn })
        : m.hangman_win({}, { locale: learn })
      : lost
        ? m.hangman_lost({}, { locale: learn })
        : '',
  );
  // Lilith watches the letters: pleased by a hit, startled by a miss, worried when the figure is nearly done.
  const lastGuess = $derived(guessed.at(-1));
  const lilithMood = $derived<Mood>(
    won
      ? 'happy'
      : lost
        ? 'sad'
        : !lastGuess
          ? 'curious'
          : !target.includes(lastGuess)
            ? wrongGuesses >= 4
              ? 'sad'
              : 'surprised'
            : 'happy',
  );
  const lilithLine = $derived(
    won ? m.hangman_lilith_win({}, { locale: learn }) : lost ? m.hangman_lilith_lost({}, { locale: learn }) : '',
  );
  // How often a guessed letter occurs in the word, for the spoken label of its chip.
  function hitCount(letter: string): number {
    return letters.filter((candidate) => candidate === letter).length;
  }
  function chipLabel(letter: string): string {
    const count = hitCount(letter);
    return count > 0
      ? m.hangman_hit({ letter, count: num(count) }, { locale })
      : m.hangman_miss({ letter }, { locale });
  }
  // The figure's face is only a mood: worried when few tries are left, crossed out on a loss.
  const figureMood = $derived<'calm' | 'worried' | 'lost'>(lost ? 'lost' : triesLeft <= 2 ? 'worried' : 'calm');

  let recordedCompletion = '';
  function start() {
    // `candidates` always has at least one word.
    target = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)]! : '';
    guessed = [];
    notice = null;
    hinted = false;
    hitsInRow = 0;
    recordedCompletion = '';
  }

  function startRound() {
    run.restart();
    played = [];
    over = false;
    start();
  }

  function next() {
    if (played.length < ROUND) return start();
    run.finish(`hangman:${language}:${level}`);
    over = true;
  }

  function hint() {
    if (!canHint) return;
    hinted = true;
    haptic('tap');
  }

  // A reload or a trip to another mode picks the unfinished word back up instead of drawing a new one.
  function restoreOrStart() {
    run.restart();
    played = [];
    over = false;
    hinted = false;
    hitsInRow = 0;
    const saved =
      typeof localStorage === 'undefined'
        ? null
        : readHangmanState(localStorage.getItem(HANGMAN_STATE_KEY), { language, level, candidates, layout });
    if (!saved) return start();
    target = saved.target;
    guessed = saved.guessed;
    notice = null;
    recordedCompletion = '';
  }

  function shakeFigure() {
    if (!figure || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    figure.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-5px) rotate(-2deg)' },
        { transform: 'translateX(4px) rotate(1.5deg)' },
        { transform: 'translateX(-2px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 340, easing: 'ease-out' },
    );
  }

  function press(letter: string) {
    if (!target || finished) return;
    if (guessedSet.has(letter)) {
      notice = { text: m.hangman_repeat({ letter }, { locale: learn }), tone: 'info' };
      haptic('tap');
      return;
    }
    guessed = [...guessed, letter];
    const count = letters.filter((candidate) => candidate === letter).length;
    if (count > 0) {
      notice = { text: m.hangman_hit({ letter, count }, { locale: learn }), tone: 'hit' };
      hitsInRow += 1;
      if (!won) playComboSound(settings.sound, hitsInRow);
    } else {
      notice = { text: m.hangman_miss({ letter }, { locale: learn }), tone: 'miss' };
      hitsInRow = 0;
      if (!lost) playErrorSound(settings.sound, 'vocab');
      shakeFigure();
    }
  }
  // The shared keyboard always shows a delete key; a guessed letter cannot be taken back.
  function removeLetter() {}

  function onKeydown(event: KeyboardEvent) {
    // The tutorial or settings overlay above the round owns the keyboard while it is open.
    if (isModalOpen() || over) return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const element = event.target as HTMLElement | null;
    if (element?.closest('input, textarea, select, [contenteditable="true"]')) return;
    // Enter on a focused button or link is its own click; elsewhere it draws the next word.
    if (finished && event.key === 'Enter' && !element?.closest('button, a')) {
      event.preventDefault();
      next();
      return;
    }
    const letter = letterFromKey(event.key, layout);
    if (!letter) return;
    event.preventDefault();
    press(letter);
  }

  // A lost round's word goes on the story mode's practice list.
  let recordedLoss = '';
  $effect(() => {
    if (!lost || recordedLoss === target) return;
    recordedLoss = target;
    recordMissedWord(language, target);
  });

  // Every finished word - won or lost - is a completed hangman round for today's streak.
  $effect(() => {
    if (!finished || !target || recordedCompletion === target) return;
    recordedCompletion = target;
    logAnswer(language, 'hangman', `HANGMAN:${target}`, won);
    untrack(() => {
      const combo = run.answer(won ? (hinted ? 0.6 : 1) : 0);
      played = [...played, { word: target, clean: won && !hinted }];
      if (won) playComboSound(settings.sound, combo + 2);
    });
    void settings.recordStreak('hangman_completed');
    haptic(won ? 'win' : 'error');
    if (won && wrongGuesses === 0) unlockCosmetic('hangman');
    recordHangmanResult(won);
    if (won) void reportGroupScore('hangman', hangmanScore(triesLeft, target.length));
  });

  // Keep the unfinished round on the device; a finished one is cleared so the next visit draws a new word.
  $effect(() => {
    if (typeof localStorage === 'undefined' || !target) return;
    if (finished) localStorage.removeItem(HANGMAN_STATE_KEY);
    else localStorage.setItem(HANGMAN_STATE_KEY, writeHangmanState({ language, level, target, guessed }));
  });

  // A new language or level (or word list) starts over with a word from it.
  $effect(() => {
    language;
    level;
    candidates;
    untrack(restoreOrStart);
  });

  // The next step takes the focus from the keys, without scrolling the page.
  const takeFocus = (node: HTMLElement) => node.focus({ preventScroll: true });
</script>

<svelte:window onkeydown={onKeydown} />

<section
  class="hm-stage flex-1 min-h-0 grid overflow-x-hidden overflow-y-auto bg-[linear-gradient(180deg,rgba(237,228,213,.8),rgba(255,253,247,.65))] dark:bg-[linear-gradient(180deg,#213a5d,#172a45)]"
  aria-label={m.mode_hangman({}, { locale })}
>
  <h1 class="sr-only">{m.mode_hangman({}, { locale })}</h1>

  {#if candidates.length === 0}
    <div class="hm-empty note-play p-[1.25rem] text-accent text-[.9rem] font-extrabold text-center">
      {m.hangman_empty({}, { locale })}
    </div>
  {:else if over}
    <div class="hm-over">
      <RunResult {run} character="lilith">
        <RoundWords entries={played} {language} />
        {#snippet actions()}
          <button type="button" class="btn-play btn-play-go" onclick={startRound} {@attach takeFocus}
            >{m.run_again({}, { locale })}</button
          >
        {/snippet}
      </RunResult>
    </div>
  {:else}
    <header class="hm-top">
      <SessionDots {dots} label="{num(Math.min(played.length + 1, ROUND))} / {num(ROUND)}" />
      <RunHud {run} />
    </header>
    <div class="hm-theatre grid grid-cols-1 justify-items-center w-full max-w-5xl justify-self-center min-h-0">
      <!-- The wings are set dressing: a playbill on one side, a ticket and a spotlight on the other. -->
      <aside class="hm-wing hm-wing-left" aria-hidden="true">
        <div class="hm-playbill">
          <span class="hm-playbill-stars">★ ★ ★</span>
          <p class="hm-playbill-title">{m.mode_hangman({}, { locale })}</p>
          <span class="hm-playbill-rule"></span>
          <span class="hm-playbill-ornament">✦</span>
        </div>
      </aside>

      <div
        class="hm-panel panel-play w-[min(100%,34rem)] grid justify-items-center gap-3 pt-[.7rem] px-[.7rem] pb-[.9rem]"
      >
        <div
          class="hm-proscenium relative isolate grid justify-items-center items-end w-full overflow-hidden"
          class:hm-proscenium-won={won}
          class:hm-proscenium-lost={lost}
        >
          <svg class="hm-backdrop" viewBox="0 0 320 220" preserveAspectRatio="none" aria-hidden="true">
            <!-- back wall and the pool of spotlight on it -->
            <rect width="320" height="220" class="hm-wall" />
            <ellipse cx="160" cy="138" rx="104" ry="56" class="hm-glow" />
            <path d="M40 220V74q0-44 48-44h144q48 0 48 44v146" class="hm-arch" />
            <path d="M54 220V78q0-34 38-34h136q38 0 38 34v142" class="hm-arch-inner" />
            <!-- curtains: a pair of folds framing the stage, tied back with the play colour -->
            <path d="M0 0h86q-20 40-15 92t-23 128H0Z" class="hm-curtain" />
            <path d="M64 0q-10 52-8 100t-16 120M40 0q-8 60-4 108t-10 112" class="hm-curtain-fold" />
            <path d="M74 112q16 10 4 26" class="hm-tieback" />
            <path d="M320 0h-86q20 40 15 92t23 128h48Z" class="hm-curtain" />
            <path d="M256 0q10 52 8 100t16 120M280 0q8 60 4 108t10 112" class="hm-curtain-fold" />
            <path d="M246 112q-16 10-4 26" class="hm-tieback" />
            <!-- swag across the top -->
            <path d="M0 0h320v28q-80 28-160 0T0 28Z" class="hm-swag" />
            <path d="M0 28q80 28 160 0t160 0" class="hm-swag-trim" />
            <!-- stage floor -->
            <path d="M0 184h320v36H0Z" class="hm-floor" />
            <path d="M0 184h320" class="hm-floor-edge" />
            <path d="M52 220l9-36M112 220l4-36M168 220l-4-36M228 220l-9-36" class="hm-plank" />
            <!-- a few paper stars in the flies -->
            <path d="M116 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" class="hm-star" />
            <path d="M202 44l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" class="hm-star" />
            <path d="M178 76l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2Z" class="hm-star hm-star-small" />
          </svg>
          <span class="hm-spotlight" aria-hidden="true"></span>

          <!-- One flash per guess: warm for a hit, red for a miss. -->
          {#key guessed.length}
            <span
              class="hm-flash"
              class:hm-flash-hit={notice?.tone === 'hit'}
              class:hm-flash-miss={notice?.tone === 'miss'}
              aria-hidden="true"
            ></span>
          {/key}

          <div
            class="hm-actors relative z-[2] flex items-end justify-center gap-[clamp(.2rem,2vw,.8rem)] w-full pt-[clamp(.5rem,2vw,.9rem)] px-[clamp(.5rem,2vw,1rem)] pb-[1.35rem]"
          >
            <svg bind:this={figure} viewBox="0 0 120 140" class="hm-figure flex-none" fill="none" aria-hidden="true">
              <ellipse cx="54" cy="134" rx="46" ry="4" class="hm-ground" />
              <!-- gallows: inked wood with a little grain -->
              <g class="hm-gallows">
                <line x1="8" y1="132" x2="76" y2="132" stroke-width="6" stroke-linecap="round" />
                <line x1="28" y1="132" x2="28" y2="10" stroke-width="6" stroke-linecap="round" />
                <line x1="25" y1="10" x2="87" y2="10" stroke-width="6" stroke-linecap="round" />
                <path d="M28 24l10-10" class="hm-grain" />
                <path d="M32 118q3-14 0-26M24 84q-3 12 0 22M40 10q10-3 20 0" class="hm-grain" />
              </g>
              <!-- rope and figure swing together from the beam -->
              <g class="hm-swing">
                <line x1="86" y1="10" x2="86" y2="25" class="hm-rope" stroke-width="3" stroke-linecap="round" />
                <circle cx="86" cy="25" r="2.6" class="hm-rope-knot" />
                <!-- figure: each wrong letter draws one more stroke -->
                {#if wrongGuesses >= 1}
                  <circle class="hm-part stroke-error" cx="86" cy="38" r="13" stroke-width="4.5" pathLength="1" />
                  <g>
                    {#if figureMood === 'lost'}
                      <path d="M79 34l6 6M85 34l-6 6M88 34l6 6M94 34l-6 6" class="hm-face-mark" />
                      <path d="M81 46q5-4 10 0" class="hm-face-mark" />
                    {:else if figureMood === 'worried'}
                      <circle cx="81.5" cy="36" r="1.6" class="hm-face-dot" />
                      <circle cx="90.5" cy="36" r="1.6" class="hm-face-dot" />
                      <ellipse cx="86" cy="45" rx="3" ry="2.2" class="hm-face-mark" />
                    {:else}
                      <circle cx="81.5" cy="36" r="1.6" class="hm-face-dot" />
                      <circle cx="90.5" cy="36" r="1.6" class="hm-face-dot" />
                      <path d="M82 44h8" class="hm-face-mark" />
                    {/if}
                  </g>
                {/if}
                {#if wrongGuesses >= 2}
                  <line
                    class="hm-part stroke-error"
                    x1="86"
                    y1="51"
                    x2="86"
                    y2="90"
                    stroke-width="4.5"
                    stroke-linecap="round"
                    pathLength="1"
                  />
                  <!-- a puppet's bow tie at the neck -->
                  <path d="M86 55l-5-3v6Zm0 0l5-3v6Z" class="hm-bow" />
                {/if}
                {#if wrongGuesses >= 3}<line
                    class="hm-part stroke-error"
                    x1="86"
                    y1="62"
                    x2="66"
                    y2="78"
                    stroke-width="4.5"
                    stroke-linecap="round"
                    pathLength="1"
                  />{/if}
                {#if wrongGuesses >= 4}<line
                    class="hm-part stroke-error"
                    x1="86"
                    y1="62"
                    x2="106"
                    y2="78"
                    stroke-width="4.5"
                    stroke-linecap="round"
                    pathLength="1"
                  />{/if}
                {#if wrongGuesses >= 5}<line
                    class="hm-part stroke-error"
                    x1="86"
                    y1="90"
                    x2="68"
                    y2="118"
                    stroke-width="4.5"
                    stroke-linecap="round"
                    pathLength="1"
                  />{/if}
                {#if wrongGuesses >= 6}<line
                    class="hm-part stroke-error"
                    x1="86"
                    y1="90"
                    x2="104"
                    y2="118"
                    stroke-width="4.5"
                    stroke-linecap="round"
                    pathLength="1"
                  />{/if}
                <!-- paper joints, only where a limb already is -->
                {#if wrongGuesses >= 2}<circle cx="86" cy="62" r="2.4" class="hm-joint" />{/if}
                {#if wrongGuesses >= 5}<circle cx="68" cy="118" r="2.4" class="hm-joint" />{/if}
                {#if wrongGuesses >= 6}<circle cx="104" cy="118" r="2.4" class="hm-joint" />{/if}
              </g>
            </svg>
            <div class="hm-audience">
              <Companion id="lilith" mood={lilithMood} line={lilithLine} />
            </div>
          </div>

          <!-- footlights: one goes dark for every wrong letter -->
          <div
            class="hm-footlights absolute bottom-[.42rem] left-1/2 z-[2] flex gap-[.45rem] -translate-x-1/2"
            aria-hidden="true"
          >
            {#each Array(HANGMAN_LIVES) as _, index}
              <span class="hm-footlight" class:hm-footlight-out={index >= triesLeft}></span>
            {/each}
          </div>
        </div>

        <div class="hm-board grid justify-items-center gap-[.6rem] w-full px-[clamp(.15rem,1.5vw,.5rem)]">
          <div
            class="hm-slots flex flex-wrap justify-center gap-[clamp(.22rem,1.2vw,.38rem)]"
            role="img"
            aria-label={wordLabel}
            dir={direction}
            style:--count={letters.length}
          >
            {#each letters as letter, index (index)}
              {@const shown = guessedSet.has(letter)}
              <span class="hm-slot" class:hm-slot-missed={lost && !shown} class:hm-slot-won={won}>
                {#if shown || lost}<span class="hm-letter" lang={language}>{letter}</span>{/if}
              </span>
            {/each}
          </div>

          {#if hinted && !finished}<p class="hm-clue" lang={language} dir={direction}>{definition}</p>{/if}

          <p class="hm-notice min-h-[1.1rem] m-0 text-center text-sm font-extrabold" aria-live="polite">
            {#if !finished && notice}
              {#key notice.text}<span class="hm-notice-text hm-notice-{notice.tone}">{notice.text}</span>{/key}
            {/if}
          </p>

          <div class="hm-hud flex flex-wrap items-center justify-center gap-[.4rem] w-full">
            <span class="hm-hud-cell hm-hud-tries" role="img" aria-label={triesLabel}>
              <svg class="hm-hud-icon" viewBox="0 0 24 24" aria-hidden="true"
                ><path
                  d="M12 20.2S3.8 15.4 2.2 10.6C1.1 7.4 3.2 4.6 6.2 4.6c1.8 0 3.2 1 3.8 2.2.6-1.2 2-2.2 3.8-2.2 3 0 5.1 2.8 4 6-1.6 4.8-9.8 9.6-9.8 9.6Z"
                /></svg
              >
              <b class="hm-hud-count" aria-hidden="true">{triesLeft}</b>
            </span>
            <span class="hm-hud-cell hm-hud-guesses">
              {#each guessed as letter (letter)}
                <span
                  class="hm-chip"
                  class:hm-chip-hit={target.includes(letter)}
                  role="img"
                  aria-label={chipLabel(letter)}>{letter}</span
                >
              {:else}
                <span class="hm-hud-idle" aria-hidden="true">· · ·</span>
              {/each}
            </span>
            {#if canHint}
              <button type="button" class="btn-play btn-play-sun btn-play-sm hm-hint" onclick={hint}
                ><IconHint aria-hidden="true" />{m.idle_hint({}, { locale })}</button
              >
            {/if}
          </div>
        </div>
      </div>

      <aside class="hm-wing hm-wing-right" aria-hidden="true">
        <div class="hm-ticket">
          <span class="hm-ticket-hole"></span>
          <span class="hm-ticket-star">★</span>
          <span class="hm-ticket-rule"></span>
          <svg class="hm-ticket-mask" viewBox="0 0 64 64"
            ><path
              d="M10 20c0-4 3-7 7-7h30c4 0 7 3 7 7v10c-4 0-6 2-6 5s2 5 6 5v10c0 4-3 7-7 7H17c-4 0-7-3-7-7V40c4 0 6-2 6-5s-2-5-6-5Z"
            /><circle cx="24" cy="27" r="2.6" class="hm-ticket-eye" /><circle
              cx="40"
              cy="27"
              r="2.6"
              class="hm-ticket-eye"
            /><path d="M24 39q8 6 16 0" class="hm-ticket-smile" /></svg
          >
          <span class="hm-ticket-rule"></span>
          <span class="hm-ticket-star hm-ticket-star-small">★</span>
        </div>
      </aside>
    </div>

    <!-- The end of a word takes the place of the keys, so it is always on the screen. -->
    <div class="hm-keys">
      {#if finished}
        <div class="hm-reveal" class:hm-reveal-won={won} class:hm-reveal-lost={lost} role="status">
          <ConfettiBurst active={won} />
          <p class="hm-reveal-result" class:text-success={won} class:text-error={lost}>{resultText}</p>
          <p class="hm-reveal-word" lang={language} dir={direction}>{revealSpelling}</p>
          {#if definition}<p class="hm-reveal-def" lang={language} dir={direction}>{definition}</p>{/if}
          <div class="hm-reveal-actions flex flex-wrap items-center justify-center gap-[.6rem] mt-[.2rem]">
            <a class="hm-reveal-link" href={revealHref} target="_blank" rel="noreferrer">Wiktionary</a>
            <button class="btn-play btn-play-go" onclick={next} {@attach takeFocus}
              >{played.length < ROUND ? m.hangman_new_word({}, { locale }) : m.tutorial_next({}, { locale })}</button
            >
          </div>
        </div>
      {:else}
        <WordleKeyboard
          {language}
          marks={keyboardMarks}
          ariaLabel={m.hangman_keyboard({}, { locale })}
          onPress={press}
          onRemove={removeLetter}
          showRemove={false}
        />
      {/if}
    </div>
  {/if}
</section>

<style>
  /* ---- palette of the theatre --------------------------------------------------------------
     The scenery keeps the app's paper-and-ink look; the play colour is the small accent (tie-backs,
     trim, ticket ink). Dark mode repaints the same shapes instead of inverting them. */
  .hm-stage {
    --hm-wall: #fff8ea;
    --hm-wall-2: #f3e8d2;
    --hm-curtain: #b5643c;
    --hm-curtain-dark: #8a4527;
    --hm-arch: #172a45;
    --hm-wood: #172a45;
    --hm-floor: #e6d9c2;
    --hm-floor-edge: rgba(23, 42, 69, .55);
    --hm-glow: rgba(230, 165, 39, .3);
    --hm-star: #e6a527;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(min-content, 1fr) auto;
    gap: var(--mode-gap);
    padding-block: var(--mode-pad-top) var(--mode-pad-bottom);
    padding-inline: var(--layout-gutter);
  }
  .hm-empty {
    grid-row: 1 / -1;
    place-self: center;
    width: min(100%, 28rem);
  }
  .hm-over {
    grid-row: 1 / -1;
    display: grid;
    justify-items: center;
    align-content: center;
    padding-block: 0.5rem;
  }
  .hm-top {
    display: grid;
    gap: 0.55rem;
    justify-items: center;
  }
  /* The stage grows into whatever the word and the keys leave free. */
  .hm-panel {
    grid-template-rows: minmax(8.5rem, 1fr) auto;
    max-height: 36rem;
    align-self: center;
    height: 100%;
  }
  .hm-keys {
    display: grid;
    align-items: center;
    justify-items: center;
    justify-self: center;
    width: 100%;
    max-width: 34rem;
    min-height: 10.5rem;
  }
  .hm-keys > :global(.wordle-keyboard) {
    width: 100%;
  }
  :global(html.dark) .hm-stage {
    --hm-wall: #24466d;
    --hm-wall-2: #1b3354;
    --hm-curtain: #8a4527;
    --hm-curtain-dark: #5f2f1b;
    --hm-arch: #0b1626;
    --hm-wood: #f0e2c8;
    --hm-floor: #172a45;
    --hm-floor-edge: rgba(255, 253, 247, .35);
    --hm-glow: rgba(230, 165, 39, .22);
  }

  /* ---- the three-part stage: wings, play panel, wings --------------------------------------- */
  /* Below a wide desktop there is no room for the wings; the panel takes the whole width. */
  .hm-wing {
    display: none;
  }

  /* ---- proscenium: the framed stage the figure plays on ------------------------------------- */
  .hm-proscenium {
    container-type: size;
    border: 2px solid var(--hm-arch);
    border-radius: 18px 11px 16px 12px / 12px 16px 11px 18px;
    background: linear-gradient(180deg, var(--hm-wall), var(--hm-wall-2));
    box-shadow:
      inset 0 0 0 3px rgba(255, 253, 247, 0.45),
      inset 0 -14px 24px rgba(23, 42, 69, 0.12);
  }
  :global(html.dark) .hm-proscenium {
    box-shadow:
      inset 0 0 0 3px rgba(255, 253, 247, 0.08),
      inset 0 -14px 24px rgba(0, 0, 0, 0.3);
  }
  .hm-backdrop {
    position: absolute;
    inset: 0;
    z-index: -2;
    width: 100%;
    height: 100%;
  }
  .hm-wall {
    fill: var(--hm-wall);
  }
  .hm-glow {
    fill: var(--hm-glow);
  }
  .hm-arch {
    fill: none;
    stroke: var(--hm-arch);
    stroke-width: 3;
    opacity: 0.55;
  }
  .hm-arch-inner {
    fill: none;
    stroke: var(--hm-arch);
    stroke-width: 1;
    opacity: 0.22;
  }
  .hm-curtain {
    fill: var(--hm-curtain);
  }
  .hm-curtain-fold {
    fill: none;
    stroke: var(--hm-curtain-dark);
    stroke-width: 3;
    opacity: 0.45;
  }
  .hm-tieback {
    fill: none;
    stroke: var(--skill-play);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .hm-swag {
    fill: var(--hm-curtain);
    opacity: 0.92;
  }
  .hm-swag-trim {
    fill: none;
    stroke: var(--hm-curtain-dark);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .hm-floor {
    fill: var(--hm-floor);
  }
  .hm-floor-edge {
    stroke: var(--hm-floor-edge);
    stroke-width: 2;
  }
  .hm-plank {
    stroke: var(--hm-arch);
    stroke-width: 1.4;
    opacity: 0.25;
  }
  .hm-star {
    fill: var(--hm-star);
    opacity: 0.8;
  }
  .hm-star-small {
    opacity: 0.5;
  }

  /* A warm cone from above, so the actors stand in a pool of light. */
  .hm-spotlight {
    position: absolute;
    inset: -8% -10% auto;
    z-index: -1;
    height: 78%;
    background: radial-gradient(
      50% 70% at 50% 0%,
      rgba(255, 232, 160, 0.55),
      rgba(255, 232, 160, 0.12) 55%,
      transparent 75%
    );
    clip-path: polygon(42% 0, 58% 0, 86% 100%, 14% 100%);
    mix-blend-mode: screen;
    pointer-events: none;
    transition:
      opacity 0.4s ease,
      filter 0.4s ease;
  }
  :global(html.dark) .hm-spotlight {
    background: radial-gradient(
      50% 70% at 50% 0%,
      rgba(255, 232, 160, 0.34),
      rgba(255, 232, 160, 0.07) 55%,
      transparent 75%
    );
  }
  /* The light comes up on a win and drops on a loss - a small piece of stage drama. */
  .hm-proscenium-won .hm-spotlight {
    opacity: 1;
    filter: saturate(1.2);
  }
  .hm-proscenium-lost .hm-spotlight {
    opacity: 0.35;
    filter: grayscale(0.4);
  }

  .hm-flash {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0;
  }
  .hm-flash-hit {
    background: radial-gradient(circle at 50% 32%, rgba(230, 165, 39, 0.55), transparent 68%);
    animation: hm-flash 0.55s ease-out both;
  }
  .hm-flash-miss {
    background: radial-gradient(circle at 50% 55%, rgba(181, 68, 66, 0.45), transparent 70%);
    animation: hm-flash 0.45s ease-out both;
  }
  @keyframes hm-flash {
    0% {
      opacity: 0;
    }
    22% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }

  .hm-figure {
    width: auto;
    height: min(74cqb, 62cqi);
    aspect-ratio: 120 / 140;
  }
  .hm-audience {
    min-width: 0;
    padding-bottom: 0.2rem;
  }
  /* Lilith shares the small stage, so her bubble may not run into the curtains. */
  .hm-audience :global(.companion) {
    min-width: 0;
  }
  .hm-audience :global(.companion-bubble) {
    max-width: min(11rem, 40vw);
  }
  .hm-audience :global(.companion-character) {
    width: clamp(2.6rem, 25cqb, 5.2rem);
    height: clamp(3.2rem, 31cqb, 6.4rem);
  }
  /* A phone's stage has no room beside her: she speaks above her head. */
  @container (max-width: 30rem) {
    .hm-audience :global(.companion) {
      flex-direction: column-reverse;
      align-items: center;
    }
    .hm-audience :global(.companion-bubble) {
      max-width: 100%;
      margin-bottom: 0;
      border-end-start-radius: 0.9rem;
      text-align: center;
    }
  }

  .hm-ground {
    fill: rgba(23, 42, 69, 0.16);
  }
  :global(html.dark) .hm-ground {
    fill: rgba(0, 0, 0, 0.28);
  }
  .hm-gallows line {
    stroke: var(--hm-wood);
  }
  .hm-grain {
    stroke: var(--hm-wood);
    stroke-width: 1.2;
    stroke-linecap: round;
    opacity: 0.35;
  }
  .hm-rope {
    stroke: #a4752b;
  }
  .hm-rope-knot {
    fill: #a4752b;
  }
  :global(html.dark) .hm-rope {
    stroke: #d9a24a;
  }
  :global(html.dark) .hm-rope-knot {
    fill: #d9a24a;
  }
  .hm-swing {
    transform-origin: 86px 10px;
    animation: hm-sway 5.5s ease-in-out infinite alternate;
  }
  @keyframes hm-sway {
    from {
      transform: rotate(-0.8deg);
    }
    to {
      transform: rotate(0.9deg);
    }
  }
  .hm-bow {
    fill: var(--color-primary);
  }
  .hm-joint {
    fill: #fffdf7;
    stroke: var(--hm-arch);
    stroke-width: 1.4;
  }
  .hm-face-dot {
    fill: var(--hm-arch);
  }
  .hm-face-mark {
    stroke: var(--hm-arch);
    stroke-width: 1.6;
    stroke-linecap: round;
    fill: none;
  }
  :global(html.dark) .hm-joint {
    fill: #213a5d;
  }

  /* Each new stroke of the figure is drawn in, rather than popping up. */
  .hm-part {
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
    animation: hm-draw 0.38s cubic-bezier(0.4, 0, 0.2, 1) both;
  }
  @keyframes hm-draw {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }

  .hm-footlight {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50% 50% 40% 40%;
    background: radial-gradient(circle at 50% 35%, #fff2c4, var(--sun) 55%, #b8791a);
    box-shadow: 0 0 7px 2px rgba(230, 165, 39, 0.5);
    transition:
      opacity 0.3s ease,
      box-shadow 0.3s ease,
      background 0.3s ease,
      transform 0.3s ease;
  }
  .hm-footlight-out {
    background: rgba(23, 42, 69, 0.28);
    box-shadow: none;
    opacity: 0.7;
    transform: scale(0.78);
  }
  :global(html.dark) .hm-footlight-out {
    background: rgba(255, 253, 247, 0.22);
  }

  /* ---- board: slots, notice, HUD, reveal ---------------------------------------------------- */
  /* Carved tiles rather than bare underlines: paper, a bevel and a nail at the top corner. */
  .hm-board {
    container-type: inline-size;
  }
  .hm-slots {
    font-size: clamp(1.1rem, calc((100cqi - (var(--count) - 1) * 0.36rem) / var(--count) / 1.14), 2.7rem);
  }
  .hm-clue {
    margin: 0;
    max-width: 26rem;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.35;
    text-align: center;
    text-wrap: balance;
    animation: hm-pop 0.3s var(--ease-spring) both;
  }
  .hm-slot {
    position: relative;
    display: grid;
    place-items: end center;
    width: 1.12em;
    height: 1.34em;
    padding-bottom: 0.07em;
    border: 1.5px solid rgba(23, 42, 69, 0.38);
    border-bottom: 3px solid rgba(23, 42, 69, 0.62);
    border-radius: 0.18em 0.14em 0.16em 0.12em;
    background: linear-gradient(180deg, #fffdf7, color-mix(in oklch, var(--paper-2) 72%, #fffdf7));
    box-shadow:
      inset 0 2px 0 rgba(255, 255, 255, 0.85),
      inset 0 -3px 5px rgba(23, 42, 69, 0.1),
      0 2px 0 rgba(23, 42, 69, 0.12);
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    line-height: 1;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s var(--ease-spring);
  }
  .hm-slot::before {
    content: '';
    position: absolute;
    inset-block-start: 0.16em;
    inset-inline-start: 0.2em;
    width: 0.16em;
    height: 0.16em;
    border-radius: 50%;
    background: rgba(23, 42, 69, 0.2);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
  }
  .hm-letter {
    display: block;
    animation: hm-pop 0.26s cubic-bezier(0.34, 1.4, 0.64, 1) both;
  }
  .hm-slot-won {
    border-color: var(--color-success);
    border-bottom-color: var(--color-success);
    box-shadow:
      inset 0 2px 0 rgba(255, 255, 255, 0.7),
      0 0 0 2px color-mix(in oklch, var(--color-success) 20%, transparent),
      0 2px 0 rgba(52, 130, 77, 0.2);
  }
  .hm-slot-won .hm-letter {
    animation: hm-stamp 0.4s var(--ease-spring) both;
  }
  .hm-slot-missed {
    color: var(--color-error);
    border-color: var(--color-error);
    border-bottom-color: var(--color-error);
  }
  @keyframes hm-pop {
    from {
      transform: translateY(0.25em) scale(0.6);
      opacity: 0;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
  @keyframes hm-stamp {
    0% {
      transform: scale(1.35) rotate(-4deg);
    }
    60% {
      transform: scale(0.94) rotate(1deg);
    }
    100% {
      transform: none;
    }
  }
  /* On the dark stage the tiles turn into dark ivory instead of glaring paper. */
  :global(html.dark) .hm-slot {
    background: linear-gradient(180deg, #2b4a73, #213a5d);
    border-color: rgba(255, 253, 247, 0.35);
    border-bottom-color: rgba(255, 253, 247, 0.6);
    box-shadow:
      inset 0 2px 0 rgba(255, 255, 255, 0.12),
      inset 0 -3px 5px rgba(0, 0, 0, 0.3),
      0 2px 0 rgba(0, 0, 0, 0.25);
    color: #fffdf7;
  }
  :global(html.dark) .hm-slot::before {
    background: rgba(255, 253, 247, 0.25);
  }
  :global(html.dark) .hm-slot-won {
    border-color: #7fc08f;
    border-bottom-color: #7fc08f;
  }
  :global(html.dark) .hm-slot-missed {
    color: #f08a80;
    border-color: #f08a80;
    border-bottom-color: #f08a80;
  }
  :global(html.dark) .hm-notice-hit {
    color: #7fc08f;
  }
  :global(html.dark) .hm-notice-miss {
    color: #f08a80;
  }
  :global(html.dark) .hm-hud-tries {
    color: #f08a80;
  }

  .hm-notice-text {
    display: inline-block;
  }
  .hm-notice-hit {
    color: var(--color-success);
    animation: hm-notice-hit 0.38s var(--ease-spring) both;
  }
  .hm-notice-miss {
    color: var(--color-error);
    animation: hm-notice-miss 0.38s ease both;
  }
  .hm-notice-info {
    color: var(--color-base-content);
  }
  @keyframes hm-notice-hit {
    from {
      transform: translateY(0.25rem) scale(0.86);
      opacity: 0;
    }
  }
  @keyframes hm-notice-miss {
    20% {
      transform: translateX(-4px);
    }
    50% {
      transform: translateX(3px);
    }
    80% {
      transform: translateX(-1px);
    }
  }

  .hm-hud-cell {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    min-height: 1.65rem;
    padding: 0.15rem 0.5rem;
    border: 1.5px solid color-mix(in oklch, var(--hm-arch) 28%, transparent);
    border-radius: 999px;
    background: color-mix(in oklch, var(--hm-wall) 70%, transparent);
    color: var(--color-base-content);
    font-size: 0.78rem;
    font-weight: 900;
  }
  :global(html.dark) .hm-hud-cell {
    background: rgba(255, 253, 247, 0.06);
    border-color: rgba(255, 253, 247, 0.2);
  }
  .hm-hud-tries {
    color: var(--color-error);
  }
  .hm-hud-icon {
    width: 1rem;
    height: 1rem;
    flex: none;
    fill: currentColor;
  }
  .hm-hud-count {
    font-size: 0.9rem;
    line-height: 1;
  }
  .hm-hud-guesses {
    flex-wrap: wrap;
    gap: 0.18rem;
    padding: 0.18rem 0.35rem;
    border-style: dashed;
  }
  .hm-hud-idle {
    color: color-mix(in oklch, var(--color-base-content) 35%, transparent);
    letter-spacing: 0.1em;
  }
  .hm-chip {
    display: grid;
    place-items: center;
    width: 1.32rem;
    height: 1.32rem;
    border-radius: 6px 4px 6px 5px;
    background: #69727a;
    color: #fffdf7;
    font-size: 0.74rem;
    font-weight: 900;
    line-height: 1;
    animation: hm-chip-in 0.3s var(--ease-spring) both;
  }
  .hm-chip-hit {
    background: var(--color-success);
  }
  @keyframes hm-chip-in {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }

  /* ---- curtain call: the round-end card ---------------------------------------------------- */
  .hm-reveal {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    width: min(100%, 30rem);
    padding: 0.8rem 0.7rem 0.75rem;
    overflow: visible;
    border: 2px dashed color-mix(in oklch, var(--hm-arch) 30%, transparent);
    border-radius: 14px 10px 14px 10px / 10px 14px 10px 14px;
    background: color-mix(in srgb, var(--sun) 9%, var(--surface));
    text-align: center;
    animation: hm-curtain-call 0.5s var(--ease-spring) both;
  }
  .hm-reveal-won {
    border-color: color-mix(in oklch, var(--color-success) 45%, transparent);
  }
  .hm-reveal-lost {
    border-color: color-mix(in oklch, var(--color-error) 40%, transparent);
  }
  @keyframes hm-curtain-call {
    from {
      transform: translateY(0.6rem) scale(0.96);
      opacity: 0;
    }
  }

  .hm-reveal-result {
    margin: 0;
    display: inline-block;
    padding: 0.16rem 0.8rem;
    border: 2px solid currentColor;
    border-radius: 999px;
    background: #fffdf7;
    font-size: 0.9rem;
    font-weight: 900;
    transform: rotate(-1.4deg);
  }
  :global(html.dark) .hm-reveal-result {
    background: #213a5d;
  }
  .hm-reveal-word {
    margin: 0;
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: 1.4rem;
    line-height: 1.15;
  }
  .hm-reveal-def {
    margin: 0;
    max-width: 22rem;
    color: color-mix(in oklch, var(--color-base-content) 72%, transparent);
    font-size: 0.875rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .hm-reveal-link {
    color: var(--color-accent);
    font-size: 0.84rem;
    font-weight: 800;
    text-underline-offset: 2px;
  }
  .hm-reveal-link:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 3px;
    border-radius: 4px;
  }

  /* ---- wings -------------------------------------------------------------------------------- */
  .hm-playbill {
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    /* The paper caps the wing column well below 14rem, so a fixed width would be clipped. */
    width: min(14rem, 100%);
    padding: 1.5rem 1rem 1.7rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 14px 9px 13px 10px / 10px 13px 9px 14px;
    background: #fffdf7;
    box-shadow: 5px 6px 0 rgba(23, 42, 69, 0.16);
    color: #172a45;
    transform: rotate(-2.5deg);
  }
  :global(html.dark) .hm-playbill {
    background: #213a5d;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.4);
    box-shadow: 5px 6px 0 rgba(0, 0, 0, 0.28);
  }
  .hm-playbill-stars {
    color: var(--sun);
    font-size: 0.9rem;
    letter-spacing: 0.35em;
  }
  .hm-playbill-title {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: 1.5rem;
    line-height: 1.1;
    text-align: center;
  }
  .hm-playbill-rule {
    width: 80%;
    height: 2px;
    background: currentColor;
    opacity: 0.35;
  }
  .hm-playbill-ornament {
    color: var(--skill-play);
    font-size: 1.2rem;
  }

  .hm-ticket {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.45rem;
    width: min(10.5rem, 100%);
    padding: 1.4rem 1rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 10px;
    background: linear-gradient(180deg, #fff7dd, #fffdf7);
    box-shadow: 5px 6px 0 rgba(23, 42, 69, 0.16);
    color: #172a45;
    transform: rotate(2.5deg);
  }
  :global(html.dark) .hm-ticket {
    background: linear-gradient(180deg, #2b3d57, #213a5d);
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.4);
    box-shadow: 5px 6px 0 rgba(0, 0, 0, 0.28);
  }
  .hm-ticket-hole {
    position: absolute;
    top: 50%;
    inset-inline-start: -0.5rem;
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    background: var(--surface-2);
    transform: translateY(-50%);
  }
  .hm-ticket-star {
    color: var(--sun);
    font-size: 1.1rem;
  }
  .hm-ticket-star-small {
    font-size: 0.8rem;
    opacity: 0.7;
  }
  .hm-ticket-rule {
    width: 70%;
    height: 1.5px;
    background: currentColor;
    opacity: 0.3;
  }
  .hm-ticket-mask {
    width: 3.6rem;
    height: 3.6rem;
    fill: none;
    stroke: var(--skill-play);
    stroke-width: 2.4;
    stroke-linejoin: round;
  }
  .hm-ticket-eye {
    fill: var(--skill-play);
    stroke: none;
  }
  .hm-ticket-smile {
    stroke: var(--skill-play);
  }

  /* The wings only earn their space once the paper is at its widest (it tops out at 900px), so
     they appear from 1280px rather than at 900px where the column is barely a sliver. */
  @media (min-width: 1280px) {
    .hm-theatre {
      grid-template-columns: minmax(0, 1fr) minmax(0, 30rem) minmax(0, 1fr);
    }
    .hm-wing {
      display: grid;
      justify-items: center;
      align-items: center;
    }
    .hm-wing-left {
      justify-items: end;
    }
    .hm-wing-right {
      justify-items: start;
    }
  }
  /* A wide but low window has no height for both: the keys go beside the stage, which then stays big. */
  @media (min-width: 60rem) and (max-height: 47.5rem) {
    .hm-stage {
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
      grid-template-rows: auto minmax(0, 1fr);
    }
    .hm-top,
    .hm-over {
      grid-column: 1 / -1;
    }
    .hm-theatre {
      grid-template-columns: minmax(0, 1fr);
    }
    .hm-wing {
      display: none;
    }
  }

  @media (max-height: 40rem) {
    .hm-panel {
      grid-template-rows: minmax(7rem, 1fr) auto;
    }
    .hm-board {
      gap: 0.35rem;
    }
    .hm-keys {
      min-height: 8.5rem;
    }
  }
  @media (max-width: 420px) {
    .hm-panel {
      padding: 0.55rem 0.5rem 0.75rem;
    }
    .hm-actors {
      gap: 0.1rem;
      padding-inline: 0.3rem;
    }
    .hm-hud-cell {
      font-size: 0.72rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hm-part,
    .hm-letter,
    .hm-reveal,
    .hm-clue,
    .hm-flash,
    .hm-notice-text,
    .hm-chip,
    .hm-swing {
      animation: none;
    }
    .hm-footlight,
    .hm-spotlight {
      transition: none;
    }
  }
</style>
