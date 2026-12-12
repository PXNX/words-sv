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

  const SPEECH_LOCALE: Record<string, string> = { de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES', pt: 'pt-PT', uk: 'uk-UA', ru: 'ru-RU', el: 'el-GR', ar: 'ar-SA', fa: 'fa-IR', ja: 'ja-JP', zh: 'zh-CN' };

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
      const others = shuffled(letters.filter((other) => other.letter !== letter.letter && other.latin !== letter.latin), Math.random).slice(0, 3);
      const options = askScript
        ? shuffled([letter, ...others], Math.random).map((option) => option.letter)
        : shuffled([letter, ...others], Math.random).map((option) => option.latin);
      return { cue: askScript ? letter.latin : letter.letter, options, answer: askScript ? letter.letter : letter.latin, letter, askScript };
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
      if (event.key === 'Enter' && !onControl) { event.preventDefault(); startQuiz(); }
      return;
    }
    const action = quizKeyAction(event.key, { choices: questions[index]?.options.length ?? 0, answer: picked === null ? null : picked === questions[index]?.answer ? 'correct' : 'wrong' });
    if (action?.type === 'choose') {
      const option = questions[index]?.options[action.index];
      if (option) { event.preventDefault(); choose(option); }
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

<main class="script" dir={info?.direction ?? 'auto'} lang={language} data-script={language}>
  <!-- The desk: an open copybook, an inkwell and a brush drawn in the app palette. -->
  <div class="script-desk" aria-hidden="true">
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
    <div class="script-theatre">
      <div class="script-panel">
        <div class="script-empty-card panel-play">
          <span class="script-empty-mark" aria-hidden="true">✦</span>
          <p class="script-empty">{m.script_unavailable({}, locale)}</p>
          <a class="btn-play btn-play-soft btn-play-sm" href="/settings">{m.settings({}, locale)}</a>
        </div>
      </div>
    </div>
  {:else}
    <div class="script-theatre">
      <!-- The wings are set dressing: a copybook on one side, an inkwell and brush on the other. -->
      <aside class="script-wing" aria-hidden="true">
        <div class="script-wing-card script-book">
          <span class="script-wing-stamp">{m.script_kicker({}, locale)}</span>
          <ul class="script-book-rows">
            {#each info.letters.slice(0, 5) as letter (letter.letter)}
              <li class="script-book-row">
                <span class="script-book-letter" dir={info.direction}>{letter.letter}</span>
                <span class="script-book-latin">{letter.latin}</span>
              </li>
            {/each}
          </ul>
        </div>
      </aside>

      <div class="script-panel">
        {#if stage === 'learn'}
          <header class="script-header">
            <div class="script-heading">
              <p class="script-kicker">{m.script_kicker({}, locale)}</p>
              <h1>{m.script_learn({}, locale)}</h1>
              <p class="script-sample" aria-hidden="true">
                {#each info.letters.slice(0, 6) as letter (letter.letter)}
                  <span dir={info.direction}>{letter.letter}</span>
                {/each}
              </p>
            </div>
            <button type="button" class="btn-play script-start" onclick={startQuiz}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4Z" /><path d="M14 5l3 3" /></svg>
              {m.script_quiz({}, locale)}
            </button>
          </header>
          <div class="script-grid">
            {#each info.letters as letter (letter.letter)}
              <button
                type="button"
                class="script-card"
                class:script-new={!tapped.has(letter.letter)}
                onclick={() => {
                  tapped = new Set(tapped).add(letter.letter);
                  haptic('tap');
                  speak(letter.name ?? letter.letter);
                }}
                onkeydown={onCardGridKeydown}
              >
                {#if !tapped.has(letter.letter)}<span class="sr-only">{m.script_new({}, locale)}</span>{/if}
                <span class="script-letter" dir={info.direction}>{letter.letter}</span>
                <span class="script-latin">{letter.latin}</span>
                {#if letter.name}
                  <span class="script-name">
                    <svg class="script-speaker" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16 8.5a5 5 0 0 1 0 7" /></svg>
                    {letter.name}
                  </span>
                {/if}
              </button>
            {/each}
          </div>
        {:else if stage === 'quiz'}
          <div class="script-quiz panel-play">
            <div class="script-quiz-head">
              <p class="script-quiz-title">{m.script_quiz({}, locale)}</p>
              <div
                class="script-progress"
                role="progressbar"
                aria-label={m.script_quiz({}, locale)}
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={index + 1}
              >
                <svg class="script-ring" viewBox="0 0 40 40" aria-hidden="true">
                  <circle class="script-ring-track" cx="20" cy="20" r="16" pathLength="100" />
                  <circle class="script-ring-fill" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="100" stroke-dashoffset={100 - progressPercent} />
                </svg>
                <span class="script-progress-num" aria-hidden="true">{index + 1}<small>/{questions.length}</small></span>
              </div>
            </div>

            {#key index}
              <div class="script-question">
                <div class="script-cue-card" aria-hidden="true">
                  <span class="script-tape"></span>
                  <span class="script-cue-glyph" dir={questions[index]!.askScript ? 'auto' : info.direction}>{questions[index]!.cue}</span>
                </div>
                <p class="script-cue">
                  {questions[index]!.askScript
                    ? m.script_pick_script({ latin: questions[index]!.cue }, locale)
                    : m.script_pick_latin({ letter: questions[index]!.cue }, locale)}
                </p>
                <div class="script-options">
                  {#each questions[index]!.options as option, optionIndex}
                    <button
                      type="button"
                      class="script-option"
                      class:script-right={picked !== null && option === questions[index]!.answer}
                      class:script-wrong={picked === option && option !== questions[index]!.answer}
                      disabled={picked !== null}
                      onclick={() => choose(option)}
                    >
                      <span class="script-option-key" aria-hidden="true">{optionIndex + 1}</span>
                      <span class="script-option-text" dir={questions[index]!.askScript ? info.direction : 'auto'}>{option}</span>
                      {#if picked !== null && option === questions[index]!.answer}
                        <span class="script-option-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                      {:else if picked === option}
                        <span class="script-option-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18" /></svg></span>
                      {/if}
                    </button>
                  {/each}
                </div>
                {#if picked !== null}
                  <button type="button" class="btn-play btn-play-go script-next" bind:this={nextButton} onclick={advance}>{m.continue_button({}, locale)}</button>
                {/if}
                <p class="script-keys" aria-hidden="true">{m.quiz_keys({ count: questions[index]!.options.length }, locale)}</p>
              </div>
            {/key}
          </div>
        {:else}
          <div class="script-result-card panel-play" class:script-perfect={questions.length > 0 && known === questions.length} class:script-medal-low={resultPercent < 50}>
            <span class="script-tape" aria-hidden="true"></span>
            <div class="script-medal" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <circle class="script-medal-track" cx="60" cy="60" r="50" pathLength="100" />
                <circle class="script-medal-fill" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="100" style="--offset: {100 - resultPercent}" />
              </svg>
              <span class="script-medal-score">{known}<small>/{questions.length}</small></span>
            </div>
            <p class="script-result" role="status">{m.script_result({ known, total: questions.length }, locale)}</p>
            {#if missed.length}
              <p class="script-missed-label">{m.script_missed({}, locale)}</p>
              <div class="script-missed">
                {#each missed as letter (letter.letter)}<span class="script-chip" dir={info.direction}>{letter.letter}<small>{letter.latin}</small></span>{/each}
              </div>
            {/if}
            <button type="button" class="btn-play btn-play-ink script-replay" onclick={startQuiz}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></svg>
              {m.script_again({}, locale)}
            </button>
          </div>
        {/if}
      </div>

      <aside class="script-wing" aria-hidden="true">
        <div class="script-wing-card script-ink">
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
    position: relative;
    isolation: isolate;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    width: 100%;
    padding: clamp(3.2rem, 10vw, 3.8rem) clamp(1rem, 5vw, 2rem) 2rem;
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
    position: absolute;
    inset-inline: 0;
    top: 0;
    z-index: -1;
    height: clamp(12rem, 34vw, 20rem);
    overflow: hidden;
    opacity: .5;
    pointer-events: none;
    -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent);
    mask-image: linear-gradient(180deg, #000 55%, transparent);
  }
  :global(html.dark) .script-desk { opacity: .42; }
  .script-desk svg { width: 100%; height: 100%; }
  .desk-edge { stroke: var(--desk-rule); stroke-width: 2; }
  .desk-paper { fill: var(--desk-paper); stroke: var(--desk-ink); stroke-width: 2; stroke-linejoin: round; }
  .desk-paper-2 { fill: var(--desk-paper-2); }
  .desk-spine { stroke: var(--desk-ink-soft); stroke-width: 1.5; }
  .desk-rule { fill: none; stroke: var(--desk-rule); stroke-width: 1.3; }
  .desk-stroke { fill: none; stroke: var(--desk-ink); stroke-width: 2.4; stroke-linecap: round; opacity: .5; }
  .desk-stroke-accent { stroke: var(--desk-accent); opacity: .7; }
  .desk-stroke-soft { opacity: .25; }
  .desk-glass { fill: color-mix(in oklch, var(--desk-paper) 70%, transparent); stroke: var(--desk-ink); stroke-width: 2; }
  .desk-glass-top { fill: var(--desk-paper); stroke: var(--desk-ink); stroke-width: 1.6; }
  .desk-glass-glint { stroke: var(--desk-paper); stroke-width: 2; stroke-linecap: round; opacity: .8; }
  .desk-inkfill { fill: var(--desk-ink); opacity: .82; }
  .desk-cork { fill: var(--desk-accent); stroke: var(--desk-ink); stroke-width: 1.6; }
  .desk-handle { stroke: var(--desk-ink); stroke-width: 5; stroke-linecap: round; }
  .desk-ferrule { fill: var(--desk-sun); stroke: var(--desk-ink); stroke-width: 1.6; stroke-linejoin: round; }
  .desk-bristle { fill: var(--desk-ink); opacity: .8; }
  .desk-drop { fill: var(--desk-ink); opacity: .55; }
  .desk-drop-soft { opacity: .28; }
  .desk-spark { fill: var(--desk-sun); opacity: .8; }
  .desk-spark-soft { opacity: .45; }

  /* ---- the three-part stage: wings, content, wings ------------------------------------------- */
  .script-theatre {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: clamp(1rem, 3vw, 1.6rem);
    width: 100%;
    max-width: 58rem;
    margin-inline: auto;
  }
  .script-panel { display: grid; align-content: start; gap: .9rem; width: 100%; max-width: 40rem; min-width: 0; }
  /* Below a wide desktop there is no room for the wings; the panel takes the whole width. */
  .script-wing { display: none; }

  /* ---- header: the copybook title ----------------------------------------------------------- */
  .script-header {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: .8rem;
    padding-bottom: .55rem;
  }
  .script-header::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    height: 2px;
    background: linear-gradient(90deg, var(--desk-ink), transparent 75%);
    opacity: .16;
  }
  .script-heading { display: grid; gap: .15rem; min-width: 0; }
  .script-kicker {
    display: flex;
    align-items: center;
    gap: .45rem;
    margin: 0;
    color: var(--desk-accent);
    font-size: .8125rem;
    font-weight: 900;
    letter-spacing: .12em;
    text-transform: uppercase;
  }
  .script-kicker::before { content: ''; width: 1.3rem; height: 2px; background: currentColor; }
  :global(html.dark) .script-kicker { color: var(--desk-sun); }
  .script-header h1 { margin: 0; font-family: var(--font-display, 'DM Serif Display', serif); font-size: clamp(1.8rem, 5vw, 2.35rem); font-weight: 400; line-height: 1.02; }
  .script-sample { display: flex; gap: .5rem; margin: .15rem 0 0; font-family: var(--font-display, 'DM Serif Display', serif); font-size: 1rem; opacity: .35; }
  .script-start { flex: none; }

  /* ---- letter cards: paper tiles with an ink wash ------------------------------------------- */
  .script-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(5.6rem, 1fr)); gap: .55rem; padding-top: .1rem; }
  .script-card {
    position: relative;
    display: grid;
    justify-items: center;
    align-content: center;
    gap: .05rem;
    min-height: 5.4rem;
    padding: .6rem .4rem .55rem;
    border: 1.5px solid color-mix(in oklch, var(--desk-ink) 26%, transparent);
    border-bottom-width: 3px;
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7), 0 2px 0 var(--desk-shadow);
    color: inherit;
    font: inherit;
    cursor: pointer;
    rotate: var(--tilt, 0deg);
    transition: translate .18s var(--ease-spring, ease), rotate .18s var(--ease-spring, ease), border-color .15s, box-shadow .18s;
  }
  :global(html.dark) .script-card { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .08), 0 2px 0 var(--desk-shadow); }
  /* A hair of tilt makes the grid look laid by hand; the third card has none so rows stay calm. */
  .script-card:nth-child(3n + 1) { --tilt: -.4deg; }
  .script-card:nth-child(3n + 2) { --tilt: .35deg; }
  .script-card::before {
    content: '';
    position: absolute;
    inset: 12% 18% 30%;
    border-radius: 50%;
    background: radial-gradient(closest-side, color-mix(in oklch, var(--desk-sun) 18%, transparent), transparent);
    opacity: 0;
    transition: opacity .18s;
  }
  @media (hover: hover) {
    .script-card:hover { translate: 0 -3px; rotate: 0deg; border-color: color-mix(in oklch, var(--desk-sun) 60%, var(--desk-ink)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7), 0 5px 0 var(--desk-shadow), 0 8px 18px color-mix(in oklch, var(--desk-sun) 22%, transparent); }
    .script-card:hover::before { opacity: 1; }
  }
  .script-card:focus-visible { rotate: 0deg; outline: 3px dashed var(--desk-sun); outline-offset: 3px; }
  .script-card:focus-visible::before { opacity: 1; }
  .script-card:active { translate: 1px 1px; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7), 0 1px 0 var(--desk-shadow); }
  .script-letter { font-family: var(--font-display, 'DM Serif Display', serif); font-size: clamp(1.8rem, 6vw, 2.2rem); font-weight: 400; line-height: 1.05; }
  /* Script-specific type: kana pair up tightly, Arabic letters need the extra height to read. */
  .script[data-script='ja'] .script-letter { font-size: clamp(1.5rem, 5vw, 1.9rem); }
  .script[data-script='ar'] .script-letter,
  .script[data-script='fa'] .script-letter { font-size: clamp(2rem, 7vw, 2.5rem); }
  .script-latin { font-size: .84rem; font-weight: 800; opacity: .7; }
  .script-name {
    display: inline-flex;
    align-items: center;
    gap: .18rem;
    max-width: 100%;
    overflow: hidden;
    font-size: .7rem;
    font-weight: 600;
    opacity: .5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .script-speaker { width: .7rem; height: .7rem; flex: none; }
  .script-new::after {
    content: '';
    position: absolute;
    top: .45rem;
    inset-inline-end: .45rem;
    width: .5rem;
    height: .5rem;
    border-radius: 50%;
    background: var(--desk-sun);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--desk-sun) 22%, transparent);
  }

  /* ---- quiz: the cue card and the four answer tiles ------------------------------------------ */
  .script-quiz { display: grid; gap: .9rem; padding: clamp(.9rem, 3vw, 1.25rem); }
  .script-quiz-head { display: flex; align-items: center; justify-content: space-between; gap: .8rem; }
  .script-quiz-title { margin: 0; font-family: var(--font-display, 'DM Serif Display', serif); font-size: 1.15rem; font-weight: 400; }
  .script-progress { position: relative; display: grid; place-items: center; width: 3.1rem; height: 3.1rem; flex: none; }
  .script-ring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
  .script-ring-track { fill: none; stroke: color-mix(in oklch, currentColor 14%, transparent); stroke-width: 4; }
  .script-ring-fill { fill: none; stroke: var(--desk-sun); stroke-width: 4; stroke-linecap: round; transition: stroke-dashoffset .4s var(--ease-out, ease); }
  .script-progress-num { font-size: .76rem; font-weight: 900; line-height: 1; }
  .script-progress-num small { font-size: .55rem; opacity: .55; }

  .script-question { display: grid; gap: .8rem; }
  .script-cue-card {
    position: relative;
    display: grid;
    place-items: center;
    min-height: clamp(6.5rem, 22vw, 8.5rem);
    padding: 1.2rem 1rem 1rem;
    overflow: hidden;
    border: 2px solid color-mix(in oklch, var(--desk-ink) 30%, transparent);
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: inset 0 0 0 3px color-mix(in oklch, var(--desk-paper) 60%, transparent), 0 3px 0 var(--desk-shadow);
  }
  /* Ruled copybook lines, then a warm ink wash under the big cue glyph. */
  .script-cue-card::before {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(0deg, transparent 0 1.6rem, var(--desk-rule) 1.6rem calc(1.6rem + 1px));
    opacity: .5;
  }
  .script-cue-card::after {
    content: '';
    position: absolute;
    inset: 18% 12% auto;
    height: 68%;
    background: radial-gradient(55% 60% at 50% 55%, color-mix(in oklch, var(--desk-sun) 20%, transparent), transparent 72%);
  }
  .script-cue-glyph { position: relative; z-index: 1; font-family: var(--font-display, 'DM Serif Display', serif); font-size: clamp(2.6rem, 13vw, 3.8rem); line-height: 1; animation: script-ink-in .4s var(--ease-out, ease) both; }
  .script-cue-glyph[dir='rtl'] { font-size: clamp(3rem, 15vw, 4.2rem); }
  /* A strip of washi tape holding the paper down. */
  .script-tape {
    position: absolute;
    top: .45rem;
    inset-inline: 0;
    z-index: 2;
    width: 4.2rem;
    height: 1.05rem;
    margin-inline: auto;
    rotate: -2deg;
    background: color-mix(in oklch, var(--desk-sun) 42%, transparent);
    border-inline: 1px dashed color-mix(in oklch, var(--desk-ink) 25%, transparent);
    opacity: .75;
  }
  .script-cue { margin: 0; text-align: center; font-size: 1rem; font-weight: 800; line-height: 1.35; }

  .script-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .55rem; }
  .script-option {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 3.4rem;
    padding: .7rem 1.5rem;
    border: 2px solid color-mix(in oklch, var(--desk-ink) 24%, transparent);
    border-bottom-width: 3px;
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: 0 2px 0 var(--desk-shadow);
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: translate .15s, border-color .15s, box-shadow .15s, background-color .15s;
  }
  @media (hover: hover) {
    .script-option:hover:not(:disabled) { translate: 0 -2px; border-color: var(--desk-sun); box-shadow: 0 4px 0 var(--desk-shadow); }
  }
  .script-option:focus-visible { outline: 3px dashed var(--desk-sun); outline-offset: 3px; }
  .script-option:disabled { cursor: default; }
  .script-option-key {
    position: absolute;
    top: .35rem;
    inset-inline-start: .45rem;
    display: grid;
    place-items: center;
    width: 1.05rem;
    height: 1.05rem;
    border: 1px solid color-mix(in oklch, var(--desk-ink) 30%, transparent);
    border-radius: 50%;
    font-size: .58rem;
    font-weight: 900;
    opacity: .55;
  }
  .script-option-text { font-family: var(--font-display, 'DM Serif Display', serif); font-size: clamp(1.15rem, 4.5vw, 1.5rem); line-height: 1.1; }
  .script-option-mark { position: absolute; inset-inline-end: .5rem; top: 50%; translate: 0 -50%; width: 1.15rem; height: 1.15rem; }
  .script-option-mark svg { width: 100%; height: 100%; stroke-width: 3.2; }
  .script-right {
    border-color: var(--color-success, #34824d) !important;
    background: color-mix(in oklch, var(--color-success, #34824d) 18%, var(--desk-paper)) !important;
    box-shadow: 0 2px 0 color-mix(in oklch, var(--color-success, #34824d) 45%, transparent);
    animation: script-settle .4s var(--ease-spring, ease) both;
  }
  .script-right .script-option-mark { color: var(--color-success, #34824d); }
  .script-wrong {
    border-color: var(--color-error, #b54442) !important;
    background: color-mix(in oklch, var(--color-error, #b54442) 16%, var(--desk-paper)) !important;
    box-shadow: 0 2px 0 color-mix(in oklch, var(--color-error, #b54442) 45%, transparent);
    animation: script-shake .32s ease both;
  }
  .script-wrong .script-option-mark { color: var(--color-error, #b54442); }

  .script-keys { margin: .15rem 0 0; text-align: center; color: var(--desk-ink-soft); font-size: .75rem; font-weight: 800; letter-spacing: .04em; }
  .script-next { justify-self: center; }
  @media (pointer: coarse) { .script-keys { display: none; } }

  /* ---- result: the round summary ------------------------------------------------------------ */
  .script-result-card {
    position: relative;
    display: grid;
    justify-items: center;
    gap: .75rem;
    padding: clamp(1.3rem, 5vw, 2rem) clamp(1rem, 4vw, 1.6rem);
    text-align: center;
  }
  .script-result-card .script-tape { top: -.5rem; }
  .script-medal { position: relative; display: grid; place-items: center; width: clamp(7.2rem, 30vw, 9rem); aspect-ratio: 1; animation: script-pop .5s var(--ease-spring, ease) both; }
  .script-medal svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
  .script-medal-track { fill: none; stroke: color-mix(in oklch, currentColor 13%, transparent); stroke-width: 7; }
  .script-medal-fill { fill: none; stroke: var(--skill-grammar, #34824d); stroke-width: 7; stroke-linecap: round; stroke-dashoffset: var(--offset, 0); animation: script-ring-draw .8s var(--ease-out, ease) both; }
  .script-medal-low .script-medal-fill { stroke: var(--color-error, #b54442); }
  .script-medal-score { font-family: var(--font-display, 'DM Serif Display', serif); font-size: clamp(2rem, 9vw, 2.6rem); line-height: 1; }
  .script-medal-score small { margin-inline-start: .1em; font-size: .42em; opacity: .5; }
  /* A perfect round gets a small twinkle at the medal's corner. */
  .script-perfect .script-medal::after { content: '✦'; position: absolute; top: -.2rem; inset-inline-end: -.1rem; color: var(--desk-sun); font-size: 1.2rem; animation: script-twinkle 1.6s ease-in-out infinite alternate; }
  .script-result { margin: 0; font-family: var(--font-display, 'DM Serif Display', serif); font-size: clamp(1.25rem, 4.5vw, 1.6rem); font-weight: 400; line-height: 1.15; }
  .script-missed-label { margin: .1rem 0 0; color: var(--desk-accent); font-size: .75rem; font-weight: 900; letter-spacing: .1em; text-transform: uppercase; }
  :global(html.dark) .script-missed-label { color: var(--desk-sun); }
  .script-missed { display: flex; flex-wrap: wrap; justify-content: center; gap: .4rem; }
  .script-chip {
    display: inline-flex;
    align-items: baseline;
    gap: .25rem;
    padding: .3rem .65rem;
    border: 1.5px solid color-mix(in oklch, var(--desk-ink) 22%, transparent);
    border-bottom-width: 2.5px;
    border-radius: .8rem .5rem .75rem .55rem;
    background: linear-gradient(180deg, var(--desk-paper), var(--desk-paper-2));
    box-shadow: 0 1px 0 var(--desk-shadow);
    font-family: var(--font-display, 'DM Serif Display', serif);
    font-size: 1.05rem;
    line-height: 1.1;
    animation: script-chip-in .35s var(--ease-spring, ease) both;
  }
  .script-chip small { font-family: var(--font-body, 'DM Sans', sans-serif); font-size: .62rem; font-weight: 800; opacity: .55; }
  .script-replay { margin-top: .2rem; }
  .script-replay svg { width: 1rem; height: 1rem; }

  /* ---- empty state ------------------------------------------------------------------------- */
  .script-empty-card { display: grid; justify-items: start; gap: .8rem; max-width: 34rem; padding: clamp(1rem, 4vw, 1.4rem); }
  .script-empty-mark { color: var(--desk-sun); font-size: 1.2rem; }
  .script-empty { margin: 0; font-size: .95rem; font-weight: 700; line-height: 1.45; opacity: .75; }

  /* ---- wings: the copybook and the inkwell -------------------------------------------------- */
  .script-wing-card { width: 100%; border: 2px solid var(--play-line, #172a45); background: var(--desk-paper); box-shadow: 4px 4px 0 var(--desk-shadow); color: var(--desk-ink); }
  :global(html.dark) .script-wing-card { border-color: rgba(255, 253, 247, .45); }
  .script-book { display: grid; gap: .5rem; padding: .65rem .55rem .8rem; rotate: -2.5deg; border-radius: 12px 8px 12px 9px / 9px 12px 8px 12px; }
  .script-wing-stamp { color: var(--desk-accent); font-size: .55rem; font-weight: 900; letter-spacing: .12em; text-align: center; text-transform: uppercase; }
  :global(html.dark) .script-wing-stamp { color: var(--desk-sun); }
  .script-book-rows { display: grid; gap: .3rem; margin: 0; padding: 0; list-style: none; }
  .script-book-row { display: flex; align-items: baseline; justify-content: space-between; gap: .2rem; padding-bottom: .12rem; border-bottom: 1px dashed var(--desk-rule); }
  .script-book-letter { font-family: var(--font-display, 'DM Serif Display', serif); font-size: 1.15rem; line-height: 1; }
  .script-book-latin { font-size: .6rem; font-weight: 800; opacity: .5; }
  .script-ink { display: grid; justify-items: center; gap: .4rem; padding: .8rem .5rem; rotate: 2.5deg; border-radius: 10px 14px 9px 13px / 13px 9px 14px 10px; }
  .script-ink svg { width: 4.2rem; height: auto; }

  /* ---- motion ------------------------------------------------------------------------------- */
  @keyframes script-ink-in { from { opacity: 0; scale: .82; rotate: -2deg; } }
  @keyframes script-settle { 0% { scale: 1; } 45% { scale: 1.03; } 100% { scale: 1; } }
  @keyframes script-shake { 20% { translate: -5px 0; } 45% { translate: 4px 0; } 70% { translate: -2px 0; } }
  @keyframes script-pop { from { opacity: 0; scale: .8; } }
  @keyframes script-ring-draw { from { stroke-dashoffset: 100; } }
  @keyframes script-chip-in { from { opacity: 0; translate: 0 .4rem; scale: .9; } }
  @keyframes script-twinkle { to { opacity: .35; scale: .8; } }

  /* ---- wide screens: the wings appear ------------------------------------------------------- */
  @media (min-width: 1024px) {
    .script-theatre { grid-template-columns: 7rem minmax(0, 1fr) 7rem; align-items: start; }
    .script-wing { position: sticky; top: .5rem; display: grid; justify-items: center; }
    .script-panel { justify-self: center; }
  }
  @media (min-width: 900px) { .script-grid { grid-template-columns: repeat(auto-fill, minmax(6.4rem, 1fr)); } }

  @media (max-width: 420px) {
    .script { padding-inline: .8rem; }
    .script-header { align-items: start; }
    .script-start { width: 100%; }
    .script-options { gap: .45rem; }
    .script-option { min-height: 3.1rem; padding-inline: 1.2rem; }
    .script-cue-card { min-height: 5.8rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    .script-card, .script-option, .script-ring-fill { transition: none; }
    .script-cue-glyph, .script-right, .script-wrong, .script-medal, .script-medal-fill, .script-chip, .script-perfect .script-medal::after { animation: none; }
  }
  @media (prefers-reduced-motion: reduce) and (hover: hover) {
    .script-card:hover, .script-option:hover:not(:disabled) { translate: none; }
  }
</style>
