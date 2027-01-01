/*
 * Markdown to HTML for the /docs pages, at build time only: the routes are prerendered, so the
 * renderer never reaches the browser bundle.
 */
export function renderMarkdown(markdown: string): string {
  return Bun.markdown.html(markdown);
}
