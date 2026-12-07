/*
 * Arrow-key movement through a grid of focusable items (cards, cells): left/right stay inside the
 * row, up/down move a row and stop at the edges, and the horizontal keys follow the reading
 * direction in a right-to-left interface. Pure, so every grid can share it and it is tested once.
 */
export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

/**
 * Where the focus goes when an arrow key is pressed on a card grid: left/right stay inside the row,
 * up/down move a row and stop at the edges. In a right-to-left interface the horizontal keys
 * follow what the learner sees. `-1` (nothing focused yet) starts at the first or last card.
 */
export function moveInGrid(index: number, key: GridKey, columns: number, count: number, rtl = false): number {
  if (count <= 0 || columns <= 0) return -1;
  if (index < 0 || index >= count) return key === 'ArrowLeft' || key === 'ArrowUp' ? count - 1 : 0;
  const row = Math.floor(index / columns);
  const rowStart = row * columns;
  const rowEnd = Math.min(count - 1, rowStart + columns - 1);
  if (key === 'ArrowUp') return Math.max(0, index - columns);
  if (key === 'ArrowDown') return Math.min(count - 1, index + columns);
  const step = (key === 'ArrowRight') !== rtl ? 1 : -1;
  return Math.min(rowEnd, Math.max(rowStart, index + step));
}
