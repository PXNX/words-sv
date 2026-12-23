<!--
  Memory with words and their meanings, on a card table that fills the screen. Three boards make a
  round and each is a bit bigger than the last. Lilith deals: her note repeats the open card in large
  type, and shows every pair that was found once more as word and meaning.
-->
<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordDefinitions, type Language } from '#lib/data/vocabulary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import RoundWords from '#lib/games/RoundWords.svelte';
  import {
    boardShape,
    boardSizes,
    buildDeck,
    isMatch,
    isMemorySlip,
    longestPart,
    PAIRS_BOARDS,
    pairsCandidates,
    pickPairs,
    type PairsCard,
  } from './pairs';
  import { moveInGrid, type GridKey } from '#lib/learn/gridNav.js';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { onDestroy, untrack } from 'svelte';
  import IconMoves from '~icons/material-symbols/refresh-rounded';
  import PairsScenery from './PairsScenery.svelte';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  const run = new PlayRun();
  let deck = $state.raw<PairsCard[]>([]);
  /** Counts the boards that were dealt, so every new one starts with fresh cards. */
  let dealt = $state(0);
  let board = $state(0);
  let flipped = $state.raw<number[]>([]);
  let matched = $state.raw<Set<string>>(new Set());
  /** The two open cards are a wrong pair: they stay open to be read until the next tap. */
  let mismatch = $state(false);
  let moves = $state(0);
  let recent = $state.raw<string[]>([]);
  /** The found pair Lilith is showing. */
  let shown = $state<string | null>(null);
  /** Words whose partner had just been open when it was missed. */
  let slips = $state.raw<string[]>([]);
  let over = $state(false);
  // The turn each card was last open; a new board starts without a memory.
  let seen = new Map<number, number>();
  let gridEl = $state<HTMLElement>();

  const locale = $derived(settings.interfaceLocale);
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const layout = $derived(keyboardLayoutFor(language));
  // Words and definitions are shown in the learning language, so they follow its direction.
  const direction = $derived(scriptDirection(language as Language));
  const definitions = $derived(wordDefinitions[language as Language] ?? {});
  const candidates = $derived(pairsCandidates(words, definitions, layout));
  const sizes = $derived(boardSizes(candidates.length));
  const pairCount = $derived(deck.length / 2);
  const pairsFound = $derived(matched.size);
  const won = $derived(pairCount > 0 && pairsFound === pairCount);
  const roundTotal = $derived(sizes.reduce((sum, size) => sum + size, 0));
  const roundDone = $derived(sizes.slice(0, board).reduce((sum, size) => sum + size, 0) + pairsFound);
  const narrow = $derived(boardShape(deck.length, false));
  const wide = $derived(boardShape(deck.length, true));
  const openCard = $derived(flipped.length === 1 ? deck.find((card) => card.id === flipped[0]) : undefined);
  const lilithMood = $derived<Mood>(won || shown ? 'happy' : mismatch ? 'surprised' : 'curious');

  const face = (card: PairsCard) => (card.kind === 'word' ? spokenWord(language as Language, card.pairId) : card.text);

  // The wrong pair turns over by itself; a new board or leaving the page must not let it fire late.
  let flipBack: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(flipBack));

  function startRound() {
    if (candidates.length < 2) return;
    run.restart();
    slips = [];
    over = false;
    deal(0);
  }

  function deal(at: number) {
    clearTimeout(flipBack);
    board = at;
    const pairs = pickPairs(candidates, sizes[at]!, recent);
    recent = [...recent, ...pairs.map((pair) => pair.word)].slice(-24);
    deck = buildDeck(pairs);
    dealt += 1;
    flipped = [];
    matched = new Set();
    mismatch = false;
    shown = null;
    moves = 0;
    seen = new Map();
  }

  function next() {
    if (board + 1 < sizes.length) return deal(board + 1);
    // A level with hardly any words has smaller boards, which do not compare with full ones.
    const full = sizes.every((size, at) => size === PAIRS_BOARDS[at]);
    run.finish(full ? `pairs:${language}:${level}` : undefined);
    over = true;
  }

  function closeMismatch() {
    clearTimeout(flipBack);
    flipped = [];
    mismatch = false;
  }

  function flip(card: PairsCard) {
    // A found pair can be looked at again.
    if (matched.has(card.pairId)) {
      shown = card.pairId;
      return;
    }
    // Nobody has to wait for a wrong pair to close: the next card closes it.
    if (mismatch) closeMismatch();
    if (flipped.includes(card.id)) return;

    shown = null;
    flipped = [...flipped, card.id];
    haptic('tap');
    if (flipped.length < 2) return;

    moves += 1;
    const [first, second] = flipped.map((id) => deck.find((entry) => entry.id === id)!) as [PairsCard, PairsCard];
    if (isMatch(first, second)) {
      matched = new Set(matched).add(first.pairId);
      shown = first.pairId;
      flipped = [];
      playComboSound(settings.sound, run.answer(true));
      if (won) finishBoard();
      return;
    }
    if (isMemorySlip(deck, seen, first.id, moves)) {
      run.answer(false);
      if (!slips.includes(first.pairId)) slips = [...slips, first.pairId];
    }
    seen.set(first.id, moves).set(second.id, moves);
    mismatch = true;
    playErrorSound(settings.sound, 'vocab');
    flipBack = setTimeout(closeMismatch, 1700);
  }

  function finishBoard() {
    playSuccessSound(settings.sound, 'pronunciation');
    haptic('win');
    logAnswer(language, 'pairs', `PAIRS:${level}`, true);
    void settings.recordStreak('pairs_completed');
  }

  // A desktop walks the board with the arrow keys; Enter or Space flips the focused card.
  function onCardKeydown(event: KeyboardEvent) {
    const key = event.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    if (!gridEl) return;
    const cards = [...gridEl.querySelectorAll<HTMLButtonElement>('.pairs-card')];
    const index = cards.indexOf(document.activeElement as HTMLButtonElement);
    const columns = getComputedStyle(gridEl).gridTemplateColumns.split(' ').length;
    const next = moveInGrid(index, key as GridKey, columns, cards.length, document.documentElement.dir === 'rtl');
    if (next < 0) return;
    event.preventDefault();
    cards[next]?.focus();
  }

  // The next step takes the focus from the last card, without scrolling the page.
  const takeFocus = (node: HTMLElement) => node.focus({ preventScroll: true });

  $effect(() => {
    language;
    level;
    candidates;
    untrack(startRound);
  });
</script>

<section class="pairs-page" aria-label={m.mode_pairs({}, { locale })}>
  <h1 class="sr-only">{m.mode_pairs({}, { locale })}</h1>
  <PairsScenery />

  {#if candidates.length < 2}
    <div class="note-play pairs-empty">{m.pairs_empty({}, { locale })}</div>
  {:else if over}
    <div class="pairs-over">
      <RunResult {run} character="lilith">
        {#if slips.length > 0}
          <p class="pairs-recap">{m.vocab_recap_tricky({}, { locale })}</p>
          <RoundWords entries={slips.map((word) => ({ word, clean: false }))} {language} />
        {/if}
        {#snippet actions()}
          <button type="button" class="btn-play btn-play-go" onclick={startRound} {@attach takeFocus}
            >{m.run_again({}, { locale })}</button
          >
        {/snippet}
      </RunResult>
    </div>
  {:else}
    <header class="pairs-top">
      <div class="pairs-chips">
        <span class="pairs-chip"
          ><IconMoves class="pairs-chip-icon" aria-hidden="true" />{m.pairs_moves(
            { count: num(moves) },
            { locale },
          )}</span
        >
        <div
          class="pairs-chip"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax={pairCount}
          aria-valuenow={pairsFound}
          aria-label={m.mode_pairs({}, { locale })}
        >
          <span class="pairs-meter-dots" aria-hidden="true">
            {#each Array(pairCount) as _, i (i)}<span class="pairs-meter-dot" class:on={i < pairsFound}></span>{/each}
          </span>
        </div>
      </div>
      <RunHud {run} done={roundDone} total={roundTotal} />
    </header>

    {#key dealt}
      <div
        bind:this={gridEl}
        class="pairs-grid"
        class:won
        role="group"
        aria-label={m.pairs_grid({}, { locale })}
        style:--columns={narrow.columns}
        style:--rows={narrow.rows}
        style:--wide-columns={wide.columns}
        style:--wide-rows={wide.rows}
      >
        {#each deck as card, i (card.id)}
          {@const isMatched = matched.has(card.pairId)}
          {@const faceUp = isMatched || flipped.includes(card.id)}
          {@const text = face(card)}
          <button
            type="button"
            class="pairs-card"
            class:face-up={faceUp}
            class:matched={isMatched}
            class:shown={shown === card.pairId}
            class:mismatch={mismatch && flipped.includes(card.id)}
            style:--at={i}
            onclick={() => flip(card)}
            onkeydown={onCardKeydown}
            aria-label={faceUp ? text : m.pairs_hidden({}, { locale })}
            aria-pressed={faceUp}
          >
            <span class="pairs-inner">
              <span class="pairs-front" aria-hidden="true"><span class="pairs-front-glyph">?</span></span>
              <span class="pairs-back" class:pairs-def={card.kind === 'definition'}>
                <span
                  class="pairs-text"
                  class:long={text.length > 40}
                  style:--longest={longestPart(text)}
                  lang={language}
                  dir={direction}>{text}</span
                >
              </span>
            </span>
          </button>
        {/each}
      </div>
    {/key}

    <footer class="pairs-dealer">
      <Companion id="lilith" mood={lilithMood} />
      <div class="pairs-note" class:found={shown || won} aria-live="polite">
        {#if won}<ConfettiBurst active />{/if}
        {#if shown}
          {#key shown}
            <p class="pairs-note-in" lang={language} dir={direction}>
              <b>{spokenWord(language as Language, shown)}</b>{definitions[shown]}
            </p>
          {/key}
        {:else if openCard}
          {#key openCard.id}
            <p class="pairs-note-in" lang={language} dir={direction}>
              {#if openCard.kind === 'word'}<b>{face(openCard)}</b>{:else}{openCard.text}{/if}
            </p>
          {/key}
        {:else}
          <span class="pairs-note-wait" aria-hidden="true"><i></i><i></i><i></i></span>
        {/if}
      </div>
      {#if won}
        <div class="pairs-win" role="status">
          <p>{m.pairs_win({ count: num(moves) }, learn)}</p>
          <button type="button" class="btn-play btn-play-go" onclick={next} {@attach takeFocus}
            >{m.tutorial_next({}, { locale })}</button
          >
        </div>
      {/if}
    </footer>
  {/if}
</section>

<style>
  /* The section paints the wall base colour, the scenery adds the pattern and the table on top of it. */
  .pairs-page {
    --pad: clamp(0.8rem, 3vw, 1.25rem);
    position: relative;
    isolation: isolate;
    container: pairs / inline-size;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
    flex: 1;
    min-height: 0;
    gap: 0.8rem;
    padding: 0.95rem var(--pad) clamp(0.8rem, 2.4svh, 1.4rem);
    overflow-x: hidden;
    overflow-y: auto;
    background-color: #f3ebdb;
  }
  :global(html.dark) .pairs-page {
    background-color: #172a45;
  }
  .pairs-empty {
    grid-row: 2;
    place-self: center;
    padding: 1.25rem;
    color: var(--clay);
    font-size: 0.9rem;
    font-weight: 800;
    text-align: center;
  }
  .pairs-over {
    grid-row: 1 / -1;
    display: grid;
    align-content: center;
    padding-block: 2rem 1rem;
  }
  .pairs-recap {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.875rem;
    font-weight: 800;
  }
  .pairs-top {
    display: grid;
    gap: 0.6rem;
    justify-items: center;
  }
  /* On a phone the score line goes below the corner buttons, so a combo has room beside it. */
  @media (max-width: 40rem) {
    .pairs-top {
      gap: 1.1rem;
    }
  }
  .pairs-chips {
    display: flex;
    justify-content: center;
    gap: 0.35rem;
    min-height: 1.8rem;
  }
  /* Small paper pills for the HUD numbers. */
  .pairs-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.6rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--surface);
    font-size: var(--text-xs);
    font-weight: 900;
    line-height: 1.2;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .pairs-chip :global(.pairs-chip-icon) {
    width: 1rem;
    height: 1rem;
    flex: none;
    color: var(--skill-play);
  }
  .pairs-meter-dots {
    display: flex;
    gap: 0.22rem;
  }
  .pairs-meter-dot {
    width: 0.6rem;
    height: 0.6rem;
    border: 2px solid var(--skill-play);
    border-radius: 50%;
    transition:
      background-color 0.22s ease,
      scale 0.3s var(--ease-spring);
  }
  .pairs-meter-dot.on {
    background: var(--skill-play);
    scale: 1.15;
  }

  /* The board takes whatever room there is; the cards grow with it. */
  .pairs-grid {
    display: grid;
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
    grid-template-rows: repeat(var(--rows), minmax(4.6rem, 12.5rem));
    align-content: center;
    gap: 0.55rem;
    width: min(100%, 26rem);
    min-height: 0;
    justify-self: center;
  }
  @container pairs (min-width: 34rem) {
    .pairs-grid {
      grid-template-columns: repeat(var(--wide-columns), minmax(0, 1fr));
      grid-template-rows: repeat(var(--wide-rows), minmax(4.6rem, 12rem));
      gap: 0.75rem;
      width: min(100%, 36rem);
    }
  }

  .pairs-card {
    position: relative;
    container-type: size;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    perspective: 900px;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .pairs-card:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
    border-radius: 12px;
  }

  /* The flip: a shared 3D turn that lifts the card towards the reader. */
  .pairs-inner {
    position: absolute;
    inset: 0;
    display: block;
    transform-style: preserve-3d;
    transition:
      transform 0.46s cubic-bezier(0.2, 0.85, 0.3, 1.12),
      translate 0.22s ease;
    /* Dealt from Lilith's paw at the bottom of the table. */
    animation: card-dealt 0.45s calc(var(--at) * 45ms) var(--ease-out) backwards;
  }
  .pairs-card.face-up {
    z-index: 3;
  }
  .pairs-card.face-up .pairs-inner {
    transform: translateZ(14px) rotateY(180deg);
  }
  @media (hover: hover) {
    .pairs-card:not(.face-up):hover .pairs-inner {
      translate: 0 -4px;
    }
  }
  .pairs-card:not(.face-up):active .pairs-inner {
    translate: 0 1px;
  }
  @keyframes card-dealt {
    from {
      opacity: 0;
      translate: 0 60cqb;
      rotate: 12deg;
      scale: 0.6;
    }
  }

  .pairs-front,
  .pairs-back {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 0.35rem;
    overflow: hidden;
  }
  .pairs-front,
  .pairs-back {
    border: 2px solid color-mix(in srgb, var(--ink) 65%, transparent);
    border-radius: 13px 9px 12px 10px / 10px 12px 9px 13px;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    box-shadow: 2px 3px 0 color-mix(in srgb, var(--ink) 20%, transparent);
  }

  /* Face-down side: a lattice back with an inked frame, corner pips and a medallion. */
  .pairs-front {
    background:
      radial-gradient(circle at 28% 20%, rgba(255, 255, 255, 0.7), transparent 45%),
      repeating-linear-gradient(45deg, transparent 0 7px, color-mix(in srgb, var(--clay) 8%, transparent) 7px 8px),
      linear-gradient(160deg, color-mix(in srgb, var(--sun) 30%, #fffdf7), #fffdf7 75%);
    color: var(--clay);
  }
  .pairs-front::before {
    content: '';
    position: absolute;
    inset: 5px;
    border: 1.5px solid color-mix(in srgb, var(--clay) 40%, transparent);
    border-radius: 9px 6px 8px 7px;
    opacity: 0.65;
    pointer-events: none;
  }
  .pairs-front::after {
    content: '';
    position: absolute;
    inset: 8px;
    background:
      radial-gradient(circle at 0 0, currentColor 0 2px, transparent 2.6px),
      radial-gradient(circle at 100% 0, currentColor 0 2px, transparent 2.6px),
      radial-gradient(circle at 0 100%, currentColor 0 2px, transparent 2.6px),
      radial-gradient(circle at 100% 100%, currentColor 0 2px, transparent 2.6px);
    opacity: 0.4;
    pointer-events: none;
  }
  .pairs-front-glyph {
    position: relative;
    display: grid;
    place-items: center;
    width: min(58cqi, 58cqb);
    aspect-ratio: 1;
    border: 1.5px solid color-mix(in srgb, var(--clay) 45%, transparent);
    border-radius: 46% 54% 48% 52% / 52% 46% 54% 48%;
    background: radial-gradient(circle at 35% 30%, #fffdf7, color-mix(in srgb, var(--sun) 22%, #fffdf7));
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.3rem, 24cqi, 2.2rem);
    line-height: 1;
    rotate: -3deg;
    box-shadow:
      inset 0 0 0 3px rgba(255, 255, 255, 0.55),
      0 2px 0 rgba(23, 42, 69, 0.08);
  }

  /* Face-up side: ruled paper with a coloured corner tab that tells words from definitions. */
  .pairs-back {
    transform: rotateY(180deg);
    --card-accent: var(--sun);
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.6), transparent 40%),
      repeating-linear-gradient(0deg, transparent 0 8px, color-mix(in srgb, var(--ink) 4%, transparent) 8px 9px),
      #fffdf7;
    color: var(--ink);
  }
  .pairs-back.pairs-def {
    --card-accent: var(--skill-play);
    background:
      radial-gradient(circle at 100% 0, color-mix(in srgb, var(--skill-play) 12%, transparent), transparent 55%),
      repeating-linear-gradient(90deg, transparent 0 8px, color-mix(in srgb, var(--ink) 3%, transparent) 8px 9px),
      #fffdf7;
  }
  .pairs-back::before {
    content: '';
    position: absolute;
    inset: 4px;
    border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent);
    border-radius: 9px 5px 8px 6px;
    pointer-events: none;
  }
  .pairs-back::after {
    content: '';
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 1.15rem;
    height: 1.15rem;
    background: linear-gradient(135deg, var(--card-accent), color-mix(in srgb, var(--card-accent) 65%, #fffdf7));
    clip-path: polygon(0 0, 100% 0, 0 100%);
    opacity: 0.85;
  }

  /* The longest part of the text always fits the card; the size steps follow from the card's width. */
  .pairs-text {
    position: relative;
    z-index: 1;
    font-size: clamp(0.72rem, min(10.5cqi, 84cqi / (var(--longest) * 0.56)), 1.15rem);
    font-weight: 700;
    line-height: 1.22;
    text-align: center;
    text-wrap: balance;
    overflow-wrap: anywhere;
    hyphens: auto;
    hyphenate-limit-chars: 9 4 4;
  }
  .pairs-text.long {
    line-height: 1.15;
    font-size: clamp(0.72rem, min(8.6cqi, 84cqi / (var(--longest) * 0.56)), 1rem);
  }
  .pairs-back:not(.pairs-def) .pairs-text {
    font-family: var(--font-display);
    font-weight: 400;
    font-size: clamp(0.85rem, min(18cqi, 84cqi / (var(--longest) * 0.54)), 1.9rem);
    line-height: 1.1;
    hyphens: manual;
  }

  /* A matched pair pops, then keeps a soft green glow and a ring that spreads out once. */
  .pairs-card.matched {
    z-index: 2;
    animation: pairs-match 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .pairs-card.matched .pairs-back {
    border-color: color-mix(in srgb, var(--go, #34824d) 70%, var(--ink));
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--go, #34824d) 30%, transparent),
      0 6px 16px -6px color-mix(in srgb, var(--go, #34824d) 60%, transparent);
  }
  .pairs-card.matched::after {
    content: '';
    position: absolute;
    inset: -4px;
    border: 2px solid var(--go, #34824d);
    border-radius: 16px 12px 15px 13px;
    pointer-events: none;
    animation: pairs-ring 0.7s ease-out both;
  }
  @keyframes pairs-ring {
    0% {
      opacity: 0;
      scale: 0.9;
    }
    40% {
      opacity: 0.8;
    }
    100% {
      opacity: 0;
      scale: 1.1;
    }
  }
  @keyframes pairs-match {
    0% {
      scale: 1;
    }
    35% {
      scale: 1.08;
      rotate: -1deg;
    }
    70% {
      scale: 0.98;
      rotate: 0.6deg;
    }
    100% {
      scale: 1;
      rotate: 0deg;
    }
  }

  /* A wrong pair shakes and turns red before it flips back. */
  .pairs-card.mismatch {
    animation: pairs-shake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97);
  }
  .pairs-card.mismatch .pairs-back {
    border-color: color-mix(in srgb, var(--no, #b54442) 65%, var(--ink));
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--no, #b54442) 22%, transparent);
  }
  @keyframes pairs-shake {
    12%,
    62% {
      translate: -5px 0;
    }
    32%,
    82% {
      translate: 5px 0;
    }
    47% {
      translate: -2px 0;
    }
    100% {
      translate: 0 0;
    }
  }

  .pairs-card.shown .pairs-back {
    background-color: color-mix(in srgb, var(--go) 16%, var(--surface));
  }
  /* The finished board hops once, card by card. */
  .pairs-grid.won .pairs-inner {
    animation: card-cheer 0.5s calc(250ms + var(--at) * 40ms) var(--ease-out);
  }
  @keyframes card-cheer {
    40% {
      translate: 0 -0.8rem;
    }
  }

  /* Lilith's end of the table: her note says in large type what the small cards hold. */
  .pairs-dealer {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: end;
    gap: 0.5rem;
    width: min(100%, 34rem);
    min-height: clamp(5rem, 13svh, 7.4rem);
    align-content: end;
    justify-self: center;
  }
  .pairs-note {
    position: relative;
    display: grid;
    align-items: center;
    min-height: 4.6rem;
    padding: 0.6rem 0.95rem;
    border: 2px solid var(--play-line);
    border-radius: 1.1rem 0.9rem 1.2rem 0.35rem;
    background: var(--surface);
    box-shadow: 3px 3px 0 var(--play-line);
    transition: background-color 0.25s ease;
  }
  .pairs-note.found {
    background: color-mix(in srgb, var(--go) 14%, var(--surface));
  }
  .pairs-note p {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 700;
    line-height: 1.3;
    text-wrap: pretty;
  }
  .pairs-note b {
    display: block;
    font-family: var(--font-display);
    font-size: 1.45rem;
    font-weight: 400;
    line-height: 1.15;
  }
  .pairs-note-in {
    animation: note-in 0.28s var(--ease-spring);
  }
  @keyframes note-in {
    from {
      opacity: 0;
      translate: 0 0.4rem;
    }
  }
  .pairs-note-wait {
    display: flex;
    gap: 0.35rem;
  }
  .pairs-note-wait i {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: var(--text-soft);
    opacity: 0.35;
    animation: note-wait 1.5s ease-in-out infinite;
  }
  .pairs-note-wait i:nth-child(2) {
    animation-delay: 0.18s;
  }
  .pairs-note-wait i:nth-child(3) {
    animation-delay: 0.36s;
  }
  @keyframes note-wait {
    40% {
      opacity: 0.9;
      translate: 0 -0.2rem;
    }
  }
  .pairs-win {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.4rem 1rem;
    animation: note-in 0.4s 0.35s var(--ease-spring) backwards;
  }
  .pairs-win p {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 900;
  }

  /* Dark mode: the cards become navy paper with warm ink and the same ornaments. */
  :global(html.dark) .pairs-front {
    background:
      radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.12), transparent 45%),
      repeating-linear-gradient(45deg, transparent 0 7px, rgba(255, 253, 247, 0.05) 7px 8px),
      linear-gradient(160deg, #2b4a73, #213a5d);
    color: #f0c06a;
    border-color: rgba(255, 253, 247, 0.35);
  }
  :global(html.dark) .pairs-front::before {
    border-color: rgba(240, 192, 106, 0.4);
  }
  :global(html.dark) .pairs-front-glyph {
    background: radial-gradient(circle at 35% 30%, #2b4a73, #213a5d);
    border-color: rgba(240, 192, 106, 0.4);
    color: #f0c06a;
    box-shadow: inset 0 0 0 3px rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .pairs-back {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.05), transparent 40%),
      repeating-linear-gradient(0deg, transparent 0 8px, rgba(255, 253, 247, 0.035) 8px 9px), #172a45;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.35);
  }
  :global(html.dark) .pairs-back.pairs-def {
    background:
      radial-gradient(circle at 100% 0, rgba(110, 163, 217, 0.18), transparent 55%),
      repeating-linear-gradient(90deg, transparent 0 8px, rgba(255, 253, 247, 0.03) 8px 9px), #172a45;
  }
  :global(html.dark) .pairs-back::before {
    border-color: rgba(255, 253, 247, 0.16);
  }
  :global(html.dark) .pairs-card.matched .pairs-back {
    border-color: #7fc08f;
    box-shadow:
      0 0 0 2px rgba(127, 192, 143, 0.3),
      0 6px 16px -6px rgba(127, 192, 143, 0.5);
  }
  :global(html.dark) .pairs-card.matched::after {
    border-color: #7fc08f;
  }

  @media (prefers-reduced-motion: reduce) {
    .pairs-inner {
      transition: none;
    }
    .pairs-inner,
    .pairs-grid.won .pairs-inner,
    .pairs-card.matched,
    .pairs-card.mismatch,
    .pairs-card.matched::after,
    .pairs-note-in,
    .pairs-note-wait i,
    .pairs-win {
      animation: none;
    }
    .pairs-card:not(.face-up):hover .pairs-inner {
      translate: none;
    }
    .pairs-meter-dot {
      transition: none;
    }
  }
</style>
