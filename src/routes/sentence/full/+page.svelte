<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { isSubmitKey } from '#lib/learn/keyboard.js';
  import type { GradeResult } from '#lib/sentence/grading.js';
  import { fullPromptForToday } from '#lib/sentence/prompt.js';
  import { grader, runGrade } from '#lib/sentence/graderClient.svelte.js';
  import GraderGate from '#lib/sentence/GraderGate.svelte';
  import GradeResultCard from '#lib/sentence/GradeResultCard.svelte';
  import RubricCard from '#lib/sentence/RubricCard.svelte';
  import { scoreRubric, type RubricScore } from '#lib/sentence/levelRubric.js';
  import WritingDesk from '#lib/sentence/WritingDesk.svelte';
  import WritingHud from '#lib/sentence/WritingHud.svelte';
  import WritingPrompt from '#lib/sentence/WritingPrompt.svelte';
  import ManuscriptField from '#lib/sentence/ManuscriptField.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';
  import IconLightbulb from '~icons/material-symbols/lightbulb-rounded';
  import IconRestart from '~icons/material-symbols/restart-alt-rounded';

  const labels = $derived({
    title: m.mode_full_text({}, { locale: settings.interfaceLocale }),
    intro: m.home_full_text({}, { locale: settings.interfaceLocale }),
    placeholder: m.full_text_placeholder({}, { locale: settings.interfaceLocale }),
    submit: m.sentence_submit({}, { locale: settings.interfaceLocale }),
    reset: m.sentence_reset({}, { locale: settings.interfaceLocale }),
    showHint: m.full_text_hint_button({}, { locale: settings.interfaceLocale }),
    hideHint: m.full_text_hint_hide({}, { locale: settings.interfaceLocale }),
    reference: m.full_text_reference({}, { locale: settings.interfaceLocale }),
    target: (target: number) => m.sentence_target({ target: String(target) }, { locale: settings.interfaceLocale }),
    words: (count: number) => m.sentence_words({ count: num(count) }, { locale: settings.interfaceLocale }),
    paragraphs: (count: number) => m.full_text_paragraphs({ count: num(count) }, { locale: settings.interfaceLocale }),
    aiSubmitting: m.grade_ai_submitting({}, { locale: settings.interfaceLocale }),
  });

  const prompt = fullPromptForToday();
  const DRAFT_KEY = `wordcircle-fulltext-draft-v1:${prompt.id}`;

  let answer = $state('');
  let result = $state<GradeResult | null>(null);
  let rubric = $state<RubricScore | null>(null);
  let showReference = $state(false);

  const wordCount = $derived(answer.trim() ? answer.trim().split(/\s+/u).length : 0);
  const paragraphCount = $derived(
    answer.trim()
      ? answer
          .trim()
          .split(/\n\s*\n/u)
          .filter(Boolean).length
      : 0,
  );
  const progress = $derived(Math.min(1, wordCount / prompt.targetWords));
  const canSubmit = $derived(wordCount >= 10);

  // The sheet's look follows the round: dry, inked, being graded, or stamped with a verdict.
  const fieldState = $derived(
    grader.busy
      ? 'grading'
      : result
        ? result.verdict === 'high'
          ? 'graded-high'
          : result.verdict === 'ok'
            ? 'graded-ok'
            : 'graded-low'
        : answer.trim()
          ? 'typing'
          : 'empty',
  );

  async function submit() {
    if (!canSubmit || grader.busy) return;
    saveDraft();
    result = await runGrade(answer, settings.lang, 'full', prompt.topic);
    rubric = scoreRubric(answer, settings.lang, settings.vocabularyLevel);
    // The score feeds the writing readiness on /progress: the grade and the level rubric count half each.
    logAnswer(settings.lang, 'write', `WRITE:FULL:${prompt.topic}`, null, {
      level: settings.vocabularyLevel,
      score: (result.score + rubric.total) / 2,
    });
    void settings.recordStreak('sentence_completed');
  }

  function reset() {
    answer = '';
    result = null;
    rubric = null;
  }

  // Keep the draft across visits without a save button. Written half a second after typing stops
  // rather than on every keystroke; a pending write is flushed on submit, on leaving the page and
  // when the tab is closed (pagehide).
  const DRAFT_SAVE_DELAY_MS = 500;
  let draftTimer: ReturnType<typeof setTimeout> | undefined;
  function saveDraft() {
    if (draftTimer === undefined) return;
    clearTimeout(draftTimer);
    draftTimer = undefined;
    try {
      if (answer.trim()) localStorage.setItem(DRAFT_KEY, answer);
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore quota or privacy-mode failures.
    }
  }

  onMount(() => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      if (draft) answer = draft;
    } catch {
      // A blocked storage just means no draft.
    }
    window.addEventListener('pagehide', saveDraft);
    return () => {
      window.removeEventListener('pagehide', saveDraft);
      saveDraft();
    };
  });

  $effect(() => {
    void answer;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, DRAFT_SAVE_DELAY_MS);
  });
</script>

<svelte:head>
  <title>{labels.title} · WordCircle</title>
  <meta name="description" content="Write a whole German paragraph on a topic and get it graded." />
  <meta property="og:title" content="WordCircle – Full text" />
  <meta property="og:description" content="Write a whole German paragraph on a topic and get it graded." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://words-sv.vercel.app/sentence/full" />
  <meta property="og:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="WordCircle – Full text" />
  <meta name="twitter:description" content="Write a whole German paragraph on a topic and get it graded." />
  <meta name="twitter:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
</svelte:head>

<GameToolbar>
  {#snippet gameSettings()}<AiModeSettings llm="writing" />{/snippet}
</GameToolbar>

<section class="writing-view" aria-labelledby="writing-title">
  <header class="writing-header">
    <p class="writing-kicker">{labels.title}</p>
    <h1 id="writing-title">{labels.title}</h1>
    <p class="writing-intro">{labels.intro}</p>
  </header>

  <WritingDesk mode="full">
    <WritingHud words={wordCount} />

    <WritingPrompt topic={prompt.topic} hint={prompt.hint}>
      <button
        type="button"
        class="hint-toggle"
        onclick={() => (showReference = !showReference)}
        aria-expanded={showReference}
      >
        <IconLightbulb aria-hidden="true" />
        <span>{showReference ? labels.hideHint : labels.showHint}</span>
      </button>
      {#if showReference}
        <div class="reference-text">
          <p class="reference-label">{labels.reference}</p>
          <p class="reference-body" lang={settings.lang} dir={scriptDirection(settings.lang)}>{prompt.reference}</p>
        </div>
      {/if}
    </WritingPrompt>

    <ManuscriptField
      bind:value={answer}
      placeholder={labels.placeholder}
      rows={12}
      lang={settings.lang}
      dir={scriptDirection(settings.lang)}
      state={fieldState}
      label={labels.title}
      onkeydown={(event) => {
        if (isSubmitKey(event)) {
          event.preventDefault();
          void submit();
        }
      }}
    />

    <div class="writing-toolbar">
      <div
        class="progress"
        data-complete={progress >= 1}
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax={prompt.targetWords}
        aria-valuenow={wordCount}
        aria-label={labels.target(prompt.targetWords)}
      >
        <div class="progress-fill" style:width={`${Math.round(progress * 100)}%`}></div>
      </div>
      <div class="writing-meta">
        <span class="target-hint">{labels.target(prompt.targetWords)}</span>
        <span class="writing-count">{labels.words(wordCount)}</span>
        <span class="writing-count">{labels.paragraphs(paragraphCount)}</span>
        <span class="writing-keys">{m.sentence_submit_hint({}, { locale: settings.interfaceLocale })}</span>
      </div>
    </div>

    <GraderGate />

    <div class="writing-actions">
      <button class="btn-play btn-play-ink" onclick={submit} disabled={!canSubmit || grader.busy}>
        {grader.busy ? labels.aiSubmitting : labels.submit}
      </button>
      {#if answer}
        <button class="btn-play btn-play-soft" onclick={reset}
          ><IconRestart aria-hidden="true" /><span>{labels.reset}</span></button
        >
      {/if}
      {#if result}
        <span class="writing-seal" aria-hidden="true"></span>
      {/if}
    </div>

    {#if result}
      <GradeResultCard {result} />
    {/if}
    {#if rubric}
      <RubricCard {rubric} />
    {/if}
  </WritingDesk>
</section>

<style>
  /* The shell is a fixed-height flex column that hides overflow, so the page itself has to
     scroll: flex:1 fills the paper, and align-content:start keeps tall content from being
     centered out of reach at both ends. */
  .writing-view {
    display: grid;
    align-content: start;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    gap: 1rem;
    width: 100%;
    margin: 0 auto;
    padding: clamp(0.8rem, 3vw, 1.4rem);
  }

  .writing-header {
    display: grid;
    gap: 0.25rem;
    justify-items: center;
    width: min(100%, 44rem);
    margin-inline: auto;
    text-align: center;
  }
  .writing-kicker {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: 0;
    color: var(--color-accent);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  .writing-kicker::before,
  .writing-kicker::after {
    content: '';
    width: 2.2rem;
    height: 2px;
    border-radius: 999px;
    background: currentColor;
    opacity: 0.45;
  }
  .writing-header h1 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.6rem, 7vw, 2.3rem);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1.02;
  }
  .writing-intro {
    max-width: 34rem;
    margin: 0 auto;
    color: #596477;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.45;
  }

  .hint-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    justify-self: start;
    padding: 0.32rem 0.6rem;
    border: 1px solid rgba(164, 94, 56, 0.4);
    border-radius: 999px;
    background: transparent;
    color: var(--color-accent);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 900;
    cursor: pointer;
  }
  .hint-toggle:hover {
    background: rgba(247, 226, 176, 0.6);
  }
  .hint-toggle:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  .hint-toggle :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .reference-text {
    display: grid;
    gap: 0.2rem;
    padding: 0.6rem 0.7rem;
    border: 1.5px dashed rgba(164, 94, 56, 0.35);
    border-radius: 3px 8px 4px 7px;
    background: rgba(247, 226, 176, 0.45);
    rotate: 0.3deg;
  }
  .reference-label {
    margin: 0;
    color: var(--color-accent);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .reference-body {
    margin: 0;
    color: #243449;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.6;
  }

  /* The word target as an ink ruler: the fill carries the writing colour into the success green. */
  .writing-toolbar {
    display: grid;
    gap: 0.35rem;
  }
  .progress {
    position: relative;
    height: 0.5rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.12);
    box-shadow: inset 0 1px 2px rgba(23, 42, 69, 0.18);
    overflow: hidden;
  }
  .progress-fill {
    position: relative;
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #e6a527, #34824d);
    transition: width var(--dur-move, 240ms) var(--ease-out, ease);
  }
  .progress-fill::after {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.25) 0 4px, transparent 4px 8px);
  }
  .progress[data-complete='true'] .progress-fill {
    background: linear-gradient(90deg, #34824d, #2f6f45);
  }

  .writing-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    justify-content: flex-end;
    color: #5d6878;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.82rem;
    font-weight: 800;
  }
  .target-hint {
    margin-inline-end: auto;
  }
  .writing-count {
    padding: 0.12rem 0.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.3);
    border-radius: 6px 4px 6px 5px;
    background: rgba(255, 253, 247, 0.7);
    box-shadow: 0 1px 0 rgba(23, 42, 69, 0.12);
  }
  .writing-keys {
    display: none;
  }
  @media (pointer: fine) {
    .writing-keys {
      display: inline;
    }
  }

  /* The action row is the envelope: a stitched top edge, the buttons, and a wax seal once graded. */
  .writing-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding-top: 0.7rem;
    border-top: 2px dashed rgba(23, 42, 69, 0.18);
  }
  .writing-actions .btn-play :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .writing-seal {
    margin-inline-start: auto;
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #d97b6b, #a4453a 65%, #7d231b);
    box-shadow:
      inset 0 0 0 2px rgba(255, 253, 247, 0.25),
      0 2px 0 rgba(125, 35, 27, 0.3);
    animation: seal-press 0.45s cubic-bezier(0.34, 1.5, 0.64, 1) both;
  }

  :global(html.dark) .writing-header h1 {
    color: #fffdf7;
  }
  :global(html.dark) .writing-intro {
    color: rgba(255, 253, 247, 0.68);
  }
  :global(html.dark) .reference-text {
    background: rgba(230, 165, 39, 0.16);
    border-color: rgba(230, 165, 39, 0.4);
  }
  :global(html.dark) .reference-body {
    color: rgba(255, 253, 247, 0.9);
  }
  :global(html.dark) .progress {
    background: rgba(255, 253, 247, 0.14);
  }
  :global(html.dark) .writing-meta {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .writing-count {
    border-color: rgba(255, 253, 247, 0.24);
    background: rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .writing-actions {
    border-color: rgba(255, 253, 247, 0.2);
  }

  @keyframes seal-press {
    from {
      scale: 1.8;
      rotate: -16deg;
      opacity: 0;
    }
    to {
      scale: 1;
      rotate: 0deg;
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .writing-seal {
      animation: none;
    }
  }
</style>
