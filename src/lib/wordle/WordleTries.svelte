<!--
  How many tries the learner's solved words took, as one column per try; the column of the round that
  just ended is green and grows last.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';

  let { counts, current }: { counts: number[]; current: number } = $props();

  const most = $derived(Math.max(1, ...counts));
</script>

<ol class="wordle-tries-chart">
  {#each counts as count, at (at)}
    <li class:now={at + 1 === current} aria-label="{num(at + 1)}/{num(counts.length)}: {num(count)}">
      <b aria-hidden="true">{count > 0 ? num(count) : ''}</b>
      <span style:--share={count / most} style:--at={at} aria-hidden="true"></span>
      <i aria-hidden="true">{num(at + 1)}</i>
    </li>
  {/each}
</ol>

<style>
  .wordle-tries-chart {
    display: flex;
    justify-content: center;
    gap: 0.35rem;
    margin: 0.35rem 0 0;
    padding: 0;
    list-style: none;
    font-variant-numeric: tabular-nums;
  }
  li {
    display: grid;
    grid-template-rows: 1rem 2.6rem auto;
    justify-items: center;
    width: 2rem;
  }
  b {
    font-size: 0.75rem;
    line-height: 1rem;
  }
  span {
    align-self: end;
    width: 100%;
    height: calc(0.25rem + var(--share) * 2.35rem);
    border: 1.5px solid color-mix(in srgb, var(--text) 45%, transparent);
    border-radius: 0.35rem 0.25rem 0 0;
    background: color-mix(in srgb, var(--text) 18%, transparent);
    transform-origin: 50% 100%;
    animation: tries-grow 0.45s calc(var(--reveal-delay, 0ms) + 300ms + var(--at) * 50ms) var(--ease-spring) backwards;
  }
  .now span {
    border-color: var(--go);
    background: var(--go);
    animation-delay: calc(var(--reveal-delay, 0ms) + 750ms);
  }
  i {
    color: var(--text-soft);
    font-size: 0.75rem;
    font-style: normal;
    font-weight: 900;
  }
  .now i,
  .now b {
    color: var(--text);
  }
  @keyframes tries-grow {
    from {
      scale: 1 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    span,
    .now span {
      animation: none;
    }
  }
</style>
