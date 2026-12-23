<!--
  The grammar topics as a path that winds from the first articles to B1: a stone per topic with the
  word it turns on, its best stars underneath, a level sign at each new level, and Tom waiting at the
  next one. Every stone is open - the path suggests an order, it does not lock anything.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { topicSign, type TopicStop } from './round.js';
  import type { GrammarTopic } from './topics.js';
  import IconStar from '~icons/fluent-emoji-flat/star';
  import IconSeedling from '~icons/fluent-emoji-flat/seedling';
  import IconTree from '~icons/fluent-emoji-flat/deciduous-tree';
  import IconMountain from '~icons/fluent-emoji-flat/mountain';

  let {
    stops,
    fresh = null,
    onopen,
  }: {
    stops: readonly TopicStop[];
    /** The topic just played: its stars land again when the path comes back. */
    fresh?: string | null;
    onopen: (topic: GrammarTopic) => void;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const text = (value: { de: string; en: string }) => (settings.interfaceLocale === 'de' ? value.de : value.en);
  const levels = $derived([...new Set(stops.map((stop) => stop.topic.level))]);
  const earned = $derived(stops.reduce((sum, stop) => sum + stop.stars, 0));

  // How far each stone stands from the start edge, in steps: a gentle S that repeats every six.
  const WAY = [0, 1, 2, 2, 1, 0];
  const sway = (index: number) => WAY[index % WAY.length]!;

  // The path opens where the learner goes on, not at the top (the first stones are in view anyway).
  // The stars are read after the first render, so the next stone can also turn up a moment later.
  function startHere(node: HTMLElement, here: boolean) {
    const update = (now: boolean) => {
      if (now) node.scrollIntoView({ block: 'center', behavior: 'instant' });
    };
    update(here);
    return { update };
  }
</script>

<header class="path-head">
  <h1>{m.grammar_topics_title({}, locale)}</h1>
  <span class="path-stars" role="img" aria-label="{num(earned)} / {num(stops.length * 3)}"
    ><IconStar aria-hidden="true" />{num(earned)}<small>/{num(stops.length * 3)}</small></span
  >
</header>

<div class="path">
  {#each levels as level (level)}
    <h2 class="level-sign">
      {#if level === 'A1'}<IconSeedling aria-hidden="true" />{:else if level === 'A2'}<IconTree
          aria-hidden="true"
        />{:else}<IconMountain aria-hidden="true" />{/if}{level}
    </h2>
    <ol>
      {#each stops as stop, index (stop.topic.id)}
        {#if stop.topic.level === level}
          <li
            class="stop"
            class:won={stop.stars > 0}
            class:next={stop.next}
            class:last={index === stops.length - 1}
            style:--sway={sway(index)}
            style:--turn={sway(index + 1) - sway(index)}
            style:--i={index}
            use:startHere={stop.next && index > 3}
          >
            <button type="button" onclick={() => onopen(stop.topic)}>
              <span class="stone">
                <b lang={stop.topic.lang}>{topicSign(stop.topic.id)}</b>
                {#if stop.next}<span class="walker" aria-hidden="true"><StoryCharacter id="tom" mood="happy" /></span
                  >{/if}
              </span>
              <span class="words">
                <span class="title">{text(stop.topic.title)}</span>
                {#if stop.stars > 0}
                  <span
                    class="stars"
                    class:fresh={stop.topic.id === fresh}
                    role="img"
                    aria-label={m.run_stars_label({ count: num(stop.stars) }, locale)}
                  >
                    {#each [0, 1, 2] as at (at)}<span class:on={at < stop.stars} style:--at={at}><IconStar /></span
                      >{/each}
                  </span>
                {:else}
                  <span class="summary">{text(stop.topic.summary)}</span>
                {/if}
                {#if stop.next}<span class="open">{m.grammar_topics_open({}, locale)}</span>{/if}
              </span>
            </button>
          </li>
        {/if}
      {/each}
    </ol>
  {/each}
</div>

<style>
  /* Stays put while the path scrolls under it, so nothing slides beneath the home button. */
  .path-head {
    position: sticky;
    inset-block-start: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.7rem;
    width: 100%;
    min-height: 3.6rem;
    padding: 0.5rem 3.4rem;
  }
  /* The paper's own colour behind the title. It fades in as the path scrolls under it, so the light
     on the paper shows until then; a browser without scroll timelines always has it. */
  .path-head::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(#ede4d5 72%, transparent);
  }
  :global(html.dark) .path-head::before {
    background: linear-gradient(#213a5d 72%, transparent);
  }
  @supports ((animation-timeline: scroll()) and (animation-range: 0% 100%)) {
    .path-head::before {
      animation: path-under auto linear both;
      animation-timeline: scroll();
      animation-range: 0 2rem;
    }
  }
  @keyframes path-under {
    from {
      opacity: 0;
    }
  }
  h1 {
    margin: 0;
    color: var(--color-base-content);
    font-family: var(--font-display);
    font-size: clamp(1.4rem, 5.5vw, 2rem);
    font-weight: 400;
    line-height: 1.05;
  }
  .path-stars {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.14rem 0.6rem 0.14rem 0.4rem;
    border: 2px solid var(--play-line);
    border-radius: 9px 6px 8px 7px;
    background: var(--surface);
    box-shadow: 1.5px 1.5px 0 var(--play-line);
    font-size: 0.92rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .path-stars small {
    color: var(--text-soft);
    font-size: 0.75rem;
  }
  .path-stars :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }

  .path {
    --stone: 4.6rem;
    --step: 1.35rem;
    --row: 7.4rem;
    width: min(100%, 30rem);
    margin-inline: auto;
    padding: 0 1rem 7rem;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* A wooden signpost where a new level begins. */
  .level-sign {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    width: fit-content;
    margin: 0.5rem 0 0.4rem;
    padding: 0.2rem 0.9rem 0.2rem 0.5rem;
    border: 2px solid var(--play-line);
    border-radius: 8px 5px 9px 6px;
    background: color-mix(in srgb, var(--clay) 24%, var(--surface));
    box-shadow: 2px 3px 0 var(--play-line);
    color: var(--color-base-content);
    font-size: 1rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    rotate: -1.5deg;
  }
  .level-sign:not(:first-child) {
    margin-block-start: 1.4rem;
  }
  .level-sign :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }

  .stop {
    position: relative;
    min-height: var(--row);
    padding-block-end: 0.8rem;
    animation: stop-in 0.45s calc(min(var(--i), 8) * 50ms) var(--ease-spring) backwards;
  }
  /* Tom stands on the stone, so he needs the room a level sign would take. */
  .stop.next:first-child {
    margin-block-start: 1.7rem;
  }
  @keyframes stop-in {
    from {
      opacity: 0;
      translate: 0 1rem;
    }
  }
  /* The way to the next stone: dashes that slant as far as the path turns. */
  .stop:not(.last)::before {
    content: '';
    position: absolute;
    inset-block-start: calc(var(--stone) * 0.8);
    inset-inline-start: calc(var(--sway) * var(--step) + var(--stone) / 2 - 3px);
    inset-block-end: calc(var(--stone) * -0.25);
    border-inline-start: 6px dotted color-mix(in srgb, var(--clay) 45%, transparent);
    transform-origin: 50% 0;
    rotate: calc(var(--turn) * -11deg);
  }
  .stop:not(.last):dir(rtl)::before {
    rotate: calc(var(--turn) * 11deg);
  }
  .stop.won:not(.last)::before {
    border-color: color-mix(in srgb, var(--go) 70%, transparent);
  }

  .stop button {
    position: relative;
    display: grid;
    grid-template-columns: var(--stone) minmax(0, 1fr);
    align-items: center;
    gap: calc(1rem + (2 - var(--sway)) * var(--step));
    width: 100%;
    padding: 0;
    padding-inline-start: calc(var(--sway) * var(--step));
    border: 0;
    background: none;
    color: var(--color-base-content);
    text-align: start;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .stop button:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 4px;
    border-radius: 1rem;
  }
  .stone {
    position: relative;
    display: grid;
    place-items: center;
    width: var(--stone);
    height: calc(var(--stone) * 0.9);
    border: 2.5px solid var(--play-line);
    border-radius: 52% 48% 50% 50% / 56% 54% 46% 44%;
    background: var(--surface);
    box-shadow: 0 6px 0 var(--play-line);
    transition:
      translate 0.15s var(--ease-spring),
      box-shadow 0.15s var(--ease-spring);
  }
  .stone b {
    padding-inline: 0.3rem;
    color: color-mix(in srgb, var(--skill-grammar) 70%, var(--color-base-content));
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 400;
    white-space: nowrap;
  }
  .won .stone {
    background: color-mix(in srgb, var(--go) 82%, var(--surface));
  }
  .won .stone b {
    color: #fffdf7;
  }
  .next .stone {
    background: var(--sun);
  }
  .next .stone b {
    color: #172a45;
  }
  .next .stone::after {
    content: '';
    position: absolute;
    inset: -0.55rem;
    border: 3px solid var(--sun);
    border-radius: inherit;
    animation: stone-call 1.8s ease-out infinite;
  }
  @keyframes stone-call {
    from {
      opacity: 0.9;
      scale: 0.88;
    }
    to {
      opacity: 0;
      scale: 1.18;
    }
  }
  .walker {
    position: absolute;
    inset-block-end: 68%;
    inset-inline-start: 58%;
    width: 2.7rem;
    height: 3.3rem;
    animation: walker-hop 2.4s ease-in-out infinite;
  }
  .walker :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  @keyframes walker-hop {
    0%,
    70%,
    100% {
      translate: 0 0;
    }
    80% {
      translate: 0 -0.45rem;
    }
    90% {
      translate: 0 0;
    }
  }
  @media (hover: hover) {
    .stop button:hover .stone {
      translate: 0 -2px;
      box-shadow: 0 8px 0 var(--play-line);
    }
  }
  .stop button:active .stone {
    translate: 0 4px;
    box-shadow: 0 2px 0 var(--play-line);
  }

  .words {
    display: grid;
    justify-items: start;
    gap: 0.2rem;
    min-width: 0;
  }
  .title {
    font-size: 1.02rem;
    font-weight: 900;
    line-height: 1.2;
    text-wrap: balance;
  }
  .summary {
    color: var(--text-soft);
    font-size: 0.84rem;
    font-weight: 600;
    line-height: 1.3;
  }
  .open {
    margin-block-start: 0.2rem;
    padding: 0.32rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--go);
    box-shadow: 0 3px 0 var(--play-line);
    color: #fffdf7;
    font-size: 0.82rem;
    font-weight: 900;
  }
  .stars {
    display: inline-flex;
    gap: 0.1rem;
  }
  .stars :global(svg) {
    display: block;
    width: 1.35rem;
    height: 1.35rem;
    opacity: 0.35;
    filter: grayscale(1);
  }
  .stars .on :global(svg) {
    opacity: 1;
    filter: none;
  }
  .stars.fresh .on {
    animation: star-drop 0.5s calc(350ms + var(--at) * 160ms) var(--ease-spring) backwards;
  }
  @keyframes star-drop {
    from {
      opacity: 0;
      translate: 0 -1.4rem;
      scale: 1.8;
    }
  }

  @media (min-width: 640px) {
    .path {
      --stone: 5.4rem;
      --step: 2.4rem;
      --row: 8.4rem;
      width: min(100%, 36rem);
    }
    .stone b {
      font-size: 1.6rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .stop,
    .next .stone::after,
    .walker,
    .stars.fresh .on {
      animation: none;
    }
    .stone {
      transition: none;
    }
  }
</style>
