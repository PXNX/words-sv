<!--
  The stage behind the grammar drill: a warm study wall, the edge of a desk, an open exercise
  book on the left and a grammar chart with an ink stamp on the right. A few sentence strips
  drift in the air like paper pinned above the desk. It is purely decoration, so the whole layer
  is hidden from assistive tech. The side pieces only show when the screen is wide enough to
  leave room beside the play panel. The grammar colour (--skill-grammar) is the accent.
-->
<script lang="ts">
  /** `strips` off leaves the wall clear, for pages with content all the way down. */
  let { strips = true }: { strips?: boolean } = $props();
</script>

<div class="grammar-scenery" aria-hidden="true">
  <div class="grammar-wall"></div>
  <div class="grammar-glow"></div>
  <div class="grammar-desk"></div>

  {#if strips}
    <span class="grammar-strip grammar-strip-a"></span>
    <span class="grammar-strip grammar-strip-b"></span>
    <span class="grammar-strip grammar-strip-c"></span>
  {/if}

  <svg class="grammar-side grammar-book" viewBox="0 0 240 190" fill="none" aria-hidden="true">
    <ellipse class="art-shadow" cx="120" cy="178" rx="100" ry="8" />

    <!-- two curved pages, sharing a stitched spine -->
    <path class="art-paper" d="M12 46q54-16 106 5v112q-52-19-106-5Z" stroke-width="3" />
    <path class="art-paper" d="M228 46q-54-16-106 5v112q52-19 106-5Z" stroke-width="3" />
    <path class="art-line" d="M118 51v112" stroke-width="2.5" />

    <!-- ruled lines and the red margin every exercise book has -->
    <path class="art-rule" d="M30 74q40-9 78 0M30 92q40-9 78 0M30 110q40-9 78 0M30 128q40-9 78 0M30 146q40-9 78 0" />
    <path
      class="art-rule"
      d="M132 74q38-9 78 0M132 92q38-9 78 0M132 110q38-9 78 0M132 128q38-9 78 0M132 146q38-9 78 0"
    />
    <path class="art-margin" d="M36 60v94M204 60v94" stroke-width="1.4" />

    <!-- a few written lines: a heading, a sentence, a crossed-out slip -->
    <path class="art-write" d="M46 72q18-4 30 0t26 0" stroke-width="2.4" />
    <path class="art-write" d="M146 90q16-4 28 0t22 0" stroke-width="2" />
    <path class="art-write" d="M146 108q16-4 28 0t22 0" stroke-width="2" />
    <path class="art-write-faint" d="M46 108q18-4 30 0t26 0M46 126q18-4 30 0t26 0" stroke-width="1.6" />
    <path class="art-write-no" d="M146 128q16-4 28 0t22 0" stroke-width="1.8" />
    <path class="art-no" d="M144 124l52 8" stroke-width="2.2" />

    <!-- pencil resting across the book -->
    <g transform="rotate(-13 176 158)">
      <rect class="art-wood" x="132" y="153" width="62" height="10" rx="2" stroke-width="2" />
      <path class="art-accent" d="M194 153l13 5-13 5Z" stroke-width="2" />
      <path class="art-line" d="M132 153v10" stroke-width="2" />
      <path class="art-line" d="M148 158h30" stroke-width="1.2" opacity=".35" />
    </g>
  </svg>

  <svg class="grammar-side grammar-chart" viewBox="0 0 180 220" fill="none" aria-hidden="true">
    <ellipse class="art-shadow" cx="90" cy="212" rx="76" ry="6" />

    <!-- a chart pinned to the wall -->
    <circle class="art-accent" cx="90" cy="16" r="3.4" stroke-width="2" />
    <path class="art-line" d="M90 19v8" stroke-width="1.6" />
    <path class="art-paper" d="M18 26h144v168H18Z" stroke-width="3" />
    <rect class="art-inset" x="28" y="36" width="124" height="148" />

    <!-- title and header row -->
    <path class="art-line" d="M42 52h70" stroke-width="4" stroke-linecap="round" />
    <path class="art-line" d="M42 58h42" stroke-width="1.5" opacity=".4" />
    <path class="art-line" d="M42 70h96" stroke-width="2" />

    <!-- three columns of cells; one column tinted, one cell filled with the accent -->
    <path class="art-line" d="M42 80v86M96 80v86M128 80v86" stroke-width="1.4" opacity=".45" />
    <path class="art-line" d="M42 96h96M42 112h96M42 128h96M42 144h96M42 160h96" stroke-width="1.4" opacity=".45" />
    <path class="art-column" d="M96 80h32v86H96Z" />
    <rect class="art-accent-soft" x="99" y="99" width="26" height="14" rx="2" stroke-width="1.6" />
    <rect class="art-accent-soft" x="45" y="147" width="26" height="14" rx="2" stroke-width="1.6" />
    <circle class="art-accent" cx="60" cy="138" r="2.4" />
    <circle class="art-accent" cx="112" cy="170" r="2.4" />
  </svg>

  <svg class="grammar-side grammar-stamp" viewBox="0 0 130 130" fill="none" aria-hidden="true">
    <ellipse class="art-shadow" cx="65" cy="120" rx="42" ry="5" />

    <!-- the ink pad, ajar -->
    <path class="art-wood-deep" d="M12 96h40v20H12Z" stroke-width="2.5" />
    <path class="art-accent-soft" d="M16 99h32v11H16Z" stroke-width="1.6" />

    <!-- the imprint it leaves: a ring with a tick and two ruled lines -->
    <g transform="rotate(-9 84 100)">
      <circle class="art-ring" cx="84" cy="100" r="21" stroke-width="2.4" />
      <path class="art-accent" d="m75 100 6 6 12-13" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path class="art-line" d="M70 112h28M74 117h20" stroke-width="1.6" />
    </g>

    <!-- the stamp itself: a wooden knob over an inked base -->
    <path class="art-accent" d="M50 32q15-9 30 0v12H50Z" stroke-width="2.5" />
    <path class="art-wood" d="M56 44h18v22H56Z" stroke-width="2.5" />
    <path class="art-wood-deep" d="M46 66h38v12H46Z" stroke-width="2.5" />
    <path class="art-line" d="M50 78h30" stroke-width="2" />
  </svg>
</div>

<style>
  .grammar-scenery {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* Warm study wall: a soft vignette, a fine grid and faint vertical seams. */
  .grammar-wall {
    position: absolute;
    inset: 0;
    background-color: #f1e8d8;
    background-image:
      radial-gradient(circle at 50% 26%, rgba(255, 255, 255, 0.5), transparent 62%),
      linear-gradient(rgba(23, 42, 69, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(23, 42, 69, 0.028) 1px, transparent 1px),
      repeating-linear-gradient(90deg, transparent 0 6.5rem, rgba(23, 42, 69, 0.03) 6.5rem calc(6.5rem + 1px));
    background-size:
      auto,
      24px 24px,
      24px 24px,
      auto;
  }
  .grammar-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 11rem rgba(23, 42, 69, 0.1);
  }
  :global(html.dark) .grammar-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 22%, rgba(230, 165, 39, 0.1), transparent 62%),
      linear-gradient(rgba(255, 253, 247, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 253, 247, 0.035) 1px, transparent 1px),
      repeating-linear-gradient(90deg, transparent 0 6.5rem, rgba(255, 253, 247, 0.035) 6.5rem calc(6.5rem + 1px));
    background-size:
      auto,
      24px 24px,
      24px 24px,
      auto;
  }
  :global(html.dark) .grammar-wall::after {
    box-shadow: inset 0 0 13rem rgba(0, 0, 0, 0.45);
  }

  /* Warm light from the lamp above, a green spill from the exercise sheet below. */
  .grammar-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(55% 42% at 50% 0%, color-mix(in srgb, var(--sun) 22%, transparent), transparent 72%),
      radial-gradient(48% 40% at 50% 104%, color-mix(in srgb, var(--skill-grammar) 14%, transparent), transparent 72%);
    animation: grammar-glow-breathe 10s ease-in-out infinite;
  }
  @keyframes grammar-glow-breathe {
    50% {
      opacity: 0.7;
    }
  }

  /* The rounded front edge of the desk the book rests on. */
  .grammar-desk {
    position: absolute;
    left: -6%;
    right: -6%;
    bottom: -2.5rem;
    height: clamp(5.5rem, 17vh, 9rem);
    border-radius: 50% 50% 0 0 / clamp(1.6rem, 4vw, 3.2rem) clamp(1.6rem, 4vw, 3.2rem) 0 0;
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--clay) 7%, var(--paper-2)),
      color-mix(in srgb, var(--clay) 28%, var(--paper-3))
    );
    box-shadow:
      inset 0 4px 0 color-mix(in srgb, var(--clay) 32%, var(--paper)),
      inset 0 12px 20px rgba(23, 42, 69, 0.08);
  }
  .grammar-desk::before {
    content: '';
    position: absolute;
    left: 9%;
    right: 9%;
    top: 0.6rem;
    border-top: 2px dashed color-mix(in srgb, var(--clay) 32%, transparent);
    border-radius: 50%;
  }
  :global(html.dark) .grammar-desk {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--clay) 15%, #213a5d),
      color-mix(in srgb, var(--clay) 26%, #172a45)
    );
    box-shadow:
      inset 0 4px 0 rgba(255, 253, 247, 0.08),
      inset 0 12px 20px rgba(0, 0, 0, 0.3);
  }

  /* Loose sentence strips, pinned and slightly askew. */
  .grammar-strip {
    position: absolute;
    width: clamp(5.5rem, 9vw, 8rem);
    height: clamp(1.7rem, 3vw, 2.4rem);
    border: 1.5px solid color-mix(in srgb, var(--ink) 42%, transparent);
    border-radius: 4px 6px 5px 7px;
    background:
      repeating-linear-gradient(0deg, transparent 0 7px, color-mix(in srgb, var(--ink) 7%, transparent) 7px 8px),
      #fffdf7;
    box-shadow: 2px 3px 0 color-mix(in srgb, var(--ink) 12%, transparent);
    opacity: 0.55;
  }
  .grammar-strip::after {
    content: '';
    position: absolute;
    inset: 6px 8px;
    border-bottom: 1.5px dashed color-mix(in srgb, var(--ink) 26%, transparent);
  }
  .grammar-strip-a {
    top: 16%;
    left: max(-1rem, calc(50% - 25rem));
    rotate: -7deg;
    animation: grammar-drift 11s ease-in-out infinite;
  }
  .grammar-strip-b {
    top: 34%;
    right: max(-1rem, calc(50% - 25rem));
    rotate: 5deg;
    width: clamp(4.5rem, 7vw, 6.5rem);
    animation: grammar-drift 13s ease-in-out 1.5s infinite reverse;
  }
  .grammar-strip-c {
    top: 9%;
    right: max(2rem, calc(50% - 18rem));
    rotate: -3deg;
    width: clamp(4rem, 6vw, 5.5rem);
    opacity: 0.35;
    animation: grammar-drift 15s ease-in-out 3s infinite;
  }
  :global(html.dark) .grammar-strip {
    background: repeating-linear-gradient(0deg, transparent 0 7px, rgba(255, 253, 247, 0.08) 7px 8px), #213a5d;
    border-color: rgba(255, 253, 247, 0.25);
    box-shadow: 2px 3px 0 rgba(0, 0, 0, 0.3);
  }
  @keyframes grammar-drift {
    50% {
      translate: 0 -0.5rem;
    }
  }

  /* The book, chart and stamp sit beside the panel, so they only appear when there is room. */
  .grammar-side {
    position: absolute;
    bottom: clamp(1rem, 4vh, 2.6rem);
    height: auto;
    overflow: visible;
  }
  .grammar-book {
    left: max(-1rem, calc(50% - 30rem));
    width: clamp(10rem, 15vw, 13.5rem);
    rotate: -1deg;
    filter: drop-shadow(0 12px 10px rgba(23, 42, 69, 0.14));
  }
  .grammar-chart {
    right: max(-1rem, calc(50% - 30rem));
    bottom: clamp(6rem, 17vh, 9.5rem);
    width: clamp(7rem, 10.5vw, 9.5rem);
    rotate: 1.6deg;
    filter: drop-shadow(0 10px 12px rgba(23, 42, 69, 0.12));
  }
  .grammar-stamp {
    right: max(1.5rem, calc(50% - 25rem));
    width: clamp(5.5rem, 8vw, 7rem);
    rotate: -2deg;
    filter: drop-shadow(0 8px 8px rgba(23, 42, 69, 0.12));
  }
  @media (max-width: 900px) {
    .grammar-side {
      display: none;
    }
    /* On a phone the page fills the top, so the loose strips lie on the free wall above the desk. */
    .grammar-strip-a {
      top: 66%;
      left: 7%;
    }
    .grammar-strip-b {
      top: 71%;
      right: 9%;
    }
    .grammar-strip-c {
      top: 78%;
      right: 52%;
    }
  }

  @media (max-width: 900px) and (max-height: 720px) {
    .grammar-strip {
      display: none;
    }
  }

  /* One little palette for the hand-drawn pieces, swapped as a whole in dark mode. */
  .grammar-book,
  .grammar-chart,
  .grammar-stamp {
    --art-ink: color-mix(in srgb, var(--ink) 78%, transparent);
    --art-paper: #fffdf7;
    --art-wood: color-mix(in srgb, var(--clay) 18%, #fffdf7);
    --art-wood-deep: color-mix(in srgb, var(--clay) 38%, #fffdf7);
    --art-accent: var(--skill-grammar);
  }
  :global(html.dark) .grammar-book,
  :global(html.dark) .grammar-chart,
  :global(html.dark) .grammar-stamp {
    --art-ink: color-mix(in srgb, var(--paper) 68%, transparent);
    --art-paper: #213a5d;
    --art-wood: color-mix(in srgb, var(--clay) 30%, #172a45);
    --art-wood-deep: color-mix(in srgb, var(--clay) 46%, #172a45);
  }

  .grammar-side :global(.art-line) {
    fill: none;
    stroke: var(--art-ink);
  }
  .grammar-side :global(.art-paper) {
    fill: var(--art-paper);
    stroke: var(--art-ink);
  }
  .grammar-side :global(.art-wood) {
    fill: var(--art-wood);
    stroke: var(--art-ink);
  }
  .grammar-side :global(.art-wood-deep) {
    fill: var(--art-wood-deep);
    stroke: var(--art-ink);
  }
  .grammar-side :global(.art-inset) {
    fill: color-mix(in srgb, var(--art-wood) 35%, var(--art-paper));
  }
  .grammar-side :global(.art-accent) {
    fill: var(--art-accent);
    stroke: var(--art-ink);
  }
  .grammar-side :global(.art-accent-soft) {
    fill: color-mix(in srgb, var(--art-accent) 45%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .grammar-side :global(.art-column) {
    fill: color-mix(in srgb, var(--art-accent) 12%, transparent);
  }
  .grammar-side :global(.art-shadow) {
    fill: color-mix(in srgb, var(--ink) 16%, transparent);
  }
  .grammar-side :global(.art-rule) {
    fill: none;
    stroke: color-mix(in srgb, var(--art-ink) 32%, transparent);
    stroke-width: 1.2;
  }
  .grammar-side :global(.art-margin) {
    fill: none;
    stroke: color-mix(in srgb, #c0392b 55%, transparent);
  }
  .grammar-side :global(.art-write) {
    fill: none;
    stroke: var(--art-ink);
    stroke-linecap: round;
  }
  .grammar-side :global(.art-write-faint) {
    fill: none;
    stroke: color-mix(in srgb, var(--art-ink) 45%, transparent);
    stroke-linecap: round;
  }
  .grammar-side :global(.art-write-no) {
    fill: none;
    stroke: color-mix(in srgb, #c0392b 60%, transparent);
    stroke-linecap: round;
  }
  .grammar-side :global(.art-no) {
    fill: none;
    stroke: color-mix(in srgb, #c0392b 60%, transparent);
    stroke-linecap: round;
  }
  .grammar-side :global(.art-ring) {
    fill: none;
    stroke: color-mix(in srgb, var(--art-accent) 70%, var(--art-ink));
  }

  @media (prefers-reduced-motion: reduce) {
    .grammar-glow,
    .grammar-strip {
      animation: none;
    }
  }
</style>
