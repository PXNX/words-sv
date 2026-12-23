<!--
  The drill's HUD as a row of paper labels under the page title: the level, a small checkbox row for
  the way through the round, the round's points and its combo as a growing flame, and - where there is
  room - the daily streak.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { holdPopups } from '#lib/play/playing.svelte.js';
  import { comboHeat } from '#lib/play/run.js';
  import type { PlayRun } from '#lib/play/run.svelte.js';
  import ScorePop from '#lib/play/ScorePop.svelte';
  import IconCalendar from '~icons/fluent-emoji-flat/calendar';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import IconStar from '~icons/fluent-emoji-flat/star';

  // `done` is one-based and already clamped by the page, so the meter says exactly what the
  // old header line said (and 0 of 6 while nothing is loaded yet).
  let { mode, level, done, total, run }: { mode: string; level: string; done: number; total: number; run: PlayRun } =
    $props();

  const locale = $derived(settings.interfaceLocale);
  const streakDays = $derived(settings.streak.streakCount);
  const heat = $derived(comboHeat(run.combo));

  // The labels are there as long as the round runs.
  onMount(holdPopups);
</script>

<div class="grammar-hud flex flex-wrap items-center justify-center gap-x-[0.45rem] gap-y-[0.4rem] w-full">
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
  <span class="hud-chip hud-score" aria-live="polite">
    <IconStar aria-hidden="true" />
    {#key run.points}<b class:won={run.points > 0}>{num(run.points)}</b>{/key}
    <ScorePop {...run.gain} />
  </span>
  <!-- Always there, unlit until a combo starts, so the row does not move. -->
  <span class="hud-combo heat-{heat}" aria-live="polite">
    {#if heat > 0}{#key run.combo}<span class="hud-combo-in" title={m.game_combo({ count: num(run.combo) }, { locale })}
          ><IconFire aria-hidden="true" /><b
            ><span class="sr-only">{m.game_combo({ count: num(run.combo) }, { locale })}</span><span aria-hidden="true"
              >×{num(run.combo)}</span
            ></b
          ></span
        >{/key}{:else}<IconFire aria-hidden="true" />{/if}
  </span>
  {#if streakDays > 0}
    <span
      class="hud-chip hud-streak items-center gap-[0.35rem] px-[0.55rem] py-[0.22rem] rounded-[999px] text-[0.76rem] font-extrabold leading-[1.2] whitespace-nowrap"
      role="img"
      aria-label={`${m.streak({}, { locale })}: ${num(streakDays)}`}
    >
      <IconCalendar class="hud-icon w-[0.95rem] h-[0.95rem] flex-none" aria-hidden="true" />
      <span aria-hidden="true">{num(streakDays)}</span>
    </span>
  {/if}
</div>

<style>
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
    border: 1.5px solid color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 55%, #172a45);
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
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 20%, transparent);
  }
  :global(html.dark) .hud-meter-box {
    border-color: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 55%, #fffdf7);
  }
  /* The points: the one chip that is inked in, since every right answer lands here. */
  .hud-score {
    --pop-from: -1.2rem;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.14rem 0.6rem 0.14rem 0.35rem;
    border-width: 2px;
    border-color: var(--play-line);
    border-radius: 9px 6px 8px 7px;
    font-size: 0.92rem;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }
  .hud-score:dir(rtl) {
    padding: 0.14rem 0.35rem 0.14rem 0.6rem;
  }
  .hud-score :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .hud-score b {
    min-width: 1.3em;
    font-weight: 900;
    text-align: center;
  }
  .hud-score .won {
    animation: play-pop 0.35s var(--ease-spring);
  }
  .hud-combo {
    display: inline-flex;
    align-items: center;
    min-width: 2.8rem;
    font-size: 0.86rem;
    font-weight: 900;
  }
  .hud-combo-in {
    display: inline-flex;
    align-items: center;
    gap: 0.1rem;
    animation: play-pop 0.4s var(--ease-spring);
  }
  .hud-combo :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
    transform-origin: 50% 90%;
  }
  .heat-0 :global(svg) {
    opacity: 0.32;
    filter: grayscale(1);
  }
  .heat-2 :global(svg),
  .heat-3 :global(svg) {
    width: 1.35rem;
    height: 1.35rem;
    animation: hud-flame 0.7s ease-in-out infinite alternate;
  }
  .heat-3 :global(svg) {
    filter: drop-shadow(0 0 5px var(--sun));
  }
  @keyframes hud-flame {
    from {
      rotate: -5deg;
      scale: 0.96 1;
    }
    to {
      rotate: 5deg;
      scale: 1 1.08;
    }
  }
  /* A phone's row is full with the round itself. */
  .hud-streak {
    display: none;
  }
  @media (min-width: 640px) {
    .hud-streak {
      display: inline-flex;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hud-meter-box {
      transition: none;
    }
    .hud-score .won,
    .hud-combo-in,
    .hud-combo :global(svg) {
      animation: none;
    }
  }
</style>
