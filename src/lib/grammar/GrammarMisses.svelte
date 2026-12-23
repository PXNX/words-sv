<!--
  The cards of a round that were missed, solved: the sentence with its right form underlined, or the
  sentence and what it was. Shown at the end, so the round closes on the right answers.
-->
<script lang="ts">
  import type { SolvedLine } from './round.js';

  let { lines, lang, direction }: { lines: readonly SolvedLine[]; lang: string; direction: 'ltr' | 'rtl' } = $props();

  // Enough to look back on; the repeat button says how many there are.
  const MOST = 4;
  const gapEnd = (after: string) => (!after || /^[.,!?;:]/u.test(after) ? '' : ' ');
</script>

<ul class="misses" dir={direction}>
  {#each lines.slice(0, MOST) as line, index (index)}
    <li style:--i={index}>
      <span {lang}>{line.before}</span>
      {#if line.about}<span aria-hidden="true">→</span>{/if}
      <b lang={line.about ? undefined : lang}>{line.form}</b><span {lang}>{gapEnd(line.after)}{line.after}</span>
    </li>
  {/each}
</ul>

<style>
  .misses {
    display: grid;
    gap: 0.35rem;
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    padding: 0.4rem 0.7rem;
    border-inline-start: 3px solid color-mix(in srgb, var(--no) 45%, transparent);
    border-radius: 3px 8px 8px 4px;
    background: color-mix(in srgb, var(--sun) 10%, var(--surface));
    font-size: 0.92rem;
    font-weight: 600;
    line-height: 1.35;
    text-align: start;
    animation: miss-in 0.35s calc(500ms + var(--i) * 80ms) var(--ease-spring) backwards;
  }
  b {
    border-block-end: 2px solid var(--go);
    font-weight: 900;
  }
  @keyframes miss-in {
    from {
      opacity: 0;
      translate: 0 0.5rem;
    }
  }
  @media (max-height: 700px) {
    li:nth-child(n + 3) {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    li {
      animation: none;
    }
  }
</style>
