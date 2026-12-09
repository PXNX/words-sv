<!--
  A segmented choice (level, theme, voice model) with a pill that slides to the chosen option.
  Radio semantics for screen readers; arrow keys move the choice.
-->
<script lang="ts" generics="T extends string">
  import type { Snippet } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';

  let { value, options, label, onchange, optionIcon, pending = null }: {
    value: T;
    options: ReadonlyArray<{ value: T; label: string }>;
    label: string;
    onchange: (value: T) => void;
    optionIcon?: Snippet<[T]>;
    /** The choice being loaded: its option shows a spinner and a turning ring until it applies. */
    pending?: T | null;
  } = $props();

  const index = $derived(Math.max(0, options.findIndex((option) => option.value === value)));
  function choose(next: T) {
    if (next === value) return;
    haptic('tap');
    onchange(next);
  }
  function onkeydown(event: KeyboardEvent) {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl' && (event.key === 'ArrowRight' || event.key === 'ArrowLeft');
    const next = options[(index + (rtl ? -step : step) + options.length) % options.length];
    if (next) choose(next.value);
  }
</script>

<div class="segmented" role="radiogroup" aria-label={label} aria-busy={pending !== null} style:--count={options.length} style:--index={index} tabindex="-1" {onkeydown}>
  <span class="segmented-pill" aria-hidden="true"></span>
  {#each options as option (option.value)}
    <button type="button" role="radio" aria-checked={option.value === value} tabindex={option.value === value ? 0 : -1} class:chosen={option.value === value} class:pending={pending === option.value} onclick={() => choose(option.value)}>
      {#if pending === option.value}<span class="segmented-spinner" aria-hidden="true"></span>{/if}{#if optionIcon}{@render optionIcon(option.value)}{/if}{option.label}
    </button>
  {/each}
</div>

<style>
  .segmented { position:relative;display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));padding:2px;border:2px solid var(--play-line,#172a45);border-radius:999px;background:#fffdf7;box-shadow:2px 2px 0 var(--play-line,#172a45);isolation:isolate; }
  :global(html.dark) .segmented { border-color:rgba(255,253,247,.45);background:#213a5d; }
  .segmented-pill { position:absolute;z-index:-1;inset-block:2px;inset-inline-start:2px;width:calc((100% - 4px) / var(--count));border-radius:999px;background:#172a45;translate:calc(var(--index) * 100%) 0;transition:translate .32s cubic-bezier(.34,1.4,.64,1); }
  :global([dir='rtl']) .segmented-pill { translate:calc(var(--index) * -100%) 0; }
  :global(html.dark) .segmented-pill { background:#e6a527; }
  .segmented button { display:inline-flex;align-items:center;justify-content:center;gap:.25rem;min-height:1.75rem;min-width:0;padding:.2rem .4rem;border:0;border-radius:999px;background:none;color:color-mix(in srgb,currentColor 65%,transparent);font:inherit;font-size:.84rem;font-weight:900;line-height:1.1;text-align:center;overflow-wrap:anywhere;cursor:pointer;transition:color .25s,scale .15s; }
  .segmented button:active { scale:.94; }
  .segmented button.chosen { color:#fffdf7; }
  :global(html.dark) .segmented button.chosen { color:#172a45; }
  .segmented button:focus-visible { outline:2px dashed #e6a527;outline-offset:2px; }
  .segmented button :global(svg) { width:.8rem;height:.8rem; }
  .segmented-spinner { flex:none;width:.8rem;height:.8rem;border:2px solid color-mix(in srgb,currentColor 30%,transparent);border-top-color:currentColor;border-radius:50%;animation:segmented-spin .7s linear infinite; }
  @keyframes segmented-spin { to { rotate:360deg; } }
  /* A turning gold ring around the option that is loading, so the wait is visible at a glance. */
  .segmented button.pending { position:relative; }
  .segmented button.pending::after { content:'';position:absolute;inset:-2px;border-radius:999px;padding:2px;background:conic-gradient(from 0deg,transparent 0 62%,#e6a527 82%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:segmented-ring .9s linear infinite;pointer-events:none; }
  @keyframes segmented-ring { to { rotate:360deg; } }
  @media (prefers-reduced-motion:reduce) { .segmented-pill { transition:none; } }
</style>
