<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import {
    dueReviewEntries,
    groupReviewEntries,
    ledgerEntriesFor,
    readReviewLedger,
    type ReviewSource,
  } from '#lib/review/ledger.js';
  import { reviewForecast, type ForecastDay } from '#lib/review/forecast.js';
  import RepeatDeck from '#lib/review/RepeatDeck.svelte';
  import RepeatWeek from '#lib/review/RepeatWeek.svelte';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { DUE_SESSION_SIZE, dueLevelWords } from '#lib/review/dueWords.js';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';
  import IconReplay from '~icons/material-symbols/replay-rounded';
  import IconVocab from '~icons/fluent-emoji-flat/card-index-dividers';
  import IconReading from '~icons/fluent-emoji-flat/open-book';
  import IconGrammar from '~icons/fluent-emoji-flat/memo';
  import IconPronunciation from '~icons/fluent-emoji-flat/studio-microphone';
  import IconStory from '~icons/fluent-emoji-flat/speech-balloon';
  import IconListening from '~icons/fluent-emoji-flat/headphone';
  import IconDone from '~icons/fluent-emoji-flat/check-mark-button';
  import GenderedWord from '#lib/learn/GenderedWord.svelte';

  type DueEntry = ReturnType<typeof dueReviewEntries>[number];

  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const labels = $derived({
    title: m.repeat_title({}, { locale: settings.interfaceLocale }),
    done: m.today_done({}, { locale: settings.interfaceLocale }),
    fresh: m.vocab_recap_new({}, { locale: settings.interfaceLocale }),
    due: (count: number) => m.repeat_due({ count }, { locale: settings.interfaceLocale }),
    mixed: (count: number) =>
      count === 1
        ? m.repeat_mixed_one({}, { locale: settings.interfaceLocale })
        : m.repeat_mixed({ count }, { locale: settings.interfaceLocale }),
    empty: m.repeat_empty({}, { locale: settings.interfaceLocale }),
    groupCount: (count: number) => m.repeat_group_count({ count }, { locale: settings.interfaceLocale }),
    vocab: m.repeat_group_vocab({}, { locale: settings.interfaceLocale }),
    reading: m.repeat_group_reading({}, { locale: settings.interfaceLocale }),
    grammar: m.repeat_group_grammar({}, { locale: settings.interfaceLocale }),
    pronunciation: m.repeat_group_pronunciation({}, { locale: settings.interfaceLocale }),
    story: m.repeat_group_story({}, { locale: settings.interfaceLocale }),
    listening: m.repeat_group_listening({}, { locale: settings.interfaceLocale }),
  });

  let entries = $state<DueEntry[]>([]);
  let ready = $state(false);

  // The mixed session asks up to DUE_SESSION_SIZE of the level's due words at a time.
  let sessionWords = $state(0);
  const groups = $derived(groupReviewEntries(entries));
  // The word quiz only asks the current level; without such a word another mode has the next step.
  const elsewhere = $derived(groups.find(({ source }) => source !== 'vocab' && source !== 'reading')?.source);
  // The pile shows what the big button opens: the due words, or the items of the other mode.
  const deck = $derived.by(() => {
    const isWord = ({ entry }: DueEntry) => entry.source === 'vocab' || entry.source === 'reading';
    const words = entries.filter(isWord);
    const others = entries.filter(({ entry }) => entry.source === elsewhere);
    const shown = sessionWords > 0 || !others.length ? words : others;
    return (shown.length ? shown : entries).map(({ item }) => itemLabel(item));
  });
  let week = $state.raw<ForecastDay[]>([]);
  const upcoming = $derived(week.some(({ count }) => count > 0));
  /** Something was answered today and nothing is left: that is worth a cheer. */
  let earned = $state(false);

  const ICONS = {
    vocab: IconVocab,
    reading: IconReading,
    grammar: IconGrammar,
    pronunciation: IconPronunciation,
    story: IconStory,
    listening: IconListening,
  } satisfies Record<ReviewSource, unknown>;

  function sourceLabel(source: ReviewSource): string {
    if (source === 'reading') return labels.reading;
    if (source === 'grammar') return labels.grammar;
    if (source === 'pronunciation') return labels.pronunciation;
    if (source === 'story') return labels.story;
    if (source === 'listening') return labels.listening;
    return labels.vocab;
  }
  // Every group opens the mode that owns those items; vocabulary and reading both continue in the
  // word quiz, which is the one session that can show a definition for every word.
  function sourceHref(source: ReviewSource): string {
    if (source === 'grammar') return '/grammar';
    if (source === 'pronunciation') return '/pronunciation';
    if (source === 'story') return '/stories';
    if (source === 'listening') return '/listen';
    return '/vocab?due=1';
  }
  function itemLabel(item: string): string {
    const separator = item.indexOf(':');
    return separator >= 0 ? item.slice(separator + 1) : item;
  }
  function refresh() {
    const now = Date.now();
    const all = ledgerEntriesFor(readReviewLedger(), settings.lang).map(({ entry }) => entry);
    entries = dueReviewEntries(settings.lang, now);
    week = reviewForecast(all, now);
    earned = !entries.length && all.some(({ updatedAt }) => updatedAt >= week[0]!.date.getTime());
    sessionWords = Math.min(DUE_SESSION_SIZE, dueLevelWords(settings.lang, settings.vocabularyLevel).length);
    ready = true;
  }

  onMount(refresh);
  $effect(() => {
    settings.lang;
    settings.vocabularyLevel;
    untrack(refresh);
  });
</script>

<svelte:head>
  <title>{labels.title} · WordCircle</title>
</svelte:head>

<section
  class="repeat"
  class:done={ready && !entries.length}
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
  aria-label={labels.title}
>
  <h1>{labels.title}</h1>

  {#if ready && entries.length === 0}
    <div class="clear">
      <ConfettiBurst active={earned} />
      <span class="who" aria-hidden="true"
        ><StoryCharacter id="tom" mood="happy" />{#if upcoming}<IconDone />{/if}</span
      >
      {#if upcoming}
        <p class="headline">{labels.done}</p>
      {:else}
        <p class="hint">{labels.empty}</p>
      {/if}
      <a class="btn-play btn-play-go go" href="/vocab">{labels.fresh}</a>
    </div>
  {:else if ready}
    <RepeatDeck words={deck} due={entries.length} />
    <p class="headline">{labels.due(entries.length)}</p>
    {#if sessionWords > 0}
      <a class="btn-play btn-play-go go" href="/vocab?due=1"
        ><IconReplay aria-hidden="true" />{labels.mixed(sessionWords)}</a
      >
    {:else if elsewhere}
      <a class="btn-play btn-play-go go" href={sourceHref(elsewhere)}>{sourceLabel(elsewhere)}</a>
    {:else}
      <a class="btn-play btn-play-go go" href="/vocab">{labels.fresh}</a>
    {/if}

    <ul class="groups stagger-in">
      {#each groups as group (group.source)}
        {@const groupEntries = entries.filter(({ entry }) => entry.source === group.source)}
        {@const Icon = ICONS[group.source]}
        <li>
          <a class="card-play group" href={sourceHref(group.source)}>
            <Icon class="group-icon" aria-hidden="true" />
            <span class="group-name">
              <strong>{sourceLabel(group.source)}</strong>
              <small>{labels.groupCount(group.count)}</small>
            </span>
            <IconChevronRight class="group-go rtl:rotate-180" aria-hidden="true" />
          </a>
          <ul class="words">
            {#each groupEntries.slice(0, 8) as { item } (item)}
              <li>
                {#if group.source === 'vocab' || group.source === 'reading'}
                  <a class="repeat-word" href={`/dictionary?word=${encodeURIComponent(itemLabel(item))}`}
                    ><GenderedWord word={itemLabel(item)} language={settings.lang} /></a
                  >
                {:else}
                  <span class="repeat-word" lang={settings.lang} dir={scriptDirection(settings.lang)}
                    >{spokenWord(settings.lang, itemLabel(item))}</span
                  >
                {/if}
              </li>
            {/each}
            {#if groupEntries.length > 8}<li class="more">+{groupEntries.length - 8}</li>{/if}
          </ul>
        </li>
      {/each}
    </ul>
  {/if}
  {#if ready && upcoming}<RepeatWeek days={week} />{/if}
</section>

<style>
  .repeat {
    --hub-max: 44rem;
    display: grid;
    flex: 1;
    align-content: start;
    justify-items: center;
    gap: var(--layout-gap);
    min-height: 0;
    padding: var(--layout-top) max(var(--layout-gutter), calc((100% - var(--hub-max)) / 2)) var(--layout-bottom);
    overflow: hidden auto;
  }
  .repeat > h1,
  .repeat > .headline,
  .repeat > .groups,
  .repeat > .clear,
  .repeat > :global(.week) {
    width: 100%;
  }
  .repeat.done {
    grid-template-rows: auto minmax(max-content, 1fr);
  }
  h1,
  .headline {
    margin: 0;
    font-family: var(--font-display);
    font-weight: 400;
    line-height: 1.05;
    text-align: center;
  }
  h1 {
    color: var(--text);
    font-size: var(--layout-title);
    letter-spacing: -0.03em;
    text-align: start;
  }
  .headline {
    font-size: clamp(1.5rem, 5.5vw, 1.9rem);
    text-wrap: balance;
  }
  .hint {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.45;
    text-align: center;
  }
  .go {
    justify-self: center;
    width: min(100%, 24rem);
    min-height: 3.3rem;
    font-size: 1rem;
  }

  /* Nothing is due: Tom celebrates. */
  .clear {
    position: relative;
    display: grid;
    align-self: center;
    justify-items: center;
    gap: 0.9rem;
    padding-block: 1rem;
  }
  .clear .go {
    width: min(100%, 20rem);
  }
  .who {
    position: relative;
    display: block;
    width: 8.5rem;
    height: 10.5rem;
    transform-origin: 50% 100%;
    animation: tom-jump 0.6s 0.3s ease-in-out 3;
  }
  .who :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  /* The check mark beside him, which is not always there. */
  .who > :global(.story-character + svg) {
    position: absolute;
    inset-block-end: 0.2rem;
    inset-inline-end: -1.2rem;
    width: 3.2rem;
    height: 3.2rem;
    rotate: 8deg;
    animation: play-pop 0.5s 0.6s var(--ease-spring) backwards;
  }
  @keyframes tom-jump {
    50% {
      translate: 0 -0.8rem;
      scale: 0.97 1.04;
    }
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .groups {
    display: grid;
    gap: 0.8rem;
  }
  .group {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.6rem 0.8rem;
  }
  .group :global(.group-icon) {
    flex: none;
    width: 2.1rem;
    height: 2.1rem;
  }
  .group :global(.group-go) {
    flex: none;
    width: 1.3rem;
    height: 1.3rem;
  }
  .group-name {
    flex: 1;
    min-width: 0;
  }
  .group strong,
  .group small {
    display: block;
  }
  .group strong {
    font-weight: 900;
  }
  .group small {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin-block-start: 0.4rem;
    padding-inline: 0.2rem;
  }
  .more {
    padding: 0.25rem 0.4rem;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 800;
  }
  /* Tablets and desktops put the groups side by side; phones keep one card per row. */
  @media (min-width: 700px) {
    .repeat > .groups {
      grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
      align-items: start;
      width: 100%;
    }
  }
  /* At least 24px tall, so a chip is a comfortable target on a phone. */
  .repeat-word {
    display: inline-block;
    padding: 0.25rem 0.45rem;
    border: 1px solid color-mix(in srgb, currentColor 15%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, currentColor 6%, transparent);
    color: color-mix(in srgb, currentColor 70%, transparent);
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.2;
    text-decoration: none;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }
  a.repeat-word:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
    color: inherit;
  }
  /* Only the linked chips open the dictionary; a plain word drops the button look. */
  span.repeat-word {
    border-color: transparent;
    background: none;
    padding-inline: 0.2rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .who,
    .who > :global(.story-character + svg) {
      animation: none;
    }
  }
</style>
