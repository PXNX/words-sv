<!--
  The studio for everything said out loud: the round's score on top, somebody at the desk who says the
  line in a speech bubble, and the controls on the desk in front of them. It always fills the screen,
  so the person grows and shrinks with it. `scenery` replaces the studio wall (the listening lab puts
  its noisy places there), `result` takes over the whole stage when the round is over.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import RunHud from '#lib/play/RunHud.svelte';
  import type { PlayRun } from '#lib/play/run.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { CharacterId, Mood } from '#lib/story/stories.js';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import VoiceStudio from './VoiceStudio.svelte';

  let {
    label,
    title = label,
    level,
    accent,
    run,
    done,
    total,
    who,
    mood = 'neutral',
    talking = false,
    live = false,
    cheer = 0,
    scenery,
    bubble,
    beside,
    deck,
    result,
  }: {
    label: string;
    /** The short name in the top line, when the label is longer. */
    title?: string;
    level: string;
    accent: 'speak' | 'hear';
    run: PlayRun;
    done: number;
    total: number;
    who: CharacterId;
    mood?: Mood;
    talking?: boolean;
    /** The microphone is on: the studio's lamp glows and the person listens. */
    live?: boolean;
    /** Changes with every success; the person at the desk hops for each one. */
    cheer?: number;
    scenery?: Snippet;
    bubble: Snippet;
    /** Between the bubble and the desk, next to the person. */
    beside?: Snippet;
    deck: Snippet;
    result?: Snippet | undefined;
  } = $props();
</script>

<section class="oral" class:placed={scenery} data-accent={accent} aria-label={label}>
  {#if !scenery}<VoiceStudio {accent} active={live} />{/if}
  <h1 class="sr-only">{label}</h1>
  <div class="oral-stage">
    {#if scenery}<div class="oral-scenery" aria-hidden="true">{@render scenery()}</div>{/if}
    <header class="oral-top">
      <p class="oral-name"><span>{title} · {level}</span></p>
      {#if !result}<RunHud {run} {done} {total} />{/if}
    </header>
    {#if result}
      <div class="oral-end">{@render result()}</div>
    {:else}
      <div class="oral-bubble">{@render bubble()}</div>
      <div class="oral-floor">
        {#if !scenery && !beside}<span class="oral-lamp" class:on={live} aria-hidden="true"><IconMic /></span>{/if}
        {@render beside?.()}
        <!-- Sound leaves their mouth while they talk; while the learner talks, they are all ears. -->
        <span class="oral-who" class:talking class:live aria-hidden="true">
          {#key cheer}<span class="oral-hop" class:cheer={cheer > 0}
              ><StoryCharacter id={who} mood={live ? 'curious' : mood} {talking} /></span
            >{/key}
          <i></i><i></i><i></i>
        </span>
      </div>
    {/if}
  </div>
  {#if !result}<div class="oral-deck">{@render deck()}</div>{/if}
</section>

<style>
  .oral {
    --oral-accent: var(--skill-speak);
    position: relative;
    isolation: isolate;
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    width: 100%;
    min-height: 0;
    overflow: hidden auto;
    background: color-mix(in srgb, var(--oral-accent) 15%, var(--surface-2));
  }
  .oral[data-accent='hear'] {
    --oral-accent: var(--skill-hear);
  }
  .oral > :global(.voice-studio) {
    z-index: -1;
  }
  .oral-stage {
    position: relative;
    isolation: isolate;
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
  }
  /* Tucked a little under the desk, whose corners are round. */
  .oral-scenery {
    position: absolute;
    z-index: -1;
    inset: 0 0 -1.8rem;
    overflow: hidden;
  }
  .placed .oral-name span {
    padding: 0.35rem 0.8rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--surface);
  }
  .oral-top {
    display: grid;
    gap: 0.45rem;
    padding: 0.62rem 0.9rem 0;
  }
  /* In line with the home button at the start and the settings at the end. */
  .oral-name {
    display: grid;
    place-content: center;
    min-height: 2.2rem;
    margin: 0;
    padding-inline: 2.9rem;
    color: var(--text);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.1em;
    text-align: center;
    text-transform: uppercase;
  }
  .oral-bubble {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    width: min(100% - 1.8rem, 34rem);
    margin: 0.9rem auto 0;
    padding: clamp(0.8rem, 3.4vw, 1.2rem) clamp(0.9rem, 4vw, 1.5rem);
    border: 2px solid var(--play-line);
    border-radius: 1.5rem 1.3rem 1.6rem 1.25rem;
    background: var(--surface);
    box-shadow: 3px 4px 0 var(--play-line);
    color: var(--text);
    text-align: center;
  }
  .oral-bubble::after {
    content: '';
    position: absolute;
    z-index: 1;
    inset-block-end: -0.68rem;
    inset-inline-start: calc(50% - 0.6rem);
    width: 1.2rem;
    height: 1.2rem;
    border: solid var(--play-line);
    border-width: 0 2px 2px 0;
    border-radius: 0 0 0.25rem;
    background: var(--surface);
    rotate: 45deg;
  }
  .oral-floor {
    position: relative;
    display: grid;
    flex: 1 1 0;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    place-items: end center;
    min-height: 8rem;
    padding-block-start: 1rem;
  }
  .oral-who {
    position: relative;
    grid-area: 1 / 1;
    display: block;
    height: 100%;
    max-height: 21rem;
    aspect-ratio: 120 / 150;
    margin-block-end: -0.3rem;
  }
  .oral-hop {
    display: block;
    width: 100%;
    height: 100%;
    transform-origin: 50% 100%;
  }
  .oral-hop.cheer {
    animation: oral-hop 0.6s var(--ease-out);
  }
  .oral-who i {
    position: absolute;
    inset-block-start: 26%;
    inset-inline-start: 50%;
    width: 46%;
    height: 40%;
    border-inline-end: 4px solid var(--oral-accent);
    border-radius: 50%;
    opacity: 0;
  }
  .oral-who.talking i {
    animation: oral-sound 1.1s calc(var(--n) * 0.18s) ease-out infinite;
  }
  .oral-who i:nth-of-type(1) {
    --n: 0;
  }
  .oral-who i:nth-of-type(2) {
    --n: 1;
    inset-inline-start: 60%;
  }
  .oral-who i:nth-of-type(3) {
    --n: 2;
    inset-inline-start: 70%;
  }
  /* The lamp by the studio door: on while the microphone is. */
  .oral-lamp {
    position: absolute;
    inset-block-start: 1.6rem;
    inset-inline-end: clamp(1rem, 9%, 4rem);
    display: grid;
    place-items: center;
    width: 2.6rem;
    height: 2.6rem;
    border: 2px solid var(--play-line);
    border-radius: 0.8rem;
    background: var(--surface-2);
    color: var(--text-soft);
    transition:
      background 0.25s ease,
      color 0.25s ease;
  }
  .oral-lamp.on {
    background: var(--no);
    color: #fffdf7;
    box-shadow: 0 0 1.6rem color-mix(in srgb, var(--no) 70%, transparent);
    animation: oral-lamp 1.1s ease-in-out infinite alternate;
  }
  .oral-lamp :global(svg) {
    width: 1.4rem;
    height: 1.4rem;
  }
  .oral-deck {
    position: relative;
    z-index: 1;
    display: grid;
    gap: 0.6rem;
    justify-items: center;
    padding: 0.9rem 1rem calc(1rem + env(safe-area-inset-bottom, 0px));
    border-block-start: 3px solid var(--play-line);
    border-radius: 1.8rem 1.8rem 0 0;
    background: var(--surface);
    color: var(--text);
  }
  .oral-end {
    display: grid;
    flex: 1 1 auto;
    align-content: center;
    padding: 0.8rem 0.9rem 1.2rem;
  }
  @keyframes oral-hop {
    30% {
      translate: 0 -12%;
      scale: 0.97 1.04;
    }
    62% {
      translate: 0 0;
      scale: 1.05 0.95;
    }
  }
  @keyframes oral-sound {
    0% {
      opacity: 0;
      scale: 0.7;
    }
    35% {
      opacity: 0.8;
    }
    100% {
      opacity: 0;
      scale: 1.15;
    }
  }
  @keyframes oral-lamp {
    to {
      box-shadow: 0 0 0.5rem color-mix(in srgb, var(--no) 40%, transparent);
    }
  }
  /* A short phone keeps the person small instead of pushing the controls off the screen. */
  @media (max-height: 700px) {
    .oral-top {
      gap: 0.2rem;
    }
    .oral-bubble {
      margin-block-start: 0.6rem;
      padding-block: 0.65rem;
    }
    .oral-floor {
      min-height: 6rem;
      padding-block-start: 0.8rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .oral-hop.cheer,
    .oral-lamp.on {
      animation: none;
    }
    .oral-who.talking i {
      opacity: 0.6;
      animation: none;
    }
    .oral-lamp {
      transition: none;
    }
  }
</style>
