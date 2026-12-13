<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { isSubmitKey } from '#lib/learn/keyboard.js';
  import type { GradeResult } from '#lib/sentence/grading.js';
  import { shortPromptForToday } from '#lib/sentence/prompt.js';
  import { grader, runGrade } from '#lib/sentence/graderClient.svelte.js';
  import GraderGate from '#lib/sentence/GraderGate.svelte';
  import GradeResultCard from '#lib/sentence/GradeResultCard.svelte';
  import WritingDesk from '#lib/sentence/WritingDesk.svelte';
  import WritingHud from '#lib/sentence/WritingHud.svelte';
  import WritingPrompt from '#lib/sentence/WritingPrompt.svelte';
  import ManuscriptField from '#lib/sentence/ManuscriptField.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';

  const labels = $derived({
    title: m.mode_sentence({}, { locale: settings.interfaceLocale }),
    intro: m.home_sentence({}, { locale: settings.interfaceLocale }),
    placeholder: m.sentence_placeholder({}, { locale: settings.interfaceLocale }),
    submit: m.sentence_submit({}, { locale: settings.interfaceLocale }),
    reset: m.sentence_reset({}, { locale: settings.interfaceLocale }),
    aiSubmitting: m.grade_ai_submitting({}, { locale: settings.interfaceLocale }),
  });

  const prompt = shortPromptForToday();

  let answer = $state('');
  let result = $state<GradeResult | null>(null);

  const wordCount = $derived(answer.trim() ? answer.trim().split(/\s+/u).length : 0);
  const canSubmit = $derived(wordCount >= 2);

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
    result = await runGrade(answer, settings.lang, 'short', prompt.topic);
    // The rubric score feeds the writing readiness on /progress.
    logAnswer(settings.lang, 'write', `WRITE:SHORT:${prompt.topic}`, null, {
      level: settings.vocabularyLevel,
      score: result.score,
    });
    void settings.recordStreak('sentence_completed');
  }

  function reset() {
    answer = '';
    result = null;
  }
</script>

<svelte:head>
  <title>{labels.title} · WordCircle</title>
  <meta name="description" content="Write one or two German sentences on a topic and get them graded." />
  <meta property="og:title" content="WordCircle – Short sentence" />
  <meta property="og:description" content="Write one or two German sentences on a topic and get them graded." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://words-sv.vercel.app/sentence" />
  <meta property="og:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="WordCircle – Short sentence" />
  <meta name="twitter:description" content="Write one or two German sentences on a topic and get them graded." />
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

  <WritingDesk mode="short">
    <WritingHud words={wordCount} />

    <WritingPrompt topic={prompt.topic} hint={prompt.hint} />

    <ManuscriptField
      bind:value={answer}
      placeholder={labels.placeholder}
      rows={4}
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

    <div class="writing-meta">
      <span class="writing-count"
        >{m.sentence_words({ count: num(wordCount) }, { locale: settings.interfaceLocale })}</span
      >
      <span class="writing-keys">{m.sentence_submit_hint({}, { locale: settings.interfaceLocale })}</span>
    </div>

    <GraderGate />

    <div class="writing-actions">
      <button class="btn-play btn-play-ink" onclick={submit} disabled={!canSubmit || grader.busy}>
        {grader.busy ? labels.aiSubmitting : labels.submit}
      </button>
      {#if result}
        <button class="btn-play btn-play-soft" onclick={reset}>{labels.reset}</button>
        <span class="writing-seal" aria-hidden="true"></span>
      {/if}
    </div>

    {#if result}
      <GradeResultCard {result} />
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
  .writing-count {
    padding: 0.12rem 0.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.3);
    border-radius: 6px 4px 6px 5px;
    background: rgba(255, 253, 247, 0.7);
    box-shadow: 0 1px 0 rgba(23, 42, 69, 0.12);
  }
  .writing-keys {
    @media (pointer: coarse) {
      display: none;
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
