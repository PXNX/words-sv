<!--
  The end of a round: a story character who is as happy as the learner should be, one to three stars
  landing one after the other, the points counting up, and a ribbon for a new record. `children` is the
  mode's own part (words to repeat, a review), `actions` its buttons.
-->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { Tween, prefersReducedMotion } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playSoundEffect } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { CharacterId } from '#lib/story/stories.js';
  import type { PlayRun } from './run.svelte.js';
  import IconStar from '~icons/fluent-emoji-flat/star';
  import IconTrophy from '~icons/fluent-emoji-flat/trophy';

  let {
    run,
    character = 'mia',
    title,
    children,
    actions,
  }: { run: PlayRun; character?: CharacterId; title?: string; children?: Snippet; actions?: Snippet } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const cheer = $derived(run.stars === 3 || run.record);
  const words = $derived([
    m.run_stars_none({}, locale),
    m.run_stars_one({}, locale),
    m.run_stars_two({}, locale),
    m.run_stars_three({}, locale),
  ]);
  const shown = new Tween(0, { duration: 900, delay: 250, easing: cubicOut });
  const STAR_MS = 260;

  onMount(() => {
    void shown.set(run.points, prefersReducedMotion.current ? { duration: 0, delay: 0 } : undefined);
    const timers = Array.from({ length: run.stars }, (_, at) =>
      setTimeout(() => playComboSound(settings.sound, at * 2), 300 + at * STAR_MS),
    );
    if (cheer)
      timers.push(
        setTimeout(
          () => {
            playSoundEffect(settings.sound, 'trumpet');
            haptic('win');
          },
          500 + 3 * STAR_MS,
        ),
      );
    return () => timers.forEach(clearTimeout);
  });
</script>

<div class="run-result panel-play">
  <ConfettiBurst active={cheer} />
  <span class="who" class:cheer aria-hidden="true"
    ><StoryCharacter id={character} mood={run.stars >= 2 ? 'happy' : run.stars === 1 ? 'curious' : 'neutral'} /></span
  >
  <div class="stars" role="img" aria-label={m.run_stars_label({ count: num(run.stars) }, locale)}>
    {#each [0, 1, 2] as at (at)}
      <span class="star" class:won={at < run.stars} style:--at={at}><IconStar /></span>
    {/each}
  </div>
  <h2>{title ?? words[run.stars]}</h2>
  {#if run.record}<p class="record"><IconTrophy aria-hidden="true" />{m.stats_new_record({}, locale)}</p>{/if}
  <dl>
    <div>
      <dt>{m.run_points({}, locale)}</dt>
      <dd>{num(Math.round(shown.current))}</dd>
    </div>
    <div>
      <dt>{m.run_right({}, locale)}</dt>
      <dd>{num(run.run.right)}<small>/{num(run.run.answered)}</small></dd>
    </div>
    <div>
      <dt>{m.run_best_combo({}, locale)}</dt>
      <dd>×{num(run.run.bestCombo)}</dd>
    </div>
  </dl>
  {@render children?.()}
  {#if actions}<div class="actions">{@render actions()}</div>{/if}
</div>

<style>
  .run-result {
    position: relative;
    isolation: isolate;
    display: grid;
    justify-items: center;
    gap: 0.8rem;
    width: min(100%, 28rem);
    margin-inline: auto;
    padding: clamp(1.1rem, 5vw, 1.8rem);
    text-align: center;
    animation: result-in 0.45s var(--ease-spring);
  }
  /* Falling letters stay behind the numbers. */
  .run-result > :global(.physics-tiles) {
    z-index: -1;
  }
  .who {
    width: 6rem;
    height: 7.4rem;
    margin-block-start: -0.4rem;
    transform-origin: 50% 100%;
  }
  .who :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .who.cheer {
    animation: cheer-hop 0.55s 0.9s ease-in-out 3;
  }
  .stars {
    display: flex;
    align-items: flex-end;
    gap: 0.35rem;
    margin-block-start: -0.6rem;
  }
  .star {
    display: grid;
    padding: 0.15rem;
  }
  .star:nth-child(2) {
    margin-block-end: 0.6rem;
  }
  .star :global(svg) {
    width: 2.5rem;
    height: 2.5rem;
    opacity: 0.4;
    filter: grayscale(1) brightness(0.72);
  }
  .star:nth-child(2) :global(svg) {
    width: 3.1rem;
    height: 3.1rem;
  }
  :global(html.dark) .star:not(.won) :global(svg) {
    opacity: 0.3;
    filter: grayscale(1);
  }
  .star.won :global(svg) {
    opacity: 1;
    filter: none;
    animation: star-land 0.5s calc(300ms + var(--at) * 260ms) var(--ease-spring) backwards;
  }
  h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.5rem, 7vw, 2.1rem);
    font-weight: 400;
    line-height: 1.1;
    text-wrap: balance;
  }
  .record {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0.3rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
    font-weight: 900;
    rotate: -2deg;
    animation: star-land 0.5s 1.1s var(--ease-spring) backwards;
  }
  .record :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
    width: 100%;
    margin: 0;
  }
  dl div {
    display: flex;
    flex-direction: column-reverse;
    justify-content: flex-end;
    gap: 0.1rem;
    padding: 0.55rem 0.3rem;
    border-radius: 0.8rem;
    background: color-mix(in srgb, var(--sun) 16%, var(--surface));
  }
  dt {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.2;
  }
  dd {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }
  dd small {
    color: var(--text-soft);
    font-size: 0.95rem;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
    margin-block-start: 0.3rem;
  }
  @keyframes result-in {
    from {
      opacity: 0;
      translate: 0 1.2rem;
      scale: 0.96;
    }
  }
  @keyframes star-land {
    from {
      opacity: 0;
      scale: 2.2;
      rotate: -40deg;
    }
  }
  @keyframes cheer-hop {
    50% {
      translate: 0 -0.7rem;
      scale: 0.97 1.04;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .run-result,
    .who.cheer,
    .star.won :global(svg),
    .record {
      animation: none;
    }
  }
</style>
