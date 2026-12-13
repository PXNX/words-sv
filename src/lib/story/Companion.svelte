<!--
  A story character keeping the learner company in a game mode: their face follows the round
  (`mood`) and an optional speech bubble carries a short line. Both pop again whenever they change,
  so a right or wrong answer gets a visible reaction.
-->
<script lang="ts">
  import StoryCharacter from './StoryCharacter.svelte';
  import type { CharacterId, Mood } from './stories';

  let {
    id,
    mood = 'neutral',
    line = '',
    size = 'md',
  }: { id: CharacterId; mood?: Mood; line?: string; size?: 'sm' | 'md' } = $props();
</script>

<div class="companion companion-{size}" aria-live="polite">
  {#key mood}<span class="companion-character" aria-hidden="true"><StoryCharacter {id} {mood} /></span>{/key}
  {#if line}{#key line}<p class="companion-bubble">{line}</p>{/key}{/if}
</div>

<style>
  .companion {
    display: flex;
    align-items: flex-end;
    gap: 0.35rem;
  }
  .companion-character {
    display: block;
    flex: none;
    width: 3.3rem;
    height: 4.1rem;
    transform-origin: 50% 100%;
    animation: companion-hop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .companion-sm .companion-character {
    width: 2.5rem;
    height: 3.1rem;
  }
  .companion-character :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .companion-bubble {
    position: relative;
    max-width: 12rem;
    margin: 0 0 1.6rem;
    padding: 0.38rem 0.6rem;
    border: 2px solid #172a45;
    border-radius: 0.9rem 0.9rem 0.9rem 0.25rem;
    background: #fffdf7;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 800;
    line-height: 1.3;
    animation: companion-pop 0.24s cubic-bezier(0.23, 1, 0.32, 1) both;
  }
  .companion-sm .companion-bubble {
    margin-bottom: 1.15rem;
    font-size: 0.8125rem;
  }
  :global(html.dark) .companion-bubble {
    border-color: #0b1626;
    background: #2b4a70;
    color: #fffdf7;
  }
  @keyframes companion-hop {
    0% {
      scale: 1;
    }
    40% {
      scale: 1.06 0.94;
      translate: 0 0;
    }
    70% {
      translate: 0 -0.25rem;
    }
    100% {
      scale: 1;
      translate: 0 0;
    }
  }
  @keyframes companion-pop {
    from {
      opacity: 0;
      transform: translateY(0.25rem) scale(0.92);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .companion-character,
    .companion-bubble {
      animation: none;
    }
  }
</style>
