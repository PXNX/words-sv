<script lang="ts">
  // Decorative stage for Wordle: a letterpress workshop of printed sheets, ink stamps, a type
  // case and loose tiles. Purely visual, so it is hidden from assistive tech and never takes
  // pointer events; everything is sized in the stage's own box so it frames any screen.
  const caseRows = [
    ['A', 'B', 'C', 'D'],
    ['E', 'F', 'G', ''],
    ['H', 'I', 'J', 'K'],
    ['L', 'M', '', 'N'],
    ['O', 'P', 'Q', 'R'],
    ['S', 'T', 'U', 'V'],
  ];
</script>

<div class="scenery" aria-hidden="true">
  <span class="scenery-glow"></span>
  <span class="scenery-desk"></span>

  <!-- A press mark on the paper: an oversized ampersand, barely there. -->
  <svg class="piece watermark" viewBox="0 0 200 200" fill="none">
    <text x="100" y="150" text-anchor="middle" class="mark-text">&amp;</text>
  </svg>

  <!-- Printed sheet, left: ruled lines and a folded corner. -->
  <svg class="piece sheet-left" viewBox="0 0 160 210" fill="none">
    <path class="paper" d="M10 6 H130 L152 28 V204 H10 Z" />
    <path class="paper-fold" d="M130 6 V28 H152" />
    <path class="rule-strong" d="M30 44 H96" />
    <g class="rule">
      <path d="M30 62 H132" />
      <path d="M30 76 H112" />
      <path d="M30 90 H126" />
      <path d="M30 104 H88" />
      <path d="M30 132 H120" />
      <path d="M30 146 H104" />
      <path d="M30 160 H130" />
      <path d="M30 174 H96" />
    </g>
    <circle class="pin" cx="30" cy="24" r="3.5" />
  </svg>

  <!-- A second sheet peeking out on the other side. -->
  <svg class="piece sheet-right" viewBox="0 0 160 210" fill="none">
    <path class="paper" d="M8 22 H128 L150 44 V202 H8 Z" />
    <path class="paper-fold" d="M128 22 V44 H150" />
    <g class="rule">
      <path d="M28 70 H128" />
      <path d="M28 84 H108" />
      <path d="M28 98 H122" />
      <path d="M28 112 H84" />
      <path d="M28 140 H116" />
      <path d="M28 154 H100" />
    </g>
  </svg>

  <!-- Rubber stamp with a two-letter mark. -->
  <svg class="piece stamp-top" viewBox="0 0 120 120" fill="none">
    <circle class="stamp" cx="60" cy="60" r="45" />
    <circle class="stamp-thin" cx="60" cy="60" r="36" />
    <g class="stamp-thin">
      <path d="M60 7 v8" />
      <path d="M60 105 v8" />
      <path d="M7 60 h8" />
      <path d="M105 60 h8" />
      <path d="M23 23 l6 6" />
      <path d="M91 91 l6 6" />
      <path d="M97 23 l-6 6" />
      <path d="M29 91 l-6 6" />
    </g>
    <text x="60" y="74" text-anchor="middle" class="stamp-text">Aa</text>
  </svg>

  <!-- A leaning stack of letter tiles. -->
  <svg class="piece tiles-left" viewBox="0 0 150 170" fill="none">
    <g transform="rotate(-7 75 85)">
      <rect class="tile" x="12" y="80" width="62" height="62" rx="9" />
      <text class="tile-letter" x="43" y="123" text-anchor="middle">A</text>
      <rect class="tile tile-sun" x="46" y="48" width="62" height="62" rx="9" />
      <text class="tile-letter" x="77" y="91" text-anchor="middle">B</text>
      <rect class="tile tile-play" x="78" y="16" width="62" height="62" rx="9" />
      <text class="tile-letter" x="109" y="59" text-anchor="middle">C</text>
    </g>
  </svg>

  <!-- Ink bottle and one more tile, right of the board. -->
  <svg class="piece ink-right" viewBox="0 0 170 170" fill="none">
    <g transform="rotate(5 85 90)">
      <rect class="tile tile-sun" x="78" y="30" width="58" height="58" rx="9" />
      <text class="tile-letter" x="107" y="70" text-anchor="middle">D</text>
      <rect class="ink-body" x="26" y="82" width="72" height="66" rx="12" />
      <rect class="ink-neck" x="46" y="64" width="32" height="22" rx="6" />
      <rect class="ink-cap" x="40" y="48" width="44" height="18" rx="5" />
      <path class="ink-label" d="M42 108 H82" />
      <path class="ink-label" d="M42 120 H68" />
      <path class="ink-drip" d="M62 148 q 5 9 0 14 q -5 -5 0 -14" />
    </g>
  </svg>

  <!-- Type case: little compartments with a letter in most of them (wide screens). -->
  <svg class="piece type-case" viewBox="0 0 140 220" fill="none">
    <rect class="tray" x="5" y="5" width="130" height="210" rx="12" />
    {#each caseRows as row, r}
      {#each row as letter, c}
        {@const x = 17 + c * 30}
        {@const y = 17 + r * 30}
        <rect class="cell" {x} {y} width="24" height="24" rx="3" />
        {#if letter}<text class="case-letter" x={x + 12} y={y + 17} text-anchor="middle">{letter}</text>{/if}
      {/each}
    {/each}
  </svg>

  <!-- A ruler edge with tick marks (wide screens). -->
  <svg class="piece ruler" viewBox="0 0 40 260" fill="none">
    <rect class="tray" x="8" y="4" width="24" height="252" rx="5" />
    {#each Array(13) as _, i}
      <path class="tick" d={`M8 ${12 + i * 19} H${i % 2 ? 18 : 24}`} />
    {/each}
  </svg>
</div>

<style>
  .scenery {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .scenery-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(60% 50% at 84% 6%, color-mix(in oklch, var(--sun) 28%, transparent), transparent 70%),
      radial-gradient(50% 45% at 8% 92%, color-mix(in oklch, var(--skill-play) 20%, transparent), transparent 70%);
  }
  /* Faint printed grid, like graph paper under the scene. */
  .scenery::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(90deg, color-mix(in oklch, var(--text) 5%, transparent) 1px, transparent 1px),
      linear-gradient(0deg, color-mix(in oklch, var(--text) 4%, transparent) 1px, transparent 1px);
    background-size: 42px 42px;
    opacity: 0.7;
  }
  .scenery-desk {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 26%;
    border-top: 2px dashed color-mix(in oklch, var(--text) 14%, transparent);
    background: linear-gradient(180deg, transparent, color-mix(in oklch, var(--clay) 10%, transparent));
  }

  .piece {
    position: absolute;
    height: auto;
    overflow: visible;
  }
  .watermark {
    left: 50%;
    top: 46%;
    translate: -50% -50%;
    width: min(64vw, 24rem);
    opacity: 0.05;
  }
  .mark-text {
    fill: var(--text);
    font-family: 'DM Serif Display', serif;
    font-size: 180px;
  }

  .paper {
    fill: color-mix(in oklch, var(--surface) 82%, transparent);
    stroke: color-mix(in oklch, var(--text) 26%, transparent);
    stroke-width: 1.5;
  }
  .paper-fold {
    fill: none;
    stroke: color-mix(in oklch, var(--text) 30%, transparent);
    stroke-width: 1.5;
  }
  .rule {
    stroke: color-mix(in oklch, var(--text) 20%, transparent);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .rule-strong {
    stroke: color-mix(in oklch, var(--text) 30%, transparent);
    stroke-width: 3.5;
    stroke-linecap: round;
  }
  .pin {
    fill: var(--clay);
  }

  .stamp {
    fill: none;
    stroke: var(--clay);
    stroke-width: 3;
  }
  .stamp-thin {
    fill: none;
    stroke: var(--clay);
    stroke-width: 1.6;
  }
  .stamp-text {
    fill: var(--clay);
    font-family: 'DM Serif Display', serif;
    font-size: 36px;
  }

  .tile {
    fill: var(--surface);
    stroke: color-mix(in oklch, var(--text) 55%, transparent);
    stroke-width: 2;
  }
  .tile-sun {
    fill: color-mix(in oklch, var(--sun) 42%, var(--surface));
  }
  .tile-play {
    fill: color-mix(in oklch, var(--skill-play) 38%, var(--surface));
  }
  .tile-letter {
    fill: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 30px;
    font-weight: 900;
  }

  .ink-body,
  .ink-neck {
    fill: color-mix(in oklch, var(--skill-play) 55%, var(--surface));
    stroke: color-mix(in oklch, var(--text) 45%, transparent);
    stroke-width: 2;
  }
  .ink-cap {
    fill: var(--ink);
  }
  .ink-label {
    stroke: color-mix(in oklch, var(--paper) 80%, transparent);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .ink-drip {
    fill: var(--skill-play);
  }

  .tray {
    fill: color-mix(in oklch, var(--surface) 76%, transparent);
    stroke: color-mix(in oklch, var(--text) 30%, transparent);
    stroke-width: 1.5;
  }
  .cell {
    fill: color-mix(in oklch, var(--text) 6%, transparent);
    stroke: color-mix(in oklch, var(--text) 18%, transparent);
    stroke-width: 1;
  }
  .case-letter {
    fill: color-mix(in oklch, var(--text) 70%, transparent);
    font-family: 'DM Sans', sans-serif;
    font-size: 12px;
    font-weight: 900;
  }
  .tick {
    stroke: color-mix(in oklch, var(--text) 35%, transparent);
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  :global(html.dark) .stamp,
  :global(html.dark) .stamp-thin {
    stroke: var(--sun);
  }
  :global(html.dark) .stamp-text {
    fill: var(--sun);
  }
  :global(html.dark) .pin {
    fill: var(--sun);
  }
  :global(html.dark) .ink-cap {
    fill: var(--paper);
  }

  /* Placements: corners and edges, leaving the middle free for the board. On wide screens the
     flanking pieces keep a steady distance from the centre instead of drifting to the edges. */
  .sheet-left {
    left: max(1.5%, calc(50% - 29rem));
    top: 16%;
    width: clamp(5.5rem, 13vw, 9.5rem);
    rotate: -8deg;
    opacity: 0.8;
    animation: scenery-drift 11s ease-in-out infinite alternate;
  }
  .sheet-right {
    right: max(1.5%, calc(50% - 29rem));
    bottom: 16%;
    width: clamp(5rem, 12vw, 8.5rem);
    rotate: 7deg;
    opacity: 0.7;
    animation: scenery-drift 13s ease-in-out infinite alternate-reverse;
  }
  .stamp-top {
    left: 6%;
    top: 6%;
    width: clamp(3rem, 7vw, 4.8rem);
    rotate: -10deg;
    opacity: 0.85;
  }
  .tiles-left {
    left: max(3%, calc(50% - 27rem));
    bottom: 6%;
    width: clamp(4.2rem, 9vw, 6.6rem);
    rotate: -3deg;
    animation: scenery-drift 9s ease-in-out infinite alternate;
  }
  .ink-right {
    right: max(3%, calc(50% - 27rem));
    top: 12%;
    width: clamp(4.4rem, 10vw, 7rem);
    rotate: 4deg;
  }
  .type-case {
    right: max(2%, calc(50% - 24rem));
    top: 36%;
    width: clamp(4rem, 8vw, 6rem);
    rotate: 3deg;
    opacity: 0.75;
    display: none;
  }
  .ruler {
    left: max(2%, calc(50% - 23rem));
    top: 46%;
    width: clamp(1.2rem, 2.4vw, 2rem);
    opacity: 0.5;
    display: none;
  }
  @media (min-width: 1024px) {
    .type-case,
    .ruler {
      display: block;
    }
  }

  /* Phones: fewer pieces, fainter, tucked into the corners so the board stays clear. */
  @media (max-width: 760px) {
    .sheet-right,
    .ink-right {
      display: none;
    }
    .sheet-left {
      width: 4.6rem;
      left: -1.2rem;
      top: 8%;
      opacity: 0.5;
    }
    .stamp-top {
      width: 2.6rem;
      opacity: 0.6;
    }
    .tiles-left {
      width: 3.8rem;
      left: -0.6rem;
      bottom: 3%;
      opacity: 0.55;
    }
  }

  @keyframes scenery-drift {
    to {
      translate: 0 -7px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .piece {
      animation: none !important;
    }
  }
</style>
