<!--
  Today's mix: three short steps that reach the ear, the eye and the hand, joined by a dotted path.
  The page owns the mix itself; this card only draws it.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import IconEar from '~icons/material-symbols/hearing';
  import IconEye from '~icons/material-symbols/visibility-rounded';
  import IconHand from '~icons/material-symbols/touch-app-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import type { HomeModeId, MixStep } from '#lib/today/homeModes.js';
  import type { Component } from 'svelte';

  type MixEntry = { step: MixStep; mode: { id: HomeModeId; href: string; channels: readonly string[] }; done: boolean };

  let {
    mix,
    mixDone,
    celebrated = false,
    modeCards,
  }: {
    mix: MixEntry[];
    mixDone: number;
    celebrated?: boolean;
    modeCards: Record<HomeModeId, { title: string }>;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const mixIcons: Record<MixStep, Component> = { hear: IconEar, see: IconEye, do: IconHand };
  const mixLabels = $derived<Record<MixStep, string>>({
    hear: m.mix_hear({}, locale),
    see: m.mix_see({}, locale),
    do: m.mix_do({}, locale),
  });
</script>

<section class="home-mix" aria-labelledby="home-mix-title">
  <ConfettiBurst active={celebrated} />
  <header>
    <h2 id="home-mix-title">{m.mix_title({}, locale)}</h2>
    <span class="home-mix-count" class:complete={mixDone === mix.length}
      >{m.mix_progress({ done: num(mixDone), total: num(mix.length) }, locale)}</span
    >
  </header>
  <ol>
    {#each mix as entry (entry.step)}
      {@const StepIcon = mixIcons[entry.step]}
      <li>
        <div class="home-mix-step" class:done={entry.done} style={`--skill:var(--skill-${entry.mode.channels[0]})`}>
          <span class="home-mix-icon" aria-hidden="true"
            >{#if entry.done}<IconCheck />{:else}<StepIcon />{/if}</span
          >
          <small>{mixLabels[entry.step]}</small>
          <strong>{modeCards[entry.mode.id].title}</strong>
        </div>
      </li>
    {/each}
  </ol>
  {#if mixDone === mix.length}<p>{m.mix_done({}, locale)}</p>{:else if mixDone === 0}<p>
      {m.mix_hint({}, locale)}
    </p>{/if}
</section>

<style>
  .home-mix {
    display: grid;
    gap: 0.5rem;
    position: relative;
  }
  .home-mix header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
  }
  .home-mix h2 {
    margin: 0;
    color: var(--clay);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .home-mix-count {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    transition:
      transform 0.2s ease,
      color 0.2s ease;
  }
  .home-mix-count.complete {
    color: var(--go);
    animation: mixCountPop 0.5s cubic-bezier(0.2, 1.4, 0.4, 1);
  }
  .home-mix-count:hover {
    transform: scale(1.1);
  }
  @keyframes mixCountPop {
    0% {
      transform: scale(0.85) rotate(-3deg);
    }
    40% {
      transform: scale(1.2) rotate(2deg);
    }
    70% {
      transform: scale(0.98) rotate(-1deg);
    }
    100% {
      transform: scale(1) rotate(0deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .home-mix-count.complete {
      animation: none;
    }
    .home-mix-count:hover {
      transform: none;
    }
  }
  .home-mix ol {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .home-mix-step {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.15rem;
    height: 100%;
    padding: 0.7rem 0.35rem 0.6rem;
    border: 2px solid var(--ink);
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background: color-mix(in oklch, var(--skill) 14%, var(--surface));
    box-shadow: 3px 3px 0 var(--ink);
    color: var(--text);
    text-align: center;
    transition: background-color 0.3s ease;
  }
  .home-mix-icon {
    display: grid;
    place-items: center;
    width: 2.3rem;
    height: 2.3rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: var(--skill);
    color: var(--paper);
    transition: background-color 0.3s ease;
  }
  .home-mix-icon :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
  }
  .home-mix-step small {
    color: var(--text-soft);
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .home-mix-step strong {
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .home-mix-step.done {
    background: var(--go-soft);
  }
  .home-mix-step.done .home-mix-icon {
    background: var(--go);
    animation: play-pop 0.4s var(--ease-spring) both;
    position: relative;
  }
  .home-mix-step.done .home-mix-icon::after {
    content: '';
    position: absolute;
    inset: -3px;
    border-radius: 50%;
    border: 2px solid var(--go);
    animation: mixIconRing 0.9s ease-out both;
    pointer-events: none;
  }
  @keyframes mixIconRing {
    0% {
      transform: scale(1);
      opacity: 0.7;
    }
    100% {
      transform: scale(1.5);
      opacity: 0;
    }
  }
  .home-mix p {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1.4;
  }
  /* The steps are joined by a dotted path, so the three read as one small journey. */
  .home-mix li {
    position: relative;
  }
  .home-mix li + li::before {
    content: '';
    position: absolute;
    top: 1.85rem;
    inset-inline-start: -0.5rem;
    width: 0.5rem;
    border-top: 2px dotted var(--ink);
  }

  @media (prefers-reduced-motion: reduce) {
    .home-mix-step.done .home-mix-icon {
      animation: none;
    }
    .home-mix-step.done .home-mix-icon::after {
      animation: none;
    }
  }
  :global(html.dark) .home-mix h2 {
    color: #f0c06a;
  }
  :global(html.dark) .home-mix-step {
    border-color: var(--ink-deep);
    box-shadow: 3px 3px 0 var(--ink-deep);
  }
  :global(html.dark) .home-mix-step.done {
    background: color-mix(in oklch, var(--go) 35%, var(--surface));
  }
  :global(html.dark) .home-mix-icon {
    border-color: var(--ink-deep);
    color: var(--ink);
  }
  :global(html.dark) .home-mix li + li::before {
    border-top-color: color-mix(in oklch, var(--paper) 45%, transparent);
  }
</style>
