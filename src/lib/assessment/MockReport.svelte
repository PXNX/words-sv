<!--
  The report of a mock test: stars and Lilith for the whole sitting, the total on a scale with the pass
  mark, and a line per part with its own minimum. A test that was not passed says how far it got, not
  that it went wrong.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playSoundEffect } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { formatClock, mockBand, mockStars, MOCK_PASS, MOCK_SECTION_MIN } from './mockTest.js';
  import type { MockResult, MockSection } from './mockTest.js';
  import SectionIcon from './SectionIcon.svelte';
  import IconStar from '~icons/fluent-emoji-flat/star';
  import IconTrophy from '~icons/fluent-emoji-flat/trophy';
  import IconFlag from '~icons/fluent-emoji-flat/triangular-flag';

  let {
    result,
    sections,
    usedSeconds,
    record = false,
    name,
  }: {
    result: MockResult;
    sections: readonly MockSection[];
    usedSeconds: Partial<Record<MockSection, number>>;
    /** Better than every earlier test at this level. */
    record?: boolean;
    name: (section: MockSection) => string;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const level = $derived(result.level.toUpperCase());
  const band = $derived(mockBand(result.total));
  const stars = $derived(mockStars(result));
  const percent = (value: number) => `${num(Math.round(value * 100))}\u00a0%`;

  const STAR_MS = 260;
  onMount(() => {
    const timers = Array.from({ length: stars }, (_, at) =>
      setTimeout(() => playComboSound(settings.sound, at * 2), 300 + at * STAR_MS),
    );
    if (result.passed)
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

<div class="report">
  <ConfettiBurst active={result.passed} />
  <span class="who" class:cheer={result.passed} aria-hidden="true"
    ><StoryCharacter id="lilith" mood={result.passed ? 'happy' : 'curious'} /></span
  >
  <div class="stars" role="img" aria-label={m.run_stars_label({ count: num(stars) }, locale)}>
    {#each [0, 1, 2] as at (at)}<span class="star" class:won={at < stars} style:--at={at}><IconStar /></span>{/each}
  </div>
  <h1>{result.passed ? m.mock_passed({ level }, locale) : m.mock_not_passed({ level }, locale)}</h1>
  {#if record}<p class="record"><IconTrophy aria-hidden="true" />{m.stats_new_record({}, locale)}</p>{/if}
  <p class="band">
    {band === 'ready'
      ? m.mock_band_ready({}, locale)
      : band === 'close'
        ? m.mock_band_close({}, locale)
        : m.mock_band_practice({}, locale)}
  </p>

  <div class="total" role="img" aria-label={percent(result.total)} style:--value={Math.max(0, result.total)}>
    <span class="scale" class:enough={result.total >= MOCK_PASS}><i></i></span>
    <span class="pass" style:--pass={MOCK_PASS}><IconFlag aria-hidden="true" /></span>
    <b>{percent(result.total)}</b>
  </div>

  <ol>
    {#each sections as section, index (section)}
      {@const value = result.sections[section] ?? 0}
      <li
        class:low={value < MOCK_SECTION_MIN}
        class:strong={value >= MOCK_PASS}
        style:--i={index}
        style:--value={value}
        style:--pass={MOCK_SECTION_MIN}
      >
        <SectionIcon {section} />
        <span class="name"
          >{name(section)}{#if usedSeconds[section] !== undefined}<small>{formatClock(usedSeconds[section]!)}</small
            >{/if}</span
        >
        <b>{percent(value)}</b>
        <span class="bar" aria-hidden="true"><i></i></span>
      </li>
    {/each}
  </ol>
</div>

<style>
  .report {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: 0.6rem;
    width: 100%;
  }
  .who {
    width: 6rem;
    height: 7rem;
    transform-origin: 50% 100%;
  }
  .who :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .who.cheer {
    animation: report-hop 0.55s 0.9s ease-in-out 3;
  }
  @keyframes report-hop {
    45% {
      translate: 0 -0.8rem;
      rotate: 3deg;
    }
  }
  .stars {
    display: flex;
    align-items: flex-end;
    gap: 0.35rem;
    margin-block-start: -0.4rem;
  }
  .star :global(svg) {
    display: block;
    width: 2.6rem;
    height: 2.6rem;
    opacity: 0.35;
    filter: grayscale(1);
  }
  .star:nth-child(2) {
    margin-block-end: 0.6rem;
  }
  .star.won {
    animation: star-land 0.5s calc(300ms + var(--at) * 260ms) var(--ease-spring) backwards;
  }
  .star.won :global(svg) {
    opacity: 1;
    filter: none;
  }
  @keyframes star-land {
    from {
      opacity: 0;
      scale: 2.4;
      rotate: -40deg;
    }
  }
  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 7vw, 2.1rem);
    font-weight: 400;
    line-height: 1.1;
  }
  .record {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0;
    padding: 0.25rem 0.8rem;
    border: 2px solid var(--play-line);
    border-radius: 8px 5px 9px 6px;
    background: var(--sun);
    color: #172a45;
    font-weight: 900;
    rotate: -1.5deg;
  }
  .record :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
  }
  .band {
    margin: 0;
    color: var(--text-soft);
    font-weight: 800;
  }

  /* The whole test on one scale; the flag stands where it is passed. */
  .total {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0 0.8rem;
    width: 100%;
    padding-block-start: 1.5rem;
  }
  .total b {
    min-width: 3.4rem;
    font-family: var(--font-display);
    font-size: 1.6rem;
    font-weight: 400;
    line-height: 1;
    text-align: end;
  }
  .scale,
  .bar {
    display: block;
    border-radius: 999px;
    background: color-mix(in srgb, var(--color-base-content) 14%, transparent);
    overflow: hidden;
  }
  .scale {
    grid-area: 1 / 1;
    height: 1.1rem;
    border: 2px solid var(--play-line);
  }
  .scale i,
  .bar i {
    display: block;
    width: calc(var(--value) * 100%);
    height: 100%;
    border-radius: inherit;
    background: var(--sun);
    transform-origin: 0 50%;
    animation: fill-in 0.8s calc(0.2s + var(--i, 0) * 80ms) var(--ease-out) backwards;
  }
  .scale i:dir(rtl),
  .bar i:dir(rtl) {
    transform-origin: 100% 50%;
  }
  .scale.enough i,
  .strong .bar i {
    background: var(--go);
  }
  @keyframes fill-in {
    from {
      scale: 0 1;
    }
  }
  .pass {
    position: relative;
    grid-area: 1 / 1;
    justify-self: start;
    width: calc(var(--pass) * 100%);
    height: 1.1rem;
    border-inline-end: 3px solid var(--color-base-content);
  }
  .pass :global(svg) {
    position: absolute;
    inset-block-end: 100%;
    inset-inline-end: -1.35rem;
    width: 1.5rem;
    height: 1.5rem;
  }

  ol {
    display: grid;
    gap: 0.5rem;
    width: 100%;
    margin: 0.4rem 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    position: relative;
    display: grid;
    grid-template-columns: 1.6rem minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.25rem 0.6rem;
    font-size: 0.95rem;
    font-weight: 900;
    text-align: start;
  }
  li > :global(svg) {
    grid-row: 1 / 3;
    width: 1.6rem;
    height: 1.6rem;
  }
  .name small {
    margin-inline-start: 0.5rem;
    color: var(--text-soft);
    font-size: 0.78rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  li b {
    font-variant-numeric: tabular-nums;
  }
  .bar {
    position: relative;
    grid-column: 2 / 4;
    height: 0.6rem;
  }
  /* No part may stay under this notch. */
  .bar::after {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--pass) * 100%);
    width: 3px;
    background: var(--color-base-content);
  }
  .low .bar i {
    background: var(--clay);
  }
  /* Under the minimum: this part is why the test is not passed, even with a good total. */
  .low b {
    color: color-mix(in srgb, var(--clay) 75%, var(--color-base-content));
  }
  @media (prefers-reduced-motion: reduce) {
    .who.cheer,
    .star.won,
    .scale i,
    .bar i {
      animation: none;
    }
  }
</style>
