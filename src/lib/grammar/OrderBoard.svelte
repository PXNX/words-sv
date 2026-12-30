<!--
  The word-order drill: loose word strips under the exercise page, picked one by one onto its line.
  A strip on the line goes back to the pile when tapped. A right order closes ranks in green with its
  punctuation written in; a wrong one marks which words already stood in the right place.
-->
<script lang="ts">
  import { flip } from 'svelte/animate';
  import { prefersReducedMotion } from 'svelte/motion';
  import GrammarWorksheet from './GrammarWorksheet.svelte';
  import { orderHits } from './round.js';

  let {
    tag,
    label,
    words,
    placed,
    answers,
    solution,
    status,
    lang,
    direction,
    ontoggle,
  }: {
    tag: string;
    label: string;
    words: string[];
    /** Indexes into `words`, in the order they were picked. */
    placed: number[];
    answers: readonly string[];
    /** The correct sentence that was built, with its punctuation. */
    solution: string | null;
    status: 'correct' | 'wrong' | null;
    lang: string;
    direction: 'ltr' | 'rtl';
    ontoggle: (index: number) => void;
  } = $props();

  const hits = $derived(
    status === 'wrong'
      ? orderHits(
          placed.map((index) => words[index]!),
          answers,
        )
      : [],
  );
  const written = $derived(solution?.split(/\s+/u) ?? null);
  const mark = $derived(answers[0]?.slice(-1) ?? '.');
  const capital = (word: string) => `${word.charAt(0).toLocaleUpperCase()}${word.slice(1)}`;
  const strip = (index: number, at: number) => written?.[at] ?? (at === 0 ? capital(words[index]!) : words[index]!);
</script>

<GrammarWorksheet class="learn-card-in" mode="order" {tag} {status}>
  <div class="order-line" class:is-solved={status === 'correct'} {lang} dir={direction}>
    {#each placed as index, at (index)}
      <button
        type="button"
        class="order-strip"
        class:hit={hits[at] === true}
        class:miss={hits[at] === false}
        style:--i={at}
        disabled={status !== null}
        onclick={() => ontoggle(index)}
        animate:flip={{ duration: prefersReducedMotion.current ? 0 : 180 }}>{strip(index, at)}</button
      >
    {/each}
    {#if placed.length < words.length}
      <span class="order-slot" aria-hidden="true"></span>
    {:else if !written}
      <span class="order-mark" aria-hidden="true">{mark}</span>
    {/if}
  </div>
</GrammarWorksheet>

<!-- With every word on the line the pile is empty; the verdict takes its place. -->
{#if status === null}
  <div class="order-tiles" {lang} dir={direction} role="group" aria-label={label}>
    {#each words as word, index (index)}
      {@const picked = placed.includes(index)}
      <button
        type="button"
        class="order-tile"
        class:picked
        style:--i={index}
        onclick={() => ontoggle(index)}
        aria-pressed={picked}
      >
        <span class="order-tile-num" aria-hidden="true">{index + 1}</span>
        {word}
      </button>
    {/each}
  </div>
{/if}

<style>
  /* ---- the line on the page --------------------------------------------------------------- */
  .order-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-self: stretch;
    gap: 0.4rem 0.35rem;
    min-height: 5.6rem;
    align-content: center;
  }
  .order-strip,
  .order-slot {
    min-height: 2.5rem;
    border-radius: 6px 4px 7px 5px;
  }
  .order-strip {
    padding: 0.2rem 0.6rem;
    border: 2px solid var(--play-line, #172a45);
    background: color-mix(in srgb, var(--sun) 24%, var(--surface));
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.15rem, 5vw, 1.5rem);
    line-height: 1.2;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    animation: strip-land 0.32s var(--ease-spring);
  }
  .order-strip:nth-child(odd) {
    rotate: -0.8deg;
  }
  .order-strip:nth-child(even) {
    rotate: 0.7deg;
  }
  .order-strip:disabled {
    cursor: default;
  }
  .order-strip:focus-visible,
  .order-tile:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
  }
  @keyframes strip-land {
    from {
      opacity: 0;
      translate: 0 2.4rem;
      scale: 1.15;
    }
  }
  /* The next free place on the line. */
  .order-slot {
    width: 3.4rem;
    border: 2px dashed color-mix(in srgb, var(--mode-accent) 55%, transparent);
    background: color-mix(in srgb, var(--mode-accent) 8%, transparent);
  }
  .order-mark {
    font-family: 'DM Serif Display', serif;
    font-size: 1.6rem;
  }
  .order-strip.hit,
  .is-solved .order-strip {
    border-color: var(--go);
    background: color-mix(in srgb, var(--go) 22%, var(--surface));
  }
  .order-strip.miss {
    border-color: var(--no);
    border-style: dashed;
    background: color-mix(in srgb, var(--no) 16%, var(--surface));
  }
  /* The finished sentence takes a bow, word after word. */
  .is-solved .order-strip {
    rotate: 0deg;
    animation: strip-hop 0.42s calc(var(--i) * 55ms) ease-in-out;
  }
  @keyframes strip-hop {
    40% {
      translate: 0 -0.55rem;
      scale: 1.05;
    }
  }

  /* ---- the pile --------------------------------------------------------------------------- */
  .order-tiles {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.55rem;
    width: min(100%, 28rem);
  }
  .order-tile {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: clamp(2.7rem, 6.4svh, 3.4rem);
    padding: 0.4rem 0.85rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 9px 5px 8px 6px / 6px 8px 5px 9px;
    background: #fffdf7;
    color: #172a45;
    box-shadow: 2px 3px 0 var(--play-line, #172a45);
    font-size: 1.02rem;
    font-weight: 800;
    line-height: 1.2;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    animation: tile-deal 0.34s calc(60ms + var(--i) * 40ms) var(--ease-spring) backwards;
    transition:
      translate 0.16s var(--ease-spring),
      box-shadow 0.16s var(--ease-spring),
      background-color 0.16s ease,
      border-color 0.16s ease,
      opacity 0.16s ease;
  }
  @keyframes tile-deal {
    from {
      opacity: 0;
      translate: 0 1.4rem;
      rotate: 6deg;
    }
  }
  :global(html.dark) .order-tile {
    background: #213a5d;
    color: #fffdf7;
  }
  @media (hover: hover) {
    .order-tile:not(:disabled):hover {
      translate: 0 -2px;
      box-shadow: 3px 5px 0 var(--play-line, #172a45);
      background-color: color-mix(in srgb, var(--mode-accent) 10%, #fffdf7);
    }
    :global(html.dark) .order-tile:not(:disabled):hover {
      background-color: color-mix(in srgb, var(--mode-accent) 22%, #213a5d);
    }
  }
  .order-tile:not(:disabled):active {
    translate: 1px 2px;
    box-shadow: 1px 1px 0 var(--play-line, #172a45);
  }
  .order-tile-num {
    display: inline-grid;
    place-items: center;
    width: 1.05rem;
    height: 1.05rem;
    border: 1px solid currentColor;
    border-radius: 50%;
    font-size: 0.62rem;
    font-weight: 900;
    opacity: 0.55;
  }
  /* Its word is on the line: the tile leaves an empty place, so nothing else in the pile moves. */
  .order-tile.picked {
    opacity: 0.32;
    border-style: dashed;
    box-shadow: none;
  }
  /* The shortcuts are for a keyboard. */
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .order-tile-num {
      display: none;
    }
    .order-strip,
    .order-slot,
    .order-tile {
      min-height: 2.75rem;
    }
    .order-strip {
      min-width: 2.5rem;
    }
  }

  @media (min-width: 1024px) {
    .order-tiles {
      width: min(100%, 36rem);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .order-tile {
      transition: none;
    }
    .order-tile,
    .order-strip,
    .is-solved .order-strip {
      animation: none;
    }
  }
</style>
