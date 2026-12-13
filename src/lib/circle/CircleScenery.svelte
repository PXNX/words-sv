<!--
  The stage behind the Circle board. The crossword is played in a print shop (type case, ink
  roller, press wheel); the definitions round in a dictionary library (book spines, reading
  lamp, index cards). Purely decoration, so the whole layer is hidden from assistive tech.
  The side pieces only show when the screen is wide enough to leave room beside the board.
  The play colour (--skill-play) is the accent, as in the Pairs stage.
-->
<script lang="ts">
  let { variant = 'crossword' }: { variant?: 'crossword' | 'definitions' } = $props();
  const isLibrary = $derived(variant === 'definitions');
</script>

<div class="circle-scenery" class:is-library={isLibrary} aria-hidden="true">
  <div class="stage-wall"></div>
  <div class="stage-glow"></div>
  <div class="stage-desk"></div>
  <div class="stage-motes"></div>

  {#if isLibrary}
    <!-- Left wing: a tall dictionary shelf with worn spines and a card catalogue. -->
    <svg class="stage-side side-left library-shelf" viewBox="0 0 220 340" fill="none" aria-hidden="true">
      <ellipse class="art-shadow" cx="110" cy="331" rx="88" ry="7" />
      <path class="art-line" d="M62 306 54 330M158 306 166 330" stroke-width="6" stroke-linecap="round" />

      <path class="art-paper" d="M40 52h140q8 0 8 8v246q0 8-8 8H40q-8 0-8-8V60q0-8 8-8Z" stroke-width="3" />
      <path class="art-wood" d="M26 42q84-9 168 0v16q-84-8-168 0Z" stroke-width="3" />
      <rect class="art-inset" x="42" y="64" width="136" height="238" rx="4" />
      <path class="art-line" d="M42 136h136M42 210h136M42 284h136" stroke-width="4" stroke-linecap="round" />
      <path class="art-line" d="M44 140h132M44 214h132M44 288h132" stroke-width="1.5" opacity=".3" />

      <!-- top shelf: two thick dictionaries and a leaning card. -->
      <rect class="art-wood-deep" x="52" y="92" width="15" height="42" rx="2" stroke-width="2" />
      <rect class="art-accent-soft" x="70" y="84" width="13" height="50" rx="2" stroke-width="2" />
      <rect class="art-wood" x="86" y="98" width="11" height="36" rx="2" stroke-width="2" />
      <g transform="rotate(-8 122 118)">
        <rect class="art-card" x="110" y="96" width="28" height="40" rx="3" stroke-width="2" />
        <path class="art-line" d="M117 108h14M117 116h14M117 124h9" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <rect class="art-accent-soft" x="148" y="90" width="10" height="44" rx="2" stroke-width="2" />
      <rect class="art-wood" x="160" y="102" width="12" height="32" rx="2" stroke-width="2" />

      <!-- middle shelf: a stack of books and an index-card box. -->
      <rect class="art-wood" x="54" y="190" width="58" height="10" rx="2" stroke-width="2" />
      <rect class="art-wood-deep" x="58" y="180" width="50" height="10" rx="2" stroke-width="2" />
      <rect class="art-accent-soft" x="52" y="170" width="58" height="10" rx="2" stroke-width="2" />
      <rect class="art-paper" x="128" y="168" width="40" height="32" rx="3" stroke-width="2" />
      <path class="art-line" d="M134 178h28M134 186h28M134 194h18" stroke-width="1.4" stroke-linecap="round" />
      <rect class="art-accent" x="145" y="162" width="16" height="7" rx="2" stroke-width="1.5" />

      <!-- bottom shelf: flat books and a little ink pot. -->
      <rect class="art-paper" x="52" y="252" width="62" height="14" rx="2" stroke-width="2" />
      <rect class="art-wood" x="56" y="238" width="62" height="14" rx="2" stroke-width="2" />
      <rect class="art-accent-soft" x="50" y="224" width="62" height="14" rx="2" stroke-width="2" />
      <path class="art-line" d="M142 252h22l-4 16h-14Z" stroke-width="2" />
      <circle class="art-accent" cx="153" cy="248" r="3" stroke-width="1.5" />
      <path class="art-line" d="M154 246v-12" stroke-width="1.6" stroke-linecap="round" />

      <rect class="art-wood-deep" x="48" y="294" width="124" height="20" rx="4" stroke-width="2.5" />
      <circle class="art-accent" cx="110" cy="304" r="4" stroke-width="2" />
    </svg>

    <!-- Right wing: a reading lamp over a tray of index cards. -->
    <svg class="stage-side side-right library-lamp" viewBox="0 0 180 280" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="circle-library-cone" x1="90" y1="118" x2="90" y2="266" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#f2c26a" stop-opacity=".55" />
          <stop offset="1" stop-color="#f2c26a" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="M46 118h88l38 138H8Z" fill="url(#circle-library-cone)" />
      <ellipse class="art-wood-deep" cx="90" cy="260" rx="46" ry="9" stroke-width="3" />
      <path class="art-line" d="M90 254V142" stroke-width="5" stroke-linecap="round" />
      <circle class="art-wood" cx="90" cy="140" r="4" stroke-width="2" />
      <path class="art-shade" d="M36 118q14-46 54-48 40 2 54 48Z" stroke-width="3" />
      <path class="art-line" d="M36 118h108" stroke-width="4" stroke-linecap="round" />
      <circle class="art-accent" cx="90" cy="64" r="4" stroke-width="2" />

      <!-- the card tray under the lamp -->
      <g transform="rotate(-4 110 238)">
        <rect class="art-card" x="78" y="216" width="66" height="34" rx="3" stroke-width="2" />
        <path class="art-line" d="M86 226h50M86 234h50M86 242h32" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <g transform="rotate(3 96 248)">
        <rect class="art-paper" x="58" y="228" width="66" height="34" rx="3" stroke-width="2" />
        <path class="art-line" d="M66 238h50M66 246h42" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <circle class="art-spark" cx="62" cy="176" r="2" />
      <circle class="art-spark" cx="118" cy="198" r="1.5" />
      <circle class="art-spark" cx="82" cy="214" r="1.5" />
    </svg>
  {:else}
    <!-- Left wing: a printer's type case with clue slips tucked in. -->
    <svg class="stage-side side-left type-case" viewBox="0 0 220 340" fill="none" aria-hidden="true">
      <ellipse class="art-shadow" cx="110" cy="331" rx="88" ry="7" />
      <path class="art-line" d="M64 308 56 330M156 308 164 330" stroke-width="6" stroke-linecap="round" />

      <path
        class="art-wood-deep"
        d="M32 74h156q10 0 10 10v214q0 10-10 10H32q-10 0-10-10V84q0-10 10-10Z"
        stroke-width="3"
      />
      <rect class="art-inset" x="32" y="84" width="156" height="204" rx="4" />
      <path class="art-line" d="M32 136h156M32 188h156M32 240h156" stroke-width="3" />
      <path class="art-line" d="M84 84v204M136 84v204" stroke-width="3" />

      <!-- compartments of metal type -->
      <rect class="art-type" x="42" y="94" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="60" y="94" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-accent-soft" x="96" y="94" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="146" y="94" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="164" y="94" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-wood" x="48" y="146" width="20" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="100" y="146" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-accent-soft" x="118" y="146" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="152" y="146" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-accent-soft" x="44" y="198" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="62" y="198" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-wood" x="104" y="198" width="22" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="156" y="198" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-type" x="48" y="250" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-accent-soft" x="108" y="250" width="14" height="14" rx="1.5" stroke-width="1.5" />
      <rect class="art-wood" x="154" y="250" width="22" height="14" rx="1.5" stroke-width="1.5" />

      <!-- clue slips poking out of the case -->
      <g transform="rotate(-7 60 62)">
        <path class="art-paper" d="M32 40h54l7 16-7 16H32Z" stroke-width="2" />
        <path class="art-line" d="M40 50h36M40 58h28" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <g transform="rotate(5 142 58)">
        <path class="art-card" d="M118 34h50l-5 15 5 15h-50Z" stroke-width="2" />
        <path class="art-line" d="M126 44h32M126 52h22" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <rect class="art-wood-deep" x="44" y="292" width="132" height="22" rx="4" stroke-width="2.5" />
      <circle class="art-accent" cx="110" cy="303" r="4" stroke-width="2" />
    </svg>

    <!-- Right wing: an ink roller resting against the press wheel. -->
    <svg class="stage-side side-right ink-roller" viewBox="0 0 180 280" fill="none" aria-hidden="true">
      <ellipse class="art-shadow" cx="90" cy="266" rx="58" ry="8" />

      <!-- the press wheel -->
      <circle class="art-wood" cx="90" cy="98" r="46" stroke-width="3" />
      <circle class="art-inset" cx="90" cy="98" r="34" stroke-width="2" />
      <path class="art-line" d="M90 52v92M44 98h92M58 66l64 64M122 66l-64 64" stroke-width="2" opacity=".55" />
      <circle class="art-accent" cx="90" cy="98" r="9" stroke-width="2" />
      <path class="art-line" d="M90 144v54" stroke-width="6" stroke-linecap="round" />
      <path class="art-line" d="M60 206h60" stroke-width="6" stroke-linecap="round" />
      <path class="art-line" d="M68 206v42M112 206v42" stroke-width="4" stroke-linecap="round" />

      <!-- the roller, angled across the bench -->
      <g transform="rotate(-14 92 224)">
        <rect class="art-wood-deep" x="48" y="214" width="66" height="20" rx="10" stroke-width="2.5" />
        <rect class="art-accent-soft" x="56" y="218" width="50" height="12" rx="6" stroke-width="1.8" />
        <path class="art-line" d="M114 224h24" stroke-width="4" stroke-linecap="round" />
        <path class="art-line" d="M138 224q10 0 10-8" stroke-width="4" stroke-linecap="round" />
      </g>
      <path class="art-paper" d="M36 244h70l8 14H36Z" stroke-width="2" />
      <path class="art-line" d="M44 251h48M44 256h34" stroke-width="1.4" stroke-linecap="round" />
      <circle class="art-spark" cx="132" cy="152" r="2" />
      <circle class="art-spark" cx="52" cy="176" r="1.5" />
    </svg>
  {/if}
</div>

<style>
  .circle-scenery {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* Paper wall with faint vertical seams: a press room, or a warmer library. */
  .stage-wall {
    position: absolute;
    inset: 0;
    background-color: #f3ebdb;
    background-image:
      radial-gradient(circle at 50% 26%, rgba(255, 255, 255, 0.5), transparent 62%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.05) 1.3px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 5.5rem, rgba(23, 42, 69, 0.03) 5.5rem calc(5.5rem + 1px));
    background-size:
      auto,
      1.5rem 1.5rem,
      auto;
  }
  .is-library .stage-wall {
    background-color: #f1e7d4;
    background-image:
      radial-gradient(circle at 50% 26%, rgba(255, 255, 255, 0.55), transparent 64%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.045) 1.3px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 4.4rem, rgba(164, 94, 56, 0.045) 4.4rem calc(4.4rem + 1px));
  }
  .stage-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 10rem rgba(23, 42, 69, 0.1);
  }
  :global(html.dark) .stage-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 24%, rgba(230, 165, 39, 0.1), transparent 62%),
      radial-gradient(circle at 0 0, rgba(255, 253, 247, 0.05) 1.3px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 5.5rem, rgba(255, 253, 247, 0.035) 5.5rem calc(5.5rem + 1px));
  }
  :global(html.dark) .stage-wall::after {
    box-shadow: inset 0 0 12rem rgba(0, 0, 0, 0.45);
  }

  /* Warm light from above, a cooler spill from the bench below. */
  .stage-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(55% 42% at 50% 0%, color-mix(in oklch, var(--sun) 22%, transparent), transparent 72%),
      radial-gradient(48% 40% at 50% 105%, color-mix(in oklch, var(--skill-play) 15%, transparent), transparent 72%);
    animation: stage-glow-breathe 9s ease-in-out infinite;
  }
  @keyframes stage-glow-breathe {
    50% {
      opacity: 0.74;
    }
  }

  /* The rounded front edge of the press bench / reading table. */
  .stage-desk {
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
      inset 0 4px 0 color-mix(in oklch, var(--clay) 32%, var(--paper)),
      inset 0 12px 20px rgba(23, 42, 69, 0.08);
  }
  .stage-desk::before {
    content: '';
    position: absolute;
    left: 9%;
    right: 9%;
    top: 0.6rem;
    border-top: 2px dashed color-mix(in oklch, var(--clay) 35%, transparent);
    border-radius: 50%;
  }
  :global(html.dark) .stage-desk {
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 16%, #213a5d),
      color-mix(in oklch, var(--clay) 28%, #172a45)
    );
    box-shadow:
      inset 0 4px 0 rgba(255, 253, 247, 0.08),
      inset 0 12px 20px rgba(0, 0, 0, 0.3);
  }

  /* A few slow motes of dust in the light, drawn as tiny soft dots. */
  .stage-motes {
    position: absolute;
    inset: 0;
    opacity: 0.5;
    background-image:
      radial-gradient(circle, rgba(255, 252, 240, 0.9) 0 1px, transparent 1.5px),
      radial-gradient(circle, rgba(255, 252, 240, 0.7) 0 1px, transparent 1.5px);
    background-size:
      9rem 11rem,
      13rem 8rem;
    background-position:
      2rem 3rem,
      6rem 1rem;
    animation: stage-motes-drift 16s ease-in-out infinite alternate;
  }
  @keyframes stage-motes-drift {
    to {
      background-position:
        2.6rem 2rem,
        5.4rem 2rem;
    }
  }
  :global(html.dark) .stage-motes {
    opacity: 0.22;
  }

  /* The wings sit beside the board, so they only appear when there is room. */
  /* The wings sit beside the board (not down by the keyboard), so they align with the play panel. */
  .stage-side {
    position: absolute;
    top: clamp(2.5rem, 14vh, 7rem);
    height: auto;
    overflow: visible;
    opacity: 0.92;
  }
  .side-left {
    left: max(-1rem, calc(50% - 27rem));
    width: clamp(7rem, 10vw, 9rem);
    rotate: -1.3deg;
    filter: drop-shadow(0 12px 10px rgba(23, 42, 69, 0.14));
  }
  .side-right {
    right: max(-1rem, calc(50% - 27rem));
    width: clamp(6rem, 9vw, 8rem);
    rotate: 1deg;
    filter: drop-shadow(0 10px 12px rgba(23, 42, 69, 0.12));
  }
  @media (max-width: 1199px) {
    .stage-side {
      display: none;
    }
  }

  /* One little palette for the hand-drawn pieces, swapped as a whole in dark mode. */
  .stage-side {
    --art-ink: color-mix(in oklch, var(--ink) 78%, transparent);
    --art-paper: #fffdf7;
    --art-wood: color-mix(in oklch, var(--clay) 18%, #fffdf7);
    --art-wood-deep: color-mix(in oklch, var(--clay) 36%, #fffdf7);
    --art-accent: var(--skill-play);
  }
  :global(html.dark) .stage-side {
    --art-ink: color-mix(in oklch, var(--paper) 68%, transparent);
    --art-paper: #213a5d;
    --art-wood: color-mix(in oklch, var(--clay) 30%, #172a45);
    --art-wood-deep: color-mix(in oklch, var(--clay) 46%, #172a45);
  }
  .stage-side :global(.art-line) {
    fill: none;
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-paper) {
    fill: var(--art-paper);
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-wood) {
    fill: var(--art-wood);
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-wood-deep) {
    fill: var(--art-wood-deep);
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-card) {
    fill: color-mix(in oklch, var(--art-accent) 18%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-type) {
    fill: color-mix(in oklch, var(--art-ink) 22%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-accent) {
    fill: var(--art-accent);
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-accent-soft) {
    fill: color-mix(in oklch, var(--art-accent) 45%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-inset) {
    fill: color-mix(in oklch, var(--art-wood) 40%, var(--art-paper));
  }
  .stage-side :global(.art-shadow) {
    fill: color-mix(in oklch, var(--ink) 16%, transparent);
  }
  .stage-side :global(.art-shade) {
    fill: color-mix(in oklch, var(--art-accent) 55%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .stage-side :global(.art-spark) {
    fill: var(--sun);
    opacity: 0.55;
  }

  @media (prefers-reduced-motion: reduce) {
    .stage-glow,
    .stage-motes {
      animation: none;
    }
  }
</style>
