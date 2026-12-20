<!--
  The placement test and checkpoints. Where the language has definitions (German) it asks real exam
  questions (assessment/examItems.ts): meanings, articles and grammar gaps, with "I don't know" and
  guessing-corrected scoring, adaptively from the learner's level. Other languages fall back to the
  yes/no format with invented words (assessment/placement.ts). The result can become their level.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onDestroy, onMount } from 'svelte';
  import { fly, scale } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { loadLevel, warmLanguage, wordMetadata, wordPools } from '#lib/data/vocabulary.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { playWordClip } from '#lib/audio/wordBank.svelte.js';
  import SpeakingBars from '#lib/audio/SpeakingBars.svelte';
  import { createSpeaking } from '#lib/audio/speaking.svelte.js';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { Level } from '#lib/domain/types.js';
  import type { Mood } from '#lib/story/stories.js';
  import ExamHall from './ExamHall.svelte';
  import { saveCheckpoint } from './checkpoints.js';
  import {
    examResult,
    examRound,
    nextExamLevel,
    scoreExamLevel,
    supportsExam,
    type ExamAnswer,
    type ExamEntry,
    type ExamItem,
  } from './examItems.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import {
    placementResult,
    placementRound,
    PLACEMENT_LEVELS,
    scoreLevel,
    seededRandom,
    testableLevels,
    type LevelScore,
    type PlacementAnswer,
    type PlacementItem,
  } from './placement.js';

  type Phase = 'loading' | 'intro' | 'test' | 'result' | 'unavailable';
  // 'exam': multiple-choice questions; 'recognition': the yes/no fallback for languages without definitions.
  let format = $state<'exam' | 'recognition'>('recognition');
  let examLevels = $state<Level[]>([]);
  let examEntries: Partial<Record<Level, Record<string, ExamEntry>>> = {};
  let examItems = $state<ExamItem[]>([]);
  let examAnswers = $state<ExamAnswer[]>([]);
  let examResults = new Map<Level, boolean>();
  let examLevel = $state<Level>('a1');
  // The answer just given, shown for a moment (right in green, a wrong pick in red) before moving on.
  let reveal = $state<{ chosen: string | null } | null>(null);
  // The reveal moves on by itself after a readable pause; an Enter that moves on first must cancel
  // it, or the old timer would skip the next question's reveal.
  let revealTimer: number | undefined;
  onDestroy(() => window.clearTimeout(revealTimer));
  let phase = $state<Phase>('loading');
  let testable = $state<Level[]>([]);
  let levelIndex = $state(0);
  let items = $state<PlacementItem[]>([]);
  let itemIndex = $state(0);
  let answers = $state<PlacementAnswer[]>([]);
  let scores = $state<Array<{ level: Level; score: LevelScore }>>([]);
  let result = $state<Level>('a1');
  let applied = $state(false);
  let mood = $state<Mood>('curious');
  // Drives the listen button's bars while the word audio plays.
  const wordSpeaking = createSpeaking();
  let corpus: string[] = [];
  let exclude = new Set<string>();
  let random = seededRandom(Date.now());

  const language = settings.lang;
  const locale = $derived({ locale: settings.interfaceLocale });
  const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration);
  const item = $derived(items[itemIndex]);
  const level = $derived(testable[levelIndex] ?? 'a1');
  // The header strip: one step per section (level), the current one filling as its questions go.
  const trackLevels = $derived(format === 'exam' ? examLevels : testable);
  const trackIndex = $derived(format === 'exam' ? Math.max(0, examLevels.indexOf(examLevel)) : levelIndex);
  const trackShare = $derived(
    format === 'exam'
      ? (itemIndex + (reveal ? 1 : 0)) / Math.max(1, examItems.length)
      : itemIndex / Math.max(1, items.length),
  );
  // The result's headline number: the average level score, floored at zero like the per-level bars.
  const averageScore = $derived(
    scores.length ? scores.reduce((sum, entry) => sum + Math.max(0, entry.score.score), 0) / scores.length : 0,
  );

  const spelling = (key: string) => wordMetadata[language]?.[key]?.spelling ?? key.toLocaleLowerCase();
  const wordsOf = (target: Level) => (wordPools[language]?.[target] ?? []).map(spelling);

  onMount(async () => {
    await warmLanguage(language);
    testable = testableLevels(
      Object.fromEntries(PLACEMENT_LEVELS.map((entry) => [entry, wordPools[language]?.[entry]?.length ?? 0])),
    );
    corpus = PLACEMENT_LEVELS.flatMap(wordsOf);
    exclude = new Set(corpus);
    // Exam questions for every level from A1 up that has enough definitions.
    const levels: Level[] = [];
    for (const entry of testable) {
      const entries = await loadLevel(language, entry);
      if (!supportsExam(entries)) break;
      examEntries[entry] = entries;
      levels.push(entry);
    }
    examLevels = levels;
    format = levels.length ? 'exam' : 'recognition';
    phase = testable.length ? 'intro' : 'unavailable';
  });

  function startLevel(index: number) {
    levelIndex = index;
    // German nouns are capitalised, so some invented words are too; otherwise the case gives them away.
    items = placementRound(wordsOf(testable[index]!), corpus, random, exclude).map((entry) =>
      entry.real || language !== 'de' || random() < 0.5
        ? entry
        : { ...entry, text: entry.text.charAt(0).toLocaleUpperCase('de') + entry.text.slice(1) },
    );
    itemIndex = 0;
    answers = [];
  }
  function startExamLevel(next: Level) {
    examLevel = next;
    examItems = examRound(language, next, examEntries[next] ?? {}, random);
    examAnswers = [];
    itemIndex = 0;
    reveal = null;
  }
  function start() {
    random = seededRandom(Date.now());
    scores = [];
    phase = 'test';
    if (format === 'exam') {
      examResults = new Map();
      startExamLevel(nextExamLevel(examLevels, examResults, settings.vocabularyLevel) ?? examLevels[0]!);
    } else startLevel(0);
  }
  const examItem = $derived(examItems[itemIndex]);
  // What the reveal shows: the chosen answer was right, skipped, or wrong.
  const revealTone = $derived(
    !reveal ? 'idle' : reveal.chosen === examItem?.correct ? 'right' : reveal.chosen === null ? 'skip' : 'wrong',
  );
  function choose(chosen: string | null) {
    if (!examItem || reveal) return;
    const correct = chosen === examItem.correct;
    examAnswers = [...examAnswers, { item: examItem, chosen }];
    // A listening question counts for the listening skill, the others for the placement (vocabulary).
    logAnswer(language, examItem.kind === 'listening' ? 'listen' : 'placement', `EXAM:${examItem.id}`, correct, {
      level: examLevel,
    });
    haptic(correct ? 'success' : 'tap');
    mood = correct ? 'happy' : chosen === null ? 'curious' : 'sad';
    reveal = { chosen };
    // Long enough to read the right answer, and the same with reduced motion: the shorter animation
    // is already handled by the CSS, so the reveal itself must not flash by. Enter still moves on.
    revealTimer = window.setTimeout(advance, 2500);
  }
  function advance() {
    window.clearTimeout(revealTimer);
    if (!reveal) return;
    reveal = null;
    if (itemIndex < examItems.length - 1) {
      itemIndex += 1;
      return;
    }
    const score = scoreExamLevel(examAnswers);
    scores = [
      ...scores,
      {
        level: examLevel,
        score: {
          hits: score.right,
          real: examAnswers.length,
          falseAlarms: score.wrong,
          fake: 0,
          score: score.score,
          passed: score.passed,
        },
      },
    ];
    examResults.set(examLevel, score.passed);
    const next = nextExamLevel(examLevels, examResults, settings.vocabularyLevel);
    if (next) return startExamLevel(next);
    finish(examResult(examLevels, examResults));
  }
  function finish(level: Level) {
    result = level;
    saveCheckpoint({
      at: Date.now(),
      lang: language,
      level,
      scores: Object.fromEntries(scores.map((entry) => [entry.level, Math.round(entry.score.score * 100) / 100])),
    });
    mood = 'happy';
    phase = 'result';
    haptic('win');
  }
  const examPrompt = $derived(
    !examItem
      ? ''
      : examItem.kind === 'meaning'
        ? m.placement_meaning({ word: examItem.word ?? '' }, locale)
        : examItem.kind === 'listening'
          ? m.placement_listening({}, locale)
          : examItem.kind === 'article'
            ? m.placement_article({}, locale)
            : m.placement_grammar({}, locale),
  );
  function optionState(option: string): 'idle' | 'right' | 'wrong' | 'dim' {
    if (!reveal || !examItem) return 'idle';
    if (option === examItem.correct) return 'right';
    if (option === reveal.chosen) return 'wrong';
    return 'dim';
  }
  function answer(known: boolean) {
    if (!item) return;
    const entry = { ...item, known };
    answers = [...answers, entry];
    logAnswer(language, 'placement', `PLACEMENT:${item.text}`, known === item.real, { level });
    haptic('tap');
    mood = known ? 'happy' : 'neutral';
    if (itemIndex < items.length - 1) {
      itemIndex += 1;
      return;
    }
    scores = [...scores, { level, score: scoreLevel(answers) }];
    const outcome = placementResult(scores, testable);
    if (outcome.done) finish(outcome.level);
    else startLevel(levelIndex + 1);
  }
  function apply() {
    settings.setVocabularyLevel(result);
    applied = true;
    haptic('success');
  }

  // Listening questions speak their word as they appear (and again on the button): the word bank's
  // clip when there is one, the browser's voice otherwise.
  async function speakExamWord(word: string) {
    if (!word) return;
    wordSpeaking.stop();
    // The word bank keys clips by the upper-case word, like the pools.
    const playback = settings.clipVoices
      ? await playWordClip(language, word.toLocaleUpperCase()).catch(() => null)
      : null;
    if (playback) {
      wordSpeaking.play(playback.done);
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = language;
    utterance.rate = 0.85;
    const ended = new Promise<void>((resolve) => {
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
    });
    wordSpeaking.play(ended);
    window.speechSynthesis.speak(utterance);
  }
  $effect(() => {
    if (examItem?.kind === 'listening' && examItem.word) void speakExamWord(examItem.word);
  });
</script>

<svelte:window
  onkeydown={(event) => {
    if (phase !== 'test' || event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    if (format === 'recognition') {
      if (event.key === 'ArrowRight') answer(true);
      else if (event.key === 'ArrowLeft') answer(false);
      return;
    }
    // The exam questions answer by number, like the other quizzes.
    if (!examItem) return;
    // Enter skips the pause after the answer.
    if (reveal) {
      if (event.key === 'Enter') {
        event.preventDefault();
        advance();
      }
      return;
    }
    const action = quizKeyAction(event.key, { choices: examItem.options.length, answer: null });
    if (action?.type !== 'choose') return;
    const option = examItem.options[action.index];
    if (option) {
      event.preventDefault();
      choose(option);
    }
  }}
/>

<section class="placement" dir={getTextDirection(settings.interfaceLocale)} lang={settings.interfaceLocale}>
  <div class="placement-scene" aria-hidden="true"><ExamHall tone="grammar" /></div>
  <div class="placement-inner">
    <header class="placement-head">
      <p class="placement-kicker">
        <span class="placement-kicker-star" aria-hidden="true">✦</span>{m.placement_title({}, locale)}
      </p>
      {#if phase === 'test' && trackLevels.length}
        <div
          class="placement-track"
          role="progressbar"
          aria-label={m.placement_title({}, locale)}
          aria-valuemin={0}
          aria-valuemax={trackLevels.length}
          aria-valuenow={trackIndex + 1}
        >
          {#each trackLevels as entry, index (entry)}
            {@const state = index < trackIndex ? 'done' : index === trackIndex ? 'current' : 'next'}
            <span class="placement-track-step {state}" aria-hidden="true">
              <i style={`--fill:${state === 'done' ? 1 : state === 'current' ? trackShare : 0}`}></i>
              <b>{entry.toUpperCase()}</b>
            </span>
          {/each}
        </div>
      {/if}
    </header>
    <span class="placement-lilith" aria-hidden="true"><StoryCharacter id="lilith" {mood} /></span>

    {#if phase === 'intro'}
      <div class="placement-panel placement-intro" in:fly={{ y: 16, duration: ms(320) }}>
        <span class="placement-intro-mark" aria-hidden="true">✦</span>
        <h1>{m.placement_heading({}, locale)}</h1>
        <p>{format === 'exam' ? m.placement_intro_exam({}, locale) : m.placement_intro({}, locale)}</p>
        <button type="button" class="btn-play btn-play-ink placement-cta" onclick={start}
          >{m.placement_start({}, locale)}</button
        >
      </div>
    {:else if phase === 'test' && format === 'exam' && examItem}
      <div class="placement-hud">
        <span class="placement-stamp">{examLevel.toUpperCase()}</span>
        <span class="placement-chip"
          >{m.placement_question({ current: num(itemIndex + 1), total: num(examItems.length) }, locale)}</span
        >
      </div>
      {#key examItem.id}
        <div
          class="exam-sheet"
          class:is-right={revealTone === 'right'}
          class:is-wrong={revealTone === 'wrong'}
          in:fly={{ x: 24, duration: ms(240) }}
        >
          <div class="exam-sheet-head" aria-hidden="true">
            <span class="exam-sheet-number">{num(itemIndex + 1)}</span>
            <span class="exam-sheet-dots">• • •</span>
            {#if reveal}<span class="exam-stamp exam-stamp-{revealTone}"
                >{revealTone === 'right' ? '✓' : revealTone === 'skip' ? '–' : '✗'}</span
              >{/if}
          </div>
          <div class="exam-sheet-body">
            <p class="exam-prompt">{examPrompt}</p>
            {#if examItem.kind === 'listening'}
              <button
                type="button"
                class="btn-play btn-play-ink btn-play-round exam-listen"
                onclick={() => speakExamWord(examItem!.word ?? '')}
                aria-label={m.dictionary_listen({}, locale)}
                >{#if wordSpeaking.playing}<SpeakingBars class="listen-bars" playing />{:else}<IconVolume
                    aria-hidden="true"
                  />{/if}</button
              >
              {#if reveal}<p class="exam-sentence" lang={language} dir={scriptDirection(language)}>
                  {examItem.word}
                </p>{/if}
            {:else if examItem.kind === 'article'}
              <p class="exam-sentence" lang={language} dir={scriptDirection(language)}>
                <span class="exam-gap">{reveal ? examItem.correct : '___'}</span>
                {examItem.word}
              </p>
            {:else if examItem.kind === 'grammar'}
              <p class="exam-sentence" lang={language} dir={scriptDirection(language)}>
                {examItem.before}<span class="exam-gap">{reveal ? examItem.correct : '___'}</span>{examItem.after
                  ? ` ${examItem.after}`.replace(/^ ([.,!?])/u, '$1')
                  : ''}
              </p>
            {/if}
            <div
              class="exam-options"
              class:long={examItem.kind === 'meaning' || examItem.kind === 'listening'}
              lang={language}
              dir={scriptDirection(language)}
            >
              {#each examItem.options as option, optionIndex (option)}
                {@const tone = optionState(option)}
                <button
                  type="button"
                  class="btn-play btn-play-choice exam-option {tone}"
                  onclick={() => choose(option)}
                  disabled={Boolean(reveal)}
                >
                  <span class="exam-option-key" aria-hidden="true">{optionIndex + 1}</span>
                  <span class="exam-option-text">{option}</span>
                  {#if tone === 'right'}<span class="exam-option-mark" aria-hidden="true">✓</span
                    >{:else if tone === 'wrong'}<span class="exam-option-mark" aria-hidden="true">✗</span>{/if}
                </button>
              {/each}
            </div>
            <p class="exam-keys" aria-hidden="true">{m.quiz_keys({ count: examItem.options.length }, locale)}</p>
            <button type="button" class="exam-skip" onclick={() => choose(null)} disabled={Boolean(reveal)}
              >{m.placement_skip({}, locale)}</button
            >
          </div>
        </div>
      {/key}
    {:else if phase === 'test' && item}
      <div class="placement-hud">
        <span class="placement-stamp">{level.toUpperCase()}</span>
        <span class="placement-chip"
          >{m.placement_question({ current: num(itemIndex + 1), total: num(items.length) }, locale)}</span
        >
      </div>
      {#key `${levelIndex}-${itemIndex}`}
        <div class="placement-word-card" in:scale={{ start: 0.8, duration: ms(260), easing: backOut }}>
          <span class="placement-word-number" aria-hidden="true">{num(itemIndex + 1)}</span>
          <p class="placement-word" lang={language} dir={scriptDirection(language)}>{item.text}</p>
          <span class="placement-word-rule" aria-hidden="true"></span>
        </div>
      {/key}
      <div class="placement-answers">
        <button type="button" class="btn-play btn-play-soft" onclick={() => answer(false)}
          ><span aria-hidden="true">✗</span>{m.placement_unknown({}, locale)}</button
        >
        <button type="button" class="btn-play btn-play-ink" onclick={() => answer(true)}
          ><span aria-hidden="true">✓</span>{m.placement_known({}, locale)}</button
        >
      </div>
      <p class="placement-note">{m.placement_note({}, locale)}</p>
    {:else if phase === 'result'}
      <div class="placement-panel placement-certificate" in:scale={{ start: 0.85, duration: ms(380), easing: backOut }}>
        <span class="placement-seal" aria-hidden="true"><b>{result.toUpperCase()}</b></span>
        <h1>{m.placement_result_title({ level: result.toUpperCase() }, locale)}</h1>
        <p>{m.placement_result_body({}, locale)}</p>
        {#if scores.length}
          <div class="placement-summary">
            <span
              class="placement-ring"
              style={`--value:${averageScore}`}
              role="img"
              aria-label={`${Math.round(averageScore * 100)} %`}
            >
              <b aria-hidden="true">{Math.round(averageScore * 100)}%</b>
            </span>
            <ol class="placement-scores">
              {#each [...scores].sort((a, b) => PLACEMENT_LEVELS.indexOf(a.level) - PLACEMENT_LEVELS.indexOf(b.level)) as entry (entry.level)}
                <li class:passed={entry.score.passed}>
                  <span>{entry.level.toUpperCase()}</span><span class="placement-score-bar"
                    ><i style={`width:${Math.max(0, entry.score.score) * 100}%`}></i></span
                  ><b>{Math.round(Math.max(0, entry.score.score) * 100)} %</b>
                </li>
              {/each}
            </ol>
          </div>
        {/if}
        {#if result === settings.vocabularyLevel || applied}
          <p class="placement-applied">{m.placement_applied({}, locale)}</p>
          <a class="btn-play btn-play-ink placement-cta" href="/">{m.placement_done({}, locale)}</a>
        {:else}
          <button type="button" class="btn-play btn-play-ink placement-cta" onclick={apply}
            >{m.placement_apply({ level: result.toUpperCase() }, locale)}</button
          >
        {/if}
        <button type="button" class="btn-play btn-play-soft placement-cta" onclick={start}
          >{m.placement_again({}, locale)}</button
        >
      </div>
    {:else if phase === 'unavailable'}
      <div class="placement-panel"><p>{m.placement_unavailable({}, locale)}</p></div>
    {/if}
  </div>
</section>

<style>
  .exam-listen {
    justify-self: center;
    width: 3.4rem;
    height: 3.4rem;
  }
  .exam-listen :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }
  .exam-listen :global(.listen-bars) {
    font-size: 1.5rem;
  }

  /* The page keeps the scrolling, the inner column holds the test and the hall sits behind it. */
  .placement {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .placement-scene {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .placement-inner {
    position: relative;
    z-index: 1;
    display: grid;
    align-content: start;
    justify-items: center;
    gap: 0.9rem;
    width: min(100%, 28rem);
    margin-inline: auto;
    padding: clamp(2.9rem, 10vw, 3.6rem) clamp(1rem, 5vw, 2rem) 1.5rem;
    text-align: center;
  }
  .placement-head {
    display: grid;
    gap: 0.45rem;
    width: 100%;
  }
  .placement-kicker {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    margin: 0;
    color: #a45e38;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .placement-kicker-star {
    color: var(--sun, #e6a527);
    font-size: 1rem;
  }

  /* Section strip: one step per level, filled as far as that level has been answered. */
  .placement-track {
    display: flex;
    gap: 0.3rem;
    width: 100%;
    padding: 0.1rem 0.1rem 0.25rem;
  }
  .placement-track-step {
    display: grid;
    flex: 1;
    gap: 0.22rem;
    justify-items: center;
    min-width: 0;
    color: rgba(23, 42, 69, 0.4);
    font-size: 0.58rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    transition: color 0.25s ease;
  }
  .placement-track-step i {
    display: block;
    width: 100%;
    height: 0.32rem;
    border: 1px solid rgba(23, 42, 69, 0.18);
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.08);
    overflow: hidden;
  }
  .placement-track-step i::after {
    content: '';
    display: block;
    height: 100%;
    width: calc(var(--fill, 0) * 100%);
    border-radius: inherit;
    background: linear-gradient(90deg, #e6a527, var(--skill-grammar, #34824d));
    transition: width 0.35s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .placement-track-step.done {
    color: #34824d;
  }
  .placement-track-step.current {
    color: #a45e38;
  }
  .placement-track-step.current b {
    animation: placement-tick 0.5s ease;
  }
  @keyframes placement-tick {
    50% {
      scale: 1.16;
    }
  }

  .placement-lilith {
    display: block;
    width: 5rem;
    height: 6rem;
  }
  .placement-panel {
    display: grid;
    gap: 0.75rem;
    width: 100%;
  }
  .placement h1 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.7rem, 8vw, 2.3rem);
    font-weight: 400;
    line-height: 1;
  }
  .placement-panel p {
    margin: 0;
    color: #596477;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .placement-cta {
    width: 100%;
    min-height: 2.8rem;
    justify-content: center;
  }

  /* The intro is the first page of the exam booklet. */
  .placement-intro {
    position: relative;
    padding: 1.1rem 1rem 1rem;
    border: 2px solid rgba(23, 42, 69, 0.28);
    border-radius: 16px 11px 15px 12px/12px 15px 11px 16px;
    background: linear-gradient(180deg, rgba(255, 253, 247, 0.94), rgba(255, 247, 221, 0.92));
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.14);
  }
  .placement-intro::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed rgba(23, 42, 69, 0.16);
    border-radius: 12px 8px 11px 9px;
    pointer-events: none;
  }
  .placement-intro-mark {
    justify-self: center;
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    border: 2px solid #a45e38;
    border-radius: 50%;
    color: #a45e38;
    font-size: 1.1rem;
    rotate: -6deg;
  }

  /* HUD: a stamped level tag and a paper chip for the question count. */
  .placement-hud {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
  }
  .placement-stamp {
    display: inline-grid;
    place-items: center;
    min-width: 2.5rem;
    padding: 0.16rem 0.55rem;
    border: 2px dashed color-mix(in oklch, var(--skill-grammar, #34824d) 60%, #172a45);
    border-radius: 0.4rem;
    background: color-mix(in oklch, var(--skill-grammar, #34824d) 12%, transparent);
    color: color-mix(in oklch, var(--skill-grammar, #34824d) 75%, #172a45);
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    rotate: -3deg;
  }
  .placement-chip {
    padding: 0.18rem 0.6rem;
    border-radius: 999px;
    background: rgba(230, 165, 39, 0.18);
    color: #a45e38;
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.04em;
  }

  /* The yes/no word sits on its own ruled answer line. */
  .placement-word-card {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.45rem;
    width: 100%;
    padding: 1.2rem 1rem 1rem;
    border: 2px solid rgba(23, 42, 69, 0.3);
    border-radius: 16px 11px 15px 12px/12px 15px 11px 16px;
    background:
      repeating-linear-gradient(0deg, transparent 0 1.65rem, rgba(23, 42, 69, 0.05) 1.65rem calc(1.65rem + 1px)),
      linear-gradient(180deg, #fffdf7, rgba(245, 240, 230, 0.9));
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.14);
  }
  .placement-word-card::before {
    content: '';
    position: absolute;
    inset-inline-start: 1.7rem;
    inset-block: 0;
    width: 1px;
    background: rgba(164, 94, 56, 0.22);
  }
  .placement-word-number {
    position: absolute;
    top: 0.55rem;
    inset-inline-start: 0.5rem;
    display: grid;
    place-items: center;
    width: 1.3rem;
    height: 1.3rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 50%;
    color: #596477;
    font-size: 0.68rem;
    font-weight: 900;
  }
  .placement-word {
    position: relative;
    margin: 0.4rem 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(2.2rem, 11vw, 3.2rem);
    line-height: 1.05;
    word-break: break-word;
  }
  .placement-word-rule {
    width: 64%;
    height: 2px;
    background: linear-gradient(90deg, transparent, rgba(23, 42, 69, 0.3), transparent);
  }

  .placement-answers {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
    width: 100%;
  }
  .placement-answers button {
    min-height: 3rem;
    justify-content: center;
  }
  .placement-answers button span {
    font-size: 1rem;
    line-height: 1;
  }
  .placement-note {
    margin: 0;
    color: #596477;
    font-size: 0.84rem;
    font-weight: 700;
    opacity: 0.8;
  }

  /* The question as a numbered exam sheet. */
  .exam-sheet {
    position: relative;
    display: grid;
    gap: 0.2rem;
    width: 100%;
    padding: 0.75rem 0.85rem 0.85rem;
    border: 2px solid rgba(23, 42, 69, 0.32);
    border-radius: 15px 10px 14px 11px/11px 14px 10px 15px;
    background:
      repeating-linear-gradient(0deg, transparent 0 2.1rem, rgba(23, 42, 69, 0.045) 2.1rem calc(2.1rem + 1px)),
      linear-gradient(180deg, #fffdf7, rgba(255, 250, 238, 0.96));
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.14);
    text-align: start;
    transition:
      border-color 0.25s ease,
      box-shadow 0.25s ease;
  }
  .exam-sheet.is-right {
    border-color: color-mix(in oklch, var(--go, #34824d) 70%, #172a45);
    box-shadow: 3px 3px 0 color-mix(in oklch, var(--go, #34824d) 25%, transparent);
  }
  .exam-sheet.is-wrong {
    border-color: color-mix(in oklch, var(--no, #c0392b) 55%, #172a45);
    animation: exam-nudge 0.38s ease;
  }
  @keyframes exam-nudge {
    20% {
      translate: -4px 0;
    }
    45% {
      translate: 3px 0;
    }
    70% {
      translate: -2px 0;
    }
  }
  .exam-sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    min-height: 1.7rem;
  }
  .exam-sheet-number {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 50%;
    color: #596477;
    font-size: 0.72rem;
    font-weight: 900;
  }
  .exam-sheet-dots {
    margin-inline-start: auto;
    color: rgba(23, 42, 69, 0.25);
    font-size: 0.8rem;
    letter-spacing: 0.2em;
  }
  .exam-stamp {
    display: grid;
    place-items: center;
    width: 1.9rem;
    height: 1.9rem;
    border: 2.5px solid currentColor;
    border-radius: 50%;
    font-size: 1rem;
    font-weight: 900;
    line-height: 1;
    rotate: -12deg;
    animation: exam-stamp-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .exam-stamp-right {
    color: #34824d;
  }
  .exam-stamp-wrong {
    color: #c0392b;
  }
  .exam-stamp-skip {
    color: #a45e38;
  }
  @keyframes exam-stamp-in {
    from {
      scale: 1.8;
      opacity: 0;
      rotate: 8deg;
    }
  }
  .exam-sheet-body {
    display: grid;
    gap: 0.65rem;
  }

  .exam-prompt {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.25rem, 6vw, 1.6rem);
    line-height: 1.15;
  }
  .exam-sentence {
    margin: 0;
    padding: 0.7rem 0.8rem;
    border: 1px dashed rgba(164, 94, 56, 0.35);
    border-radius: 0.6rem;
    background: rgba(230, 165, 39, 0.1);
    color: #172a45;
    font-size: 1rem;
    font-weight: 800;
    line-height: 1.5;
  }
  .exam-gap {
    display: inline-block;
    min-width: 2.6rem;
    padding: 0 0.3rem;
    border-bottom: 2px solid #a45e38;
    color: #a45e38;
  }
  .exam-options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .exam-keys {
    margin: 0;
    text-align: center;
    color: #5d6878;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .exam-keys {
      display: none;
    }
  }
  .exam-options.long {
    grid-template-columns: 1fr;
  }
  .exam-options button {
    min-height: 2.9rem;
    justify-content: flex-start;
    text-align: start;
    text-transform: none;
    font-size: 0.95rem;
    line-height: 1.35;
    white-space: normal;
  }
  .exam-options.long button {
    padding-block: 0.55rem;
  }
  .exam-option {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.5rem;
  }
  .exam-option-key {
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    border: 1.5px solid currentColor;
    border-radius: 0.35rem;
    font-size: 0.68rem;
    font-weight: 900;
    opacity: 0.55;
  }
  .exam-option-text {
    min-width: 0;
  }
  .exam-option-mark {
    font-size: 1rem;
    font-weight: 900;
    line-height: 1;
    animation: exam-mark-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both 0.08s;
  }
  @keyframes exam-mark-in {
    from {
      scale: 0.3;
      opacity: 0;
    }
  }
  .exam-options button:disabled {
    opacity: 1;
  }
  .exam-options button.right {
    border-color: #34824d;
    background: #34824d;
    color: #fffdf7;
    animation: exam-right 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .exam-options button.right .exam-option-key {
    opacity: 1;
    border-color: rgba(255, 253, 247, 0.7);
  }
  .exam-options button.wrong {
    border-color: #c0392b;
    background: #fdecea;
    color: #b03224;
    box-shadow: none;
    animation: exam-shake 0.42s ease both;
  }
  .exam-options button.wrong .exam-option-key {
    opacity: 1;
  }
  .exam-options button.dim {
    opacity: 0.5;
  }
  @keyframes exam-right {
    35% {
      scale: 1.02;
    }
  }
  @keyframes exam-shake {
    20% {
      translate: -4px 0;
    }
    45% {
      translate: 4px 0;
    }
    70% {
      translate: -2px 0;
    }
  }
  .exam-skip {
    justify-self: center;
    padding: 0.3rem 0.5rem;
    border: 0;
    background: none;
    color: #596477;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .exam-skip:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 3px;
    border-radius: 0.4rem;
  }

  /* The result is a stamped certificate: a wax seal, the reached level and the level bars. */
  .placement-certificate {
    position: relative;
    gap: 0.7rem;
    padding: 1.15rem 1rem 1rem;
    border: 2px solid rgba(23, 42, 69, 0.32);
    border-radius: 18px 12px 17px 13px/13px 17px 12px 18px;
    background: linear-gradient(180deg, #fffdf7, rgba(255, 247, 221, 0.92));
    box-shadow: 4px 4px 0 rgba(23, 42, 69, 0.14);
  }
  .placement-certificate::before {
    content: '';
    position: absolute;
    inset: 7px;
    border: 1.5px dashed rgba(164, 94, 56, 0.3);
    border-radius: 14px 9px 13px 10px;
    pointer-events: none;
  }
  .placement-seal {
    justify-self: center;
    display: grid;
    place-items: center;
    width: 4.1rem;
    height: 4.1rem;
    border: 2px solid color-mix(in oklch, #a45e38 70%, #172a45);
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #f3d9a8, #d9a24a 60%, #a4752b);
    color: #4b2e13;
    box-shadow:
      0 0 0 4px rgba(164, 94, 56, 0.18),
      inset 0 0 0 3px rgba(255, 253, 247, 0.45);
    rotate: -7deg;
    animation: placement-seal-in 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .placement-seal b {
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    font-weight: 400;
    letter-spacing: 0.02em;
  }
  @keyframes placement-seal-in {
    from {
      scale: 0.3;
      opacity: 0;
      rotate: -30deg;
    }
  }
  .placement-summary {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 0.8rem;
    text-align: start;
  }
  .placement-ring {
    --value: 0;
    position: relative;
    display: grid;
    place-items: center;
    width: 4.6rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: conic-gradient(#34824d calc(var(--value) * 360deg), rgba(23, 42, 69, 0.12) 0);
    animation: placement-ring-in 0.7s cubic-bezier(0.34, 1.4, 0.64, 1) both 0.15s;
  }
  .placement-ring::before {
    content: '';
    position: absolute;
    inset: 6px;
    border-radius: 50%;
    background: #fffdf7;
    box-shadow: inset 0 0 0 1px rgba(23, 42, 69, 0.08);
  }
  .placement-ring b {
    position: relative;
    font-size: 0.9rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  @keyframes placement-ring-in {
    from {
      scale: 0.7;
      opacity: 0;
    }
  }
  .placement-scores {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .placement-scores li {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) 3rem;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .placement-scores li > span:first-child {
    justify-self: start;
    padding: 0.02rem 0.35rem;
    border-radius: 0.3rem;
    background: rgba(23, 42, 69, 0.08);
    font-size: 0.72rem;
  }
  .placement-scores li.passed > span:first-child {
    background: rgba(52, 130, 77, 0.16);
    color: #2f7a4b;
  }
  .placement-score-bar {
    height: 0.45rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.12);
    overflow: hidden;
  }
  .placement-score-bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #c0392b;
    transform-origin: left center;
    animation: placement-bar-grow 0.6s cubic-bezier(0.34, 1.4, 0.64, 1) both;
  }
  :global([dir='rtl']) .placement-score-bar i {
    transform-origin: right center;
  }
  @keyframes placement-bar-grow {
    from {
      scale: 0 1;
    }
  }
  .placement-scores li.passed .placement-score-bar i {
    background: #34824d;
  }
  .placement-applied {
    color: #34824d !important;
    font-weight: 900 !important;
  }

  /* On a desktop the booklet gets a wider page instead of staying a phone column. */
  @media (min-width: 1024px) {
    .placement-inner {
      width: min(100%, 40rem);
    }
    .exam-options button {
      min-height: 3.1rem;
    }
  }

  @media (max-width: 420px) {
    .placement-inner {
      padding-inline: 0.8rem;
    }
    .placement-word-card {
      padding-inline: 0.8rem;
    }
    .exam-sheet {
      padding-inline: 0.65rem;
    }
    .exam-options {
      gap: 0.4rem;
    }
    .placement-track-step {
      font-size: 0.52rem;
    }
  }

  :global(html.dark) .placement-kicker {
    color: #e6a527;
  }
  :global(html.dark) .placement-stamp {
    border-color: color-mix(in oklch, var(--skill-grammar, #7ed9a3) 60%, #fffdf7);
    background: rgba(126, 217, 163, 0.1);
    color: var(--skill-grammar, #7ed9a3);
  }
  :global(html.dark) .placement-chip {
    background: rgba(230, 165, 39, 0.2);
    color: #f0c06a;
  }
  :global(html.dark) .placement-track-step {
    color: rgba(255, 253, 247, 0.45);
  }
  :global(html.dark) .placement-track-step i {
    border-color: rgba(255, 253, 247, 0.2);
    background: rgba(255, 253, 247, 0.1);
  }
  :global(html.dark) .placement-track-step.done {
    color: #9edbb6;
  }
  :global(html.dark) .placement-track-step.current {
    color: #f0c06a;
  }
  :global(html.dark) .placement h1,
  :global(html.dark) .placement-word {
    color: #fffdf7;
  }
  :global(html.dark) .placement-panel p,
  :global(html.dark) .placement-note {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .placement-intro {
    border-color: rgba(255, 253, 247, 0.32);
    background: linear-gradient(180deg, rgba(33, 58, 93, 0.96), rgba(23, 42, 69, 0.94));
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .placement-intro::before {
    border-color: rgba(255, 253, 247, 0.16);
  }
  :global(html.dark) .placement-intro-mark {
    border-color: #f0b877;
    color: #f0b877;
  }
  :global(html.dark) .placement-word-card {
    border-color: rgba(255, 253, 247, 0.32);
    background:
      repeating-linear-gradient(0deg, transparent 0 1.65rem, rgba(255, 253, 247, 0.04) 1.65rem calc(1.65rem + 1px)),
      linear-gradient(180deg, #213a5d, #172a45);
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .placement-word-card::before {
    background: rgba(240, 184, 119, 0.25);
  }
  :global(html.dark) .placement-word-number {
    border-color: rgba(255, 253, 247, 0.35);
    color: rgba(255, 253, 247, 0.6);
  }
  :global(html.dark) .exam-sheet {
    border-color: rgba(255, 253, 247, 0.35);
    background:
      repeating-linear-gradient(0deg, transparent 0 2.1rem, rgba(255, 253, 247, 0.035) 2.1rem calc(2.1rem + 1px)),
      linear-gradient(180deg, #213a5d, #172a45);
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .exam-sheet-number {
    border-color: rgba(255, 253, 247, 0.35);
    color: rgba(255, 253, 247, 0.6);
  }
  :global(html.dark) .exam-sheet-dots {
    color: rgba(255, 253, 247, 0.25);
  }
  :global(html.dark) .exam-prompt,
  :global(html.dark) .exam-sentence {
    color: #fffdf7;
  }
  :global(html.dark) .exam-options button.wrong {
    border-color: #f08a7e;
    background: rgba(192, 57, 43, 0.22);
    color: #ffc2b8;
  }
  :global(html.dark) .exam-skip {
    color: rgba(255, 253, 247, 0.7);
  }
  :global(html.dark) .exam-keys {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .placement-certificate {
    border-color: rgba(255, 253, 247, 0.32);
    background: linear-gradient(180deg, #213a5d, #172a45);
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .placement-certificate::before {
    border-color: rgba(240, 184, 119, 0.25);
  }
  :global(html.dark) .placement-ring::before {
    background: #213a5d;
  }
  :global(html.dark) .placement-scores li > span:first-child {
    background: rgba(255, 253, 247, 0.1);
  }
  :global(html.dark) .placement-scores li.passed > span:first-child {
    background: rgba(126, 217, 163, 0.18);
    color: #9edbb6;
  }

  @media (prefers-reduced-motion: reduce) {
    .exam-sheet,
    .exam-options button,
    .exam-stamp,
    .exam-option-mark,
    .placement-seal,
    .placement-ring,
    .placement-score-bar i,
    .placement-track-step i::after,
    .placement-track-step.current b {
      animation: none;
      transition: none;
    }
  }
</style>
