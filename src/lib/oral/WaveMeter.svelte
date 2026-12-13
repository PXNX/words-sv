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
    label = '',
  }: {
    active?: boolean;
    tone?: 'idle' | 'live' | 'good' | 'close' | 'retry';
    bars?: number;
    label?: string;
  } = $props();

  const heights = [34, 62, 46, 82, 54, 70, 40, 58, 76, 44];
</script>

<span
  class="wave-meter inline-flex items-center justify-center gap-[0.18rem] h-[2.7rem]"
  class:is-active={active}
  data-tone={tone}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
>
  {#each Array(bars) as _, i}
    <span
      class="wave-bar w-[0.26rem] h-[var(--h,50%)] rounded-[999px] origin-center"
      style="--i: {i}; --h: {heights[i % heights.length]}%"
    ></span>
  {/each}
</span>

<style>
  .wave-bar {
    background: color-mix(in oklch, var(--ink) 26%, transparent);
    transition:
      background-color 0.3s ease,
      height 0.3s ease;
  }
  .wave-meter[data-tone='live'] .wave-bar {
    background: var(--wave-accent, var(--skill-speak));
  }
  .wave-meter[data-tone='good'] .wave-bar {
    background: var(--color-success, #34824d);
  }
  .wave-meter[data-tone='close'] .wave-bar {
    background: var(--sun, #e6a527);
  }
  .wave-meter[data-tone='retry'] .wave-bar {
    background: var(--no, #b54442);
  }
  .wave-meter.is-active .wave-bar {
    animation: wave-bounce 0.85s ease-in-out infinite alternate;
    animation-delay: calc(var(--i) * -90ms);
  }

  @keyframes wave-bounce {
    from {
      scale: 1 0.35;
    }
    to {
      scale: 1 1;
    }
  }

  :global(html.dark) .wave-meter[data-tone='idle'] .wave-bar {
    background: color-mix(in oklch, var(--paper) 28%, transparent);
  }

  @media (max-width: 400px) {
    .wave-meter {
      gap: 0.14rem;
    }
    .wave-bar {
      width: 0.2rem;
    }
    .wave-bar:nth-child(even) {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wave-meter.is-active .wave-bar {
      animation: none;
    }
    .wave-bar {
      transition: none;
    }
  }
</style>
