<!-- The picture on top of a reading text: its place, with everybody who appears in it. -->
<script lang="ts">
  import StoryCharacter from './StoryCharacter.svelte';
  import StoryScene from './StoryScene.svelte';
  import type { CharacterId, Mood, SceneId } from './stories.js';

  let { scene, cast, mood = 'neutral' }: { scene: SceneId; cast: readonly CharacterId[]; mood?: Mood } = $props();
  const shown = $derived(cast.slice(0, 4));
</script>

<div class="reading-cover" aria-hidden="true">
  <StoryScene {scene} />
  <div class="cast">
    {#each shown as id, at (id)}<span class:glad={mood === 'happy'} style:--at={at}><StoryCharacter {id} {mood} /></span
      >{/each}
  </div>
</div>

<style>
  .reading-cover {
    position: relative;
    height: clamp(9.5rem, 27vh, 16rem);
    overflow: hidden;
    border-block-end: 3px solid var(--play-line);
  }
  .reading-cover > :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .cast {
    position: absolute;
    inset: auto 0 -0.4rem;
    display: flex;
    justify-content: center;
    gap: 0.2rem;
    height: 74%;
    padding-inline: 0.8rem;
  }
  .cast span {
    flex: 0 1 auto;
    height: 100%;
    min-width: 0;
    aspect-ratio: 120 / 150;
    animation: cast-in 0.55s calc(0.1s + var(--at) * 90ms) var(--ease-spring) backwards;
  }
  .cast span.glad {
    animation: cast-glad 0.6s calc(var(--at) * 110ms) var(--ease-out) 2;
  }
  @keyframes cast-in {
    from {
      translate: 0 70%;
    }
  }
  @keyframes cast-glad {
    40% {
      translate: 0 -9%;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cast span,
    .cast span.glad {
      animation: none;
    }
  }
</style>
