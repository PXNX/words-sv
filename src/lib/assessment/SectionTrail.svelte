<!--
  The parts of a mock test as stations on a line: handed-in ones are ticked off, the running one stands
  out and the line behind it fills up. `at` past the last part means everything is handed in.
-->
<script lang="ts">
  import type { MockSection } from './mockTest.js';
  import SectionIcon from './SectionIcon.svelte';
  import IconCheck from '~icons/material-symbols/check-rounded';

  let {
    sections,
    at,
    share = 0,
    name,
    label,
  }: {
    sections: readonly MockSection[];
    at: number;
    /** How much of the running part is answered, 0..1. */
    share?: number;
    name: (section: MockSection) => string;
    label: string;
  } = $props();

  const way = $derived(sections.length > 1 ? Math.min(1, (at + share) / (sections.length - 1)) : 1);
</script>

<div
  class="trail"
  role="progressbar"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={sections.length}
  aria-valuenow={Math.min(at + 1, sections.length)}
  style:--n={sections.length}
  style:--way={way}
>
  <span class="line" aria-hidden="true"><i></i></span>
  {#each sections as section, index (section)}
    <span class="station" class:done={index < at} class:now={index === at} aria-hidden="true">
      <span class="stop"
        ><SectionIcon {section} />{#if index < at}<span class="tick"><IconCheck /></span>{/if}</span
      >
      <b>{name(section)}</b>
    </span>
  {/each}
</div>

<style>
  .trail {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
    width: 100%;
  }
  .line {
    position: absolute;
    inset-block-start: 1.1rem;
    inset-inline: calc(50% / var(--n));
    height: 5px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--color-base-content) 16%, transparent);
    overflow: hidden;
  }
  .line i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--go);
    transform-origin: 0 50%;
    scale: var(--way) 1;
    transition: scale 0.4s var(--ease-out);
  }
  .line i:dir(rtl) {
    transform-origin: 100% 50%;
  }
  .station {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    justify-items: center;
    gap: 0.25rem;
    min-width: 0;
  }
  .stop {
    position: relative;
    display: grid;
    place-items: center;
    width: 2.4rem;
    height: 2.4rem;
    border: 2px solid var(--play-line);
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: var(--surface);
    transition: background-color 0.2s ease;
  }
  .stop > :global(svg) {
    width: 1.35rem;
    height: 1.35rem;
  }
  .now .stop {
    background: var(--sun);
    box-shadow: 0 3px 0 var(--play-line);
    scale: 1.12;
  }
  .done .stop {
    background: color-mix(in srgb, var(--go) 30%, var(--surface));
  }
  .tick {
    position: absolute;
    inset-block-end: -0.25rem;
    inset-inline-end: -0.3rem;
    display: grid;
    padding: 0.06rem;
    border-radius: 50%;
    background: var(--go);
    color: #fffdf7;
    animation: tick-in 0.4s var(--ease-spring) backwards;
  }
  .tick :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  @keyframes tick-in {
    from {
      opacity: 0;
      scale: 2;
    }
  }
  b {
    max-width: 100%;
    color: var(--text-soft);
    font-size: 0.68rem;
    font-weight: 800;
    line-height: 1.15;
    hyphens: auto;
    overflow-wrap: anywhere;
  }
  .now b {
    color: var(--color-base-content);
    font-weight: 900;
  }
  /* On a phone there is room for one name: the running part, in one line. */
  @media (max-width: 479px) {
    b {
      display: none;
    }
    .now b {
      display: block;
      max-width: none;
      font-size: 0.8rem;
      white-space: nowrap;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .line i {
      transition: none;
    }
    .tick {
      animation: none;
    }
  }
</style>
