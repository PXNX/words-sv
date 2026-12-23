<!-- The noise of a place as a band of bars at the foot of the picture: as tall as it is loud, moving while it plays. -->
<script lang="ts">
  let { level, playing }: { level: number; playing: boolean } = $props();
  // Uneven heights, so it reads as noise and not as a pattern.
  const BARS = [0.5, 0.8, 0.35, 1, 0.6, 0.9, 0.4, 0.7, 1, 0.45, 0.85, 0.6, 0.95, 0.5, 0.75, 0.3, 0.9, 0.55];
</script>

<div class="noise-band" class:playing style:--level={level / 100}>
  {#each BARS as height, at (at)}<i style:--h={height} style:--at={at}></i>{/each}
</div>

<style>
  .noise-band {
    position: absolute;
    inset: auto 0 1.8rem;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    height: 46%;
    padding-inline: 0.6rem;
    opacity: 0.5;
  }
  .noise-band i {
    width: 3%;
    height: calc(var(--h) * var(--level) * 100%);
    border-radius: 0.4rem 0.4rem 0 0;
    background: var(--oral-accent);
    transform-origin: 50% 100%;
    transition: height 0.3s ease;
  }
  .playing i {
    animation: noise-band calc(0.45s + var(--h) * 0.4s) calc(var(--at) * -90ms) ease-in-out infinite alternate;
  }
  @keyframes noise-band {
    from {
      scale: 1 0.35;
    }
    to {
      scale: 1 1.1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .noise-band i {
      transition: none;
      animation: none;
    }
  }
</style>
