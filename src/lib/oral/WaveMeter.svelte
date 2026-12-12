<script lang="ts">
  /*
   * Purely decorative level meter: bars rise and fall to show that the mic is live. It never
   * touches the real audio capture - the heights are a fixed pattern and only the animation is
   * state-driven. With a label it becomes an image for screen readers, otherwise it is hidden.
   */
  let {
    active = false,
    tone = 'idle',
    bars = 6,
    label = ''
  }: {
    active?: boolean;
    tone?: 'idle' | 'live' | 'good' | 'close' | 'retry';
    bars?: number;
    label?: string;
  } = $props();

  const heights = [34, 62, 46, 82, 54, 70, 40, 58, 76, 44];
</script>

<span
  class="wave-meter"
  class:is-active={active}
  data-tone={tone}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
>
  {#each Array(bars) as _, i}
    <span class="wave-bar" style="--i: {i}; --h: {heights[i % heights.length]}%"></span>
  {/each}
</span>

<style>
  .wave-meter { display: inline-flex; align-items: center; justify-content: center; gap: .18rem; height: 2.7rem; }
  .wave-bar {
    width: .26rem;
    height: var(--h, 50%);
    border-radius: 999px;
    background: color-mix(in oklch, var(--ink) 26%, transparent);
    transform-origin: center;
    transition: background-color .3s ease, height .3s ease;
  }
  .wave-meter[data-tone='live'] .wave-bar { background: var(--wave-accent, var(--skill-speak)); }
  .wave-meter[data-tone='good'] .wave-bar { background: var(--color-success, #34824d); }
  .wave-meter[data-tone='close'] .wave-bar { background: var(--sun, #e6a527); }
  .wave-meter[data-tone='retry'] .wave-bar { background: var(--no, #b54442); }
  .wave-meter.is-active .wave-bar { animation: wave-bounce .85s ease-in-out infinite alternate; animation-delay: calc(var(--i) * -90ms); }

  @keyframes wave-bounce { from { scale: 1 .35; } to { scale: 1 1; } }

  :global(html.dark) .wave-meter[data-tone='idle'] .wave-bar { background: color-mix(in oklch, var(--paper) 28%, transparent); }

  @media (max-width: 400px) {
    .wave-meter { gap: .14rem; }
    .wave-bar { width: .2rem; }
    .wave-bar:nth-child(even) { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .wave-meter.is-active .wave-bar { animation: none; }
    .wave-bar { transition: none; }
  }
</style>
