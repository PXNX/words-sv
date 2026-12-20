<script lang="ts">
  /*
   * The three little bars of a listen button: still while nothing plays, dancing while it does.
   * Only `animation-play-state` changes, so the bars keep their place and the button its size.
   */
  let { playing = false, class: className = '' }: { playing?: boolean; class?: string } = $props();
</script>

<span class="speaking-bars {className}" class:playing aria-hidden="true">
  {#each [0, 1, 2] as bar (bar)}<i style={`--bar:${bar}`}></i>{/each}
</span>

<style>
  .speaking-bars {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.12em;
    height: 1em;
    color: inherit;
  }
  .speaking-bars i {
    width: 0.16em;
    height: 100%;
    border-radius: 99px;
    background: currentColor;
    scale: 1 0.4;
  }
  .speaking-bars i:nth-child(2) {
    height: 70%;
  }
  .speaking-bars i:nth-child(3) {
    height: 85%;
  }
  /* The bars only move where motion is welcome; otherwise they stay as three quiet marks. */
  .speaking-bars.playing i {
    @media (prefers-reduced-motion: no-preference) {
      animation: speaking-bar 0.7s ease-in-out infinite alternate;
      animation-delay: calc(var(--bar) * -0.22s);
    }
  }
  @keyframes speaking-bar {
    from {
      scale: 1 0.35;
    }
    to {
      scale: 1 1;
    }
  }
</style>
