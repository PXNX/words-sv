import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { docs, docBySlug } from '../src/lib/docs/docs';
import { renderMarkdown } from '../src/lib/docs/render';

describe('documentation pages', () => {
  it('lists each page once, with a file that exists', () => {
    expect(new Set(docs.map((doc) => doc.slug)).size).toBe(docs.length);
    for (const doc of docs) expect(existsSync(new URL(`../docs/${doc.file}`, import.meta.url))).toBe(true);
  });

  it('keeps internal notes out', () => {
    const files = docs.map((doc) => doc.file);
    expect(files).not.toContain('deploy.md');
    expect(files.some((file) => file.startsWith('agents'))).toBe(false);
  });

  it('renders markdown, tables and code', () => {
    const html = renderMarkdown('# Title\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n`code`\n');
    expect(html).toContain('<h1');
    expect(html).toContain('<table>');
    expect(html).toContain('<code>code</code>');
  });

  it('answers an unknown page with a 404', () => {
    expect(docBySlug('voice-engines')).toBeDefined();
    expect(docBySlug('nope')).toBeUndefined();
  });
});
