<!--
  The due words as a stack of cards: a tap slides the top one under the pile, so a learner can leaf
  through what is waiting before the round.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import GenderedWord from '#lib/learn/GenderedWord.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';

  let { words, due }: { words: string[]; due: number } = $props();

  const SHOWN = 4;
  let top = $state(0);
  // `at` is the place in the pile, 0 on top. The cards stay in one order in the page and only change
  // places by their styles: moving their elements would restart the entry animation.
  const pile = $derived(
    Array.from({ length: Math.min(SHOWN, words.length) }, (_, at) => {
      const index = (top + at) % words.length;
      return { index, word: words[index]!, at };
    }).toSorted((left, right) => left.index - right.index),
  );
  function leaf() {
    haptic('tap');
    top = (top + 1) % words.length;
  }
</script>

<div class="deck">
  <span class="who" aria-hidden="true"><StoryCharacter id="tom" mood="curious" /></span>
  <button
    type="button"
    class="pile"
    disabled={words.length < 2}
    aria-label={m.repeat_due({ count: num(due) }, { locale: settings.interfaceLocale })}
    onclick={leaf}
  >
    {#each pile as { index, word, at } (index)}
      <span class="slip" class:top={at === 0} style:--at={at} aria-hidden={at > 0}
        ><GenderedWord {word} language={settings.lang} /></span
      >
    {/each}
    <strong class="count" aria-hidden="true">{num(due)}</strong>
  </button>
</div>

<style>
  .deck {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 0.4rem;
    width: min(100%, 26rem);
    margin-inline: auto;
    padding-block-start: 1.6rem;
  }
  .who {
    flex: none;
    width: clamp(5rem, 24vw, 6.5rem);
    height: clamp(6.2rem, 29vw, 8rem);
  }
  .who :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .pile {
    position: relative;
    flex: 1;
    max-width: 15rem;
    height: 8.6rem;
    margin-inline-end: 1.4rem;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .pile:disabled {
    cursor: default;
  }
  .pile:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 8px;
    border-radius: 1rem;
  }
  .slip {
    position: absolute;
    inset: 0;
    z-index: calc(10 - var(--at));
    display: grid;
    place-items: center;
    padding: 0.6rem;
    border: 2px solid var(--play-line);
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background: var(--surface);
    box-shadow: 3px 3px 0 var(--play-line);
    font-family: var(--font-display);
    font-size: clamp(1.25rem, 6vw, 1.7rem);
    line-height: 1.15;
    overflow-wrap: anywhere;
    translate: calc(var(--at) * 0.42rem) calc(var(--at) * -0.5rem);
    rotate: calc(var(--at) * 2.2deg - 1.5deg);
    transition:
      translate 0.4s var(--ease-spring),
      rotate 0.4s var(--ease-spring);
    animation: slip-in 0.5s calc((3 - var(--at)) * 80ms) var(--ease-spring) backwards;
  }
  .pile:not(:disabled):active .top {
    translate: -1.2rem 0.4rem;
    rotate: -7deg;
  }
  /* The number sits on the pile like a sticker. */
  .count {
    position: absolute;
    inset-block-start: -2.4rem;
    inset-inline-end: -1.6rem;
    z-index: 11;
    display: grid;
    place-items: center;
    min-width: 3rem;
    height: 3rem;
    padding-inline: 0.5rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--sun);
    box-shadow: 2px 3px 0 var(--play-line);
    color: #172a45;
    font-size: 1.35rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    rotate: 6deg;
    animation: play-pop 0.5s 0.35s var(--ease-spring) backwards;
  }
  @keyframes slip-in {
    from {
      opacity: 0;
      translate: 4rem -3rem;
      rotate: 18deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .slip,
    .count {
      animation: none;
      transition: none;
    }
  }
</style>
