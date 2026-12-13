<!--
  Hand-drawn stage dressing for Anagram: a letter kitchen. `back` is the table and wall behind
  the play panel, `left` is the bowl of letter soup and `right` is the jar of spare tiles.
  Every part is aria-hidden decoration, so it never adds noise for a screen reader.
-->
<script lang="ts">
  let { part = 'back' }: { part?: 'back' | 'left' | 'right' } = $props();

  // Letters that float in the soup and sit in the jar; only their look matters.
  const soupLetters = [
    { x: 72, y: 172, r: -12, letter: 'A' },
    { x: 96, y: 166, r: 8, letter: 'E' },
    { x: 122, y: 174, r: -6, letter: 'T' },
    { x: 146, y: 168, r: 14, letter: 'S' },
    { x: 110, y: 161, r: 4, letter: 'O' },
  ];
  const jarTiles = [
    { x: 72, y: 154, r: -10, letter: 'B' },
    { x: 98, y: 148, r: 7, letter: 'R' },
    { x: 124, y: 158, r: -4, letter: 'A' },
    { x: 84, y: 180, r: 12, letter: 'I' },
    { x: 112, y: 184, r: -8, letter: 'N' },
    { x: 132, y: 176, r: 5, letter: 'S' },
    { x: 96, y: 208, r: -6, letter: 'L' },
    { x: 122, y: 212, r: 9, letter: 'E' },
  ];
</script>

{#if part === 'back'}
  <svg
    class="scenery scenery-back"
    viewBox="0 0 1200 800"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
    focusable="false"
  >
    <!-- wall peg rail with a whisk and a spoon -->
    <g class="sk-line">
      <path d="M92 128 H 304" />
      <path d="M150 128 v 24" />
      <path d="M244 128 v 24" />
    </g>
    <g class="sk-line">
      <path d="M150 152 v 38" />
      <path d="M136 190 q 14 54 14 54 q 0 -54 14 -54" />
      <path d="M143 190 q 7 46 7 46 q 0 -46 7 -46" />
    </g>
    <g class="sk-line">
      <path d="M244 152 v 46" />
      <ellipse cx="244" cy="214" rx="12" ry="19" />
    </g>

    <!-- shelf with letter jars on the right -->
    <g class="sk-line sk-soft">
      <path d="M900 154 H 1120" />
      <path d="M914 154 v 14" />
      <path d="M1106 154 v 14" />
    </g>
    <g class="sk-jar-soft">
      <rect x="936" y="112" width="46" height="42" rx="9" />
      <rect x="996" y="120" width="38" height="34" rx="8" />
      <rect x="1048" y="108" width="52" height="46" rx="10" />
    </g>
    <g class="sk-letter sk-letter-soft">
      <text x="951" y="140">A</text>
      <text x="1009" y="143">E</text>
      <text x="1064" y="136">T</text>
    </g>

    <!-- table -->
    <path class="sk-table" d="M0 618 Q 600 596 1200 618 L 1200 800 L 0 800 Z" />
    <path class="sk-line sk-table-edge" d="M0 618 Q 600 596 1200 618" />
    <g class="sk-grain">
      <path d="M40 682 q 150 -18 300 0" />
      <path d="M120 716 q 170 -20 340 0" />
      <path d="M880 690 q 150 -16 290 0" />
      <path d="M820 730 q 170 -18 340 0" />
    </g>

    <!-- scrabble tiles scattered over the table, left and right of the panel -->
    <g transform="translate(86 676) rotate(-9)" class="sk-tile">
      <rect width="46" height="46" rx="7" />
      <text x="23" y="33">A</text>
    </g>
    <g transform="translate(156 712) rotate(6)" class="sk-tile">
      <rect width="42" height="42" rx="6" />
      <text x="21" y="30">E</text>
    </g>
    <g transform="translate(226 682) rotate(-4)" class="sk-tile">
      <rect width="40" height="40" rx="6" />
      <text x="20" y="29">S</text>
    </g>
    <g transform="translate(948 700) rotate(8)" class="sk-tile">
      <rect width="44" height="44" rx="7" />
      <text x="22" y="32">T</text>
    </g>
    <g transform="translate(1020 674) rotate(-6)" class="sk-tile">
      <rect width="40" height="40" rx="6" />
      <text x="20" y="29">O</text>
    </g>
    <g transform="translate(1082 720) rotate(5)" class="sk-tile">
      <rect width="42" height="42" rx="6" />
      <text x="21" y="30">R</text>
    </g>

    <!-- faint steam rising where the bowl would sit -->
    <g class="sk-steam">
      <path d="M540 606 q -22 -42 6 -72 q 26 -28 4 -60" />
      <path d="M664 606 q 22 -44 -4 -74 q -24 -30 -2 -56" />
    </g>
  </svg>
{:else if part === 'left'}
  <svg class="scenery scenery-side" viewBox="0 0 220 300" aria-hidden="true" focusable="false">
    <ellipse class="sk-shadow" cx="110" cy="266" rx="98" ry="16" />
    <g class="sk-steam">
      <path d="M82 112 q -14 -26 4 -44 q 16 -18 2 -38" />
      <path d="M118 108 q 16 -28 -2 -48 q -16 -18 0 -36" />
      <path d="M148 116 q -10 -22 6 -38" />
    </g>

    <!-- mixing bowl of letter soup -->
    <path class="sk-bowl" d="M22 166 Q 30 244 110 248 Q 190 244 198 166 Z" />
    <ellipse class="sk-bowl-rim" cx="110" cy="166" rx="88" ry="22" />
    <ellipse class="sk-soup" cx="110" cy="166" rx="73" ry="14" />
    <g class="sk-soup-letters">
      {#each soupLetters as entry (entry.letter)}
        <text x={entry.x} y={entry.y} transform="rotate({entry.r} {entry.x} {entry.y})">{entry.letter}</text>
      {/each}
    </g>
    <g class="sk-line">
      <path d="M176 148 L 208 84" />
      <ellipse cx="212" cy="74" rx="10" ry="15" transform="rotate(24 212 74)" />
    </g>

    <!-- a few tiles on the table under the bowl -->
    <g transform="translate(34 250) rotate(-7)" class="sk-tile">
      <rect width="36" height="36" rx="5" />
      <text x="18" y="26">K</text>
    </g>
    <g transform="translate(150 252) rotate(6)" class="sk-tile">
      <rect width="34" height="34" rx="5" />
      <text x="17" y="25">U</text>
    </g>
  </svg>
{:else}
  <svg class="scenery scenery-side" viewBox="0 0 220 300" aria-hidden="true" focusable="false">
    <ellipse class="sk-shadow" cx="110" cy="266" rx="96" ry="15" />

    <!-- glass jar full of spare letter tiles, spoon poking out -->
    <g class="sk-jar">
      <rect x="58" y="94" width="104" height="152" rx="20" />
      <rect x="66" y="76" width="88" height="22" rx="9" class="sk-jar-lid" />
      <path class="sk-line sk-soft" d="M62 132 q 48 16 96 0" />
    </g>
    <g class="sk-jar-tiles">
      {#each jarTiles as entry, index (index)}
        <g transform="translate({entry.x} {entry.y}) rotate({entry.r})" class="sk-tile sk-tile-sm">
          <rect width="26" height="26" rx="4" />
          <text x="13" y="19">{entry.letter}</text>
        </g>
      {/each}
    </g>
    <g class="sk-line">
      <path d="M120 100 L 96 42" />
      <ellipse cx="92" cy="32" rx="8" ry="12" transform="rotate(-24 92 32)" />
    </g>

    <!-- stack of tiles waiting on the table -->
    <g transform="translate(40 244) rotate(-4)" class="sk-tile">
      <rect width="38" height="38" rx="5" />
      <text x="19" y="27">W</text>
    </g>
    <g transform="translate(64 250) rotate(7)" class="sk-tile">
      <rect width="34" height="34" rx="5" />
      <text x="17" y="25">D</text>
    </g>
    <g transform="translate(152 248) rotate(-8)" class="sk-tile">
      <rect width="36" height="36" rx="5" />
      <text x="18" y="26">Y</text>
    </g>
  </svg>
{/if}

<style>
  .scenery {
    /* Scene colours are local so the whole kitchen can flip with the theme in one place. */
    --scene-ink: color-mix(in oklch, var(--ink) 62%, transparent);
    --scene-ink-strong: var(--ink);
    --scene-wood: color-mix(in oklch, var(--clay) 30%, var(--paper-2));
    --scene-wood-line: color-mix(in oklch, var(--clay) 58%, var(--ink));
    --scene-tile: var(--paper);
    --scene-tile-edge: color-mix(in oklch, var(--clay) 46%, var(--ink));
    --scene-accent: var(--skill-play);
    --scene-bowl: color-mix(in oklch, var(--skill-play) 24%, var(--paper-2));
    --scene-soup: color-mix(in oklch, var(--sun) 34%, var(--paper));
    --scene-shadow: color-mix(in oklch, var(--ink) 20%, transparent);
    pointer-events: none;
  }
  .scenery-back {
    position: absolute;
    inset: 0;
    z-index: 0;
    width: 100%;
    height: 100%;
    opacity: 0.72;
  }
  .scenery-side {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  :global(html.dark) .scenery {
    --scene-ink: color-mix(in oklch, var(--paper) 62%, transparent);
    --scene-ink-strong: var(--paper);
    --scene-wood: color-mix(in oklch, var(--clay) 34%, #172a45);
    --scene-wood-line: color-mix(in oklch, var(--clay) 55%, #172a45);
    --scene-tile: #213a5d;
    --scene-tile-edge: color-mix(in oklch, var(--paper) 38%, transparent);
    --scene-bowl: color-mix(in oklch, var(--skill-play) 32%, #172a45);
    --scene-soup: color-mix(in oklch, var(--sun) 30%, #172a45);
    --scene-shadow: rgba(0, 0, 0, .35);
  }

  .sk-line {
    fill: none;
    stroke: var(--scene-ink);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .sk-soft {
    opacity: 0.55;
  }
  .sk-table {
    fill: var(--scene-wood);
  }
  .sk-table-edge {
    stroke: var(--scene-wood-line);
    stroke-width: 4;
  }
  .sk-grain {
    fill: none;
    stroke: var(--scene-wood-line);
    stroke-width: 2;
    opacity: 0.4;
  }
  .sk-shadow {
    fill: var(--scene-shadow);
  }

  .sk-tile rect {
    fill: var(--scene-tile);
    stroke: var(--scene-tile-edge);
    stroke-width: 2;
  }
  .sk-tile text {
    fill: var(--scene-ink-strong);
    font-family: 'DM Serif Display', serif;
    font-size: 26px;
    text-anchor: middle;
  }
  .sk-tile-sm text {
    font-size: 16px;
  }
  .sk-letter {
    fill: var(--scene-ink-strong);
    font-family: 'DM Serif Display', serif;
    font-size: 30px;
  }
  .sk-letter-soft {
    fill: var(--scene-ink);
    font-size: 22px;
  }

  .sk-bowl {
    fill: var(--scene-bowl);
    stroke: var(--scene-ink);
    stroke-width: 3;
    stroke-linejoin: round;
  }
  .sk-bowl-rim {
    fill: color-mix(in oklch, var(--scene-bowl) 70%, var(--paper));
    stroke: var(--scene-ink);
    stroke-width: 3;
  }
  .sk-soup {
    fill: var(--scene-soup);
    stroke: color-mix(in oklch, var(--scene-accent) 60%, var(--scene-ink));
    stroke-width: 2;
  }
  .sk-soup-letters text {
    fill: color-mix(in oklch, var(--scene-accent) 70%, var(--scene-ink-strong));
    font-family: 'DM Serif Display', serif;
    font-size: 21px;
    text-anchor: middle;
    animation: sk-bob 3.6s ease-in-out infinite;
  }
  .sk-soup-letters text:nth-child(2) {
    animation-delay: -1.1s;
  }
  .sk-soup-letters text:nth-child(3) {
    animation-delay: -2.2s;
  }
  .sk-soup-letters text:nth-child(4) {
    animation-delay: -0.6s;
  }
  .sk-soup-letters text:nth-child(5) {
    animation-delay: -1.8s;
  }

  .sk-steam {
    fill: none;
    stroke: var(--scene-accent);
    stroke-width: 3;
    stroke-linecap: round;
    opacity: 0.45;
  }
  .sk-steam path {
    animation: sk-rise 6.5s ease-in-out infinite;
  }
  .sk-steam path:nth-child(2) {
    animation-delay: -2.4s;
  }
  .sk-steam path:nth-child(3) {
    animation-delay: -4.1s;
  }

  .sk-jar rect {
    fill: color-mix(in oklch, var(--scene-accent) 16%, transparent);
    stroke: var(--scene-ink);
    stroke-width: 3;
  }
  .sk-jar .sk-jar-lid {
    fill: var(--scene-wood);
  }
  .sk-jar-soft rect {
    fill: color-mix(in oklch, var(--scene-accent) 12%, transparent);
    stroke: var(--scene-ink);
    stroke-width: 2;
    opacity: 0.6;
  }
  .sk-jar-tiles .sk-tile rect {
    stroke-width: 1.6;
  }

  @keyframes sk-rise {
    0%,
    100% {
      opacity: 0.2;
      translate: 0 0;
    }
    50% {
      opacity: 0.65;
      translate: 0 -7px;
    }
  }
  @keyframes sk-bob {
    0%,
    100% {
      translate: 0 0;
    }
    50% {
      translate: 0 -3px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sk-steam path,
    .sk-soup-letters text {
      animation: none;
    }
  }
</style>
