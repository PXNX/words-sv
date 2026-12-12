<!--
  The prompt as a page from an exercise book: ruled paper, a red margin, punched holes and a
  stamped task tag. A fill-in prompt gets an inked gap; a prompt that carries a whole sentence
  gets its target word marked instead. Purely presentational - the page still owns the prompt
  text and the answer state, this only draws them.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    tag = null,
    before = '',
    after = '',
    highlight = null,
    question = false,
    lang = undefined,
    direction = 'ltr',
    status = null,
    mode = 'fill',
    class: className = '',
    children
  }: {
    tag?: string | null;
    before?: string;
    after?: string;
    highlight?: string | null;
    question?: boolean;
    lang?: string;
    direction?: 'ltr' | 'rtl';
    status?: 'correct' | 'wrong' | null;
    mode?: string;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<article
  class="worksheet {className}"
  class:is-correct={status === 'correct'}
  class:is-wrong={status === 'wrong'}
  data-mode={mode}
>
  <span class="worksheet-holes" aria-hidden="true"></span>

  {#if tag}
    <p class="worksheet-tag"><span>{tag}</span></p>
  {/if}

  <p class="worksheet-line" lang={lang} dir={direction}>
    {#if before}{before}{/if}
    {#if question}
      {#if highlight && after.includes(highlight)}
        {@const highlightIndex = after.indexOf(highlight)}
        {after.slice(0, highlightIndex)}<mark class="worksheet-mark">{highlight}</mark>{after.slice(highlightIndex + highlight.length)}
      {:else}
        {after}
      {/if}
    {:else}
      <span class="worksheet-gap">___</span>{(/^[.,!?]/u).test(after) ? '' : ' '}{after}
    {/if}
  </p>

  {#if children}{@render children()}{/if}

  {#if status}
    <!-- The verdict is announced by the feedback card below; this corner mark is only the stamp. -->
    <span class="worksheet-stamp" class:worksheet-stamp-right={status === 'correct'} class:worksheet-stamp-wrong={status === 'wrong'} aria-hidden="true">
      {status === 'correct' ? '✓' : '✗'}
    </span>
  {/if}
</article>

<style>
  .worksheet {
    position: relative;
    width: min(100%, 28rem);
    min-height: 11.5rem;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.8rem;
    padding: clamp(1.2rem, 6vw, 2rem) clamp(1.2rem, 6vw, 2rem) clamp(1.2rem, 6vw, 2rem) clamp(2rem, 8vw, 2.6rem);
    border: 2px solid var(--play-line, #172a45);
    border-radius: 18px 12px 17px 13px / 13px 17px 12px 18px;
    background-color: #fffdf7;
    background-image:
      linear-gradient(180deg, rgba(255, 255, 255, 0.55), transparent 38%),
      repeating-linear-gradient(0deg, transparent 0 1.85rem, rgba(23, 42, 69, 0.055) 1.85rem calc(1.85rem + 1px));
    box-shadow: 4px 4px 0 var(--play-line, #172a45);
    text-align: center;
    transition: box-shadow 0.2s ease, border-color 0.2s ease;
  }
  /* The red margin line of a ruled page, just inside the punched holes. */
  .worksheet::before {
    content: '';
    position: absolute;
    top: 0.7rem;
    bottom: 0.7rem;
    inset-inline-start: clamp(1.35rem, 5.5vw, 1.8rem);
    border-inline-start: 1.5px solid color-mix(in oklch, #c0392b 32%, transparent);
    pointer-events: none;
  }
  /* A light inked border inside the card, like the printed frame of a workbook. */
  .worksheet::after {
    content: '';
    position: absolute;
    inset: 7px;
    border: 1px dashed color-mix(in oklch, var(--ink) 13%, transparent);
    border-radius: 13px 8px 12px 9px;
    pointer-events: none;
  }
  :global(html.dark) .worksheet {
    background-color: #213a5d;
    background-image:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 38%),
      repeating-linear-gradient(0deg, transparent 0 1.85rem, rgba(255, 253, 247, 0.055) 1.85rem calc(1.85rem + 1px));
  }
  :global(html.dark) .worksheet::after { border-color: rgba(255, 253, 247, 0.14); }

  /* Two punched holes down the margin. */
  .worksheet-holes {
    position: absolute;
    top: 50%;
    left: clamp(0.5rem, 2vw, 0.7rem);
    display: grid;
    gap: clamp(1.6rem, 5vw, 2.2rem);
    translate: 0 -50%;
  }
  .worksheet-holes::before,
  .worksheet-holes::after {
    content: '';
    width: 0.62rem;
    height: 0.62rem;
    border-radius: 50%;
    background: color-mix(in oklch, var(--ink) 10%, transparent);
    box-shadow: inset 1px 1px 2px rgba(23, 42, 69, 0.22);
  }
  .worksheet-holes::before { order: -1; }
  :global(html.dark) .worksheet-holes::before,
  :global(html.dark) .worksheet-holes::after {
    background: rgba(0, 0, 0, 0.28);
    box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.5);
  }

  /* The task tag is a stamp: uppercase, inked, a little off the straight. */
  .worksheet-tag {
    position: relative;
    z-index: 1;
    margin: 0;
    display: inline-flex;
  }
  .worksheet-tag span {
    display: inline-block;
    padding: 0.14rem 0.6rem;
    border: 1.5px solid color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 70%, var(--ink));
    border-radius: 5px 3px 6px 4px;
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 9%, var(--surface));
    color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 78%, var(--ink));
    font-size: 0.72rem;
    font-weight: 900;
    letter-spacing: 0.09em;
    line-height: 1.35;
    text-transform: uppercase;
    rotate: -1.2deg;
  }
  :global(html.dark) .worksheet-tag span {
    color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 85%, var(--paper));
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 15%, #172a45);
  }

  /* The sentence itself: the display serif, set on the ruled line. */
  .worksheet-line {
    position: relative;
    z-index: 1;
    margin: 0;
    max-width: 100%;
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.45rem, 6.4vw, 2.4rem);
    font-weight: 400;
    letter-spacing: 0.03em;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  /* The gap is inked in, not just dotted: a green wash behind a heavy baseline. */
  .worksheet-gap {
    position: relative;
    display: inline-block;
    z-index: 0;
    min-width: 2.4ch;
    padding: 0 0.35rem;
    color: var(--mode-accent, var(--skill-grammar));
    border-bottom: 3px solid currentColor;
    font-weight: 400;
    line-height: 1.1;
    animation: worksheet-gap-pulse 2.6s ease-in-out infinite;
  }
  .worksheet-gap::before {
    content: '';
    position: absolute;
    inset: 12% -4% -8%;
    z-index: -1;
    border-radius: 42% 58% 55% 45% / 60% 40% 60% 40%;
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 16%, transparent);
    rotate: -1.5deg;
  }
  @keyframes worksheet-gap-pulse {
    50% { border-bottom-color: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 55%, transparent); }
  }

  /* A word to notice inside a full sentence: a highlighter stroke. */
  .worksheet-mark {
    padding: 0 0.12em;
    border-radius: 3px 2px 4px 2px;
    background: color-mix(in oklch, var(--sun) 45%, transparent);
    color: inherit;
    box-shadow: inset 0 -0.14em 0 color-mix(in oklch, var(--sun) 75%, transparent);
  }
  :global(html.dark) .worksheet-mark {
    background: color-mix(in oklch, var(--sun) 26%, transparent);
    box-shadow: inset 0 -0.14em 0 color-mix(in oklch, var(--sun) 50%, transparent);
  }

  /* A right answer inks the frame green; a wrong one goes red and shakes once. */
  .worksheet.is-correct {
    border-color: color-mix(in oklch, var(--go) 70%, var(--play-line, #172a45));
    box-shadow:
      0 0 0 3px color-mix(in oklch, var(--go) 22%, transparent),
      4px 4px 0 color-mix(in oklch, var(--go) 45%, var(--play-line, #172a45));
  }
  .worksheet.is-wrong {
    border-color: color-mix(in oklch, var(--no) 65%, var(--play-line, #172a45));
    box-shadow:
      0 0 0 3px color-mix(in oklch, var(--no) 16%, transparent),
      4px 4px 0 color-mix(in oklch, var(--no) 40%, var(--play-line, #172a45));
    animation: worksheet-shake 0.38s ease;
  }
  :global(html.dark) .worksheet.is-correct { box-shadow: 0 0 0 3px color-mix(in oklch, var(--go) 35%, transparent), 4px 4px 0 #0b1626; }
  :global(html.dark) .worksheet.is-wrong { box-shadow: 0 0 0 3px color-mix(in oklch, var(--no) 30%, transparent), 4px 4px 0 #0b1626; }
  @keyframes worksheet-shake {
    20% { translate: -6px 0; }
    40% { translate: 5px 0; }
    60% { translate: -3px 0; }
    80% { translate: 2px 0; }
  }

  /* The corner stamp: a round ink mark that lands with a small turn. */
  .worksheet-stamp {
    position: absolute;
    top: 0.9rem;
    right: 0.9rem;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    border: 2px solid currentColor;
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    color: var(--no);
    font-size: 1.15rem;
    font-weight: 900;
    line-height: 1;
    rotate: -12deg;
    animation: worksheet-stamp-in 0.4s var(--ease-spring) both;
  }
  .worksheet-stamp-right { color: var(--go); rotate: 8deg; }
  @keyframes worksheet-stamp-in {
    from { opacity: 0; scale: 1.8; rotate: -30deg; }
  }

  /* Word order reads as a line of written text, so it sits left like a sentence on the page. */
  .worksheet[data-mode='order'] .worksheet-line {
    justify-self: stretch;
    text-align: start;
  }

  /* A false friend is a word met in the wild: set it in the italic cut, as a quotation. */
  .worksheet[data-mode='falsefriends'] .worksheet-line {
    font-style: italic;
    letter-spacing: 0.05em;
  }

  @media (max-width: 420px) {
    .worksheet { padding-inline-start: 1.6rem; }
    .worksheet::before { inset-inline-start: 1.15rem; }
  }

  /* The page column is wide on a desktop; let the exercise page use it too. */
  @media (min-width: 1024px) {
    .worksheet { width: min(100%, 36rem); }
  }

  @media (prefers-reduced-motion: reduce) {
    .worksheet-gap, .worksheet.is-wrong, .worksheet-stamp { animation: none; }
  }
</style>
