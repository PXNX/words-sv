<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import TutorialSteps from '#lib/app/TutorialSteps.svelte';

  // Shown as an overlay inside the game (app/GameToolbar.svelte); the game decides what "start" does.
  let {
    definitions = false,
    onstart,
    onskip,
  }: { definitions?: boolean; onstart: () => void; onskip: () => void } = $props();
  const isDefinitionsMode = $derived(definitions);

  const circleTutorialHints: Record<'de' | 'en', string> = {
    de: 'G••••• · G•• · T••',
    en: 'P••••• · P•• · T••',
  };

  const tutorialLanguage = $derived<'de' | 'en'>(
    settings.lang === 'de' || settings.lang === 'en' ? settings.lang : 'de',
  );

  const labels = $derived({
    kicker: m.tutorial_kicker({}, { locale: settings.interfaceLocale }),
    title: m.tutorial_title({}, { locale: settings.interfaceLocale }),
    trace: isDefinitionsMode
      ? m.tutorial_type({}, { locale: settings.interfaceLocale })
      : m.tutorial_trace({}, { locale: settings.interfaceLocale }),
    grid: m.tutorial_grid({}, { locale: settings.interfaceLocale }),
    help: m.tutorial_help({}, { locale: settings.interfaceLocale }),
    start: m.tutorial_start({}, { locale: settings.interfaceLocale }),
    hint: isDefinitionsMode
      ? m.type_hint({}, { locale: settings.interfaceLocale })
      : m.hint({}, { locale: settings.interfaceLocale }),
  });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const tutorialHint = $derived(circleTutorialHints[tutorialLanguage]);
  const steps = $derived([
    { text: labels.trace, demo: isDefinitionsMode ? typeDemo : traceDemo },
    { text: labels.grid, demo: gridDemo },
    { text: labels.help, demo: helpDemo },
  ]);
  // The example word: RAT reads as a word in German and English.
  const wheel = [
    { letter: 'R', x: 50, y: 14 },
    { letter: 'A', x: 86, y: 50 },
    { letter: 'T', x: 50, y: 86 },
    { letter: 'E', x: 14, y: 50 },
  ];
</script>

{#snippet traceDemo()}
  <div class="demo-trace">
    <svg viewBox="0 0 100 100" class="demo-wheel">
      <circle cx="50" cy="50" r="46" class="demo-wheel-back" />
      <path d="M50 14 86 50 50 86" class="demo-path" pathLength="1" />
      {#each wheel as spot (spot.letter)}<g transform={`translate(${spot.x} ${spot.y})`}
          ><circle r="11" class="demo-bubble" /><text dy="4.5">{spot.letter}</text></g
        >{/each}
    </svg>
    <span class="demo-word">RAT</span>
  </div>
{/snippet}
{#snippet typeDemo()}
  <div class="demo-type">
    {#each ['R', 'A', 'T'] as letter, index (index)}<span style:--i={index}>{letter}</span>{/each}
  </div>
{/snippet}
{#snippet gridDemo()}
  <div class="demo-grid">
    {#each ['R', 'A', 'T', '', '', 'E', '', '', 'E'] as letter, index (index)}
      <span class:empty={!letter} class:fill={index < 3} style:--i={index}>{letter}</span>
    {/each}
  </div>
{/snippet}
{#snippet helpDemo()}
  <div class="demo-help">
    <span class="demo-found">RAT</span><span class="demo-question">?</span><span class="demo-bubble-text"
      ><i></i><i></i></span
    >
  </div>
{/snippet}
{#snippet practiceHint()}
  <p class="tutorial-practice-hint"><strong>{labels.hint}</strong><span>{tutorialHint}</span></p>
{/snippet}

<div class="tutorial-panel" dir={interfaceDirection} lang={settings.interfaceLocale}>
  <TutorialSteps
    kicker={labels.kicker}
    title={labels.title}
    {steps}
    startLabel={labels.start}
    {onstart}
    {onskip}
    footer={practiceHint}
  />
</div>

<style>
  .tutorial-panel {
    flex: 1 1 auto;
    min-height: 0;
    isolation: isolate;
    position: relative;
    display: grid;
    place-items: center;
    padding: clamp(1rem, 6vw, 2rem);
    background:
      linear-gradient(90deg, rgba(23, 42, 69, 0.055) 1px, transparent 1px) 1.15rem 0/1px 100%,
      linear-gradient(
        90deg,
        transparent calc(100% - 1.15rem),
        rgba(23, 42, 69, 0.055) calc(100% - 1.15rem),
        rgba(23, 42, 69, 0.055) calc(100% - 1.05rem),
        transparent calc(100% - 1.05rem)
      ),
      #fffdf7;
  }
  .tutorial-panel::after {
    content: '';
    position: absolute;
    z-index: -1;
    right: 1.55rem;
    bottom: 1.45rem;
    width: 1.12rem;
    height: 1.12rem;
    border: 1px solid #172a45;
    border-radius: 50%;
    box-shadow:
      0.42rem 0.42rem 0 -1px #fffdf7,
      0.42rem 0.42rem 0 0 #e6a527;
    opacity: 0.72;
  }
  .tutorial-practice-hint {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    padding: 0.55rem 0.65rem;
    border-radius: 0.8rem;
    border: 1px solid rgba(230, 165, 39, 0.56);
    background: rgba(230, 165, 39, 0.08);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 800;
    letter-spacing: 0.05em;
  }
  .tutorial-practice-hint strong {
    color: var(--clay-text);
    font-size: 0.8125rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .tutorial-practice-hint span {
    white-space: nowrap;
  }
  :global(html.dark) .tutorial-panel {
    background:
      linear-gradient(90deg, rgba(255, 253, 247, 0.11) 1px, transparent 1px) 1.15rem 0/1px 100%,
      linear-gradient(
        90deg,
        transparent calc(100% - 1.15rem),
        rgba(255, 253, 247, 0.11) calc(100% - 1.15rem),
        rgba(255, 253, 247, 0.11) calc(100% - 1.05rem),
        transparent calc(100% - 1.05rem)
      ),
      #172a45;
  }
  :global(html.dark) .tutorial-panel::after {
    border-color: #fffdf7;
    box-shadow:
      0.42rem 0.42rem 0 -1px #172a45,
      0.42rem 0.42rem 0 0 #e6a527;
  }
  .demo-trace {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .demo-wheel {
    width: 6.2rem;
    height: 6.2rem;
    overflow: visible;
  }
  .demo-wheel-back {
    fill: rgba(230, 165, 39, 0.12);
    stroke: rgba(23, 42, 69, 0.2);
    stroke-width: 1.5;
  }
  .demo-path {
    fill: none;
    stroke: #e6a527;
    stroke-width: 5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    animation: demo-draw 1.1s 0.3s ease both;
  }
  .demo-bubble {
    fill: #fffdf7;
    stroke: #172a45;
    stroke-width: 2;
  }
  .demo-wheel text {
    fill: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 900;
    text-anchor: middle;
  }
  .demo-word,
  .demo-found {
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: 1.6rem;
    letter-spacing: 0.08em;
    animation: demo-pop 0.4s 1.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .demo-type {
    display: flex;
    gap: 0.3rem;
  }
  .demo-type span {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2.2rem;
    border-radius: 0.4rem;
    background: #172a45;
    color: #fffdf7;
    font-family: 'DM Sans', sans-serif;
    font-weight: 900;
    animation: demo-pop 0.35s calc(0.2s + var(--i) * 0.25s) ease both;
  }
  .demo-grid {
    display: grid;
    grid-template-columns: repeat(3, 1.9rem);
    gap: 0.2rem;
  }
  .demo-grid span {
    display: grid;
    place-items: center;
    height: 1.9rem;
    border: 2px solid rgba(23, 42, 69, 0.35);
    border-radius: 0.3rem;
    background: #fffdf7;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-weight: 900;
  }
  .demo-grid span.empty {
    visibility: hidden;
  }
  .demo-grid span.fill {
    border-color: var(--color-success);
    background: var(--color-success);
    color: #fffdf7;
    animation: demo-pop 0.35s calc(0.3s + var(--i) * 0.15s) cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .demo-help {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .demo-found {
    animation: none;
  }
  .demo-question {
    display: grid;
    place-items: center;
    width: 1.7rem;
    height: 1.7rem;
    border: 2px solid #172a45;
    border-radius: 50%;
    background: #f7e2b0;
    color: #a45e38;
    font-weight: 900;
    animation: demo-pulse 1.2s 0.3s ease-in-out 2;
  }
  .demo-bubble-text {
    display: grid;
    gap: 0.3rem;
    padding: 0.5rem 0.6rem;
    border: 2px solid #172a45;
    border-radius: 0.7rem 0.7rem 0.7rem 0.15rem;
    background: #fffdf7;
    animation: demo-pop 0.4s 0.9s ease both;
  }
  .demo-bubble-text i {
    display: block;
    width: 4.5rem;
    height: 0.35rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.25);
  }
  .demo-bubble-text i + i {
    width: 3rem;
  }
  @keyframes demo-draw {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes demo-pop {
    from {
      opacity: 0;
      scale: 0.5;
    }
  }
  @keyframes demo-pulse {
    50% {
      scale: 1.15;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .demo-path,
    .demo-word,
    .demo-type span,
    .demo-grid span.fill,
    .demo-question,
    .demo-bubble-text {
      animation: none;
    }
  }
  :global(html.dark) .demo-word,
  :global(html.dark) .demo-found {
    color: #fffdf7;
  }
  :global(html.dark) .demo-bubble,
  :global(html.dark) .demo-bubble-text,
  :global(html.dark) .demo-grid span {
    fill: #172a45;
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.5);
    stroke: rgba(255, 253, 247, 0.6);
  }
  :global(html.dark) .demo-wheel text {
    fill: #fffdf7;
  }
</style>
