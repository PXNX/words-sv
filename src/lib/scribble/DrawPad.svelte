<!--
  The drawing surface: draw with finger, pen or mouse in a few colours and two pen sizes, undo the
  last line or start over. The parent reads the picture with `exportImage()` (a JPEG data URL on
  white, at most 640 px) and whether anything was drawn with `onchange`.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import type { LiveLine } from './scribble';
  import IconUndo from '~icons/material-symbols/undo-rounded';
  import IconDelete from '~icons/material-symbols/delete-outline-rounded';
  import { radioStep } from '#lib/learn/choiceNav.js';

  let { onchange, onlive }: { onchange?: (lines: number) => void; onlive?: (lines: LiveLine[]) => void } = $props();

  type Line = { color: string; size: number; points: Array<[number, number]> };
  const COLORS = ['#172a45', '#c4522e', '#e6a527', '#34824d', '#2a6fa8', '#8a4fb0'];
  const SIZES = [4, 10];
  const SIZE = 640;

  const locale = $derived({ locale: settings.interfaceLocale });
  let canvas = $state<HTMLCanvasElement>();
  let lines = $state.raw<Line[]>([]);
  let color = $state(COLORS[0]!);
  // Both rows are radio groups: arrows move the choice and the focus, one item is in the tab order.
  function onRowKeydown<T>(event: KeyboardEvent, values: readonly T[], value: T, apply: (next: T) => void) {
    const next = radioStep(values.indexOf(value), event.key, values.length, document.documentElement.dir === 'rtl');
    if (next === null) return;
    event.preventDefault();
    const target = values[next];
    if (target === undefined) return;
    apply(target);
    const row = (event.currentTarget as HTMLElement).closest('[role="radiogroup"]');
    void Promise.resolve().then(() => row?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus());
  }
  let size = $state(SIZES[0]!);
  let current: Line | null = null;

  function live() {
    if (!onlive) return;
    onlive(
      (current ? [...lines, current] : lines).map((line) => ({
        c: line.color,
        s: line.size,
        p: line.points.flatMap(([x, y]) => [
          Math.round(Math.max(0, Math.min(SIZE, x))),
          Math.round(Math.max(0, Math.min(SIZE, y))),
        ]),
      })),
    );
  }

  function paint() {
    live();
    const context = canvas?.getContext('2d');
    if (!context) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, SIZE, SIZE);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const line of current ? [...lines, current] : lines) {
      context.strokeStyle = line.color;
      context.lineWidth = line.size;
      context.beginPath();
      const [first, ...rest] = line.points;
      if (!first) continue;
      context.moveTo(first[0], first[1]);
      // A single tap still leaves a dot.
      if (rest.length === 0) context.lineTo(first[0] + 0.1, first[1]);
      for (const [x, y] of rest) context.lineTo(x, y);
      context.stroke();
    }
  }

  function point(event: PointerEvent): [number, number] {
    const box = canvas!.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * SIZE, ((event.clientY - box.top) / box.height) * SIZE];
  }

  function down(event: PointerEvent) {
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    current = { color, size, points: [point(event)] };
    paint();
  }
  function move(event: PointerEvent) {
    if (!current) return;
    for (const sample of event.getCoalescedEvents?.() ?? [event]) current.points.push(point(sample));
    paint();
  }
  function up() {
    if (!current) return;
    lines = [...lines, current];
    current = null;
    paint();
    onchange?.(lines.length);
  }
  function undo() {
    lines = lines.slice(0, -1);
    paint();
    onchange?.(lines.length);
  }
  export function clear() {
    lines = [];
    paint();
    onchange?.(0);
  }
  /** The drawing as a JPEG data URL on white. */
  export function exportImage(): string {
    paint();
    return canvas?.toDataURL('image/jpeg', 0.85) ?? '';
  }

  $effect(() => {
    if (canvas) paint();
  });
</script>

<div class="draw-pad">
  <!-- The canvas is framed like a stretched one: paper mat, tape at the corners and a grain that
       sits above the picture but lets every pointer event through. -->
  <div class="draw-frame">
    <div class="draw-canvas">
      <canvas
        bind:this={canvas}
        width={SIZE}
        height={SIZE}
        aria-label={m.scribble_canvas_label({}, locale)}
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
      ></canvas>
      <span class="draw-grain" aria-hidden="true"></span>
      {#key lines.length}<span class="draw-ink" aria-hidden="true"></span>{/key}
    </div>
    <span class="draw-tape tape-a" aria-hidden="true"></span>
    <span class="draw-tape tape-b" aria-hidden="true"></span>
    <span class="draw-tape tape-c" aria-hidden="true"></span>
    <span class="draw-tape tape-d" aria-hidden="true"></span>
  </div>
  <div class="draw-tools">
    <div class="draw-colors" role="radiogroup" aria-label={m.scribble_color({}, locale)}>
      {#each COLORS as swatch (swatch)}
        <button
          type="button"
          role="radio"
          aria-checked={color === swatch}
          tabindex={color === swatch ? 0 : -1}
          aria-label={swatch}
          class="draw-swatch"
          style:--swatch={swatch}
          onclick={() => (color = swatch)}
          onkeydown={(event) => onRowKeydown(event, COLORS, swatch, (next) => (color = next))}
        ></button>
      {/each}
    </div>
    <div class="draw-sizes" role="radiogroup" aria-label={m.scribble_size({}, locale)}>
      {#each SIZES as pen (pen)}
        <button
          type="button"
          role="radio"
          aria-checked={size === pen}
          tabindex={size === pen ? 0 : -1}
          aria-label={pen === SIZES[0] ? m.scribble_size_thin({}, locale) : m.scribble_size_thick({}, locale)}
          class="draw-size"
          onclick={() => (size = pen)}
          onkeydown={(event) => onRowKeydown(event, SIZES, pen, (next) => (size = next))}
          ><i style:--pen="{pen / 1.6}px"></i></button
        >
      {/each}
    </div>
    <button
      type="button"
      class="draw-action"
      disabled={lines.length === 0}
      onclick={undo}
      aria-label={m.scribble_undo({}, locale)}><IconUndo aria-hidden="true" /></button
    >
    <button
      type="button"
      class="draw-action"
      disabled={lines.length === 0}
      onclick={clear}
      aria-label={m.scribble_clear({}, locale)}><IconDelete aria-hidden="true" /></button
    >
  </div>
</div>

<style>
  .draw-pad {
    display: grid;
    gap: 0.7rem;
  }

  /* ---- the stretched canvas ----------------------------------------------------------------
     The mat and tape are the frame; the canvas itself keeps its full square and its own events. */
  .draw-frame {
    position: relative;
    width: 100%;
    max-width: 30rem;
    justify-self: center;
    padding: 0.75rem;
    border: 2px solid #172a45;
    border-radius: 1rem;
    background:
      radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.7), transparent 42%),
      linear-gradient(160deg, #f6efdf, #fffdf7 55%, #f0e6d3);
    box-shadow:
      4px 4px 0 #172a45,
      inset 0 0 0 3px rgba(255, 253, 247, 0.55);
  }
  :global(html.dark) .draw-frame {
    border-color: #fffdf7;
    background: linear-gradient(160deg, #24466d, #213a5d 55%, #172a45);
    box-shadow:
      4px 4px 0 #0a1626,
      inset 0 0 0 3px rgba(255, 253, 247, 0.1);
  }
  .draw-canvas {
    position: relative;
    overflow: hidden;
    border: 2px solid #172a45;
    border-radius: 0.35rem;
    background: #fff;
    box-shadow: inset 0 2px 8px rgba(23, 42, 69, 0.16);
  }
  :global(html.dark) .draw-canvas {
    border-color: rgba(255, 253, 247, 0.65);
  }
  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    background: #fff;
    touch-action: none;
    cursor: crosshair;
  }

  /* Paper grain over the picture; it never takes a pointer, so drawing is unchanged. */
  .draw-grain {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      radial-gradient(circle at 20% 30%, rgba(23, 42, 69, 0.05) 0 1px, transparent 1.4px),
      radial-gradient(circle at 70% 60%, rgba(23, 42, 69, 0.04) 0 1px, transparent 1.5px);
    background-size:
      7px 9px,
      11px 13px;
    mix-blend-mode: multiply;
    opacity: 0.6;
  }

  /* One short ink bloom per stroke (or undo), keyed on the line count so it replays each time. */
  .draw-ink {
    position: absolute;
    right: 0.7rem;
    bottom: 0.7rem;
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: var(--skill-play, #2a8f9e);
    pointer-events: none;
    animation: draw-ink 0.7s ease-out both;
  }
  @keyframes draw-ink {
    0% {
      opacity: 0.8;
      scale: 0.4;
    }
    100% {
      opacity: 0;
      scale: 2.1;
    }
  }

  /* Masking tape at the corners of the mat. */
  .draw-tape {
    position: absolute;
    width: 2.6rem;
    height: 0.85rem;
    background: rgba(230, 165, 39, 0.5);
    box-shadow: inset 0 0 0 1px rgba(164, 94, 56, 0.25);
  }
  .tape-a {
    top: -0.45rem;
    left: -0.7rem;
    transform: rotate(-38deg);
  }
  .tape-b {
    top: -0.45rem;
    right: -0.7rem;
    transform: rotate(38deg);
  }
  .tape-c {
    bottom: -0.45rem;
    left: -0.7rem;
    transform: rotate(38deg);
  }
  .tape-d {
    bottom: -0.45rem;
    right: -0.7rem;
    transform: rotate(-38deg);
  }
  :global(html.dark) .draw-tape {
    background: rgba(230, 165, 39, 0.32);
  }

  /* ---- the tool tray ----------------------------------------------------------------------- */
  .draw-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    padding: 0.45rem 0.6rem;
    border: 1.5px dashed rgba(23, 42, 69, 0.28);
    border-radius: 0.9rem;
    background: color-mix(in srgb, #fffdf7 62%, transparent);
  }
  :global(html.dark) .draw-tools {
    border-color: rgba(255, 253, 247, 0.24);
    background: rgba(255, 253, 247, 0.05);
  }
  .draw-colors,
  .draw-sizes {
    display: flex;
    gap: 0.35rem;
  }
  .draw-swatch {
    position: relative;
    width: 1.9rem;
    height: 1.9rem;
    border: 2px solid #172a45;
    border-radius: 52% 48% 46% 54% / 48% 54% 46% 52%;
    background: var(--swatch);
    cursor: pointer;
    transition:
      scale 0.15s var(--ease-spring, ease),
      outline-color 0.15s ease;
  }
  .draw-swatch::after {
    content: '';
    position: absolute;
    top: 0.25rem;
    left: 0.3rem;
    width: 0.4rem;
    height: 0.3rem;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.55);
    transform: rotate(-25deg);
  }
  .draw-swatch[aria-checked='true'] {
    outline: 3px solid #e6a527;
    outline-offset: 2px;
    scale: 1.08;
  }
  .draw-swatch:focus-visible,
  .draw-size:focus-visible,
  .draw-action:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 3px;
  }
  .draw-size,
  .draw-action {
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    border: 2px solid currentColor;
    border-radius: 0.7rem;
    background: none;
    color: inherit;
    cursor: pointer;
    transition:
      background 0.15s ease,
      scale 0.15s var(--ease-spring, ease);
  }
  .draw-size:active,
  .draw-action:active:not(:disabled) {
    scale: 0.92;
  }
  .draw-size[aria-checked='true'] {
    background: #e6a527;
    color: #172a45;
    border-color: #172a45;
  }
  .draw-size i {
    display: block;
    width: var(--pen);
    height: var(--pen);
    border-radius: 50%;
    background: currentColor;
  }
  .draw-action:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .draw-action :global(svg) {
    width: 1.2rem;
    height: 1.2rem;
  }
</style>
