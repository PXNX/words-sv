<!--
  Scrambled words at the kitchen table: the meaning is the clue, the letters lie on the table and fly
  into the word above. Five words make a round with points, a combo and stars; the next one is a tap away.
-->
<script lang="ts">
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordDefinitions, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { num } from '#lib/format/num.svelte.js';
  import { shuffle } from '#lib/circle/engine.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import RoundWords from '#lib/games/RoundWords.svelte';
  import SessionDots, { type DotState } from '#lib/learn/SessionDots.svelte';
  import {
    ANAGRAM_ROUND,
    anagramCandidates,
    hintShare,
    isAnagramSolved,
    nextAnagramWord,
    rackColumns,
    rightPrefix,
    scrambleWord,
  } from './anagram';
  import AnagramScenery from './AnagramScenery.svelte';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import IconBack from '~icons/material-symbols/backspace-rounded';
  import IconHint from '~icons/material-symbols/lightbulb-rounded';
  import IconShuffle from '~icons/material-symbols/shuffle-rounded';
  import IconSkip from '~icons/material-symbols/skip-next-rounded';
  import { onDestroy, untrack } from 'svelte';
  import { flip } from 'svelte/animate';
  import { prefersReducedMotion } from 'svelte/motion';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  type Tile = { id: number; letter: string };

  const run = new PlayRun();
  let target = $state('');
  /** The letters on the table. They keep their place while they are used, so nothing moves under a finger. */
  let tiles = $state.raw<Tile[]>([]);
  /** Ids of the tiles in the word, in the order they were placed. */
  let placed = $state.raw<number[]>([]);
  /** `wrong` is the moment a wrong row shakes; `shown` is a skipped word that spells itself out. */
  let phase = $state<'play' | 'wrong' | 'solved' | 'shown'>('play');
  let hints = $state(0);
  let recent = $state.raw<string[]>([]);
  let played = $state.raw<{ word: string; clean: boolean }[]>([]);
  let over = $state(false);
  let nextId = 0;
  // The tile that just landed gets a short flight from its spot on the table to its slot.
  let flight = $state.raw<{ id: number; dx: number; dy: number } | null>(null);
  let slotsEl = $state<HTMLElement>();
  let rackEl = $state<HTMLElement>();
  let flightTimer: ReturnType<typeof setTimeout> | undefined;
  let wrongTimer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => {
    clearTimeout(flightTimer);
    clearTimeout(wrongTimer);
  });

  const locale = $derived(settings.interfaceLocale);
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const layout = $derived(keyboardLayoutFor(language));
  // The word and its definition are read in the learning language's direction.
  const direction = $derived(scriptDirection(language as Language));
  const candidates = $derived(anagramCandidates(words, layout, language === 'zh' ? 2 : 4));
  const total = $derived(Math.min(ANAGRAM_ROUND, candidates.length));
  const answer = $derived(placed.map((id) => tiles.find((tile) => tile.id === id)!));
  const settled = $derived(phase === 'solved' || phase === 'shown');
  const definition = $derived(wordDefinitions[language as Language]?.[target] ?? '');
  const spelling = $derived(spokenWord(language as Language, target));
  const revealHref = $derived(
    wiktionaryUrl(language as Language, wordMetadata[language as Language]?.[target]?.spelling ?? target),
  );
  const kept = $derived(
    phase === 'wrong'
      ? rightPrefix(
          target,
          answer.map((tile) => tile.letter),
        )
      : 0,
  );
  const lilithMood = $derived<Mood>(
    phase === 'solved' ? 'happy' : phase === 'wrong' ? 'surprised' : phase === 'shown' ? 'neutral' : 'curious',
  );
  const dots = $derived<DotState[]>(
    Array.from({ length: total }, (_, at) =>
      at < played.length ? (played[at]!.clean ? 'right' : 'missed') : at === played.length ? 'current' : 'pending',
    ),
  );
  const moveDuration = $derived(prefersReducedMotion.current ? 0 : 260);

  function startRound() {
    if (candidates.length === 0) return;
    run.restart();
    played = [];
    over = false;
    deal();
  }

  function deal() {
    clearTimeout(wrongTimer);
    const next = nextAnagramWord(candidates, recent);
    recent = [...recent, next].slice(-10);
    target = next;
    tiles = Array.from(scrambleWord(next)).map((letter) => ({ id: nextId++, letter }));
    placed = [];
    hints = 0;
    phase = 'play';
  }

  function next() {
    if (played.length < total) return deal();
    // A short round (a level with hardly any words) is not comparable with a full one.
    run.finish(total === ANAGRAM_ROUND ? `anagram:${language}:${level}` : undefined);
    over = true;
  }

  // Measured before the tile moves, so it can start exactly where it lay and fly to its slot.
  function launchFlight(id: number) {
    if (prefersReducedMotion.current) return;
    const from = rackEl?.children[tiles.findIndex((tile) => tile.id === id)]?.getBoundingClientRect();
    const to = slotsEl?.children[placed.length]?.getBoundingClientRect();
    if (!from || !to) return;
    flight = { id, dx: from.left - to.left, dy: from.top - to.top };
    clearTimeout(flightTimer);
    flightTimer = setTimeout(() => (flight = null), 420);
  }

  function pick(id: number) {
    if (phase !== 'play' || placed.includes(id)) return;
    launchFlight(id);
    placed = [...placed, id];
    haptic('tap');
    if (placed.length === tiles.length) check();
  }

  function unpick(id: number) {
    if (phase !== 'play' || !placed.includes(id)) return;
    placed = placed.filter((entry) => entry !== id);
    haptic('tap');
  }

  function check() {
    const letters = answer.map((tile) => tile.letter);
    if (isAnagramSolved(target, letters)) {
      phase = 'solved';
      played = [...played, { word: target, clean: hints === 0 }];
      playComboSound(settings.sound, run.answer(hintShare(hints)));
      logAnswer(language, 'anagram', `ANAGRAM:${target}`, true);
      void settings.recordStreak('anagram_completed');
      return;
    }
    // A wrong row costs nothing: the letters that are right from the start on stay, the others go back.
    phase = 'wrong';
    playErrorSound(settings.sound, 'vocab');
    wrongTimer = setTimeout(() => {
      placed = placed.slice(0, rightPrefix(target, letters));
      phase = 'play';
    }, 620);
  }

  /** Puts the next right letter in its place and sends back what stood in the way. */
  function hint() {
    if (phase !== 'play') return;
    hints += 1;
    placed = placed.slice(
      0,
      rightPrefix(
        target,
        answer.map((tile) => tile.letter),
      ),
    );
    const letter = Array.from(target)[placed.length];
    const tile = tiles.find((entry) => entry.letter === letter && !placed.includes(entry.id));
    if (tile) pick(tile.id);
  }

  function clearAnswer() {
    if (phase !== 'play' || placed.length === 0) return;
    placed = [];
    haptic('tap');
  }

  function shuffleRack() {
    if (phase !== 'play') return;
    tiles = shuffle(tiles, Math.random);
    haptic('tap');
  }

  // Skipping spells the word out, so it is still one to learn.
  function skip() {
    if (phase !== 'play' || !target) return;
    recordMissedWord(language, target);
    run.answer(false);
    played = [...played, { word: target, clean: false }];
    const spelled: number[] = [];
    for (const letter of Array.from(target))
      spelled.push(tiles.find((tile) => tile.letter === letter && !spelled.includes(tile.id))!.id);
    placed = spelled;
    phase = 'shown';
    haptic('tap');
  }

  function onKeydown(event: KeyboardEvent) {
    if (over || event.ctrlKey || event.metaKey || event.altKey) return;
    const element = event.target as HTMLElement | null;
    if (element?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'Enter') {
      // A focused button (Next) or link (Wiktionary) owns its Enter, especially after a win.
      if (element?.closest('button, a')) return;
      if (settled) {
        event.preventDefault();
        next();
      }
      return;
    }
    if (event.key === 'Backspace') {
      if (placed.length > 0 && phase === 'play') {
        event.preventDefault();
        unpick(placed.at(-1)!);
      }
      return;
    }
    const letter = event.key.normalize('NFC').toLocaleUpperCase();
    if (Array.from(letter).length !== 1) return;
    const tile = tiles.find((entry) => entry.letter === letter && !placed.includes(entry.id));
    if (!tile) return;
    event.preventDefault();
    pick(tile.id);
  }

  // The next step takes the focus from the tile that ended the word, without scrolling the page.
  const takeFocus = (node: HTMLElement) => node.focus({ preventScroll: true });

  $effect(() => {
    language;
    level;
    candidates;
    untrack(startRound);
  });
</script>

<svelte:window onkeydown={onKeydown} />

<section class="anagram-stage" aria-label={m.mode_anagram({}, { locale })}>
  <h1 class="sr-only">{m.mode_anagram({}, { locale })}</h1>
  <AnagramScenery part="back" />

  {#if candidates.length === 0}
    <div class="note-play anagram-empty">{m.anagram_empty({}, { locale })}</div>
  {:else if over}
    <div class="anagram-over">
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
    <header class="anagram-top">
      <SessionDots {dots} label="{num(Math.min(played.length + 1, total))} / {num(total)}" />
      <RunHud {run} />
    </header>

    <div class="anagram-word">
      <div class="anagram-clue" class:solved={phase === 'solved'}>
        <Companion id="lilith" mood={lilithMood} />
        {#key target}
          {#if definition}<p lang={language} dir={direction}>{definition}</p>
          {:else}<p>{m.anagram_hint({}, { locale })}</p>{/if}
        {/key}
      </div>
      <div
        bind:this={slotsEl}
        class="anagram-slots {phase}"
        role="group"
        aria-label={m.anagram_build({}, { locale })}
        lang={language}
        dir={direction}
        style:--count={tiles.length}
      >
        {#each tiles as _, at (at)}
          {@const tile = answer[at]}
          <span class="anagram-slot" class:filled={tile}>
            {#if tile}
              {#key tile.id}
                <button
                  type="button"
                  class="anagram-tile in-word"
                  class:flying={flight?.id === tile.id}
                  class:kept={at < kept}
                  style:--at={at}
                  style:--fly-x={flight?.id === tile.id ? `${flight.dx}px` : null}
                  style:--fly-y={flight?.id === tile.id ? `${flight.dy}px` : null}
                  onclick={() => unpick(tile.id)}
                  aria-label={tile.letter}><span class="anagram-letter">{tile.letter}</span></button
                >
              {/key}
            {/if}
          </span>
        {/each}
      </div>
    </div>

    <div class="anagram-table">
      <aside class="anagram-side anagram-side-left" aria-hidden="true"><AnagramScenery part="left" /></aside>
      <aside class="anagram-side anagram-side-right" aria-hidden="true"><AnagramScenery part="right" /></aside>
      {#if settled}
        <div class="anagram-reveal panel-play" class:solved={phase === 'solved'} role="status">
          <ConfettiBurst active={phase === 'solved'} />
          {#if phase === 'solved'}<p class="anagram-kicker">
              {hints === 0 ? m.anagram_lilith_win({}, learn) : m.anagram_win({}, learn)}
            </p>{/if}
          <p class="anagram-spelling" lang={language} dir={direction}>{spelling}</p>
          <div class="anagram-tools">
            <a class="anagram-link" href={revealHref} target="_blank" rel="noreferrer">Wiktionary</a>
            <button type="button" class="btn-play btn-play-go" onclick={next} {@attach takeFocus}
              >{played.length < total ? m.anagram_next({}, { locale }) : m.tutorial_next({}, { locale })}</button
            >
          </div>
        </div>
      {:else}
        {#key target}
          <div
            bind:this={rackEl}
            class="anagram-rack"
            role="group"
            aria-label={m.anagram_pool({}, { locale })}
            style:--columns={rackColumns(tiles.length)}
          >
            {#each tiles as tile, at (tile.id)}
              <button
                type="button"
                class="anagram-tile"
                class:used={placed.includes(tile.id)}
                style:--at={at}
                disabled={placed.includes(tile.id)}
                onclick={() => pick(tile.id)}
                animate:flip={{ duration: moveDuration }}
                aria-label={tile.letter}><span class="anagram-letter">{tile.letter}</span></button
              >
            {/each}
          </div>
        {/key}
        <div class="anagram-tools">
          <button
            type="button"
            class="btn-play btn-play-round"
            onclick={shuffleRack}
            aria-label={m.room_shuffle({}, { locale })}><IconShuffle aria-hidden="true" /></button
          >
          <button
            type="button"
            class="btn-play btn-play-round"
            onclick={clearAnswer}
            disabled={placed.length === 0}
            aria-label={m.anagram_clear({}, { locale })}><IconBack aria-hidden="true" /></button
          >
          <button type="button" class="btn-play btn-play-sun btn-play-sm" onclick={hint}
            ><IconHint aria-hidden="true" />{m.idle_hint({}, { locale })}</button
          >
          <button type="button" class="btn-play btn-play-sm" onclick={skip}
            ><IconSkip aria-hidden="true" />{m.anagram_skip({}, { locale })}</button
          >
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .anagram-stage {
    --pad: clamp(0.8rem, 3vw, 1.25rem);
    --wood: color-mix(in srgb, color-mix(in srgb, var(--clay) 45%, var(--sun)) 34%, var(--paper-2));
    --wood-edge: color-mix(in srgb, var(--clay) 62%, var(--ink));
    position: relative;
    isolation: isolate;
    container-type: inline-size;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
    flex: 1;
    min-height: 0;
    padding: 1.1rem var(--pad) 0;
    overflow-x: hidden;
    overflow-y: auto;
    background-color: #f3ebdb;
    background-image:
      radial-gradient(circle at 50% 30%, rgba(255, 253, 247, 0.85), transparent 62%),
      radial-gradient(circle, rgba(23, 42, 69, 0.07) 1.4px, transparent 2px);
    background-size:
      auto,
      1.6rem 1.6rem;
  }
  :global(html.dark) .anagram-stage {
    --wood: color-mix(in srgb, color-mix(in srgb, var(--clay) 55%, var(--sun)) 34%, #172a45);
    --wood-edge: color-mix(in srgb, var(--clay) 60%, #172a45);
    background-color: #1b3354;
    background-image:
      radial-gradient(circle at 50% 30%, rgba(230, 165, 39, 0.12), transparent 62%),
      radial-gradient(circle, rgba(255, 253, 247, 0.06) 1.4px, transparent 2px);
  }
  .anagram-empty {
    grid-row: 2;
    place-self: center;
    padding: 1.25rem;
    color: var(--clay);
    font-size: 0.9rem;
    font-weight: 800;
    text-align: center;
  }
  .anagram-over {
    grid-row: 1 / -1;
    display: grid;
    align-content: center;
    padding-block: 2rem 1.5rem;
  }

  .anagram-top {
    display: grid;
    gap: 0.55rem;
    justify-items: center;
    color: var(--text);
  }
  /* On a phone the score line goes below the corner buttons, so a combo has room beside it. */
  @media (max-width: 40rem) {
    .anagram-top {
      gap: 1.1rem;
    }
  }

  /* The word being built, in the middle of the free wall. */
  .anagram-word {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: clamp(1rem, 4.5svh, 2.6rem);
    padding-block: 0.8rem 1.4rem;
  }
  .anagram-clue {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 0.5rem;
    width: min(100%, 34rem);
  }
  .anagram-clue p {
    position: relative;
    margin: 0;
    padding: 0.85rem 1.1rem;
    border: 2px solid var(--play-line);
    border-radius: 1.1rem 0.9rem 1.2rem 0.4rem;
    background: var(--surface);
    box-shadow: 3px 3px 0 var(--play-line);
    font-family: var(--font-display);
    font-size: clamp(1.15rem, 5.2cqi, 1.6rem);
    line-height: 1.25;
    text-wrap: balance;
    transform-origin: 0 100%;
    animation: clue-in 0.4s var(--ease-spring) backwards;
  }
  .anagram-clue p:dir(rtl) {
    transform-origin: 100% 100%;
  }
  .anagram-clue.solved p {
    border-color: var(--go);
  }

  .anagram-slots {
    display: flex;
    justify-content: center;
    gap: 0.35rem;
    width: 100%;
  }
  .anagram-slot {
    --size: min(4.4rem, (100cqi - (var(--count) - 1) * 0.35rem) / var(--count));
    display: grid;
    width: var(--size);
    height: calc(var(--size) * 1.12);
    border: 2px dashed color-mix(in srgb, var(--text) 38%, transparent);
    border-radius: 0.75rem 0.55rem 0.7rem 0.6rem;
    background: color-mix(in srgb, var(--skill-play) 9%, transparent);
  }
  .anagram-slot.filled {
    border-color: transparent;
    background: none;
  }

  /* The kitchen table: full width, with the letters lying on it. */
  .anagram-table {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 1.1rem;
    min-height: clamp(12.5rem, 33svh, 18rem);
    margin-inline: calc(-1 * var(--pad));
    padding: 1.7rem var(--pad) clamp(0.9rem, 3svh, 1.6rem);
    border-block-start: 3px solid var(--wood-edge);
    border-radius: 50% 50% 0 0 / 1.6rem 1.6rem 0 0;
    background:
      repeating-linear-gradient(
        1.5deg,
        transparent 0 1.5rem,
        color-mix(in srgb, var(--wood-edge) 16%, transparent) 1.5rem calc(1.5rem + 2px)
      ),
      var(--wood);
    box-shadow: inset 0 0.45rem 0 color-mix(in srgb, var(--wood-edge) 18%, transparent);
  }
  .anagram-side {
    display: none;
  }
  @container (min-width: 42rem) {
    .anagram-side {
      position: absolute;
      inset-block-end: calc(100% - 4.2rem);
      display: block;
      width: 7.6rem;
    }
    .anagram-side-left {
      inset-inline-start: 0.6rem;
    }
    .anagram-side-right {
      inset-inline-end: 0.6rem;
    }
  }

  .anagram-rack {
    --gap: 0.5rem;
    --size: min(4.4rem, (100cqi - (var(--columns) - 1) * var(--gap)) / var(--columns));
    display: grid;
    grid-template-columns: repeat(var(--columns), var(--size));
    grid-auto-rows: calc(var(--size) * 1.08);
    gap: calc(var(--gap) + 0.15rem) var(--gap);
    justify-content: center;
    width: 100%;
  }

  /*
   * Wooden letter tiles: a warm face with grain, a bevelled bottom edge and a hard offset
   * shadow, so they read as pieces on a table rather than flat buttons.
   */
  .anagram-tile {
    --face: #fff0c9;
    --line: var(--play-line);
    position: relative;
    display: grid;
    place-items: center;
    padding: 0;
    border: 2px solid var(--line);
    border-radius: 0.75rem 0.55rem 0.7rem 0.6rem;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.45), transparent 45%),
      repeating-linear-gradient(96deg, transparent 0 9px, rgba(120, 74, 38, 0.07) 9px 10px), var(--face);
    box-shadow:
      inset 0 -4px 0 rgba(120, 74, 38, 0.18),
      0 4px 0 var(--line);
    color: #172a45;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      translate var(--dur-quick) var(--ease-out),
      box-shadow var(--dur-quick) var(--ease-out),
      opacity 0.15s ease;
  }
  .anagram-letter {
    font-family: var(--font-display);
    font-size: calc(var(--size) * 0.56);
    line-height: 1;
  }
  .anagram-rack .anagram-tile {
    animation: tile-deal 0.4s calc(var(--at) * 45ms) var(--ease-spring) backwards;
  }
  .anagram-rack .anagram-tile:nth-child(3n + 1) .anagram-letter {
    rotate: -4deg;
  }
  .anagram-rack .anagram-tile:nth-child(3n) .anagram-letter {
    rotate: 3deg;
  }
  .anagram-tile.used {
    opacity: 0.2;
    box-shadow: none;
    cursor: default;
  }
  @media (hover: hover) {
    .anagram-tile:not(:disabled):hover {
      translate: 0 -3px;
      box-shadow:
        inset 0 -4px 0 rgba(120, 74, 38, 0.18),
        0 7px 0 var(--line);
    }
  }
  .anagram-tile:not(:disabled):active {
    translate: 0 3px;
    box-shadow:
      inset 0 -2px 0 rgba(120, 74, 38, 0.18),
      0 1px 0 var(--line);
  }
  .anagram-tile:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
  }

  .in-word {
    margin: -2px;
    animation: tile-land 0.3s var(--ease-spring) backwards;
  }
  .in-word.flying {
    z-index: 3;
    animation: tile-fly 0.38s var(--ease-out) backwards;
  }
  .wrong {
    animation: learn-shake 0.45s ease;
  }
  .wrong .in-word {
    --face: color-mix(in srgb, var(--no) 70%, #fffdf7);
    color: #fffdf7;
  }
  .wrong .in-word.kept,
  .solved .in-word {
    --face: var(--go);
    color: #fffdf7;
  }
  .solved .in-word {
    animation: tile-hop 0.5s calc(var(--at) * 55ms) var(--ease-out);
  }
  .shown .in-word {
    --face: var(--sun);
    animation-delay: calc(var(--at) * 60ms);
  }
  .solved .in-word,
  .shown .in-word {
    cursor: default;
  }

  .anagram-reveal {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.45rem;
    width: min(100%, 26rem);
    padding: 0.9rem 1.1rem 1rem;
    text-align: center;
    animation: result-rise 0.4s var(--ease-spring) backwards;
  }
  .anagram-kicker {
    margin: 0;
    color: var(--go);
    font-size: 0.9rem;
    font-weight: 900;
  }
  :global(html.dark) .anagram-kicker {
    color: #7fc08f;
  }
  .anagram-spelling {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.7rem, 8cqi, 2.4rem);
    line-height: 1.1;
  }
  .anagram-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
  }
  .anagram-reveal .anagram-tools {
    gap: 1.1rem;
    margin-block-start: 0.3rem;
  }
  .anagram-link {
    color: var(--clay);
    font-size: 0.84rem;
    font-weight: 800;
    text-underline-offset: 2px;
  }
  .anagram-link:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
  }
  :global(html.dark) .anagram-link {
    color: var(--sun);
  }

  @keyframes clue-in {
    from {
      opacity: 0;
      scale: 0.86;
    }
  }
  @keyframes tile-deal {
    from {
      opacity: 0;
      translate: 0 2.2rem;
      rotate: -14deg;
      scale: 0.5;
    }
  }
  @keyframes tile-land {
    from {
      opacity: 0;
      translate: 0 0.55rem;
      scale: 0.78;
    }
  }
  @keyframes tile-fly {
    from {
      translate: var(--fly-x, 0) var(--fly-y, 0);
      rotate: -9deg;
    }
    70% {
      rotate: 3deg;
      scale: 1.12;
    }
  }
  @keyframes tile-hop {
    40% {
      translate: 0 -0.9rem;
      rotate: 4deg;
    }
  }
  @keyframes result-rise {
    from {
      opacity: 0;
      translate: 0 1.2rem;
      scale: 0.95;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .anagram-clue p,
    .anagram-rack .anagram-tile,
    .in-word,
    .in-word.flying,
    .solved .in-word,
    .wrong,
    .anagram-reveal {
      animation: none;
    }
    .anagram-tile {
      transition: none;
    }
    .anagram-tile:not(:disabled):hover {
      translate: none;
    }
  }
</style>
