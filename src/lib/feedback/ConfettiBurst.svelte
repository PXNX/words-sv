<script lang="ts">
  // A short burst of paper confetti. Pure CSS animation, no layout impact.
  let { active = false }: { active?: boolean } = $props();

  const pieces = [
    { x: -38, y: -52, r: -24, c: 'var(--color-success)', d: 0, s: 1 },
    { x: 34, y: -58, r: 18, c: 'var(--color-primary)', d: 40, s: 0.9 },
    { x: -12, y: -64, r: 45, c: 'var(--color-accent, #e6a527)', d: 70, s: 0.85 },
    { x: 52, y: -42, r: -38, c: '#5b9bd5', d: 20, s: 0.75 },
    { x: -54, y: -36, r: 32, c: 'var(--color-success)', d: 90, s: 0.8 },
    { x: 8, y: -70, r: -12, c: 'var(--color-primary)', d: 55, s: 0.7 },
    { x: -28, y: -44, r: 60, c: '#d9546a', d: 110, s: 0.65 },
    { x: 44, y: -66, r: -55, c: '#7fc08f', d: 30, s: 0.7 },
    { x: 0, y: -48, r: 28, c: '#5b9bd5', d: 100, s: 0.6 },
    { x: -46, y: -56, r: -42, c: 'var(--color-primary)', d: 60, s: 0.72 },
    { x: 22, y: -46, r: 52, c: '#d9546a', d: 85, s: 0.68 },
    { x: 58, y: -54, r: 15, c: 'var(--color-success)', d: 45, s: 0.62 }
  ];
</script>

{#if active}
  <span class="confetti" aria-hidden="true">
    {#each pieces as p, i (i)}
      <i style:--x="{p.x}px" style:--y="{p.y}px" style:--r="{p.r}deg" style:--d="{p.d}ms" style:--s={p.s} style:background={p.c}></i>
    {/each}
  </span>
{/if}

<style>
  .confetti { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
  i {
    position: absolute;
    left: 50%;
    top: 42%;
    width: .45rem;
    height: .28rem;
    border-radius: 1px;
    opacity: 0;
    transform: translate(-50%, -50%) scale(var(--s));
    animation: confetti-burst 900ms cubic-bezier(.2, .8, .2, 1) var(--d) both;
  }
  i:nth-child(3n) { width: .32rem; height: .32rem; border-radius: 50%; }
  i:nth-child(4n) { width: .3rem; height: .42rem; }
  @keyframes confetti-burst {
    0% { opacity: 0; transform: translate(-50%, -50%) scale(.4) rotate(0deg); }
    15% { opacity: 1; }
    100% { opacity: 0; transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) scale(var(--s)) rotate(var(--r)); }
  }
  @media (prefers-reduced-motion: reduce) { i { animation: none; display: none; } }
</style>
