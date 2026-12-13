<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import type { GradeFactor, GradeFactorKey, GradeResult } from './grading.js';

  let { result }: { result: GradeResult } = $props();

  const verdictLabel = $derived(
    result.verdict === 'high'
      ? m.sentence_verdict_high({}, { locale: settings.interfaceLocale })
      : result.verdict === 'ok'
        ? m.sentence_verdict_ok({}, { locale: settings.interfaceLocale })
        : m.sentence_verdict_low({}, { locale: settings.interfaceLocale }),
  );
  const sourceLabel = $derived(
    result.source === 'llm'
      ? m.grade_source_llm({}, { locale: settings.interfaceLocale })
      : m.grade_source_rules({}, { locale: settings.interfaceLocale }),
  );
  const verdictMark = $derived(result.verdict === 'high' ? '★' : result.verdict === 'ok' ? '✎' : '!');

  // A factor is either a strength, a thing to fix, or a neutral remark; the colour and the mark
  // of its slip follow that, never the other way round.
  const goodKeys = new Set<GradeFactorKey>([
    'lengthGood',
    'sentenceCountGood',
    'varietyGood',
    'paragraphGood',
    'allGood',
    'llmNoIssues',
  ]);
  function factorTone(key: GradeFactorKey): 'good' | 'fix' | 'note' {
    if (goodKeys.has(key)) return 'good';
    if (key === 'llmVariety' || key === 'llmStructure') return 'note';
    return 'fix';
  }
  function toneMark(key: GradeFactorKey): string {
    const tone = factorTone(key);
    return tone === 'good' ? '✓' : tone === 'fix' ? '✕' : '·';
  }

  function factorLabel(factor: GradeFactor): string {
    const locale = settings.interfaceLocale;
    const params = { value: String(factor.value ?? 0), expected: String(factor.expected ?? 0) };
    switch (factor.key) {
      case 'lengthTooShort':
        return m.factor_length_too_short(params, { locale });
      case 'lengthGood':
        return m.factor_length_good(params, { locale });
      case 'lengthTooLong':
        return m.factor_length_too_long(params, { locale });
      case 'noSentenceEnd':
        return m.factor_no_sentence_end({}, { locale });
      case 'sentenceCountLow':
        return m.factor_sentence_count_low(params, { locale });
      case 'sentenceCountGood':
        return m.factor_sentence_count_good(params, { locale });
      case 'startNotCapitalized':
        return m.factor_start_not_capitalized(params, { locale });
      case 'nounsNotCapitalized':
        return m.factor_nouns_not_capitalized(params, { locale });
      case 'commasMissing':
        return m.factor_commas_missing(params, { locale });
      case 'varietyLow':
        return m.factor_variety_low(params, { locale });
      case 'varietyGood':
        return m.factor_variety_good(params, { locale });
      case 'paragraphSingle':
        return m.factor_paragraph_single({}, { locale });
      case 'paragraphGood':
        return m.factor_paragraph_good(params, { locale });
      case 'spacingOdd':
        return m.factor_spacing_odd({}, { locale });
      case 'allGood':
        return m.factor_all_good({}, { locale });
      case 'llmTooShort':
        return m.factor_llm_too_short({}, { locale });
      case 'llmTooLong':
        return m.factor_llm_too_long({}, { locale });
      case 'llmPunctuation':
        return m.factor_llm_punctuation({}, { locale });
      case 'llmCapitalisation':
        return m.factor_llm_capitalisation({}, { locale });
      case 'llmNouns':
        return m.factor_llm_nouns({}, { locale });
      case 'llmCommas':
        return m.factor_llm_commas({}, { locale });
      case 'llmVariety':
        return m.factor_llm_variety({}, { locale });
      case 'llmStructure':
        return m.factor_llm_structure({}, { locale });
      case 'llmSpacing':
        return m.factor_llm_spacing({}, { locale });
      case 'llmGrammar':
        return m.factor_llm_grammar({}, { locale });
      case 'llmNoIssues':
        return m.factor_llm_no_issues({}, { locale });
      default:
        return '';
    }
  }
</script>

<section
  class="grade-card relative grid gap-3 px-[1.1rem] pt-[1.1rem] pb-4 overflow-hidden"
  data-verdict={result.verdict}
  aria-live="polite"
>
  <span
    class="grade-clip absolute -top-2 end-[1.4rem] w-[0.6rem] h-[1.8rem] border-2 border-[var(--ink-soft,#596477)] rounded-[999px] rotate-[8deg] opacity-[0.55]"
    aria-hidden="true"
  ></span>

  <header class="grade-head flex items-center gap-[0.85rem]">
    <span
      class="grade-stamp relative grid place-items-center flex-none w-[4.6rem] h-[4.6rem] rounded-[50%] rotate-[-9deg]"
      aria-hidden="true"
    >
      <span class="grade-number text-[1.75rem] leading-none"
        >{Math.round(result.score * 100)}<small class="text-[0.8rem]">%</small></span
      >
    </span>
    <div class="grade-head-text grid gap-[0.1rem] min-w-0">
      <span class="grade-mark text-[1.1rem] leading-none" aria-hidden="true">{verdictMark}</span>
      <span class="grade-verdict text-[#172a45] text-[1rem] font-black tracking-[0.04em] uppercase">{verdictLabel}</span
      >
    </div>
  </header>

  <p class="grade-stats flex flex-wrap gap-[0.35rem] m-0">
    <span class="grade-stat px-[0.48rem] py-[0.16rem] text-[0.8rem] font-extrabold"
      >{m.sentence_words({ count: num(result.words) }, { locale: settings.interfaceLocale })}</span
    >
    {#if result.paragraphs > 1}
      <span class="grade-stat px-[0.48rem] py-[0.16rem] text-[0.8rem] font-extrabold"
        >{m.full_text_paragraphs({ count: num(result.paragraphs) }, { locale: settings.interfaceLocale })}</span
      >
    {/if}
    <span class="grade-stat grade-source px-[0.48rem] py-[0.16rem] text-[0.8rem] font-extrabold">{sourceLabel}</span>
  </p>

  {#if result.comment}
    <p
      class="grade-comment relative m-0 pt-[0.6rem] pe-[0.7rem] pb-[0.6rem] ps-[0.9rem] text-[0.95rem] font-semibold leading-[1.5] rotate-[-0.3deg]"
    >
      {result.comment}
    </p>
  {/if}

  {#if result.factors.length}
    <ul class="grade-factors grid gap-[0.35rem] m-0 p-0 list-none">
      {#each result.factors as factor, index (factor.key + (factor.value ?? ''))}
        <li
          class="grade-factor flex items-start gap-[0.45rem] px-[0.55rem] py-[0.4rem] text-[0.88rem] font-semibold leading-[1.4]"
          data-key={factor.key}
          data-tone={factorTone(factor.key)}
          style="--i: {index}"
        >
          <span
            class="grade-factor-dot grid place-items-center flex-none w-[1.1rem] h-[1.1rem] mt-[0.05rem] rounded-[50%] text-[0.72rem] font-black"
            aria-hidden="true">{toneMark(factor.key)}</span
          >
          <span class="grade-factor-text">{factorLabel(factor)}</span>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .grade-card {
    border: 2px solid rgba(23, 42, 69, 0.6);
    border-radius: 6px 16px 8px 14px / 14px 7px 16px 8px;
    background: linear-gradient(180deg, #fffdf7, #fbf4e6);
    box-shadow:
      4px 5px 0 rgba(23, 42, 69, 0.14),
      inset 0 0 30px rgba(164, 94, 56, 0.05);
    animation: grade-in 0.5s var(--ease-spring) both;
  }
  /* A stitched edge along the bottom, like a page torn from a notebook. */
  .grade-card::before {
    content: '';
    position: absolute;
    inset-inline: 1rem;
    bottom: 0.35rem;
    border-bottom: 2px dashed rgba(23, 42, 69, 0.14);
    pointer-events: none;
  }

  /* The score as an ink stamp: a double ring, slightly off the straight, pressed onto the page. */
  .grade-stamp {
    border: 2.5px solid currentColor;
    background: radial-gradient(circle at 40% 35%, rgba(255, 255, 255, 0.9), rgba(255, 253, 247, 0.4));
    box-shadow:
      inset 0 0 0 4px rgba(255, 253, 247, 0.7),
      inset 0 0 0 6px currentColor;
    animation: grade-stamp 0.55s cubic-bezier(0.34, 1.5, 0.64, 1) both;
  }
  .grade-stamp::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1px dashed currentColor;
    border-radius: 50%;
    opacity: 0.35;
  }
  .grade-number {
    font-family: 'DM Serif Display', serif;
  }

  .grade-card[data-verdict='high'] .grade-stamp {
    color: #34824d;
  }
  .grade-card[data-verdict='ok'] .grade-stamp {
    color: #c9862b;
  }
  .grade-card[data-verdict='low'] .grade-stamp {
    color: #c9604e;
  }

  .grade-card[data-verdict='high'] .grade-mark {
    color: #34824d;
  }
  .grade-card[data-verdict='ok'] .grade-mark {
    color: #c9862b;
  }
  .grade-card[data-verdict='low'] .grade-mark {
    color: #c9604e;
  }
  .grade-verdict {
    font-family: 'DM Sans', sans-serif;
  }

  /* Stats as small letterpress chips. */
  .grade-stat {
    border: 1.5px solid rgba(23, 42, 69, 0.28);
    border-radius: 6px 4px 6px 5px;
    background: rgba(255, 253, 247, 0.7);
    box-shadow: 0 1px 0 rgba(23, 42, 69, 0.1);
    color: #4c586b;
    font-family: 'DM Sans', sans-serif;
  }
  .grade-source {
    color: #a45e38;
    border-color: rgba(164, 94, 56, 0.35);
  }

  /* The model's remark as a pinned sticky note. */
  .grade-comment {
    border: 1.5px solid rgba(164, 94, 56, 0.35);
    border-radius: 3px 8px 4px 7px;
    background: linear-gradient(180deg, #fff7dd, #fbecc4);
    color: #243449;
    font-family: 'DM Sans', sans-serif;
  }
  .grade-comment::before {
    content: '';
    position: absolute;
    top: -0.35rem;
    left: 1rem;
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ff9d8a, #c0392b 60%, #7d231b);
    box-shadow: 0 2px 0 rgba(125, 35, 27, 0.3);
  }

  /* One letterpress slip per factor, settling in one after another. */
  .grade-factor {
    border: 1.5px solid rgba(23, 42, 69, 0.22);
    border-radius: 6px 4px 7px 5px;
    background: linear-gradient(180deg, #fffdf7, #f7f0e1);
    box-shadow: 0 2px 0 rgba(23, 42, 69, 0.1);
    color: #243449;
    font-family: 'DM Sans', sans-serif;
    animation: grade-slip 0.4s var(--ease-spring) both;
    animation-delay: calc(var(--i, 0) * 55ms + 120ms);
  }
  .grade-factor-dot {
    color: #fffdf7;
  }
  .grade-factor[data-tone='good'] {
    border-color: rgba(52, 130, 77, 0.35);
    background: linear-gradient(180deg, #f2faf4, #e9f3ec);
  }
  .grade-factor[data-tone='good'] .grade-factor-dot {
    background: #34824d;
  }
  .grade-factor[data-tone='fix'] .grade-factor-dot {
    background: #c9604e;
  }
  .grade-factor[data-tone='note'] .grade-factor-dot {
    background: #c9862b;
  }

  :global(html.dark) .grade-card {
    border-color: rgba(255, 253, 247, 0.32);
    background: linear-gradient(180deg, #213a5d, #1b3354);
    box-shadow:
      4px 5px 0 rgba(0, 0, 0, 0.3),
      inset 0 0 30px rgba(0, 0, 0, 0.16);
  }
  :global(html.dark) .grade-stamp {
    background: radial-gradient(circle at 40% 35%, rgba(255, 253, 247, 0.14), rgba(23, 42, 69, 0.2));
    box-shadow:
      inset 0 0 0 4px rgba(23, 42, 69, 0.4),
      inset 0 0 0 6px currentColor;
  }
  :global(html.dark) .grade-verdict {
    color: #fffdf7;
  }
  :global(html.dark) .grade-stat {
    border-color: rgba(255, 253, 247, 0.24);
    background: rgba(255, 253, 247, 0.06);
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .grade-source {
    color: #f0b877;
    border-color: rgba(240, 184, 119, 0.35);
  }
  :global(html.dark) .grade-comment {
    background: linear-gradient(180deg, #2b3d57, #25364e);
    color: rgba(255, 253, 247, 0.9);
    border-color: rgba(230, 165, 39, 0.4);
  }
  :global(html.dark) .grade-factor {
    border-color: rgba(255, 253, 247, 0.2);
    background: linear-gradient(180deg, #2b4a73, #213a5d);
    color: rgba(255, 253, 247, 0.9);
    box-shadow: 0 2px 0 rgba(0, 0, 0, 0.2);
  }
  :global(html.dark) .grade-factor[data-tone='good'] {
    border-color: rgba(127, 192, 143, 0.4);
    background: linear-gradient(180deg, rgba(52, 130, 77, 0.32), rgba(52, 130, 77, 0.18));
  }

  @keyframes grade-in {
    from {
      opacity: 0;
      translate: 0 0.8rem;
      scale: 0.97;
    }
  }
  @keyframes grade-stamp {
    0% {
      scale: 1.8;
      rotate: -20deg;
      opacity: 0;
    }
    70% {
      scale: 0.95;
      opacity: 1;
    }
    100% {
      scale: 1;
      rotate: -9deg;
    }
  }
  @keyframes grade-slip {
    from {
      opacity: 0;
      translate: 0 0.35rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .grade-card,
    .grade-stamp,
    .grade-factor {
      animation: none;
    }
  }
</style>
