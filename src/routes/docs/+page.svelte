<script lang="ts">
  import DocsPage from '#lib/docs/DocsPage.svelte';
  import { docs } from '#lib/docs/docs.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<DocsPage title={m.docs_title({}, locale)} summary={m.docs_lead({}, locale)}>
  <ul class="docs-index">
    {#each docs as doc (doc.slug)}
      <li>
        <a href={`/docs/${doc.slug}`}>{doc.title}</a> - {doc.summary}
      </li>
    {/each}
  </ul>
</DocsPage>

<style>
  .docs-index {
    margin: 0;
    padding-inline-start: 1.1rem;
    list-style: disc;
  }
  .docs-index li {
    margin-bottom: 0.5rem;
  }
</style>
