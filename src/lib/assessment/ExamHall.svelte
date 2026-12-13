<!--
  The exam hall behind the placement and mock screens: a paper wall with a desk edge at the
  bottom, a wall clock over an exam desk on the left, a numbered answer sheet and a sealed
  envelope on the right. Pure decoration, hidden from assistive tech; the side pieces only show
  where there is room beside the test panel. The accent is the grammar hue, or neutral ink for
  a more formal sitting.
-->
<script lang="ts">
  let { tone = 'grammar' }: { tone?: 'grammar' | 'ink' } = $props();
</script>

<div class="exam-hall" data-tone={tone} aria-hidden="true">
  <div class="hall-wall"></div>
  <div class="hall-glow"></div>
  <div class="hall-desk"></div>

  <svg class="hall-art hall-art-left" viewBox="0 0 210 350" fill="none" aria-hidden="true">
    <ellipse class="art-shadow" cx="105" cy="344" rx="88" ry="6" />

    <!-- wall clock above the desk -->
    <circle class="art-paper" cx="105" cy="78" r="48" stroke-width="3" />
    <circle class="art-line" cx="105" cy="78" r="39" stroke-width="1.4" stroke-dasharray="2 11" opacity=".55" />
    <path class="art-line" d="M105 78V50" stroke-width="4" stroke-linecap="round" />
    <path class="art-line" d="M105 78l18 12" stroke-width="3" stroke-linecap="round" />
    <circle class="art-accent" cx="105" cy="78" r="3.5" stroke-width="1.5" />
    <path class="art-line" d="M105 30V18" stroke-width="2.5" stroke-linecap="round" />
    <circle class="art-accent" cx="105" cy="14" r="2.5" />

    <!-- the exam desk -->
    <path class="art-wood" d="M24 240h162l12 20H12Z" stroke-width="3" stroke-linejoin="round" />
    <path class="art-wood-deep" d="M16 260h178v20H16Z" stroke-width="3" />
    <path class="art-line" d="M34 280v56M176 280v56" stroke-width="5" stroke-linecap="round" />
    <path class="art-line" d="M34 318h142" stroke-width="1.6" opacity=".35" />

    <!-- answer paper, inkwell and pencil on the desk -->
    <g transform="rotate(-5 96 226)">
      <rect class="art-paper" x="62" y="208" width="70" height="34" rx="3" stroke-width="2" />
      <path class="art-line" d="M70 218h52M70 224h44M70 230h48" stroke-width="1.2" opacity=".45" />
    </g>
    <rect class="art-accent-soft" x="140" y="214" width="24" height="28" rx="3" stroke-width="2" />
    <path class="art-line" d="M146 214v-6h12v6" stroke-width="1.6" />
    <path class="art-accent" d="M148 208h8v-4h-8Z" stroke-width="1.2" />
    <path class="art-line" d="M42 238l38-10" stroke-width="3.4" stroke-linecap="round" />
    <path class="art-accent" d="M80 228l6-1.6-3 5.6Z" stroke-width="1" />

    <circle class="art-spark" cx="56" cy="196" r="1.6" />
    <circle class="art-spark" cx="164" cy="120" r="1.3" />
  </svg>

  <svg class="hall-art hall-art-right" viewBox="0 0 210 350" fill="none" aria-hidden="true">
    <ellipse class="art-shadow" cx="105" cy="344" rx="86" ry="6" />

    <!-- the numbered answer sheet -->
    <g transform="rotate(5 110 160)">
      <rect class="art-paper" x="54" y="42" width="118" height="200" rx="4" stroke-width="3" />
      <path class="art-line" d="M78 46v192" stroke-width="1.4" opacity=".3" />
      <path class="art-line" d="M64 58h74" stroke-width="2.2" opacity=".55" />
      <path class="art-line" d="M64 64h44" stroke-width="1.2" opacity=".35" />
      <g class="art-sheet-rows">
        <text class="art-num" x="65" y="88">1</text>
        <path class="art-line" d="M80 84h50" stroke-width="1.3" opacity=".45" />
        <circle class="art-bubble" cx="152" cy="82" r="4" />
        <text class="art-num" x="65" y="108">2</text>
        <path class="art-line" d="M80 104h50" stroke-width="1.3" opacity=".45" />
        <circle class="art-accent" cx="152" cy="102" r="4" stroke-width="1.2" />
        <text class="art-num" x="65" y="128">3</text>
        <path class="art-line" d="M80 124h50" stroke-width="1.3" opacity=".45" />
        <circle class="art-bubble" cx="152" cy="122" r="4" />
        <text class="art-num" x="65" y="148">4</text>
        <path class="art-line" d="M80 144h50" stroke-width="1.3" opacity=".45" />
        <circle class="art-bubble" cx="152" cy="142" r="4" />
        <text class="art-num" x="65" y="168">5</text>
        <path class="art-line" d="M80 164h50" stroke-width="1.3" opacity=".45" />
        <circle class="art-bubble" cx="152" cy="162" r="4" />
      </g>
      <path class="art-line" d="M64 190h72" stroke-width="1.2" opacity=".3" />
      <path class="art-line" d="M64 200h58" stroke-width="1.2" opacity=".3" />
      <path class="art-accent" d="M64 222h30v6H64Z" opacity=".5" stroke="none" />
    </g>

    <!-- the sealed envelope -->
    <g transform="rotate(-4 105 274)">
      <rect class="art-paper" x="40" y="238" width="132" height="84" rx="6" stroke-width="3" />
      <path class="art-line" d="M40 244l67 44 67-44" stroke-width="2" stroke-linejoin="round" />
      <path class="art-line" d="M40 316l50-44M172 316l-50-44" stroke-width="1.4" opacity=".35" />
      <circle class="art-accent" cx="106" cy="286" r="15" stroke-width="2.5" />
      <path class="art-seal-star" d="M106 278l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z" />
    </g>

    <circle class="art-spark" cx="42" cy="120" r="1.6" />
    <circle class="art-spark" cx="174" cy="196" r="1.3" />
  </svg>
</div>

<style>
  /* One small palette for the hand-drawn pieces; dark mode repaints the same shapes. */
  .exam-hall {
    --hall-accent: var(--skill-grammar);
    --hall-ink: color-mix(in oklch, var(--ink) 78%, transparent);
    --hall-paper: #fffdf7;
    --hall-wood: color-mix(in oklch, var(--clay) 16%, #fffdf7);
    --hall-wood-deep: color-mix(in oklch, var(--clay) 34%, #fffdf7);
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }
  /* Neutral ink for the mock exam: --text is ink on paper and paper on the dark sheet. */
  .exam-hall[data-tone='ink'] {
    --hall-accent: var(--text);
  }
  :global(html.dark) .exam-hall {
    --hall-ink: color-mix(in oklch, var(--paper) 68%, transparent);
    --hall-paper: #213a5d;
    --hall-wood: color-mix(in oklch, var(--clay) 28%, #172a45);
    --hall-wood-deep: color-mix(in oklch, var(--clay) 44%, #172a45);
  }

  /* Dotted paper wall with faint seams, like the boards of an exam room. */
  .hall-wall {
    position: absolute;
    inset: 0;
    background-color: #f3ebdb;
    background-image:
      radial-gradient(circle at 50% 24%, rgba(255, 255, 255, 0.55), transparent 62%),
      radial-gradient(circle at 0 0, rgba(23, 42, 69, 0.05) 1.4px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 6rem, rgba(23, 42, 69, 0.035) 6rem calc(6rem + 1px));
    background-size:
      auto,
      1.7rem 1.7rem,
      auto;
  }
  .hall-wall::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 10rem rgba(23, 42, 69, 0.1);
  }
  :global(html.dark) .hall-wall {
    background-color: #172a45;
    background-image:
      radial-gradient(circle at 50% 22%, rgba(230, 165, 39, 0.1), transparent 62%),
      radial-gradient(circle at 0 0, rgba(255, 253, 247, 0.05) 1.4px, transparent 2px),
      repeating-linear-gradient(90deg, transparent 0 6rem, rgba(255, 253, 247, 0.04) 6rem calc(6rem + 1px));
  }
  :global(html.dark) .hall-wall::after {
    box-shadow: inset 0 0 12rem rgba(0, 0, 0, 0.42);
  }

  /* Warm light from above, a cooler spill from the desk below. */
  .hall-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(52% 40% at 50% 0%, color-mix(in oklch, var(--sun) 22%, transparent), transparent 72%),
      radial-gradient(46% 38% at 50% 106%, color-mix(in oklch, var(--hall-accent) 15%, transparent), transparent 72%);
    animation: hall-breathe 10s ease-in-out infinite;
  }
  @keyframes hall-breathe {
    50% {
      opacity: 0.72;
    }
  }

  /* The front edge of the desk the whole page rests on. */
  .hall-desk {
    position: absolute;
    left: -6%;
    right: -6%;
    bottom: -2.5rem;
    height: clamp(5.5rem, 16vh, 8.5rem);
    border-radius: 50% 50% 0 0 / clamp(1.6rem, 4vw, 3.2rem) clamp(1.6rem, 4vw, 3.2rem) 0 0;
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 8%, var(--paper-2)),
      color-mix(in oklch, var(--clay) 28%, var(--paper-3))
    );
    box-shadow:
      inset 0 4px 0 color-mix(in oklch, var(--clay) 32%, var(--paper)),
      inset 0 12px 20px rgba(23, 42, 69, 0.08);
  }
  .hall-desk::before {
    content: '';
    position: absolute;
    left: 9%;
    right: 9%;
    top: 0.6rem;
    border-top: 2px dashed color-mix(in oklch, var(--clay) 35%, transparent);
    border-radius: 50%;
  }
  :global(html.dark) .hall-desk {
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--clay) 16%, #213a5d),
      color-mix(in oklch, var(--clay) 28%, #172a45)
    );
    box-shadow:
      inset 0 4px 0 rgba(255, 253, 247, 0.08),
      inset 0 12px 20px rgba(0, 0, 0, 0.3);
  }

  /* The side pieces sit beside the test panel, so they only appear when there is room. */
  .hall-art {
    position: absolute;
    bottom: clamp(1rem, 4vh, 2.4rem);
    height: auto;
    overflow: visible;
    display: none;
  }
  .hall-art-left {
    left: max(0px, calc(50% - 24.5rem));
    width: clamp(8.5rem, 13vw, 11.5rem);
    rotate: -1.4deg;
    filter: drop-shadow(0 12px 10px rgba(23, 42, 69, 0.14));
  }
  .hall-art-right {
    right: max(0px, calc(50% - 24.5rem));
    width: clamp(8rem, 12vw, 10.5rem);
    rotate: 1.6deg;
    filter: drop-shadow(0 10px 12px rgba(23, 42, 69, 0.12));
  }
  @media (min-width: 1024px) {
    .hall-art {
      display: block;
    }
  }

  .exam-hall .art-line {
    fill: none;
    stroke: var(--hall-ink);
  }
  .exam-hall .art-paper {
    fill: var(--hall-paper);
    stroke: var(--hall-ink);
  }
  .exam-hall .art-wood {
    fill: var(--hall-wood);
    stroke: var(--hall-ink);
  }
  .exam-hall .art-wood-deep {
    fill: var(--hall-wood-deep);
    stroke: var(--hall-ink);
  }
  .exam-hall .art-accent {
    fill: var(--hall-accent);
    stroke: var(--hall-ink);
  }
  .exam-hall .art-accent-soft {
    fill: color-mix(in oklch, var(--hall-accent) 30%, var(--hall-paper));
    stroke: var(--hall-ink);
  }
  .exam-hall .art-shadow {
    fill: color-mix(in oklch, var(--ink) 15%, transparent);
  }
  .exam-hall .art-spark {
    fill: var(--sun);
    opacity: 0.6;
  }
  .exam-hall .art-bubble {
    fill: var(--hall-paper);
    stroke: var(--hall-ink);
    stroke-width: 1.2;
  }
  .exam-hall .art-num {
    fill: var(--hall-ink);
    font:
      800 9px 'DM Sans',
      sans-serif;
  }
  .exam-hall .art-seal-star {
    fill: var(--hall-paper);
  }
  :global(html.dark) .exam-hall .art-shadow {
    fill: rgba(0, 0, 0, 0.3);
  }

  @media (prefers-reduced-motion: reduce) {
    .hall-glow {
      animation: none;
    }
  }
</style>
