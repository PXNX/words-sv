<script lang="ts">
  import type { Snippet } from 'svelte';
  import { operator } from '#lib/legal/operator.js';

  let {
    title,
    kicker,
    lang = 'en',
    children,
  }: { title: string; kicker: string; lang?: string; children: Snippet } = $props();
</script>

<svelte:head>
  <title>{title} · WordCircle</title>
</svelte:head>

<!-- The legal pages are written in English for every interface language; German law still governs them. -->
<section class="hub-page legal-page" {lang} dir="ltr" aria-label={title}>
  <header class="hub-header">
    <p class="hub-kicker">{kicker}</p>
    <h1 class="hub-title">{title}</h1>
  </header>
  <article class="panel-play legal-article">
    {@render children()}
    <p class="legal-updated" lang="en">Last updated: {operator.updated}</p>
  </article>
  <nav class="legal-nav" aria-label="Legal" lang="en">
    <a href="/imprint">Legal notice</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/withdrawal"
      >Withdrawal</a
    >
  </nav>
</section>

<style>
  .legal-page {
    --hub-max: 48rem;
    display: grid;
    align-content: start;
    gap: var(--layout-gap);
  }
  .legal-article {
    padding: clamp(1rem, 3.2vw, 1.5rem);
  }
  .legal-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
    font-size: 0.84rem;
    font-weight: 800;
  }
  .legal-nav a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: var(--color-base-content);
    opacity: 0.75;
  }
  .legal-nav a:hover {
    opacity: 1;
    text-decoration: underline;
  }
  .legal-page :global(h2) {
    margin: 1.1rem 0 0.35rem;
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.2;
  }
  .legal-page :global(h2:first-child) {
    margin-top: 0;
  }
  .legal-page :global(h3) {
    margin: 0.8rem 0 0.25rem;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .legal-page :global(p),
  .legal-page :global(li),
  .legal-page :global(address) {
    margin: 0 0 0.45rem;
    color: color-mix(in srgb, var(--color-base-content) 80%, transparent);
    font-size: 0.9rem;
    font-style: normal;
    font-weight: 600;
    line-height: 1.55;
  }
  .legal-page :global(ul) {
    margin: 0 0 0.45rem;
    padding-inline-start: 1.1rem;
    list-style: disc;
  }
  .legal-page :global(a) {
    color: var(--color-accent);
    font-weight: 800;
  }
  .legal-updated {
    margin-top: 1rem !important;
    font-size: 0.8125rem !important;
    opacity: 0.7;
  }
</style>
