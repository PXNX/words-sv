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
    children
  }: {
    status: 'correct' | 'wrong' | 'partial';
    title: string;
    answer?: string | null;
    answerLang?: string;
    answerDir?: 'ltr' | 'rtl';
    children?: Snippet;
  } = $props();
</script>

<div class="verdict verdict-{status}" role="status">
  <span class="verdict-stamp" aria-hidden="true">
    {#if status === 'correct'}<IconCheck />{:else if status === 'partial'}≈{:else}<IconClose />{/if}
  </span>

  <p class="verdict-title">{title}</p>

  {#if answer}
    <p class="verdict-answer" lang={answerLang} dir={answerDir}>
      <span class="verdict-arrow" aria-hidden="true">→</span>
      <span class="verdict-answer-text">{answer}</span>
    </p>
  {/if}

  {#if children}
    <div class="verdict-actions">{@render children()}</div>
  {/if}
</div>

<style>
  .verdict {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.45rem;
    width: min(100%, 28rem);
    padding: 1rem 1rem 0.85rem;
    border: 2px dashed color-mix(in oklch, var(--ink) 30%, transparent);
    border-radius: 14px 10px 14px 10px / 10px 14px 10px 14px;
    background: linear-gradient(180deg, rgba(255, 253, 247, 0.7), rgba(255, 253, 247, 0.35));
    text-align: center;
    animation: verdict-in 0.42s var(--ease-spring) both;
  }
  :global(html.dark) .verdict {
    border-color: rgba(255, 253, 247, 0.26);
    background: linear-gradient(180deg, rgba(255, 253, 247, 0.06), rgba(255, 253, 247, 0.02));
  }
  /* A small ink splatter behind the stamp, uneven on purpose. */
  .verdict::before {
    content: '';
    position: absolute;
    top: -0.35rem;
    left: 1.1rem;
    width: 3.4rem;
    height: 2.6rem;
    z-index: 0;
    background:
      radial-gradient(circle at 50% 50%, color-mix(in oklch, currentColor 12%, transparent) 0 42%, transparent 46%),
      radial-gradient(circle at 88% 22%, color-mix(in oklch, currentColor 10%, transparent) 0 8%, transparent 12%),
      radial-gradient(circle at 12% 76%, color-mix(in oklch, currentColor 8%, transparent) 0 6%, transparent 10%);
    pointer-events: none;
  }
  .verdict-correct { border-color: color-mix(in oklch, var(--go) 50%, transparent); color: var(--go); }
  .verdict-wrong { border-color: color-mix(in oklch, var(--no) 45%, transparent); color: var(--no); }
  .verdict-partial { border-color: color-mix(in oklch, var(--clay) 50%, transparent); color: var(--clay); }
  :global(html.dark) .verdict-correct { border-color: color-mix(in oklch, var(--go) 65%, #fffdf7); color: color-mix(in oklch, var(--go) 55%, #fffdf7); }
  :global(html.dark) .verdict-wrong { border-color: color-mix(in oklch, var(--no) 60%, #fffdf7); color: color-mix(in oklch, var(--no) 55%, #fffdf7); }
  :global(html.dark) .verdict-partial { border-color: color-mix(in oklch, var(--clay) 65%, #fffdf7); color: color-mix(in oklch, var(--clay) 55%, #fffdf7); }
  @keyframes verdict-in {
    from { opacity: 0; translate: 0 0.6rem; scale: 0.96; }
  }

  .verdict-stamp {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 2.6rem;
    height: 2.6rem;
    border: 2px solid currentColor;
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: color-mix(in oklch, currentColor 10%, transparent);
    rotate: -8deg;
    animation: verdict-stamp 0.45s var(--ease-spring) 0.08s both;
  }
  .verdict-stamp :global(svg) { width: 1.35rem; height: 1.35rem; }
  @keyframes verdict-stamp {
    from { opacity: 0; scale: 1.9; rotate: -28deg; }
  }

  .verdict-title {
    position: relative;
    z-index: 1;
    margin: 0;
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: 1.05rem;
    line-height: 1.25;
  }

  .verdict-answer {
    margin: 0;
    display: inline-flex;
    align-items: baseline;
    gap: 0.35rem;
    max-width: 100%;
    padding: 0.2rem 0.7rem;
    border-radius: 8px 5px 8px 6px;
    background: color-mix(in oklch, var(--mode-accent, var(--skill-grammar)) 10%, transparent);
    color: var(--color-base-content);
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    line-height: 1.3;
  }
  :global(html.dark) .verdict-answer { background: rgba(255, 253, 247, 0.08); }
  .verdict-arrow { color: var(--mode-accent, var(--skill-grammar)); font-family: 'DM Sans', sans-serif; font-size: 0.9rem; }
  .verdict-answer-text { min-width: 0; overflow-wrap: anywhere; }

  .verdict-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.1rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .verdict, .verdict-stamp { animation: none; }
  }
</style>
