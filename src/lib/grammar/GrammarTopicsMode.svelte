<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { shuffleChoices, topicsForLang, type GrammarTopic, type GrammarPractice } from './topics';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconArrowBack from '~icons/material-symbols/arrow-back-rounded';

  type Phase = 'list' | 'learn' | 'practice' | 'done';

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived((settings.lang === 'en' ? 'en' : 'de') as 'de' | 'en');
  const topics = $derived(topicsForLang(lang));

  let selected = $state<GrammarTopic | null>(null);
  let phase = $state<Phase>('list');
  let practiceIndex = $state(0);
  let picked = $state<string | null>(null);
  let correctCount = $state(0);
  let showExplanation = $state(false);

  const current = $derived<GrammarPractice | null>(selected?.practice[practiceIndex] ?? null);
  // A fresh choice order per question and visit (stable while it is on screen), so the right
  // answer is not always the first one.
  const sessionSeed = Math.floor(Math.random() * 2 ** 31);
  function choicesFor(practice: GrammarPractice): string[] {
    let seed = sessionSeed;
    for (const character of practice.prompt[lang] ?? practice.prompt.de)
      seed = (Math.imul(seed, 31) + character.charCodeAt(0)) >>> 0;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    return shuffleChoices(practice.choices, random);
  }
  const progress = $derived(
    selected ? `${Math.min(practiceIndex + 1, selected.practice.length)}/${selected.practice.length}` : '',
  );
  const score = $derived(selected ? Math.round((correctCount / selected.practice.length) * 100) : 0);

  function text(obj: { de: string; en: string }): string {
    return locale === 'de' ? obj.de : obj.en;
  }

  function openTopic(topic: GrammarTopic) {
    selected = topic;
    phase = 'learn';
    practiceIndex = 0;
    picked = null;
    correctCount = 0;
    showExplanation = false;
    haptic('tap');
  }

  function startPractice() {
    phase = 'practice';
    practiceIndex = 0;
    picked = null;
    showExplanation = false;
    haptic('tap');
  }

  function choose(choice: string) {
    if (picked || !current) return;
    picked = choice;
    showExplanation = true;
    const ok = choice === current.correct;
    logAnswer(settings.lang, 'grammar', `${selected?.id ?? 'topic'}:${practiceIndex}`, ok);
    if (ok) {
      correctCount += 1;
      playSuccessSound(settings.sound, 'vocab');
      haptic('success');
      void settings.recordStreak('grammar_correct');
    } else {
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
    }
  }

  // On a desktop: a number picks a choice (in the shown order), Enter continues after the answer.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    // A focused button or link handles its own Enter (e.g. "Back").
    if (event.key === 'Enter' && event.target instanceof Element && event.target.closest('button, a')) return;
    if (selected && phase === 'done') {
      if (event.key === 'Enter') {
        event.preventDefault();
        openTopic(selected);
      }
      return;
    }
    if (!current) return;
    if (picked) {
      if (event.key === 'Enter') {
        event.preventDefault();
        next();
      }
      return;
    }
    const shown = choicesFor(current);
    const action = quizKeyAction(event.key, { choices: shown.length, answer: null });
    if (action?.type !== 'choose') return;
    const choice = shown[action.index];
    if (choice === undefined) return;
    event.preventDefault();
    choose(choice);
  }

  function next() {
    if (!selected) return;
    if (practiceIndex + 1 >= selected.practice.length) {
      phase = 'done';
      if (score >= 60) {
        playSuccessSound(settings.sound, 'pronunciation');
        haptic('win');
      }
      return;
    }
    practiceIndex += 1;
    picked = null;
    showExplanation = false;
  }

  function back() {
    selected = null;
    phase = 'list';
    picked = null;
    showExplanation = false;
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="grammar-topics" aria-label={m.grammar_topics_title({}, { locale })}>
  <h1 class="sr-only">{m.grammar_topics_title({}, { locale })}</h1>

  {#if phase === 'list'}
    <div class="topics-hero panel-play">
      <p class="topics-kicker">{m.grammar_topics_kicker({}, { locale })}</p>
      <h2 class="topics-heading">{m.grammar_topics_title({}, { locale })}</h2>
      <p class="topics-lead">{m.grammar_topics_lead({}, { locale })}</p>
    </div>

    <div class="topics-grid stagger-in">
      {#each topics as topic, i (topic.id)}
        <button
          class="topic-card panel-play pop-in"
          style="animation-delay: {i * 40}ms"
          onclick={() => openTopic(topic)}
        >
          <span class="topic-level">{topic.level}</span>
          <span class="topic-title">{text(topic.title)}</span>
          <span class="topic-summary">{text(topic.summary)}</span>
          <span class="topic-cta">{m.grammar_topics_open({}, { locale })} →</span>
        </button>
      {/each}
      {#if topics.length === 0}
        <div class="note-play p-4 text-center">{m.grammar_topics_empty({}, { locale })}</div>
      {/if}
    </div>
  {:else if selected && phase === 'learn'}
    <div class="panel-play topic-detail pop-in">
      <button class="topic-back" onclick={back}><IconArrowBack /> {m.grammar_topics_back({}, { locale })}</button>
      <p class="topic-level">{selected.level}</p>
      <h2 class="topics-heading">{text(selected.title)}</h2>
      <p class="topic-rule">{text(selected.rule)}</p>

      <div class="examples">
        <h3 class="examples-title">{m.grammar_topics_examples({}, { locale })}</h3>
        {#each selected.examples as ex}
          <div class="example-row">
            <div>
              <p class="example-de">{ex.de}</p>
              <p class="example-en">{ex.en}</p>
            </div>
            {#if ex.note}<span class="example-note">{text(ex.note)}</span>{/if}
          </div>
        {/each}
      </div>

      <button class="btn-play btn-play-go" onclick={startPractice}>{m.grammar_topics_practice({}, { locale })}</button>
    </div>
  {:else if selected && phase === 'practice' && current}
    <div class="panel-play topic-detail pop-in">
      <button class="topic-back" onclick={back}><IconArrowBack /> {m.grammar_topics_back({}, { locale })}</button>
      <div class="practice-head">
        <p class="topic-level">{text(selected.title)}</p>
        <p class="practice-progress">{progress}</p>
      </div>
      <div class="progress-track" aria-hidden="true">
        <div class="progress-fill" style="width: {(practiceIndex / selected.practice.length) * 100}%"></div>
      </div>

      <!-- The sentence to complete is always in the language being learned; the other side is only a gloss. -->
      <p class="practice-prompt" lang={selected.lang}>{current.prompt[selected.lang]}</p>
      {#if locale !== selected.lang}<p class="practice-gloss">
          {current.prompt[selected.lang === 'de' ? 'en' : 'de']}
        </p>{/if}

      <div class="choices" role="group" aria-label={m.grammar_topics_choose({}, { locale })}>
        {#each choicesFor(current) as choice (choice)}
          {@const isCorrect = choice === current.correct}
          {@const isPicked = choice === picked}
          <button
            class="choice"
            class:correct={picked && isCorrect}
            class:wrong={isPicked && !isCorrect}
            class:learn-correct={picked && isCorrect}
            class:learn-wrong={isPicked && !isCorrect}
            class:dimmed={picked && !isCorrect && !isPicked}
            disabled={!!picked}
            onclick={() => choose(choice)}
          >
            <span>{choice}</span>
            {#if picked && isCorrect}<IconCheck />{/if}
            {#if isPicked && !isCorrect}<IconClose />{/if}
          </button>
        {/each}
      </div>
      {#if !picked}<p class="topics-keys" aria-hidden="true">
          {m.quiz_keys({ count: choicesFor(current).length }, { locale })}
        </p>{/if}

      {#if showExplanation && picked}
        <div class="explanation pop-in" class:ok={picked === current.correct} class:bad={picked !== current.correct}>
          <p>{text(current.explanation)}</p>
        </div>
        <button class="btn-play btn-play-go" onclick={next}>{m.continue_button({}, { locale })}</button>
      {/if}
    </div>
  {:else if selected && phase === 'done'}
    <div class="panel-play topic-detail topic-done pop-in">
      <ConfettiBurst active={score >= 60} />
      <p class="topic-level">{text(selected.title)}</p>
      <h2 class="topics-heading">
        {score >= 60 ? m.grammar_topics_done_good({}, { locale }) : m.grammar_topics_done_try({}, { locale })}
      </h2>
      <p class="score-big">{correctCount}/{selected.practice.length}</p>
      <p class="topic-rule">{m.grammar_topics_score({ score: String(score) }, { locale })}</p>
      <div class="done-actions">
        <button class="btn-play btn-play-go" onclick={() => openTopic(selected!)}
          >{m.grammar_topics_again({}, { locale })}</button
        >
        <button class="btn-play" onclick={back}>{m.grammar_topics_back({}, { locale })}</button>
      </div>
    </div>
  {/if}
</section>

<style>
  .grammar-topics {
    width: min(100%, 52rem);
    margin: 0 auto;
    padding: clamp(1rem, 3vw, 1.5rem);
    display: grid;
    gap: 1rem;
  }
  .topics-hero {
    padding: 1.25rem;
    display: grid;
    gap: 0.35rem;
  }
  .topics-kicker {
    margin: 0;
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--clay, #8e4322);
  }
  .topics-heading {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.5rem, 4vw, 2.2rem);
    color: var(--ink, #172a45);
    line-height: 1.1;
  }
  .topics-lead,
  .topic-rule,
  .topic-summary,
  .example-en,
  .practice-progress {
    margin: 0;
    color: color-mix(in oklch, var(--ink, #172a45) 72%, white);
  }
  .topics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem;
  }
  .topic-card {
    text-align: start;
    padding: 1rem;
    display: grid;
    gap: 0.35rem;
    border: 2px solid rgba(23, 42, 69, 0.18);
    cursor: pointer;
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }
  .topic-card:hover {
    transform: translateY(-2px);
    box-shadow: 4px 6px 0 rgba(23, 42, 69, 0.12);
  }
  .topic-level {
    font-size: 0.68rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    color: var(--clay, #8e4322);
  }
  .topic-title {
    font-weight: 800;
    font-size: 1rem;
    color: var(--ink, #172a45);
  }
  .topic-cta {
    font-size: 0.78rem;
    font-weight: 800;
    color: var(--clay, #8e4322);
    margin-top: 0.2rem;
  }
  .topic-detail {
    padding: 1.25rem;
    display: grid;
    gap: 0.85rem;
  }
  .topic-back {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    border: 0;
    background: none;
    color: var(--clay, #8e4322);
    font-weight: 800;
    cursor: pointer;
    padding: 0;
  }
  .examples {
    display: grid;
    gap: 0.5rem;
  }
  .examples-title {
    margin: 0;
    font-size: 0.82rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: color-mix(in oklch, var(--ink, #172a45) 60%, white);
  }
  .example-row {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    align-items: start;
    padding: 0.65rem 0.75rem;
    border-radius: 10px;
    background: color-mix(in oklch, var(--sun, #e6a527) 8%, #fffdf7);
    border: 1px solid rgba(23, 42, 69, 0.1);
  }
  .example-de {
    margin: 0;
    font-weight: 800;
    color: var(--ink, #172a45);
  }
  .example-en {
    margin: 0;
    font-size: 0.84rem;
  }
  .example-note {
    font-size: 0.72rem;
    font-weight: 800;
    color: var(--clay, #8e4322);
    min-width: 0;
    overflow-wrap: anywhere;
    text-align: end;
  }
  .practice-head {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    align-items: baseline;
  }
  .practice-progress {
    font-weight: 800;
    font-size: 0.82rem;
  }
  .progress-track {
    height: 0.45rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.1);
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--sun, #e6a527), var(--color-success, #3f8a5a));
    transition: width 0.25s ease;
  }
  .practice-gloss {
    margin: -0.5rem 0 0;
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--text-soft);
  }
  .practice-prompt {
    margin: 0;
    font-size: clamp(1.1rem, 3vw, 1.45rem);
    font-weight: 800;
    color: var(--ink, #172a45);
  }
  .choices {
    display: grid;
    gap: 0.5rem;
  }
  .topics-keys {
    margin: -0.15rem 0 0;
    text-align: center;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .topics-keys {
      display: none;
    }
  }
  .choice {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.8rem 1rem;
    border-radius: 12px;
    border: 2px solid rgba(23, 42, 69, 0.2);
    background: #fffdf7;
    color: var(--ink, #172a45);
    font-weight: 700;
    cursor: pointer;
    text-align: start;
  }
  .choice:hover:not(:disabled) {
    border-color: rgba(23, 42, 69, 0.45);
    transform: translateY(-1px);
  }
  .choice.correct {
    border-color: var(--color-success, #3f8a5a);
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 14%, #fffdf7);
  }
  .choice.wrong {
    border-color: #b54a4a;
    background: color-mix(in oklch, #b54a4a 12%, #fffdf7);
  }
  .choice.dimmed {
    opacity: 0.55;
  }
  .explanation {
    padding: 0.75rem 1rem;
    border-radius: 10px;
    font-weight: 600;
  }
  .explanation.ok {
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 12%, #fffdf7);
    color: #1f5a35;
  }
  .explanation.bad {
    background: color-mix(in oklch, #b54a4a 10%, #fffdf7);
    color: #7a2e2e;
  }
  .explanation p {
    margin: 0;
  }
  .topic-done {
    text-align: center;
    justify-items: center;
    position: relative;
    overflow: visible;
  }
  .score-big {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(2.5rem, 8vw, 4rem);
    color: var(--ink, #172a45);
  }
  .done-actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    justify-content: center;
  }
  :global(html.dark) .topics-heading,
  :global(html.dark) .topic-title,
  :global(html.dark) .practice-prompt,
  :global(html.dark) .example-de,
  :global(html.dark) .score-big {
    color: #fffdf7;
  }
  :global(html.dark) .topics-lead,
  :global(html.dark) .topic-rule,
  :global(html.dark) .topic-summary,
  :global(html.dark) .example-en,
  :global(html.dark) .practice-progress {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .topic-card,
  :global(html.dark) .choice,
  :global(html.dark) .example-row {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.2);
  }
  :global(html.dark) .choice.correct {
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 25%, #213a5d);
  }
  :global(html.dark) .choice.wrong {
    background: color-mix(in oklch, #b54a4a 22%, #213a5d);
  }
  :global(html.dark) .explanation.ok {
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 22%, #213a5d);
    color: #b7e4c2;
  }
  :global(html.dark) .explanation.bad {
    background: color-mix(in oklch, #b54a4a 20%, #213a5d);
    color: #f2b8b8;
  }
  @media (prefers-reduced-motion: reduce) {
    .topic-card,
    .choice {
      transition: none;
    }
  }
</style>
