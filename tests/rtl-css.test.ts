// Persian and Arabic run the interface right to left (`dir` on <html>), so spacing, borders and text
// alignment use logical properties (start/end) instead of left/right. Decorative absolute positions
// (left: 50% for centring, confetti) are left alone, and so are centred shapes on such lines; see docs/rtl.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', 'src');
const PHYSICAL = [
  /text-align:\s*(?:left|right)/u,
  /(?:margin|padding|border)-(?:left|right)\b/u,
  /class="[^"]*\b(?:ml|mr|pl|pr)-[\d[]/u,
];

function svelteFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === 'paraglide') return [];
    if (statSync(path).isDirectory()) return svelteFiles(path);
    return name.endsWith('.svelte') ? [path] : [];
  });
}

// A CSS rule that centres a decorative shape (left: 50% with translateX(-50%)) keeps physical
// edges on purpose - its borders draw the shape, not the reading direction (docs/rtl.md). The rule
// is exempt as a whole, not line by line, so formatting it across several lines changes nothing.
function centredRuleLines(source: string): Set<number> {
  const exempt = new Set<number>();
  for (const match of source.matchAll(/\{[^{}]*\}/gsu)) {
    const block = match[0];
    if (!/left:\s*50%/u.test(block)) continue;
    const first = source.slice(0, match.index ?? 0).split('\n').length;
    const last = first + block.split('\n').length - 1;
    for (let line = first; line <= last; line += 1) exempt.add(line);
  }
  return exempt;
}

describe('right-to-left layout', () => {
  it('uses logical properties for text alignment, spacing and borders', () => {
    const offenders = svelteFiles(ROOT).flatMap((file) => {
      const source = readFileSync(file, 'utf8');
      const exempt = centredRuleLines(source);
      return source
        .split('\n')
        .flatMap((line, index) =>
          !exempt.has(index + 1) && !/left:\s*50%/u.test(line) && PHYSICAL.some((pattern) => pattern.test(line))
            ? [`${file.slice(ROOT.length + 1)}:${index + 1}`]
            : [],
        );
    });
    expect(offenders).toEqual([]);
  });
});
