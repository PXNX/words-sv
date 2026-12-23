<!-- The level rubric for a written text (levelRubric.ts): four criteria with 0–3 points each and a band. -->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { MAX_POINTS, type RubricCriterion, type RubricScore } from './levelRubric.js';

  let { rubric }: { rubric: RubricScore } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const level = $derived(rubric.level.toUpperCase());
  const band = $derived(
    rubric.band === 'above'
      ? m.rubric_band_above({ level }, locale)
      : rubric.band === 'at'
        ? m.rubric_band_at({ level }, locale)
        : m.rubric_band_below({ level }, locale),
  );

  function label(key: RubricCriterion): string {
    switch (key) {
      case 'task':
        return m.rubric_task({}, locale);
      case 'range':
        return m.rubric_range({}, locale);
      case 'accuracy':
        return m.rubric_accuracy({}, locale);
      case 'coherence':
        return m.rubric_coherence({}, locale);
    }
  }
  function detail(criterion: RubricScore['criteria'][number]): string {
    const params = { value: num(criterion.value), expected: num(criterion.expected) };
    switch (criterion.key) {
      case 'task':
        return m.rubric_task_detail(params, locale);
      case 'range':
        return m.rubric_range_detail(params, locale);
      case 'accuracy':
        return criterion.value ? m.rubric_accuracy_detail(params, locale) : m.rubric_accuracy_clean({}, locale);
      case 'coherence':
        return m.rubric_coherence_detail(params, locale);
    }
  }
</script>

<section class="rubric-card" data-band={rubric.band} aria-label={m.rubric_title({ level }, locale)}>
  <header>
    <span class="rubric-stamp" aria-hidden="true">{level}</span>
    <div class="rubric-head-text">
      <p class="rubric-kicker">{m.rubric_title({ level }, locale)}</p>
      <p class="rubric-band">{band}</p>
    </div>
  </header>
  <ul>
    {#each rubric.criteria as criterion, index (criterion.key)}
      <li style="--i: {index}">
        <span class="rubric-name">{label(criterion.key)}</span>
        <span
          class="rubric-points"
          aria-label={m.rubric_points({ points: num(criterion.points), max: num(MAX_POINTS) }, locale)}
        >
          {#each Array.from({ length: MAX_POINTS }, (_, dot) => dot) as dot (dot)}
            <i class:on={dot < criterion.points} style="--d: {dot}"></i>
          {/each}
        </span>
        <span class="rubric-detail">{detail(criterion)}</span>
      </li>
    {/each}
  </ul>
  {#if rubric.connectorsUsed.length}
    <p class="rubric-connectors">{m.rubric_connectors_used({ words: rubric.connectorsUsed.join(', ') }, locale)}</p>
  {/if}
</section>

<style>
  .rubric-card {
    position: relative;
    display: grid;
    gap: 0.6rem;
    padding: 0.9rem 1rem;
    border: 2px solid rgba(23, 42, 69, 0.55);
    border-radius: 5px 14px 7px 12px / 12px 6px 14px 7px;
    background: linear-gradient(180deg, #fffdf7, #fbf4e6);
    box-shadow: 4px 4px 0 rgba(23, 42, 69, 0.12);
    animation: rubric-in 0.45s var(--ease-spring) both;
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.7rem;
  }

  /* The level as a round ink stamp, matching the grade card above it. */
  .rubric-stamp {
    display: grid;
    place-items: center;
    flex: none;
    width: 2.8rem;
    height: 2.8rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    rotate: -8deg;
    color: var(--skill-write);
    font-family: 'DM Serif Display', serif;
    font-size: 1rem;
    box-shadow:
      inset 0 0 0 3px rgba(255, 253, 247, 0.7),
      inset 0 0 0 5px currentColor;
  }
  .rubric-head-text {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
  }
  .rubric-kicker {
    margin: 0;
    color: var(--clay-text);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .rubric-band {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: 1.25rem;
    line-height: 1.15;
  }
  .rubric-card[data-band='above'] .rubric-band {
    color: #34824d;
  }
  .rubric-card[data-band='below'] .rubric-band {
    color: #c9604e;
  }
  .rubric-card[data-band='above'] .rubric-stamp {
    color: #34824d;
  }
  .rubric-card[data-band='below'] .rubric-stamp {
    color: #c9604e;
  }

  ul {
    display: grid;
    gap: 0.45rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.1rem 0.6rem;
    align-items: center;
    padding: 0.4rem 0.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.18);
    border-radius: 6px 4px 7px 5px;
    background: rgba(255, 253, 247, 0.6);
    animation: rubric-row 0.4s var(--ease-spring) both;
    animation-delay: calc(var(--i, 0) * 55ms + 80ms);
  }
  .rubric-name {
    color: #243449;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 800;
  }
  .rubric-points {
    display: inline-flex;
    gap: 0.22rem;
  }
  .rubric-points i {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: rgba(23, 42, 69, 0.14);
    transition:
      background-color var(--dur-move, 240ms) ease,
      scale var(--dur-move, 240ms) var(--ease-spring);
  }
  .rubric-points i.on {
    background: #e6a527;
    scale: 1.12;
    animation: rubric-dot 0.35s var(--ease-spring) both;
    animation-delay: calc(var(--d, 0) * 70ms + 180ms);
  }
  .rubric-card[data-band='above'] .rubric-points i.on {
    background: #34824d;
  }
  .rubric-detail {
    grid-column: 1 / -1;
    color: #5d6878;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 700;
    line-height: 1.35;
  }
  .rubric-connectors {
    margin: 0;
    padding: 0.18rem 0.5rem;
    justify-self: start;
    border: 1.5px dashed rgba(164, 94, 56, 0.35);
    border-radius: 999px;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 700;
  }

  :global(html.dark) .rubric-card {
    border-color: rgba(255, 253, 247, 0.28);
    background: linear-gradient(180deg, #213a5d, #1b3354);
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.28);
  }
  :global(html.dark) .rubric-stamp {
    box-shadow:
      inset 0 0 0 3px rgba(23, 42, 69, 0.4),
      inset 0 0 0 5px currentColor;
  }
  :global(html.dark) .rubric-band,
  :global(html.dark) .rubric-name {
    color: #fffdf7;
  }
  :global(html.dark) li {
    border-color: rgba(255, 253, 247, 0.2);
    background: rgba(255, 253, 247, 0.05);
  }
  :global(html.dark) .rubric-points i {
    background: rgba(255, 253, 247, 0.18);
  }
  :global(html.dark) .rubric-detail,
  :global(html.dark) .rubric-connectors {
    color: rgba(255, 253, 247, 0.65);
  }

  @keyframes rubric-in {
    from {
      opacity: 0;
      translate: 0 0.6rem;
      scale: 0.98;
    }
  }
  @keyframes rubric-row {
    from {
      opacity: 0;
      translate: 0 0.3rem;
    }
  }
  @keyframes rubric-dot {
    from {
      scale: 0;
    }
    70% {
      scale: 1.3;
    }
    to {
      scale: 1.12;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rubric-card,
    li,
    .rubric-points i.on {
      animation: none;
    }
  }
</style>
