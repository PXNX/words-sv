<!--
  The coming week in small stacks: how many words return on which day, so finishing today visibly
  empties the first one.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { formatWeekday } from '#lib/format/format.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import type { ForecastDay } from './forecast.js';

  let { days }: { days: ForecastDay[] } = $props();

  const most = $derived(Math.max(1, ...days.map(({ count }) => count)));
</script>

<section class="week panel-play" aria-labelledby="repeat-week-title">
  <h2 id="repeat-week-title">{m.repeat_week({}, { locale: settings.interfaceLocale })}</h2>
  <ol>
    {#each days as { date, count }, at (date.getTime())}
      <li class:today={at === 0} class:none={count === 0} style:--at={at} style:--share={count / most}>
        <b>{count ? num(count) : ''}</b>
        <span class="stack" aria-hidden="true"></span>
        <small
          ><span class="sr-only">{formatWeekday(settings.formatContext, date, 'long')}</span><span aria-hidden="true"
            >{formatWeekday(settings.formatContext, date, 'short')}</span
          ></small
        >
      </li>
    {/each}
  </ol>
</section>

<style>
  .week {
    padding: 0.8rem 0.9rem 0.7rem;
  }
  h2 {
    margin: 0 0 0.4rem;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  ol {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-rows: 1.2rem 4rem auto;
    justify-items: center;
    align-items: end;
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  b {
    font-weight: 900;
  }
  .stack {
    width: 100%;
    max-width: 2.6rem;
    height: calc(0.5rem + var(--share) * 3.4rem);
    border: 2px solid var(--play-line);
    border-radius: 6px 5px 3px 3px;
    background: color-mix(in srgb, var(--sun) 45%, var(--surface));
    transform-origin: 50% 100%;
    animation: stack-grow 0.5s calc(var(--at) * 60ms) var(--ease-spring) backwards;
  }
  .none .stack {
    border-color: var(--line-soft);
    background: transparent;
  }
  .today:not(.none) .stack {
    background: var(--sun);
  }
  small {
    margin-block-start: 0.25rem;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
  }
  .today small {
    color: var(--text);
  }
  @keyframes stack-grow {
    from {
      scale: 1 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .stack {
      animation: none;
    }
  }
</style>
