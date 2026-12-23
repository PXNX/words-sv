<!--
  The writing stage: a paper-and-ink writer's desk around the writing panel. Everything in the
  wings is decoration (aria-hidden); on narrow screens the wings drop away and only the panel
  stays, so the writing itself never gets squeezed.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { mode = 'short', children }: { mode?: 'short' | 'full'; children: Snippet } = $props();
</script>

<div
  class="wd relative grid grid-cols-[minmax(0,1fr)] justify-items-center flex-1 shrink-0 w-full max-w-5xl mx-auto"
  data-mode={mode}
>
  <aside class="wd-wing wd-wing-start hidden" aria-hidden="true">
    <svg class="wd-art w-[min(100%,13rem)] h-auto overflow-visible" viewBox="0 0 200 240">
      <g class="wd-shadow"><ellipse cx="100" cy="222" rx="72" ry="8" /></g>

      <!-- a sheet already in the typewriter, with a line of ink on it -->
      <g class="wd-paper">
        <path class="wd-page" d="M64 40h72l8 88H56Z" />
        <path class="wd-script" d="M74 56h50M74 66h44M74 76h52M74 86h36M74 96h48" />
        <path class="wd-curl" d="M64 40q-6-8 2-12t10 4" />
      </g>

      <g class="wd-carriage">
        <rect class="wd-bar" x="40" y="122" width="120" height="16" rx="8" />
        <circle class="wd-knob" cx="40" cy="130" r="10" />
        <circle class="wd-knob" cx="160" cy="130" r="10" />
        <path class="wd-knob-line" d="M35 130h10M155 130h10" />
      </g>

      <path class="wd-body" d="M32 138h136l16 64q2 12-10 12H26q-12 0-10-12Z" />
      <path class="wd-body-top" d="M38 138h124l7 18H31Z" />

      <g class="wd-typebars">
        <path d="M100 156l-18-18M100 156l-6-22M100 156l6-22M100 156l18-18" />
      </g>

      <circle class="wd-spool" cx="100" cy="160" r="8" />
      <circle class="wd-spool-sm" cx="72" cy="160" r="5" />
      <circle class="wd-spool-sm" cx="128" cy="160" r="5" />
      <path class="wd-ribbon" d="M72 160h56" />

      <g class="wd-keys">
        {#each [0, 1, 2, 3, 4] as i (i)}
          <circle cx={52 + i * 24} cy="178" r="7" />
        {/each}
        {#each [0, 1, 2, 3, 4] as i (i)}
          <circle cx={64 + i * 24} cy="196" r="7" />
        {/each}
        {#each [0, 1, 2, 3] as i (i)}
          <circle cx={76 + i * 24} cy="212" r="7" />
        {/each}
        <rect x="80" y="218" width="48" height="8" rx="4" />
      </g>
    </svg>
  </aside>

  <div
    class="wd-panel panel-play relative z-[1] flex flex-col gap-[0.7rem] w-[min(100%,44rem)] p-[clamp(0.75rem,2.6vw,1.25rem)] rotate-[-0.2deg]"
  >
    <span
      class="wd-tape absolute -top-[0.65rem] left-1/2 z-[2] w-[5.5rem] h-5 -translate-x-1/2 rotate-[-1.6deg] opacity-[0.85]"
      aria-hidden="true"
    ></span>
    <span
      class="wd-staple absolute top-[0.55rem] end-[0.8rem] w-[1.2rem] h-[0.35rem] border-2 border-[var(--ink-soft)] rounded-[2px] rotate-[8deg] opacity-[0.45]"
      aria-hidden="true"
    ></span>
    {@render children()}
  </div>

  <aside class="wd-wing wd-wing-end hidden" aria-hidden="true">
    <svg class="wd-art w-[min(100%,13rem)] h-auto overflow-visible" viewBox="0 0 200 240">
      <g class="wd-shadow"><ellipse cx="100" cy="222" rx="78" ry="8" /></g>

      <!-- the short mode leaves a sealed letter, the full mode a stack of manuscript pages -->
      {#if mode === 'short'}
        <g class="wd-letter">
          <rect class="wd-page" x="36" y="54" width="104" height="66" rx="3" transform="rotate(-4 88 87)" />
          <path class="wd-fold" d="M36 54l52 38 52-38" transform="rotate(-4 88 87)" />
          <circle class="wd-wax" cx="88" cy="92" r="9" />
          <path class="wd-wax-mark" d="M84 92l3 3 5-6" />
        </g>
      {:else}
        <g class="wd-pages">
          <rect class="wd-page wd-page-back" x="34" y="62" width="92" height="62" rx="2" transform="rotate(-8 80 93)" />
          <rect class="wd-page wd-page-mid" x="40" y="56" width="92" height="62" rx="2" transform="rotate(-3 86 87)" />
          <rect class="wd-page" x="46" y="50" width="92" height="62" rx="2" />
          <path class="wd-script" d="M58 64h64M58 74h56M58 84h64M58 94h40" />
          <path class="wd-ribbon" d="M132 54q14 16 0 30" />
        </g>
      {/if}

      <g class="wd-spark">
        <path d="M164 46l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
        <path d="M30 42l1.5 3.5 3.5 1.5-3.5 1.5L30 52l-1.5-3.5L25 47l3.5-1.5Z" />
      </g>

      <g class="wd-cup">
        <ellipse class="wd-shadow-sm" cx="136" cy="204" rx="36" ry="7" />
        <path class="wd-handle" d="M164 170q16 2 13 14t-18 9" />
        <path class="wd-cup-body" d="M108 164h56l-5 30q-2 9-11 9h-24q-9 0-11-9Z" />
        <ellipse class="wd-cup-rim" cx="136" cy="164" rx="28" ry="6" />
        <ellipse class="wd-coffee" cx="136" cy="164" rx="21" ry="4" />
        <g class="wd-steam">
          <path d="M124 150q-6-8 2-14t0-12" />
          <path d="M138 148q-6-8 2-14t0-12" />
          <path d="M150 151q-5-7 2-12t0-10" />
        </g>
      </g>

      <g class="wd-pen" transform="rotate(-28 92 122)">
        <rect class="wd-pen-body" x="44" y="114" width="86" height="14" rx="7" />
        <path class="wd-pen-nib" d="M130 114l26 7-26 7Z" />
        <path class="wd-pen-slit" d="M140 121h12" />
        <circle class="wd-pen-band" cx="118" cy="121" r="5" />
      </g>

      <g class="wd-ink">
        <path class="wd-inkwell" d="M22 190h30v14q0 8-8 8H30q-8 0-8-8Z" />
        <ellipse class="wd-ink-rim" cx="37" cy="190" rx="15" ry="4" />
        <path class="wd-drop" d="M66 196q4 6 0 9t-4-4q0-3 4-5Z" />
      </g>
    </svg>
  </aside>
</div>

<style>
  .wd {
    --wd-ink: #172a45;
    --wd-paper: #fffdf7;
    --wd-paper-2: #f2e8d5;
    --wd-accent: var(--skill-write);
    --wd-wood: #b5643c;
    --wd-shadow: rgba(23, 42, 69, 0.14);
  }
  :global(html.dark) .wd {
    --wd-ink: #fffdf7;
    --wd-paper: #213a5d;
    --wd-paper-2: #2b4a73;
    --wd-wood: #e6a527;
    --wd-shadow: rgba(0, 0, 0, 0.32);
  }

  /* The desk itself: a soft blotter of paper grain and two faint pools of the writing colour. */
  .wd::before {
    content: '';
    position: absolute;
    inset: -0.8rem;
    z-index: 0;
    border-radius: 2.2rem;
    background:
      radial-gradient(58% 48% at 12% 18%, color-mix(in srgb, var(--skill-write) 13%, transparent), transparent 70%),
      radial-gradient(48% 58% at 92% 78%, color-mix(in srgb, var(--sun) 10%, transparent), transparent 70%),
      repeating-linear-gradient(45deg, rgba(23, 42, 69, 0.03) 0 1px, transparent 1px 7px);
    pointer-events: none;
  }
  :global(html.dark) .wd::before {
    background:
      radial-gradient(58% 48% at 12% 18%, color-mix(in srgb, var(--skill-write) 28%, transparent), transparent 70%),
      radial-gradient(48% 58% at 92% 78%, rgba(230, 165, 39, 0.08), transparent 70%),
      repeating-linear-gradient(45deg, rgba(255, 253, 247, 0.025) 0 1px, transparent 1px 7px);
  }

  /* Layered over .panel-play with more specificity, so the desk paper wins in both themes. */
  .wd .wd-panel {
    background:
      radial-gradient(120% 70% at 100% 0%, color-mix(in srgb, var(--skill-write) 8%, transparent), transparent 60%),
      linear-gradient(180deg, #fffdf7, #fdf8ec);
  }
  :global(html.dark) .wd .wd-panel {
    background:
      radial-gradient(120% 70% at 100% 0%, color-mix(in srgb, var(--skill-write) 24%, transparent), transparent 60%),
      linear-gradient(180deg, #213a5d, #1b3354);
  }

  /* A strip of tape and a staple: the panel looks pinned to the desk rather than floating. */
  .wd-tape {
    border-inline: 1px dashed rgba(164, 94, 56, 0.28);
    background: color-mix(in srgb, var(--sun-soft) 85%, transparent);
  }
  :global(html.dark) .wd-tape {
    background: rgba(230, 165, 39, 0.28);
    border-color: rgba(230, 165, 39, 0.4);
  }

  /* ---- scenery ---------------------------------------------------------------------------- */
  /* The wings are decoration, but the writing sheet is 44rem and the paper column tops out
     near 900px, so there is never room for them beside it: hidden rather than squeezed to a
     sliver. */
  .wd-art {
    filter: drop-shadow(0 10px 12px rgba(23, 42, 69, 0.12));
  }
  :global(html.dark) .wd-art {
    filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.35));
  }

  .wd-shadow ellipse,
  .wd-shadow-sm {
    fill: var(--wd-shadow);
  }
  .wd-page {
    fill: var(--wd-paper);
    stroke: var(--wd-ink);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }
  .wd-page-back {
    opacity: 0.7;
  }
  .wd-page-mid {
    opacity: 0.85;
  }
  .wd-script {
    fill: none;
    stroke: var(--wd-accent);
    stroke-width: 2;
    stroke-linecap: round;
    opacity: 0.8;
  }
  .wd-curl {
    fill: none;
    stroke: var(--wd-ink);
    stroke-width: 1.4;
  }
  .wd-bar {
    fill: var(--wd-ink);
  }
  .wd-knob {
    fill: var(--wd-paper);
    stroke: var(--wd-ink);
    stroke-width: 2;
  }
  .wd-knob-line {
    stroke: var(--wd-ink);
    stroke-width: 1.4;
  }
  .wd-body {
    fill: var(--wd-ink);
  }
  .wd-body-top {
    fill: color-mix(in srgb, var(--wd-ink) 70%, var(--wd-paper));
  }
  .wd-typebars path {
    stroke: var(--wd-paper);
    stroke-width: 1.6;
    opacity: 0.5;
  }
  .wd-spool {
    fill: var(--wd-accent);
  }
  .wd-spool-sm {
    fill: var(--wd-paper);
    stroke: var(--wd-accent);
    stroke-width: 2;
  }
  .wd-ribbon {
    fill: none;
    stroke: var(--wd-accent);
    stroke-width: 2;
  }
  .wd-keys circle,
  .wd-keys rect {
    fill: var(--wd-paper);
    stroke: var(--wd-ink);
    stroke-width: 1.8;
  }
  .wd-handle {
    fill: none;
    stroke: var(--wd-ink);
    stroke-width: 4;
  }
  .wd-cup-body {
    fill: var(--wd-paper);
    stroke: var(--wd-ink);
    stroke-width: 2;
  }
  .wd-cup-rim {
    fill: none;
    stroke: var(--wd-ink);
    stroke-width: 2;
  }
  .wd-coffee {
    fill: var(--wd-wood);
    opacity: 0.75;
  }
  .wd-steam path {
    fill: none;
    stroke: var(--wd-ink);
    stroke-width: 2;
    stroke-linecap: round;
    opacity: 0.35;
  }
  .wd-pen-body {
    fill: var(--wd-ink);
  }
  .wd-pen-nib {
    fill: var(--wd-accent);
    stroke: var(--wd-ink);
    stroke-width: 1.6;
  }
  .wd-pen-slit {
    stroke: var(--wd-paper);
    stroke-width: 1.6;
  }
  .wd-pen-band {
    fill: var(--wd-paper);
  }
  .wd-inkwell {
    fill: var(--wd-ink);
  }
  .wd-ink-rim {
    fill: var(--wd-accent);
    opacity: 0.8;
  }
  .wd-drop {
    fill: var(--wd-accent);
  }
  .wd-wax {
    fill: var(--wd-accent);
  }
  .wd-wax-mark {
    fill: none;
    stroke: var(--wd-paper);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .wd-fold {
    fill: none;
    stroke: var(--wd-ink);
    stroke-width: 1.6;
    opacity: 0.6;
  }
  .wd-spark path {
    fill: var(--wd-accent);
    opacity: 0.5;
  }

  /* Small idle movement, so the desk feels alive without pulling the eye from the text. */
  .wd-steam {
    animation: wd-steam 4.5s ease-in-out infinite;
  }
  .wd-steam path:nth-child(2) {
    animation-delay: 0.9s;
  }
  .wd-steam path:nth-child(3) {
    animation-delay: 1.7s;
  }
  .wd-pen {
    animation: wd-pen 7s ease-in-out infinite;
  }
  .wd-letter {
    animation: wd-letter 6s ease-in-out infinite;
  }
  .wd-pages {
    animation: wd-pages 7s ease-in-out infinite;
  }
  .wd-letter,
  .wd-pages {
    transform-box: fill-box;
    transform-origin: center;
  }

  @keyframes wd-steam {
    0%,
    100% {
      opacity: 0.2;
      translate: 0 2px;
    }
    50% {
      opacity: 0.6;
      translate: 0 -4px;
    }
  }
  @keyframes wd-pen {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 0 -3px;
    }
  }
  @keyframes wd-letter {
    0%,
    100% {
      rotate: 0deg;
    }
    50% {
      rotate: 0.8deg;
    }
  }
  @keyframes wd-pages {
    0%,
    100% {
      rotate: 0deg;
    }
    50% {
      rotate: -0.6deg;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wd-steam,
    .wd-pen,
    .wd-letter,
    .wd-pages {
      animation: none;
    }
  }
</style>
