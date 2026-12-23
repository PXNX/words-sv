<!--
  Points that were just won or lost, floating up from where they were earned. Give every gain its own
  `id`, so the same amount twice in a row pops twice. The parent is the positioning context; `--pop-from`
  says how far down in it they start.
-->
<script lang="ts">
  let { id, points }: { id: number; points: number } = $props();
</script>

{#if id > 0 && points !== 0}
  {#key id}<span class="score-pop" class:loss={points < 0} aria-hidden="true"
      >{points > 0 ? '+' : '−'}{Math.abs(points)}</span
    >{/key}
{/if}

<style>
  .score-pop {
    position: absolute;
    inset-block-start: var(--pop-from, 1rem);
    inset-inline: 0;
    z-index: 5;
    display: block;
    text-align: center;
    color: var(--go);
    font-family: var(--font-display);
    font-size: 1.55rem;
    line-height: 1;
    pointer-events: none;
    text-shadow:
      0 0 3px var(--surface),
      0 0 3px var(--surface),
      0 2px 0 var(--surface);
    animation: score-rise 1.1s var(--ease-out) forwards;
  }
  .score-pop.loss {
    color: var(--no);
  }
  @keyframes score-rise {
    0% {
      opacity: 0;
      translate: 0 0.6rem;
      scale: 0.6;
    }
    18% {
      opacity: 1;
      translate: 0 -0.3rem;
      scale: 1.18;
    }
    32% {
      scale: 1;
    }
    70% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      translate: 0 -1.5rem;
      scale: 1;
    }
  }
  /* Without motion the points still show; the global rule cuts the rise to an instant, so they fade by delay. */
  @media (prefers-reduced-motion: reduce) {
    .score-pop {
      animation: score-gone 1ms 1.1s forwards;
    }
  }
  @keyframes score-gone {
    to {
      opacity: 0;
    }
  }
</style>
