<!--
  A prompt as a pinned desk note. The pin, the tilt and the torn edge are decoration; the prompt
  text, and anything the page puts inside it (a hint toggle, a model text), stays plain.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { topic, hint, children }: { topic: string; hint?: string | undefined; children?: Snippet } = $props();
</script>

<div class="wp">
  <span class="wp-pin" aria-hidden="true"></span>
  <p class="wp-topic">{topic}</p>
  {#if hint}
    <p class="wp-hint">{hint}</p>
  {/if}
  {#if children}
    <div class="wp-extra">{@render children()}</div>
  {/if}
</div>

<style>
  .wp {
    position: relative;
    display: grid;
    gap: 0.3rem;
    margin-top: 0.2rem;
    padding: 1.05rem 0.95rem 0.8rem;
    border: 2px solid rgba(164, 94, 56, 0.45);
    border-radius: 3px 12px 4px 10px / 10px 4px 12px 3px;
    background: linear-gradient(180deg, #fff7dd, #fbecc4);
    box-shadow:
      3px 4px 0 rgba(164, 94, 56, 0.18),
      inset 0 -10px 18px rgba(164, 94, 56, 0.05);
    rotate: -0.45deg;
    animation: wp-in 0.45s var(--ease-spring) both;
  }
  /* The bottom edge reads as a torn strip of note paper. */
  .wp::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: -2px;
    height: 6px;
    background: repeating-linear-gradient(90deg, transparent 0 6px, rgba(164, 94, 56, 0.22) 6px 8px);
  }
  .wp-pin {
    position: absolute;
    top: -0.55rem;
    left: 50%;
    width: 1rem;
    height: 1rem;
    translate: -50% 0;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ff9d8a, #c0392b 60%, #7d231b);
    box-shadow:
      0 3px 0 rgba(125, 35, 27, 0.35),
      inset 0 1px 1px rgba(255, 255, 255, 0.6);
  }
  .wp-pin::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 70%;
    width: 0.35rem;
    height: 0.6rem;
    translate: -50% 0;
    background: linear-gradient(180deg, #7d231b, transparent);
    clip-path: polygon(0 0, 100% 0, 50% 100%);
    opacity: 0.55;
  }
  .wp-topic {
    margin: 0;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 1.02rem;
    font-weight: 800;
    line-height: 1.4;
  }
  .wp-hint {
    margin: 0;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 600;
    line-height: 1.45;
  }
  .wp-extra {
    display: grid;
    gap: 0.4rem;
    justify-items: start;
  }

  :global(html.dark) .wp {
    border-color: rgba(230, 165, 39, 0.5);
    background: linear-gradient(180deg, #2b3d57, #25364e);
    box-shadow:
      3px 4px 0 rgba(0, 0, 0, 0.28),
      inset 0 -10px 18px rgba(0, 0, 0, 0.12);
  }
  :global(html.dark) .wp-topic {
    color: #fffdf7;
  }
  :global(html.dark) .wp-hint {
    color: rgba(255, 253, 247, 0.72);
  }

  @keyframes wp-in {
    from {
      opacity: 0;
      translate: 0 -0.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wp {
      animation: none;
    }
  }
</style>
