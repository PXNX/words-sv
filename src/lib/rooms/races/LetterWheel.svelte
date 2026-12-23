<!--
  A wheel of letters: slide over them (finger, pen or mouse) to spell a word and let go to try it, or
  tap them one by one and press the check. Typing works too; the parent handles the keyboard.
-->
<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconShuffle from '~icons/material-symbols/shuffle-rounded';

  let {
    letters,
    order,
    picked = $bindable([]),
    disabled = false,
    checkLabel,
    shuffleLabel,
    onword,
    onshuffle,
  }: {
    letters: readonly string[];
    /** Which letter sits at each place of the wheel. */
    order: readonly number[];
    /** Positions in `letters`, in the order they were touched. */
    picked?: number[];
    disabled?: boolean;
    checkLabel: string;
    shuffleLabel: string;
    onword: (word: string) => void;
    onshuffle: () => void;
  } = $props();

  let wheel = $state<HTMLElement>();
  let sliding = $state(false);
  let moved = false;
  let pointer = $state<{ x: number; y: number } | null>(null);

  const RADIUS = 36;
  const place = (at: number) => {
    const angle = (at / letters.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + RADIUS * Math.cos(angle), y: 50 + RADIUS * Math.sin(angle) };
  };
  const spots = $derived(order.map((letter, at) => ({ letter, ...place(at) })));
  const spotOf = (letter: number) => spots.find((spot) => spot.letter === letter)!;
  const line = $derived(
    [...picked.map(spotOf), ...(sliding && pointer ? [pointer] : [])].map(({ x, y }) => `${x},${y}`).join(' '),
  );

  function touch(letter: number) {
    // Sliding back over the previous letter takes the last one away again.
    if (picked.length > 1 && picked.at(-2) === letter) {
      picked = picked.slice(0, -1);
      moved = true;
      return;
    }
    if (picked.includes(letter)) return;
    if (picked.length > 0) moved = true;
    picked = [...picked, letter];
    haptic('tap');
  }
  function at(event: PointerEvent) {
    const box = wheel!.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 };
  }
  function down(event: PointerEvent, letter: number) {
    if (disabled) return;
    event.preventDefault();
    wheel?.setPointerCapture(event.pointerId);
    sliding = true;
    moved = false;
    pointer = at(event);
    if (picked.at(-1) === letter) picked = picked.slice(0, -1);
    else touch(letter);
  }
  function move(event: PointerEvent) {
    if (!sliding) return;
    pointer = at(event);
    const near = spots.find((spot) => Math.hypot(spot.x - pointer!.x, spot.y - pointer!.y) < 10.5);
    if (near && near.letter !== picked.at(-1)) touch(near.letter);
  }
  function up() {
    if (!sliding) return;
    sliding = false;
    pointer = null;
    // A slide is finished by letting go; single taps collect letters until the check is pressed.
    if (moved && picked.length > 1) submit();
  }
  function submit() {
    if (picked.length < 2) return;
    onword(picked.map((letter) => letters[letter]!).join(''));
  }
  function onkeydown(event: KeyboardEvent, letter: number) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    if (picked.at(-1) === letter) picked = picked.slice(0, -1);
    else touch(letter);
  }
</script>

<div class="wheel" bind:this={wheel} role="group" onpointermove={move} onpointerup={up} onpointercancel={up}>
  <svg viewBox="0 0 100 100" aria-hidden="true"><polyline points={line} /></svg>
  {#each spots as spot (spot.letter)}
    <button
      type="button"
      class="letter"
      class:picked={picked.includes(spot.letter)}
      style:left="{spot.x}%"
      style:top="{spot.y}%"
      {disabled}
      onpointerdown={(event) => down(event, spot.letter)}
      onkeydown={(event) => onkeydown(event, spot.letter)}>{letters[spot.letter]}</button
    >
  {/each}
  {#if picked.length > 1 && !sliding}
    <button type="button" class="hub go" {disabled} onclick={submit} aria-label={checkLabel}><IconCheck /></button>
  {:else}
    <button type="button" class="hub" {disabled} onclick={onshuffle} aria-label={shuffleLabel}><IconShuffle /></button>
  {/if}
</div>

<style>
  .wheel {
    position: relative;
    width: clamp(12.5rem, 33svh, 17rem);
    aspect-ratio: 1;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    background: radial-gradient(circle, #fff3cf, #fffdf7 70%);
    box-shadow: var(--play-shadow);
    touch-action: none;
    user-select: none;
  }
  :global(html.dark) .wheel {
    background: radial-gradient(circle, #2f5580, #213a5d 70%);
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  polyline {
    fill: none;
    stroke: var(--sun);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .letter,
  .hub {
    position: absolute;
    display: grid;
    place-items: center;
    width: 20%;
    aspect-ratio: 1;
    padding: 0;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    cursor: pointer;
    touch-action: none;
    translate: -50% -50%;
  }
  .letter {
    background: #fffdf7;
    box-shadow: 0 3px 0 var(--play-line);
    color: #172a45;
    font-family: var(--font-display);
    font-size: 1.6rem;
    line-height: 1;
    transition:
      left 0.4s var(--ease-spring),
      top 0.4s var(--ease-spring),
      scale 0.15s var(--ease-spring),
      background-color 0.15s ease;
  }
  .letter.picked {
    background: var(--sun);
    scale: 1.14;
  }
  .hub {
    top: 50%;
    left: 50%;
    width: 19%;
    border-style: dashed;
    background: transparent;
    color: var(--text);
  }
  .hub.go {
    border-style: solid;
    background: var(--go);
    color: #fffdf7;
    animation: play-pop 0.25s var(--ease-spring);
  }
  .hub :global(svg) {
    position: static;
    width: 1.4rem;
    height: 1.4rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .letter {
      transition: none;
    }
    .hub.go {
      animation: none;
    }
  }
</style>
