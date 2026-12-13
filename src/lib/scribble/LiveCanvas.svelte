<!--
  The drawing as the watchers see it: the drawer's lines (640 × 640 coordinates), repainted
  whenever new ones arrive, so the picture grows while it is being drawn.
-->
<script lang="ts">
  import type { LiveLine } from './scribble';

  let { lines, label }: { lines: LiveLine[]; label: string } = $props();
  const SIZE = 640;
  let canvas = $state<HTMLCanvasElement>();

  $effect(() => {
    const context = canvas?.getContext('2d');
    if (!context) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, SIZE, SIZE);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    for (const line of lines) {
      if (line.p.length < 2) continue;
      context.strokeStyle = line.c;
      context.lineWidth = line.s;
      context.beginPath();
      context.moveTo(line.p[0]!, line.p[1]!);
      if (line.p.length === 2) context.lineTo(line.p[0]! + 0.1, line.p[1]!);
      for (let index = 2; index < line.p.length; index += 2) context.lineTo(line.p[index]!, line.p[index + 1]!);
      context.stroke();
    }
  });
</script>

<div class="live" role="img" aria-label={label}>
  <div class="live-frame">
    <div class="live-canvas">
      <canvas bind:this={canvas} width={SIZE} height={SIZE} aria-hidden="true"></canvas><span
        class="live-grain"
        aria-hidden="true"
      ></span>
    </div>
    <span class="live-tape tape-a" aria-hidden="true"></span>
    <span class="live-tape tape-b" aria-hidden="true"></span>
    <span class="live-tape tape-c" aria-hidden="true"></span>
    <span class="live-tape tape-d" aria-hidden="true"></span>
  </div>
</div>

<style>
  .live {
    display: grid;
    justify-items: center;
  }
  /* Same stretched-canvas frame as the drawing pad, so the watchers see the picture as a painting. */
  .live-frame {
    position: relative;
    width: 100%;
    max-width: 30rem;
    padding: 0.7rem;
    border: 2px solid #172a45;
    border-radius: 1rem;
    background:
      radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.7), transparent 42%),
      linear-gradient(160deg, #f6efdf, #fffdf7 55%, #f0e6d3);
    box-shadow:
      4px 4px 0 #172a45,
      inset 0 0 0 3px rgba(255, 253, 247, 0.55);
  }
  :global(html.dark) .live-frame {
    border-color: #fffdf7;
    background: linear-gradient(160deg, #24466d, #213a5d 55%, #172a45);
    box-shadow:
      4px 4px 0 #0a1626,
      inset 0 0 0 3px rgba(255, 253, 247, 0.1);
  }
  .live-canvas {
    position: relative;
    overflow: hidden;
    border: 2px solid #172a45;
    border-radius: 0.35rem;
    background: #fff;
    box-shadow: inset 0 2px 8px rgba(23, 42, 69, 0.16);
  }
  :global(html.dark) .live-canvas {
    border-color: rgba(255, 253, 247, 0.65);
  }
  canvas {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    background: #fff;
  }
  .live-grain {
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
  .live-tape {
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
  :global(html.dark) .live-tape {
    background: rgba(230, 165, 39, 0.32);
  }
</style>
