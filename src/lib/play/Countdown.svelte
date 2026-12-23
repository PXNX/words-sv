<!--
  Three, two, one, go: covers the board until the match starts, on the same moment for everybody
  because it counts down to a time on the server's clock.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playBing, playChime } from '#lib/feedback/sounds.js';
  import { settings } from '#lib/state/settings.svelte.js';

  let { left, ready, go }: { left: number; ready: string; go: string } = $props();

  const count = $derived(Math.ceil(left / 1000));
  let last = 4;
  $effect(() => {
    if (count === last) return;
    if (count >= 1 && count <= 3) {
      haptic('tap');
      playBing(settings.sound);
    } else if (count <= 0 && last > 0) {
      haptic('select');
      playChime(settings.sound);
    }
    last = count;
  });
</script>

{#if left > -600}
  <div class="starting" class:leaving={left <= 0} role="status">
    <p class="countdown-ready">{ready}</p>
    {#key count}<p class="countdown-count" class:go={count <= 0}>
        {count > 3 ? '…' : count > 0 ? num(count) : go}
      </p>{/key}
  </div>
{/if}

<style>
  .starting {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.4rem;
    border-radius: inherit;
    background: color-mix(in oklch, var(--surface) 88%, transparent);
    backdrop-filter: blur(6px);
    transition: opacity 0.45s ease;
  }
  .starting.leaving {
    opacity: 0;
    pointer-events: none;
  }
  .starting p {
    margin: 0;
  }
  .countdown-ready {
    color: var(--text-soft);
    font-weight: 900;
  }
  .countdown-count {
    display: grid;
    place-items: center;
    width: 8.5rem;
    height: 8.5rem;
    border: 3px solid var(--ink);
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: var(--sun);
    box-shadow: 5px 5px 0 var(--ink);
    color: #172a45;
    font-family: var(--font-display);
    font-size: 4.6rem;
    line-height: 1;
    animation: count-land 0.5s var(--ease-spring) both;
  }
  .countdown-count.go {
    background: var(--go);
    color: #fffdf7;
    font-size: 3rem;
  }
  @keyframes count-land {
    from {
      opacity: 0;
      scale: 1.7;
      rotate: -14deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .countdown-count {
      animation: none;
    }
    .starting {
      backdrop-filter: none;
    }
  }
</style>
