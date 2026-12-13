<!--
  The everyday street behind the Alltag panel: a paper wall, a warm window light, a cobbled street
  with tram rails, a tram stop, a bakery on the left and a kiosk on the right. It is pure
  decoration, so the whole layer is hidden from assistive tech. The side pieces only show when the
  screen is wide enough to leave room beside the panel. The words colour (--skill-words) is the
  accent, like the awnings and the tram sign.
-->
<div class="alltag-scenery absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
  <div class="alltag-wall absolute inset-0"></div>
  <div class="alltag-glow absolute inset-0"></div>
  <div class="alltag-street absolute inset-x-0 bottom-0 h-[clamp(7rem,20vh,11rem)]"></div>

  <svg
    class="alltag-stop absolute bottom-[clamp(2.4rem,9vh,4rem)] left-[clamp(0.4rem,3vw,2.5rem)] w-[clamp(4rem,6vw,5.5rem)] h-auto overflow-visible"
    viewBox="0 0 110 170"
    fill="none"
    aria-hidden="true"
  >
    <ellipse class="art-shadow" cx="55" cy="164" rx="32" ry="4" />
    <path class="art-line" d="M55 164V64" stroke-width="5" stroke-linecap="round" />
    <!-- the round stop sign: a little tram in the ring -->
    <circle class="art-paper" cx="55" cy="40" r="26" stroke-width="3" />
    <circle class="art-line" cx="55" cy="40" r="20" stroke-width="1.4" opacity=".35" />
    <g class="alltag-stop-tram">
      <rect class="art-accent" x="44" y="27" width="22" height="20" rx="4" stroke-width="2" />
      <path class="art-line" d="M47 32h16M47 37h16M44 42h22" stroke-width="1.4" />
      <circle class="art-line" cx="49" cy="48" r="2" stroke-width="1.5" />
      <circle class="art-line" cx="61" cy="48" r="2" stroke-width="1.5" />
      <path class="art-line" d="M55 26v-5M49 19h12" stroke-width="1.6" stroke-linecap="round" />
    </g>
    <!-- timetable plate -->
    <rect class="art-paper" x="68" y="66" width="32" height="26" rx="3" stroke-width="2" />
    <path class="art-line" d="M73 73h22M73 78h15M73 83h19" stroke-width="1.3" opacity=".6" />
    <!-- a small bench waiting at the stop -->
    <path class="art-wood-deep" d="M14 138h44v6H14Z" stroke-width="2" />
    <path class="art-line" d="M18 144v14M54 144v14" stroke-width="2.5" stroke-linecap="round" />
    <path class="art-line" d="M14 131h44" stroke-width="2" opacity=".5" />
  </svg>

  <svg
    class="alltag-side alltag-bakery absolute bottom-[clamp(1.2rem,6vh,3.2rem)] h-auto overflow-visible w-[clamp(9rem,13vw,12rem)] rotate-[-1.4deg]"
    viewBox="0 0 220 330"
    fill="none"
    aria-hidden="true"
  >
    <ellipse class="art-shadow" cx="110" cy="322" rx="94" ry="7" />
    <path class="art-paper" d="M34 96h152v226H34Z" stroke-width="3" />
    <path class="art-wood-deep" d="M24 86q86-14 172 0v16q-86-10-172 0Z" stroke-width="3" />
    <path class="art-paper" d="M150 42h24v32h-24Z" stroke-width="3" />
    <path class="art-line" d="M146 42h32" stroke-width="4" stroke-linecap="round" />
    <path class="art-smoke" d="M162 36q-9-9-1-17t2-15" stroke-width="2.4" stroke-linecap="round" />
    <path class="art-smoke" d="M173 30q-6-8 0-14" stroke-width="2" stroke-linecap="round" opacity=".55" />

    <!-- striped awning over the shop -->
    <path class="art-accent" d="M42 136h136l-9 24H51Z" stroke-width="3" />
    <path
      class="art-line"
      d="M51 160q9 10 18 0 9 10 18 0 9 10 18 0 9 10 18 0 9 10 18 0 9 10 18 0"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path class="art-line" d="M68 136v24M94 136v24M120 136v24M146 136v24" stroke-width="1.4" opacity=".3" />

    <!-- hanging sign with a pretzel -->
    <rect class="art-paper" x="78" y="100" width="64" height="26" rx="8" stroke-width="2.5" />
    <path class="art-line" d="M88 100v-6M132 100v-6" stroke-width="1.5" />
    <path
      class="art-accent-line"
      d="M110 107c-8 0-13 6-11 11 2 5 9 5 11 1 3-5-2-9-6-7-4 3-2 9 3 10 6 1 10-4 9-9"
      stroke-width="2.4"
      stroke-linecap="round"
    />

    <!-- shop window full of bread -->
    <rect class="art-paper" x="48" y="174" width="80" height="72" rx="5" stroke-width="3" />
    <rect class="art-inset" x="53" y="179" width="70" height="62" rx="3" />
    <path class="art-line" d="M53 220h70" stroke-width="2" />
    <ellipse class="art-accent-soft" cx="70" cy="212" rx="13" ry="6.5" stroke-width="2" />
    <ellipse class="art-accent" cx="98" cy="211" rx="9" ry="6" stroke-width="2" />
    <path class="art-line" d="M63 205q7-3 14 0M90 204q4-2 8 0" stroke-width="1.4" stroke-linecap="round" />
    <circle class="art-spark" cx="62" cy="190" r="2" />
    <circle class="art-spark" cx="80" cy="186" r="1.4" />
    <circle class="art-spark" cx="104" cy="192" r="1.7" />

    <!-- door -->
    <path class="art-wood" d="M148 232h28v90h-28Z" stroke-width="3" />
    <circle class="art-accent" cx="169" cy="278" r="2.6" />
    <path class="art-line" d="M154 242h16" stroke-width="1.6" opacity=".5" />

    <!-- flowers under the window -->
    <rect class="art-wood-deep" x="44" y="248" width="90" height="12" rx="3" stroke-width="2" />
    <path
      class="art-line"
      d="M54 248q0-11 8-11M70 248q0-13 8-13M86 248q0-10 8-10M102 248q0-13 8-13"
      stroke-width="2"
      stroke-linecap="round"
    />
    <circle class="art-accent" cx="62" cy="235" r="3" />
    <circle class="art-accent" cx="78" cy="232" r="3" />
    <circle class="art-accent" cx="94" cy="236" r="3" />
    <circle class="art-accent-soft" cx="110" cy="233" r="3" />

    <path class="art-line" d="M26 322h168" stroke-width="2" opacity=".3" stroke-linecap="round" />
  </svg>

  <svg
    class="alltag-side alltag-kiosk absolute bottom-[clamp(1.2rem,6vh,3.2rem)] h-auto overflow-visible w-[clamp(8rem,12vw,11rem)] rotate-[1.2deg]"
    viewBox="0 0 200 320"
    fill="none"
    aria-hidden="true"
  >
    <ellipse class="art-shadow" cx="100" cy="312" rx="84" ry="7" />
    <path class="art-paper" d="M32 112h136v194H32Z" stroke-width="3" />
    <path class="art-wood-deep" d="M22 100q78-12 156 0v14q-78-8-156 0Z" stroke-width="3" />
    <path class="art-line" d="M100 100v-14" stroke-width="2.5" stroke-linecap="round" />
    <path class="art-accent" d="M100 84l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1Z" stroke-width="1.5" />

    <!-- awning -->
    <path class="art-accent" d="M40 148h120l-8 22H48Z" stroke-width="3" />
    <path
      class="art-line"
      d="M48 170q8 9 16 0 8 9 16 0 8 9 16 0 8 9 16 0 8 9 16 0 8 9 16 0"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path class="art-line" d="M64 148v22M88 148v22M112 148v22M136 148v22" stroke-width="1.3" opacity=".3" />

    <!-- open window with three shelves -->
    <rect class="art-paper" x="40" y="180" width="120" height="80" rx="5" stroke-width="3" />
    <rect class="art-inset" x="45" y="185" width="110" height="70" rx="3" />
    <path class="art-line" d="M45 212h110M45 238h110" stroke-width="2" />
    <rect class="art-accent-soft" x="54" y="198" width="8" height="14" rx="2" stroke-width="1.5" />
    <rect class="art-wood" x="68" y="200" width="7" height="12" rx="2" stroke-width="1.5" />
    <rect class="art-accent" x="82" y="197" width="9" height="15" rx="2" stroke-width="1.5" />
    <rect class="art-wood-deep" x="98" y="201" width="7" height="11" rx="2" stroke-width="1.5" />
    <circle class="art-accent" cx="58" cy="228" r="5" />
    <circle class="art-accent-soft" cx="70" cy="229" r="4.4" />
    <circle class="art-accent" cx="82" cy="228" r="5" />
    <rect class="art-paper" x="52" y="246" width="34" height="10" rx="2" stroke-width="1.5" />
    <rect class="art-paper" x="56" y="242" width="34" height="10" rx="2" stroke-width="1.5" />
    <path class="art-line" d="M60 247h20M64 243h20" stroke-width="1.2" opacity=".5" />

    <!-- counter and goods outside -->
    <path class="art-wood" d="M40 260h120v10H40Z" stroke-width="2.5" />
    <path class="art-wood-deep" d="M128 272h42v32h-42Z" stroke-width="2.5" />
    <circle class="art-accent" cx="140" cy="274" r="6" />
    <circle class="art-accent-soft" cx="155" cy="274" r="6" />
    <circle class="art-accent" cx="147" cy="268" r="6" />
    <rect class="art-wood" x="44" y="276" width="26" height="30" rx="3" stroke-width="2" />
    <rect class="art-inset" x="48" y="280" width="18" height="22" rx="1.5" />
    <path class="art-line" d="M52 286h10M52 291h7M52 296h9" stroke-width="1.3" opacity=".6" />
    <path class="art-line" d="M24 312h152" stroke-width="2" opacity=".3" stroke-linecap="round" />
  </svg>
</div>

<style>
  /* Paper wall with a faint dot grid, like the rest of the app's pages. */
  .alltag-wall {
    background-color: #efe6d5;
    background-image:
      radial-gradient(circle at 50% 20%, rgba(255, 255, 255, 0.5), transparent 62%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.05) 1.3px, transparent 2px);
    background-size:
      auto,
      1.7rem 1.7rem;
  }
  .alltag-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 10rem rgba(23, 42, 69, 0.1);
  }
  :global(html.dark) .alltag-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 18%, rgba(230, 165, 39, 0.1), transparent 62%),
      radial-gradient(circle at 0 0, rgba(255, 253, 247, 0.05) 1.3px, transparent 2px);
  }
  :global(html.dark) .alltag-wall::after {
    box-shadow: inset 0 0 12rem rgba(0, 0, 0, 0.42);
  }

  /* Warm window light from above and a cool spill from the street below. */
  .alltag-glow {
    background:
      radial-gradient(55% 40% at 50% 0%, color-mix(in oklch, var(--sun) 24%, transparent), transparent 72%),
      radial-gradient(48% 36% at 50% 104%, color-mix(in oklch, var(--skill-words) 16%, transparent), transparent 72%);
    animation: alltag-glow-breathe 9s ease-in-out infinite;
  }
  @keyframes alltag-glow-breathe {
    50% {
      opacity: 0.72;
    }
  }

  /* The street: pavement, curb, road and the two tram rails, all in flat colour bands. */
  .alltag-street {
    background: linear-gradient(
      180deg,
      transparent 0 44%,
      color-mix(in oklch, var(--clay) 9%, #f5efe2) 44% 58%,
      color-mix(in oklch, var(--ink) 20%, transparent) 58% 58.8%,
      color-mix(in oklch, var(--ink) 5%, #efe6d5) 58.8% 100%
    );
  }
  .alltag-street::before {
    content: '';
    position: absolute;
    right: 0;
    left: 0;
    top: 47%;
    height: 9%;
    background-image: radial-gradient(
      ellipse at center,
      transparent 0 58%,
      color-mix(in oklch, var(--ink) 12%, transparent) 60% 67%,
      transparent 70%
    );
    background-size: 2.4rem 1.05rem;
    opacity: 0.7;
  }
  /* Two rails, bent just enough to read as hand-drawn. */
  .alltag-street::after {
    content: '';
    position: absolute;
    right: -5%;
    bottom: 12%;
    left: -5%;
    height: 15%;
    border-top: 2.5px solid color-mix(in oklch, var(--ink) 30%, transparent);
    border-bottom: 2.5px solid color-mix(in oklch, var(--ink) 30%, transparent);
    border-radius: 50%;
    rotate: -0.4deg;
  }
  :global(html.dark) .alltag-street {
    background: linear-gradient(
      180deg,
      transparent 0 44%,
      color-mix(in oklch, var(--clay) 16%, #213a5d) 44% 58%,
      rgba(255, 253, 247, 0.18) 58% 58.8%,
      color-mix(in oklch, var(--clay) 8%, #172a45) 58.8% 100%
    );
  }
  :global(html.dark) .alltag-street::before {
    background-image: radial-gradient(
      ellipse at center,
      transparent 0 58%,
      rgba(255, 253, 247, 0.09) 60% 67%,
      transparent 70%
    );
  }
  :global(html.dark) .alltag-street::after {
    border-color: rgba(255, 253, 247, 0.16);
  }

  /* The tram stop waits on the pavement, whatever the screen size. */
  .alltag-stop {
    filter: drop-shadow(0 8px 6px rgba(23, 42, 69, 0.12));
  }
  .alltag-stop-tram {
    transform-origin: 55px 44px;
    animation: alltag-stop-sway 6s ease-in-out infinite alternate;
  }
  @keyframes alltag-stop-sway {
    from {
      rotate: -1.2deg;
    }
    to {
      rotate: 1.2deg;
    }
  }

  /* Bakery and kiosk sit beside the panel, so they only appear when there is room. */
  .alltag-bakery {
    left: max(-1.5rem, calc(50% - 27rem));
    filter: drop-shadow(0 12px 10px rgba(23, 42, 69, 0.14));
  }
  .alltag-kiosk {
    right: max(-1.5rem, calc(50% - 27rem));
    filter: drop-shadow(0 10px 12px rgba(23, 42, 69, 0.12));
  }
  @media (max-width: 900px) {
    .alltag-side {
      display: none;
    }
  }

  /* One little palette for all the hand-drawn pieces, swapped as a whole in dark mode. */
  .alltag-stop,
  .alltag-bakery,
  .alltag-kiosk {
    --art-ink: color-mix(in oklch, var(--ink) 78%, transparent);
    --art-paper: #fffdf7;
    --art-wood: color-mix(in oklch, var(--clay) 18%, #fffdf7);
    --art-wood-deep: color-mix(in oklch, var(--clay) 36%, #fffdf7);
    --art-inset: color-mix(in oklch, var(--clay) 8%, #f5efe2);
    --art-accent: var(--skill-words);
  }
  :global(html.dark) .alltag-stop,
  :global(html.dark) .alltag-bakery,
  :global(html.dark) .alltag-kiosk {
    --art-ink: color-mix(in oklch, var(--paper) 70%, transparent);
    --art-paper: #213a5d;
    --art-wood: color-mix(in oklch, var(--clay) 30%, #172a45);
    --art-wood-deep: color-mix(in oklch, var(--clay) 48%, #172a45);
    --art-inset: #172a45;
  }

  .art-line {
    fill: none;
    stroke: var(--art-ink);
  }
  .art-paper {
    fill: var(--art-paper);
    stroke: var(--art-ink);
  }
  .art-wood {
    fill: var(--art-wood);
    stroke: var(--art-ink);
  }
  .art-wood-deep {
    fill: var(--art-wood-deep);
    stroke: var(--art-ink);
  }
  .art-accent {
    fill: var(--art-accent);
    stroke: var(--art-ink);
  }
  .art-accent-line {
    fill: none;
    stroke: var(--art-accent);
  }
  .art-accent-soft {
    fill: color-mix(in oklch, var(--art-accent) 45%, var(--art-paper));
    stroke: var(--art-ink);
  }
  .art-inset {
    fill: var(--art-inset);
  }
  .art-shadow {
    fill: color-mix(in oklch, var(--ink) 16%, transparent);
  }
  .art-spark {
    fill: var(--sun);
    opacity: 0.55;
  }
  .art-smoke {
    fill: none;
    stroke: var(--art-ink);
    opacity: 0.35;
    animation: alltag-smoke 6s ease-in-out infinite alternate;
  }
  @keyframes alltag-smoke {
    from {
      translate: 0 0;
      opacity: 0.2;
    }
    to {
      translate: 3px -4px;
      opacity: 0.4;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .alltag-glow,
    .alltag-stop-tram,
    .art-smoke {
      animation: none;
    }
  }
</style>
