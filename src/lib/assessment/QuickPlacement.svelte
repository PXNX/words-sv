<!--
  The onboarding placement: nine quick yes/no words across A1–B1, about a minute long. It reuses the
  full test's scoring rules but keeps the learner inside the welcome flow; the chosen level is
  applied when they continue, and the full /placement test stays available for a deeper check.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { fade, fly } from 'svelte/transition';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import {
    playableLanguages,
    vocabularyLevels,
    warmLanguage,
    wordPools,
    type Language,
    type VocabularyLevel,
  } from '#lib/data/vocabulary.js';
  import { seededRandom } from './placement.js';
  import { quickPlacementItems, quickPlacementResult, type QuickPlacementItem } from './quickPlacement.js';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';

  let {
    language,
    ondone,
    onskip,
  }: {
    language: Language;
    ondone: (level: VocabularyLevel) => void;
    onskip: () => void;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const languageLabel = $derived(playableLanguages.find((entry) => entry.code === language)?.label ?? language);
  let items = $state<QuickPlacementItem[]>([]);
  let index = $state(0);
  let answers = $state<Array<QuickPlacementItem & { known: boolean }>>([]);
  let level = $state<VocabularyLevel | null>(null);
  let ready = $state(false);

  const item = $derived(items[index] ?? null);

  onMount(() => {
    let alive = true;
    void warmLanguage(language).then(() => {
      if (!alive) return;
      const corpus = vocabularyLevels.flatMap((level) => wordPools[language][level]);
      items = quickPlacementItems(wordPools[language], corpus, seededRandom(Date.now()), new Set(corpus));
      ready = true;
    });
    return () => {
      alive = false;
    };
  });

  function answer(known: boolean) {
    if (!item) return;
    haptic('tap');
    playSoundEffect(settings.sound, 'pop');
    answers = [...answers, { ...item, known }];
    const next = index + 1;
    if (next < items.length) {
      index = next;
      return;
    }
    level = quickPlacementResult(answers);
    haptic('win');
    playSoundEffect(settings.sound, 'purr');
  }

  function finish() {
    if (level) settings.setVocabularyLevel(level);
    ondone(level ?? settings.vocabularyLevel);
  }
</script>

<div class="quick-placement">
  <span class="welcome-solo" aria-hidden="true">✦</span>
  <p class="welcome-kicker">{m.quick_level_kicker({}, locale)}</p>
  <h1 class="text-balance wrap-anywhere outline-hidden">{m.quick_level_title({}, locale)}</h1>
  {#if !ready}
    <span class="welcome-body">{languageLabel} …</span>
  {:else if level}
    <div class="quick-result" in:fade>
      <span class="quick-result-seal" aria-hidden="true"><b>{level.toUpperCase()}</b></span>
      <span class="welcome-body">{m.quick_level_result({ level: level.toUpperCase() }, locale)}</span>
      <button type="button" class="btn-play btn-play-ink welcome-cta" onclick={finish}
        >{m.quick_level_go({}, locale)}</button
      >
    </div>
  {:else if item}
    <span class="welcome-body">{m.quick_level_hint({}, locale)}</span>
    <span class="quick-progress" aria-label={m.quick_level_progress({ done: index, total: items.length }, locale)}>
      {#each items as entry, position (position)}<i
          class:done={position < index}
          class:current={position === index}
          class:start={position > 0 && entry.level !== items[position - 1]?.level}
        ></i>{/each}
    </span>
    {#key index}
      <div class="quick-sheet" in:fly={{ y: 12, duration: 220 }}>
        <span class="quick-sheet-number" aria-hidden="true">{index + 1}</span>
        <strong class="quick-word">{item.text}</strong>
        <span class="quick-sheet-rule" aria-hidden="true"></span>
      </div>
    {/key}
    <div class="quick-actions">
      <button type="button" class="btn-play btn-play-soft" onclick={() => answer(false)}
        ><span aria-hidden="true">✗</span>{m.quick_level_unknown({}, locale)}</button
      >
      <button type="button" class="btn-play btn-play-ink" onclick={() => answer(true)}
        ><span aria-hidden="true">✓</span>{m.quick_level_known({}, locale)}</button
      >
    </div>
    <button type="button" class="quick-skip" onclick={onskip}>{m.quick_level_skip({}, locale)}</button>
  {/if}
</div>

<style>
  .quick-placement {
    display: grid;
    justify-items: center;
    gap: 0.8rem;
    min-width: 0;
    width: 100%;
  }
  .quick-placement h1 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.8rem, 8vw, 2.5rem);
    font-weight: 400;
    letter-spacing: -0.04em;
    line-height: 1;
  }
  .quick-placement :global(.welcome-body) {
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .quick-placement :global(.welcome-kicker) {
    margin: 0;
    color: var(--clay-text);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .welcome-solo {
    color: #e6a527;
    font-size: 2.4rem;
    line-height: 1;
  }
  .quick-progress {
    display: flex;
    align-items: center;
    gap: 0.28rem;
    padding: 0.25rem 0.45rem;
    border: 1.5px dashed rgba(23, 42, 69, 0.25);
    border-radius: 999px;
    background: rgba(255, 253, 247, 0.6);
  }
  .quick-progress i {
    width: 0.5rem;
    height: 0.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.3);
    border-radius: 50%;
    background: transparent;
    transition:
      background 0.25s ease,
      scale 0.25s ease;
  }
  .quick-progress i.start {
    margin-inline-start: 0.25rem;
  }
  .quick-progress i.done {
    background: #34824d;
    border-color: #34824d;
  }
  .quick-progress i.current {
    background: #e6a527;
    border-color: #a45e38;
    scale: 1.35;
    box-shadow: 0 0 0 3px rgba(230, 165, 39, 0.2);
    animation: quick-blink 1.6s ease-in-out infinite;
  }
  @keyframes quick-blink {
    50% {
      box-shadow: 0 0 0 5px rgba(230, 165, 39, 0.12);
    }
  }
  .quick-sheet {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.4rem;
    width: 100%;
    padding: 1rem 0.9rem 0.9rem;
    border: 2px solid rgba(23, 42, 69, 0.3);
    border-radius: 14px 9px 13px 10px/10px 13px 9px 14px;
    background:
      repeating-linear-gradient(0deg, transparent 0 1.55rem, rgba(23, 42, 69, 0.05) 1.55rem calc(1.55rem + 1px)),
      linear-gradient(180deg, #fffdf7, rgba(255, 247, 221, 0.85));
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.13);
  }
  .quick-sheet-number {
    position: absolute;
    top: 0.45rem;
    inset-inline-start: 0.55rem;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 50%;
    color: #596477;
    font-size: 0.66rem;
    font-weight: 900;
  }
  .quick-sheet-rule {
    width: 56%;
    height: 2px;
    background: linear-gradient(90deg, transparent, rgba(23, 42, 69, 0.28), transparent);
  }
  .quick-word {
    position: relative;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(2rem, 10vw, 2.8rem);
    font-weight: 400;
    line-height: 1.05;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .quick-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    width: 100%;
  }
  .quick-actions .btn-play {
    justify-content: center;
    min-height: 2.9rem;
  }
  .quick-skip {
    padding: 0.2rem;
    border: 0;
    background: none;
    color: #596477;
    font: inherit;
    font-size: 0.84rem;
    font-weight: 800;
    text-decoration: underline;
    cursor: pointer;
  }
  .quick-result {
    display: grid;
    justify-items: center;
    gap: 0.6rem;
    width: 100%;
  }
  .quick-result-seal {
    display: grid;
    place-items: center;
    width: 4rem;
    height: 4rem;
    border: 2px solid color-mix(in oklch, #34824d 70%, #172a45);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #cfe9d4, #7fc08f 60%, #34824d);
    color: #173a24;
    box-shadow:
      0 0 0 4px rgba(52, 130, 77, 0.16),
      inset 0 0 0 3px rgba(255, 253, 247, 0.45);
    rotate: -6deg;
    animation: quick-seal-in 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .quick-result-seal b {
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    font-weight: 400;
  }
  @keyframes quick-seal-in {
    from {
      scale: 0.3;
      opacity: 0;
      rotate: -30deg;
    }
  }
  .quick-actions .btn-play span {
    font-size: 1rem;
    line-height: 1;
  }
  :global(html.dark) .quick-placement h1,
  :global(html.dark) .quick-word {
    color: #fffdf7;
  }
  :global(html.dark) .quick-placement :global(.welcome-body),
  :global(html.dark) .quick-skip {
    color: #d6dfeb;
  }
  :global(html.dark) .quick-sheet {
    border-color: rgba(255, 253, 247, 0.32);
    background:
      repeating-linear-gradient(0deg, transparent 0 1.55rem, rgba(255, 253, 247, 0.04) 1.55rem calc(1.55rem + 1px)),
      linear-gradient(180deg, #213a5d, #172a45);
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .quick-sheet-number {
    border-color: rgba(255, 253, 247, 0.35);
    color: rgba(255, 253, 247, 0.6);
  }
  :global(html.dark) .quick-progress {
    border-color: rgba(255, 253, 247, 0.22);
    background: rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .quick-progress i {
    border-color: rgba(255, 253, 247, 0.3);
  }
  @media (prefers-reduced-motion: reduce) {
    .quick-word,
    .quick-progress i {
      transition: none;
    }
    .quick-progress i.current,
    .quick-result-seal {
      animation: none;
    }
  }
</style>
