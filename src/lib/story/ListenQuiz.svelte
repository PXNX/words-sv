<!--
  After listening: the questions of the story, one at a time. A wrong option is crossed out and the
  question stays open, so everybody finds the answer; the first try is worth the most.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { quizKeyAction } from '#lib/learn/keyboard.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import { drawRound } from '#lib/oral/round.js';
  import type { ListenQuestion } from './listenQuiz.js';
  import { questionShare } from './questionRun.js';
  import type { CharacterId } from './stories.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  let {
    questions,
    runKey,
    character = 'mia',
    actions,
  }: {
    questions: readonly ListenQuestion[];
    runKey: string;
    character?: CharacterId | undefined;
    actions: Snippet;
  } = $props();

  const NEXT_MS = 850;
  const run = new PlayRun();
  let index = $state(0);
  let missed = $state.raw<string[]>([]);
  let solved = $state(false);
  let finished = $state(false);

  const question = $derived(questions[index]);
  const options = $derived(question ? drawRound(question.options, question.options.length, Math.random) : []);

  async function choose(option: string) {
    if (!question || solved || finished || missed.includes(option)) return;
    if (option !== question.options[0]) {
      missed = [...missed, option];
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
      return;
    }
    solved = true;
    run.answer(questionShare(missed.length));
    playComboSound(settings.sound, run.combo);
    haptic('success');
    await new Promise((resolve) => setTimeout(resolve, NEXT_MS));
    if (index < questions.length - 1) {
      index += 1;
      missed = [];
      solved = false;
      return;
    }
    run.finish(runKey);
    finished = true;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || finished) return;
    const action = quizKeyAction(event.key, { choices: options.length, answer: null });
    if (action?.type !== 'choose') return;
    event.preventDefault();
    void choose(options[action.index]!);
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if finished}
  <RunResult {run} {character} {actions} />
{:else if question}
  <div class="listen-quiz">
    <RunHud {run} done={index + (solved ? 1 : 0)} total={questions.length} />
    {#key index}
      <div class="question" lang={settings.lang} dir={scriptDirection(settings.lang)}>
        <p>{question.prompt}</p>
        {#each options as option (option)}
          {@const wrong = missed.includes(option)}
          {@const right = solved && option === question.options[0]}
          <button
            type="button"
            class="btn-play btn-play-choice"
            class:learn-wrong={wrong}
            class:learn-correct={right}
            class:wrong
            class:right
            disabled={wrong || solved}
            onclick={() => void choose(option)}
            ><span>{option}</span><span class="mark"
              >{#if right}<IconCheck aria-hidden="true" />{:else if wrong}<IconClose aria-hidden="true" />{/if}</span
            ></button
          >
        {/each}
      </div>
    {/key}
    <p class="keys" aria-hidden="true">
      {m.reading_keys({ count: options.length }, { locale: settings.interfaceLocale })}
    </p>
  </div>
{/if}

<style>
  .listen-quiz {
    display: grid;
    gap: 0.9rem;
    width: 100%;
    text-align: start;
  }
  .question {
    display: grid;
    gap: 0.5rem;
    animation: question-in 0.35s var(--ease-out);
  }
  .question p {
    margin: 0 0 0.2rem;
    font-family: var(--font-display);
    font-size: clamp(1.35rem, 6vw, 1.8rem);
    line-height: 1.2;
    text-align: center;
    text-wrap: balance;
  }
  .question button {
    justify-content: space-between;
    gap: 0.5rem;
    width: 100%;
    min-height: 3rem;
    text-align: start;
  }
  .question button.right {
    opacity: 1;
    background: var(--go);
    color: #fffdf7;
  }
  .question button.wrong {
    opacity: 1;
    border-color: var(--no);
    background: color-mix(in srgb, var(--no) 14%, var(--surface));
    color: var(--text);
    box-shadow: none;
  }
  .mark {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.2rem;
    height: 1.2rem;
  }
  .keys {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    text-align: center;
  }
  @media (pointer: coarse) {
    .keys {
      display: none;
    }
  }
  @keyframes question-in {
    from {
      opacity: 0;
      translate: 1.2rem 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .question {
      animation: none;
    }
  }
</style>
