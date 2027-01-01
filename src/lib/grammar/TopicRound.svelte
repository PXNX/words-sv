<!--
  A topic's round on the same exercise page and answer slips as the grammar drills: the sentence with
  its gap, the reason after every answer, points and a combo on the way.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import type { PlayRun } from '#lib/play/run.svelte.js';
  import GrammarFeedback from './GrammarFeedback.svelte';
  import GrammarHud from './GrammarHud.svelte';
  import GrammarSlip from './GrammarSlip.svelte';
  import GrammarWorksheet from './GrammarWorksheet.svelte';
  import { choiceGrid, type TopicQuestion } from './round.js';
  import type { GrammarTopic } from './topics.js';
  import IconArrowBack from '~icons/material-symbols/arrow-back-rounded';

  let {
    topic,
    question,
    at,
    total,
    picked,
    run,
    onpick,
    onnext,
    onback,
  }: {
    topic: GrammarTopic;
    question: TopicQuestion;
    at: number;
    total: number;
    picked: string | null;
    run: PlayRun;
    onpick: (choice: string) => void;
    onnext: () => void;
    onback: () => void;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const text = (value: { de: string; en: string }) => (settings.interfaceLocale === 'de' ? value.de : value.en);
  const direction = $derived(scriptDirection(topic.lang));
  const right = $derived(picked === question.correct);
  const status = $derived(picked === null ? null : right ? 'correct' : 'wrong');
  const gap = $derived(question.prompt.indexOf('___'));
  // Whole sentences to choose from stand below each other, forms side by side.
  const long = $derived(question.choices.some((choice) => choice.length > 12));
  const stand = $derived(long ? { columns: 1, size: 'small' } : choiceGrid(question.choices));
  const gloss = $derived.by(() => {
    if (!question.gloss || settings.interfaceLocale === topic.lang) return '';
    const key = settings.interfaceLocale === 'de' ? 'de' : 'en';
    const value = question.gloss[key] || question.gloss[key === 'de' ? 'en' : 'de'];
    return value.trim() === question.prompt.trim() ? '' : value;
  });
  let nextButton = $state<HTMLButtonElement | null>(null);
  $effect(() => nextButton?.focus());

  function slip(choice: string): { state: 'idle' | 'correct' | 'wrong' | 'muted'; flag: 'check' | 'cross' | null } {
    if (picked === null) return { state: 'idle', flag: null };
    if (choice === question.correct) return { state: 'correct', flag: 'check' };
    return choice === picked ? { state: 'wrong', flag: 'cross' } : { state: 'muted', flag: null };
  }
</script>

<div class="round">
  <header>
    <button type="button" class="back" onclick={onback}
      ><IconArrowBack aria-label={m.grammar_topics_back({}, locale)} /></button
    >
    <h1>{text(topic.title)}</h1>
  </header>
  <GrammarHud mode={text(topic.title)} level={topic.level} done={at + 1} {total} {run} />

  {#key question.id}
    <!-- The sentence to complete is always in the language being learned; the other side is only a gloss. -->
    <GrammarWorksheet
      class="learn-card-in"
      mode="topic"
      before={gap >= 0 ? question.prompt.slice(0, gap) : ''}
      after={gap >= 0 ? question.prompt.slice(gap + 3).trimStart() : question.prompt}
      question={gap < 0}
      fill={picked === null ? null : question.correct}
      struck={status === 'wrong' ? picked : null}
      lang={question.kind === 'example' ? undefined : topic.lang}
      direction={question.kind === 'example' ? 'ltr' : direction}
      {status}
    />
    {#if gloss}<p class="gloss">{gloss}</p>{/if}

    <div
      class="slips {stand.size}"
      class:long
      style:--columns={stand.columns}
      role="group"
      aria-label={m.grammar_topics_choose({}, locale)}
    >
      {#each question.choices as choice, index (choice)}
        {@const look = slip(choice)}
        <GrammarSlip
          {choice}
          state={look.state}
          flag={look.flag}
          disabled={picked !== null}
          lang={topic.lang}
          {direction}
          {index}
          verdictLabel={look.flag === 'check' ? m.learning_correct({}, locale) : m.learning_try_again({}, locale)}
          onpick={() => onpick(choice)}
        />
      {/each}
    </div>
  {/key}

  {#if picked === null}
    <p class="keys" aria-hidden="true">{m.quiz_keys({ count: question.choices.length }, locale)}</p>
  {:else}
    <GrammarFeedback
      status={right ? 'correct' : 'wrong'}
      title={question.explanation
        ? text(question.explanation)
        : right
          ? m.learning_correct({}, locale)
          : question.correct}
    >
      <button type="button" class="btn-play btn-play-ink" bind:this={nextButton} onclick={onnext}
        >{m.continue_button({}, locale)}</button
      >
    </GrammarFeedback>
  {/if}
</div>

<style>
  .round {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    align-content: start;
    gap: var(--mode-gap);
    width: min(100%, var(--grammar-max, 36rem));
    margin-inline: auto;
    padding: 0;
  }
  .round :global(.worksheet) {
    width: 100%;
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    min-height: 2.6rem;
  }
  h1 {
    flex: 1;
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.1rem, 4.6vw, 1.7rem);
    font-weight: 400;
    line-height: 1.1;
    text-align: start;
    text-wrap: balance;
  }
  .back {
    flex: none;
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--color-base-content);
    cursor: pointer;
  }
  .back:focus-visible {
    outline: 3px dashed var(--sun);
  }
  .back :global(svg) {
    width: 1.4rem;
    height: 1.4rem;
  }
  .back:dir(rtl) :global(svg) {
    scale: -1 1;
  }
  .gloss {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.9rem;
    font-weight: 700;
    text-align: center;
  }
  .slips {
    --slip-size: 1.2rem;
    display: grid;
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
    gap: 0.6rem;
    width: 100%;
  }
  .slips.small {
    --slip-size: 1rem;
    --slip-pad: 0.5rem;
  }
  .slips.long {
    --slip-pad: 0.9rem;
  }
  .keys {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .keys {
      display: none;
    }
  }
</style>
