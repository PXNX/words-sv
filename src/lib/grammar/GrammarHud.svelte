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

<div class="grammar-hud flex flex-wrap items-center justify-center gap-x-[0.45rem] gap-y-[0.4rem] w-full">
  <span
    class="hud-stamp inline-flex items-center px-[0.6rem] py-[0.18rem] border-2 border-[var(--mode-accent,var(--skill-grammar))] rounded-[6px_4px_7px_5px] text-[0.68rem] font-black tracking-[0.1em] leading-[1.2] uppercase rotate-[-1.6deg]"
    >{mode}</span
  >
  <span
    class="hud-chip hud-level inline-flex items-center gap-[0.35rem] px-[0.55rem] py-[0.22rem] rounded-[999px] text-[0.76rem] font-extrabold leading-[1.2] whitespace-nowrap tabular-nums tracking-[0.08em]"
    >{level.toLocaleUpperCase()}</span
  >
  <span
    class="hud-chip hud-meter inline-flex items-center rounded-[999px] text-[0.76rem] font-extrabold leading-[1.2] whitespace-nowrap"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax={total}
    aria-valuenow={done}
    aria-valuetext={`${num(done)} / ${num(total)}`}
    aria-label={mode}
  >
    <span class="hud-meter-boxes flex items-center gap-[0.2rem]" aria-hidden="true">
      {#each Array(total) as _, index (index)}
        <span class="hud-meter-box w-[0.52rem] h-[0.52rem] rounded-[2px_1px_2px_1px]" class:on={index < done}></span>
      {/each}
    </span>
    <span class="hud-meter-count tabular-nums font-black text-[0.78rem]" aria-hidden="true"
      >{num(done)}<span class="hud-meter-sep mx-[0.08em] opacity-[0.45]">/</span>{num(total)}</span
    >
  </span>
  {#if streakDays > 0}
    <span
      class="hud-chip hud-streak inline-flex items-center gap-[0.35rem] px-[0.55rem] py-[0.22rem] rounded-[999px] text-[0.76rem] font-extrabold leading-[1.2] whitespace-nowrap"
      role="img"
      aria-label={`${m.streak({}, { locale })}: ${num(streakDays)}`}
    >
      <IconFire class="hud-icon w-[0.95rem] h-[0.95rem] flex-none" aria-hidden="true" />
      <span aria-hidden="true">{num(streakDays)}</span>
    </span>
  {/if}
</div>

<style>
  /* The mode is a rubber stamp, not a chip: inked outline, a slight tilt, uppercase. */
  .hud-stamp {
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 10%, var(--surface));
    color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 80%, var(--ink));
    box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 25%, transparent);
  }
  :global(html.dark) .hud-stamp {
    color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 85%, var(--paper));
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 16%, #172a45);
  }

  /* Small paper pills for the numbers, with the ink outline and hard shadow of the app. */
  .hud-chip {
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    background: #fffdf7;
    color: #172a45;
    box-shadow: 1.5px 1.5px 0 rgba(23, 42, 69, 0.16);
  }
  :global(html.dark) .hud-chip {
    background: #172a45;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.3);
    box-shadow: 1.5px 1.5px 0 rgba(0, 0, 0, 0.3);
  }
  .hud-level {
    border-style: dashed;
  }

  /* Progress: one little checkbox per item in the section, ticked as they are reached. */
  .hud-meter {
    gap: 0.5rem;
    padding-inline: 0.55rem 0.6rem;
  }
  .hud-meter-box {
    border: 1.5px solid color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 55%, #172a45);
    background: transparent;
    transition:
      background 0.22s ease,
      scale 0.22s var(--ease-spring),
      box-shadow 0.22s ease;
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
  .hud-streak {
    border-color: color-mix(in oklch, #e8622c 45%, transparent);
  }

  @media (prefers-reduced-motion: reduce) {
    .hud-meter-box {
      transition: none;
    }
  }
</style>
