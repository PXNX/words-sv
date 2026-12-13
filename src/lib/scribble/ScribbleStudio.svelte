<!--
  The stage behind Scribble: an artist's studio. A paper wall with a warm lamp glow, an easel with
  a pinned sketch on the left, a jar of brushes and a palette on the right, plus a few paint
  splashes and the edge of the work table. Purely decoration, so the whole layer is hidden from
  assistive tech; the side pieces only show when the screen leaves room beside the play panel.
  The play colour (--skill-play) is the accent, the rest stays paper and ink.
-->
<div class="scribble-studio" aria-hidden="true">
  <div class="studio-wall"></div>
  <div class="studio-glow"></div>
  <div class="studio-ledge"></div>

  <!-- Paint splashes: a main blob with a couple of satellite drops. -->
  <span class="studio-splash splash-clay"></span>
  <span class="studio-splash splash-sun"></span>
  <span class="studio-splash splash-play"></span>
  <span class="studio-splash splash-ink"></span>

  <svg class="studio-side studio-easel" viewBox="0 0 220 340" fill="none">
    <ellipse class="art-shadow" cx="110" cy="332" rx="86" ry="7" />

    <!-- easel: a back leg and two front legs, crossed by a shelf -->
    <path class="art-line" d="M110 52 104 330" stroke-width="5" stroke-linecap="round" opacity=".55" />
    <path class="art-line" d="M60 40 92 330" stroke-width="7" stroke-linecap="round" />
    <path class="art-line" d="M160 40 128 330" stroke-width="7" stroke-linecap="round" />
    <path class="art-line" d="M72 230h96" stroke-width="6" stroke-linecap="round" />
    <path class="art-line" d="M78 286h84" stroke-width="5" stroke-linecap="round" />
    <path class="art-grain" d="M68 120q-4 30 2 54M152 96q4 34-2 60" stroke-width="1.4" stroke-linecap="round" />

    <!-- the canvas resting on it, with a doodle and two strips of tape -->
    <g transform="rotate(-2 110 170)">
      <rect class="art-paper" x="46" y="90" width="128" height="154" rx="4" stroke-width="3" />
      <rect class="art-inset" x="53" y="97" width="114" height="140" rx="2" />
      <circle class="art-accent" cx="131" cy="128" r="10" stroke-width="3" />
      <path class="art-accent" d="M69 204q18-32 34-2t32-18" stroke-width="3" stroke-linecap="round" />
      <path class="art-line" d="M64 148h56" stroke-width="2" opacity=".45" />
      <path class="art-line" d="M64 158h38" stroke-width="2" opacity=".3" />
      <rect class="art-tape" x="37" y="82" width="28" height="12" rx="2" transform="rotate(-16 51 88)" />
      <rect class="art-tape" x="153" y="82" width="28" height="12" rx="2" transform="rotate(14 167 88)" />
    </g>

    <!-- paint pots on the easel shelf -->
    <rect class="art-wood" x="82" y="214" width="16" height="16" rx="2" stroke-width="2" />
    <rect class="art-accent-soft" x="102" y="218" width="14" height="12" rx="2" stroke-width="2" />
    <rect class="art-clay" x="120" y="216" width="12" height="14" rx="2" stroke-width="2" />
    <circle class="art-shadow" cx="90" cy="232" r="3" />
    <circle class="art-shadow" cx="109" cy="232" r="2.4" />
    <circle class="art-shadow" cx="126" cy="232" r="2.2" />
  </svg>

  <svg class="studio-side studio-brushes" viewBox="0 0 200 300" fill="none">
    <ellipse class="art-shadow" cx="100" cy="284" rx="72" ry="7" />

    <!-- brushes standing in a jar, each handle a little different -->
    <path class="art-line" d="M56 214 40 96" stroke-width="4" stroke-linecap="round" />
    <path class="art-sun" d="M40 96q-8-18 2-30 10 12 4 30Z" stroke-width="2" />
    <path class="art-line" d="M78 212 82 82" stroke-width="4" stroke-linecap="round" />
    <path class="art-accent" d="M82 82q-10-18 0-32 12 14 2 32Z" stroke-width="2" />
    <path class="art-line" d="M102 212 124 92" stroke-width="4" stroke-linecap="round" />
    <path class="art-clay" d="M124 92q10-16 22-20-2 16-20 24Z" stroke-width="2" />
    <path class="art-line" d="M126 216 154 118" stroke-width="4" stroke-linecap="round" />
    <path class="art-go" d="M154 118q12-14 26-14-6 16-24 18Z" stroke-width="2" />

    <!-- jar: paper glass with an inked rim and a highlight -->
    <path class="art-paper" d="M48 214q-6 66 6 72h92q12-6 6-72Z" stroke-width="3" />
    <path class="art-inset" d="M52 224h92q4 4 4 8H48q0-4 4-8Z" stroke-width="2" />
    <path class="art-line" d="M48 214h96" stroke-width="4" stroke-linecap="round" />
    <path class="art-highlight" d="M64 232q-4 24 0 44" stroke-width="3" stroke-linecap="round" />

    <!-- palette leaning against the jar -->
    <path
      class="art-paper"
      d="M14 250c-8-22 8-44 32-44 20 0 28 10 24 22-2 8-12 8-14 14-3 8 6 10 2 18-4 8-38 8-44-10Z"
      stroke-width="3"
    />
    <circle class="art-clay" cx="38" cy="226" r="6" stroke-width="2" />
    <circle class="art-sun" cx="58" cy="232" r="5" stroke-width="2" />
    <circle class="art-accent" cx="52" cy="248" r="5" stroke-width="2" />
    <circle class="art-go" cx="30" cy="244" r="4" stroke-width="2" />
    <path class="art-line" d="M42 262q10 6 20 2" stroke-width="2" stroke-linecap="round" opacity=".5" />
  </svg>
</div>

<style>
  .scribble-studio {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* Paper wall: a soft top light, a dot grid and faint horizontal seams like a studio's boards. */
  .studio-wall {
    position: absolute;
    inset: 0;
    background-color: #f3ebdb;
    background-image:
      radial-gradient(circle at 50% 16%, rgba(255, 255, 255, 0.55), transparent 62%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.055) 1.3px, transparent 1.9px),
      repeating-linear-gradient(0deg, transparent 0 3.4rem, rgba(23, 42, 69, 0.03) 3.4rem calc(3.4rem + 1px));
    background-size:
      auto,
      1.5rem 1.5rem,
      auto;
  }
  .studio-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 10rem rgba(23, 42, 69, 0.1);
  }
  :global(html.dark) .studio-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 14%, rgba(230, 165, 39, 0.1), transparent 62%),
      radial-gradient(circle at 0 0, rgba(255, 253, 247, 0.05) 1.3px, transparent 1.9px),
      repeating-linear-gradient(0deg, transparent 0 3.4rem, rgba(255, 253, 247, 0.035) 3.4rem calc(3.4rem + 1px));
  }
  :global(html.dark) .studio-wall::after {
    box-shadow: inset 0 0 12rem rgba(0, 0, 0, 0.42);
  }

  /* Warm light from the lamp above, a cooler spill from the work table below. */
  .studio-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(55% 42% at 50% 0%, color-mix(in oklch, var(--sun) 24%, transparent), transparent 72%),
      radial-gradient(48% 40% at 50% 105%, color-mix(in oklch, var(--skill-play) 16%, transparent), transparent 72%);
    animation: studio-breathe 9s ease-in-out infinite;
  }
  @keyframes studio-breathe {
    50% {
      opacity: 0.72;
    }
  }

  /* The rounded front edge of the work table. */
  .studio-ledge {
    position: absolute;
    left: -6%;
    right: -6%;
    bottom: -2.5rem;
    height: clamp(5rem, 15vh, 8rem);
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
  :global(html.dark) .studio-ledge {
    background: linear-gradient(180deg, #213a5d, #0f2038);
    box-shadow:
      inset 0 4px 0 rgba(255, 253, 247, 0.08),
      inset 0 12px 20px rgba(0, 0, 0, 0.3);
  }

  /* Splashes of paint on the wall, kept faint so the text stays readable. */
  .studio-splash {
    position: absolute;
    border-radius: 46% 54% 58% 42% / 52% 44% 56% 48%;
    opacity: 0.4;
    filter: blur(0.2px);
  }
  .splash-clay {
    top: 16%;
    left: 9%;
    width: 2.2rem;
    height: 1.6rem;
    background: var(--clay);
    transform: rotate(18deg);
    box-shadow:
      1.4rem -1rem 0 -0.5rem var(--clay),
      2.6rem 0.4rem 0 -0.6rem var(--clay);
  }
  .splash-sun {
    top: 30%;
    right: 7%;
    width: 1.8rem;
    height: 1.4rem;
    background: var(--sun);
    transform: rotate(-12deg);
    box-shadow: -1.2rem 1.1rem 0 -0.45rem var(--sun);
  }
  .splash-play {
    top: 62%;
    left: 7%;
    width: 1.5rem;
    height: 1.2rem;
    background: var(--skill-play);
    transform: rotate(32deg);
    box-shadow: 1rem -0.7rem 0 -0.4rem var(--skill-play);
  }
  .splash-ink {
    top: 74%;
    right: 9%;
    width: 1.2rem;
    height: 1rem;
    background: var(--ink);
    opacity: 0.22;
    transform: rotate(-24deg);
  }

  /* Side props: hidden until the screen is wide enough to leave room beside the panel. */
  .studio-side {
    display: none;
    position: absolute;
    bottom: 2.2rem;
    width: clamp(9rem, 15vw, 13rem);
    height: auto;
  }
  .studio-easel {
    left: clamp(1rem, 4vw, 4rem);
  }
  .studio-brushes {
    right: clamp(1rem, 4vw, 4rem);
    width: clamp(8rem, 13vw, 11rem);
  }

  /* Shared ink-and-paper palette for the props. Dark mode repaints the same shapes. */
  .art-shadow {
    fill: rgba(23, 42, 69, 0.14);
  }
  .art-line {
    stroke: #172a45;
    fill: none;
  }
  .art-grain {
    stroke: #172a45;
    fill: none;
    opacity: 0.35;
  }
  .art-paper {
    fill: #fffdf7;
    stroke: #172a45;
  }
  .art-inset {
    fill: color-mix(in oklch, var(--paper-2) 62%, #fffdf7);
    stroke: rgba(23, 42, 69, 0.35);
  }
  .art-highlight {
    stroke: rgba(255, 255, 255, 0.85);
    fill: none;
  }
  .art-accent {
    stroke: var(--skill-play);
    fill: none;
  }
  .art-accent-soft {
    fill: color-mix(in oklch, var(--skill-play) 34%, #fffdf7);
    stroke: #172a45;
  }
  .art-wood {
    fill: #d9b483;
    stroke: #172a45;
  }
  .art-tape {
    fill: rgba(230, 165, 39, 0.55);
    stroke: rgba(164, 94, 56, 0.35);
  }
  .art-clay {
    fill: var(--clay);
    stroke: #172a45;
  }
  .art-sun {
    fill: var(--sun);
    stroke: #172a45;
  }
  .art-go {
    fill: var(--go);
    stroke: #172a45;
  }

  :global(html.dark) .art-shadow {
    fill: rgba(0, 0, 0, 0.28);
  }
  :global(html.dark) .art-line {
    stroke: #fffdf7;
  }
  :global(html.dark) .art-grain {
    stroke: #fffdf7;
  }
  :global(html.dark) .art-paper {
    fill: #213a5d;
    stroke: #fffdf7;
  }
  :global(html.dark) .art-inset {
    fill: #172a45;
    stroke: rgba(255, 253, 247, 0.3);
  }
  :global(html.dark) .art-wood {
    fill: #b98a54;
    stroke: #fffdf7;
  }
  :global(html.dark) .art-tape {
    fill: rgba(230, 165, 39, 0.4);
    stroke: rgba(230, 165, 39, 0.3);
  }

  @media (min-width: 60rem) {
    .studio-side {
      display: block;
    }
  }
  @media (max-height: 34rem) {
    .studio-side {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .studio-glow {
      animation: none;
    }
  }
</style>
