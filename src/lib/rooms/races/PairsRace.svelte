<!--
  Two boards of five words and five meanings: tap a word, then its meaning (or the other way round).
  A match stamps both; a wrong pair costs points and the row of right ones.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { spokenWord } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { PAIRS_PER_BOARD, pairsRace } from '../raceContent.js';
  import { finishBonus, PAIRS_MISS, pairsPoints } from '../raceRules.js';
  import type { RaceProps } from './race.js';
  import IconFire from '~icons/fluent-emoji-flat/fire';

  let { vocabulary, language, seed, left, live, onreport }: RaceProps = $props();

  const boards = untrack(() => pairsRace(vocabulary, seed)) ?? [];
  let index = $state(0);
  let word = $state<string | null>(null);
  let meaning = $state<string | null>(null);
  /** Matched words of this board, in the order they were found: each pair gets its own colour. */
  let found = $state<string[]>([]);
  let miss = $state<{ word: string; meaning: string } | null>(null);
  let score = $state(0);
  let combo = $state(0);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  const locale = $derived({ locale: settings.interfaceLocale });
  const board = $derived(boards[Math.min(index, boards.length - 1)]!);
  const total = boards.length * PAIRS_PER_BOARD;
  const open = $derived(live && miss === null && found.length < PAIRS_PER_BOARD);

  function check() {
    if (word === null || meaning === null) return;
    const right = word === meaning;
    logAnswer(language, 'pairs', `PAIRS:${word}`, right, { level: vocabulary.level });
    if (!right) {
      miss = { word, meaning };
      combo = 0;
      score = Math.max(0, score - PAIRS_MISS);
      playErrorSound(settings.sound, 'vocab');
      report();
      timer = setTimeout(() => (miss = word = meaning = null), 520);
      return;
    }
    combo += 1;
    found = [...found, word];
    word = meaning = null;
    playSuccessSound(settings.sound, 'vocab');
    haptic('success');
    const boardDone = found.length === PAIRS_PER_BOARD;
    const last = boardDone && index + 1 >= boards.length;
    score += pairsPoints(combo) + (last ? finishBonus(left()) : 0);
    report(last);
    if (boardDone && !last)
      timer = setTimeout(() => {
        index += 1;
        found = [];
      }, 800);
  }
  function report(done = false) {
    const matched = index * PAIRS_PER_BOARD + found.length;
    onreport({ score, progress: matched / total, detail: [matched], done });
  }
  function pickWord(value: string) {
    if (!open) return;
    haptic('tap');
    word = word === value ? null : value;
    check();
  }
  function pickMeaning(value: string) {
    if (!open) return;
    haptic('tap');
    meaning = meaning === value ? null : value;
    check();
  }
</script>

{#if boards.length > 0}
  <div class="pairs-race">
    <div class="head">
      <span class="step"
        >{m.room_step({ current: num(index * PAIRS_PER_BOARD + found.length), total: num(total) }, locale)}</span
      >
      {#if combo >= 2}{#key combo}<span class="combo"
            ><IconFire aria-hidden="true" />{m.game_combo({ count: num(combo) }, locale)}</span
          >{/key}{/if}
    </div>
    {#key index}
      <div class="board" lang={language} dir={scriptDirection(language)}>
        <div class="column words">
          {#each board.words as entry, at (entry)}
            <button
              type="button"
              class="chip word"
              class:picked={word === entry}
              class:found={found.includes(entry)}
              class:miss={miss?.word === entry}
              style:--at={at}
              style:--pair={found.indexOf(entry)}
              aria-pressed={word === entry}
              disabled={!open || found.includes(entry)}
              onclick={() => pickWord(entry)}>{spokenWord(language, entry)}</button
            >
          {/each}
        </div>
        <div class="column">
          {#each board.definitions as entry, at (entry.word)}
            <button
              type="button"
              class="chip"
              class:picked={meaning === entry.word}
              class:found={found.includes(entry.word)}
              class:miss={miss?.meaning === entry.word}
              style:--at={at + 2}
              style:--pair={found.indexOf(entry.word)}
              aria-pressed={meaning === entry.word}
              disabled={!open || found.includes(entry.word)}
              onclick={() => pickMeaning(entry.word)}>{entry.text}</button
            >
          {/each}
        </div>
      </div>
    {/key}
  </div>
{/if}

<style>
  .pairs-race {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    gap: 0.6rem;
    width: min(100%, 44rem);
    max-height: 44rem;
    margin-inline: auto;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    min-height: 1.8rem;
  }
  .step {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .combo {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.15rem 0.6rem;
    border: 2px solid var(--ink);
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
    font-size: var(--text-xs);
    font-weight: 900;
    animation: play-pop 0.35s var(--ease-spring);
  }
  .board {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 0.7rem;
  }
  .column {
    display: grid;
    grid-auto-rows: minmax(4.4rem, 1fr);
    gap: 0.6rem;
  }
  .chip {
    display: grid;
    align-items: center;
    padding: 0.45rem 0.7rem;
    border: 2px solid var(--play-line);
    border-radius: 0.95rem 0.7rem 0.9rem 0.75rem;
    background: #fffdf7;
    box-shadow: 0 4px 0 var(--play-line);
    color: #172a45;
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.25;
    text-align: start;
    overflow-wrap: anywhere;
    hyphens: auto;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      translate 0.14s var(--ease-out),
      box-shadow 0.14s ease,
      background-color 0.18s ease,
      opacity 0.25s ease;
    animation: chip-in 0.4s calc(var(--at) * 45ms) var(--ease-spring) backwards;
  }
  .chip.word {
    justify-items: center;
    background: #fff3cf;
    font-family: var(--font-display);
    font-size: clamp(1rem, 4.4vw, 1.3rem);
    font-weight: 400;
    text-align: center;
  }
  .chip.picked {
    translate: 0 4px;
    box-shadow: 0 0 0 3px var(--sun);
    background: #ffe3a1;
  }
  .chip.found {
    --hue: calc(150 + var(--pair) * 47);
    border-color: oklch(0.5 0.1 var(--hue));
    background: oklch(0.92 0.06 var(--hue));
    box-shadow: none;
    translate: 0 4px;
    cursor: default;
    animation: chip-stamp 0.4s var(--ease-spring);
  }
  .chip.miss {
    background: var(--no);
    color: #fffdf7;
    animation: learn-shake 0.42s ease;
  }
  @keyframes chip-in {
    from {
      opacity: 0;
      translate: 0 1.2rem;
      scale: 0.9;
    }
  }
  @keyframes chip-stamp {
    from {
      scale: 1.1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .chip,
    .chip.found,
    .chip.miss,
    .combo {
      animation: none;
    }
  }
</style>
