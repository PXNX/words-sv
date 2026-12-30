<!--
  A segmented choice (level, theme, voice model) with a pill that slides to the chosen option.
  Radio semantics for screen readers; arrow keys move the choice.
-->
<script lang="ts" generics="T extends string">
  import type { Snippet } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';

  let {
    value,
    options,
    label,
    onchange,
    optionIcon,
    pending = null,
  }: {
    value: T;
    options: ReadonlyArray<{ value: T; label: string }>;
    label: string;
    onchange: (value: T) => void;
    optionIcon?: Snippet<[T]>;
    /** The choice being loaded: its option shows a spinner and a turning ring until it applies. */
    pending?: T | null;
  } = $props();

  const index = $derived(
    Math.max(
      0,
      options.findIndex((option) => option.value === value),
    ),
  );
  function choose(next: T) {
    if (next === value) return;
    haptic('tap');
    onchange(next);
  }
  function onkeydown(event: KeyboardEvent) {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const rtl =
      getComputedStyle(event.currentTarget as Element).direction === 'rtl' &&
      (event.key === 'ArrowRight' || event.key === 'ArrowLeft');
    const next = options[(index + (rtl ? -step : step) + options.length) % options.length];
    if (next) choose(next.value);
  }
</script>

<div
  class="segmented"
  role="radiogroup"
  aria-label={label}
  aria-busy={pending !== null}
  style:--count={options.length}
  style:--index={index}
  tabindex="-1"
  {onkeydown}
>
  <span class="segmented-pill" aria-hidden="true"></span>
  {#each options as option (option.value)}
    <button
      type="button"
      role="radio"
      aria-checked={option.value === value}
      tabindex={option.value === value ? 0 : -1}
      class:chosen={option.value === value}
      class:pending={pending === option.value}
      onclick={() => choose(option.value)}
    >
      {#if pending === option.value}<span class="segmented-spinner" aria-hidden="true"
          ><svg viewBox="0 0 16 16"
            ><circle class="segmented-spinner-track" cx="8" cy="8" r="6.3" /><circle
              class="segmented-spinner-arc"
              cx="8"
              cy="8"
              r="6.3"
            /></svg
          ></span
        >{/if}{#if optionIcon}{@render optionIcon(option.value)}{/if}{option.label}
    </button>
  {/each}
</div>

<style>
  .segmented {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--count), minmax(0, 1fr));
    padding: 2px;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 999px;
    background: #fffdf7;
    box-shadow: 2px 2px 0 var(--play-line, #172a45);
    isolation: isolate;
  }
  :global(html.dark) .segmented {
    border-color: rgba(255, 253, 247, 0.45);
    background: #213a5d;
  }
  .segmented-pill {
    position: absolute;
    z-index: -1;
    inset-block: 2px;
    inset-inline-start: 2px;
    width: calc((100% - 4px) / var(--count));
    border-radius: 999px;
    background: #172a45;
    translate: calc(var(--index) * 100%) 0;
    transition: translate 0.32s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  :global([dir='rtl']) .segmented-pill {
    translate: calc(var(--index) * -100%) 0;
  }
  :global(html.dark) .segmented-pill {
    background: #e6a527;
  }
  .segmented button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    min-height: 1.75rem;
    min-width: 0;
    padding: 0.2rem 0.4rem;
    border: 0;
    border-radius: 999px;
    background: none;
    color: color-mix(in srgb, currentColor 65%, transparent);
    font: inherit;
    font-size: 0.84rem;
    font-weight: 900;
    line-height: 1.1;
    text-align: center;
    overflow-wrap: anywhere;
    cursor: pointer;
    transition:
      color 0.25s,
      scale 0.15s;
  }
  .segmented button:active {
    scale: 0.94;
  }
  .segmented button.chosen {
    color: #fffdf7;
  }
  :global(html.dark) .segmented button.chosen {
    color: #172a45;
  }
  .segmented button:focus-visible {
    outline: 2px dashed #e6a527;
    outline-offset: 2px;
  }
  .segmented button :global(svg) {
    width: 0.8rem;
    height: 0.8rem;
  }
  .segmented-spinner {
    flex: none;
    display: grid;
    place-items: center;
    width: 0.9rem;
    height: 0.9rem;
  }
  .segmented-spinner svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .segmented-spinner circle {
    fill: none;
    stroke-width: 2.1;
    stroke-linecap: round;
  }
  .segmented-spinner-track {
    stroke: color-mix(in srgb, #e6a527 24%, transparent);
  }
  .segmented-spinner-arc {
    stroke: #e6a527;
    stroke-dasharray: 9 31;
    transform-origin: 50% 50%;
    animation: segmented-spin 0.95s cubic-bezier(0.5, 0.12, 0.5, 0.88) infinite;
  }
  @keyframes segmented-spin {
    0% {
      rotate: 0deg;
      stroke-dasharray: 9 31;
    }
    50% {
      stroke-dasharray: 19 21;
    }
    100% {
      rotate: 360deg;
      stroke-dasharray: 9 31;
    }
  }
  /* A soft gold glow pulses around the option that is loading, so the wait is visible at a glance. */
  .segmented button.pending {
    position: relative;
    color: color-mix(in srgb, currentColor 82%, transparent);
  }
  .segmented button.pending::after {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: 999px;
    pointer-events: none;
    box-shadow:
      0 0 0 2px color-mix(in srgb, #e6a527 40%, transparent),
      0 0 0.6rem color-mix(in srgb, #e6a527 35%, transparent);
    animation: segmented-glow 1.6s ease-in-out infinite;
  }
  @keyframes segmented-glow {
    0%,
    100% {
      opacity: 0.3;
    }
    50% {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .segmented-pill {
      transition: none;
    }
    .segmented-spinner-arc,
    .segmented button.pending::after {
      animation: none;
    }
    .segmented button.pending::after {
      opacity: 0.7;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .segmented button {
      min-width: 2.75rem;
      min-height: 2.75rem;
      padding-inline: 0.5rem;
    }
  }
</style>
