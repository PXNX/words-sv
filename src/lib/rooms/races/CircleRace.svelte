<!-- One letter wheel and its crossword, the same for everybody: find the hidden words before the others do. -->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { cellKey, coordinate, makeRng, shuffle } from '#lib/circle/engine.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { circleRace } from '../raceContent.js';
  import { circlePoints, finishBonus } from '../raceRules.js';
  import type { RaceProps } from './race.js';
  import LetterWheel from './LetterWheel.svelte';

  let { vocabulary, language, seed, left, live, onreport }: RaceProps = $props();

  const round = untrack(() => circleRace(vocabulary, seed));
  const grid = round?.grid;
  const letters = round?.letters ?? [];
  const rng = makeRng(untrack(() => seed) ^ 0x5bd1e995);
  let order = $state(shuffle([...letters.keys()], rng));
  let picked = $state<number[]>([]);
  let found = $state<string[]>([]);
  let score = $state(0);
  let latest = $state('');
  let verdict = $state<'wrong' | 'again' | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  const locale = $derived({ locale: settings.interfaceLocale });
  const total = round?.words.length ?? 0;
  const open = $derived(live && found.length < total);
  const spelled = $derived(picked.map((at) => letters[at]).join(''));
  const cells = $derived(
    grid
      ? [...grid.cells].map(([key, cell]) => {
          const { row, col } = coordinate(key);
          return {
            key,
            row: row - grid.minRow + 1,
            col: col - grid.minCol + 1,
            letter: cell.letter,
            shown: cell.words.some((word) => found.includes(word)),
            fresh: cell.words.includes(latest),
          };
        })
      : [],
  );
  const columns = grid ? grid.maxCol - grid.minCol + 1 : 1;
  const rowCount = grid ? grid.maxRow - grid.minRow + 1 : 1;
  // The new word's letters turn over one after the other, from its first cell.
  const freshOrder = $derived.by(() => {
    const placement = grid?.placements.find((entry) => entry.word === latest);
    if (!placement) return new Map<string, number>();
    return new Map(
      [...placement.word].map((_, at) => [
        cellKey(
          placement.row + (placement.orientation === 'down' ? at : 0),
          placement.col + (placement.orientation === 'across' ? at : 0),
        ),
        at,
      ]),
    );
  });

  function attempt(word: string) {
    if (!round || !open) return;
    clearTimeout(timer);
    if (round.words.includes(word) && !found.includes(word)) {
      found = [...found, word];
      latest = word;
      picked = [];
      verdict = null;
      const done = found.length === total;
      score += circlePoints(word) + (done ? finishBonus(left()) : 0);
      playSuccessSound(settings.sound, 'circle');
      haptic('success');
      logAnswer(language, 'circle', `CIRCLE:${word}`, true, { level: vocabulary.level });
      onreport({ score, progress: found.length / total, detail: [found.length, total], done });
      return;
    }
    verdict = found.includes(word) ? 'again' : 'wrong';
    if (verdict === 'wrong') playErrorSound(settings.sound, 'vocab');
    timer = setTimeout(() => {
      verdict = null;
      picked = [];
    }, 480);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target))
      return;
    if (event.key === 'Backspace') picked = picked.slice(0, -1);
    else if (event.key === 'Enter') {
      if (picked.length < 2) return;
      attempt(spelled);
    } else {
      const letter = event.key.toLocaleUpperCase();
      const at = letters.findIndex((entry, place) => entry === letter && !picked.includes(place));
      if (at < 0 || !open || verdict) return;
      picked = [...picked, at];
    }
    event.preventDefault();
  }
</script>

<svelte:window {onkeydown} />

{#if round}
  <div class="circle-race">
    <div class="grid" lang={language} style:--columns={columns} style:--rows={rowCount}>
      {#each cells as cell (cell.key)}
        <span
          class="cell"
          class:shown={cell.shown}
          class:fresh={cell.fresh}
          style:grid-area="{cell.row} / {cell.col}"
          style:--at={freshOrder.get(cell.key) ?? 0}
          >{#if cell.shown}<b>{cell.letter}</b>{/if}</span
        >
      {/each}
    </div>
    <p class="spelled" class:wrong={verdict === 'wrong'} class:again={verdict === 'again'} lang={language}>
      {#if spelled}<b>{spelled}</b>{:else}<span
          >{m.room_step({ current: num(found.length), total: num(total) }, locale)}</span
        >{/if}
    </p>
    <LetterWheel
      {letters}
      {order}
      bind:picked
      disabled={!open || verdict !== null}
      checkLabel={m.learning_check({}, locale)}
      shuffleLabel={m.room_shuffle({}, locale)}
      onword={attempt}
      onshuffle={() => {
        haptic('tap');
        order = shuffle([...order], rng);
      }}
    />
  </div>
{/if}

<style>
  .circle-race {
    display: grid;
    justify-items: center;
    align-content: space-between;
    gap: 0.6rem;
    width: 100%;
  }
  .grid {
    --cell: min(2.5rem, calc((min(100vw, 40rem) - 3rem) / var(--columns)), calc(34svh / var(--rows)));
    display: grid;
    grid-template-columns: repeat(var(--columns), var(--cell));
    grid-auto-rows: var(--cell);
    gap: 3px;
    direction: ltr;
  }
  .cell {
    display: grid;
    place-items: center;
    border: 2px solid var(--play-line);
    border-radius: 0.4rem;
    background: color-mix(in srgb, var(--sun) 16%, var(--surface));
    font-family: var(--font-display);
    font-size: calc(var(--cell) * 0.6);
    line-height: 1;
  }
  .cell b {
    font-weight: 400;
  }
  .cell.shown {
    background: #fff3cf;
    color: #172a45;
  }
  .cell.fresh {
    background: var(--go);
    color: #fffdf7;
    animation: cell-turn 0.45s calc(var(--at) * 60ms) var(--ease-spring) backwards;
  }
  .spelled {
    display: grid;
    place-items: center;
    min-width: 8rem;
    min-height: 2.4rem;
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 900;
  }
  .spelled b {
    padding: 0.1rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
    font-family: var(--font-display);
    font-size: 1.45rem;
    font-weight: 400;
    letter-spacing: 0.08em;
  }
  .spelled.wrong b {
    background: var(--no);
    color: #fffdf7;
    animation: learn-shake 0.42s ease;
  }
  .spelled.again b {
    background: var(--surface-2);
    color: var(--text);
  }
  @keyframes cell-turn {
    from {
      opacity: 0;
      scale: 0.4;
      rotate: -20deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cell.fresh,
    .spelled.wrong b {
      animation: none;
    }
  }
</style>
