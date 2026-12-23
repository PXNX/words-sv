<!--
  Personal bests: the highest round of each exercise as a tile on a shelf, the top three with a medal.
  A tile opens its exercise, because a record is there to be beaten. Hidden until there is one.
-->
<script lang="ts">
  import { onMount, type Component } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { BEST_RUNS_KEY, readBestRuns } from '#lib/play/run.js';
  import { RECORD_PAGES, recordsFor, type RecordMode } from '#lib/progress/records.js';
  import IconGold from '~icons/fluent-emoji-flat/1st-place-medal';
  import IconSilver from '~icons/fluent-emoji-flat/2nd-place-medal';
  import IconBronze from '~icons/fluent-emoji-flat/3rd-place-medal';
  import IconVocab from '~icons/fluent-emoji-flat/card-index-dividers';
  import IconAlltag from '~icons/fluent-emoji-flat/mantelpiece-clock';
  import IconGrammar from '~icons/fluent-emoji-flat/memo';
  import IconScript from '~icons/fluent-emoji-flat/fountain-pen';
  import IconHangman from '~icons/fluent-emoji-flat/balloon';
  import IconAnagram from '~icons/fluent-emoji-flat/input-latin-letters';
  import IconPairs from '~icons/fluent-emoji-flat/puzzle-piece';
  import IconPronunciation from '~icons/fluent-emoji-flat/studio-microphone';
  import IconShadowing from '~icons/fluent-emoji-flat/parrot';
  import IconSpeaking from '~icons/fluent-emoji-flat/speech-balloon';

  const locale = $derived({ locale: settings.interfaceLocale });
  const MEDALS = [IconGold, IconSilver, IconBronze];
  const ICONS: Record<RecordMode, Component> = {
    vocab: IconVocab,
    alltag: IconAlltag,
    grammar: IconGrammar,
    script: IconScript,
    hangman: IconHangman,
    anagram: IconAnagram,
    pairs: IconPairs,
    pronunciation: IconPronunciation,
    shadowing: IconShadowing,
    speaking: IconSpeaking,
  };
  const names = $derived<Record<RecordMode, string>>({
    vocab: m.stats_vocab({}, locale),
    alltag: m.mode_alltag({}, locale),
    grammar: m.mode_grammar({}, locale),
    script: m.mode_script({}, locale),
    hangman: m.mode_hangman({}, locale),
    anagram: m.mode_anagram({}, locale),
    pairs: m.mode_pairs({}, locale),
    pronunciation: m.mode_pronunciation({}, locale),
    shadowing: m.mode_shadowing({}, locale),
    speaking: m.mode_speaking_prompts({}, locale),
  });

  let bests = $state.raw<Record<string, number>>({});
  const records = $derived(recordsFor(bests, settings.lang));

  onMount(() => {
    bests = readBestRuns(localStorage.getItem(BEST_RUNS_KEY));
  });
</script>

{#if records.length}
  <section class="records panel-play" aria-labelledby="progress-records-heading">
    <h2 id="progress-records-heading">{m.stats_records({}, locale)}</h2>
    <ol class="stagger-in">
      {#each records as { mode, points }, place (mode)}
        {@const Icon = ICONS[mode]}
        {@const Medal = MEDALS[place]}
        <li>
          <a href={RECORD_PAGES[mode]}>
            <span class="picture" aria-hidden="true"
              ><Icon />{#if Medal}<i><Medal /></i>{/if}</span
            >
            <strong>{num(points)}<span class="sr-only"> {m.run_points({}, locale)}</span></strong>
            <small>{names[mode]}</small>
          </a>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<style>
  .records {
    margin-top: 1rem;
    padding: 0.9rem 1rem 1rem;
  }
  h2 {
    margin: 0 0 0.7rem;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  ol {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(5.6rem, 1fr));
    gap: 0.6rem 0.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  a {
    display: grid;
    justify-items: center;
    gap: 0.1rem;
    padding: 0.4rem 0;
    border-radius: 0.9rem;
    color: inherit;
    text-align: center;
    text-decoration: none;
    transition: scale 0.18s var(--ease-spring);
  }
  a:active {
    scale: 0.95;
  }
  a:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 1px;
  }
  .picture {
    position: relative;
    display: grid;
    place-items: center;
    width: 3.4rem;
    height: 3.4rem;
    border-radius: 48% 52% 46% 54% / 54% 46% 52% 48%;
    background: color-mix(in srgb, var(--sun) 24%, var(--surface));
    transition: rotate 0.25s var(--ease-spring);
  }
  .picture :global(svg) {
    width: 2.1rem;
    height: 2.1rem;
  }
  .picture i {
    position: absolute;
    inset-block-end: -0.45rem;
    inset-inline-end: -0.5rem;
  }
  .picture i :global(svg) {
    display: block;
    width: 1.7rem;
    height: 1.7rem;
  }
  strong {
    margin-top: 0.25rem;
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 400;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  small {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1.2;
    hyphens: auto;
    overflow-wrap: anywhere;
  }
  @media (hover: hover) {
    a:hover .picture {
      rotate: -8deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    a,
    .picture {
      transition: none;
    }
    a:hover .picture {
      rotate: none;
    }
  }
</style>
