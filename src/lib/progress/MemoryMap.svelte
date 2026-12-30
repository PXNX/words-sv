<!--
  The memory map on the insights page (progress/memoryMap.ts): the whole level as small tiles that
  fill with colour as words settle in memory and fade again when a review is overdue. Tapping a
  tile names the word, shows its picture and stage, reads it aloud and offers to practise what is
  due. Each stage also has its own shape, so the map does not depend on telling colours apart.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordPools, wordDefinitions } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { readReviewLedger, type ReviewLedger } from '#lib/review/ledger.js';
  import type { ItemStage } from '#lib/review/scheduler.js';
  import { formatDate } from '#lib/format/format.js';
  import GenderedWord from '#lib/learn/GenderedWord.svelte';
  import { pictureFor } from '#lib/learn/pictures.js';
  import { MEMORY_STAGES, buildMemoryMap, tileOpacity, type MemoryTile } from './memoryMap.js';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';

  let { ledger = readReviewLedger() }: { ledger?: ReviewLedger } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const words = $derived(wordPools[settings.lang][settings.vocabularyLevel]);
  const map = $derived(buildMemoryMap(settings.lang, words, ledger));
  const stageNames = $derived<Record<ItemStage, string>>({
    mature: m.memory_stage_mature({}, locale),
    young: m.memory_stage_young({}, locale),
    learning: m.memory_stage_learning({}, locale),
    leech: m.memory_stage_leech({}, locale),
    new: m.memory_stage_new({}, locale),
  });
  let selected = $state<MemoryTile | null>(null);
  let grid = $state<HTMLDivElement | null>(null);
  // The grid has one tab stop: the tile at this index, moved with the arrow keys.
  let activeIndex = $state(0);
  // A changed level or language closes the detail card of a word that is no longer on the map.
  $effect(() => {
    void words;
    selected = null;
    activeIndex = 0;
  });

  // How many tiles fit in a row, read from the layout so the arrows can move up and down.
  function columns(): number {
    const tiles = grid?.querySelectorAll<HTMLElement>('.tile');
    const first = tiles?.[0];
    if (!first) return 1;
    const top = first.offsetTop;
    let count = 0;
    for (const tile of tiles) {
      if (tile.offsetTop !== top) break;
      count += 1;
    }
    return Math.max(1, count);
  }
  function onTileKeydown(event: KeyboardEvent, index: number) {
    const total = map.tiles.length;
    const step = columns();
    let next: number;
    if (event.key === 'ArrowRight') next = index + 1;
    else if (event.key === 'ArrowLeft') next = index - 1;
    else if (event.key === 'ArrowDown') next = index + step;
    else if (event.key === 'ArrowUp') next = index - step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = total - 1;
    else return;
    event.preventDefault();
    next = Math.max(0, Math.min(total - 1, next));
    activeIndex = next;
    grid?.querySelectorAll<HTMLButtonElement>('.tile')[next]?.focus();
  }

  function speak(word: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = settings.lang;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }
  function dueText(tile: MemoryTile): string {
    if (tile.dueAt === null) return m.memory_never({}, locale);
    if (tile.due) return m.memory_due_now({}, locale);
    return m.memory_due_on({ date: formatDate(settings.formatContext, new Date(tile.dueAt), 'short') }, locale);
  }
</script>

<section class="panel-play memory" aria-labelledby="memory-heading">
  <header>
    <h2 id="memory-heading">{m.memory_title({}, locale)} · {settings.vocabularyLevel.toUpperCase()}</h2>
    <strong>{num(Math.round(map.covered * 100))} %</strong>
  </header>
  <p class="memory-hint">{m.memory_hint({}, locale)}</p>
  {#if map.tiles.length}
    <ul class="memory-legend">
      {#each MEMORY_STAGES as stage (stage)}
        {#if map.counts[stage] > 0 || stage === 'new'}<li>
            <i class="tile {stage}" aria-hidden="true"></i>{stageNames[stage]} <b>{num(map.counts[stage])}</b>
          </li>{/if}
      {/each}
    </ul>
    <div class="memory-grid" role="group" aria-label={m.memory_title({}, locale)} bind:this={grid}>
      {#each map.tiles as tile, index (tile.word)}
        <button
          type="button"
          class="tile {tile.stage}"
          class:due={tile.due}
          class:selected={selected?.word === tile.word}
          style={`opacity:${tileOpacity(tile)}`}
          aria-label={`${tile.word}: ${stageNames[tile.stage]}`}
          tabindex={index === Math.min(activeIndex, map.tiles.length - 1) ? 0 : -1}
          onclick={() => {
            activeIndex = index;
            selected = selected?.word === tile.word ? null : tile;
          }}
          onkeydown={(event) => onTileKeydown(event, index)}
        ></button>
      {/each}
    </div>
    {#if selected}
      {@const picture = pictureFor(settings.lang, selected.word)}
      <div class="memory-detail pop-in" aria-live="polite">
        {#if picture}<span class="memory-picture" aria-hidden="true">{picture}</span>{/if}
        <div class="memory-detail-text">
          <p class="memory-word"><GenderedWord word={selected.word} language={settings.lang} /></p>
          {#if wordDefinitions[settings.lang][selected.word]}<p
              class="memory-definition"
              lang={settings.lang}
              dir={scriptDirection(settings.lang)}
            >
              {wordDefinitions[settings.lang][selected.word]}
            </p>{/if}
          <p class="memory-meta">
            <i class="tile {selected.stage}" aria-hidden="true"></i>{stageNames[selected.stage]} · {dueText(selected)}
          </p>
        </div>
        <button
          type="button"
          class="btn-play btn-play-round btn-play-soft"
          onclick={() => speak(selected!.word)}
          aria-label={m.learning_listen({}, locale)}><IconVolume aria-hidden="true" /></button
        >
      </div>
    {/if}
    {#if map.due > 0}
      <a class="btn-play btn-play-ink memory-cta" href="/vocab?due=1"
        >{m.memory_practise({ count: num(map.due) }, locale)}</a
      >
    {/if}
  {:else}
    <p class="memory-hint">{m.learning_unavailable({}, locale)}</p>
  {/if}
</section>

<style>
  .memory {
    padding: 0.9rem 1rem 1rem;
    display: grid;
    gap: 0.6rem;
    font-family: var(--font-body);
  }
  .memory header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
  }
  .memory h2 {
    margin: 0;
    color: var(--color-accent);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .memory header strong {
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 400;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .memory-hint {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 1.45;
  }
  /* At least 20 px per cell with a 4 px gap: the centres sit 24 px apart, the smallest a touch target may be. */
  .memory-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(1.25rem, 1fr));
    gap: 4px;
  }
  .tile {
    display: block;
    aspect-ratio: 1;
    width: 100%;
    min-width: 0;
    padding: 0;
    border: 1.5px solid color-mix(in oklch, var(--text) 22%, transparent);
    border-radius: 3px;
    background: transparent;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: scale var(--dur-quick) var(--ease-spring);
  }
  /* Stage by colour and by shape: learning is a dot, young a rounded square, mature a full square, a leech a diamond. */
  .tile.learning {
    border-color: transparent;
    border-radius: 50%;
    background: var(--sun);
  }
  .tile.young {
    border-color: transparent;
    border-radius: 35%;
    background: color-mix(in oklch, var(--go) 62%, var(--paper));
  }
  .tile.mature {
    border-color: transparent;
    border-radius: 2px;
    background: var(--go);
  }
  .tile.leech {
    border-color: transparent;
    border-radius: 2px;
    background: var(--no);
    rotate: 45deg;
  }
  .tile.due {
    box-shadow: 0 0 0 1.5px var(--sun);
  }
  .tile.selected {
    opacity: 1 !important;
    scale: 1.5;
    box-shadow: 0 0 0 2px var(--text);
    z-index: 1;
    position: relative;
  }
  .tile:focus-visible {
    outline: 2px solid var(--sun);
    outline-offset: 2px;
  }
  .memory-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 0.9rem;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
  }
  .memory-legend li {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
  .memory-legend b {
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }
  .memory-legend .tile,
  .memory-meta .tile {
    flex: none;
    width: 0.75rem;
    cursor: default;
  }
  /* The detail sticks to the bottom of the scroll area, so a tapped tile high up in a long level
     shows its word right away instead of far below the grid. */
  .memory-detail {
    position: sticky;
    inset-block-end: 0.6rem;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.65rem 0.75rem;
    border: 2px solid var(--line-soft);
    border-radius: 14px;
    background: color-mix(in oklch, var(--sun-soft) 40%, #fffdf7);
    box-shadow: 0 6px 18px rgb(0 0 0 / 0.12);
  }
  .memory-picture {
    flex: none;
    font-size: 2.2rem;
    line-height: 1;
    font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
  }
  .memory-detail-text {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 0.15rem;
  }
  .memory-word {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.35rem;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .memory-definition {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 1.4;
  }
  .memory-meta {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0;
    color: var(--text);
    font-size: var(--text-xs);
    font-weight: 800;
  }
  .memory-cta {
    justify-self: start;
  }
  :global(html.dark) .memory-detail {
    background: color-mix(in oklch, var(--paper) 7%, #213a5d);
  }
  :global(html.dark) .tile.young {
    background: color-mix(in oklch, #6fcf8e 50%, var(--surface));
  }
  :global(html.dark) .tile.mature {
    background: #6fcf8e;
  }
  @media (prefers-reduced-motion: reduce) {
    .tile {
      transition: none;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .memory-grid {
      grid-template-columns: repeat(auto-fill, minmax(1.5rem, 1fr));
      gap: 5px;
    }
  }
</style>
