<!--
  Where the sentence is said, how loud it is there and who says it: the places as pictures, the noise
  as a slider and the accent as a small choice next to it.
-->
<script lang="ts">
  import type { Component } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { NOISE_ENVS, type AccentProfile, type NoiseKind } from './listeningLab.js';
  import IconLibrary from '~icons/fluent-emoji-flat/books';
  import IconCafe from '~icons/fluent-emoji-flat/hot-beverage';
  import IconAirport from '~icons/fluent-emoji-flat/airplane';
  import IconStation from '~icons/fluent-emoji-flat/locomotive';
  import IconSite from '~icons/fluent-emoji-flat/building-construction';
  import IconQuiet from '~icons/material-symbols/volume-down-rounded';
  import IconLoud from '~icons/material-symbols/volume-up-rounded';

  let {
    place = $bindable(),
    noise = $bindable(),
    accentId = $bindable(),
    accents,
  }: { place: NoiseKind; noise: number; accentId: string; accents: AccentProfile[] } = $props();

  const icons: Record<NoiseKind, Component> = {
    clean: IconLibrary,
    cafe: IconCafe,
    airport: IconAirport,
    train: IconStation,
    construction: IconSite,
  };
  const locale = $derived({ locale: settings.interfaceLocale });
  const text = (obj: { de: string; en: string }) => (settings.interfaceLocale === 'de' ? obj.de : obj.en);
</script>

<fieldset class="places">
  <legend class="sr-only">{m.listening_lab_noise({}, locale)}</legend>
  {#each NOISE_ENVS as env (env.id)}
    {@const Icon = icons[env.id]}
    <label class="place" class:on={place === env.id} title={text(env.description)}>
      <input type="radio" name="lab-place" value={env.id} bind:group={place} />
      <Icon aria-hidden="true" />
      <span class:sr-only={place !== env.id}>{text(env.label)}</span>
    </label>
  {/each}
</fieldset>
<div class="tuning">
  <label class="noise" class:off={place === 'clean'}>
    <span class="sr-only">{m.listening_lab_volume({}, locale)}</span>
    <IconQuiet aria-hidden="true" />
    <input
      type="range"
      min="0"
      max="100"
      bind:value={noise}
      disabled={place === 'clean'}
      style:--filled="{place === 'clean' ? 0 : noise}%"
    />
    <IconLoud aria-hidden="true" />
  </label>
  {#if accents.length}
    <label class="accent">
      <span class="sr-only">{m.listening_lab_accent({}, locale)}</span>
      <select bind:value={accentId}>
        {#each accents as accent (accent.id)}<option value={accent.id}>{text(accent.label)}</option>{/each}
      </select>
    </label>
  {/if}
</div>

<style>
  .places {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    width: 100%;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .place {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-width: 2.7rem;
    height: 2.7rem;
    padding-inline: 0.5rem;
    border: 2px solid var(--line);
    border-radius: 999px;
    background: var(--surface-2);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.1;
    cursor: pointer;
    transition:
      translate 0.2s var(--ease-spring),
      background 0.2s ease;
  }
  .place.on {
    border-color: var(--play-line);
    background: color-mix(in srgb, var(--sun) 40%, var(--surface));
    box-shadow: 0 3px 0 var(--play-line);
    translate: 0 -2px;
  }
  .place input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  .place:has(:focus-visible) {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
  }
  .place :global(svg) {
    flex: none;
    width: 1.5rem;
    height: 1.5rem;
  }
  .place.on :global(svg) {
    animation: place-in 0.45s var(--ease-spring);
  }
  .tuning {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    width: min(100%, 26rem);
  }
  .noise {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
    color: var(--text-soft);
  }
  .noise.off {
    opacity: 0.45;
  }
  .noise :global(svg) {
    flex: none;
    width: 1.15rem;
    height: 1.15rem;
  }
  .noise input {
    flex: 1;
    min-width: 0;
    height: 1.9rem;
    margin: 0;
    appearance: none;
    background: none;
    cursor: pointer;
  }
  .noise input::-webkit-slider-runnable-track {
    height: 0.6rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: linear-gradient(to right, var(--oral-accent) var(--filled), var(--surface-2) var(--filled));
  }
  .noise:dir(rtl) input::-webkit-slider-runnable-track {
    background: linear-gradient(to left, var(--oral-accent) var(--filled), var(--surface-2) var(--filled));
  }
  .noise input::-moz-range-track {
    height: 0.35rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--surface-2);
  }
  .noise input::-moz-range-progress {
    height: 0.35rem;
    border-radius: 999px;
    background: var(--oral-accent);
  }
  .noise input::-webkit-slider-thumb {
    width: 1.35rem;
    height: 1.35rem;
    margin-block-start: -0.5rem;
    appearance: none;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    background: var(--sun);
  }
  .noise input::-moz-range-thumb {
    width: 1.1rem;
    height: 1.1rem;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    background: var(--sun);
  }
  .noise input:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 2px;
  }
  .accent {
    flex: 0 1 auto;
    min-width: 0;
  }
  .accent select {
    max-width: 11rem;
    width: 100%;
    padding: 0.35rem 0.6rem;
    border: 2px solid var(--line);
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--text);
    font: inherit;
    font-size: var(--text-xs);
    font-weight: 800;
    text-overflow: ellipsis;
  }
  @keyframes place-in {
    from {
      rotate: -14deg;
      scale: 0.7;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .place {
      transition: none;
    }
    .place.on :global(svg) {
      animation: none;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .place {
      min-width: 2.75rem;
      height: 2.75rem;
    }
    .noise {
      min-height: 2.75rem;
    }
    .noise input {
      height: 2.75rem;
    }
    .accent select {
      min-height: 2.75rem;
    }
  }
</style>
