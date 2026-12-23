<script lang="ts">
  import IconHelp from '~icons/material-symbols/question-mark-rounded';
  import type { WordleMark } from './keyboardLayouts';

  type Entry = { word: string; marks: WordleMark[] };

  let {
    rows,
    wordLength = 5,
    entries,
    currentGuess = '',
    ariaLabel,
    compact = false,
    invalid = false,
    revealRow = -1,
    playing = true,
    markLabels,
    explainLabel = (word) => word,
    onExplain,
    language = '',
    direction = 'ltr',
  }: {
    rows: number;
    wordLength?: number;
    entries: Entry[];
    currentGuess?: string;
    ariaLabel: string;
    compact?: boolean;
    invalid?: boolean;
    revealRow?: number;
    playing?: boolean;
    markLabels?: Record<WordleMark, string>;
    explainLabel?: (word: string) => string;
    onExplain?: (word: string) => void;
    language?: string;
    direction?: 'ltr' | 'rtl';
  } = $props();

  /** "TASSE: T in the right place, A …" so a checked row reads as its result, not five bare letters. */
  function describe(entry: Entry): string {
    if (!markLabels) return entry.word;
    return `${entry.word}: ${Array.from(entry.word)
      .map((letter, index) => `${letter} ${markLabels[entry.marks[index]!]}`)
      .join(', ')}`;
  }

  const guessLetters = $derived(Array.from(currentGuess));
  // The winning row does a little jump wave once its flip reveal has finished.
  const revealTotal = $derived((wordLength - 1) * 110 + 460);
  // A soft halo settles behind the board once a row comes back all green.
  const solved = $derived(entries.some((entry) => entry.marks.every((mark) => mark === 'correct')));
</script>

<div
  class="wordle-grid relative isolate grid justify-center gap-[clamp(.25rem,1.2vw,.42rem)]"
  class:mx-auto={compact}
  class:my-[.1rem]={compact}
  class:solved
  aria-label={ariaLabel}
  style:--reveal-total="{revealTotal}ms"
  style:--letters={wordLength}
  style:--rows={rows}
>
  {#each Array(rows) as _, row}
    {@const entry = entries[row]}
    {@const entryLetters = entry ? Array.from(entry.word) : []}
    {@const won = row === revealRow && !!entry && entry.marks.every((mark) => mark === 'correct')}
    <div
      class="wordle-row flex items-center gap-[.35rem]"
      class:active={playing && !entry && row === entries.length}
      style:--row={row}
      lang={language || undefined}
      dir={direction}
    >
      <div
        class="grid gap-[clamp(.2rem,1vw,.34rem)]"
        class:wordle-shake={invalid && row === entries.length}
        role={entry && markLabels ? 'img' : undefined}
        aria-label={entry && markLabels ? describe(entry) : undefined}
        style:grid-template-columns={`repeat(${wordLength}, var(--tile))`}
      >
        {#each Array(wordLength) as _, column}
          {@const letter = entry
            ? (entryLetters[column] ?? '')
            : row === entries.length
              ? (guessLetters[column] ?? '')
              : ''}
          <span
            class="wordle-tile relative grid aspect-square place-items-center border-2 rounded-[10px_7px_10px_8px] font-black leading-none"
            class:filled={!entry && letter !== ''}
            class:empty={!entry && letter === ''}
            class:reveal={row === revealRow}
            class:win={won}
            style:--i={column}
            data-mark={entry?.marks[column] || undefined}>{letter}</span
          >
        {/each}
      </div>
      {#if entry && onExplain}<button
          type="button"
          class="btn-play btn-play-soft btn-play-round btn-play-sm flex-none"
          onclick={() => onExplain(entry.word)}
          aria-label={explainLabel(entry.word)}><IconHelp class="w-[.95rem] h-[.95rem]" aria-hidden="true" /></button
        >{/if}
    </div>
  {/each}
</div>

<style>
  /* Scoped instead of utilities: Tailwind's dark: variants sort after plain utilities, so the
     neutral dark background used to win over the green/orange/grey marks in dark mode. */
  .wordle-grid.solved::before {
    content: '';
    position: absolute;
    inset: -10% -7%;
    z-index: -1;
    border-radius: 42%;
    background: radial-gradient(closest-side, color-mix(in oklch, var(--color-success) 18%, transparent), transparent);
    animation: wordle-halo 0.8s ease-out both;
    pointer-events: none;
  }
  @keyframes wordle-halo {
    from {
      opacity: 0;
      scale: 0.7;
    }
  }

  /* Tiles take the room there is: as wide as the word allows, as high as the rows leave above the keys.
     A page that knows its own height says so with --board-room. */
  .wordle-grid {
    --tile: clamp(
      1.55rem,
      min(
        calc((min(100vw, 40rem) - 5.5rem) / var(--letters)),
        calc((var(--board-room, 100svh - 25.5rem)) / var(--rows))
      ),
      3.5rem
    );
  }
  .wordle-tile {
    font-size: calc(var(--tile) * 0.48);
  }

  /* Rows settle in when the board first appears, one after another. */
  .wordle-row {
    animation: wordle-row-in 0.42s cubic-bezier(0.34, 1.4, 0.64, 1) both;
    animation-delay: calc(var(--row, 0) * 55ms);
  }
  @keyframes wordle-row-in {
    from {
      opacity: 0;
      translate: 0 0.5rem;
    }
  }

  /* A letterpress tile: paper face, a cut edge below and a soft printed shadow. */
  .wordle-tile {
    background: linear-gradient(180deg, #fffefb, #f6efe1);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.85),
      inset 0 -3px 0 rgba(23, 42, 69, 0.08),
      0 3px 0 rgba(23, 42, 69, 0.22),
      0 6px 8px -4px rgba(23, 42, 69, 0.28);
    transition:
      background-color 0.18s ease,
      border-color 0.18s ease,
      color 0.18s ease,
      box-shadow 0.18s ease,
      scale 0.18s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  .wordle-tile:not([data-mark]) {
    border-color: rgba(23, 42, 69, 0.4);
    color: var(--color-base-content);
  }
  :global(html.dark) .wordle-tile:not([data-mark]) {
    border-color: rgba(255, 253, 247, 0.38);
    background: linear-gradient(180deg, #244263, #1a2f4c);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.12),
      inset 0 -3px 0 rgba(0, 0, 0, 0.3),
      0 3px 0 #0b1626,
      0 6px 8px -4px rgba(0, 0, 0, 0.55);
  }

  .wordle-tile[data-mark='correct'] {
    border-color: color-mix(in oklch, var(--color-success) 72%, #172a45);
    background: linear-gradient(180deg, color-mix(in oklch, var(--color-success) 78%, #fffdf7), var(--color-success));
    color: #fffdf7;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.3),
      inset 0 -3px 0 rgba(0, 0, 0, 0.18),
      0 3px 0 color-mix(in oklch, var(--color-success) 58%, #172a45),
      0 6px 9px -4px rgba(23, 42, 69, 0.42);
  }
  .wordle-tile[data-mark='present'] {
    border-color: #d39723;
    background: linear-gradient(180deg, color-mix(in oklch, var(--color-primary) 70%, #fffdf7), var(--color-primary));
    color: var(--color-primary-content);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.32),
      inset 0 -3px 0 rgba(0, 0, 0, 0.14),
      0 3px 0 #b7801a,
      0 6px 9px -4px rgba(23, 42, 69, 0.4);
  }
  .wordle-tile[data-mark='absent'] {
    border-color: #5b636b;
    background: linear-gradient(180deg, #7a838b, #69727a);
    color: #fffdf7;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      inset 0 -3px 0 rgba(0, 0, 0, 0.18),
      0 3px 0 #4c545b,
      0 6px 9px -4px rgba(23, 42, 69, 0.4);
  }

  .wordle-tile.filled:not([data-mark]) {
    border-color: rgba(23, 42, 69, 0.78);
    animation: wordle-pop 0.14s ease-out;
  }
  :global(html.dark) .wordle-tile.filled:not([data-mark]) {
    border-color: rgba(255, 253, 247, 0.78);
  }
  @keyframes wordle-pop {
    50% {
      scale: 1.1;
    }
  }

  /* The row being typed breathes: an ink ring grows around each still empty tile. */
  .wordle-row.active .wordle-tile.empty::before {
    content: '';
    position: absolute;
    inset: -4px;
    border: 2px solid color-mix(in oklch, var(--skill-play) 34%, transparent);
    border-radius: inherit;
    opacity: 0;
    animation: wordle-ring 2.6s ease-in-out infinite;
    animation-delay: calc(var(--i) * 120ms);
  }
  @keyframes wordle-ring {
    0%,
    100% {
      opacity: 0;
      scale: 0.94;
    }
    50% {
      opacity: 1;
      scale: 1;
    }
  }

  /* A checked row turns tile by tile; the colour switches while the tile is edge-on. */
  .wordle-tile.reveal {
    animation: wordle-flip 0.46s ease-in-out both;
    animation-delay: calc(var(--i) * 110ms);
    transition:
      background-color 0s,
      border-color 0s,
      color 0s;
    transition-delay: calc(var(--i) * 110ms + 230ms);
  }
  /* A green tile gives one small pop once its flip has landed. */
  .wordle-tile.reveal[data-mark='correct']:not(.win) {
    animation:
      wordle-flip 0.46s ease-in-out both,
      wordle-green 0.42s ease-out both;
    animation-delay: calc(var(--i) * 110ms), calc(var(--i) * 110ms + 300ms);
  }
  @keyframes wordle-green {
    50% {
      scale: 1.09;
    }
  }
  /* A solved row jumps up one tile after another, once the last flip has landed. */
  .wordle-tile.win {
    animation:
      wordle-flip 0.46s ease-in-out both,
      wordle-bounce 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    animation-delay: calc(var(--i) * 110ms), calc(var(--reveal-total, 900ms) + var(--i) * 90ms + 80ms);
    transition:
      background-color 0s,
      border-color 0s,
      color 0s;
    transition-delay: calc(var(--i) * 110ms + 230ms);
  }
  @keyframes wordle-flip {
    0%,
    100% {
      transform: rotateX(0);
    }
    50% {
      transform: rotateX(90deg);
    }
  }
  @keyframes wordle-bounce {
    0%,
    100% {
      translate: 0 0;
    }
    35% {
      translate: 0 -0.55em;
    }
    60% {
      translate: 0 0.08em;
    }
  }

  .wordle-shake {
    animation: wordle-shake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97);
  }
  .wordle-shake .wordle-tile:not([data-mark]) {
    border-color: var(--color-accent);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.85),
      inset 0 -3px 0 rgba(23, 42, 69, 0.08),
      0 3px 0 rgba(164, 94, 56, 0.5),
      0 0 0 3px color-mix(in oklch, var(--color-accent) 16%, transparent);
  }
  @keyframes wordle-shake {
    15%,
    55% {
      translate: -5px 0;
    }
    35%,
    75% {
      translate: 5px 0;
    }
    0%,
    100% {
      translate: 0 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wordle-shake,
    .wordle-tile.filled,
    .wordle-tile.reveal,
    .wordle-tile.win,
    .wordle-row,
    .wordle-grid.solved::before {
      animation: none;
    }
    .wordle-tile.reveal,
    .wordle-tile.win {
      transition: none;
    }
    .wordle-row.active .wordle-tile.empty::before {
      animation: none;
    }
  }
</style>
