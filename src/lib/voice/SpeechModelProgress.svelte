<script lang="ts">
  import type { Language } from '#lib/data/vocabulary.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { tinyAsrProgress } from './tinyAsrProgress.svelte.js';

  let { language }: { language: Language } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const progress = $derived(tinyAsrProgress[language]);
  const percent = $derived(progress && progress.total > 0 ? Math.round((progress.loaded / progress.total) * 100) : 0);
</script>

{#if progress}
  <p class="speech-model-progress" role="status">
    {m.recognition_downloading({ percent: String(percent) }, locale)}
  </p>
{/if}

<style>
  .speech-model-progress {
    margin: 0.25rem 0;
    font-size: 0.9rem;
    text-align: center;
  }
</style>
