/*
 * Arrow-key movement for a single-choice row (chips, radio-like buttons): left/right step and wrap,
 * up/down step the other way, and the horizontal keys follow the reading direction in a
 * right-to-left interface. Pure, shared by every such row and tested once.
 */
/**
 * Where an arrow key moves a single-choice row (like a native radio group): left/right step and
 * wrap, up/down step the other way, and the horizontal keys follow the reading direction in a
 * right-to-left interface. Returns null for other keys or an empty row.
 */
export function radioStep(index: number, key: string, count: number, rtl = false): number | null {
  if (count <= 0) return null;
  const horizontal = key === 'ArrowRight' ? (rtl ? -1 : 1) : key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
  const vertical = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0;
  const step = horizontal || vertical;
  if (!step) return null;
  return (Math.max(0, index) + step + count) % count;
}
