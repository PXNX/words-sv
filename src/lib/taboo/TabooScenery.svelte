<!--
  The set behind the Taboo panel: a paper-and-ink game-show stage. A cloth valance with
  bunting hangs across the top, curtains frame both sides, a curved apron closes the bottom
  and a row of audience heads peeks over it. It is pure decoration, so the whole layer is
  hidden from assistive tech; the play colour (--skill-play) is only an accent.
-->
<div class="taboo-scenery" aria-hidden="true">
  <div class="taboo-wall"></div>
  <div class="taboo-glow"></div>

  <svg class="taboo-valance" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true">
    <!-- the swag of cloth across the top, drawn right to left so it closes cleanly -->
    <path class="val-cloth" d="M0 0h1200v30q-75 26-150 0t-150 0t-150 0t-150 0t-150 0t-150 0t-150 0t-150 0Z" />
    <path class="val-trim" d="M0 30q75 26 150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0" />
    <!-- a slack string of bunting under the swag -->
    <path class="bunt-string" d="M0 90Q600 130 1200 90" />
    <path class="bunt-flag f-sun" d="M40 92l16 .5-8 20Z" />
    <path class="bunt-flag f-clay" d="M120 97l16 .6-8 20Z" />
    <path class="bunt-flag f-go" d="M200 100l16 .6-8 20Z" />
    <path class="bunt-flag f-play" d="M280 104l16 .5-8 20Z" />
    <path class="bunt-flag f-paper" d="M360 106l16 .6-8 20Z" />
    <path class="bunt-flag f-sun" d="M440 107l16 .6-8 20Z" />
    <path class="bunt-flag f-clay" d="M520 109l16 .5-8 20Z" />
    <path class="bunt-flag f-go" d="M600 110l16 .5-8 20Z" />
    <path class="bunt-flag f-play" d="M680 109l16 .5-8 20Z" />
    <path class="bunt-flag f-paper" d="M760 107l16 .6-8 20Z" />
    <path class="bunt-flag f-sun" d="M840 106l16 .6-8 20Z" />
    <path class="bunt-flag f-clay" d="M920 104l16 .5-8 20Z" />
    <path class="bunt-flag f-go" d="M1000 100l16 .6-8 20Z" />
    <path class="bunt-flag f-play" d="M1080 97l16 .6-8 20Z" />
    <path class="bunt-flag f-paper" d="M1160 92l16 .5-8 20Z" />
  </svg>

  <svg class="taboo-curtain taboo-curtain-left" viewBox="0 0 160 800" preserveAspectRatio="none" aria-hidden="true">
    <path class="curtain-cloth" d="M0 0h118q-26 140-10 300t-24 300 8 200H0Z" />
    <path class="curtain-fold" d="M92 0q-16 160-2 320t-20 300 6 180" />
    <path class="curtain-tie" d="M80 300q28 14 10 38" />
  </svg>
  <svg class="taboo-curtain taboo-curtain-right" viewBox="0 0 160 800" preserveAspectRatio="none" aria-hidden="true">
    <path class="curtain-cloth" d="M160 0H42q26 140 10 300t24 300-8 200h92Z" />
    <path class="curtain-fold" d="M68 0q16 160 2 320t20 300-6 180" />
    <path class="curtain-tie" d="M80 300q-28 14-10 38" />
  </svg>

  <div class="taboo-apron"></div>

  <!-- the audience: a low row of heads and shoulders, half lost in the dark -->
  <svg class="taboo-audience" viewBox="0 0 1200 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g class="aud">
      <circle cx="80" cy="78" r="15" />
      <path d="M46 110q6-28 34-28t34 28Z" />
      <circle cx="230" cy="84" r="13" />
      <path d="M199 110q6-26 31-26t31 26Z" />
      <circle cx="380" cy="76" r="16" />
      <path d="M344 110q6-30 36-30t36 30Z" />
      <circle cx="530" cy="82" r="14" />
      <path d="M498 110q6-27 32-27t32 27Z" />
      <circle cx="680" cy="78" r="15" />
      <path d="M646 110q6-28 34-28t34 28Z" />
      <circle cx="830" cy="84" r="13" />
      <path d="M799 110q6-26 31-26t31 26Z" />
      <circle cx="980" cy="76" r="16" />
      <path d="M944 110q6-30 36-30t36 30Z" />
      <circle cx="1120" cy="82" r="14" />
      <path d="M1088 110q6-27 32-27t32 27Z" />
    </g>
  </svg>
</div>

<style>
  .taboo-scenery {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* Paper wall with a faint dot grid and upright seams, like boards behind a stage. */
  .taboo-wall {
    position: absolute;
    inset: 0;
    background-color: #f3ebdb;
    background-image:
      radial-gradient(circle at 50% 22%, rgba(255, 255, 255, 0.55), transparent 62%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.05) 1.4px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 5.5rem, rgba(23, 42, 69, 0.035) 5.5rem calc(5.5rem + 1px));
    background-size:
      auto,
      1.6rem 1.6rem,
      auto;
  }
  .taboo-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 11rem rgba(23, 42, 69, 0.12);
  }
  :global(html.dark) .taboo-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 20%, rgba(230, 165, 39, 0.12), transparent 62%),
      radial-gradient(circle at 0 0, rgba(255, 253, 247, 0.05) 1.4px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 5.5rem, rgba(255, 253, 247, 0.04) 5.5rem calc(5.5rem + 1px));
  }
  :global(html.dark) .taboo-wall::after {
    box-shadow: inset 0 0 13rem rgba(0, 0, 0, 0.45);
  }

  /* Warm house light from above, a cooler spill from the stage front below. */
  .taboo-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(52% 40% at 50% 0%, color-mix(in oklch, var(--sun) 26%, transparent), transparent 72%),
      radial-gradient(46% 38% at 50% 104%, color-mix(in oklch, var(--skill-play) 18%, transparent), transparent 72%);
    animation: taboo-glow-breathe 9s ease-in-out infinite;
  }
  @keyframes taboo-glow-breathe {
    50% {
      opacity: 0.72;
    }
  }

  /* ---- cloth ------------------------------------------------------------------------------ */
  .val-cloth {
    fill: #b5643c;
    opacity: 0.95;
  }
  .val-trim {
    fill: none;
    stroke: #8a4527;
    stroke-width: 2;
  }
  .bunt-string {
    fill: none;
    stroke: rgba(23, 42, 69, 0.45);
    stroke-width: 2;
  }
  .bunt-flag {
    stroke: rgba(23, 42, 69, 0.35);
    stroke-width: 1;
  }
  .f-sun {
    fill: #e6a527;
  }
  .f-clay {
    fill: #c07a4d;
  }
  .f-go {
    fill: #4f9a65;
  }
  .f-play {
    fill: var(--skill-play);
  }
  .f-paper {
    fill: #fffdf7;
  }

  .taboo-valance {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: clamp(4.2rem, 9vw, 6.8rem);
  }

  .taboo-curtain {
    position: absolute;
    top: 0;
    bottom: 0;
    width: clamp(2.6rem, 7vw, 6rem);
    height: 100%;
    opacity: 0.9;
  }
  .taboo-curtain-left {
    left: 0;
  }
  .taboo-curtain-right {
    right: 0;
  }
  .curtain-cloth {
    fill: #b5643c;
  }
  .curtain-fold {
    fill: none;
    stroke: #8a4527;
    stroke-width: 3;
    opacity: 0.5;
  }
  .curtain-tie {
    fill: none;
    stroke: var(--skill-play);
    stroke-width: 4;
    stroke-linecap: round;
  }

  /* The rounded front edge of the stage, lifted a little below the viewport. */
  .taboo-apron {
    position: absolute;
    left: -6%;
    right: -6%;
    bottom: -2.6rem;
    height: clamp(4.5rem, 14vh, 7.5rem);
    border-radius: 50% 50% 0 0 / clamp(1.6rem, 4vw, 3rem) clamp(1.6rem, 4vw, 3rem) 0 0;
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 10%, var(--paper-2)),
      color-mix(in oklch, var(--clay) 34%, var(--paper-3))
    );
    box-shadow:
      inset 0 4px 0 color-mix(in oklch, var(--clay) 35%, var(--paper)),
      inset 0 12px 20px rgba(23, 42, 69, 0.08);
  }
  .taboo-apron::before {
    content: '';
    position: absolute;
    left: 9%;
    right: 9%;
    top: 0.6rem;
    border-top: 2px dashed color-mix(in oklch, var(--clay) 35%, transparent);
    border-radius: 50%;
  }

  .taboo-audience {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: auto;
  }
  .aud {
    fill: #172a45;
    opacity: 0.12;
  }

  :global(html.dark) .val-cloth,
  :global(html.dark) .curtain-cloth {
    fill: #8a4527;
  }
  :global(html.dark) .val-trim,
  :global(html.dark) .curtain-fold {
    stroke: #5f2f1b;
  }
  :global(html.dark) .bunt-string {
    stroke: rgba(255, 253, 247, 0.35);
  }
  :global(html.dark) .bunt-flag {
    stroke: rgba(23, 42, 69, 0.55);
  }
  :global(html.dark) .f-paper {
    fill: #213a5d;
  }
  :global(html.dark) .taboo-apron {
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 16%, #213a5d),
      color-mix(in oklch, var(--clay) 30%, #172a45)
    );
    box-shadow:
      inset 0 4px 0 rgba(255, 253, 247, 0.08),
      inset 0 12px 20px rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .aud {
    fill: #fffdf7;
    opacity: 0.07;
  }

  @media (prefers-reduced-motion: reduce) {
    .taboo-glow {
      animation: none;
    }
  }
</style>
