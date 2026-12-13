/*
 * Moving through the Circle board with the arrow keys: the grid is sparse (crossword cells with
 * gaps between them), so a step skips empty squares until it finds the next real cell in that
 * direction. Pure, so the walk is tested without a DOM.
 */
export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

export interface GridBounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

export function isGridKey(key: string): key is GridKey {
  return key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown';
}

/** The next existing cell from `from` in the key's direction, or null when there is none. */
export function nextGridCell(
  from: { row: number; col: number },
  key: GridKey,
  has: (row: number, col: number) => boolean,
  bounds: GridBounds,
): { row: number; col: number } | null {
  const step =
    key === 'ArrowLeft'
      ? { row: 0, col: -1 }
      : key === 'ArrowRight'
        ? { row: 0, col: 1 }
        : key === 'ArrowUp'
          ? { row: -1, col: 0 }
          : { row: 1, col: 0 };
  let row = from.row + step.row;
  let col = from.col + step.col;
  while (row >= bounds.minRow && row <= bounds.maxRow && col >= bounds.minCol && col <= bounds.maxCol) {
    if (has(row, col)) return { row, col };
    row += step.row;
    col += step.col;
  }
  return null;
}
