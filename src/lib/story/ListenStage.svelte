<!--
  The stage a listening story is heard on: everybody who appears in it. Whoever speaks steps
  forward; sound bars run along the bottom while it plays. While a story is still being prepared,
  Lilith strolls across it instead.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from './StoryCharacter.svelte';
  import WalkingLilith from './WalkingLilith.svelte';
  import type { CharacterId } from './stories.js';

  let {
    cast = [],
    speaker = null,
    playing = false,
    waiting = false,
  }: {
    cast?: readonly CharacterId[] | undefined;
    /** Who is speaking right now, where that is known. */
    speaker?: CharacterId | null;
    playing?: boolean;
    waiting?: boolean;
  } = $props();

  const BARS = [0.4, 0.75, 0.5, 1, 0.65, 0.9, 0.45, 0.8, 1, 0.55, 0.85, 0.6, 0.95, 0.5, 0.7, 0.35];
  const shown = $derived(cast.slice(0, 4));
</script>

<div class="listen-stage" class:playing class:waiting aria-hidden={waiting ? undefined : 'true'}>
  {#if waiting}
    <span class="stroll"
      ><WalkingLilith
        from="left"
        label={m.pet_lilith({}, { locale: settings.interfaceLocale })}
        onpet={() => playSoundEffect(settings.sound, 'purr')}
      /></span
    >
  {:else}
    <div class="bars">
      {#each BARS as height, at (at)}<i style:--h={height} style:--at={at}></i>{/each}
    </div>
    <div class="cast">
      {#each shown as id, at (id)}
        <span
          class:speaking={playing && speaker === id}
          class:aside={playing && speaker && speaker !== id}
          style:--at={at}
          ><StoryCharacter {id} mood={speaker === id ? 'happy' : 'neutral'} talking={playing && speaker === id} /></span
        >
      {/each}
    </div>
  {/if}
</div>

<style>
  .listen-stage {
    position: relative;
    display: flex;
    align-items: flex-end;
    flex: 1 1 12rem;
    width: 100%;
    min-height: 9rem;
    overflow: hidden;
    border-block-end: 3px solid var(--play-line);
    background: color-mix(in srgb, var(--skill-hear) 15%, var(--surface));
  }
  .stroll {
    position: absolute;
    inset: auto 0.6rem 0;
    height: 5.5rem;
  }
  .bars {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    height: 34%;
    padding-inline: 0.6rem;
    opacity: 0.55;
  }
  .bars i {
    width: 3.4%;
    height: calc(var(--h) * 100%);
    border-radius: 0.4rem 0.4rem 0 0;
    background: var(--skill-hear);
    scale: 1 0.12;
    transform-origin: 50% 100%;
    transition: scale 0.4s ease;
  }
  .playing .bars i {
    animation: listen-bars calc(0.5s + var(--h) * 0.5s) calc(var(--at) * -110ms) ease-in-out infinite alternate;
  }
  .cast {
    position: absolute;
    inset: auto 0 -0.4rem;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 0.4rem;
    height: min(74%, 17rem);
    padding-inline: 0.8rem;
  }
  .cast span {
    flex: 0 1 auto;
    min-width: 0;
    height: 100%;
    aspect-ratio: 120 / 150;
    transform-origin: 50% 100%;
    transition:
      scale 0.35s var(--ease-spring),
      opacity 0.35s ease;
    animation: listen-cast-in 0.55s calc(var(--at) * 90ms) var(--ease-spring) backwards;
  }
  .cast .speaking {
    scale: 1.1;
  }
  .cast .aside {
    scale: 0.92;
    opacity: 0.75;
  }
  @keyframes listen-bars {
    from {
      scale: 1 0.2;
    }
    to {
      scale: 1 1;
    }
  }
  @keyframes listen-cast-in {
    from {
      translate: 0 70%;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .playing .bars i {
      scale: 1 0.6;
      animation: none;
    }
    .cast span {
      transition: none;
      animation: none;
    }
  }
</style>
