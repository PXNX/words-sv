<!--
  A writing task, short or whole text: Oma asks, the learner writes on the ruled page while the goals
  light up and the pen runs along the word ruler, and the graded text ends like every round, with stars.
  "Improve" goes back to the same text, and a better second version is a new record.
-->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound } from '#lib/feedback/sounds.js';
  import { isSubmitKey } from '#lib/learn/keyboard.js';
  import { m } from '#lib/paraglide/messages.js';
  import { holdPopups } from '#lib/play/playing.svelte.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { linkWords, spaced, writingGoals, writingShares } from './goals.js';
  import { grader, runGrade } from './graderClient.svelte.js';
  import type { GradeMode, GradeResult } from './grading.js';
  import { scoreRubric, type RubricScore } from './levelRubric.js';
  import GraderGate from './GraderGate.svelte';
  import GradeResultCard from './GradeResultCard.svelte';
  import ManuscriptField from './ManuscriptField.svelte';
  import RubricCard from './RubricCard.svelte';
  import WordRuler from './WordRuler.svelte';
  import WritingGoals from './WritingGoals.svelte';
  import WritingHud from './WritingHud.svelte';
  import WritingPrompt from './WritingPrompt.svelte';
  import IconLightbulb from '~icons/material-symbols/lightbulb-rounded';
  import IconRestart from '~icons/material-symbols/restart-alt-rounded';
  import IconEdit from '~icons/material-symbols/edit-rounded';

  let {
    mode,
    prompt,
  }: {
    mode: GradeMode;
    prompt: {
      id: string;
      topic: string;
      hint?: string | undefined;
      reference?: string | undefined;
      targetWords?: number | undefined;
    };
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const title = $derived(mode === 'full' ? m.mode_full_text({}, locale) : m.mode_sentence({}, locale));
  const following = $derived(
    mode === 'full'
      ? { href: '/sentence', label: m.mode_sentence({}, locale) }
      : { href: '/sentence/full', label: m.mode_full_text({}, locale) },
  );
  const MIN_TO_GRADE = $derived(mode === 'full' ? 10 : 2);

  let answer = $state('');
  let result = $state<GradeResult | null>(null);
  let rubric = $state<RubricScore | null>(null);
  let showReference = $state(false);
  let area = $state<HTMLTextAreaElement>();
  let view = $state<HTMLElement>();
  let ending = $state<HTMLElement>();
  const run = new PlayRun();
  $effect(() => {
    if (!result) return holdPopups();
  });
  // The best version of this text so far, so a better one is a record.
  let bestPoints = 0;

  const goals = $derived(
    writingGoals(answer, {
      lang: settings.lang,
      level: settings.vocabularyLevel,
      mode,
      targetWords: prompt.targetWords,
    }),
  );
  const words = $derived(goals[0]!);
  const reached = $derived(goals.filter((goal) => goal.done).length);
  const links = $derived(linkWords(answer, settings.lang, settings.vocabularyLevel));
  const canSubmit = $derived(words.value >= MIN_TO_GRADE);
  const fieldState = $derived(grader.busy ? 'grading' : answer.trim() ? 'typing' : 'empty');

  // A goal rings once per text, and only for what was just typed (not for a draft that was loaded).
  let typed = $state(false);
  const rung = new Set<string>();
  $effect(() => {
    for (const goal of goals) {
      if (!goal.done || rung.has(goal.key)) continue;
      rung.add(goal.key);
      if (!typed) continue;
      playComboSound(settings.sound, rung.size);
      haptic('tap');
    }
  });

  async function submit() {
    if (!canSubmit || grader.busy || result) return;
    if (mode === 'full') saveDraft();
    const text = answer;
    const graded = await runGrade(text, settings.lang, mode, prompt.topic);
    if (mode === 'full') rubric = scoreRubric(text, settings.lang, settings.vocabularyLevel);
    // The score feeds the writing readiness on /progress: a whole text counts the grade and the level
    // rubric half each, a short one the grade.
    logAnswer(settings.lang, 'write', `WRITE:${mode === 'full' ? 'FULL' : 'SHORT'}:${prompt.topic}`, null, {
      level: settings.vocabularyLevel,
      score: rubric ? (graded.score + rubric.total) / 2 : graded.score,
    });
    void settings.recordStreak('sentence_completed');
    run.restart();
    for (const share of writingShares(goals, graded.score)) run.answer(share);
    run.best = bestPoints;
    run.record = bestPoints > 0 && run.points > bestPoints;
    bestPoints = Math.max(bestPoints, run.points);
    result = graded;
    await tick();
    view?.scrollTo({ top: 0 });
    ending?.focus({ preventScroll: true });
  }

  async function improve() {
    result = null;
    rubric = null;
    await tick();
    view?.scrollTo({ top: 0 });
    area?.focus({ preventScroll: true });
    area?.setSelectionRange(answer.length, answer.length);
  }

  function reset() {
    answer = '';
    result = null;
    rubric = null;
    bestPoints = 0;
    rung.clear();
    view?.scrollTo({ top: 0 });
  }

  /** Puts a linking word in at the caret and leaves the caret behind it. */
  function insert(word: string) {
    if (!area) return;
    const { selectionStart: start, selectionEnd: end } = area;
    area.setRangeText(spaced(answer, start, end, word), start, end, 'end');
    area.dispatchEvent(new Event('input', { bubbles: true }));
    area.focus({ preventScroll: true });
  }

  // Keep the draft of a whole text across visits without a save button. Written half a second after
  // typing stops rather than on every keystroke; a pending write is flushed on submit, on leaving the
  // page and when the tab is closed (pagehide).
  const draftKey = $derived(`wordcircle-fulltext-draft-v1:${prompt.id}`);
  const DRAFT_SAVE_DELAY_MS = 500;
  let draftTimer: ReturnType<typeof setTimeout> | undefined;
  function saveDraft() {
    if (draftTimer === undefined) return;
    clearTimeout(draftTimer);
    draftTimer = undefined;
    try {
      if (answer.trim()) localStorage.setItem(draftKey, answer);
      else localStorage.removeItem(draftKey);
    } catch {
      // Ignore quota or privacy-mode failures.
    }
  }

  onMount(() => {
    if (mode !== 'full') return;
    try {
      const draft = localStorage.getItem(draftKey);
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
    if (mode !== 'full') return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, DRAFT_SAVE_DELAY_MS);
  });
</script>

<section class="writing-view mode-page" aria-labelledby="writing-title" bind:this={view}>
  <header class="writing-header">
    <h1 id="writing-title">{title}</h1>
    <WritingHud />
  </header>

  {#if result}
    <div class="writing-end" bind:this={ending} tabindex="-1">
      <RunResult {run} character="oma">
        <WritingGoals {goals} all />
        {#snippet actions()}
          <button
            type="button"
            class="btn-play {run.stars < 3 ? 'btn-play-go' : 'btn-play-soft'}"
            onclick={() => void improve()}
            ><IconEdit aria-hidden="true" /><span>{m.writing_improve({}, locale)}</span></button
          >
          <a class="btn-play {run.stars < 3 ? 'btn-play-soft' : 'btn-play-go'}" href={following.href}
            >{following.label}</a
          >
          <button type="button" class="btn-play btn-play-soft" onclick={reset}
            ><IconRestart aria-hidden="true" /><span>{m.sentence_reset({}, locale)}</span></button
          >
        {/snippet}
      </RunResult>
      <ManuscriptField
        value={answer}
        placeholder=""
        rows={mode === 'full' ? 6 : 3}
        lang={settings.lang}
        dir={scriptDirection(settings.lang)}
        state={result.verdict === 'high' ? 'graded-high' : result.verdict === 'ok' ? 'graded-ok' : 'graded-low'}
        label={title}
        readonly
      />
      <GradeResultCard {result} />
      {#if rubric}<RubricCard {rubric} />{/if}
      <GraderGate />
    </div>
  {:else}
    <div class="writing-stage">
      <WritingPrompt
        topic={prompt.topic}
        hint={prompt.hint}
        mood={grader.busy ? 'neutral' : reached > 1 ? 'happy' : 'curious'}
        cheer={typed ? reached : 0}
      >
        {#if prompt.reference}
          <button
            type="button"
            class="hint-toggle"
            onclick={() => (showReference = !showReference)}
            aria-expanded={showReference}
          >
            <IconLightbulb aria-hidden="true" />
            <span>{showReference ? m.full_text_hint_hide({}, locale) : m.full_text_hint_button({}, locale)}</span>
          </button>
          {#if showReference}
            <div class="reference-text">
              <p class="reference-label">{m.full_text_reference({}, locale)}</p>
              <p class="reference-body" lang={settings.lang} dir={scriptDirection(settings.lang)}>{prompt.reference}</p>
            </div>
          {/if}
        {/if}
      </WritingPrompt>

      <WritingGoals {goals} />

      <div class="writing-page" oninput={() => (typed = true)}>
        <ManuscriptField
          bind:value={answer}
          bind:area
          placeholder={mode === 'full' ? m.full_text_placeholder({}, locale) : m.sentence_placeholder({}, locale)}
          rows={mode === 'full' ? 7 : 4}
          lang={settings.lang}
          dir={scriptDirection(settings.lang)}
          state={fieldState}
          label={title}
          onkeydown={(event) => {
            if (isSubmitKey(event)) {
              event.preventDefault();
              void submit();
            }
          }}
        />
      </div>

      {#if links.length}
        <!-- Keeps the caret (and a phone's keyboard) where it is: the press itself takes no focus. -->
        <div class="links" role="group" aria-label={m.writing_goal_links({}, locale)}>
          {#each links as link (link.word)}
            <button
              type="button"
              class:used={link.used}
              lang={settings.lang}
              disabled={grader.busy}
              onpointerdown={(event) => event.preventDefault()}
              onclick={() => insert(link.word)}>{link.word}</button
            >
          {/each}
        </div>
      {/if}

      <WordRuler words={words.value} target={words.target} />

      <div class="writing-actions">
        <button
          class="btn-play {reached === goals.length ? 'btn-play-go' : 'btn-play-ink'} grade-it"
          class:ready={reached === goals.length}
          onclick={() => void submit()}
          disabled={!canSubmit || grader.busy}
        >
          {grader.busy ? m.grade_ai_submitting({}, locale) : m.sentence_submit({}, locale)}
        </button>
        {#if answer}
          <button class="btn-play btn-play-soft" onclick={reset} disabled={grader.busy}
            ><IconRestart aria-hidden="true" /><span>{m.sentence_reset({}, locale)}</span></button
          >
        {/if}
        <span class="writing-keys">{m.sentence_submit_hint({}, locale)}</span>
      </div>

      <GraderGate />
    </div>
  {/if}
</section>

<style>
  /* The shell is a fixed-height flex column that hides overflow, so the page itself has to scroll. The
     desk takes the height that is left, and the writing page grows with it. */
  .writing-view {
    --writing-max: 38rem;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    gap: var(--mode-gap);
    width: 100%;
    min-height: 0;
    margin: 0 auto;
    overflow-x: hidden;
    overflow-y: auto;
  }
  @media (min-width: 1024px) {
    .writing-view {
      --writing-max: 44rem;
    }
  }
  .writing-header {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    width: min(100%, var(--writing-max));
    margin-inline: auto;
    min-height: 2.2rem;
    padding-inline: 0;
  }
  h1 {
    margin: 0;
    color: var(--color-base-content);
    font-family: var(--font-display);
    font-size: var(--layout-title);
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.05;
  }

  .writing-stage {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: var(--mode-gap);
    width: min(100%, var(--writing-max));
    margin-inline: auto;
  }
  /* The sheet takes the height that is left over. */
  .writing-page {
    display: grid;
    flex: 1 0 auto;
  }
  .writing-page :global(.ms-sheet) {
    display: grid;
  }

  .links {
    display: flex;
    gap: 0.4rem;
    margin-inline: calc(var(--layout-gutter) * -1);
    padding: 0.25rem var(--layout-gutter) 0.35rem;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .links button {
    flex: none;
    min-height: 2.2rem;
    padding: 0.2rem 0.75rem;
    border: 2px solid var(--play-line);
    border-radius: 8px 5px 9px 6px;
    background: var(--surface);
    box-shadow: 0 2px 0 var(--play-line);
    color: var(--color-base-content);
    font-size: 0.95rem;
    font-weight: 800;
    cursor: pointer;
    touch-action: manipulation;
    transition: translate 0.12s ease;
  }
  .links button:active {
    translate: 0 2px;
    box-shadow: none;
  }
  .links button:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 2px;
  }
  .links .used {
    border-color: var(--go);
    background: color-mix(in srgb, var(--go) 22%, var(--surface));
    box-shadow: 0 2px 0 var(--go);
    animation: link-used 0.4s var(--ease-spring);
  }
  @keyframes link-used {
    40% {
      scale: 1.14;
      rotate: -2deg;
    }
  }

  .writing-actions {
    position: sticky;
    inset-block-end: 0;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding-block: 0.5rem max(0.4rem, env(safe-area-inset-bottom, 0px));
    background: linear-gradient(transparent, var(--writing-wall, #ede4d5) 0.55rem);
  }
  :global(html.dark) .writing-actions {
    --writing-wall: #213a5d;
  }
  .writing-actions .btn-play {
    min-height: 3rem;
    padding-inline: 0.85rem;
  }
  .writing-actions .btn-play :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .grade-it {
    flex: 1;
    font-size: 1rem;
  }
  /* Every goal reached: the text wants to be handed in. */
  .grade-it.ready:not(:disabled) {
    animation: grade-ready 1.6s 0.3s ease-in-out infinite;
  }
  @keyframes grade-ready {
    50% {
      scale: 1.025;
    }
  }
  .writing-keys {
    display: none;
    color: var(--text-soft);
    font-size: 0.82rem;
    font-weight: 700;
  }
  @media (pointer: fine) and (min-width: 640px) {
    .writing-keys {
      display: inline;
    }
  }

  .writing-end {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--mode-gap);
    width: min(100%, var(--writing-max));
    margin-inline: auto;
    outline: none;
  }

  .hint-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    justify-self: start;
    padding: 0.32rem 0.6rem;
    border: 1px solid color-mix(in srgb, var(--clay) 45%, transparent);
    border-radius: 999px;
    background: transparent;
    color: var(--color-accent);
    font-size: 0.875rem;
    font-weight: 900;
    cursor: pointer;
  }
  .hint-toggle:hover {
    background: color-mix(in srgb, var(--sun) 22%, transparent);
  }
  .hint-toggle:focus-visible {
    outline: 2px solid var(--sun);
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
    border: 1.5px dashed color-mix(in srgb, var(--clay) 40%, transparent);
    border-radius: 3px 8px 4px 7px;
    background: color-mix(in srgb, var(--sun) 18%, transparent);
    rotate: 0.3deg;
  }
  .reference-label {
    margin: 0;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .reference-body {
    margin: 0;
    color: var(--color-base-content);
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.6;
  }

  @media (prefers-reduced-motion: reduce) {
    .links button {
      transition: none;
    }
    .links .used,
    .grade-it.ready:not(:disabled) {
      animation: none;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .links button,
    .hint-toggle {
      min-height: 2.75rem;
      padding-inline: 0.85rem;
    }
  }
</style>
