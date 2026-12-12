<!--
  The drill's HUD as a row of paper labels: the mode stamped on one, the level, a small
  checkbox row for progress through the section and the daily streak. Everything shown comes
  from data the page already has; the meter is the only animated piece.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import IconFire from '~icons/fluent-emoji-flat/fire';

  // `done` is one-based and already clamped by the page, so the meter says exactly what the
  // old header line said (and 0 of 6 while nothing is loaded yet).
  let { mode, level, done, total }: { mode: string; level: string; done: number; total: number } = $props();

  const locale = $derived(settings.interfaceLocale);
  const streakDays = $derived(settings.streak.streakCount);
</script>

<div class="grammar-hud">
  <span class="hud-stamp">{mode}</span>
  <span class="hud-chip hud-level">{level.toLocaleUpperCase()}</span>
  <span
    class="hud-chip hud-meter"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax={total}
    aria-valuenow={done}
    aria-valuetext={`${num(done)} / ${num(total)}`}
    aria-label={mode}
  >
    <span class="hud-meter-boxes" aria-hidden="true">
      {#each Array(total) as _, index (index)}
        <span class="hud-meter-box" class:on={index < done}></span>
      {/each}
    </span>
    <span class="hud-meter-count" aria-hidden="true">{num(done)}<span class="hud-meter-sep">/</span>{num(total)}</span>
  </span>
  {#if streakDays > 0}
    <span class="hud-chip hud-streak" role="img" aria-label={`${m.streak({}, { locale })}: ${num(streakDays)}`}>
      <IconFire class="hud-icon" aria-hidden="true" />
      <span aria-hidden="true">{num(streakDays)}</span>
    </span>
  {/if}
</div>

<style>
  .grammar-hud {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.4rem 0.45rem;
    width: 100%;
  }

  /* The mode is a rubber stamp, not a chip: inked outline, a slight tilt, uppercase. */
  .hud-stamp {
    display: inline-flex;
    align-items: center;
    padding: 0.18rem 0.6rem;
    border: 2px solid var(--mode-accent, var(--skill-grammar));
    border-radius: 6px 4px 7px 5px;
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 10%, var(--surface));
    color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 80%, var(--ink));
    font-size: 0.68rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    line-height: 1.2;
    text-transform: uppercase;
    rotate: -1.6deg;
    box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 25%, transparent);
  }
  :global(html.dark) .hud-stamp {
    color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 85%, var(--paper));
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 16%, #172a45);
  }

  /* Small paper pills for the numbers, with the ink outline and hard shadow of the app. */
  .hud-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.22rem 0.55rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 999px;
    background: #fffdf7;
    color: #172a45;
    box-shadow: 1.5px 1.5px 0 rgba(23, 42, 69, 0.16);
    font-size: 0.76rem;
    font-weight: 800;
    line-height: 1.2;
    white-space: nowrap;
  }
  :global(html.dark) .hud-chip {
    background: #172a45;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.3);
    box-shadow: 1.5px 1.5px 0 rgba(0, 0, 0, 0.3);
  }
  .hud-level {
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.08em;
    border-style: dashed;
  }

  /* Progress: one little checkbox per item in the section, ticked as they are reached. */
  .hud-meter {
    gap: 0.5rem;
    padding-inline: 0.55rem 0.6rem;
  }
  .hud-meter-boxes {
    display: flex;
    align-items: center;
    gap: 0.2rem;
  }
  .hud-meter-box {
    width: 0.52rem;
    height: 0.52rem;
    border: 1.5px solid color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 55%, #172a45);
    border-radius: 2px 1px 2px 1px;
    background: transparent;
    transition: background 0.22s ease, scale 0.22s var(--ease-spring), box-shadow 0.22s ease;
  }
  .hud-meter-box.on {
    background: var(--mode-accent, var(--skill-grammar));
    border-color: var(--mode-accent, var(--skill-grammar));
    scale: 1.08;
    box-shadow: 0 0 0 2px color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 20%, transparent);
  }
  :global(html.dark) .hud-meter-box {
    border-color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 55%, #fffdf7);
  }
  .hud-meter-count {
    font-variant-numeric: tabular-nums;
    font-weight: 900;
    font-size: 0.78rem;
  }
  .hud-meter-sep {
    margin: 0 0.08em;
    opacity: 0.45;
  }

  .hud-streak {
    border-color: color-mix(in oklch, #e8622c 45%, transparent);
  }
  .hud-streak :global(.hud-icon) {
    width: 0.95rem;
    height: 0.95rem;
    flex: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .hud-meter-box { transition: none; }
  }
</style>
