import { error } from '@sveltejs/kit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { docs, docBySlug } from '#lib/docs/docs.js';
import { renderMarkdown } from '#lib/docs/render.js';

export const prerender = true;

export function entries() {
  return docs.map(({ slug }) => ({ slug }));
}

export function load({ params }: { params: { slug: string } }) {
  const doc = docBySlug(params.slug);
  if (!doc) error(404);
  // The docs/ folder of the project root: runs at build time, where the root is the cwd.
  const markdown = readFileSync(join(process.cwd(), 'docs', doc.file), 'utf8');
  // The page shows the title itself, so the document's own first heading goes.
  const body = markdown.replace(/^# .*\n+/, '');
  return { title: doc.title, summary: doc.summary, slug: doc.slug, html: renderMarkdown(body) };
}
