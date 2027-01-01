<!--
  What a card is about, drawn: a clock whose hands turn to the time, a calendar sheet, a price tag,
  number tiles, or a small ball acting a preposition out (on the box, through the wall, with a
  friend). Decoration for the prompt next to it, so it is hidden from assistive tech.
-->
<script lang="ts">
  import { clockHands, type AlltagCard } from './alltag.js';

  let { card }: { card: AlltagCard } = $props();

  const hands = $derived(clockHands(card.prompt));
  /** "24.12." or "Dec 24" → the big number and the small month. */
  const sheet = $derived.by(() => {
    const [first = '', second = ''] = card.prompt.split(/[. ]/u);
    return /^\d/u.test(first) ? { day: first, month: `${second}.` } : { day: second, month: first };
  });
  const tiles = $derived([...card.prompt]);
</script>

{#snippet pip(className: string)}
  <g class="pip {className}">
    <circle r="14" />
    <circle class="eye" cx="-4.5" cy="-2" r="1.9" />
    <circle class="eye" cx="4.5" cy="-2" r="1.9" />
    <path class="smile" d="M-5 4q5 5 10 0" />
  </g>
{/snippet}

<div class="scene" aria-hidden="true">
  {#if card.kind === 'drill' && card.drill === 'time'}
    <svg viewBox="0 0 120 120" class="clock">
      <circle class="face" cx="60" cy="60" r="54" />
      {#each Array.from({ length: 12 }, (_, at) => at) as at (at)}
        <path class="tick" class:quarter={at % 3 === 0} d="M60 12v7" transform="rotate({at * 30} 60 60)" />
      {/each}
      <path class="hand hour" d="M60 63V34" style:rotate="{hands.hour}deg" />
      <path class="hand minute" d="M60 66V20" style:rotate="{hands.minute}deg" />
      <circle class="hub" cx="60" cy="60" r="4.5" />
    </svg>
  {:else if card.kind === 'drill' && card.drill === 'date'}
    <span class="sheet"><i></i><b>{sheet.day}</b><small>{sheet.month}</small></span>
  {:else if card.kind === 'drill' && card.drill === 'price'}
    <span class="price"><b>{card.prompt}</b></span>
  {:else if card.kind === 'drill' || card.category === 'number'}
    <span class="tiles"
      >{#each tiles as tile, at (at)}<b style:--at={at}>{card.kind === 'word' && card.reverse ? '?' : tile}</b
        >{/each}</span
    >
  {:else if card.category === 'preposition'}
    <svg viewBox="0 0 200 116" class="stage">
      <path class="ground" d="M6 104H194" />
      {#if card.scene === 'an'}
        <rect class="wall" x="142" y="12" width="16" height="92" rx="2" />
        {@render pip('an')}
      {:else if card.scene === 'auf'}
        <rect class="box" x="76" y="62" width="48" height="42" rx="4" />
        <path class="tape" d="M100 62v42" />
        {@render pip('auf')}
      {:else if card.scene === 'aus'}
        <path class="box" d="M112 104V44l32-22 32 22v60Z" />
        <path class="hole" d="M124 104V70a14 14 0 0 1 28 0v34Z" />
        {@render pip('aus')}
      {:else if card.scene === 'bei'}
        <path class="box" d="M96 104V44l32-22 32 22v60Z" />
        <path class="hole" d="M116 104V80a12 12 0 0 1 24 0v24Z" />
        {@render pip('bei')}
      {:else if card.scene === 'durch'}
        <path class="wall" d="M78 104V18h44v86h-6V84a16 16 0 0 0-32 0v20Z" />
        {@render pip('durch')}
        <path class="wall" d="M106 104V18h16v86Z" />
      {:else if card.scene === 'für'}
        {@render pip('one')}
        {@render pip('two')}
        <g class="gift">
          <rect class="box" x="-10" y="-9" width="20" height="18" rx="2" />
          <path class="tape" d="M0-9V9M-10 0H10" />
          <path class="bow" d="M0-9q-8-9-9-2 1 4 9 2 8 2 9-2-1-7-9 2" />
        </g>
      {:else if card.scene === 'gegen'}
        <rect class="wall" x="142" y="12" width="16" height="92" rx="2" />
        <path class="bang" d="M136 62l-9-7M134 76h-11M136 90l-9 7" />
        {@render pip('gegen')}
      {:else if card.scene === 'mit'}
        <path class="bow" d="M91 92q9 9 18 0" />
        {@render pip('mit-one')}
        {@render pip('mit-two')}
      {:else if card.scene === 'nach'}
        <path class="box" d="M142 104V56l22-18 22 18v48Z" />
        <path class="hole" d="M156 104V84h16v20Z" />
        <path class="way" d="M26 90H132M122 82l11 8-11 8" />
        {@render pip('nach')}
      {:else if card.scene === 'ohne'}
        {@render pip('one')}
        <circle class="ghost" cx="134" cy="90" r="14" />
        <path class="bang" d="M124 80l20 20M144 80l-20 20" />
      {:else if card.scene === 'über'}
        <rect class="box" x="76" y="72" width="48" height="32" rx="4" />
        <path class="tape" d="M100 72v32" />
        {@render pip('ueber')}
      {:else}
        <path class="box" d="M50 48h100v9H50Z" />
        <path class="leg" d="M62 57v47M138 57v47" />
        {@render pip('unter')}
      {/if}
    </svg>
  {/if}
</div>

<style>
  .scene {
    --box: color-mix(in srgb, var(--clay) 62%, #fffdf7);
    --wood: color-mix(in srgb, var(--clay) 24%, #fffdf7);
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    place-items: center;
    width: 100%;
    height: 100%;
    min-height: 0;
  }
  .scene > svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  /* ---- clock ---- */
  .face {
    fill: #fffdf7;
    stroke: var(--play-line);
    stroke-width: 5;
  }
  .tick {
    stroke: #172a45;
    stroke-width: 2;
    stroke-linecap: round;
    opacity: 0.45;
  }
  .tick.quarter {
    stroke-width: 4;
    opacity: 1;
  }
  .hand {
    stroke: #172a45;
    stroke-width: 6;
    stroke-linecap: round;
    transform-origin: 60px 60px;
    animation: hand-turn 0.9s var(--ease-spring) backwards;
  }
  .hand.minute {
    stroke: var(--clay);
    stroke-width: 4;
    animation-duration: 1.2s;
  }
  .hub {
    fill: #172a45;
  }
  @keyframes hand-turn {
    from {
      rotate: 0deg;
    }
  }

  /* ---- calendar sheet, price tag, number tiles ---- */
  .sheet {
    position: relative;
    display: grid;
    justify-items: center;
    align-content: end;
    width: 6.2rem;
    height: min(100%, 6.6rem);
    padding-block-end: 0.35rem;
    border: 2.5px solid var(--play-line);
    border-radius: 0.7rem;
    background: #fffdf7;
    box-shadow: 3px 3px 0 var(--play-line);
    color: #172a45;
    transform-origin: 50% 0;
    animation: sheet-swing 0.7s var(--ease-spring);
  }
  .sheet i {
    position: absolute;
    inset: 0 0 auto;
    height: 1.5rem;
    border-block-end: 2.5px solid var(--play-line);
    border-radius: 0.5rem 0.5rem 0 0;
    background:
      radial-gradient(circle at 25% 45%, var(--play-line) 3px, transparent 3.5px),
      radial-gradient(circle at 75% 45%, var(--play-line) 3px, transparent 3.5px), var(--no);
  }
  .sheet b {
    font-family: var(--font-display);
    font-size: 2.9rem;
    font-weight: 400;
    line-height: 1;
  }
  .sheet small {
    font-size: 0.95rem;
    font-weight: 900;
    line-height: 1.1;
  }
  @keyframes sheet-swing {
    from {
      rotate: -9deg;
    }
  }
  .price {
    position: relative;
    display: grid;
    place-items: center;
    padding-block: 0.7rem;
    padding-inline: 2.7rem 1.3rem;
    border: 2.5px solid var(--play-line);
    border-radius: 2.4rem 0.8rem 0.8rem 2.4rem;
    background: var(--sun);
    box-shadow: 3px 4px 0 var(--play-line);
    color: #172a45;
    transform-origin: 1.4rem 50%;
    animation: tag-swing 1.1s ease-out;
  }
  .price::before {
    content: '';
    position: absolute;
    inset-inline-start: 1rem;
    width: 0.95rem;
    height: 0.95rem;
    border: 2.5px solid var(--play-line);
    border-radius: 50%;
    background: #fffdf7;
  }
  .price b,
  .tiles b {
    font-family: var(--font-display);
    font-size: clamp(2.3rem, 11vw, 3.2rem);
    font-weight: 400;
    line-height: 1;
    white-space: nowrap;
  }
  @keyframes tag-swing {
    0% {
      rotate: 12deg;
    }
    35% {
      rotate: -7deg;
    }
    65% {
      rotate: 4deg;
    }
  }
  .tiles {
    display: flex;
    gap: 0.4rem;
  }
  .tiles b {
    display: grid;
    place-items: center;
    min-width: 1.35em;
    padding: 0.3em 0.2em;
    border: 2.5px solid var(--play-line);
    border-radius: 0.7rem;
    background: #fffdf7;
    box-shadow: 3px 4px 0 var(--play-line);
    color: #172a45;
    animation: tile-drop 0.45s calc(var(--at) * 90ms) var(--ease-spring) backwards;
  }
  @keyframes tile-drop {
    from {
      opacity: 0;
      translate: 0 -1.2rem;
      rotate: -12deg;
    }
  }

  /* ---- prepositions ---- */
  .ground {
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    opacity: 0.35;
  }
  .box,
  .wall,
  .hole {
    fill: var(--box);
    stroke: var(--play-line);
    stroke-width: 2.5;
    stroke-linejoin: round;
  }
  .wall {
    fill: var(--wood);
  }
  .hole {
    fill: #172a45;
  }
  .leg {
    stroke: var(--play-line);
    stroke-width: 6;
    stroke-linecap: round;
  }
  .tape,
  .bow,
  .bang,
  .way {
    fill: none;
    stroke: var(--play-line);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .bang,
  .way {
    stroke: var(--clay);
    stroke-width: 3;
  }
  .way {
    stroke-dasharray: 5 6;
  }
  :global(html.dark) .bang,
  :global(html.dark) .way,
  :global(html.dark) .bow {
    stroke: var(--sun);
  }
  .ghost {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-dasharray: 4 5;
    opacity: 0.5;
  }
  .pip {
    translate: var(--x, 60px) var(--y, 90px);
  }
  .pip circle:first-child {
    fill: var(--sun);
    stroke: var(--play-line);
    stroke-width: 2.5;
  }
  .pip .eye {
    fill: #172a45;
  }
  .pip .smile {
    fill: none;
    stroke: #172a45;
    stroke-width: 2;
    stroke-linecap: round;
  }
  .two circle:first-child,
  .mit-two circle:first-child {
    fill: var(--skill-speak);
  }
  .an {
    --x: 127px;
    --y: 58px;
    animation: move-in 1.4s 0.3s var(--ease-spring) backwards;
    --from: 60px 90px;
  }
  .auf {
    --x: 100px;
    --y: 48px;
    --up: 100px 30px;
    animation: hop 0.9s 0.4s ease-in-out 4;
  }
  .aus {
    --x: 60px;
    --from: 138px 90px;
    animation: move-in 1.5s 0.4s var(--ease-out) backwards;
  }
  .bei {
    --x: 76px;
    --up: 76px 84px;
    animation: hop 1.1s 0.4s ease-in-out 3;
  }
  .durch {
    --x: 158px;
    --from: 32px 90px;
    animation: move-in 1.9s 0.4s ease-in-out backwards;
  }
  .one {
    --x: 62px;
  }
  .two {
    --x: 138px;
  }
  .gift {
    translate: 112px 84px;
    animation: gift-pass 1.4s 0.5s var(--ease-spring) backwards;
  }
  .gegen {
    --x: 116px;
    --y: 76px;
    animation: bump 0.8s 0.4s cubic-bezier(0.5, 0, 0.8, 0.4) 3;
  }
  .mit-one {
    --x: 84px;
    --up: 84px 76px;
    animation: hop 0.8s 0.3s ease-in-out 4;
  }
  .mit-two {
    --x: 116px;
    --up: 116px 76px;
    animation: hop 0.8s 0.3s ease-in-out 4;
  }
  .nach {
    --x: 110px;
    --from: 24px 90px;
    animation: move-in 1.7s 0.4s ease-in-out backwards;
  }
  .ueber {
    --x: 100px;
    --y: 32px;
    --up: 100px 24px;
    animation: hop 1.4s ease-in-out 4;
  }
  .unter {
    --x: 100px;
    --from: 24px 90px;
    animation: move-in 1.2s 0.3s var(--ease-spring) backwards;
  }
  @keyframes move-in {
    from {
      translate: var(--from);
    }
  }
  @keyframes hop {
    50% {
      translate: var(--up);
    }
  }
  @keyframes bump {
    0% {
      translate: 64px 76px;
    }
    55% {
      translate: 127px 76px;
    }
  }
  @keyframes gift-pass {
    from {
      translate: 84px 84px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hand,
    .sheet,
    .price,
    .tiles b,
    .pip,
    .gift {
      animation: none;
    }
  }
</style>
