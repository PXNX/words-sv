<!--
  The offline dictionary of the learning language: search any word or meaning across all levels
  (an inflected form finds its base word), open a word in a bottom sheet with its article, plural,
  cases, the parts of a German compound, its sound and a button to put it into review.
-->
<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { page } from '$app/state';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { loadLevel, vocabularyLevels, type Language, type VocabularyLevel } from '#lib/data/vocabulary.js';
  import { transliterate, scriptDirection } from '#lib/script/script.js';
  import { lookupReadingWord, type ReadingWordInfo } from '#lib/story/readingWords.js';
  import { markWordForRepeat } from '#lib/vocab/spacedRepetition.js';
  import { dueReviewEntries } from '#lib/review/ledger.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import { playWordClip } from '#lib/audio/wordBank.svelte.js';
  import { naturalSupported } from '#lib/story/naturalVoices.svelte.js';
  import BottomSheet from '#lib/app/BottomSheet.svelte';
  import {
    buildIndex,
    byLevel,
    nextHitIndex,
    randomEntry,
    search,
    splitCompound,
    type DictionaryEntry,
    type DictionaryIndex,
  } from './dictionary.js';
  import { radioStep } from '#lib/learn/choiceNav.js';
  import WordOfDay from './WordOfDay.svelte';
  import IconSearch from '~icons/material-symbols/search-rounded';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconRepeat from '~icons/material-symbols/repeat-rounded';
  import IconOpen from '~icons/material-symbols/open-in-new-rounded';
  import IconBook from '~icons/material-symbols/menu-book-rounded';
  import IconDice from '~icons/material-symbols/casino-rounded';

  const RECENT_KEY = 'wordcircle-dictionary-recent-v1';
  const locale = $derived({ locale: settings.interfaceLocale });
  // Headwords and meanings are learning-language text; the page itself follows the interface.
  const direction = $derived(scriptDirection(settings.lang));
  const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration);

  // Raw: the index is replaced wholesale on load and never mutated, and deep-proxying 10k entries
  // makes every read in the per-keystroke search slower.
  let index = $state.raw<DictionaryIndex | null>(null);
  let query = $state('');
  let open = $state(false);
  let chosen = $state<DictionaryEntry | null>(null);
  let recent = $state<string[]>([]);
  let reviewing = $state(new Set<string>());
  let speaking = $state(false);
  // The result the keyboard is on (Arrow keys), -1 while none is.
  let active = $state(-1);
  // The result under the mouse, kept apart so hovering never moves the keyboard's hit.
  let hovered = $state(-1);
  // Browsing a level when there is no query: which level, and how many words are shown.
  let browseLevel = $state<VocabularyLevel | null>(null);
  let browseShown = $state(60);
  // The learner's own level is open from the start, so there is always something to read.
  onMount(() => (browseLevel = settings.vocabularyLevel));

  // Set when the word lists could not be downloaded, so the page offers a retry instead of
  // loading forever. Each load takes a token: only the newest one may write its result.
  let loadFailed = $state(false);
  let loadToken = 0;
  async function load(language: Language) {
    const token = ++loadToken;
    index = null;
    loadFailed = false;
    try {
      const levels = await Promise.all(
        vocabularyLevels.map(async (level) => [level, await loadLevel(language, level)] as const),
      );
      if (token === loadToken && settings.lang === language) index = buildIndex(language, levels);
    } catch {
      if (token === loadToken) loadFailed = true;
    }
  }
  $effect(() => {
    const language = settings.lang;
    untrack(() => void load(language));
  });
  // Opened from a word elsewhere (`/dictionary?word=…` from Repeat, the reading sheet or the word
  // of the day): straight to that word, also when the link is followed from this page.
  const wantedWord = $derived(page.url.searchParams.get('word')?.toLocaleUpperCase() ?? '');
  let shownWanted = '';
  $effect(() => {
    const wanted = wantedWord;
    const entry = wanted && index ? index.byWord.get(wanted) : undefined;
    if (!entry || shownWanted === `${settings.lang}:${wanted}`) return;
    shownWanted = `${settings.lang}:${wanted}`;
    untrack(() => show(entry));
  });
  // The recent searches and the words already in review belong to one language: read them again
  // whenever it changes. Stored recents are only trusted as a list of words.
  function readRecent(language: Language): string[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(`${RECENT_KEY}:${language}`) ?? '[]');
      return Array.isArray(parsed)
        ? parsed.filter((word): word is string => typeof word === 'string' && word.length > 0).slice(0, 12)
        : [];
    } catch {
      return [];
    }
  }
  $effect(() => {
    const language = settings.lang;
    untrack(() => {
      recent = readRecent(language);
      reviewing = new Set(dueReviewEntries(language, Number.MAX_SAFE_INTEGER).map(({ item }) => item));
    });
  });

  const baseOf = (value: string) => lookupReadingWord(settings.lang, value)?.word ?? null;
  const hits = $derived(index && query.trim() ? search(index, query, baseOf) : []);
  // A new query starts the highlight over.
  $effect(() => {
    void query;
    active = -1;
    hovered = -1;
  });
  const recentEntries = $derived(
    index
      ? recent.map((word) => index!.byWord.get(word)).filter((entry): entry is DictionaryEntry => Boolean(entry))
      : [],
  );
  const info = $derived<ReadingWordInfo | null>(chosen ? lookupReadingWord(settings.lang, chosen.spelling) : null);
  const reading = $derived(chosen ? transliterate(settings.lang, chosen.spelling) : '');
  const parts = $derived.by(() => {
    if (!chosen || !index || settings.lang !== 'de' || !/^\p{Lu}/u.test(chosen.spelling)) return null;
    const known = new Set(index.byWord.keys());
    known.delete(chosen.word);
    return splitCompound(chosen.word, known);
  });
  const caseNames = $derived({
    nominative: m.case_nominative({}, locale),
    genitive: m.case_genitive({}, locale),
    dative: m.case_dative({}, locale),
    accusative: m.case_accusative({}, locale),
  });

  // Up and down walk the results, Enter opens the highlighted one (or the first), Escape clears it.
  async function onSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      active = nextHitIndex(active, event.key === 'ArrowDown' ? 1 : -1, hits.length);
      await tick();
      document.querySelector('.dictionary-hit.active')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (event.key === 'Enter') {
      // The keyboard's hit wins; a hovered result only counts while no hit is active.
      const entry = hits[active >= 0 ? active : hovered >= 0 ? hovered : 0]?.entry;
      if (entry) {
        event.preventDefault();
        show(entry);
      }
      return;
    }
    if (event.key === 'Escape') active = -1;
  }
  // The level chips behave like a single-choice row: arrows move (and choose) between them.
  function onLevelKeydown(event: KeyboardEvent, level: VocabularyLevel) {
    const next = radioStep(
      vocabularyLevels.indexOf(level),
      event.key,
      vocabularyLevels.length,
      document.documentElement.dir === 'rtl',
    );
    if (next === null) return;
    event.preventDefault();
    const target = vocabularyLevels[next];
    if (!target) return;
    browseLevel = target;
    browseShown = 60;
    const row = (event.currentTarget as HTMLElement).closest('.dictionary-levels');
    void Promise.resolve().then(() =>
      row?.querySelectorAll<HTMLButtonElement>('.dictionary-level-chip')[next]?.focus(),
    );
  }
  function show(entry: DictionaryEntry) {
    chosen = entry;
    open = true;
    haptic('tap');
    recent = [entry.word, ...recent.filter((word) => word !== entry.word)].slice(0, 12);
    try {
      localStorage.setItem(`${RECENT_KEY}:${settings.lang}`, JSON.stringify(recent));
    } catch {}
  }
  function review(entry: DictionaryEntry) {
    markWordForRepeat(settings.lang, entry.word);
    reviewing = new Set([...reviewing, entry.word]);
    haptic('success');
  }
  async function listen(entry: DictionaryEntry) {
    if (speaking) return;
    speaking = true;
    try {
      if (settings.clipVoices && naturalSupported()) {
        const playback = await playWordClip(settings.lang, entry.word);
        if (playback) {
          await playback.done;
          return;
        }
      }
      if (!('speechSynthesis' in window)) return;
      const utterance = new SpeechSynthesisUtterance(entry.spelling);
      utterance.lang = settings.lang;
      utterance.rate = 0.85;
      await new Promise<void>((resolve) => {
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });
    } finally {
      speaking = false;
    }
  }
  const headword = (entry: DictionaryEntry) => (entry.article ? `${entry.article} ${entry.spelling}` : entry.spelling);
</script>

<main class="dictionary" dir={getTextDirection(settings.interfaceLocale)} lang={settings.interfaceLocale}>
  <div class="dictionary-shell">
    <header class="hub-header dictionary-header">
      <span class="dictionary-icon" aria-hidden="true"><IconBook /></span>
      <div class="dictionary-heading">
        <p class="hub-kicker dictionary-kicker">{m.dictionary_kicker({}, locale)}</p>
        <h1 class="hub-title">{m.dictionary_title({}, locale)}</h1>
        <small
          >{index
            ? m.dictionary_count({ count: num(index.entries.length) }, locale)
            : loadFailed
              ? ''
              : m.dictionary_loading({}, locale)}</small
        >
      </div>
    </header>

    <label class="dictionary-search panel-play">
      <IconSearch aria-hidden="true" />
      <!-- svelte-ignore a11y_autofocus -->
      <input
        type="search"
        bind:value={query}
        onkeydown={onSearchKeydown}
        placeholder={m.dictionary_search({}, locale)}
        aria-label={m.dictionary_search({}, locale)}
        lang={settings.lang}
        dir={direction}
        autocomplete="off"
        spellcheck="false"
        autofocus
      />
      <!-- Stumble on a word: one tap opens a random entry. -->
      <button
        type="button"
        class="dictionary-dice"
        onclick={() => {
          const entry = index ? randomEntry(index.entries) : null;
          if (entry) show(entry);
        }}
        aria-label={m.dictionary_random({}, locale)}
        title={m.dictionary_random({}, locale)}><IconDice aria-hidden="true" /></button
      >
    </label>

    <div class="dictionary-grid">
      <!-- The word of the day gives way while searching, so results start at the top. -->
      {#if !query.trim()}<div class="dictionary-aside"><WordOfDay /></div>{/if}

      <!-- The results area keeps a minimum height, so typing never makes the page jump. -->
      <section class="dictionary-results" aria-live="polite">
        {#if loadFailed}
          <div class="dictionary-failed" role="alert">
            <p class="dictionary-empty">{m.dictionary_load_failed({}, locale)}</p>
            <button
              type="button"
              class="btn-play btn-play-soft btn-play-sm dictionary-more"
              onclick={() => void load(settings.lang)}>{m.dictionary_retry({}, locale)}</button
            >
          </div>
        {:else if query.trim()}
          {#if hits.length}
            <ul>
              {#each hits as hit, position (hit.entry.word)}
                <li in:fly={{ y: 6, duration: ms(160), delay: ms(Math.min(position, 8) * 18), easing: cubicOut }}>
                  <!-- Hover keeps its own index for a real mouse; it never moves the keyboard's hit. -->
                  <button
                    type="button"
                    class="dictionary-hit"
                    class:active={position === active}
                    onclick={() => show(hit.entry)}
                    onpointerenter={(event) => {
                      if (event.pointerType === 'mouse') hovered = position;
                    }}
                    onpointerleave={() => {
                      if (hovered === position) hovered = -1;
                    }}
                  >
                    <span class="dictionary-word" lang={settings.lang} dir={direction}>{headword(hit.entry)}</span>
                    <span class="dictionary-level">{hit.entry.level.toUpperCase()}</span>
                    <small lang={settings.lang} dir={direction}
                      >{hit.match === 'form'
                        ? m.dictionary_form({ form: query.trim() }, locale)
                        : hit.entry.definition}</small
                    >
                  </button>
                </li>
              {/each}
            </ul>
          {:else if index}
            <p class="dictionary-empty">{m.dictionary_none({}, locale)}</p>
          {/if}
        {:else}
          {#if recentEntries.length}
            <h2>{m.dictionary_recent({}, locale)}</h2>
            <div class="dictionary-recent">
              {#each recentEntries as entry (entry.word)}<button
                  type="button"
                  onclick={() => show(entry)}
                  lang={settings.lang}
                  dir={direction}>{entry.spelling}</button
                >{/each}
            </div>
          {/if}
          <!-- Without a query the whole dictionary can be browsed, one level at a time. -->
          <h2>{m.dictionary_browse({}, locale)}</h2>
          <div class="dictionary-levels" role="group" aria-label={m.dictionary_browse({}, locale)}>
            {#each vocabularyLevels as entry (entry)}
              <button
                type="button"
                class="dictionary-level-chip"
                class:active={browseLevel === entry}
                aria-pressed={browseLevel === entry}
                onclick={() => {
                  browseLevel = browseLevel === entry ? null : entry;
                  browseShown = 60;
                }}
                onkeydown={(event) => onLevelKeydown(event, entry)}>{entry.toUpperCase()}</button
              >
            {/each}
          </div>
          {#if browseLevel && index}
            {@const browsing = byLevel(index.entries, browseLevel, browseShown)}
            <p class="dictionary-browse-note">
              {m.dictionary_browse_note({ shown: num(browsing.list.length), total: num(browsing.total) }, locale)}
            </p>
            <ul>
              {#each browsing.list as entry, at (entry.word)}
                <li in:fly={{ y: 6, duration: ms(160), delay: ms(Math.min(at, 8) * 18), easing: cubicOut }}>
                  <button type="button" class="dictionary-hit" onclick={() => show(entry)}>
                    <span class="dictionary-word" lang={settings.lang} dir={direction}>{headword(entry)}</span>
                    <span class="dictionary-level">{entry.level.toUpperCase()}</span>
                    <small lang={settings.lang} dir={direction}>{entry.definition}</small>
                  </button>
                </li>
              {/each}
            </ul>
            {#if browsing.list.length < browsing.total}
              <button
                type="button"
                class="btn-play btn-play-soft btn-play-sm dictionary-more"
                onclick={() => (browseShown += 60)}
                >{m.dictionary_more_words(
                  { count: num(Math.min(60, browsing.total - browsing.list.length)) },
                  locale,
                )}</button
              >
            {/if}
          {/if}
        {/if}
      </section>
    </div>
  </div>
</main>

<BottomSheet bind:open title={chosen ? headword(chosen) : ''}>
  {#if chosen}
    <div class="dictionary-detail" lang={settings.lang} dir={direction}>
      <p class="dictionary-meta">
        <span class="dictionary-level">{chosen.level.toUpperCase()}</span>{#if chosen.type}<span>{chosen.type}</span
          >{/if}
      </p>
      {#if reading}<p class="dictionary-transliteration" lang={settings.lang} dir={direction}>{reading}</p>{/if}
      {#if chosen.definition}<p class="dictionary-definition">{chosen.definition}</p>{/if}
      {#if info?.plural && info.plural !== chosen.spelling}<p class="dictionary-line">
          <strong lang={settings.interfaceLocale}>{m.dictionary_plural({}, locale)}</strong> die {info.plural}
        </p>{/if}
      {#if info?.cases.length}
        <table class="dictionary-cases">
          <caption lang={settings.interfaceLocale}>{m.dictionary_cases({}, locale)}</caption>
          <tbody
            >{#each info.cases as row (row.grammarCase)}<tr
                ><th scope="row" lang={settings.interfaceLocale}>{caseNames[row.grammarCase]}</th><td
                  >{row.article} {row.form}</td
                ></tr
              >{/each}</tbody
          >
        </table>
      {/if}
      {#if parts}
        <p class="dictionary-line"><strong lang={settings.interfaceLocale}>{m.dictionary_parts({}, locale)}</strong></p>
        <div class="dictionary-recent">
          {#each parts as part (part)}{@const entry = index?.byWord.get(part)}{#if entry}<button
                type="button"
                onclick={() => show(entry)}>{headword(entry)}</button
              >{/if}{/each}
        </div>
      {/if}
    </div>
    <div class="dictionary-actions">
      <button type="button" class="btn-play btn-play-sm" disabled={speaking} onclick={() => listen(chosen!)}
        ><IconVolume aria-hidden="true" />{m.dictionary_listen({}, locale)}</button
      >
      <button
        type="button"
        class="btn-play btn-play-sm btn-play-ink"
        disabled={reviewing.has(chosen.word)}
        onclick={() => review(chosen!)}
        ><IconRepeat aria-hidden="true" />{reviewing.has(chosen.word)
          ? m.dictionary_reviewing({}, locale)
          : m.dictionary_review({}, locale)}</button
      >
      <a class="dictionary-more" href={wiktionaryUrl(settings.lang, chosen.spelling)} target="_blank" rel="noreferrer"
        >{m.dictionary_more({}, locale)}<IconOpen aria-hidden="true" /></a
      >
    </div>
  {/if}
</BottomSheet>

<style>
  .dictionary {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    width: 100%;
    padding: var(--layout-top) max(var(--layout-gutter), calc((100% - 72rem) / 2)) var(--layout-bottom);
    font-family: 'DM Sans', sans-serif;
  }
  .dictionary-shell {
    display: grid;
    align-content: start;
    gap: var(--layout-gap);
    width: 100%;
    max-width: 72rem;
    margin-inline: auto;
  }
  .dictionary-grid {
    display: grid;
    align-items: start;
    gap: var(--layout-gap);
    min-width: 0;
  }
  .dictionary-aside {
    display: grid;
    gap: var(--layout-gap);
    min-width: 0;
  }
  /* A desktop has room for the word of the day beside the results and two result columns. */
  @media (min-width: 900px) {
    .dictionary-grid:has(.dictionary-aside) {
      grid-template-columns: minmax(16rem, 19rem) minmax(0, 1fr);
    }
    .dictionary-aside {
      position: sticky;
      top: 4.6rem;
    }
    .dictionary-results ul {
      grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
      column-gap: 0.5rem;
    }
  }
  .dictionary-header {
    display: flex;
    align-items: center;
    gap: 0.85rem;
  }
  .dictionary-heading {
    display: grid;
    gap: 0.12rem;
    min-width: 0;
  }
  .dictionary-icon {
    display: grid;
    place-items: center;
    flex: none;
    width: 3rem;
    height: 3rem;
    border-radius: 1rem;
    background: #fff4d9;
    color: #a45e38;
    animation: dictionary-flip 4s ease-in-out infinite;
  }
  .dictionary-icon :global(svg) {
    width: 1.6rem;
    height: 1.6rem;
  }
  :global(html.dark) .dictionary-icon {
    background: #4a3a1a;
    color: #e6a527;
  }
  @keyframes dictionary-flip {
    0%,
    100% {
      rotate: 0deg;
    }
    50% {
      rotate: -6deg;
      scale: 1.05;
    }
  }
  .dictionary-kicker {
    margin: 0;
    color: var(--clay-text);
  }
  :global(html.dark) .dictionary-kicker {
    color: #e6a527;
  }
  .dictionary-header small {
    font-size: 0.84rem;
    font-weight: 800;
    opacity: 0.6;
  }
  .dictionary-search {
    position: sticky;
    top: 0.5rem;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 0.8rem;
  }
  .dictionary-search :global(svg) {
    flex: none;
    width: 1.2rem;
    height: 1.2rem;
    opacity: 0.6;
  }
  .dictionary-search input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 1rem;
    font-weight: 800;
    outline: none;
  }
  /* The input draws no outline of its own, so the keyboard gets an explicit one back. */
  .dictionary-search input:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 2px;
    border-radius: 0.35rem;
  }
  .dictionary-dice {
    display: grid;
    place-items: center;
    flex: none;
    width: 1.9rem;
    height: 1.9rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: color-mix(in oklch, currentColor 8%, transparent);
    color: inherit;
    cursor: pointer;
    transition:
      rotate 0.25s var(--ease-spring),
      background-color 0.2s ease;
  }
  .dictionary-dice:hover {
    rotate: -18deg;
    background: color-mix(in oklch, currentColor 14%, transparent);
  }
  .dictionary-dice:active {
    rotate: 12deg;
  }
  .dictionary-dice :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .dictionary-dice {
      transition: none;
    }
    .dictionary-dice:hover,
    .dictionary-dice:active {
      rotate: none;
    }
  }
  .dictionary-results {
    min-height: 16rem;
  }
  .dictionary-levels {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0.35rem 0 0.2rem;
  }
  .dictionary-level-chip {
    min-width: 2.9rem;
    min-height: 2.3rem;
    padding: 0.25rem 0.6rem;
    border: 1.5px solid color-mix(in oklch, currentColor 22%, transparent);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.84rem;
    font-weight: 900;
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      color 0.2s ease,
      transform 0.2s var(--ease-spring);
  }
  .dictionary-level-chip:hover {
    transform: translateY(-1px);
  }
  .dictionary-level-chip.active {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }
  .dictionary-browse-note {
    margin: 0.2rem 0 0.35rem;
    color: var(--text-soft);
    font-size: 0.8125rem;
    font-weight: 800;
  }
  .dictionary-more {
    justify-self: center;
    margin-top: 0.5rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .dictionary-level-chip {
      transition: none;
    }
    .dictionary-level-chip:hover {
      transform: none;
    }
  }
  :global(html.dark) .dictionary-level-chip.active {
    background: var(--sun);
    border-color: var(--sun);
    color: var(--ink);
  }
  .dictionary-results ul {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .dictionary-hit {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.15rem 0.6rem;
    width: 100%;
    padding: 0.55rem 0.7rem;
    border: 0;
    border-radius: 0.8rem;
    background: color-mix(in srgb, currentColor 5%, transparent);
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition:
      background-color 0.15s,
      translate 0.15s;
  }
  .dictionary-hit.active {
    background: color-mix(in srgb, currentColor 12%, transparent);
    outline: 2px solid var(--sun);
    outline-offset: -2px;
  }
  .dictionary-hit:hover {
    background: color-mix(in srgb, #e6a527 16%, transparent);
    translate: 2px 0;
  }
  .dictionary-word {
    font-size: 0.95rem;
    font-weight: 900;
  }
  .dictionary-hit small {
    grid-column: 1 / -1;
    overflow: hidden;
    font-size: 0.84rem;
    font-weight: 700;
    opacity: 0.65;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .dictionary-level {
    align-self: center;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: #172a45;
    color: #fffdf7;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.06em;
  }
  :global(html.dark) .dictionary-level {
    background: #e6a527;
    color: #172a45;
  }
  .dictionary-results h2 {
    margin: 0.9rem 0 0.45rem;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    opacity: 0.6;
  }
  .dictionary-recent {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .dictionary-recent button {
    padding: 0.3rem 0.65rem;
    border: 1.5px solid color-mix(in srgb, currentColor 22%, transparent);
    border-radius: 999px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 800;
    cursor: pointer;
  }
  .dictionary-failed {
    display: grid;
    gap: 0.5rem;
  }
  .dictionary-empty {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 800;
    opacity: 0.65;
  }
  .dictionary-detail {
    display: grid;
    gap: 0.55rem;
  }
  .dictionary-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: 0.84rem;
    font-weight: 800;
    opacity: 0.75;
  }
  .dictionary-definition {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .dictionary-transliteration {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 700;
    opacity: 0.6;
  }
  .dictionary-line {
    margin: 0;
    font-size: 0.9rem;
  }
  .dictionary-line strong {
    margin-inline-end: 0.35rem;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.65;
  }
  .dictionary-cases {
    border-collapse: collapse;
    font-size: 0.9rem;
  }
  .dictionary-cases caption {
    text-align: start;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.65;
    padding-bottom: 0.2rem;
  }
  .dictionary-cases th,
  .dictionary-cases td {
    padding: 0.2rem 0.8rem 0.2rem 0;
    text-align: start;
  }
  .dictionary-cases th {
    font-weight: 700;
    opacity: 0.7;
  }
  .dictionary-cases td {
    font-weight: 800;
  }
  .dictionary-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .dictionary-actions :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
  }
  .dictionary-more {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: #2a6fa8;
    font-size: 0.875rem;
    font-weight: 800;
  }
  :global(html.dark) .dictionary-more {
    color: #9cc8ec;
  }
  @media (prefers-reduced-motion: reduce) {
    .dictionary-icon {
      animation: none;
    }
    .dictionary-hit {
      transition: none;
    }
  }
  /* Tablets and desktops: wider page, and the hits in two columns instead of one long list. */
  @media (min-width: 900px) {
    .dictionary-results ul {
      grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
      column-gap: 0.5rem;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .dictionary-search {
      padding-block: 0.15rem;
    }
    .dictionary-search input {
      min-height: 2.75rem;
    }
    .dictionary-dice {
      width: 2.75rem;
      height: 2.75rem;
    }
    .dictionary-level-chip,
    .dictionary-recent button {
      min-height: 2.75rem;
      padding-inline: 0.8rem;
    }
    .dictionary-more {
      min-height: 2.75rem;
    }
  }
</style>
