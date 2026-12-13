<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordDefinitions, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { num } from '#lib/format/num.svelte.js';
  import { anagramCandidates, isAnagramSolved, nextAnagramWord, scrambleWord } from './anagram';
  import AnagramScenery from './AnagramScenery.svelte';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import { onDestroy, untrack } from 'svelte';
  import { flip } from 'svelte/animate';
  import { prefersReducedMotion } from 'svelte/motion';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  type Tile = { id: number; letter: string };

  let target = $state('');
  let pool = $state<Tile[]>([]);
  let answer = $state<Tile[]>([]);
  let recent = $state<string[]>([]);
  let won = $state(false);
  let shaking = $state(false);
  let recorded = '';
  let nextId = 0;
  let winCombo = $state(0);
  // The tile that just landed gets a short flight from its old pool spot to its slot.
  let flight = $state<{ id: number; dx: number; dy: number } | null>(null);
  // A tile sent back to the pool bounces in, so the return is as visible as the pick.
  let returned = $state<number | null>(null);
  let slotsEl = $state<HTMLElement>();
  let flightTimer: ReturnType<typeof setTimeout> | undefined;
  let returnTimer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => {
    clearTimeout(flightTimer);
    clearTimeout(returnTimer);
  });

  const locale = $derived(settings.interfaceLocale);
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const layout = $derived(keyboardLayoutFor(language));
  // The solved word and its definition are read in the learning language's direction.
  const direction = $derived(scriptDirection(language as Language));
  const candidates = $derived(anagramCandidates(words, layout, language === 'zh' ? 2 : 4));
  const definition = $derived(won ? (wordDefinitions[language as Language]?.[target] ?? null) : null);
  const spelling = $derived(won ? spokenWord(language as Language, target) : '');
  const revealHref = $derived(
    won ? wiktionaryUrl(language as Language, wordMetadata[language as Language]?.[target]?.spelling ?? target) : '#',
  );
  const lilithMood = $derived<Mood>(won ? 'happy' : shaking ? 'surprised' : 'curious');
  const lilithLine = $derived(won ? m.anagram_lilith_win({}, learn) : '');
  const moveDuration = $derived(prefersReducedMotion.current ? 0 : 180);

  function makeTiles(word: string): Tile[] {
    return Array.from(word).map((letter) => ({ id: nextId++, letter }));
  }

  function start() {
    if (candidates.length === 0) return;
    const next = nextAnagramWord(candidates, recent);
    recent = [...recent, next].slice(-10);
    target = next;
    pool = makeTiles(scrambleWord(next));
    answer = [];
    won = false;
    shaking = false;
    recorded = '';
  }

  // Measure the next empty slot before the click moves the tile, so the answer tile can start
  // exactly where the pool tile was and fly to its place.
  function launchFlight(source: HTMLElement, tile: Tile) {
    if (prefersReducedMotion.current) return;
    const slot = slotsEl?.querySelector<HTMLElement>('.anagram-slot');
    if (!slot) return;
    const from = source.getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    flight = { id: tile.id, dx: from.left - to.left, dy: from.top - to.top };
    clearTimeout(flightTimer);
    flightTimer = setTimeout(() => {
      flight = null;
    }, 420);
  }

  // The flight is expressed as CSS variables so the keyframes can start at the old tile's spot.
  function flightStyle(tile: Tile): string | undefined {
    if (!flight || flight.id !== tile.id) return undefined;
    return `--fly-x:${flight.dx}px; --fly-y:${flight.dy}px`;
  }

  function pick(tile: Tile, event?: MouseEvent) {
    if (won || shaking) return;
    const index = pool.findIndex((entry) => entry.id === tile.id);
    if (index < 0) return;
    if (event) launchFlight(event.currentTarget as HTMLElement, tile);
    pool = [...pool.slice(0, index), ...pool.slice(index + 1)];
    answer = [...answer, tile];
    haptic('tap');
    if (answer.length === target.length) check();
  }

  function unpick(tile: Tile) {
    if (won || shaking) return;
    const index = answer.findIndex((entry) => entry.id === tile.id);
    if (index < 0) return;
    answer = [...answer.slice(0, index), ...answer.slice(index + 1)];
    pool = [...pool, tile];
    if (!prefersReducedMotion.current) {
      returned = tile.id;
      clearTimeout(returnTimer);
      returnTimer = setTimeout(() => {
        returned = null;
      }, 320);
    }
    haptic('tap');
  }

  function check() {
    if (
      isAnagramSolved(
        target,
        answer.map((tile) => tile.letter),
      )
    ) {
      won = true;
      winCombo += 1;
      playSuccessSound(settings.sound, 'wordle');
      haptic('win');
      if (recorded !== target) {
        recorded = target;
        logAnswer(language, 'anagram', `ANAGRAM:${target}`, true);
        void settings.recordStreak('anagram_completed');
      }
      return;
    }
    playErrorSound(settings.sound, 'vocab');
    haptic('error');
    shaking = true;
    setTimeout(() => {
      shaking = false;
    }, 450);
  }

  function clearAnswer() {
    if (won || answer.length === 0) return;
    pool = [...pool, ...answer];
    answer = [];
    haptic('tap');
  }

  function skip() {
    if (won || !target) return;
    recordMissedWord(language, target);
    haptic('tap');
    start();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const element = event.target as HTMLElement | null;
    if (element?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'Enter') {
      // A focused button (Next) or link (Wiktionary) owns its Enter, especially after a win.
      if (element?.closest('button, a')) return;
      if (won) {
        event.preventDefault();
        start();
      }
      return;
    }
    if (event.key === 'Backspace') {
      if (answer.length > 0 && !won && !shaking) {
        event.preventDefault();
        unpick(answer[answer.length - 1]!);
      }
      return;
    }
    const letter = event.key.normalize('NFC').toLocaleUpperCase();
    if (Array.from(letter).length !== 1) return;
    const tile = pool.find((entry) => entry.letter === letter);
    if (!tile) return;
    event.preventDefault();
    pick(tile);
  }

  $effect(() => {
    language;
    level;
    candidates;
    untrack(start);
  });
</script>

<svelte:window onkeydown={onKeydown} />

<section
  class="anagram-stage flex-1 min-h-0 grid grid-rows-[1fr_auto] content-stretch gap-[clamp(.75rem,2.8vw,1.2rem)] pt-[clamp(1.25rem,7svh,4rem)] px-[clamp(.8rem,3vw,1.25rem)] pb-[clamp(1rem,3vw,1.5rem)] overflow-x-hidden overflow-y-auto bg-[linear-gradient(180deg,rgba(237,228,213,.8),rgba(255,253,247,.65))] dark:bg-[linear-gradient(180deg,#213a5d,#172a45)]"
  aria-label={m.mode_anagram({}, { locale })}
>
  <h1 class="sr-only">{m.mode_anagram({}, { locale })}</h1>
  <AnagramScenery part="back" />

  {#if candidates.length === 0}
    <div class="note-play relative z-[1] p-[1.25rem] text-accent text-[.9rem] font-extrabold text-center">
      {m.anagram_empty({}, { locale })}
    </div>
  {:else}
    <div
      class="anagram-court relative z-[1] grid grid-cols-1 justify-items-center items-center gap-[clamp(1rem,3vw,2.2rem)] w-full min-h-0"
    >
      <aside class="anagram-side anagram-side-left" aria-hidden="true"><AnagramScenery part="left" /></aside>

      <div
        class="panel-play anagram-panel relative w-[min(100%,30rem)] justify-self-center grid content-center justify-items-center gap-[1rem] px-[clamp(1rem,5vw,1.6rem)] py-[clamp(1rem,4vw,1.4rem)]"
        class:anagram-panel-won={won}
        class:anagram-panel-shake={shaking}
      >
        <div class="anagram-hud flex flex-wrap justify-center gap-[.4rem] w-full">
          <span
            class="anagram-stat anagram-stat-pool inline-flex items-baseline gap-[.3rem] pt-[.16rem] px-[.55rem] pb-[.2rem] rounded-full text-[.66rem] font-black tracking-[.07em] leading-[1.1] uppercase"
          >
            <span class="anagram-stat-value font-['DM_Serif_Display'] text-base tracking-normal"
              >{num(pool.length)}</span
            >
            <span class="anagram-stat-label">{m.anagram_pool({}, { locale })}</span>
          </span>
          <span
            class="anagram-stat anagram-stat-word inline-flex items-baseline gap-[.3rem] pt-[.16rem] px-[.55rem] pb-[.2rem] rounded-full text-[.66rem] font-black tracking-[.07em] leading-[1.1] uppercase"
          >
            <span class="anagram-stat-value font-['DM_Serif_Display'] text-base tracking-normal"
              >{num(answer.length)}<span class="anagram-stat-of mx-[.05rem] opacity-[.45]">/</span>{num(
                target.length,
              )}</span
            >
            <span class="anagram-stat-label">{m.anagram_answer({}, { locale })}</span>
          </span>
          <span
            class="anagram-stat anagram-stat-rounds inline-flex items-baseline gap-[.3rem] pt-[.16rem] px-[.55rem] pb-[.2rem] rounded-full text-[.66rem] font-black tracking-[.07em] leading-[1.1] uppercase"
          >
            <span class="anagram-stat-value font-['DM_Serif_Display'] text-base tracking-normal">{num(winCombo)}</span>
            <span class="anagram-stat-label">{m.completed({}, { locale })}</span>
          </span>
        </div>

        {#if winCombo >= 2}
          {#key winCombo}
            <p class="anagram-combo" aria-live="polite">
              <IconFire class="anagram-combo-icon" aria-hidden="true" />
              {m.game_combo({ count: String(winCombo) }, { locale: settings.interfaceLocale })}
            </p>
          {/key}
        {/if}

        <div class="flex items-end justify-center gap-[.6rem]">
          <Companion id="lilith" mood={lilithMood} line={lilithLine} />
          {#if !won && definition === null}
            <p class="m-0 max-w-[16rem] text-base-content/75 text-[.84rem] font-bold leading-[1.4]">
              {wordDefinitions[language as Language]?.[target] ?? m.anagram_hint({}, { locale })}
            </p>
          {/if}
        </div>

        <div class="grid justify-items-center gap-[.35rem] w-full">
          <p class="anagram-label">{m.anagram_build({}, { locale })}</p>
          <div
            bind:this={slotsEl}
            class="anagram-slots relative w-full pt-[.3rem] px-[.4rem] pb-[.5rem] rounded-[14px] flex flex-wrap justify-center gap-[.4rem]"
            class:anagram-shake={shaking}
            role="group"
            aria-label={m.anagram_answer({}, { locale })}
          >
            {#each answer as tile (tile.id)}
              <button
                type="button"
                class="anagram-tile anagram-tile-answer relative grid place-items-center w-[clamp(2.6rem,11vw,3.2rem)] h-[clamp(2.8rem,12vw,3.4rem)] p-0 rounded-[12px_8px_11px_9px] font-['DM_Serif_Display'] text-[clamp(1.2rem,5.5vw,1.55rem)] leading-none cursor-pointer"
                class:anagram-tile-flying={flight?.id === tile.id}
                style={flightStyle(tile)}
                onclick={() => unpick(tile)}
                animate:flip={{ duration: moveDuration }}
                aria-label={tile.letter}
              >
                <span class="relative z-[1]">{tile.letter}</span>
              </button>
            {/each}
            {#each Array(Math.max(0, target.length - answer.length)) as _, index (index)}
              <span
                class="anagram-slot relative w-[clamp(2.6rem,11vw,3.2rem)] h-[clamp(2.8rem,12vw,3.4rem)] rounded-[12px_8px_11px_9px]"
                aria-hidden="true"
              ></span>
            {/each}
          </div>
        </div>

        <div class="grid justify-items-center gap-[.35rem] w-full">
          <p class="anagram-label anagram-label-soft">{m.anagram_letters({}, { locale })}</p>
          <div
            class="anagram-pool flex flex-wrap justify-center gap-[.4rem]"
            role="group"
            aria-label={m.anagram_pool({}, { locale })}
          >
            {#each pool as tile (tile.id)}
              <button
                type="button"
                class="anagram-tile anagram-tile-pool relative grid place-items-center w-[clamp(2.6rem,11vw,3.2rem)] h-[clamp(2.8rem,12vw,3.4rem)] p-0 rounded-[12px_8px_11px_9px] font-['DM_Serif_Display'] text-[clamp(1.2rem,5.5vw,1.55rem)] leading-none cursor-pointer"
                class:anagram-tile-return={returned === tile.id}
                onclick={(event) => pick(tile, event)}
                animate:flip={{ duration: moveDuration }}
                aria-label={tile.letter}
              >
                <span class="relative z-[1]">{tile.letter}</span>
              </button>
            {/each}
            {#if pool.length === 0 && !won}
              <span class="text-base-content/45 text-[.82rem] font-bold">{m.anagram_full({}, { locale })}</span>
            {/if}
          </div>
        </div>

        {#if !won}
          <div class="flex flex-wrap justify-center gap-[.5rem]">
            <button type="button" class="btn-play btn-play-soft" onclick={clearAnswer} disabled={answer.length === 0}
              >{m.anagram_clear({}, { locale })}</button
            >
            <button type="button" class="btn-play btn-play-soft" onclick={skip}>{m.anagram_skip({}, { locale })}</button
            >
          </div>
        {/if}

        {#if won}
          <div
            class="anagram-result relative grid justify-items-center gap-[.35rem] w-full pt-[1.15rem] px-[.9rem] pb-[.95rem] text-center"
            role="status"
          >
            <ConfettiBurst active={won} />
            <span class="anagram-stamp" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"
                ><path
                  d="M5 12.5 10 17.5 19 7"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                /></svg
              >
            </span>
            <p class="anagram-result-kicker">{m.anagram_win({}, learn)}</p>
            <div class="anagram-solved-strip flex justify-center gap-[.22rem]" aria-hidden="true" dir={direction}>
              {#each Array.from(target) as letter, index (index)}
                <span class="anagram-solved-tile" style="--i:{index}">{letter}</span>
              {/each}
            </div>
            <p class="anagram-result-word" lang={language} dir={direction}>{spelling}</p>
            {#if definition}<p class="anagram-result-def" lang={language} dir={direction}>{definition}</p>{/if}
            <a class="anagram-result-link" href={revealHref} target="_blank" rel="noreferrer">Wiktionary</a>
            <button class="btn-play btn-play-go mt-[.2rem]" onclick={start}>{m.anagram_next({}, { locale })}</button>
          </div>
        {/if}
      </div>

      <aside class="anagram-side anagram-side-right" aria-hidden="true"><AnagramScenery part="right" /></aside>
    </div>
  {/if}
</section>

<style>
  /* The stage: scenery sits behind the panel, and on a wide screen two small props flank it. */
  .anagram-stage {
    position: relative;
    isolation: isolate;
  }
  .anagram-side {
    display: none;
  }
  /* Only a page with room beside the 30rem play column gets the extra props. */
  @media (min-width: 1024px) {
    .anagram-court {
      grid-template-columns: minmax(0, 1fr) minmax(0, 30rem) minmax(0, 1fr);
    }
    .anagram-side {
      display: block;
      width: 100%;
      max-width: 9.5rem;
      opacity: 0.9;
    }
    .anagram-side-left {
      justify-self: end;
    }
    .anagram-side-right {
      justify-self: start;
    }
  }

  .anagram-panel {
    background-image:
      radial-gradient(circle at 16% 8%, color-mix(in oklch, var(--skill-play) 13%, transparent), transparent 44%),
      radial-gradient(circle at 88% 92%, color-mix(in oklch, var(--sun) 16%, transparent), transparent 48%);
    transition:
      box-shadow 0.25s ease,
      border-color 0.25s ease;
  }
  /* A strip of washi tape holding the recipe card to the table. */
  .anagram-panel::before {
    content: '';
    position: absolute;
    top: -0.55rem;
    left: 50%;
    width: 5.4rem;
    height: 1.1rem;
    translate: -50% 0;
    rotate: -2deg;
    border: 1px solid color-mix(in oklch, var(--skill-play) 46%, transparent);
    background: color-mix(in oklch, var(--skill-play) 30%, var(--paper));
    clip-path: polygon(2% 0, 100% 5%, 97% 100%, 0 92%);
    opacity: 0.85;
    pointer-events: none;
  }
  :global(html.dark) .anagram-panel::before {
    background: color-mix(in oklch, var(--skill-play) 40%, #213a5d);
  }
  .anagram-panel-won {
    border-color: var(--go, #3f8a5a);
    box-shadow:
      4px 4px 0 var(--play-line),
      0 0 0 5px color-mix(in oklch, var(--go, #3f8a5a) 16%, transparent);
  }
  .anagram-panel-shake {
    border-color: var(--no, #b54442);
    box-shadow:
      4px 4px 0 var(--play-line),
      0 0 0 5px color-mix(in oklch, var(--no, #b54442) 15%, transparent);
  }

  /* HUD: the numbers the round already keeps, as small kitchen labels. */
  .anagram-stat {
    border: 1.5px solid color-mix(in oklch, var(--ink) 22%, transparent);
    background: color-mix(in oklch, var(--paper-2) 62%, transparent);
    color: var(--ink-soft);
  }
  .anagram-stat-value {
    color: var(--ink);
  }
  .anagram-stat-word .anagram-stat-value {
    color: var(--skill-play);
  }
  .anagram-stat-pool::before,
  .anagram-stat-word::before,
  .anagram-stat-rounds::before {
    content: '';
    align-self: center;
    width: 0.5rem;
    height: 0.55rem;
    border: 1.5px solid currentColor;
    border-radius: 2px;
    opacity: 0.7;
  }
  .anagram-stat-word::before {
    border-radius: 50% 50% 42% 42%;
  }
  .anagram-stat-rounds::before {
    rotate: 12deg;
    border-radius: 50%;
  }
  :global(html.dark) .anagram-stat {
    border-color: color-mix(in oklch, var(--paper) 24%, transparent);
    background: color-mix(in oklch, #172a45 45%, transparent);
    color: var(--paper);
  }
  :global(html.dark) .anagram-stat-value {
    color: var(--paper);
  }
  :global(html.dark) .anagram-stat-word .anagram-stat-value {
    color: var(--skill-play);
  }

  .anagram-label {
    margin: 0;
    color: var(--clay);
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .anagram-label-soft {
    color: color-mix(in oklch, var(--ink) 55%, transparent);
  }
  :global(html.dark) .anagram-label {
    color: var(--sun);
  }
  :global(html.dark) .anagram-label-soft {
    color: color-mix(in oklch, var(--paper) 60%, transparent);
  }

  /*
   * Wooden letter tiles: a warm face with grain, a bevelled bottom edge and a hard offset
   * shadow, so they read as pieces on a table rather than flat buttons.
   */
  .anagram-tile {
    --tile-tint: var(--sun);
    border: 2px solid color-mix(in oklch, var(--clay) 50%, var(--ink));
    background-color: var(--paper, #fffdf7);
    background-image:
      linear-gradient(180deg, rgba(255, 255, 255, 0.5), transparent 42%),
      repeating-linear-gradient(96deg, transparent 0 7px, rgba(120, 74, 38, 0.055) 7px 8px),
      linear-gradient(
        160deg,
        color-mix(in oklch, var(--tile-tint) 30%, var(--paper)),
        color-mix(in oklch, var(--clay) 15%, var(--paper))
      );
    color: var(--ink, #172a45);
    box-shadow:
      inset 0 1px 0 rgba(255, 253, 247, 0.8),
      inset 0 -3px 0 rgba(120, 74, 38, 0.16),
      2px 3px 0 rgba(23, 42, 69, 0.22),
      0 6px 10px -6px rgba(23, 42, 69, 0.35);
    -webkit-tap-highlight-color: transparent;
    transition:
      translate var(--dur-quick) var(--ease-out),
      rotate var(--dur-quick) var(--ease-out),
      box-shadow var(--dur-quick) var(--ease-out);
  }
  /* Grain and a soft top light, kept out of the letter's way. */
  .anagram-tile::before {
    content: '';
    position: absolute;
    inset: 3px;
    border-radius: inherit;
    background:
      radial-gradient(circle at 30% 22%, rgba(255, 255, 255, 0.55), transparent 36%),
      repeating-linear-gradient(8deg, transparent 0 5px, rgba(120, 74, 38, 0.06) 5px 6px);
    opacity: 0.8;
    pointer-events: none;
  }
  .anagram-tile::after {
    content: '';
    position: absolute;
    inset: 4px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 7px 5px 7px 5px;
    pointer-events: none;
  }
  .anagram-tile-pool {
    --tile-tint: var(--sun);
  }
  .anagram-tile-answer {
    --tile-tint: var(--go);
  }
  @media (hover: hover) {
    .anagram-tile:hover {
      translate: 0 -3px;
      rotate: -1.2deg;
      box-shadow:
        inset 0 1px 0 rgba(255, 253, 247, 0.8),
        inset 0 -3px 0 rgba(120, 74, 38, 0.16),
        3px 5px 0 rgba(23, 42, 69, 0.24),
        0 10px 14px -8px rgba(23, 42, 69, 0.4);
    }
  }
  .anagram-tile:active {
    translate: 1px 2px;
    rotate: 0deg;
    box-shadow:
      inset 0 1px 0 rgba(255, 253, 247, 0.6),
      inset 0 -1px 0 rgba(120, 74, 38, 0.2),
      1px 1px 0 rgba(23, 42, 69, 0.24),
      0 2px 4px -2px rgba(23, 42, 69, 0.3);
  }
  .anagram-tile:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
  }
  :global(html.dark) .anagram-tile {
    border-color: color-mix(in oklch, var(--paper) 38%, transparent);
    color: #fffdf7;
    background-image:
      linear-gradient(180deg, rgba(255, 255, 255, 0.12), transparent 45%),
      repeating-linear-gradient(96deg, transparent 0 7px, rgba(0, 0, 0, 0.08) 7px 8px),
      linear-gradient(
        160deg,
        color-mix(in oklch, var(--tile-tint) 28%, #172a45),
        color-mix(in oklch, var(--clay) 22%, #172a45)
      );
    box-shadow:
      inset 0 1px 0 rgba(255, 253, 247, 0.18),
      inset 0 -3px 0 rgba(0, 0, 0, 0.3),
      2px 3px 0 rgba(0, 0, 0, 0.35),
      0 6px 10px -6px rgba(0, 0, 0, 0.5);
  }

  /* The answer line: a stitched slot with empty places sewn along it. */
  .anagram-slots::before {
    content: '';
    position: absolute;
    inset: auto 0.7rem 0.16rem;
    height: 0;
    border-top: 2px dashed color-mix(in oklch, var(--ink) 24%, transparent);
  }
  .anagram-slot {
    border: 2px dashed color-mix(in oklch, var(--ink) 30%, transparent);
    background:
      radial-gradient(circle at 50% 118%, color-mix(in oklch, var(--skill-play) 20%, transparent), transparent 68%),
      color-mix(in oklch, var(--paper-2) 55%, transparent);
    box-shadow: inset 0 2px 5px rgba(23, 42, 69, 0.12);
  }
  .anagram-slot::after {
    content: '';
    position: absolute;
    inset: auto 22% 9%;
    height: 2px;
    background: repeating-linear-gradient(90deg, currentColor 0 4px, transparent 4px 8px);
    color: color-mix(in oklch, var(--ink) 35%, transparent);
    opacity: 0.6;
  }
  :global(html.dark) .anagram-slots::before {
    border-top-color: color-mix(in oklch, var(--paper) 24%, transparent);
  }
  :global(html.dark) .anagram-slot {
    border-color: color-mix(in oklch, var(--paper) 26%, transparent);
    background: color-mix(in oklch, #172a45 52%, transparent);
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.25);
  }
  :global(html.dark) .anagram-slot::after {
    color: color-mix(in oklch, var(--paper) 35%, transparent);
  }

  /* Wrong word: the whole line jolts and glows red, not just its border. */
  .anagram-shake {
    animation: anagram-shake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97);
  }
  .anagram-shake .anagram-tile-answer,
  .anagram-shake .anagram-slot {
    border-color: var(--no, #b54442);
    box-shadow:
      0 0 0 3px color-mix(in oklch, var(--no, #b54442) 20%, transparent),
      2px 3px 0 rgba(23, 42, 69, 0.22);
  }
  @keyframes anagram-shake {
    15%,
    55% {
      translate: -5px 0;
    }
    35%,
    75% {
      translate: 5px 0;
    }
    0%,
    100% {
      translate: 0 0;
    }
  }

  /* Tiles pop when they land, fly when the browser can measure the trip, bounce when sent back. */
  .anagram-tile-answer {
    animation: anagram-land 0.3s var(--ease-spring) both;
  }
  .anagram-tile-flying {
    animation: anagram-fly-land 0.4s var(--ease-spring) both;
  }
  .anagram-tile-return {
    animation: anagram-return 0.3s var(--ease-spring) both;
  }
  @keyframes anagram-land {
    from {
      translate: 0 0.55rem;
      rotate: -5deg;
      scale: 0.78;
      opacity: 0;
    }
    62% {
      translate: 0 -0.08rem;
      rotate: 1.5deg;
      scale: 1.05;
    }
  }
  @keyframes anagram-fly-land {
    0% {
      translate: var(--fly-x, 0) var(--fly-y, 0);
      rotate: -7deg;
      scale: 0.8;
    }
    66% {
      translate: 0 -0.12rem;
      rotate: 2deg;
      scale: 1.05;
    }
    100% {
      translate: 0 0;
      rotate: 0;
      scale: 1;
    }
  }
  @keyframes anagram-return {
    from {
      translate: 0 -0.5rem;
      rotate: 5deg;
      scale: 0.78;
      opacity: 0;
    }
    65% {
      translate: 0 0.06rem;
      rotate: -1deg;
      scale: 1.04;
    }
  }

  /* Round-end card: a stamped recipe slip with the word, its meaning and the replay. */
  .anagram-result {
    border: 2px dashed color-mix(in oklch, var(--go) 55%, var(--ink));
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background:
      radial-gradient(circle at 50% 0%, color-mix(in oklch, var(--go) 16%, transparent), transparent 62%),
      color-mix(in oklch, var(--go-soft) 45%, var(--paper));
    animation: anagram-reveal 0.45s var(--ease-spring) both;
  }
  :global(html.dark) .anagram-result {
    border-color: color-mix(in oklch, #7fc08f 60%, transparent);
    background:
      radial-gradient(circle at 50% 0%, color-mix(in oklch, var(--go) 24%, transparent), transparent 62%),
      color-mix(in oklch, var(--go) 18%, #172a45);
  }
  .anagram-stamp {
    position: absolute;
    top: -0.85rem;
    inset-inline-end: -0.25rem;
    display: grid;
    place-items: center;
    width: 2.9rem;
    height: 2.9rem;
    border: 2px solid var(--go, #3f8a5a);
    border-radius: 50%;
    background: var(--paper);
    color: var(--go, #3f8a5a);
    rotate: 12deg;
    box-shadow: 2px 2px 0 color-mix(in oklch, var(--go) 30%, transparent);
    animation: anagram-stamp 0.5s var(--ease-spring) both;
  }
  .anagram-stamp svg {
    width: 1.5rem;
    height: 1.5rem;
  }
  :global(html.dark) .anagram-stamp {
    background: #213a5d;
    color: #7fc08f;
    border-color: #7fc08f;
  }
  .anagram-result-kicker {
    margin: 0;
    color: var(--go, #3f8a5a);
    font-size: 0.9rem;
    font-weight: 800;
    letter-spacing: 0.02em;
  }
  :global(html.dark) .anagram-result-kicker {
    color: #7fc08f;
  }
  .anagram-solved-tile {
    display: grid;
    place-items: center;
    width: 1.45rem;
    height: 1.65rem;
    border: 1.5px solid color-mix(in oklch, var(--clay) 45%, var(--ink));
    border-radius: 6px 4px 6px 5px;
    background: linear-gradient(160deg, color-mix(in oklch, var(--sun) 26%, var(--paper)), var(--paper));
    color: var(--ink);
    font-family: 'DM Serif Display', serif;
    font-size: 0.86rem;
    line-height: 1;
    box-shadow: 1px 2px 0 rgba(23, 42, 69, 0.18);
    animation: anagram-solved-pop 0.4s var(--ease-spring) both;
    animation-delay: calc(var(--i, 0) * 55ms);
  }
  :global(html.dark) .anagram-solved-tile {
    background: #213a5d;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.4);
    box-shadow: 1px 2px 0 rgba(0, 0, 0, 0.35);
  }
  .anagram-result-word {
    margin: 0;
    color: var(--ink);
    font-family: 'DM Serif Display', serif;
    font-size: 1.4rem;
    line-height: 1.1;
  }
  :global(html.dark) .anagram-result-word {
    color: #fffdf7;
  }
  .anagram-result-def {
    margin: 0;
    max-width: 22rem;
    color: color-mix(in oklch, var(--ink) 70%, transparent);
    font-size: 0.875rem;
    font-weight: 700;
    line-height: 1.4;
  }
  :global(html.dark) .anagram-result-def {
    color: color-mix(in oklch, var(--paper) 72%, transparent);
  }
  .anagram-result-link {
    color: var(--clay);
    font-size: 0.84rem;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .anagram-result-link:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
    border-radius: 4px;
  }
  :global(html.dark) .anagram-result-link {
    color: var(--sun);
  }
  @keyframes anagram-reveal {
    from {
      opacity: 0;
      translate: 0 0.45rem;
      scale: 0.96;
    }
  }
  @keyframes anagram-stamp {
    from {
      opacity: 0;
      scale: 1.6;
      rotate: -18deg;
    }
  }
  @keyframes anagram-solved-pop {
    from {
      opacity: 0;
      translate: 0 -0.35rem;
      scale: 0.6;
      rotate: -8deg;
    }
  }

  .anagram-combo {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    justify-self: center;
    padding: 0.28rem 0.75rem;
    border: 2px solid #d97706;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.18);
    color: #92400e;
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.02em;
    box-shadow: 2px 2px 0 rgba(146, 64, 14, 0.18);
    animation: anagram-combo-pop 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .anagram-combo :global(.anagram-combo-icon) {
    width: 1rem;
    height: 1rem;
    flex: none;
  }
  :global(html.dark) .anagram-combo {
    background: rgba(251, 191, 36, 0.14);
    color: #fcd34d;
    border-color: #f59e0b;
  }
  @keyframes anagram-combo-pop {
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

  @media (max-width: 420px) {
    .anagram-hud {
      gap: 0.3rem;
    }
    .anagram-stat {
      font-size: 0.6rem;
      padding: 0.14rem 0.45rem 0.18rem;
    }
    .anagram-slots {
      padding-inline: 0.15rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .anagram-shake,
    .anagram-tile-answer,
    .anagram-tile-flying,
    .anagram-tile-return,
    .anagram-result,
    .anagram-stamp,
    .anagram-solved-tile,
    .anagram-combo {
      animation: none;
    }
    .anagram-tile {
      transition: none;
    }
  }
</style>
