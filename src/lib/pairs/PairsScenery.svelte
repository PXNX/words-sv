<!--
  The stage behind the Pairs board: a dotted paper wall, a warm lamp glow, the edge of a card
  table, a memory cabinet on the left and a banker's lamp on the right. It is purely decoration,
  so the whole layer is hidden from assistive tech. The side pieces only show when the screen is
  wide enough to leave room beside the play panel. The play colour (--skill-play) is the accent.
-->
<div class="pairs-scenery" aria-hidden="true">
  <div class="pairs-wall"></div>
  <div class="pairs-glow"></div>
  <div class="pairs-table"></div>

  <svg class="pairs-side pairs-cabinet" viewBox="0 0 220 340" fill="none" aria-hidden="true">
    <ellipse class="art-shadow" cx="110" cy="331" rx="88" ry="7" />
    <path class="art-line" d="M64 304 56 330M156 304 164 330" stroke-width="6" stroke-linecap="round" />

    <!-- cabinet body, crown and inner back -->
    <path class="art-paper" d="M42 60h136q8 0 8 8v232q0 8-8 8H42q-8 0-8-8V68q0-8 8-8Z" stroke-width="3" />
    <path class="art-wood" d="M28 48q82-8 164 0v16q-82-7-164 0Z" stroke-width="3" />
    <circle class="art-wood" cx="110" cy="43" r="5" stroke-width="2.5" />
    <rect class="art-inset" x="44" y="72" width="132" height="222" rx="4" />

    <!-- three shelves, each with a hand-drawn thickness line -->
    <path class="art-line" d="M44 134h132" stroke-width="4" stroke-linecap="round" />
    <path class="art-line" d="M46 138h128" stroke-width="1.5" opacity=".35" />
    <path class="art-line" d="M44 202h132" stroke-width="4" stroke-linecap="round" />
    <path class="art-line" d="M46 206h128" stroke-width="1.5" opacity=".35" />
    <path class="art-line" d="M44 270h132" stroke-width="4" stroke-linecap="round" />
    <path class="art-line" d="M46 274h128" stroke-width="1.5" opacity=".35" />

    <!-- top shelf: two standing cards and a row of books -->
    <g transform="rotate(-7 74 105)">
      <rect class="art-card" x="62" y="86" width="26" height="38" rx="3" stroke-width="2" />
      <path class="art-line" d="m75 100 7 10-7 10-7-10Z" stroke-width="1.5" />
    </g>
    <rect class="art-card" x="96" y="82" width="26" height="42" rx="3" stroke-width="2" />
    <path class="art-line" d="m109 98 6 9-6 9-6-9Z" stroke-width="1.5" />
    <rect class="art-wood-deep" x="132" y="96" width="9" height="32" rx="2" stroke-width="2" />
    <rect class="art-accent-soft" x="143" y="88" width="8" height="40" rx="2" stroke-width="2" />
    <rect class="art-wood" x="153" y="100" width="10" height="28" rx="2" stroke-width="2" />

    <!-- middle shelf: a leaning stack of books and a candle -->
    <rect class="art-wood" x="54" y="184" width="56" height="9" rx="2" stroke-width="2" />
    <rect class="art-wood-deep" x="58" y="175" width="48" height="9" rx="2" stroke-width="2" />
    <rect class="art-accent-soft" x="52" y="166" width="56" height="9" rx="2" stroke-width="2" />
    <rect class="art-paper" x="140" y="168" width="20" height="26" rx="3" stroke-width="2" />
    <path class="art-flame" d="M150 160q6-8 0-14-6 6 0 14Z" />
    <circle class="art-accent" cx="150" cy="162" r="2" />

    <!-- bottom shelf: cards laid flat and a little framed picture -->
    <g transform="rotate(5 79 234)">
      <rect class="art-card" x="58" y="218" width="42" height="28" rx="3" stroke-width="2" />
    </g>
    <g transform="rotate(-4 75 246)">
      <rect class="art-card" x="54" y="230" width="42" height="28" rx="3" stroke-width="2" />
      <path class="art-line" d="m75 238 8 6-8 6-8-6Z" stroke-width="1.4" />
    </g>
    <rect class="art-wood" x="128" y="214" width="42" height="46" rx="3" stroke-width="2.5" />
    <rect class="art-paper" x="134" y="220" width="30" height="34" rx="2" stroke-width="1.5" />
    <path class="art-line" d="M136 248 145 236l6 6 5-5 6 11Z" stroke-width="1.5" />
    <circle class="art-accent" cx="143" cy="228" r="3" />

    <!-- drawer at the base -->
    <rect class="art-wood-deep" x="50" y="276" width="120" height="24" rx="4" stroke-width="2.5" />
    <circle class="art-accent" cx="110" cy="288" r="4" stroke-width="2" />
  </svg>

  <svg class="pairs-side pairs-lamp" viewBox="0 0 180 260" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="pairs-lamp-cone" x1="90" y1="128" x2="90" y2="250" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#f2c26a" stop-opacity=".5" />
        <stop offset="1" stop-color="#f2c26a" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path d="M50 128h80l40 120H10Z" fill="url(#pairs-lamp-cone)" />
    <ellipse class="art-wood-deep" cx="90" cy="240" rx="44" ry="9" stroke-width="3" />
    <path class="art-line" d="M90 236V152" stroke-width="5" stroke-linecap="round" />
    <circle class="art-wood" cx="90" cy="150" r="4" stroke-width="2" />
    <path class="art-shade" d="M38 128q14-44 52-46 38 2 52 46Z" stroke-width="3" />
    <path class="art-line" d="M38 128h104" stroke-width="4" stroke-linecap="round" />
    <circle class="art-accent" cx="90" cy="76" r="4" stroke-width="2" />
    <path class="art-line" d="M130 130q5 10-1 18" stroke-width="1.6" stroke-linecap="round" />
    <circle class="art-accent" cx="129" cy="150" r="2.5" />
    <circle class="art-spark" cx="66" cy="172" r="2" />
    <circle class="art-spark" cx="112" cy="196" r="1.5" />
    <circle class="art-spark" cx="84" cy="214" r="1.5" />
  </svg>
</div>

<style>
  .pairs-scenery {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* Dotted paper wall with faint vertical seams, like the boards of a study. */
  .pairs-wall {
    position: absolute;
    inset: 0;
    background-color: #f3ebdb;
    background-image:
      radial-gradient(circle at 50% 28%, rgba(255, 255, 255, 0.55), transparent 62%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.05) 1.4px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 5.5rem, rgba(23, 42, 69, 0.035) 5.5rem calc(5.5rem + 1px));
    background-size:
      auto,
      1.6rem 1.6rem,
      auto;
  }
  .pairs-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 10rem rgba(23, 42, 69, 0.1);
  }
  :global(html.dark) .pairs-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 24%, rgba(230, 165, 39, 0.1), transparent 62%),
      radial-gradient(circle at 0 0, rgba(255, 253, 247, 0.05) 1.4px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 5.5rem, rgba(255, 253, 247, 0.04) 5.5rem calc(5.5rem + 1px));
  }
  :global(html.dark) .pairs-wall::after {
    box-shadow: inset 0 0 12rem rgba(0, 0, 0, 0.42);
  }

  /* Warm light from above, a cooler spill from the table below. */
  .pairs-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(55% 42% at 50% 0%, color-mix(in oklch, var(--sun) 24%, transparent), transparent 72%),
      radial-gradient(48% 40% at 50% 105%, color-mix(in oklch, var(--skill-play) 16%, transparent), transparent 72%);
    animation: pairs-glow-breathe 9s ease-in-out infinite;
  }
  @keyframes pairs-glow-breathe {
    50% {
      opacity: 0.72;
    }
  }

  /* The rounded front edge of the card table. */
  .pairs-table {
    position: absolute;
    left: -6%;
    right: -6%;
    bottom: -2.5rem;
    height: clamp(6rem, 18vh, 9.5rem);
    border-radius: 50% 50% 0 0 / clamp(1.6rem, 4vw, 3.2rem) clamp(1.6rem, 4vw, 3.2rem) 0 0;
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 8%, var(--paper-2)),
      color-mix(in oklch, var(--clay) 30%, var(--paper-3))
    );
    box-shadow:
      inset 0 4px 0 color-mix(in oklch, var(--clay) 35%, var(--paper)),
      inset 0 12px 20px rgba(23, 42, 69, 0.08);
  }
  .pairs-table::before {
    content: '';
    position: absolute;
    left: 9%;
    right: 9%;
    top: 0.6rem;
    border-top: 2px dashed color-mix(in oklch, var(--clay) 35%, transparent);
    border-radius: 50%;
  }
  :global(html.dark) .pairs-table {
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 16%, #213a5d),
      color-mix(in oklch, var(--clay) 28%, #172a45)
    );
    box-shadow:
      inset 0 4px 0 rgba(255, 253, 247, 0.08),
      inset 0 12px 20px rgba(0, 0, 0, 0.3);
  }

  /* The cabinet and lamp sit beside the panel, so they only appear when there is room. */
  .pairs-side {
    position: absolute;
    bottom: clamp(1rem, 4vh, 2.6rem);
    height: auto;
    overflow: visible;
  }
  .pairs-cabinet {
    left: max(-1rem, calc(50% - 30rem));
    width: clamp(9rem, 13.5vw, 12.5rem);
    rotate: -1.2deg;
    filter: drop-shadow(0 12px 10px rgba(23, 42, 69, 0.14));
  }
  .pairs-lamp {
    right: max(-1rem, calc(50% - 30rem));
    width: clamp(8rem, 12vw, 11rem);
    rotate: 1deg;
    filter: drop-shadow(0 10px 12px rgba(23, 42, 69, 0.12));
  }
  @media (max-width: 900px) {
    .pairs-side {
      display: none;
    }
  }

  /* One little palette for the hand-drawn pieces, swapped as a whole in dark mode. */
  .pairs-cabinet,
  .pairs-lamp {
    --art-ink: color-mix(in oklch, var(--ink) 78%, transparent);
    --art-paper: #fffdf7;
    --art-wood: color-mix(in oklch, var(--clay) 18%, #fffdf7);
    --art-wood-deep: color-mix(in oklch, var(--clay) 36%, #fffdf7);
    --art-accent: var(--skill-play);
  }
  :global(html.dark) .pairs-cabinet,
  :global(html.dark) .pairs-lamp {
    --art-ink: color-mix(in oklch, var(--paper) 68%, transparent);
    --art-paper: #213a5d;
    --art-wood: color-mix(in oklch, var(--clay) 30%, #172a45);
    --art-wood-deep: color-mix(in oklch, var(--clay) 46%, #172a45);
  }

  .pairs-side :global(.art-line) {
    fill: none;
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-paper) {
    fill: var(--art-paper);
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-wood) {
    fill: var(--art-wood);
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-wood-deep) {
    fill: var(--art-wood-deep);
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-card) {
    fill: color-mix(in oklch, var(--art-accent) 18%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-accent) {
    fill: var(--art-accent);
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-accent-soft) {
    fill: color-mix(in oklch, var(--art-accent) 45%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-inset) {
    fill: color-mix(in oklch, var(--art-wood) 40%, var(--art-paper));
  }
  .pairs-side :global(.art-shadow) {
    fill: color-mix(in oklch, var(--ink) 16%, transparent);
  }
  .pairs-side :global(.art-shade) {
    fill: color-mix(in oklch, var(--art-accent) 55%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .pairs-side :global(.art-flame) {
    fill: var(--sun);
    opacity: 0.8;
  }
  .pairs-side :global(.art-spark) {
    fill: var(--sun);
    opacity: 0.55;
  }

  @media (prefers-reduced-motion: reduce) {
    .pairs-glow {
      animation: none;
    }
  }
</style>
