<!--
  Script: learn the writing system of a language that uses another script. Every letter is a card
  with its name (tap to hear it) and its Latin reading; the quiz then asks every letter once, in a
  random direction, and the ones that slipped come back on the result card.

  The screen is staged as a writing desk: a faint paper-and-ink scene sits behind the trainer, an
  open copybook and an inkwell with a brush flank it on wide screens, and the cards are cut like
  paper tiles. All of it is decoration - the learning logic stays in the script block untouched.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { shuffled } from '#lib/grammar/learning.js';
  import { scriptFor, type ScriptLetter } from '#lib/script/script.js';
  import type { Language } from '#lib/data/vocabulary.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { moveInGrid, type GridKey } from '#lib/learn/gridNav.js';

  let { language }: { language: Language } = $props();

  const info = $derived(scriptFor(language));
  const locale = $derived({ locale: settings.interfaceLocale });

  let stage = $state<'learn' | 'quiz' | 'result'>('learn');
  let tapped = $state<Set<string>>(new Set());
  let questions = $state<readonly Question[]>([]);
  let index = $state(0);
  let picked = $state<string | null>(null);
  // The Continue button of the quiz, focused once an answer is picked.
  let nextButton = $state<HTMLButtonElement>();
  let known = $state(0);
  let missed = $state<readonly ScriptLetter[]>([]);

  /** How many letters one quiz asks; the learn grid still shows them all. */
  const QUIZ_LETTERS = 40;

  type Question = { cue: string; options: readonly string[]; answer: string; letter: ScriptLetter; askScript: boolean };

  // The ring and the result medal both read a percentage; they are visual only, the text carries the numbers.
  const progressPercent = $derived(questions.length ? Math.round(((index + 1) / questions.length) * 100) : 0);
  const resultPercent = $derived(questions.length ? Math.round((known / questions.length) * 100) : 0);

  const SPEECH_LOCALE: Record<string, string> = {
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
  };

  function speak(text: string) {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALE[language] ?? language;
    utterance.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function startQuiz() {
    if (!info?.letters.length) return;
    // The card grid shows every letter, but the quiz asks a round-sized sample: a script with
    // over two hundred kana would otherwise make one quiz endless.
    const letters = shuffled([...info.letters], Math.random).slice(0, QUIZ_LETTERS);
    questions = letters.map((letter) => {
      const askScript = Math.random() < 0.5;
      // Two letters can share a Latin reading (И and Й are both "y"): such a twin is never offered
      // next to the asked letter, or a right answer would be marked wrong.
      const others = shuffled(
        letters.filter((other) => other.letter !== letter.letter && other.latin !== letter.latin),
        Math.random,
      ).slice(0, 3);
      const options = askScript
        ? shuffled([letter, ...others], Math.random).map((option) => option.letter)
        : shuffled([letter, ...others], Math.random).map((option) => option.latin);
      return {
        cue: askScript ? letter.latin : letter.letter,
        options,
        answer: askScript ? letter.letter : letter.latin,
        letter,
        askScript,
      };
    });
    index = 0;
    picked = null;
    known = 0;
    missed = [];
    stage = 'quiz';
  }

  // On a desktop: Enter starts the quiz (and the next one from the result), 1-4 answer.
  // The letter cards are a grid: arrows walk it, Enter or Space speaks the focused card.
  function onCardGridKeydown(event: KeyboardEvent) {
    const key = event.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    const grid = (event.currentTarget as HTMLElement).closest('.script-grid');
    if (!grid) return;
    const cards = [...grid.querySelectorAll<HTMLButtonElement>('.script-card')];
    const index = cards.indexOf(document.activeElement as HTMLButtonElement);
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    const next = moveInGrid(index, key as GridKey, columns, cards.length, getComputedStyle(grid).direction === 'rtl');
    if (next < 0) return;
    event.preventDefault();
    cards[next]?.focus();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    if (stage !== 'quiz') {
      // Enter on a focused card or button belongs to that control.
      const onControl = event.target instanceof Element && event.target.closest('button');
      if (event.key === 'Enter' && !onControl) {
        event.preventDefault();
        startQuiz();
      }
      return;
    }
    const action = quizKeyAction(event.key, {
      choices: questions[index]?.options.length ?? 0,
      answer: picked === null ? null : picked === questions[index]?.answer ? 'correct' : 'wrong',
    });
    if (action?.type === 'choose') {
      const option = questions[index]?.options[action.index];
      if (option) {
        event.preventDefault();
        choose(option);
      }
      return;
    }
    // Enter moves on once an answer is picked (it rates a right answer and continues a wrong one).
    if ((action?.type === 'continue' || action?.type === 'rate') && picked !== null) {
      event.preventDefault();
      advance();
    }
  }

  function advance() {
    if (picked === null) return;
    if (index + 1 < questions.length) {
      index += 1;
      picked = null;
    } else {
      stage = 'result';
    }
  }

  function choose(option: string) {
    const question = questions[index]!;
    if (picked !== null) return;
    picked = option;
    const right = option === question.answer;
    if (right) {
      known += 1;
      playSuccessSound(settings.sound, 'vocab');
    } else {
      missed = [...missed, question.letter];
      playErrorSound(settings.sound, 'vocab');
    }
    // The answer stays on screen until the learner moves on; focus follows the Continue button,
    // because the option that was just pressed becomes disabled.
    void tick().then(() => nextButton?.focus());
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<main
  class="script relative isolate flex-1 min-h-0 overflow-y-auto w-full pt-[clamp(3.2rem,10vw,3.8rem)] px-[clamp(1rem,5vw,2rem)] pb-8"
  dir={info?.direction ?? 'auto'}
  lang={language}
  data-script={language}
>
  <!-- The desk: an open copybook, an inkwell and a brush drawn in the app palette. -->
  <div
    class="script-desk absolute inset-x-0 top-0 z-[-1] h-[clamp(12rem,34vw,20rem)] overflow-hidden opacity-50 pointer-events-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 720 320" preserveAspectRatio="xMidYMin slice" focusable="false">
      <path d="M0 306H720" class="desk-edge" />
      <g class="desk-book">
        <path d="M36 186q74-20 148 0v104q-74-18-148 0Z" class="desk-paper" />
        <path d="M184 186q74-20 148 0v104q-74-18-148 0Z" class="desk-paper desk-paper-2" />
        <path d="M184 186v104" class="desk-spine" />
        <path d="M52 208q58-12 116 0M52 230q58-12 116 0M52 252q58-12 116 0M52 274q58-12 116 0" class="desk-rule" />
        <path d="M200 208q58-12 116 0M200 230q58-12 116 0M200 252q58-12 116 0M200 274q58-12 116 0" class="desk-rule" />
        <path d="M66 232q10-18 20 0t20 0" class="desk-stroke" />
        <path d="M214 232q10-18 20 0t20 0" class="desk-stroke desk-stroke-accent" />
        <path d="M66 258q14 8 28 0" class="desk-stroke desk-stroke-soft" />
        <path d="M218 258q10-14 20 0t20 0" class="desk-stroke desk-stroke-soft" />
      </g>
      <g class="desk-bottle">
        <path d="M566 232h40v16q0 34-20 34t-20-34Z" class="desk-glass" />
        <path d="M560 258q26-8 52 0v10q0 18-26 18t-26-18Z" class="desk-inkfill" />
        <rect x="570" y="216" width="32" height="14" rx="6" class="desk-cork" />
        <ellipse cx="586" cy="232" rx="20" ry="5" class="desk-glass-top" />
        <path d="M574 246h24" class="desk-glass-glint" />
      </g>
      <g class="desk-brush">
        <path d="M430 302L606 190" class="desk-handle" />
        <path d="M606 190l20-12 14 8-20 12Z" class="desk-ferrule" />
        <path d="M622 198q14 10 10 24q-18-4-24-18Z" class="desk-bristle" />
      </g>
      <path d="M520 292q7 12 0 17q-7-5 0-17Z" class="desk-drop" />
      <circle cx="392" cy="276" r="3.2" class="desk-drop desk-drop-soft" />
      <circle cx="662" cy="176" r="3" class="desk-drop desk-drop-soft" />
      <path d="M354 128l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" class="desk-spark" />
      <path d="M472 92l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" class="desk-spark desk-spark-soft" />
    </svg>
  </div>

  {#if !info?.letters.length}
    <div
      class="script-theatre relative grid grid-cols-[minmax(0,1fr)] justify-items-center gap-[clamp(1rem,3vw,1.6rem)] w-full max-w-[58rem] mx-auto"
    >
      <div class="script-panel grid content-start gap-[0.9rem] w-full max-w-[40rem] min-w-0">
        <div
          class="script-empty-card panel-play grid justify-items-start gap-[0.8rem] max-w-[34rem] p-[clamp(1rem,4vw,1.4rem)]"
        >
          <h1 class="sr-only">{m.mode_script({}, locale)}</h1>
          <span class="script-empty-mark text-[1.2rem]" aria-hidden="true">✦</span>
          <p class="script-empty m-0 text-[0.95rem] font-bold leading-[1.45] opacity-75">
            {m.script_unavailable({}, locale)}
          </p>
          <a class="btn-play btn-play-soft btn-play-sm" href="/settings">{m.settings({}, locale)}</a>
        </div>
      </div>
    </div>
  {:else}
    <div
      class="script-theatre relative grid grid-cols-[minmax(0,1fr)] justify-items-center gap-[clamp(1rem,3vw,1.6rem)] w-full max-w-[58rem] mx-auto"
    >
      <!-- The wings are set dressing: a copybook on one side, an inkwell and brush on the other. -->
      <aside class="script-wing hidden" aria-hidden="true">
        <div
          class="script-wing-card script-book w-full grid gap-2 px-[0.55rem] pt-[0.65rem] pb-[0.8rem] rotate-[-2.5deg]"
        >
          <span class="script-wing-stamp text-[0.55rem] font-black tracking-[0.12em] text-center uppercase"
            >{m.script_kicker({}, locale)}</span
          >
          <ul class="script-book-rows grid gap-[0.3rem] m-0 p-0 list-none">
            {#each info.letters.slice(0, 5) as letter (letter.letter)}
              <li class="script-book-row flex items-baseline justify-between gap-[0.2rem] pb-[0.12rem]">
                <span class="script-book-letter text-[1.15rem] leading-none" dir={info.direction}>{letter.letter}</span>
                <span class="script-book-latin text-[0.6rem] font-extrabold opacity-50">{letter.latin}</span>
              </li>
            {/each}
          </ul>
        </div>
      </aside>

      <div class="script-panel grid content-start gap-[0.9rem] w-full max-w-[40rem] min-w-0">
        {#if stage === 'learn'}
          <header class="script-header relative flex flex-wrap items-end justify-between gap-[0.8rem] pb-[0.55rem]">
            <div class="script-heading grid gap-[0.15rem] min-w-0">
              <p
                class="script-kicker flex items-center gap-[0.45rem] m-0 text-[var(--desk-accent)] text-[0.8125rem] font-black tracking-[0.12em] uppercase"
              >
                {m.script_kicker({}, locale)}
              </p>
              <h1 class="m-0 text-[clamp(1.8rem,5vw,2.35rem)] font-normal leading-[1.02]">
                {m.script_learn({}, locale)}
              </h1>
              <p class="script-sample flex gap-2 text-[1rem] opacity-[0.35]" aria-hidden="true">
                {#each info.letters.slice(0, 6) as letter (letter.letter)}
                  <span dir={info.direction}>{letter.letter}</span>
                {/each}
              </p>
            </div>
            <button type="button" class="btn-play script-start flex-none" onclick={startQuiz}>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4Z" /><path d="M14 5l3 3" /></svg
              >
              {m.script_quiz({}, locale)}
            </button>
          </header>
          <div class="script-grid grid grid-cols-[repeat(auto-fill,minmax(5.6rem,1fr))] gap-[0.55rem] pt-[0.1rem]">
            {#each info.letters as letter (letter.letter)}
              <button
                type="button"
                class="script-card relative grid justify-items-center content-center gap-[0.05rem] min-h-[5.4rem] px-[0.4rem] pt-[0.6rem] pb-[0.55rem] cursor-pointer"
                class:script-new={!tapped.has(letter.letter)}
                onclick={() => {
                  tapped = new Set(tapped).add(letter.letter);
                  haptic('tap');
                  speak(letter.name ?? letter.letter);
                }}
                onkeydown={onCardGridKeydown}
              >
                {#if !tapped.has(letter.letter)}<span class="sr-only">{m.script_new({}, locale)}</span>{/if}
                <span
                  class="script-letter text-[clamp(1.8rem,6vw,2.2rem)] font-normal leading-[1.05]"
                  dir={info.direction}>{letter.letter}</span
                >
                <span class="script-latin text-[0.84rem] font-extrabold opacity-70">{letter.latin}</span>
                {#if letter.name}
                  <span
                    class="script-name inline-flex items-center gap-[0.18rem] max-w-full overflow-hidden text-[0.7rem] font-semibold opacity-50 text-ellipsis whitespace-nowrap"
                  >
                    <svg
                      class="script-speaker w-[0.7rem] h-[0.7rem] flex-none"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16 8.5a5 5 0 0 1 0 7" /></svg
                    >
                    {letter.name}
                  </span>
                {/if}
              </button>
            {/each}
          </div>
        {:else if stage === 'quiz'}
          <div class="script-quiz panel-play grid gap-[0.9rem] p-[clamp(.9rem,3vw,1.25rem)]">
            <div class="script-quiz-head flex items-center justify-between gap-[0.8rem]">
              <p class="script-quiz-title m-0 text-[1.15rem] font-normal">{m.script_quiz({}, locale)}</p>
              <div
                class="script-progress relative grid place-items-center w-[3.1rem] h-[3.1rem] flex-none"
                role="progressbar"
                aria-label={m.script_quiz({}, locale)}
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={index + 1}
              >
                <svg class="script-ring" viewBox="0 0 40 40" aria-hidden="true">
                  <circle class="script-ring-track" cx="20" cy="20" r="16" pathLength="100" />
                  <circle
                    class="script-ring-fill"
                    cx="20"
                    cy="20"
                    r="16"
                    pathLength="100"
                    stroke-dasharray="100"
                    stroke-dashoffset={100 - progressPercent}
                  />
                </svg>
                <span class="script-progress-num text-[0.76rem] font-black leading-none" aria-hidden="true"
                  >{index + 1}<small class="text-[0.55rem] opacity-[0.55]">/{questions.length}</small></span
                >
              </div>
            </div>

            {#key index}
              <div class="script-question grid gap-[0.8rem]">
                <div
                  class="script-cue-card relative grid place-items-center min-h-[clamp(6.5rem,22vw,8.5rem)] px-4 pt-[1.2rem] pb-4 overflow-hidden"
                  aria-hidden="true"
                >
                  <span
                    class="script-tape absolute top-[0.45rem] inset-x-0 z-[2] w-[4.2rem] h-[1.05rem] mx-auto rotate-[-2deg] opacity-75"
                  ></span>
                  <span
                    class="script-cue-glyph relative z-[1] text-[clamp(2.6rem,13vw,3.8rem)] leading-none"
                    dir={questions[index]!.askScript ? 'auto' : info.direction}>{questions[index]!.cue}</span
                  >
                </div>
                <p class="script-cue m-0 text-center text-[1rem] font-extrabold leading-[1.35]">
                  {questions[index]!.askScript
                    ? m.script_pick_script({ latin: questions[index]!.cue }, locale)
                    : m.script_pick_latin({ letter: questions[index]!.cue }, locale)}
                </p>
                <div class="script-options grid grid-cols-2 gap-[0.55rem]">
                  {#each questions[index]!.options as option, optionIndex}
                    <button
                      type="button"
                      class="script-option relative flex items-center justify-center min-h-[3.4rem] px-[1.5rem] py-[0.7rem] cursor-pointer"
                      class:script-right={picked !== null && option === questions[index]!.answer}
                      class:script-wrong={picked === option && option !== questions[index]!.answer}
                      disabled={picked !== null}
                      onclick={() => choose(option)}
                    >
                      <span
                        class="script-option-key absolute top-[0.35rem] start-[0.45rem] grid place-items-center w-[1.05rem] h-[1.05rem] rounded-[50%] text-[0.58rem] font-black opacity-[0.55]"
                        aria-hidden="true">{optionIndex + 1}</span
                      >
                      <span
                        class="script-option-text text-[clamp(1.15rem,4.5vw,1.5rem)] leading-[1.1]"
                        dir={questions[index]!.askScript ? info.direction : 'auto'}>{option}</span
                      >
                      {#if picked !== null && option === questions[index]!.answer}
                        <span
                          class="script-option-mark absolute end-2 top-1/2 -translate-y-1/2 w-[1.15rem] h-[1.15rem]"
                          aria-hidden="true"
                          ><svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg
                          ></span
                        >
                      {:else if picked === option}
                        <span
                          class="script-option-mark absolute end-2 top-1/2 -translate-y-1/2 w-[1.15rem] h-[1.15rem]"
                          aria-hidden="true"
                          ><svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-linecap="round"
                            stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg
                          ></span
                        >
                      {/if}
                    </button>
                  {/each}
                </div>
                {#if picked !== null}
                  <button
                    type="button"
                    class="btn-play btn-play-go script-next justify-self-center"
                    bind:this={nextButton}
                    onclick={advance}>{m.continue_button({}, locale)}</button
                  >
                {/if}
                <p class="script-keys text-center text-[0.75rem] font-extrabold tracking-[0.04em]" aria-hidden="true">
                  {m.quiz_keys({ count: questions[index]!.options.length }, locale)}
                </p>
              </div>
            {/key}
          </div>
        {:else}
          <div
            class="script-result-card panel-play relative grid justify-items-center gap-3 py-[clamp(1.3rem,5vw,2rem)] px-[clamp(1rem,4vw,1.6rem)] text-center"
            class:script-perfect={questions.length > 0 && known === questions.length}
            class:script-medal-low={resultPercent < 50}
          >
            <span
              class="script-tape absolute top-[0.45rem] inset-x-0 z-[2] w-[4.2rem] h-[1.05rem] mx-auto rotate-[-2deg] opacity-75"
              aria-hidden="true"
            ></span>
            <div
              class="script-medal relative grid place-items-center w-[clamp(7.2rem,30vw,9rem)] aspect-[1]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 120 120">
                <circle class="script-medal-track" cx="60" cy="60" r="50" pathLength="100" />
                <circle
                  class="script-medal-fill"
                  cx="60"
                  cy="60"
                  r="50"
                  pathLength="100"
                  stroke-dasharray="100"
                  style="--offset: {100 - resultPercent}"
                />
              </svg>
              <span class="script-medal-score text-[clamp(2rem,9vw,2.6rem)] leading-none"
                >{known}<small class="ms-[0.1em] text-[0.42em] opacity-50">/{questions.length}</small></span
              >
            </div>
            <p class="script-result m-0 text-[clamp(1.25rem,4.5vw,1.6rem)] font-normal leading-[1.15]" role="status">
              {m.script_result({ known, total: questions.length }, locale)}
            </p>
            {#if missed.length}
              <p class="script-missed-label text-[0.75rem] font-black tracking-[0.1em] uppercase">
                {m.script_missed({}, locale)}
              </p>
              <div class="script-missed flex flex-wrap justify-center gap-[0.4rem]">
                {#each missed as letter (letter.letter)}<span
                    class="script-chip inline-flex items-baseline gap-1 px-[0.65rem] py-[0.3rem] rounded-[0.8rem_0.5rem_0.75rem_0.55rem] text-[1.05rem] leading-[1.1]"
                    dir={info.direction}
                    >{letter.letter}<small class="text-[0.62rem] font-extrabold opacity-[0.55]">{letter.latin}</small
                    ></span
                  >{/each}
              </div>
            {/if}
            <button type="button" class="btn-play btn-play-ink script-replay mt-[0.2rem]" onclick={startQuiz}>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></svg
              >
              {m.script_again({}, locale)}
            </button>
          </div>
        {/if}
      </div>

      <aside class="script-wing hidden" aria-hidden="true">
        <div
          class="script-wing-card script-ink w-full grid justify-items-center gap-[0.4rem] px-2 py-[0.8rem] rotate-[2.5deg]"
        >
          <svg viewBox="0 0 80 80" focusable="false">
            <path d="M38 22h20v8q0 22-10 22t-10-22Z" class="desk-glass" />
            <path d="M34 40q14-5 28 0v6q0 12-14 12t-14-12Z" class="desk-inkfill" />
            <rect x="40" y="14" width="16" height="9" rx="4" class="desk-cork" />
            <ellipse cx="48" cy="22" rx="10" ry="3" class="desk-glass-top" />
            <path d="M8 70L60 38" class="desk-handle" />
            <path d="M60 38l10-6 7 4-10 6Z" class="desk-ferrule" />
            <path d="M67 42q7 5 5 12q-9-2-12-9Z" class="desk-bristle" />
            <circle cx="22" cy="52" r="2.2" class="desk-drop" />
            <circle cx="30" cy="60" r="1.6" class="desk-drop desk-drop-soft" />
          </svg>
        </div>
      </aside>
    </div>
  {/if}
</main>

<style>
  /* ---- the writing desk: palette ------------------------------------------------------------
     The trainer is a desk scene: warm paper, ink lines, a copybook and an inkwell. The two skill
     accents are used sparingly (read = clay for the copybook, words = sun for ink and sparks),
     and dark mode repaints the same shapes instead of inverting the whole page. */
  .script {
    --desk-paper: #fffdf7;
    --desk-paper-2: #f6eddb;
    --desk-rule: rgba(23, 42, 69, .22);
    --desk-ink: #172a45;
    --desk-ink-soft: rgba(23, 42, 69, .6);
    --desk-accent: var(--skill-read, #a45e38);
    --desk-sun: var(--skill-words, #e6a527);
    --desk-shadow: rgba(23, 42, 69, .14);
    font-family: 'DM Sans', sans-serif;
  }
  :global(html.dark) .script {
    --desk-paper: #2b4a73;
    --desk-paper-2: #213a5d;
    --desk-rule: rgba(255, 253, 247, .22);
    --desk-ink: #fffdf7;
    --desk-ink-soft: rgba(255, 253, 247, .6);
    --desk-shadow: rgba(0, 0, 0, .32);
  }

  /* ---- the desk scene behind the trainer ----------------------------------------------------- */
  .script-desk {
    -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent);
    mask-image: linear-gradient(180deg, #000 55%, transparent);
  }
  :global(html.dark) .script-desk {
    opacity: 0.42;
  }
  .script-desk svg {
    width: 100%;
    height: 100%;
  }
  .desk-edge {
    stroke: var(--desk-rule);
    stroke-width: 2;
  }
  .desk-paper {
    fill: var(--desk-paper);
    stroke: var(--desk-ink);
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .desk-paper-2 {
    fill: var(--desk-paper-2);
  }
  .desk-spine {
    stroke: var(--desk-ink-soft);
    stroke-width: 1.5;
  }
  .desk-rule {
    fill: none;
    stroke: var(--desk-rule);
    stroke-width: 1.3;
  }
  .desk-stroke {
    fill: none;
    stroke: var(--desk-ink);
    stroke-width: 2.4;
    stroke-linecap: round;
    opacity: 0.5;
  }
  .desk-stroke-accent {
    stroke: var(--desk-accent);
    opacity: 0.7;
  }
  .desk-stroke-soft {
    opacity: 0.25;
  }
  .desk-glass {
    fill: color-mix(in oklch, var(--desk-paper) 70%, transparent);
    stroke: var(--desk-ink);
    stroke-width: 2;
  }
  .desk-glass-top {
    fill: var(--desk-paper);
    stroke: var(--desk-ink);
    stroke-width: 1.6;
  }
  .desk-glass-glint {
    stroke: var(--desk-paper);
    stroke-width: 2;
    stroke-linecap: round;
    opacity: 0.8;
  }
  .desk-inkfill {
    fill: var(--desk-ink);
    opacity: 0.82;
  }
  .desk-cork {
    fill: var(--desk-accent);
    stroke: var(--desk-ink);
    stroke-width: 1.6;
  }
  .desk-handle {
    stroke: var(--desk-ink);
    stroke-width: 5;
    stroke-linecap: round;
  }
  .desk-ferrule {
    fill: var(--desk-sun);
    stroke: var(--desk-ink);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .desk-bristle {
    fill: var(--desk-ink);
    opacity: 0.8;
  }
  .desk-drop {
    fill: var(--desk-ink);
    opacity: 0.55;
  }
  .desk-drop-soft {
    opacity: 0.28;
  }
  .desk-spark {
    fill: var(--desk-sun);
    opacity: 0.8;
  }
  .desk-spark-soft {
    opacity: 0.45;
  }

  /* ---- the three-part stage: wings, content, wings ------------------------------------------- */

  /* ---- header: the copybook title ----------------------------------------------------------- */
  .script-header::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    height: 2px;
    background: linear-gradient(90deg, var(--desk-ink), transparent 75%);
    opacity: 0.16;
  }
  .script-kicker::before {
    content: '';
    width: 1.3rem;
    height: 2px;
    background: currentColor;
  }
  :global(html.dark) .script-kicker {
    color: var(--desk-sun);
  }
  .script-header h1 {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  .script-sample {
    margin: 0.15rem 0 0;
    font-family: var(--font-display, 'DM Serif Display', serif);
  }

  /* ---- letter cards: paper tiles with an ink wash ------------------------------------------- */
  .script-card {
    border: 1.5px solid color-mix(in oklch, var(--desk-ink) 26%, transparent);
    border-bottom-width: 3px;
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.7),
      0 2px 0 var(--desk-shadow);
    color: inherit;
    font: inherit;
    rotate: var(--tilt, 0deg);
    transition:
      translate 0.18s var(--ease-spring, ease),
      rotate 0.18s var(--ease-spring, ease),
      border-color 0.15s,
      box-shadow 0.18s;
  }
  :global(html.dark) .script-card {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      0 2px 0 var(--desk-shadow);
  }
  /* A hair of tilt makes the grid look laid by hand; the third card has none so rows stay calm. */
  .script-card:nth-child(3n + 1) {
    --tilt: -.4deg;
  }
  .script-card:nth-child(3n + 2) {
    --tilt: .35deg;
  }
  .script-card::before {
    content: '';
    position: absolute;
    inset: 12% 18% 30%;
    border-radius: 50%;
    background: radial-gradient(closest-side, color-mix(in oklch, var(--desk-sun) 18%, transparent), transparent);
    opacity: 0;
    transition: opacity 0.18s;
  }
  @media (hover: hover) {
    .script-card:hover {
      translate: 0 -3px;
      rotate: 0deg;
      border-color: color-mix(in oklch, var(--desk-sun) 60%, var(--desk-ink));
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.7),
        0 5px 0 var(--desk-shadow),
        0 8px 18px color-mix(in oklch, var(--desk-sun) 22%, transparent);
    }
    .script-card:hover::before {
      opacity: 1;
    }
  }
  .script-card:focus-visible {
    rotate: 0deg;
    outline: 3px dashed var(--desk-sun);
    outline-offset: 3px;
  }
  .script-card:focus-visible::before {
    opacity: 1;
  }
  .script-card:active {
    translate: 1px 1px;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.7),
      0 1px 0 var(--desk-shadow);
  }
  .script-letter {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  /* Script-specific type: kana pair up tightly, Arabic letters need the extra height to read. */
  .script[data-script='ja'] .script-letter {
    font-size: clamp(1.5rem, 5vw, 1.9rem);
  }
  .script[data-script='ar'] .script-letter,
  .script[data-script='fa'] .script-letter {
    font-size: clamp(2rem, 7vw, 2.5rem);
  }
  .script-new::after {
    content: '';
    position: absolute;
    top: 0.45rem;
    inset-inline-end: 0.45rem;
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: var(--desk-sun);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--desk-sun) 22%, transparent);
  }

  /* ---- quiz: the cue card and the four answer tiles ------------------------------------------ */
  .script-quiz-title {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  .script-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }
  .script-ring-track {
    fill: none;
    stroke: color-mix(in oklch, currentColor 14%, transparent);
    stroke-width: 4;
  }
  .script-ring-fill {
    fill: none;
    stroke: var(--desk-sun);
    stroke-width: 4;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.4s var(--ease-out, ease);
  }

  .script-cue-card {
    border: 2px solid color-mix(in oklch, var(--desk-ink) 30%, transparent);
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow:
      inset 0 0 0 3px color-mix(in oklch, var(--desk-paper) 60%, transparent),
      0 3px 0 var(--desk-shadow);
  }
  /* Ruled copybook lines, then a warm ink wash under the big cue glyph. */
  .script-cue-card::before {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(0deg, transparent 0 1.6rem, var(--desk-rule) 1.6rem calc(1.6rem + 1px));
    opacity: 0.5;
  }
  .script-cue-card::after {
    content: '';
    position: absolute;
    inset: 18% 12% auto;
    height: 68%;
    background: radial-gradient(
      55% 60% at 50% 55%,
      color-mix(in oklch, var(--desk-sun) 20%, transparent),
      transparent 72%
    );
  }
  .script-cue-glyph {
    font-family: var(--font-display, 'DM Serif Display', serif);
    animation: script-ink-in 0.4s var(--ease-out, ease) both;
  }
  .script-cue-glyph[dir='rtl'] {
    font-size: clamp(3rem, 15vw, 4.2rem);
  }
  /* A strip of washi tape holding the paper down. */
  .script-tape {
    background: color-mix(in oklch, var(--desk-sun) 42%, transparent);
    border-inline: 1px dashed color-mix(in oklch, var(--desk-ink) 25%, transparent);
  }
  .script-option {
    border: 2px solid color-mix(in oklch, var(--desk-ink) 24%, transparent);
    border-bottom-width: 3px;
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: 0 2px 0 var(--desk-shadow);
    color: inherit;
    font: inherit;
    transition:
      translate 0.15s,
      border-color 0.15s,
      box-shadow 0.15s,
      background-color 0.15s;
  }
  @media (hover: hover) {
    .script-option:hover:not(:disabled) {
      translate: 0 -2px;
      border-color: var(--desk-sun);
      box-shadow: 0 4px 0 var(--desk-shadow);
    }
  }
  .script-option:focus-visible {
    outline: 3px dashed var(--desk-sun);
    outline-offset: 3px;
  }
  .script-option:disabled {
    cursor: default;
  }
  .script-option-key {
    border: 1px solid color-mix(in oklch, var(--desk-ink) 30%, transparent);
  }
  .script-option-text {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  .script-option-mark svg {
    width: 100%;
    height: 100%;
    stroke-width: 3.2;
  }
  .script-right {
    border-color: var(--color-success, #34824d) !important;
    background: color-mix(in oklch, var(--color-success, #34824d) 18%, var(--desk-paper)) !important;
    box-shadow: 0 2px 0 color-mix(in oklch, var(--color-success, #34824d) 45%, transparent);
    animation: script-settle 0.4s var(--ease-spring, ease) both;
  }
  .script-right .script-option-mark {
    color: var(--color-success, #34824d);
  }
  .script-wrong {
    border-color: var(--color-error, #b54442) !important;
    background: color-mix(in oklch, var(--color-error, #b54442) 16%, var(--desk-paper)) !important;
    box-shadow: 0 2px 0 color-mix(in oklch, var(--color-error, #b54442) 45%, transparent);
    animation: script-shake 0.32s ease both;
  }
  .script-wrong .script-option-mark {
    color: var(--color-error, #b54442);
  }

  .script-keys {
    margin: 0.15rem 0 0;
    color: var(--desk-ink-soft);
  }
  @media (pointer: coarse) {
    .script-keys {
      display: none;
    }
  }

  /* ---- result: the round summary ------------------------------------------------------------ */
  .script-result-card .script-tape {
    top: -0.5rem;
  }
  .script-medal {
    animation: script-pop 0.5s var(--ease-spring, ease) both;
  }
  .script-medal svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
    overflow: visible;
  }
  .script-medal-track {
    fill: none;
    stroke: color-mix(in oklch, currentColor 13%, transparent);
    stroke-width: 7;
  }
  .script-medal-fill {
    fill: none;
    stroke: var(--skill-grammar, #34824d);
    stroke-width: 7;
    stroke-linecap: round;
    stroke-dashoffset: var(--offset, 0);
    animation: script-ring-draw 0.8s var(--ease-out, ease) both;
  }
  .script-medal-low .script-medal-fill {
    stroke: var(--color-error, #b54442);
  }
  .script-medal-score {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  /* A perfect round gets a small twinkle at the medal's corner. */
  .script-perfect .script-medal::after {
    content: '✦';
    position: absolute;
    top: -0.2rem;
    inset-inline-end: -0.1rem;
    color: var(--desk-sun);
    font-size: 1.2rem;
    animation: script-twinkle 1.6s ease-in-out infinite alternate;
  }
  .script-result {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  .script-missed-label {
    margin: 0.1rem 0 0;
    color: var(--desk-accent);
  }
  :global(html.dark) .script-missed-label {
    color: var(--desk-sun);
  }
  .script-chip {
    border: 1.5px solid color-mix(in oklch, var(--desk-ink) 22%, transparent);
    border-bottom-width: 2.5px;
    border-radius: 0.8rem 0.5rem 0.75rem 0.55rem;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: 0 1px 0 var(--desk-shadow);
    font-family: var(--font-display, 'DM Serif Display', serif);
    animation: script-chip-in 0.35s var(--ease-spring, ease) both;
  }
  .script-chip small {
    font-family: var(--font-body, 'DM Sans', sans-serif);
  }
  .script-replay svg {
    width: 1rem;
    height: 1rem;
  }

  /* ---- empty state ------------------------------------------------------------------------- */
  .script-empty-mark {
    color: var(--desk-sun);
  }

  /* ---- wings: the copybook and the inkwell -------------------------------------------------- */
  .script-wing-card {
    border: 2px solid var(--play-line, #172a45);
    background: var(--desk-paper);
    box-shadow: 4px 4px 0 var(--desk-shadow);
    color: var(--desk-ink);
  }
  :global(html.dark) .script-wing-card {
    border-color: rgba(255, 253, 247, 0.45);
  }
  .script-book {
    border-radius: 12px 8px 12px 9px / 9px 12px 8px 12px;
  }
  .script-wing-stamp {
    color: var(--desk-accent);
  }
  :global(html.dark) .script-wing-stamp {
    color: var(--desk-sun);
  }
  .script-book-row {
    border-bottom: 1px dashed var(--desk-rule);
  }
  .script-book-letter {
    font-family: var(--font-display, 'DM Serif Display', serif);
  }
  .script-ink {
    border-radius: 10px 14px 9px 13px / 13px 9px 14px 10px;
  }
  .script-ink svg {
    width: 4.2rem;
    height: auto;
  }

  /* ---- motion ------------------------------------------------------------------------------- */
  @keyframes script-ink-in {
    from {
      opacity: 0;
      scale: 0.82;
      rotate: -2deg;
    }
  }
  @keyframes script-settle {
    0% {
      scale: 1;
    }
    45% {
      scale: 1.03;
    }
    100% {
      scale: 1;
    }
  }
  @keyframes script-shake {
    20% {
      translate: -5px 0;
    }
    45% {
      translate: 4px 0;
    }
    70% {
      translate: -2px 0;
    }
  }
  @keyframes script-pop {
    from {
      opacity: 0;
      scale: 0.8;
    }
  }
  @keyframes script-ring-draw {
    from {
      stroke-dashoffset: 100;
    }
  }
  @keyframes script-chip-in {
    from {
      opacity: 0;
      translate: 0 0.4rem;
      scale: 0.9;
    }
  }
  @keyframes script-twinkle {
    to {
      opacity: 0.35;
      scale: 0.8;
    }
  }

  /* ---- wide screens: the wings appear ------------------------------------------------------- */
  @media (min-width: 1024px) {
    .script-theatre {
      grid-template-columns: 7rem minmax(0, 1fr) 7rem;
      align-items: start;
    }
    .script-wing {
      position: sticky;
      top: 0.5rem;
      display: grid;
      justify-items: center;
    }
    .script-panel {
      justify-self: center;
    }
  }
  @media (min-width: 900px) {
    .script-grid {
      grid-template-columns: repeat(auto-fill, minmax(6.4rem, 1fr));
    }
  }

  @media (max-width: 420px) {
    .script {
      padding-inline: 0.8rem;
    }
    .script-header {
      align-items: start;
    }
    .script-start {
      width: 100%;
    }
    .script-options {
      gap: 0.45rem;
    }
    .script-option {
      min-height: 3.1rem;
      padding-inline: 1.2rem;
    }
    .script-cue-card {
      min-height: 5.8rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .script-card,
    .script-option,
    .script-ring-fill {
      transition: none;
    }
    .script-cue-glyph,
    .script-right,
    .script-wrong,
    .script-medal,
    .script-medal-fill,
    .script-chip,
    .script-perfect .script-medal::after {
      animation: none;
    }
  }
  @media (prefers-reduced-motion: reduce) and (hover: hover) {
    .script-card:hover,
    .script-option:hover:not(:disabled) {
      translate: none;
    }
  }
</style>
