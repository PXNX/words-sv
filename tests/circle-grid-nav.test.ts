import { describe, expect, it } from 'vitest';
import { isGridKey, nextGridCell, type GridBounds } from '../src/lib/circle/gridNav';

// A small crossword:
//   H A U S
//   . . . .
//   T . . .
//   O M   .
//   M . . .
const cells = new Set(['0:0', '0:1', '0:2', '0:3', '2:0', '3:0', '3:1', '4:0']);
const has = (row: number, col: number) => cells.has(`${row}:${col}`);
const bounds: GridBounds = { minRow: 0, maxRow: 4, minCol: 0, maxCol: 3 };

describe('arrow keys on the circle board', () => {
  it('recognises the arrow keys', () => {
    expect(isGridKey('ArrowUp')).toBe(true);
    expect(isGridKey('Enter')).toBe(false);
  });

  it('stops at the next real cell and skips gaps', () => {
    expect(nextGridCell({ row: 0, col: 0 }, 'ArrowRight', has, bounds)).toEqual({ row: 0, col: 1 });
    expect(nextGridCell({ row: 0, col: 1 }, 'ArrowDown', has, bounds)).toEqual({ row: 3, col: 1 });
    expect(nextGridCell({ row: 4, col: 0 }, 'ArrowUp', has, bounds)).toEqual({ row: 3, col: 0 });
  });

  it('gives nothing at the edges or where the row has no cells', () => {
    expect(nextGridCell({ row: 0, col: 0 }, 'ArrowUp', has, bounds)).toBeNull();
    expect(nextGridCell({ row: 0, col: 0 }, 'ArrowLeft', has, bounds)).toBeNull();
    expect(nextGridCell({ row: 0, col: 3 }, 'ArrowRight', has, bounds)).toBeNull();
    expect(nextGridCell({ row: 0, col: 1 }, 'ArrowDown', has, { ...bounds, maxRow: 1 })).toBeNull();
  });
});
