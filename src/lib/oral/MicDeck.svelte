<!--
  The three controls of a speaking exercise: hear it, say it, go on. The microphone in the middle is
  the big one, with the level bars around it; once the line is done, going on turns green.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import WaveMeter from './WaveMeter.svelte';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconMicOff from '~icons/material-symbols/mic-off-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import IconSkipNext from '~icons/material-symbols/skip-next-rounded';

  let {
    supported,
    listening,
    tone,
    ready = false,
    canHear = true,
    onlisten,
    onmic,
    onnext,
    names = {},
  }: {
    supported: boolean;
    listening: boolean;
    tone: 'idle' | 'live' | 'good' | 'close' | 'retry';
    /** The line is done: the way on is the next thing to press. */
    ready?: boolean;
    canHear?: boolean;
    onlisten: () => void;
    onmic: () => void;
    onnext: () => void;
    /** The mode's own words for the controls, where they differ from the usual ones. */
    names?: { listen?: string; mic?: string; next?: string };
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<div class="mic-deck">
  <button type="button" class="side" onclick={onlisten} disabled={!canHear} aria-label={names.listen}>
    <span class="btn-play btn-play-round"><IconVolume aria-hidden="true" /></span>{m.shadowing_listen({}, locale)}
  </button>
  <span class="mic-place">
    <WaveMeter active={listening} {tone} bars={4} />
    {#if supported}
      <button
        type="button"
        class="mic"
        class:live={listening}
        class:quiet={ready}
        onclick={onmic}
        aria-pressed={listening}
        aria-label={names.mic ?? (listening ? m.shadowing_stop({}, locale) : m.shadowing_speak({}, locale))}
      >
        {#if listening}<IconStop aria-hidden="true" />{:else}<IconMic aria-hidden="true" />{/if}
      </button>
    {:else}
      <span class="mic off" aria-hidden="true"><IconMicOff /></span>
    {/if}
    <WaveMeter active={listening} {tone} bars={4} />
  </span>
  <button type="button" class="side" class:ready onclick={onnext} aria-label={names.next}>
    <span class="btn-play btn-play-round" class:btn-play-go={ready}
      ><IconSkipNext aria-hidden="true" class="rtl:rotate-180" /></span
    >{m.shadowing_next({}, locale)}
  </button>
</div>

<style>
  .mic-deck {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 0.4rem;
    width: min(100%, 30rem);
  }
  .side {
    display: grid;
    justify-items: center;
    gap: 0.4rem;
    padding: 0.2rem;
    border: 0;
    background: none;
    color: var(--text);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.15;
    cursor: pointer;
  }
  .side .btn-play {
    width: 3.1rem;
    height: 3.1rem;
  }
  .side .btn-play :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }
  .side:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .side.ready .btn-play {
    animation: side-nudge 1.3s ease-in-out infinite;
  }
  .side:active:not(:disabled) .btn-play {
    scale: 0.93;
  }
  .mic-place {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
  }
  .mic-place :global(.wave-meter) {
    --wave-accent: var(--oral-accent);
  }
  .mic {
    display: grid;
    place-items: center;
    width: 5.4rem;
    height: 5.4rem;
    padding: 0;
    border: 3px solid var(--play-line);
    border-radius: 48% 52% 50% 50% / 52% 48% 50% 50%;
    background: var(--sun);
    box-shadow: 0 5px 0 var(--play-line);
    color: #172a45;
    cursor: pointer;
    transition:
      translate 0.16s var(--ease-spring),
      box-shadow 0.16s ease,
      background 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .mic :global(svg) {
    width: 2.5rem;
    height: 2.5rem;
  }
  .mic.quiet {
    background: var(--surface-2);
    color: var(--text);
  }
  .mic:active:not(.off) {
    translate: 0 4px;
    box-shadow: 0 1px 0 var(--play-line);
  }
  .mic:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 5px;
  }
  .mic.live {
    background: var(--no);
    color: #fffdf7;
    animation: mic-live 1.2s ease-out infinite;
  }
  .mic.off {
    background: var(--surface-2);
    box-shadow: none;
    color: var(--text-soft);
    cursor: default;
  }
  @keyframes mic-live {
    from {
      outline: 0 solid color-mix(in srgb, var(--no) 55%, transparent);
    }
    to {
      outline: 1.3rem solid transparent;
    }
  }
  @keyframes side-nudge {
    50% {
      translate: 0.2rem 0;
      scale: 1.08;
    }
  }
  @media (max-height: 700px) {
    .mic {
      width: 4.5rem;
      height: 4.5rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .side.ready .btn-play,
    .mic.live {
      animation: none;
    }
    .mic {
      transition: none;
    }
  }
</style>
