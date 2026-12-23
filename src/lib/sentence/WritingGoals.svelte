<!--
  The goals of a text (goals.ts) as a row of stamps: each fills up while the learner types and turns
  green the moment it is reached. The words have their own ruler (WordRuler), unless `all` is set.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import type { WritingGoal, WritingGoalKey } from './goals.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconWords from '~icons/fluent-emoji-flat/fountain-pen';
  import IconSentences from '~icons/fluent-emoji-flat/speech-balloon';
  import IconParagraphs from '~icons/fluent-emoji-flat/page-facing-up';
  import IconLinks from '~icons/fluent-emoji-flat/link';
  import IconClean from '~icons/fluent-emoji-flat/sparkles';

  let { goals, all = false }: { goals: readonly WritingGoal[]; all?: boolean } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const shown = $derived(all ? goals : goals.filter((goal) => goal.key !== 'words'));
  const icons = {
    words: IconWords,
    sentences: IconSentences,
    paragraphs: IconParagraphs,
    links: IconLinks,
    clean: IconClean,
  };

  function label(key: WritingGoalKey): string {
    switch (key) {
      case 'words':
        return m.channel_words({}, locale);
      case 'sentences':
        return m.writing_goal_sentences({}, locale);
      case 'paragraphs':
        return m.writing_goal_paragraphs({}, locale);
      case 'links':
        return m.writing_goal_links({}, locale);
      case 'clean':
        return m.rubric_accuracy({}, locale);
    }
  }
</script>

<ul class="goals" class:all>
  {#each shown as goal (goal.key)}
    {@const Icon = icons[goal.key]}
    <li class:done={goal.done} style:--fill={Math.min(1, goal.value / goal.target)}>
      <span class="stamp" aria-hidden="true"
        ><Icon />{#if goal.done}<span class="tick"><IconCheck /></span>{/if}</span
      >
      <span class="name">{label(goal.key)}</span>
      {#if goal.key === 'clean'}<span class="sr-only">{num(goal.value)}/{num(goal.target)}</span>{:else}<span
          class="count">{num(goal.value)}<small>/{num(goal.target)}</small></span
        >{/if}
    </li>
  {/each}
</ul>

<style>
  .goals {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    position: relative;
    isolation: isolate;
    flex: 1 0 4.4rem;
    max-width: 9rem;
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.1rem;
    padding: 0.4rem 0.05rem 0.35rem;
    overflow: hidden;
    border: 2px solid color-mix(in srgb, var(--play-line) 30%, transparent);
    border-radius: 9px 6px 10px 7px / 7px 10px 6px 9px;
    background: var(--surface);
    color: var(--color-base-content);
    text-align: center;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }
  /* All five in the round's summary: three and two, with room for the longest name. */
  .all li {
    flex-basis: 5.6rem;
    max-width: 7rem;
  }
  :global(html.dark) li {
    border-color: rgba(255, 253, 247, 0.24);
  }
  /* The stamp's own ink level: it rises with every sentence or linking word. */
  li::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: color-mix(in srgb, var(--sun) 38%, transparent);
    transform-origin: 50% 100%;
    scale: 1 var(--fill);
    transition:
      scale 0.35s var(--ease-out),
      background-color 0.2s ease;
  }
  li.done {
    border-color: var(--go);
    box-shadow: 0 2px 0 var(--go);
    animation: goal-pop 0.45s var(--ease-spring);
  }
  li.done::before {
    background: color-mix(in srgb, var(--go) 24%, transparent);
  }
  .stamp {
    position: relative;
    display: grid;
  }
  .stamp > :global(svg) {
    width: 1.6rem;
    height: 1.6rem;
  }
  .tick {
    position: absolute;
    inset-block-end: -0.2rem;
    inset-inline-end: -0.55rem;
    display: grid;
    padding: 0.08rem;
    border-radius: 50%;
    background: var(--go);
    color: #fffdf7;
    animation: goal-tick 0.4s 0.1s var(--ease-spring) backwards;
  }
  .tick :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .name {
    max-width: 100%;
    font-size: 0.7rem;
    font-weight: 800;
    line-height: 1.15;
    hyphens: auto;
    overflow-wrap: anywhere;
  }
  .count {
    font-size: 0.82rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
  }
  .count small {
    color: var(--text-soft);
    font-size: 0.7rem;
  }
  @keyframes goal-pop {
    35% {
      scale: 1.12;
      rotate: -2deg;
    }
  }
  @keyframes goal-tick {
    from {
      opacity: 0;
      scale: 2.2;
    }
  }
  /* A short phone: the mark and its count on one line, so the page keeps its room. */
  @media (max-height: 700px) {
    li {
      grid-template-columns: auto auto;
      justify-content: center;
      align-items: center;
      column-gap: 0.5rem;
      padding-block: 0.25rem;
    }
    .stamp > :global(svg) {
      width: 1.2rem;
      height: 1.2rem;
    }
    /* The count stands right after the mark here, so the tick goes to its other side. */
    .tick {
      inset-inline: -0.5rem auto;
    }
    .name {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    li.done,
    .tick {
      animation: none;
    }
    li::before {
      transition: none;
    }
  }
</style>
