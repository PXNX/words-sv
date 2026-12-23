<!-- The word target as a line of ink: the pen draws it on with every word, up to the flag. -->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import IconPen from '~icons/fluent-emoji-flat/fountain-pen';
  import IconFlag from '~icons/fluent-emoji-flat/triangular-flag';

  let { words, target }: { words: number; target: number } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const part = $derived(Math.min(1, words / target));
</script>

<div class="ruler" class:full={part >= 1}>
  <div
    class="line"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax={target}
    aria-valuenow={Math.min(words, target)}
    aria-valuetext={m.sentence_words({ count: num(words) }, locale)}
    aria-label={m.sentence_target({ target: String(target) }, locale)}
    style:--part={part}
  >
    <span class="ink"></span>
    <span class="flag" aria-hidden="true"><IconFlag /></span>
    <span class="pen" aria-hidden="true"><IconPen /></span>
  </div>
  <span class="count" aria-hidden="true"
    ><b>{num(words)}</b>/{num(target)} <small>{m.channel_words({}, locale)}</small></span
  >
</div>

<style>
  .ruler {
    display: flex;
    align-items: center;
    gap: 0.7rem;
  }
  .line {
    position: relative;
    container-type: inline-size;
    flex: 1;
    height: 1.6rem;
  }
  /* The dashes still to be written. */
  .line::before {
    content: '';
    position: absolute;
    inset-inline: 0 1.2rem;
    inset-block-end: 0.18rem;
    border-block-end: 3px dashed color-mix(in srgb, var(--text-soft) 45%, transparent);
  }
  .ink {
    position: absolute;
    inset-inline: 0 1.2rem;
    inset-block-end: 0.1rem;
    height: 5px;
    border-radius: 999px;
    background: var(--skill-write);
    transform-origin: 0 50%;
    scale: var(--part) 1;
    transition:
      scale 0.3s var(--ease-out),
      background-color 0.2s ease;
  }
  .ink:dir(rtl) {
    transform-origin: 100% 50%;
  }
  .pen,
  .flag {
    position: absolute;
    inset-block-end: 0.2rem;
  }
  .flag {
    inset-inline-end: 0;
  }
  .pen {
    inset-inline-start: 0;
    translate: calc(var(--part) * (100cqi - 2.6rem)) 0;
    transition: translate 0.3s var(--ease-out);
  }
  .pen:dir(rtl) {
    translate: calc(var(--part) * (2.6rem - 100cqi)) 0;
    scale: -1 1;
  }
  .pen :global(svg),
  .flag :global(svg) {
    display: block;
    width: 1.35rem;
    height: 1.35rem;
  }
  .full .ink {
    background: var(--go);
  }
  .full .flag {
    animation: flag-wave 0.6s var(--ease-spring);
  }
  @keyframes flag-wave {
    40% {
      scale: 1.5;
      rotate: 14deg;
    }
  }
  .count {
    flex: none;
    color: var(--text-soft);
    font-size: 0.86rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
  .count b {
    color: var(--color-base-content);
    font-size: 1.1rem;
    font-weight: 900;
  }
  .full .count b {
    color: color-mix(in srgb, var(--go) 80%, var(--color-base-content));
  }
  .count small {
    font-size: 0.78rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .ink,
    .pen {
      transition: none;
    }
    .full .flag {
      animation: none;
    }
  }
</style>
