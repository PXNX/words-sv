<!--
  The writing HUD: level, completed rounds, the daily streak and the words in the text, each as a
  letterpress slip. It only reads existing state - the writing flow itself is untouched.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import IconArticle from '~icons/material-symbols/article-rounded';
  import IconEditNote from '~icons/material-symbols/edit-note-rounded';
  import IconFire from '~icons/fluent-emoji-flat/fire';

  let { words }: { words: number } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const level = $derived(settings.vocabularyLevel.toUpperCase());
  const rounds = $derived(settings.completedRounds);
  const streak = $derived(settings.streak.streakCount);
</script>

<div class="whud flex flex-wrap items-center gap-[0.4rem]" role="group" aria-label={m.skill_writing({}, locale)}>
  <span
    class="whud-slip whud-level relative inline-flex items-center gap-[0.28rem] min-h-[1.7rem] px-2 py-[0.16rem] rounded-[7px_4px_7px_5px] text-[0.75rem] font-black tracking-[0.05em]"
    role="img"
    aria-label={`${m.mock_level_label({}, locale)}: ${level}`}
  >
    <span class="whud-level-mark" aria-hidden="true">{level}</span>
  </span>
  <span
    class="whud-slip relative inline-flex items-center gap-[0.28rem] min-h-[1.7rem] px-2 py-[0.16rem] rounded-[7px_4px_7px_5px] text-[0.75rem] font-black tracking-[0.05em]"
    role="img"
    aria-label={m.scribble_rounds({ count: num(rounds) }, locale)}
  >
    <span class="whud-icon inline-grid place-items-center w-[0.95rem] h-[0.95rem] flex-none" aria-hidden="true"
      ><IconArticle /></span
    >
    <b aria-hidden="true">{rounds}</b>
  </span>
  <span
    class="whud-slip whud-streak relative inline-flex items-center gap-[0.28rem] min-h-[1.7rem] px-2 py-[0.16rem] rounded-[7px_4px_7px_5px] text-[0.75rem] font-black tracking-[0.05em]"
    role="img"
    aria-label={`${m.streak({}, locale)}: ${streak}`}
  >
    <span class="whud-icon inline-grid place-items-center w-[0.95rem] h-[0.95rem] flex-none" aria-hidden="true"
      ><IconFire /></span
    >
    <b aria-hidden="true">{streak}</b>
  </span>
  <span
    class="whud-slip whud-words relative inline-flex items-center gap-[0.28rem] min-h-[1.7rem] px-2 py-[0.16rem] rounded-[7px_4px_7px_5px] text-[0.75rem] font-black tracking-[0.05em] ms-auto"
    role="img"
    aria-label={m.sentence_words({ count: num(words) }, locale)}
  >
    <span class="whud-icon inline-grid place-items-center w-[0.95rem] h-[0.95rem] flex-none" aria-hidden="true"
      ><IconEditNote /></span
    >
    <b aria-hidden="true">{words}</b>
  </span>
</div>

<style>
  /* Letterpress slips: a warm paper face, a hard bottom edge and a fine printed grain. */
  .whud-slip {
    border: 1.5px solid rgba(23, 42, 69, 0.55);
    background: linear-gradient(180deg, #fffdf7, #f3ead8);
    box-shadow:
      inset 0 1px 0 #fff,
      0 2px 0 rgba(23, 42, 69, 0.18);
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    animation: whud-in 0.4s var(--ease-spring) both;
  }
  @supports (animation-delay: calc(sibling-index() * 50ms)) {
    .whud-slip {
      animation-delay: calc((sibling-index() - 1) * 50ms);
    }
  }
  @supports not (animation-delay: calc(sibling-index() * 50ms)) {
    .whud-slip:nth-child(2) {
      animation-delay: 50ms;
    }
    .whud-slip:nth-child(3) {
      animation-delay: 100ms;
    }
    .whud-slip:nth-child(4) {
      animation-delay: 150ms;
    }
  }
  .whud-slip::after {
    content: '';
    position: absolute;
    inset: 0.18rem;
    border-radius: inherit;
    background: repeating-linear-gradient(0deg, rgba(23, 42, 69, 0.045) 0 1px, transparent 1px 3px);
    pointer-events: none;
  }
  .whud-icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .whud-level {
    border-color: color-mix(in oklch, var(--skill-write) 60%, #172a45);
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--skill-write) 22%, #fffdf7),
      color-mix(in oklch, var(--skill-write) 10%, #fffdf7)
    );
  }
  .whud-level-mark {
    font-family: 'DM Serif Display', serif;
    font-size: 0.86rem;
    letter-spacing: 0.02em;
  }
  .whud-streak {
    border-color: rgba(164, 94, 56, 0.55);
    background: linear-gradient(180deg, #fff3cf, #f7e2b0);
  }

  :global(html.dark) .whud-slip {
    border-color: rgba(255, 253, 247, 0.35);
    background: linear-gradient(180deg, #2b4a73, #213a5d);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.12),
      0 2px 0 rgba(0, 0, 0, 0.25);
    color: #fffdf7;
  }
  :global(html.dark) .whud-level {
    background: linear-gradient(180deg, color-mix(in oklch, var(--skill-write) 35%, #213a5d), #213a5d);
  }
  :global(html.dark) .whud-streak {
    background: linear-gradient(180deg, rgba(230, 165, 39, 0.3), #213a5d);
  }

  @keyframes whud-in {
    from {
      opacity: 0;
      translate: 0 -0.35rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .whud-slip {
      animation: none;
    }
  }
</style>
