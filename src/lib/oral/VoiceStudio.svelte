<script lang="ts">
  /*
   * The voice studio backdrop shared by shadowing and speaking: a paper wall with a picture rail,
   * hanging gear and sound arcs that come alive while the microphone listens. Pure scenery -
   * aria-hidden, no controls - and the accent follows the skill colour of the mode that mounts it.
   */
  let { accent = 'speak', active = false }: { accent?: 'speak' | 'hear'; active?: boolean } = $props();
</script>

<div
  class="voice-studio absolute inset-0 z-0 overflow-hidden pointer-events-none"
  class:is-live={active}
  data-accent={accent}
  aria-hidden="true"
>
  <svg
    class="studio-art absolute inset-0 w-full h-full"
    viewBox="0 0 1000 620"
    preserveAspectRatio="xMidYMid slice"
    focusable="false"
  >
    <defs>
      <pattern id="studio-dots" width="26" height="26" patternUnits="userSpaceOnUse">
        <circle cx="2.2" cy="2.2" r="1.1" class="studio-dot" />
      </pattern>
    </defs>
    <rect width="1000" height="620" fill="url(#studio-dots)" />
    <path d="M0 120H1000" class="studio-rail" />
    <path d="M0 130H1000" class="studio-rail-thin" />

    <!-- Sound leaving the speaker: arcs on both sides of the panel, quiet until the mic is live. -->
    <g class="studio-sound">
      <path d="M372 310q-44-56 0-112" class="studio-arc" />
      <path d="M340 328q-62-74 0-148" class="studio-arc" />
      <path d="M308 346q-80-92 0-184" class="studio-arc" />
      <path d="M628 310q44-56 0-112" class="studio-arc" />
      <path d="M660 328q62-74 0-148" class="studio-arc" />
      <path d="M692 346q80-92 0-184" class="studio-arc" />
    </g>

    <!-- A microphone hangs from the rail on one side, headphones on the other. -->
    <g class="studio-pendant">
      <path d="M172 130v48" class="studio-cable" />
      <rect x="160" y="178" width="24" height="40" rx="12" class="studio-mic-body" />
      <path d="M165 187h14M165 195h14M165 203h14" class="studio-mic-grille" />
      <path d="M154 200v6a18 18 0 0 0 36 0v-6" class="studio-mic-cradle" />
      <path d="M172 224v12" class="studio-cable" />
    </g>
    <g class="studio-headset">
      <path d="M898 200v-20a40 40 0 0 0-80 0v20" class="studio-band" />
      <rect x="810" y="196" width="16" height="34" rx="8" class="studio-ear" />
      <rect x="890" y="196" width="16" height="34" rx="8" class="studio-ear" />
      <path d="M826 230v14h26" class="studio-cable" />
    </g>

    <!-- A plant keeps the corner from feeling empty, and the floor line grounds the whole scene. -->
    <g class="studio-plant">
      <path d="M84 512q-16-44 4-78" class="studio-stem" />
      <path d="M92 512q12-40-2-70" class="studio-stem" />
      <path d="M70 462q18-8 28 2q-16 10-28-2Z" class="studio-leaf" />
      <path d="M96 470q-16-12-26-4q14 14 26 4Z" class="studio-leaf" />
      <path d="M64 512h48l-6 34H70Z" class="studio-pot" />
    </g>
    <path d="M0 552q250-16 500 0t500 0" class="studio-floor" />
    <path d="M0 560q250-16 500 0t500 0" class="studio-floor-shadow" />
  </svg>
  <span
    class="studio-glow absolute left-1/2 top-[42%] w-[min(46rem,90%)] aspect-[1.6] -translate-x-1/2 -translate-y-1/2 opacity-80"
  ></span>
</div>

<style>
  .voice-studio[data-accent='speak'] {
    --studio-accent: var(--skill-speak);
  }
  .voice-studio[data-accent='hear'] {
    --studio-accent: var(--skill-hear);
  }

  /* Ink on paper, kept faint so the panel always reads first. */
  .studio-dot {
    fill: color-mix(in oklch, var(--ink) 6%, transparent);
  }
  .studio-rail {
    stroke: color-mix(in oklch, var(--ink) 14%, transparent);
    stroke-width: 3;
  }
  .studio-rail-thin {
    stroke: color-mix(in oklch, var(--ink) 8%, transparent);
    stroke-width: 1.4;
  }
  .studio-arc {
    fill: none;
    stroke: var(--studio-accent);
    stroke-width: 2.4;
    stroke-linecap: round;
    opacity: 0.16;
    transform-origin: 500px 328px;
  }
  .studio-cable {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 32%, transparent);
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  .studio-mic-body {
    fill: #fffdf7;
    stroke: color-mix(in oklch, var(--ink) 42%, transparent);
    stroke-width: 1.8;
  }
  .studio-mic-grille {
    stroke: color-mix(in oklch, var(--ink) 30%, transparent);
    stroke-width: 1.2;
  }
  .studio-mic-cradle {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 38%, transparent);
    stroke-width: 1.8;
    stroke-linecap: round;
  }
  .studio-band {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 38%, transparent);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .studio-ear {
    fill: color-mix(in oklch, var(--studio-accent) 26%, #fffdf7);
    stroke: color-mix(in oklch, var(--ink) 38%, transparent);
    stroke-width: 1.8;
  }
  .studio-stem {
    fill: none;
    stroke: color-mix(in oklch, var(--skill-grammar) 55%, var(--ink));
    stroke-width: 2.2;
    stroke-linecap: round;
  }
  .studio-leaf {
    fill: color-mix(in oklch, var(--skill-grammar) 22%, transparent);
    stroke: color-mix(in oklch, var(--skill-grammar) 45%, var(--ink));
    stroke-width: 1.4;
  }
  .studio-pot {
    fill: color-mix(in oklch, var(--clay) 55%, #fffdf7);
    stroke: color-mix(in oklch, var(--ink) 40%, transparent);
    stroke-width: 1.8;
  }
  .studio-floor {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 12%, transparent);
    stroke-width: 2;
  }
  .studio-floor-shadow {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 6%, transparent);
    stroke-width: 6;
  }

  /* A soft pool of accent light in the middle, under the panel. */
  .studio-glow {
    background: radial-gradient(
      closest-side,
      color-mix(in oklch, var(--studio-accent) 12%, transparent),
      transparent 72%
    );
    transition: opacity 0.4s ease;
  }
  .voice-studio.is-live .studio-glow {
    opacity: 1;
  }

  /* The pendant sways a little, and the arcs breathe while the mic is live. */
  .studio-pendant {
    transform-origin: 172px 130px;
    animation: studio-sway 6s ease-in-out infinite alternate;
  }
  .voice-studio.is-live .studio-arc {
    animation: studio-wave 1.5s ease-in-out infinite;
  }
  .studio-sound path:nth-child(2) {
    animation-delay: 0.14s;
  }
  .studio-sound path:nth-child(3) {
    animation-delay: 0.28s;
  }
  .studio-sound path:nth-child(5) {
    animation-delay: 0.14s;
  }
  .studio-sound path:nth-child(6) {
    animation-delay: 0.28s;
  }

  @keyframes studio-sway {
    from {
      rotate: -1.2deg;
    }
    to {
      rotate: 1.4deg;
    }
  }
  @keyframes studio-wave {
    0%,
    100% {
      opacity: 0.12;
    }
    50% {
      opacity: 0.5;
    }
  }

  :global(html.dark) .studio-dot {
    fill: color-mix(in oklch, var(--paper) 7%, transparent);
  }
  :global(html.dark) .studio-rail {
    stroke: color-mix(in oklch, var(--paper) 18%, transparent);
  }
  :global(html.dark) .studio-rail-thin {
    stroke: color-mix(in oklch, var(--paper) 10%, transparent);
  }
  :global(html.dark) .studio-cable {
    stroke: color-mix(in oklch, var(--paper) 34%, transparent);
  }
  :global(html.dark) .studio-mic-body {
    fill: #213a5d;
    stroke: color-mix(in oklch, var(--paper) 42%, transparent);
  }
  :global(html.dark) .studio-mic-grille {
    stroke: color-mix(in oklch, var(--paper) 30%, transparent);
  }
  :global(html.dark) .studio-mic-cradle {
    stroke: color-mix(in oklch, var(--paper) 38%, transparent);
  }
  :global(html.dark) .studio-band {
    stroke: color-mix(in oklch, var(--paper) 38%, transparent);
  }
  :global(html.dark) .studio-ear {
    fill: color-mix(in oklch, var(--studio-accent) 30%, #213a5d);
    stroke: color-mix(in oklch, var(--paper) 38%, transparent);
  }
  :global(html.dark) .studio-pot {
    fill: color-mix(in oklch, var(--clay) 45%, #213a5d);
    stroke: color-mix(in oklch, var(--paper) 40%, transparent);
  }
  :global(html.dark) .studio-floor {
    stroke: color-mix(in oklch, var(--paper) 14%, transparent);
  }
  :global(html.dark) .studio-floor-shadow {
    stroke: color-mix(in oklch, var(--paper) 7%, transparent);
  }

  @media (prefers-reduced-motion: reduce) {
    .studio-pendant,
    .voice-studio.is-live .studio-arc {
      animation: none;
    }
    .studio-glow {
      transition: none;
    }
  }
</style>
