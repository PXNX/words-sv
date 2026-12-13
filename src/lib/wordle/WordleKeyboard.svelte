<script lang="ts">
  import { keyboardLayoutFor, type WordleMark } from './keyboardLayouts';

  let {
    language,
    marks = {},
    expectedLetter,
    disabled = false,
    ariaLabel,
    markLabels,
    removeLabel,
    showRemove = true,
    onPress,
    onRemove,
  }: {
    language: string;
    marks?: Record<string, WordleMark>;
    expectedLetter?: string | undefined;
    disabled?: boolean;
    ariaLabel: string;
    /** Spoken after a used key's letter, e.g. "A, not in the word". */
    markLabels?: Record<WordleMark, string>;
    removeLabel?: string;
    /** Hangman has nothing to take back, so it hides the ⌫ key. */
    showRemove?: boolean;
    onPress: (letter: string) => void;
    onRemove: () => void;
  } = $props();

  const layout = $derived(keyboardLayoutFor(language));
  const guided = $derived(typeof expectedLetter === 'string');
  const REMOVE_KEY = '⌫';
  // Every rendered key, extras and ⌫ included, so the arrow keys can walk the keyboard as a grid.
  const rows = $derived.by(() => {
    const result = layout.rows.map((row) => Array.from(row));
    const bottom = [...layout.extras, ...(showRemove ? [REMOVE_KEY] : [])];
    if (bottom.length > 0) result.push(bottom);
    return result;
  });
  // One key is in the tab order (roving tabindex); arrows move it and focus the next key.
  let activeKey = $state({ row: 0, col: 0 });
  const active = $derived.by(() => {
    const row = Math.min(activeKey.row, rows.length - 1);
    const col = Math.min(activeKey.col, rows[row]!.length - 1);
    return { row, col };
  });
  function isActive(row: number, col: number) {
    return active.row === row && active.col === col;
  }
  function onKeydown(event: KeyboardEvent, row: number, col: number) {
    const key = event.key;
    if (
      key !== 'ArrowLeft' &&
      key !== 'ArrowRight' &&
      key !== 'ArrowUp' &&
      key !== 'ArrowDown' &&
      key !== 'Home' &&
      key !== 'End'
    )
      return;
    event.preventDefault();
    let next: { row: number; col: number };
    if (key === 'ArrowLeft') next = { row, col: Math.max(0, col - 1) };
    else if (key === 'ArrowRight') next = { row, col: Math.min(rows[row]!.length - 1, col + 1) };
    else if (key === 'Home') next = { row, col: 0 };
    else if (key === 'End') next = { row, col: rows[row]!.length - 1 };
    else {
      const targetRow = row + (key === 'ArrowUp' ? -1 : 1);
      if (targetRow < 0 || targetRow >= rows.length) return;
      next = { row: targetRow, col: Math.min(col, rows[targetRow]!.length - 1) };
    }
    activeKey = next;
    const keyboard = (event.currentTarget as HTMLElement).closest('[data-wordle-keyboard]');
    keyboard?.querySelector<HTMLElement>(`[data-key-row="${next.row}"][data-key-col="${next.col}"]`)?.focus();
  }
</script>

{#snippet key(letter: string, wide: boolean, row: number, col: number)}
  {@const expected = guided && expectedLetter === letter}
  <button
    type="button"
    class="wordle-key relative min-w-[clamp(1.65rem,9.2cqw,3.05rem)] h-[clamp(2.4rem,11.8cqw,3.6rem)] rounded-[9px_6px_9px_7px] text-[clamp(.7rem,3.2cqw,.95rem)] font-black"
    class:wide
    class:expected
    class:dimmed={guided && !expected}
    data-mark={marks[letter]}
    data-key-row={row}
    data-key-col={col}
    tabindex={isActive(row, col) ? 0 : -1}
    aria-label={markLabels && marks[letter] ? `${letter}, ${markLabels[marks[letter]]}` : undefined}
    onclick={() => onPress(letter)}
    onfocus={() => (activeKey = { row, col })}
    onkeydown={(event) => onKeydown(event, row, col)}
    disabled={disabled && !guided}>{letter}</button
  >
{/snippet}

<div
  class="wordle-keyboard @container grid justify-center gap-[clamp(.2rem,1cqw,.36rem)] pt-[.1rem] pb-[.1rem] max-h-[min(44svh,21rem)] overflow-y-auto overscroll-contain"
  class:dense={layout.rows.length > 6}
  role="group"
  aria-label={ariaLabel}
  data-wordle-keyboard
>
  {#each layout.rows as row, rowIndex}
    <div class="flex justify-center gap-[clamp(.15rem,.8cqw,.3rem)]">
      {#each Array.from(row) as letter, colIndex}{@render key(letter, false, rowIndex, colIndex)}{/each}
    </div>
  {/each}
  <div class="flex justify-center gap-[clamp(.15rem,.8cqw,.3rem)]">
    {#each layout.extras as letter, colIndex}{@render key(letter, true, layout.rows.length, colIndex)}{/each}
    {#if showRemove}
      {@const removeRow = layout.rows.length}
      {@const removeCol = layout.extras.length}
      <button
        type="button"
        class="wordle-key remove relative min-w-[clamp(1.65rem,9.2cqw,3.05rem)] h-[clamp(2.4rem,11.8cqw,3.6rem)] rounded-[9px_6px_9px_7px] text-[clamp(.7rem,3.2cqw,.95rem)] font-black"
        class:dimmed={guided}
        aria-label={removeLabel}
        data-key-row={removeRow}
        data-key-col={removeCol}
        tabindex={isActive(removeRow, removeCol) ? 0 : -1}
        onfocus={() => (activeKey = { row: removeRow, col: removeCol })}
        onkeydown={(event) => onKeydown(event, removeRow, removeCol)}
        onclick={onRemove}
        disabled={disabled && !guided}>{REMOVE_KEY}</button
      >
    {/if}
  </div>
</div>

<style>
  /* Many-row layouts (16 Japanese kana rows) would run past the sheet: cap the height and scroll,
     and shrink the keys so more than a few rows stay visible at once. */
  .wordle-keyboard.dense .wordle-key {
    height: clamp(1.7rem, 7.6cqw, 2.4rem);
    font-size: clamp(0.6rem, 2.6cqw, 0.8rem);
  }

  /* Scoped instead of utilities: Tailwind's dark: variants sort after plain utilities, so the
     neutral dark background used to hide the green/orange key marks in dark mode. */
  .wordle-key {
    border: 1.5px solid rgba(23, 42, 69, 0.5);
    background: linear-gradient(180deg, #fffefb, #f3ecdd);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.9),
      inset 0 -2px 0 rgba(23, 42, 69, 0.1),
      0 3px 0 rgba(23, 42, 69, 0.32);
    color: var(--color-base-content);
    touch-action: manipulation;
    transition:
      translate 0.12s cubic-bezier(0.34, 1.4, 0.64, 1),
      scale 0.12s cubic-bezier(0.34, 1.4, 0.64, 1),
      box-shadow 0.12s ease,
      background 0.12s ease,
      color 0.12s ease;
  }
  .wordle-key.wide {
    min-width: clamp(1.95rem, 10.2cqw, 3.35rem);
  }
  .wordle-key.remove {
    min-width: clamp(2.25rem, 11.8cqw, 3.75rem);
  }
  /* A key lifts like a typebar on hover and sinks into the bed when pressed. */
  @media (hover: hover) {
    .wordle-key:not(:disabled):hover {
      translate: 0 -1px;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        inset 0 -2px 0 rgba(23, 42, 69, 0.1),
        0 4px 0 rgba(23, 42, 69, 0.34);
    }
  }
  .wordle-key:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 2px;
  }
  .wordle-key:active {
    translate: 0 2px;
    scale: 0.97 1;
    box-shadow:
      inset 0 2px 3px rgba(23, 42, 69, 0.22),
      0 1px 0 rgba(23, 42, 69, 0.3);
  }

  /* Only the unmarked keys get the dark keycap, so a green/orange mark keeps its own colour. */
  :global(html.dark) .wordle-key:not([data-mark]) {
    border-color: rgba(255, 253, 247, 0.38);
    background: linear-gradient(180deg, #28486a, #1a2f4c);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      inset 0 -2px 0 rgba(0, 0, 0, 0.3),
      0 3px 0 #0b1626;
  }
  :global(html.dark) .wordle-key:active {
    box-shadow:
      inset 0 2px 3px rgba(0, 0, 0, 0.4),
      0 1px 0 #0b1626;
  }

  .wordle-key[data-mark='correct'] {
    border-color: color-mix(in oklch, var(--color-success) 72%, #172a45);
    background: linear-gradient(180deg, color-mix(in oklch, var(--color-success) 78%, #fffdf7), var(--color-success));
    color: #fffdf7;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.28),
      inset 0 -2px 0 rgba(0, 0, 0, 0.18),
      0 3px 0 color-mix(in oklch, var(--color-success) 58%, #172a45);
  }
  .wordle-key[data-mark='present'] {
    border-color: #d39723;
    background: linear-gradient(180deg, color-mix(in oklch, var(--color-primary) 70%, #fffdf7), var(--color-primary));
    color: var(--color-primary-content);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.3),
      inset 0 -2px 0 rgba(0, 0, 0, 0.14),
      0 3px 0 #b7801a;
  }
  .wordle-key[data-mark='absent'] {
    border-color: #5b636b;
    background: linear-gradient(180deg, #7a838b, #69727a);
    color: #fffdf7;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      inset 0 -2px 0 rgba(0, 0, 0, 0.18),
      0 3px 0 #4c545b;
  }
  /* Marks pop in the moment a checked row colours the key. */
  .wordle-key[data-mark] {
    animation: key-mark 0.34s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  @keyframes key-mark {
    from {
      scale: 0.86;
    }
  }

  .wordle-key:disabled {
    opacity: 0.45;
  }
  .wordle-key.expected,
  :global(html.dark) .wordle-key.expected {
    border-color: #e6a527;
    box-shadow:
      inset 0 0 0 1px #e6a527,
      0 3px 0 rgba(23, 42, 69, 0.3);
    animation: key-glow 1.6s ease-in-out infinite;
  }
  @keyframes key-glow {
    50% {
      box-shadow:
        inset 0 0 0 1px #e6a527,
        0 0 0 4px rgba(230, 165, 39, 0.3),
        0 3px 0 rgba(23, 42, 69, 0.3);
    }
  }
  .wordle-key.dimmed {
    opacity: 0.42;
  }

  @media (prefers-reduced-motion: reduce) {
    .wordle-key {
      transition: none;
    }
    .wordle-key[data-mark],
    .wordle-key.expected {
      animation: none;
    }
  }
</style>
