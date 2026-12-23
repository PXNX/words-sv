<!--
  Script: learn the writing system of a language that uses another script, one sheet of ten letters
  at a time. Every letter is a card with its name (tap to hear it) and its Latin reading; the sheet's
  quiz asks each of them once, in a random direction, and earns the sheet a medal.

  The screen is staged as a writing desk: a faint paper-and-ink scene sits behind the trainer, an
  open copybook and an inkwell with a brush flank it on wide screens, and the cards are cut like
  paper tiles. The rounds themselves are pure (scriptQuiz.ts).
-->
<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { scriptFor, type ScriptLetter } from '#lib/script/script.js';
  import { letterSheets, optionText, sheetMedal, sheetQuiz, type ScriptQuestion } from '#lib/script/scriptQuiz.js';
  import type { Language } from '#lib/data/vocabulary.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { moveInGrid, type GridKey } from '#lib/learn/gridNav.js';
  import { BEST_RUNS_KEY, readBestRuns } from '#lib/play/run.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import Companion from '#lib/story/Companion.svelte';
  import IconGold from '~icons/fluent-emoji-flat/1st-place-medal';
  import IconSilver from '~icons/fluent-emoji-flat/2nd-place-medal';
  import IconBronze from '~icons/fluent-emoji-flat/3rd-place-medal';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconPen from '~icons/material-symbols/ink-pen-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';

  let { language }: { language: Language } = $props();

  const info = $derived(scriptFor(language));
  const locale = $derived({ locale: settings.interfaceLocale });
  const sheets = $derived(letterSheets(info?.letters ?? []));
  const MEDALS = { gold: IconGold, silver: IconSilver, bronze: IconBronze };

  const run = new PlayRun();
  let stage = $state<'learn' | 'quiz' | 'result'>('learn');
  let sheetAt = $state(0);
  let tapped = $state<Set<string>>(new Set());
  let questions = $state.raw<ScriptQuestion[]>([]);
  let index = $state(0);
  let picked = $state.raw<ScriptLetter | null>(null);
  // The Continue button of the quiz, focused once an answer is picked.
  let nextButton = $state<HTMLButtonElement>();
  let missed = $state.raw<ScriptLetter[]>([]);
  let bests = $state.raw<Record<string, number>>({});

  const sheet = $derived(sheets[sheetAt] ?? []);
  const question = $derived(questions[index]);
  const right = $derived(picked !== null && picked === question?.letter);
  /** Every card of the sheet was opened: the quiz button asks for attention. */
  const heard = $derived(sheet.length > 0 && sheet.every(({ letter }) => tapped.has(letter)));
  const sheetName = (letters: readonly ScriptLetter[]) => `${letters[0]?.letter} – ${letters.at(-1)?.letter}`;
  const runKey = (at: number) => `script:${language}:${at + 1}`;

  function readBests() {
    bests = readBestRuns(localStorage.getItem(BEST_RUNS_KEY));
  }
  // A new language starts at the first sheet that has no gold yet.
  $effect(() => {
    language;
    untrack(() => {
      readBests();
      stage = 'learn';
      const open = sheets.findIndex((letters, at) => sheetMedal(bests[runKey(at)], letters) !== 'gold');
      sheetAt = Math.max(0, open);
      void tick().then(() => showTab());
    });
  });

  const SPEECH_LOCALE: Record<string, string> = {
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

  let tabs = $state<HTMLElement>();
  /** Scrolls only the row of sheets, never the page. */
  function showTab() {
    const tab = tabs?.children[sheetAt] as HTMLElement | undefined;
    if (!tabs || !tab) return;
    tabs.scrollTo({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2 });
  }
  function openSheet(at: number) {
    sheetAt = at;
    stage = 'learn';
    haptic('select');
    void tick().then(showTab);
  }

  function startQuiz() {
    if (!sheet.length) return;
    run.restart();
    questions = sheetQuiz(sheet, info?.letters ?? [], Math.random);
    index = 0;
    picked = null;
    missed = [];
    stage = 'quiz';
  }

  // The letter cards are a grid: arrows walk it, Enter or Space speaks the focused card.
  function onCardGridKeydown(event: KeyboardEvent) {
    const key = event.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    const grid = (event.currentTarget as HTMLElement).closest('.script-grid');
    if (!grid) return;
    const cards = [...grid.querySelectorAll<HTMLButtonElement>('.script-card')];
    const at = cards.indexOf(document.activeElement as HTMLButtonElement);
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    const next = moveInGrid(at, key as GridKey, columns, cards.length, getComputedStyle(grid).direction === 'rtl');
    if (next < 0) return;
    event.preventDefault();
    cards[next]?.focus();
  }

  // On a desktop: Enter starts the quiz (and the next one from the result), 1-4 answer.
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
      choices: question?.options.length ?? 0,
      answer: picked === null ? null : right ? 'correct' : 'wrong',
    });
    if (action?.type === 'choose') {
      const option = question?.options[action.index];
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
      run.finish(runKey(sheetAt));
      readBests();
      stage = 'result';
    }
  }

  function choose(option: ScriptLetter) {
    if (picked !== null || !question) return;
    picked = option;
    const known = option === question.letter;
    const combo = run.answer(known);
    if (known) {
      playComboSound(settings.sound, combo);
    } else {
      missed = [...missed, question.letter];
      playErrorSound(settings.sound, 'vocab');
    }
    speak(question.letter.name ?? question.letter.letter);
    // The answer stays on screen until the learner moves on; focus follows the Continue button,
    // because the option that was just pressed becomes disabled.
    void tick().then(() => nextButton?.focus());
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet medalOf(at: number)}
  {@const medal = sheetMedal(bests[runKey(at)], sheets[at]!)}
  {#if medal}{@const Medal = MEDALS[medal]}<Medal aria-hidden="true" />{/if}
{/snippet}

<main
  class="script relative isolate flex-1 min-h-0 overflow-y-auto w-full px-[clamp(1rem,5vw,2rem)] pb-6"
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
    <div class="script-empty panel-play">
      <h1 class="sr-only">{m.mode_script({}, locale)}</h1>
      <Companion id="albert" mood="curious" />
      <p>{m.script_unavailable({}, locale)}</p>
      <a class="btn-play btn-play-soft btn-play-sm" href="/settings">{m.settings({}, locale)}</a>
    </div>
  {:else}
    <div class="script-theatre">
      <!-- The wings are set dressing: a copybook on one side, an inkwell and brush on the other. -->
      <aside class="script-wing hidden" aria-hidden="true">
        <div
          class="script-wing-card script-book w-full grid gap-2 px-[0.55rem] pt-[0.65rem] pb-[0.8rem] rotate-[-2.5deg]"
        >
          <ul class="script-book-rows grid gap-[0.3rem] m-0 p-0 list-none">
            {#each sheet.slice(0, 5) as letter (letter.letter)}
              <li class="script-book-row flex items-baseline justify-between gap-[0.2rem] pb-[0.12rem]">
                <span class="script-book-letter text-[1.15rem] leading-none" lang={language}>{letter.letter}</span>
                <span class="text-[0.75rem] font-extrabold opacity-60">{letter.latin}</span>
              </li>
            {/each}
          </ul>
        </div>
      </aside>

      <div class="script-panel">
        <header class="script-header">
          <h1>{stage === 'learn' ? m.script_learn({}, locale) : m.script_quiz({}, locale)}</h1>
          {#if stage === 'quiz'}<Companion
              id="albert"
              size="sm"
              mood={picked === null ? 'curious' : right ? 'happy' : 'sad'}
            />{/if}
        </header>
        {#if stage === 'learn'}
          <nav class="script-sheets" bind:this={tabs} aria-label={m.script_kicker({}, locale)} dir={info.direction}>
            {#each sheets as letters, at (at)}
              <button
                type="button"
                class="script-sheet"
                class:open={at === sheetAt}
                aria-pressed={at === sheetAt}
                lang={language}
                onclick={() => openSheet(at)}>{@render medalOf(at)}{sheetName(letters)}</button
              >
            {/each}
          </nav>
          {#key sheetAt}
            <div class="script-grid stagger-in" dir={info.direction} lang={language}>
              {#each sheet as letter (letter.letter)}
                <button
                  type="button"
                  class="script-card"
                  class:script-new={!tapped.has(letter.letter)}
                  onclick={(event) => {
                    tapped = new Set(tapped).add(letter.letter);
                    haptic('tap');
                    speak(letter.name ?? letter.letter);
                    event.currentTarget.classList.remove('inked');
                    void event.currentTarget.offsetWidth;
                    event.currentTarget.classList.add('inked');
                  }}
                  onkeydown={onCardGridKeydown}
                >
                  {#if !tapped.has(letter.letter)}<span class="sr-only">{m.script_new({}, locale)}</span>{/if}
                  <span class="script-letter">{letter.letter}</span>
                  <span class="script-latin" dir="ltr">{letter.latin || '·'}</span>
                  <span class="script-name"
                    ><IconVolume aria-hidden="true" />{#if letter.name}{letter.name}{/if}</span
                  >
                </button>
              {/each}
            </div>
          {/key}
          <button type="button" class="btn-play btn-play-go script-start" class:ready={heard} onclick={startQuiz}>
            <IconPen aria-hidden="true" />{m.script_quiz({}, locale)}
          </button>
        {:else if stage === 'quiz' && question}
          <RunHud {run} done={index + (picked === null ? 0 : 1)} total={questions.length} />
          {#key index}
            <div class="script-question">
              <div
                class="script-cue-card"
                class:right={picked !== null && right}
                class:wrong={picked !== null && !right}
              >
                <span class="script-tape" aria-hidden="true"></span>
                <span class="script-cue-glyph" lang={question.askScript ? undefined : language} aria-hidden="true"
                  >{optionText(question.letter, !question.askScript)}</span
                >
                <!-- Always in place; the pair is complete once the card is answered. -->
                <span class="script-cue-answer" lang={question.askScript ? language : undefined} aria-live="polite"
                  >{#if picked !== null}<b>{optionText(question.letter, question.askScript)}</b>{/if}</span
                >
              </div>
              <p class="script-cue">
                {question.askScript
                  ? m.script_pick_script({ latin: question.letter.latin }, locale)
                  : m.script_pick_latin({ letter: question.letter.letter }, locale)}
              </p>
              <div class="script-options">
                {#each question.options as option, at (option.letter)}
                  {@const isRight = picked !== null && option === question.letter}
                  {@const isWrong = picked === option && !isRight}
                  <button
                    type="button"
                    class="script-option"
                    class:script-right={isRight}
                    class:script-wrong={isWrong}
                    class:muted={picked !== null && !isRight && !isWrong}
                    style:--at={at}
                    disabled={picked !== null}
                    onclick={() => choose(option)}
                  >
                    <span class="script-option-key" aria-hidden="true">{at + 1}</span>
                    <span class="script-option-text" lang={question.askScript ? language : undefined}
                      >{optionText(option, question.askScript)}</span
                    >
                    <!-- After the answer every option shows its other half: a miss teaches two letters. -->
                    <small lang={question.askScript ? undefined : language}
                      >{picked === null ? '' : optionText(option, !question.askScript)}</small
                    >
                    {#if isRight || isWrong}<span class="script-option-mark" aria-hidden="true"
                        >{#if isRight}<IconCheck />{:else}<IconClose />{/if}</span
                      >{/if}
                  </button>
                {/each}
              </div>
            </div>
          {/key}
          <div class="script-foot">
            <p class="script-keys" class:invisible={picked !== null} aria-hidden="true">
              {m.quiz_keys({ count: question.options.length }, locale)}
            </p>
            {#if picked !== null}
              <button type="button" class="btn-play btn-play-ink" bind:this={nextButton} onclick={advance}
                >{m.continue_button({}, locale)}</button
              >
            {/if}
          </div>
        {:else}
          <RunResult {run} character="albert">
            {#if missed.length}
              <p class="script-missed-label">{m.script_missed({}, locale)}</p>
              <div class="script-missed" dir={info.direction}>
                {#each missed as letter (letter.letter)}
                  <button
                    type="button"
                    class="script-chip"
                    lang={language}
                    onclick={() => speak(letter.name ?? letter.letter)}
                    >{letter.letter}<small>{letter.latin}</small></button
                  >
                {/each}
              </div>
            {/if}
            {#snippet actions()}
              <button
                type="button"
                class="btn-play {sheetAt + 1 < sheets.length ? 'btn-play-soft' : 'btn-play-go'}"
                onclick={startQuiz}>{m.script_again({}, locale)}</button
              >
              {#if sheetAt + 1 < sheets.length}
                <button type="button" class="btn-play btn-play-go script-next" onclick={() => openSheet(sheetAt + 1)}
                  ><span lang={language}>{sheetName(sheets[sheetAt + 1]!)}</span><IconChevronRight
                    class="rtl:rotate-180"
                    aria-hidden="true"
                  /></button
                >
              {/if}
            {/snippet}
          </RunResult>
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

  /* ---- layout ------------------------------------------------------------------------------- */
  .script {
    padding-block-start: 0.6rem;
  }
  .script-theatre {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: clamp(1rem, 3vw, 1.6rem);
    width: 100%;
    max-width: 58rem;
    margin-inline: auto;
  }
  .script-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 0.8rem;
    width: 100%;
    max-width: 36rem;
    min-width: 0;
  }
  /* The home button sits at the start of this line. */
  .script-header {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 0.6rem;
    min-height: 3.1rem;
    padding-inline: 2.4rem;
  }
  h1 {
    margin: 0 0 0.4rem;
    font-family: var(--font-display);
    font-size: clamp(1.45rem, 5vw, 2rem);
    font-weight: 400;
    line-height: 1.1;
    text-align: center;
  }
  .script-empty {
    display: grid;
    justify-items: center;
    gap: 0.8rem;
    max-width: 26rem;
    margin: clamp(4rem, 20vh, 10rem) auto 0;
    padding: 1.4rem;
    font-weight: 700;
    line-height: 1.45;
    text-align: center;
  }
  .script-empty p {
    margin: 0;
  }

  /* ---- the sheets: a row of paper tabs, each with the medal it earned -------------------------- */
  .script-sheets {
    display: flex;
    gap: 0.45rem;
    margin-inline: calc(clamp(1rem, 5vw, 2rem) * -1);
    padding: 0.2rem clamp(1rem, 5vw, 2rem) 0.4rem;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .script-sheet {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 0.35rem;
    min-height: 2.5rem;
    padding: 0.3rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--desk-paper);
    color: var(--desk-ink);
    font-size: 1rem;
    font-weight: 800;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 0.2s,
      scale 0.2s var(--ease-spring);
  }
  .script-sheet:active {
    scale: 0.94;
  }
  .script-sheet.open {
    background: var(--desk-sun);
    box-shadow: 2px 2px 0 var(--play-line);
    color: #172a45;
  }
  .script-sheet :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
    margin-inline-start: -0.3rem;
  }

  /* ---- letter cards: paper tiles with an ink wash ------------------------------------------- */
  .script-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
  }
  .script-card {
    position: relative;
    display: grid;
    grid-template: 1fr auto auto 1fr / 1.15fr 1fr;
    align-items: center;
    column-gap: 0.4rem;
    min-height: clamp(4.7rem, 12vh, 7rem);
    padding: 0.3rem 0.8rem;
    border: 2px solid var(--play-line);
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: 2px 3px 0 var(--play-line);
    color: inherit;
    cursor: pointer;
    overflow: hidden;
    transition:
      translate 0.18s var(--ease-spring),
      box-shadow 0.18s;
  }
  @media (hover: hover) {
    .script-card:hover {
      translate: 0 -3px;
      box-shadow: 3px 6px 0 var(--play-line);
    }
  }
  .script-card:active {
    translate: 1px 2px;
    box-shadow: 1px 1px 0 var(--play-line);
  }
  .script-card:focus-visible,
  .script-sheet:focus-visible,
  .script-option:focus-visible,
  .script-chip:focus-visible {
    outline: 3px dashed var(--desk-sun);
    outline-offset: 3px;
  }
  /* A tap spreads a drop of ink under the letter. */
  .script-card::before {
    content: '';
    position: absolute;
    inset: 0;
    margin: auto;
    width: 5rem;
    height: 5rem;
    border-radius: 47% 53% 44% 56% / 55% 46% 54% 45%;
    background: var(--desk-sun);
    opacity: 0;
  }
  .script-card:global(.inked)::before {
    animation: script-ink-drop 0.8s ease-out;
  }
  .script-card:global(.inked) .script-letter {
    animation: script-letter-hop 0.5s var(--ease-spring);
  }
  .script-card > * {
    position: relative;
  }
  .script-letter {
    grid-area: 1 / 1 / -1;
    justify-self: center;
    font-family: var(--font-display);
    font-size: clamp(2.6rem, 13vw, 3.4rem);
    line-height: 1.1;
  }
  /* Kana pair up tightly, Arabic letters need the extra height to read. */
  .script[data-script='ar'] .script-letter,
  .script[data-script='fa'] .script-letter {
    font-size: clamp(2.8rem, 14vw, 3.6rem);
  }
  .script-latin {
    grid-area: 2 / 2;
    justify-self: start;
    font-size: 1.25rem;
    font-weight: 900;
    line-height: 1.2;
  }
  .script-name {
    grid-area: 3 / 2;
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    max-width: 100%;
    overflow: hidden;
    color: var(--desk-ink-soft);
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
  }
  .script-name :global(svg) {
    flex: none;
    width: 0.95rem;
    height: 0.95rem;
  }
  .script-new::after {
    content: '';
    position: absolute;
    inset-block-start: 0.45rem;
    inset-inline-end: 0.45rem;
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: var(--desk-sun);
  }
  .script-start {
    justify-self: center;
    width: min(100%, 20rem);
    min-height: 3.3rem;
    margin-block-start: 0.2rem;
    font-size: 1rem;
  }
  .script-start.ready {
    animation: script-ready 1.1s ease-in-out 3;
  }

  /* ---- quiz: the cue card and the four answer tiles ------------------------------------------ */
  .script-question {
    display: grid;
    gap: 0.8rem;
  }
  .script-cue-card {
    position: relative;
    display: grid;
    grid-template-rows: 1fr 2.4rem;
    place-items: center;
    height: clamp(10.5rem, 30vh, 16rem);
    padding: 1.1rem 1rem 0.5rem;
    border: 2px solid var(--play-line);
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background:
      repeating-linear-gradient(0deg, transparent 0 1.6rem, var(--desk-rule) 1.6rem calc(1.6rem + 1px)),
      linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: 4px 4px 0 var(--play-line);
    animation: script-card-in 0.4s var(--ease-spring) backwards;
  }
  .script-cue-card.right {
    border-color: var(--go);
    box-shadow: 4px 4px 0 var(--go);
    animation: script-settle 0.45s var(--ease-spring);
  }
  .script-cue-card.wrong {
    border-color: var(--no);
    box-shadow: 4px 4px 0 var(--no);
    animation: script-shake 0.4s ease;
  }
  .script-cue-glyph {
    font-family: var(--font-display);
    font-size: clamp(4.2rem, 24vw, 7rem);
    line-height: 1;
  }
  .script-cue-answer {
    font-family: var(--font-display);
    font-size: 1.9rem;
    line-height: 1.2;
  }
  .script-cue-answer b {
    display: inline-block;
    font-weight: 400;
    animation: script-answer-in 0.4s var(--ease-spring);
  }
  /* A strip of washi tape holding the paper down. */
  .script-tape {
    position: absolute;
    inset-block-start: -0.55rem;
    inset-inline: 0;
    width: 4.4rem;
    height: 1.1rem;
    margin-inline: auto;
    border-inline: 1px dashed color-mix(in srgb, var(--desk-ink) 25%, transparent);
    background: color-mix(in srgb, var(--desk-sun) 70%, transparent);
    rotate: -2deg;
  }
  .script-cue {
    margin: 0;
    font-weight: 800;
    line-height: 1.35;
    text-align: center;
  }
  .script-options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
  }
  .script-option {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    min-height: clamp(4.4rem, 11.5vh, 6rem);
    padding: 0.4rem 1.9rem 0.3rem;
    border: 2px solid var(--play-line);
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: var(--desk-paper);
    box-shadow: 2px 3px 0 var(--play-line);
    color: inherit;
    cursor: pointer;
    transition:
      translate 0.15s,
      box-shadow 0.15s,
      opacity 0.2s;
    animation: script-option-in 0.4s calc(100ms + var(--at) * 55ms) var(--ease-spring) backwards;
  }
  @media (hover: hover) {
    .script-option:hover:not(:disabled) {
      translate: 0 -2px;
      box-shadow: 3px 5px 0 var(--play-line);
    }
  }
  .script-option:active:not(:disabled) {
    translate: 1px 2px;
    box-shadow: 1px 1px 0 var(--play-line);
  }
  .script-option:disabled {
    cursor: default;
  }
  .script-option.muted {
    opacity: 0.6;
  }
  .script-option-text {
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 7vw, 2.1rem);
    line-height: 1.15;
  }
  .script-option small {
    min-height: 1.3rem;
    font-size: 1rem;
    font-weight: 800;
    line-height: 1.3;
  }
  .script-option-key,
  .script-option-mark {
    position: absolute;
    inset-block-start: 0.4rem;
    inset-inline-start: 0.45rem;
    display: grid;
    place-items: center;
    width: 1.3rem;
    height: 1.3rem;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    font-size: 0.75rem;
    font-weight: 900;
    opacity: 0.55;
  }
  .script-option-mark {
    inset-inline: auto 0.45rem;
    border: 0;
    opacity: 1;
  }
  .script-option-mark :global(svg) {
    width: 100%;
    height: 100%;
  }
  .script-right {
    border-color: var(--go);
    background: color-mix(in srgb, var(--go) 22%, var(--desk-paper));
    box-shadow: 2px 3px 0 var(--go);
    animation: script-settle 0.45s var(--ease-spring);
  }
  .script-wrong {
    border-color: var(--no);
    background: color-mix(in srgb, var(--no) 16%, var(--desk-paper));
    box-shadow: 2px 3px 0 var(--no);
    animation: script-shake 0.4s ease;
  }
  .script-foot {
    display: grid;
    align-items: center;
    justify-items: center;
    min-height: 2.8rem;
  }
  .script-foot > * {
    grid-area: 1 / 1;
  }
  .script-foot .btn-play {
    width: min(100%, 18rem);
    animation: script-answer-in 0.35s var(--ease-spring);
  }
  .script-keys {
    margin: 0;
    color: var(--desk-ink-soft);
    font-size: var(--text-xs);
    font-weight: 800;
  }
  @media (pointer: coarse) {
    .script-keys,
    .script-option-key {
      display: none;
    }
  }

  /* ---- result ------------------------------------------------------------------------------- */
  .script-missed-label {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 800;
  }
  .script-missed {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;
  }
  .script-chip {
    display: inline-flex;
    align-items: baseline;
    gap: 0.35rem;
    padding: 0.25rem 0.8rem;
    border: 2px solid var(--play-line);
    border-radius: 0.8rem 0.5rem 0.75rem 0.55rem;
    background: var(--desk-paper);
    box-shadow: 1px 2px 0 var(--play-line);
    color: inherit;
    font-family: var(--font-display);
    font-size: 1.4rem;
    line-height: 1.3;
    cursor: pointer;
  }
  .script-chip small {
    font-family: var(--font-body);
    font-size: var(--text-xs);
    font-weight: 800;
  }
  .script-next span {
    font-size: 1.05rem;
    letter-spacing: 0;
    text-transform: none;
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
  @keyframes script-ink-drop {
    0% {
      opacity: 0.6;
      scale: 0.1;
    }
    100% {
      opacity: 0;
      scale: 1.9;
      rotate: 40deg;
    }
  }
  @keyframes script-letter-hop {
    40% {
      translate: 0 -0.35rem;
      scale: 1.22;
    }
  }
  @keyframes script-ready {
    50% {
      scale: 1.05;
    }
  }
  @keyframes script-card-in {
    from {
      opacity: 0;
      translate: 0 -1.4rem;
      rotate: -3deg;
    }
  }
  @keyframes script-option-in {
    from {
      opacity: 0;
      translate: 0 0.7rem;
    }
  }
  @keyframes script-answer-in {
    from {
      opacity: 0;
      translate: 0 0.5rem;
      scale: 0.8;
    }
  }
  @keyframes script-settle {
    45% {
      scale: 1.04;
    }
  }
  @keyframes script-shake {
    20%,
    60% {
      translate: -5px 0;
    }
    40%,
    80% {
      translate: 4px 0;
    }
  }

  /* ---- wide screens: the wings appear ------------------------------------------------------- */
  @media (min-width: 700px) {
    .script-grid {
      grid-template-columns: repeat(5, 1fr);
    }
    /* Five to a row: the reading moves under the letter. */
    .script-card {
      grid-template: auto auto auto / 1fr;
      align-content: center;
      justify-items: center;
      min-height: 8.4rem;
      padding-inline: 0.3rem;
    }
    .script-letter,
    .script-latin,
    .script-name {
      grid-area: auto;
      justify-self: center;
    }
    /* Arabic letters reach far below their line; the reading keeps clear of them. */
    .script[data-script='ar'] .script-letter,
    .script[data-script='fa'] .script-letter {
      line-height: 1.55;
    }
    .script-sheets {
      flex-wrap: wrap;
      justify-content: center;
      margin-inline: 0;
      padding-inline: 0;
    }
    .script-sheet {
      min-height: 2.1rem;
      padding: 0.15rem 0.65rem;
      font-size: 0.9375rem;
    }
  }
  @media (min-width: 1024px) {
    .script {
      padding-block-start: 1.2rem;
    }
    .script-theatre {
      grid-template-columns: 7rem minmax(0, 1fr) 7rem;
      align-items: start;
    }
    .script-wing {
      position: sticky;
      top: 3.5rem;
      display: grid;
      justify-items: center;
      margin-block-start: 3.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .script-card,
    .script-option,
    .script-sheet {
      transition: none;
    }
    .script-card:global(.inked)::before,
    .script-card:global(.inked) .script-letter,
    .script-start.ready,
    .script-cue-card,
    .script-cue-card.right,
    .script-cue-card.wrong,
    .script-cue-answer b,
    .script-option,
    .script-right,
    .script-wrong,
    .script-foot .btn-play {
      animation: none;
    }
    .script-card:hover,
    .script-option:hover:not(:disabled) {
      translate: none;
    }
  }
</style>
