import { describe, expect, it } from 'vitest';
import { linesToSend, mergeDrawing } from '../src/lib/rooms/drawing.js';
import type { LiveLine } from '../src/lib/scribble/scribble.js';

const line = (...p: number[]): LiveLine => ({ c: '#172a45', s: 4, p });

describe('a drawing on its way to the watchers', () => {
  it('sends nothing when nothing changed', () => {
    expect(linesToSend([], [])).toBeNull();
    expect(linesToSend([line(1, 1)], [line(1, 1)])).toBeNull();
  });

  it('sends the line that grew and the ones after it', () => {
    expect(linesToSend([line(1, 1), line(2, 2)], [line(1, 1), line(2, 2, 3, 3), line(4, 4)])).toEqual({
      from: 1,
      lines: [line(2, 2, 3, 3), line(4, 4)],
    });
  });

  it('turns an undo into a shorter drawing', () => {
    expect(linesToSend([line(1, 1), line(2, 2)], [line(1, 1)])).toEqual({ from: 1, lines: [] });
    expect(mergeDrawing([line(1, 1), line(2, 2)], 1, [])).toEqual([line(1, 1)]);
  });

  it('gives the watchers the same picture, whatever was drawn', () => {
    const steps = [
      [line(1, 1)],
      [line(1, 1, 5, 5)],
      [line(1, 1, 5, 5), line(9, 9)],
      [line(1, 1, 5, 5)],
      [],
      [line(7, 7), line(8, 8)],
    ];
    let sent: LiveLine[] = [];
    let seen: LiveLine[] = [];
    for (const lines of steps) {
      const change = linesToSend(sent, lines)!;
      seen = mergeDrawing(
        seen,
        change.from + change.lines.length,
        change.lines.map((entry, index) => ({ at: change.from + index, line: entry })),
      );
      sent = lines;
      expect(seen).toEqual(lines);
    }
  });
});
