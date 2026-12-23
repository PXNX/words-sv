/*
 * Markdown to HTML for the /docs pages, at build time only: the routes are prerendered, so the
 * renderer never reaches the browser bundle.
 */
import { marked } from 'marked';

export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false, gfm: true }) as string;
}
