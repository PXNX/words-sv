<!--
  The prompt as a page from an exercise book: ruled paper, a red margin, punched holes and a
  stamped task tag. A fill-in prompt gets an inked gap; a prompt that carries a whole sentence
  gets its target word marked instead. `fill` writes a word into the gap - the answer once it is
  known, or what is being typed - and `struck` a wrong pick beside it, crossed out in red. Purely
  presentational - the page still owns the prompt text and the answer state, this only draws them.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    tag = null,
    before = '',
    after = '',
    highlight = null,
    question = false,
    fill = null,
    struck = null,
    lang = undefined,
    direction = 'ltr',
    status = null,
    mode = 'fill',
    class: className = '',
    children,
  }: {
    tag?: string | null;
    before?: string;
    after?: string;
    highlight?: string | null;
    question?: boolean;
    fill?: string | null;
    struck?: string | null;
    lang?: string | undefined;
    direction?: 'ltr' | 'rtl';
    status?: 'correct' | 'wrong' | null;
    mode?: string;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<article
  class="worksheet {className} relative w-[min(100%,28rem)] min-h-[var(--sheet-h,clamp(11rem,33svh,20rem))] grid content-center justify-items-center gap-[0.8rem] pt-[clamp(1.2rem,6vw,2rem)] pe-[clamp(1.2rem,6vw,2rem)] pb-[clamp(1.2rem,6vw,2rem)] ps-[clamp(2rem,8vw,2.6rem)] text-center"
  class:is-correct={status === 'correct'}
  class:is-wrong={status === 'wrong'}
  data-mode={mode}
>
  <span
    class="worksheet-holes absolute top-1/2 left-[clamp(0.5rem,2vw,0.7rem)] grid gap-[clamp(1.6rem,5vw,2.2rem)] -translate-y-1/2"
    aria-hidden="true"
  ></span>

  {#if tag}
    <p class="worksheet-tag relative z-[1] m-0 inline-flex"><span>{tag}</span></p>
  {/if}

  {#if children}
    <!-- A mode with its own sentence area, like the word strips of the order drill. -->
    {@render children()}
  {:else}
    <p
      class="worksheet-line relative z-[1] m-0 max-w-full text-base-content text-[clamp(1.45rem,6.4vw,2.4rem)] font-normal tracking-[0.03em] leading-[1.35] wrap-anywhere"
      {lang}
      dir={direction}
    >
      {#if before}{before}{/if}
      {#if question}
        {#if highlight && after.includes(highlight)}
          {@const highlightIndex = after.indexOf(highlight)}
          {after.slice(0, highlightIndex)}<mark class="worksheet-mark px-[0.12em] py-0">{highlight}</mark>{after.slice(
            highlightIndex + highlight.length,
          )}
        {:else}
          {after}
        {/if}
      {:else}
        {#if struck}<s class="worksheet-struck">{struck}</s>{' '}{/if}<span
          class="worksheet-gap relative inline-block z-0 min-w-[2.4ch] px-[0.35rem] py-0 text-[var(--mode-accent,var(--skill-grammar))] font-normal leading-[1.1]"
          class:is-written={Boolean(fill) && !status}
          class:is-solved={Boolean(fill) && Boolean(status)}
          >{#if fill}<span class="worksheet-word">{fill}</span>{:else}___{/if}</span
        >{(/^[.,!?;:。、！？，；：؛؟]/u.test(after) ? '' : ' ')}{after}
      {/if}
    </p>
  {/if}

  {#if status}
    <!-- The verdict is announced by the feedback card below; this corner mark is only the stamp. -->
    <span
      class="worksheet-stamp absolute top-[0.9rem] right-[0.9rem] z-[2] grid place-items-center w-[2.1rem] h-[2.1rem] text-[1.15rem] font-black leading-none rotate-[-12deg]"
      class:worksheet-stamp-right={status === 'correct'}
      class:worksheet-stamp-wrong={status === 'wrong'}
      aria-hidden="true"
    >
      {status === 'correct' ? '✓' : '✗'}
    </span>
  {/if}
</article>

<style>
  .worksheet {
    border: 2px solid var(--play-line, #172a45);
    border-radius: 18px 12px 17px 13px / 13px 17px 12px 18px;
    background-color: #fffdf7;
    background-image:
      linear-gradient(180deg, rgba(255, 255, 255, 0.55), transparent 38%),
      repeating-linear-gradient(0deg, transparent 0 1.85rem, rgba(23, 42, 69, 0.055) 1.85rem calc(1.85rem + 1px));
    box-shadow: 4px 4px 0 var(--play-line, #172a45);
    transition:
      box-shadow 0.2s ease,
      border-color 0.2s ease;
  }
  /* The red margin line of a ruled page, just inside the punched holes. */
  .worksheet::before {
    content: '';
    position: absolute;
    top: 0.7rem;
    bottom: 0.7rem;
    inset-inline-start: clamp(1.35rem, 5.5vw, 1.8rem);
    border-inline-start: 1.5px solid color-mix(in srgb, #c0392b 32%, transparent);
    pointer-events: none;
  }
  /* A light inked border inside the card, like the printed frame of a workbook. */
  .worksheet::after {
    content: '';
    position: absolute;
    inset: 7px;
    border: 1px dashed color-mix(in srgb, var(--ink) 13%, transparent);
    border-radius: 13px 8px 12px 9px;
    pointer-events: none;
  }
  :global(html.dark) .worksheet {
    background-color: #213a5d;
    background-image:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 38%),
      repeating-linear-gradient(0deg, transparent 0 1.85rem, rgba(255, 253, 247, 0.055) 1.85rem calc(1.85rem + 1px));
  }
  :global(html.dark) .worksheet::after {
    border-color: rgba(255, 253, 247, 0.14);
  }

  /* Two punched holes down the margin. */
  .worksheet-holes::before,
  .worksheet-holes::after {
    content: '';
    width: 0.62rem;
    height: 0.62rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--ink) 10%, transparent);
    box-shadow: inset 1px 1px 2px rgba(23, 42, 69, 0.22);
  }
  .worksheet-holes::before {
    order: -1;
  }
  :global(html.dark) .worksheet-holes::before,
  :global(html.dark) .worksheet-holes::after {
    background: rgba(0, 0, 0, 0.28);
    box-shadow: inset 1px 1px 2px rgba(0, 0, 0, 0.5);
  }

  /* The task tag is a stamp: uppercase, inked, a little off the straight. */
  .worksheet-tag span {
    padding: 0.14rem 0.6rem;
    border: 1.5px solid color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 70%, var(--ink));
    border-radius: 5px 3px 6px 4px;
    background: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 9%, var(--surface));
    color: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 78%, var(--ink));
    font-size: 0.72rem;
    font-weight: 900;
    letter-spacing: 0.09em;
    line-height: 1.35;
    text-transform: uppercase;
    rotate: -1.2deg;
  }
  :global(html.dark) .worksheet-tag span {
    color: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 85%, var(--paper));
    background: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 15%, #172a45);
  }

  /* The sentence itself: the display serif, set on the ruled line. */
  .worksheet-line {
    font-family: 'DM Serif Display', serif;
  }

  /* The gap is inked in, not just dotted: a green wash behind a heavy baseline. */
  .worksheet-gap {
    border-bottom: 3px solid currentColor;
    animation: worksheet-gap-pulse 2.6s ease-in-out infinite;
  }
  .worksheet-gap::before {
    content: '';
    position: absolute;
    inset: 12% -4% -8%;
    z-index: -1;
    border-radius: 42% 58% 55% 45% / 60% 40% 60% 40%;
    background: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 16%, transparent);
    rotate: -1.5deg;
  }
  @keyframes worksheet-gap-pulse {
    50% {
      border-bottom-color: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 55%, transparent);
    }
  }

  .is-written,
  .is-solved {
    animation: none;
  }
  /* The answer drops into its gap and settles there. */
  .worksheet-word {
    display: inline-block;
  }
  .is-solved {
    color: var(--go);
  }
  .is-solved .worksheet-word {
    animation: worksheet-land 0.5s var(--ease-spring);
  }
  .is-solved::before {
    background: color-mix(in srgb, var(--go) 20%, transparent);
  }
  :global(html.dark) .is-solved {
    color: color-mix(in srgb, var(--go) 55%, #fffdf7);
  }
  @keyframes worksheet-land {
    from {
      opacity: 0;
      translate: 0 3.5rem;
      scale: 1.3;
      rotate: 8deg;
    }
  }
  /* A wrong pick stays readable, crossed out the way a teacher would. */
  .worksheet-struck {
    color: color-mix(in srgb, var(--no) 75%, var(--color-base-content));
    font-size: 0.72em;
    text-decoration: line-through 2px var(--no);
    opacity: 0.85;
  }

  /* A word to notice inside a full sentence: a highlighter stroke. */
  .worksheet-mark {
    border-radius: 3px 2px 4px 2px;
    background: color-mix(in srgb, var(--sun) 45%, transparent);
    color: inherit;
    box-shadow: inset 0 -0.14em 0 color-mix(in srgb, var(--sun) 75%, transparent);
  }
  :global(html.dark) .worksheet-mark {
    background: color-mix(in srgb, var(--sun) 26%, transparent);
    box-shadow: inset 0 -0.14em 0 color-mix(in srgb, var(--sun) 50%, transparent);
  }

  /* A right answer inks the frame green; a wrong one goes red and shakes once. */
  .worksheet.is-correct {
    border-color: color-mix(in srgb, var(--go) 70%, var(--play-line, #172a45));
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--go) 22%, transparent),
      4px 4px 0 color-mix(in srgb, var(--go) 45%, var(--play-line, #172a45));
  }
  .worksheet.is-wrong {
    border-color: color-mix(in srgb, var(--no) 65%, var(--play-line, #172a45));
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--no) 16%, transparent),
      4px 4px 0 color-mix(in srgb, var(--no) 40%, var(--play-line, #172a45));
    animation: worksheet-shake 0.38s ease;
  }
  :global(html.dark) .worksheet.is-correct {
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--go) 35%, transparent),
      4px 4px 0 #0b1626;
  }
  :global(html.dark) .worksheet.is-wrong {
    box-shadow:
      0 0 0 3px color-mix(in srgb, var(--no) 30%, transparent),
      4px 4px 0 #0b1626;
  }
  @keyframes worksheet-shake {
    20% {
      translate: -6px 0;
    }
    40% {
      translate: 5px 0;
    }
    60% {
      translate: -3px 0;
    }
    80% {
      translate: 2px 0;
    }
  }

  /* The corner stamp: a round ink mark that lands with a small turn. */
  .worksheet-stamp {
    border: 2px solid currentColor;
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    color: var(--no);
    animation: worksheet-stamp-in 0.4s var(--ease-spring) both;
  }
  .worksheet-stamp-right {
    color: var(--go);
    rotate: 8deg;
  }
  @keyframes worksheet-stamp-in {
    from {
      opacity: 0;
      scale: 1.8;
      rotate: -30deg;
    }
  }

  /* One word and three long answers under it: the page can be shorter. */
  .worksheet[data-mode='falsefriends'] {
    --sheet-h: clamp(9rem, 26svh, 16rem);
  }

  /* A false friend is a word met in the wild: set it in the italic cut, as a quotation. */
  .worksheet[data-mode='falsefriends'] .worksheet-line {
    font-style: italic;
    letter-spacing: 0.05em;
  }

  @media (max-width: 420px) {
    .worksheet {
      padding-inline-start: 1.6rem;
    }
    .worksheet::before {
      inset-inline-start: 1.15rem;
    }
  }

  /* The page column is wide on a desktop; let the exercise page use it too. */
  @media (min-width: 1024px) {
    .worksheet {
      width: min(100%, 36rem);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .worksheet-gap,
    .worksheet-word,
    .worksheet.is-wrong,
    .worksheet-stamp {
      animation: none;
    }
  }
</style>
