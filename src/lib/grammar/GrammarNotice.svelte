<!--
  A note for the states where there is nothing to drill yet: no prompt for this language,
  nothing in the pool for this mode. Same paper-and-ink language as the exercise page, with a
  large ink mark instead of a verdict. The text always comes from the page's message keys.
-->
<script lang="ts">
  let { text, tone = 'empty' }: { text: string; tone?: 'empty' | 'unsupported' | 'waiting' } = $props();

  const mark = $derived(tone === 'unsupported' ? '∅' : tone === 'waiting' ? '…' : '?');
</script>

<div class="grammar-notice" data-tone={tone} role="status">
  <span class="notice-mark" aria-hidden="true">{mark}</span>
  <p class="notice-text">{text}</p>
</div>

<style>
  .grammar-notice {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.6rem;
    width: min(100%, 24rem);
    padding: 1.5rem 1.35rem 1.3rem;
    border: 2px dashed color-mix(in oklch, var(--ink) 32%, transparent);
    border-radius: 16px 11px 15px 12px / 12px 15px 11px 16px;
    background:
      repeating-linear-gradient(
        0deg,
        transparent 0 1.7rem,
        color-mix(in oklch, var(--ink) 5%, transparent) 1.7rem calc(1.7rem + 1px)
      ),
      color-mix(in oklch, var(--sun) 7%, #fffdf7);
    text-align: center;
    animation: notice-in 0.4s var(--ease-spring) both;
  }
  :global(html.dark) .grammar-notice {
    border-color: rgba(255, 253, 247, 0.28);
    background:
      repeating-linear-gradient(0deg, transparent 0 1.7rem, rgba(255, 253, 247, 0.05) 1.7rem calc(1.7rem + 1px)),
      color-mix(in oklch, var(--sun) 6%, #172a45);
  }
  @keyframes notice-in {
    from {
      opacity: 0;
      translate: 0 0.5rem;
      scale: 0.97;
    }
  }

  .notice-mark {
    display: grid;
    place-items: center;
    width: 3.2rem;
    height: 3.2rem;
    border: 2px solid color-mix(in oklch, var(--skill-grammar) 65%, var(--ink));
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    color: color-mix(in oklch, var(--skill-grammar) 70%, var(--ink));
    font-family: 'DM Serif Display', serif;
    font-size: 1.7rem;
    line-height: 1;
    rotate: -7deg;
    background: color-mix(in oklch, var(--skill-grammar) 8%, transparent);
  }
  :global(html.dark) .notice-mark {
    border-color: color-mix(in oklch, var(--skill-grammar) 70%, #fffdf7);
    color: color-mix(in oklch, var(--skill-grammar) 75%, #fffdf7);
  }

  .notice-text {
    margin: 0;
    color: var(--color-base-content);
    font-size: 0.9rem;
    font-weight: 800;
    line-height: 1.45;
  }

  @media (prefers-reduced-motion: reduce) {
    .grammar-notice {
      animation: none;
    }
  }
</style>
