<!--
  The verdict after an answer, as a teacher's note slipped under the exercise page: a round
  stamp, the verdict in the display serif, the right answer when it was missed and a slot for
  the continue/reset buttons (and the rule chain). It mounts when the answer lands, so it can
  animate in as a whole; the page keeps every decision about what to show.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  let {
    status,
    title,
    answer = null,
    answerLang = undefined,
    answerDir = 'ltr',
    children,
  }: {
    status: 'correct' | 'wrong' | 'partial';
    title: string;
    answer?: string | null;
    answerLang?: string;
    answerDir?: 'ltr' | 'rtl';
    children?: Snippet;
  } = $props();
</script>

<div
  class="verdict verdict-{status} relative grid justify-items-center gap-[0.45rem] w-[min(100%,28rem)] pt-4 px-4 pb-[0.85rem] text-center"
  role="status"
>
  <span
    class="verdict-stamp relative z-[1] grid place-items-center w-[2.6rem] h-[2.6rem] rotate-[-8deg]"
    aria-hidden="true"
  >
    {#if status === 'correct'}<IconCheck />{:else if status === 'partial'}≈{:else}<IconClose />{/if}
  </span>

  <p class="verdict-title relative z-[1] m-0 text-base-content text-[1.05rem] leading-[1.25]">{title}</p>

  {#if answer}
    <p
      class="verdict-answer m-0 inline-flex items-baseline gap-[0.35rem] max-w-full px-[0.7rem] py-[0.2rem] rounded-[8px_5px_8px_6px] text-base-content text-[1.15rem] leading-[1.3]"
      lang={answerLang}
      dir={answerDir}
    >
      <span class="verdict-arrow text-[var(--mode-accent,var(--skill-grammar))] text-[0.9rem]" aria-hidden="true"
        >→</span
      >
      <span class="verdict-answer-text min-w-0 wrap-anywhere">{answer}</span>
    </p>
  {/if}

  {#if children}
    <div class="verdict-actions flex flex-wrap items-center justify-center gap-2 mt-[0.1rem]">{@render children()}</div>
  {/if}
</div>

<style>
  .verdict {
    border: 2px dashed color-mix(in srgb, var(--ink) 30%, transparent);
    border-radius: 14px 10px 14px 10px / 10px 14px 10px 14px;
    background: color-mix(in srgb, var(--surface) 88%, transparent);
    animation: verdict-in 0.42s var(--ease-spring) both;
  }
  :global(html.dark) .verdict {
    border-color: rgba(255, 253, 247, 0.26);
    background: color-mix(in srgb, #213a5d 88%, transparent);
  }
  /* A small ink splatter behind the stamp, uneven on purpose. */
  .verdict::before {
    content: '';
    position: absolute;
    top: -0.35rem;
    inset-inline-start: 1.1rem;
    width: 3.4rem;
    height: 2.6rem;
    z-index: 0;
    background:
      radial-gradient(circle at 50% 50%, color-mix(in srgb, currentColor 12%, transparent) 0 42%, transparent 46%),
      radial-gradient(circle at 88% 22%, color-mix(in srgb, currentColor 10%, transparent) 0 8%, transparent 12%),
      radial-gradient(circle at 12% 76%, color-mix(in srgb, currentColor 8%, transparent) 0 6%, transparent 10%);
    pointer-events: none;
  }
  .verdict-correct {
    border-color: color-mix(in srgb, var(--go) 50%, transparent);
    color: var(--go);
  }
  .verdict-wrong {
    border-color: color-mix(in srgb, var(--no) 45%, transparent);
    color: var(--no);
  }
  .verdict-partial {
    border-color: color-mix(in srgb, var(--clay) 50%, transparent);
    color: var(--clay);
  }
  :global(html.dark) .verdict-correct {
    border-color: color-mix(in srgb, var(--go) 65%, #fffdf7);
    color: color-mix(in srgb, var(--go) 55%, #fffdf7);
  }
  :global(html.dark) .verdict-wrong {
    border-color: color-mix(in srgb, var(--no) 60%, #fffdf7);
    color: color-mix(in srgb, var(--no) 55%, #fffdf7);
  }
  :global(html.dark) .verdict-partial {
    border-color: color-mix(in srgb, var(--clay) 65%, #fffdf7);
    color: color-mix(in srgb, var(--clay) 55%, #fffdf7);
  }
  @keyframes verdict-in {
    from {
      opacity: 0;
      translate: 0 0.6rem;
      scale: 0.96;
    }
  }

  .verdict-stamp {
    border: 2px solid currentColor;
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: color-mix(in srgb, currentColor 10%, transparent);
    animation: verdict-stamp 0.45s var(--ease-spring) 0.08s both;
  }
  .verdict-stamp :global(svg) {
    width: 1.35rem;
    height: 1.35rem;
  }
  @keyframes verdict-stamp {
    from {
      opacity: 0;
      scale: 1.9;
      rotate: -28deg;
    }
  }

  .verdict-title {
    font-family: 'DM Serif Display', serif;
  }

  .verdict-answer {
    background: color-mix(in srgb, var(--mode-accent, var(--skill-grammar)) 10%, transparent);
    font-family: 'DM Serif Display', serif;
  }
  :global(html.dark) .verdict-answer {
    background: rgba(255, 253, 247, 0.08);
  }
  .verdict-arrow {
    font-family: 'DM Sans', sans-serif;
  }

  @media (prefers-reduced-motion: reduce) {
    .verdict,
    .verdict-stamp {
      animation: none;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .verdict {
      position: relative;
      gap: 0.3rem;
      padding: 0.65rem 0.65rem 0.55rem;
    }
    .verdict-stamp {
      position: absolute;
      top: 0.3rem;
      inset-inline-start: 0.45rem;
      width: 2rem;
      height: 2rem;
    }
    .verdict-stamp :global(svg) {
      width: 1.05rem;
      height: 1.05rem;
    }
    .verdict-title {
      padding-inline: 1.6rem;
      font-size: 1rem;
    }
    .verdict-answer {
      padding: 0.12rem 0.55rem;
      font-size: 1.05rem;
    }
    .verdict-actions {
      margin-top: 0;
      gap: 0.4rem;
    }
  }
</style>
