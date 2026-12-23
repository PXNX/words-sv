<!--
  The language levels as a flight of stairs with Lilith on one of them: where a test starts, how far it
  is, and where it ended. With `onpick` the steps are a radio group; with `climb` she walks up to her
  step from the bottom, and `onarrive` says when she is there.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { playComboSound } from '#lib/feedback/sounds.js';
  import type { Level } from '#lib/domain/types.js';
  import { radioStep } from '#lib/learn/choiceNav.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import IconFlag from '~icons/fluent-emoji-flat/triangular-flag';
  import IconStar from '~icons/fluent-emoji-flat/star';

  let {
    levels,
    at,
    marks = {},
    notes = {},
    share = 0,
    mood = 'curious',
    small = false,
    climb = false,
    flag = false,
    label,
    onpick,
    onarrive,
  }: {
    levels: readonly Level[];
    at: Level;
    /** Steps already behind her: passed ones turn green, tried ones keep a tint. */
    marks?: Partial<Record<Level, 'passed' | 'tried'>>;
    /** A short line on a step, e.g. the best result there. */
    notes?: Partial<Record<Level, string>>;
    /** How much of her step is done, 0..1. */
    share?: number;
    mood?: Mood;
    /** A low flight for the head of a running test. */
    small?: boolean;
    climb?: boolean;
    flag?: boolean;
    label?: string;
    onpick?: (level: Level) => void;
    onarrive?: () => void;
  } = $props();

  const target = $derived(Math.max(0, levels.indexOf(at)));
  let climbed = $state<number | null>(null);
  const stand = $derived(climbed ?? target);
  const arrived = $derived(stand === target);
  let row = $state<HTMLElement>();

  const STEP_MS = 430;
  onMount(() => {
    if (!climb) return;
    if (prefersReducedMotion.current || target === 0) {
      onarrive?.();
      return;
    }
    climbed = 0;
    const timer = setInterval(() => {
      climbed = (climbed ?? 0) + 1;
      playComboSound(settings.sound, climbed);
      if (climbed < target) return;
      clearInterval(timer);
      climbed = null;
      onarrive?.();
    }, STEP_MS);
    return () => clearInterval(timer);
  });

  // Like any radio group: arrows move and pick, following the reading direction.
  function onkeydown(event: KeyboardEvent) {
    const next = radioStep(target, event.key, levels.length, document.documentElement.dir === 'rtl');
    if (next === null || !onpick) return;
    event.preventDefault();
    onpick(levels[next]!);
    row?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
</script>

{#snippet face(entry: Level)}
  <b>{entry.toUpperCase()}</b>
  {#if marks[entry] === 'passed' && !small}<span class="won" aria-hidden="true"><IconStar /></span>{/if}
  {#if notes[entry]}<small>{notes[entry]}</small>{/if}
{/snippet}

<div
  class="stairs"
  class:small
  style:--n={levels.length}
  style:--stand={stand}
  role={onpick ? 'radiogroup' : undefined}
  aria-label={onpick ? label : undefined}
  aria-hidden={onpick ? undefined : 'true'}
  bind:this={row}
>
  {#each levels as entry, index (entry)}
    {@const here = index === stand}
    {#if onpick}
      <button
        type="button"
        role="radio"
        aria-checked={entry === at}
        tabindex={entry === at ? 0 : -1}
        class="step {marks[entry] ?? ''}"
        class:here
        style:--i={index}
        onclick={() => onpick(entry)}
        {onkeydown}>{@render face(entry)}</button
      >
    {:else}
      <span class="step {marks[entry] ?? ''}" class:here style:--i={index}
        >{#if here && share > 0}<i class="done" style:--share={share}></i>{/if}{@render face(entry)}</span
      >
    {/if}
  {/each}
  <span class="cat" aria-hidden="true"><StoryCharacter id="lilith" {mood} walking={!arrived} /></span>
  {#if flag && arrived}<span class="flag" aria-hidden="true"><IconFlag /></span>{/if}
</div>

<style>
  .stairs {
    --base: clamp(2.5rem, 7svh, 4.2rem);
    --rise: clamp(0.75rem, 2.3svh, 1.45rem);
    --cat: clamp(3.4rem, 9svh, 5rem);
    --col: calc(100cqi / var(--n));
    position: relative;
    container-type: inline-size;
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    align-items: end;
    width: 100%;
    height: calc(var(--base) + (var(--n) - 1) * var(--rise) + var(--cat) * 1.1);
  }
  .stairs.small {
    --base: 1.45rem;
    --rise: 0.36rem;
    --cat: 3rem;
  }
  .step {
    position: relative;
    isolation: isolate;
    display: grid;
    align-content: start;
    justify-items: center;
    height: calc(var(--base) + var(--i) * var(--rise));
    padding: 0.35rem 0 0;
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-block-end: 0;
    border-inline-start-width: 1px;
    border-inline-end-width: 1px;
    border-radius: 7px 5px 0 0;
    background: var(--surface);
    color: var(--color-base-content);
    font: inherit;
    line-height: 1.1;
    text-align: center;
    transition: background-color 0.2s ease;
  }
  /* The tread: a strip of wood on each step. */
  .step::before {
    content: '';
    position: absolute;
    inset-inline: 0;
    inset-block-start: 0;
    height: 0.3rem;
    background: color-mix(in srgb, var(--clay) 45%, var(--surface));
  }
  .small .step {
    padding-block-start: 0.3rem;
  }
  .small .step::before {
    height: 0.2rem;
  }
  .step b {
    margin-block-start: 0.15rem;
    font-size: 1.02rem;
    font-weight: 900;
  }
  .small .step b {
    margin: 0;
    font-size: 0.75rem;
  }
  .step small {
    color: var(--text-soft);
    font-size: 0.72rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
  .step.tried {
    background: color-mix(in srgb, var(--clay) 16%, var(--surface));
  }
  .step.passed {
    background: color-mix(in srgb, var(--go) 30%, var(--surface));
  }
  .step.here {
    background: var(--sun);
    color: #172a45;
  }
  .step.here small {
    color: inherit;
  }
  .small .step.here {
    background: color-mix(in srgb, var(--sun) 30%, var(--surface));
    color: var(--color-base-content);
  }
  /* In the corner, so a result fits under the level even on the lowest step. */
  .won {
    position: absolute;
    inset-block-start: 0.35rem;
    inset-inline-end: 0.15rem;
  }
  .won :global(svg) {
    display: block;
    width: 0.9rem;
    height: 0.9rem;
    filter: drop-shadow(0 0 1px #172a45);
  }
  /* The share of the running step: sand that fills it from the start edge. */
  .done {
    position: absolute;
    inset: 0;
    z-index: -1;
    background: var(--sun);
    transform-origin: 0 50%;
    scale: var(--share) 1;
    transition: scale 0.35s var(--ease-out);
  }
  .done:dir(rtl) {
    transform-origin: 100% 50%;
  }

  button.step {
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) {
    button.step:not(.here):hover {
      background: color-mix(in srgb, var(--sun) 28%, var(--surface));
    }
  }
  button.step:focus-visible {
    outline: 3px dashed var(--color-base-content);
    outline-offset: -5px;
  }

  .cat,
  .flag {
    position: absolute;
    inset-inline-start: 0;
    inset-block-end: 0;
    pointer-events: none;
  }
  .cat {
    width: var(--cat);
    height: calc(var(--cat) * 1.2);
    translate: calc((var(--stand) + 0.5) * var(--col) - var(--cat) / 2)
      calc(-1 * (var(--base) + var(--stand) * var(--rise)) + var(--cat) * 0.1);
    transition: translate 0.4s var(--ease-out);
  }
  .cat:dir(rtl) {
    translate: calc(var(--cat) / 2 - (var(--stand) + 0.5) * var(--col))
      calc(-1 * (var(--base) + var(--stand) * var(--rise)) + var(--cat) * 0.1);
  }
  .cat :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .flag {
    inset-inline-start: calc((var(--stand) + 1) * 100% / var(--n) - 0.75rem);
    inset-block-end: calc(var(--base) + var(--stand) * var(--rise) - 0.1rem);
    z-index: 1;
    transform-origin: 20% 100%;
    animation: flag-plant 0.5s var(--ease-spring) backwards;
  }
  .flag :global(svg) {
    display: block;
    width: 1.9rem;
    height: 1.9rem;
  }
  @keyframes flag-plant {
    from {
      opacity: 0;
      scale: 0.2;
      rotate: -40deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cat,
    .done,
    .step {
      transition: none;
    }
    .flag {
      animation: none;
    }
  }
</style>
