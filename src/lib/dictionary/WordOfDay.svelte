<!--
  Word of the day: one word the learner has not learned yet or keeps getting wrong, with its
  article, type and explanation from the dictionary, and its pronunciation. The pick changes at
  midnight and stays the same during the day (dictionary/wordOfDay.ts).
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { loadLevel, wordDefinitions, wordMetadata, wordPools } from '#lib/data/vocabulary.js';
  import { MASTERY_THRESHOLD, readLevelStates } from '#lib/vocab/spacedRepetition.js';
  import { readMissedWords } from '#lib/story/missedWords.js';
  import { markWordForRepeat } from '#lib/vocab/spacedRepetition.js';
  import { ledgerEntriesFor, readReviewLedger } from '#lib/review/ledger.js';
  import { pickWordOfDay, wordOfDayPool, type WordOfDayPick } from './wordOfDay.js';
  import { playWordClip } from '#lib/audio/wordBank.svelte.js';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconBolt from '~icons/material-symbols/bolt-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';
  import IconRepeat from '~icons/material-symbols/repeat-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  // The streak's day key is the learner's local day, so the word turns over at midnight.
  const dateKey = $derived(settings.streak.dateKey || new Date().toISOString().slice(0, 10));

  let pick = $state<WordOfDayPick | null>(null);
  let definition = $state('');
  let level = $state('');
  // The card asks first: the word on the front, its explanation on the back once flipped.
  let flipped = $state(false);
  // Whether the word is already waiting in the review queue; read from the shared ledger so it
  // stays true across reloads and never adds the same word twice.
  let inReview = $state<Set<string>>(new Set());
  const added = $derived(pick ? inReview.has(pick.word.toLocaleUpperCase()) : false);
  function refreshInReview(language: string) {
    inReview = new Set(
      ledgerEntriesFor(readReviewLedger(), language)
        .filter(({ entry }) => entry.lapses > 0 || entry.dueAt > 0)
        .map(({ item }) => item.toLocaleUpperCase()),
    );
  }
  function addToReview() {
    if (!pick || added) return;
    markWordForRepeat(settings.lang, pick.word);
    refreshInReview(settings.lang);
  }

  // Each pick takes a token, so a slow load for an earlier language or level can never replace the
  // card of the current one.
  let pickToken = 0;
  $effect(() => {
    const language = settings.lang;
    const vocabularyLevel = settings.vocabularyLevel;
    const day = dateKey;
    const token = ++pickToken;
    const current = () =>
      token === pickToken && language === settings.lang && vocabularyLevel === settings.vocabularyLevel;
    void loadLevel(language, vocabularyLevel)
      .then(() => {
        if (!current()) return;
        const words = wordPools[language]?.[vocabularyLevel] ?? [];
        if (!words.length) {
          pick = null;
          return;
        }
        const { states } = readLevelStates(language, vocabularyLevel);
        const missed = new Map(readMissedWords(language).map((entry) => [entry.word, entry.count]));
        const pool = wordOfDayPool(words, states, missed, MASTERY_THRESHOLD);
        const next = pickWordOfDay(pool, day, language);
        pick = next;
        definition = next ? (wordDefinitions[language]?.[next.word] ?? '') : '';
        level = vocabularyLevel;
        flipped = false;
        refreshInReview(language);
      })
      .catch(() => {
        // Without the level's words there is nothing to pick: the card stays hidden.
        if (current()) pick = null;
      });
  });

  const meta = $derived(pick ? wordMetadata[settings.lang]?.[pick.word.toLocaleUpperCase()] : undefined);
  const article = $derived(meta?.article ?? '');
  const type = $derived(meta?.type ?? '');

  async function listen() {
    if (!pick) return;
    const clip = await playWordClip(settings.lang, pick.word.toLocaleUpperCase()).catch(() => null);
    if (clip || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(pick.word);
    utterance.lang = settings.lang;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }
</script>

{#if pick}
  <section class="home-word panel-play" aria-labelledby="home-word-title">
    <header>
      <h2 id="home-word-title">{m.word_of_day_title({}, locale)}</h2>
      {#if pick.missed}<span class="home-word-flag"
          ><IconBolt aria-hidden="true" />{m.word_of_day_missed({}, locale)}</span
        >{:else if pick.due}<span class="home-word-flag due">{m.word_of_day_due({}, locale)}</span>{:else}<span
          class="home-word-level">{level.toUpperCase()}</span
        >{/if}
    </header>
    <button
      type="button"
      class="home-word-flip"
      class:flipped
      aria-pressed={flipped}
      onclick={() => (flipped = !flipped)}
    >
      <span class="home-word-face home-word-front">
        <span class="home-word-word" lang={settings.lang} dir="auto"
          >{#if article}<span class="home-word-article">{article}</span>
          {/if}{meta?.spelling ?? pick.word}</span
        >
        {#if type}<span class="home-word-type">{type}</span>{/if}
        <span class="home-word-flip-hint">{m.word_of_day_flip({}, locale)}</span>
      </span>
      <span class="home-word-face home-word-back" aria-hidden={!flipped}>
        <span class="home-word-definition" lang={settings.lang} dir="auto"
          >{definition || m.word_of_day_no_explanation({}, locale)}</span
        >
      </span>
    </button>
    <div class="home-word-actions">
      <button
        type="button"
        class="home-word-listen"
        onclick={() => void listen()}
        aria-label={m.dictionary_listen({}, locale)}><IconVolume aria-hidden="true" /></button
      >
      <button
        type="button"
        class="home-word-repeat"
        class:added
        onclick={addToReview}
        disabled={added}
        aria-label={added ? m.dictionary_reviewing({}, locale) : m.dictionary_review({}, locale)}
        title={added ? m.dictionary_reviewing({}, locale) : m.dictionary_review({}, locale)}
        ><IconRepeat aria-hidden="true" /></button
      >
      <a class="home-word-link" href={`/dictionary?word=${encodeURIComponent(pick.word)}`}
        >{m.word_of_day_look_up({}, locale)}<IconChevronRight class="rtl:rotate-180" aria-hidden="true" /></a
      >
    </div>
  </section>
{/if}

<style>
  .home-word {
    display: grid;
    gap: 0.35rem;
    padding: 0.8rem 0.9rem 0.75rem;
    position: relative;
  }
  .home-word header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .home-word h2 {
    margin: 0;
    color: var(--color-accent);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .home-word-level {
    padding: 0.02rem 0.4rem;
    border-radius: 999px;
    background: color-mix(in oklch, var(--ink) 85%, transparent);
    color: var(--paper);
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.06em;
  }
  .home-word-flag {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    padding: 0.02rem 0.45rem;
    border-radius: 999px;
    background: color-mix(in oklch, var(--sun) 45%, transparent);
    color: #7a4b00;
    font-size: 0.6875rem;
    font-weight: 900;
  }
  .home-word-flag :global(svg) {
    width: 0.8rem;
    height: 0.8rem;
  }
  .home-word-flag.due {
    background: color-mix(in oklch, var(--go) 25%, transparent);
    color: #1f5c3a;
  }
  .home-word-word {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.4rem, 5vw, 1.8rem);
    font-weight: 400;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  .home-word-article {
    color: var(--clay-text);
  }
  .home-word-type {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .home-word-definition {
    color: var(--text);
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.45;
  }
  /* A real 3D flip: the card turns over on its Y axis, the faces hide their backs. */
  .home-word-flip {
    position: relative;
    display: grid;
    min-height: 5.2rem;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
    perspective: 60rem;
  }
  .home-word-face {
    grid-area: 1 / 1;
    display: grid;
    align-content: start;
    gap: 0.15rem;
    backface-visibility: hidden;
    transition: transform 0.5s var(--ease-spring);
    transform-style: preserve-3d;
  }
  .home-word-front {
    transform: rotateY(0deg);
  }
  .home-word-back {
    align-content: center;
    transform: rotateY(180deg);
  }
  .home-word-flip.flipped .home-word-front {
    transform: rotateY(-180deg);
  }
  .home-word-flip.flipped .home-word-back {
    transform: rotateY(0deg);
  }
  .home-word-flip-hint {
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
  }
  .home-word-flip:focus-visible {
    outline: 2px dashed var(--sun);
    outline-offset: 3px;
    border-radius: 0.5rem;
  }
  .home-word-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.1rem;
  }
  .home-word-repeat {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
    transition:
      transform 0.2s var(--ease-spring),
      background-color 0.2s ease,
      color 0.2s ease;
  }
  .home-word-repeat:hover:not(:disabled) {
    transform: rotate(-12deg) scale(1.06);
  }
  .home-word-repeat:active:not(:disabled) {
    transform: scale(0.94);
  }
  .home-word-repeat.added {
    background: var(--go);
    border-color: var(--go);
    color: var(--paper);
    animation: home-word-added 0.4s var(--ease-spring);
  }
  .home-word-repeat :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .home-word-link {
    margin-inline-start: auto;
  }
  @keyframes home-word-added {
    0% {
      transform: scale(0.7) rotate(-20deg);
    }
    60% {
      transform: scale(1.12) rotate(6deg);
    }
    100% {
      transform: scale(1);
    }
  }
  .home-word-listen {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: var(--sun-soft);
    color: var(--ink);
    cursor: pointer;
    transition: transform 0.2s ease;
  }
  .home-word-listen:active {
    transform: scale(0.94);
  }
  .home-word-listen :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .home-word-link {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    text-decoration: none;
  }
  .home-word-link :global(svg) {
    width: 1rem;
    height: 1rem;
    transition: transform 0.2s ease;
  }
  .home-word-link:hover :global(svg) {
    transform: translateX(3px);
  }
  :global(html.dark) .home-word-level {
    background: var(--sun);
    color: var(--ink);
  }
  :global(html.dark) .home-word-flag {
    background: rgba(230, 165, 39, 0.2);
    color: #f0c06a;
  }
  :global(html.dark) .home-word-listen {
    border-color: var(--ink-deep);
    background: var(--surface);
    color: var(--sun);
  }
  @media (prefers-reduced-motion: reduce) {
    .home-word-listen,
    .home-word-link :global(svg),
    .home-word-repeat {
      transition: none;
    }
    .home-word-link:hover :global(svg),
    .home-word-repeat:hover:not(:disabled) {
      transform: none;
    }
    .home-word-repeat.added {
      animation: none;
    }
    .home-word-face {
      transition: none;
      transform: none;
    }
    .home-word-back {
      display: none;
    }
    .home-word-flip.flipped .home-word-front {
      display: none;
    }
    .home-word-flip.flipped .home-word-back {
      display: grid;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .home-word-listen,
    .home-word-repeat {
      width: 2.75rem;
      height: 2.75rem;
    }
    .home-word-link {
      min-height: 2.75rem;
      padding-inline: 0.25rem;
    }
  }
</style>
