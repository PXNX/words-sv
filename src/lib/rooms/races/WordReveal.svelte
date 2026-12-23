<!-- The word that was just played with its article and meaning: the moment in a race where something is learnt. -->
<script lang="ts">
  import { spokenWord, wordDefinitions, type Language } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  let { word, language, right }: { word: string; language: Language; right: boolean } = $props();

  const definition = $derived(wordDefinitions[language][word] ?? '');
</script>

<div class="reveal note-play" class:right role="status" lang={language} dir={scriptDirection(language)}>
  <span class="reveal-mark" aria-hidden="true"
    >{#if right}<IconCheck />{:else}<IconClose />{/if}</span
  >
  <span class="reveal-text"
    ><b>{spokenWord(language, word)}</b>{#if definition}<span>{definition}</span>{/if}</span
  >
</div>

<style>
  .reveal {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    width: min(100%, 26rem);
    padding: 0.5rem 0.8rem;
    color: var(--text);
    animation: reveal-in 0.32s var(--ease-spring);
  }
  .reveal-mark {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.7rem;
    height: 1.7rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: var(--no);
    color: #fffdf7;
  }
  .right .reveal-mark {
    background: var(--go);
  }
  .reveal-text {
    display: grid;
    min-width: 0;
    line-height: 1.25;
  }
  .reveal-text b {
    font-family: var(--font-display);
    font-size: 1.25rem;
    font-weight: 400;
  }
  .reveal-text span {
    font-size: var(--text-xs);
    font-weight: 700;
  }
  @keyframes reveal-in {
    from {
      opacity: 0;
      translate: 0 0.7rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .reveal {
      animation: none;
    }
  }
</style>
