// The drawing on a room's stage travels as changes: only lines that are new or grew are sent, and
// the watchers put them into place by their position (server/_lib/rooms.ts).
import type { LiveLine } from '#lib/scribble/scribble.js';

const same = (a: LiveLine, b: LiveLine) =>
  a.c === b.c &&
  a.s === b.s &&
  a.p.length === b.p.length &&
  a.p[0] === b.p[0] &&
  a.p[1] === b.p[1] &&
  a.p.at(-1) === b.p.at(-1) &&
  a.p.at(-2) === b.p.at(-2);

/** The lines from the first one that differs from what was sent; null when nothing changed. */
export function linesToSend(
  sent: readonly LiveLine[],
  lines: readonly LiveLine[],
): { from: number; lines: LiveLine[] } | null {
  let from = 0;
  while (from < sent.length && from < lines.length && same(sent[from]!, lines[from]!)) from += 1;
  return from === sent.length && from === lines.length ? null : { from, lines: lines.slice(from) };
}

/** The watchers' side: `count` lines, of which the ones in `set` are new. */
export function mergeDrawing(
  lines: readonly LiveLine[],
  count: number,
  set: ReadonlyArray<{ at: number; line: LiveLine }>,
): LiveLine[] {
  const next = lines.slice(0, count);
  for (const { at, line } of set) if (at < count) next[at] = line;
  // A gap would mean a change got lost on the way; what is there is still worth showing.
  return next.filter(Boolean);
}
