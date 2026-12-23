<!--
  A round's score line: how far it is, the points with every gain floating up from them, and the combo
  as a flame that grows with it. Stays one line high, so it can sit under any heading.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { holdPopups } from './playing.svelte.js';
  import { comboHeat } from './run.js';
  import type { PlayRun } from './run.svelte.js';
  import ScorePop from './ScorePop.svelte';
  import IconStar from '~icons/fluent-emoji-flat/star';
  import IconFire from '~icons/fluent-emoji-flat/fire';

  let { run, done, total }: { run: PlayRun; done?: number; total?: number } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const heat = $derived(comboHeat(run.combo));

  // The line is there as long as the round runs; its result takes the place.
  onMount(holdPopups);
</script>

<div class="run-hud" class:measured={total}>
  {#if total}
    <span class="way" role="img" aria-label="{num(done ?? 0)} / {num(total)}">
      <span class="way-fill" style:scale="{Math.min(1, (done ?? 0) / total)} 1"></span>
    </span>
  {/if}
  <span class="score" aria-live="polite">
    <IconStar aria-hidden="true" />
    {#key run.points}<b class:won={run.points > 0}>{num(run.points)}</b>{/key}
    <ScorePop {...run.gain} />
  </span>
  <!-- Always there, unlit until a combo starts, so the line does not jump. -->
  <span class="combo heat-{heat}" aria-live="polite">
    {#if heat > 0}{#key run.combo}<span class="combo-in"
          ><IconFire aria-hidden="true" />{m.game_combo({ count: num(run.combo) }, locale)}</span
        >{/key}{:else}<IconFire aria-hidden="true" />{/if}
  </span>
</div>

<style>
  .run-hud {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 0.7rem;
    width: min(100%, 28rem);
    min-height: 2rem;
    margin-inline: auto;
  }
  /* With a way to go the bar takes what the score and the flame leave over. */
  .run-hud.measured {
    grid-template-columns: minmax(0, 1fr) auto minmax(5.2rem, auto);
  }
  .way {
    grid-column: 1;
    height: 0.7rem;
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--surface);
  }
  .way-fill {
    display: block;
    height: 100%;
    background: var(--go);
    transform-origin: 0 50%;
    transition: scale 0.45s var(--ease-spring);
  }
  .way-fill:dir(rtl) {
    transform-origin: 100% 50%;
  }
  .score {
    --pop-from: -1.1rem;
    position: relative;
    grid-column: 2;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.7rem 0.2rem 0.45rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--surface);
    box-shadow: 0 2px 0 var(--play-line);
    font-variant-numeric: tabular-nums;
  }
  .score:dir(rtl) {
    padding: 0.2rem 0.45rem 0.2rem 0.7rem;
  }
  .score :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .score b {
    min-width: 1.4em;
    font-weight: 900;
    text-align: center;
  }
  .score .won {
    animation: play-pop 0.35s var(--ease-spring);
  }
  .combo {
    grid-column: 3;
    justify-self: start;
    font-size: var(--text-xs);
    font-weight: 900;
    white-space: nowrap;
  }
  .combo-in {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    animation: play-pop 0.4s var(--ease-spring);
  }
  .combo :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .heat-0 :global(svg) {
    display: block;
    opacity: 0.32;
    filter: grayscale(1);
  }
  .heat-2 :global(svg),
  .heat-3 :global(svg) {
    transform-origin: 50% 90%;
    animation: flame-dance 0.7s ease-in-out infinite alternate;
  }
  .heat-2 :global(svg) {
    width: 1.4rem;
    height: 1.4rem;
  }
  .heat-3 {
    color: var(--no);
  }
  .heat-3 :global(svg) {
    width: 1.75rem;
    height: 1.75rem;
    filter: drop-shadow(0 0 6px var(--sun));
  }
  :global(html.dark) .heat-3 {
    color: var(--sun);
  }
  @keyframes flame-dance {
    from {
      rotate: -5deg;
      scale: 0.96 1;
    }
    to {
      rotate: 5deg;
      scale: 1 1.08;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .way-fill {
      transition: none;
    }
    .score .won,
    .combo-in,
    .combo :global(svg) {
      animation: none;
    }
  }
</style>
