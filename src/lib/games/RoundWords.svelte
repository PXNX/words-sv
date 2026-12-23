<!--
  The words of a finished round as they are written, with their article: green when they were known,
  amber when they are worth another look.
-->
<script lang="ts">
  import { spokenWord, type Language } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';

  let { entries, language }: { entries: { word: string; clean: boolean }[]; language: string } = $props();
</script>

<ul class="round-words" lang={language} dir={scriptDirection(language as Language)}>
  {#each entries as entry, at (at)}
    <li class:clean={entry.clean} style:--at={at}>{spokenWord(language as Language, entry.word)}</li>
  {/each}
</ul>

<style>
  .round-words {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    padding: 0.25rem 0.7rem;
    border: 2px solid var(--sun);
    border-radius: 999px;
    background: color-mix(in srgb, var(--sun) 20%, var(--surface));
    font-size: 0.875rem;
    font-weight: 800;
    animation: play-pop 0.35s calc(500ms + var(--at) * 70ms) var(--ease-spring) backwards;
  }
  .clean {
    border-color: var(--go);
    background: color-mix(in srgb, var(--go) 18%, var(--surface));
  }
  @media (prefers-reduced-motion: reduce) {
    li {
      animation: none;
    }
  }
</style>
