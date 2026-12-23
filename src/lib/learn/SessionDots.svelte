<!--
  A row of dots for the cards of a practice round: filled green when right on the first try, amber
  when it took another go, the current one a little bigger. Seeing the round fill up is a quiet
  reason to finish it.
-->
<script lang="ts" module>
  export type DotState = 'right' | 'missed' | 'current' | 'pending';
</script>

<script lang="ts">
  let { dots, label }: { dots: DotState[]; label: string } = $props();
</script>

<ol class="session-dots" aria-label={label}>
  {#each dots as state, index (index)}
    <li class="dot {state}"></li>
  {/each}
</ol>

<style>
  .session-dots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.3rem;
    /* A round grows with every miss; a long one takes a second line instead of the page's width. */
    max-width: 15rem;
    margin: 0 auto;
    padding: 0;
    list-style: none;
  }
  .dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: color-mix(in srgb, currentColor 18%, transparent);
    transition:
      background 0.3s ease,
      scale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .dot.right {
    background: #34824d;
    scale: 1.1;
  }
  .dot.missed {
    background: #e6a527;
  }
  .dot.current {
    background: currentColor;
    scale: 1.35;
  }
  @media (prefers-reduced-motion: reduce) {
    .dot {
      transition: none;
    }
  }
</style>
