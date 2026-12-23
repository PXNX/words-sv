<!-- What did not work in this round, shown with its result: sentences as lines, single words as chips. -->
<script lang="ts">
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';

  let { lines, words = false, most = 3 }: { lines: readonly string[]; words?: boolean; most?: number } = $props();
</script>

{#if lines.length}
  <ul class="missed-lines" class:words lang={settings.lang} dir={scriptDirection(settings.lang)}>
    {#each lines.slice(0, most) as line, at (at)}<li>{line}</li>{/each}
  </ul>
{/if}

<style>
  .missed-lines {
    display: grid;
    gap: 0.3rem;
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);
    font-weight: 800;
  }
  .missed-lines li {
    padding: 0.4rem 0.7rem;
    border-radius: 0.7rem;
    background: color-mix(in srgb, var(--sun) 22%, var(--surface));
  }
  .missed-lines.words {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    font-size: 1rem;
  }
  .missed-lines.words li {
    border-radius: 999px;
  }
</style>
