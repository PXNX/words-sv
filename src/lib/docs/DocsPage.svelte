<!--
  One documentation page under /docs, rendered from the repository's markdown at build time
  (render.ts). The text is English like the docs themselves; the chrome around it follows the
  interface language.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { docs } from './docs.js';

  let {
    title,
    summary = '',
    slug = null,
    children,
  }: { title: string; summary?: string; slug?: string | null; children: Snippet } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<svelte:head>
  <title>{title} · WordCircle</title>
</svelte:head>

<section class="hub-page docs-page" aria-label={title}>
  <header class="hub-header">
    <p class="hub-kicker">{m.docs_title({}, locale)}</p>
    <h1 class="hub-title">{title}</h1>
    {#if summary}
      <p class="hub-lead">{summary}</p>
    {/if}
  </header>
  <article class="panel-play docs-article" lang="en" dir="ltr">
    {@render children()}
  </article>
  <nav class="docs-nav" aria-label={m.docs_title({}, locale)}>
    {#each docs as doc (doc.slug)}
      <a href={`/docs/${doc.slug}`} aria-current={doc.slug === slug ? 'page' : undefined}>{doc.title}</a>
    {/each}
    {#if slug}
      <a href="/docs">{m.docs_back({}, locale)}</a>
    {/if}
  </nav>
</section>

<style>
  .docs-page {
    --hub-max: 52rem;
    display: grid;
    align-content: start;
    gap: var(--layout-gap);
  }
  .docs-article {
    padding: clamp(1rem, 3.2vw, 1.5rem);
    font-size: 0.95rem;
    line-height: 1.6;
  }
  .docs-article :global(h1) {
    margin: 0 0 0.6rem;
    font-family: 'DM Serif Display', serif;
    font-size: 1.3rem;
    font-weight: 400;
    line-height: 1.15;
  }
  .docs-article :global(h2) {
    margin: 1.1rem 0 0.35rem;
    font-family: 'DM Serif Display', serif;
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.2;
  }
  .docs-article :global(h3) {
    margin: 0.8rem 0 0.25rem;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .docs-article :global(p),
  .docs-article :global(li) {
    margin: 0 0 0.45rem;
    color: color-mix(in srgb, var(--color-base-content) 80%, transparent);
    font-weight: 600;
  }
  .docs-article :global(ul),
  .docs-article :global(ol) {
    margin: 0 0 0.45rem;
    padding-inline-start: 1.1rem;
  }
  .docs-article :global(ul) {
    list-style: disc;
  }
  .docs-article :global(ol) {
    list-style: decimal;
  }
  .docs-article :global(a) {
    color: var(--color-accent);
    font-weight: 800;
  }
  .docs-article :global(code) {
    padding: 0 0.2em;
    border-radius: 0.25rem;
    background: color-mix(in srgb, var(--color-base-content) 8%, transparent);
    font-size: 0.85em;
  }
  .docs-article :global(pre) {
    margin: 0 0 0.6rem;
    padding: 0.6rem;
    overflow-x: auto;
    border-radius: 0.5rem;
    background: color-mix(in srgb, var(--color-base-content) 8%, transparent);
  }
  .docs-article :global(pre code) {
    padding: 0;
    background: none;
  }
  .docs-article :global(table) {
    display: block;
    margin: 0 0 0.6rem;
    overflow-x: auto;
    border-collapse: collapse;
    font-size: 0.8rem;
  }
  .docs-article :global(th),
  .docs-article :global(td) {
    padding: 0.25rem 0.45rem;
    border: 1px solid color-mix(in srgb, var(--color-base-content) 15%, transparent);
    text-align: start;
    vertical-align: top;
  }
  .docs-article :global(th) {
    font-weight: 900;
  }
  .docs-article :global(blockquote) {
    margin: 0 0 0.6rem;
    padding-inline-start: 0.7rem;
    border-inline-start: 3px solid color-mix(in srgb, var(--color-base-content) 20%, transparent);
    opacity: 0.85;
  }
  .docs-nav {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 0.4rem 0.75rem;
    margin-top: 0;
    font-size: 0.84rem;
    font-weight: 800;
  }
  .docs-nav a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: var(--color-base-content);
    opacity: 0.75;
  }
  .docs-nav a[aria-current='page'] {
    color: var(--color-accent);
    opacity: 1;
  }
</style>
