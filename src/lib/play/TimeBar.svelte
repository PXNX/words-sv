<!--
  The time left as a bar that empties, with the seconds beside it. It turns amber and then red as the
  end comes near, and pulses for the last five seconds. The numbers come from the caller's own clock.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import IconTimer from '~icons/material-symbols/timer-rounded';

  let { left, total, label }: { left: number; total: number; label: string } = $props();

  const seconds = $derived(Math.max(0, Math.ceil(left)));
  const share = $derived(total > 0 ? Math.min(1, Math.max(0, left / total)) : 0);
</script>

<div
  class="time-bar"
  class:low={share <= 0.35}
  class:last={seconds <= 10}
  class:pulse={seconds <= 5 && seconds > 0}
  role="timer"
  aria-label="{label}: {num(seconds)}"
>
  <span class="time-track" aria-hidden="true"><span class="time-fill" style:scale="{share} 1"></span></span>
  <span class="time-count" aria-hidden="true"><IconTimer />{num(seconds)}</span>
</div>

<style>
  .time-bar {
    --time: var(--go);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
  }
  .time-bar.low {
    --time: var(--sun);
  }
  .time-bar.last {
    --time: var(--no);
  }
  .time-track {
    flex: 1;
    height: 0.7rem;
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--surface-2);
  }
  :global(html.dark) .time-track {
    border-color: rgba(255, 253, 247, 0.35);
  }
  .time-fill {
    display: block;
    height: 100%;
    background: var(--time);
    transform-origin: left center;
    transition:
      scale 0.25s linear,
      background-color 0.4s ease;
  }
  :global([dir='rtl']) .time-fill {
    transform-origin: right center;
  }
  .time-count {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    min-width: 3.1rem;
    font-size: 0.95rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .time-count :global(svg) {
    width: 1.05rem;
    height: 1.05rem;
    color: var(--time);
  }
  .pulse .time-count {
    animation: time-pulse 1s var(--ease-out) infinite;
  }
  @keyframes time-pulse {
    0% {
      scale: 1.22;
    }
    60% {
      scale: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pulse .time-count {
      animation: none;
    }
  }
</style>
