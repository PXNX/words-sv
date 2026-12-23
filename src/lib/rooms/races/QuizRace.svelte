<!--
  The word duel: ten questions, a meaning or a picture and four words to choose from. Each question has
  ten seconds and pays more the earlier it is answered; right answers in a row add a bonus.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import { spokenWord } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { quizRace } from '../raceContent.js';
  import { quizPoints } from '../raceRules.js';
  import type { RaceProps } from './race.js';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  let { vocabulary, language, seed, live, onreport }: RaceProps = $props();

  const QUESTION_MS = 10_000;
  const questions = untrack(() => quizRace(vocabulary, seed)) ?? [];
  let index = $state(0);
  let chosen = $state<string | null>(null);
  let answered = $state(false);
  let results = $state<boolean[]>([]);
  let score = $state(0);
  let combo = $state(0);
  let askedAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  const locale = $derived({ locale: settings.interfaceLocale });
  const question = $derived(questions[Math.min(index, questions.length - 1)]!);
  const open = $derived(live && !answered);

  // The question's own clock starts when it is on screen: with the match, then after each answer.
  $effect(() => {
    if (!live) return;
    index;
    untrack(ask);
    return () => clearTimeout(timer);
  });
  function ask() {
    askedAt = Date.now();
    timer = setTimeout(() => answer(null), QUESTION_MS);
  }

  function answer(option: string | null) {
    if (!open) return;
    clearTimeout(timer);
    chosen = option;
    answered = true;
    const right = option === question.word;
    results = [...results, right];
    if (right) {
      combo += 1;
      score += quizPoints(QUESTION_MS - (Date.now() - askedAt), QUESTION_MS, combo);
      playSuccessSound(settings.sound, 'vocab');
      haptic('success');
    } else {
      combo = 0;
      playErrorSound(settings.sound, 'vocab');
      recordMissedWord(language, question.word);
    }
    logAnswer(language, 'duel', question.word, right, { level: vocabulary.level });
    const last = index + 1 >= questions.length;
    onreport({ score, progress: results.length / questions.length, detail: results.map(Number), done: last });
    if (last) return;
    timer = setTimeout(
      () => {
        chosen = null;
        answered = false;
        index += 1;
      },
      right ? 850 : 1700,
    );
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
    const option = /^[1-4]$/u.test(event.key) ? question?.options[Number(event.key) - 1] : undefined;
    if (!option) return;
    event.preventDefault();
    answer(option);
  }
</script>

<svelte:window {onkeydown} />

{#if questions.length > 0}
  <div class="quiz-race">
    <div
      class="dots"
      role="img"
      aria-label={m.room_step({ current: num(index + 1), total: num(questions.length) }, locale)}
    >
      {#each questions as _, at (at)}<span
          class="dot"
          class:right={results[at]}
          class:wrong={results[at] === false}
          class:now={at === index && !answered}
        ></span>{/each}
    </div>
    {#key index}
      <div class="question" class:picture={question.kind === 'picture'}>
        <span class="fuse" aria-hidden="true"
          ><span class="fuse-fill" class:running={live} class:held={answered} style:--ms="{QUESTION_MS}ms"></span></span
        >
        <p lang={language} dir={scriptDirection(language)}>{question.prompt}</p>
        {#if combo >= 2}<span class="combo"
            ><IconFire aria-hidden="true" />{m.game_combo({ count: num(combo) }, locale)}</span
          >{/if}
      </div>
      <div class="options" lang={language} dir={scriptDirection(language)}>
        {#each question.options as option, at (option)}
          <button
            type="button"
            class="option"
            class:right={answered && option === question.word}
            class:wrong={answered && option === chosen && option !== question.word}
            class:rest={answered && option !== question.word && option !== chosen}
            style:--at={at}
            disabled={!open}
            onclick={() => answer(option)}
          >
            <span class="key" aria-hidden="true"
              >{#if answered && option === question.word}<IconCheck />{:else if answered && option === chosen}<IconClose
                />{:else}{num(at + 1)}{/if}</span
            >
            <span>{spokenWord(language, option)}</span>
          </button>
        {/each}
      </div>
    {/key}
  </div>
{/if}

<style>
  .quiz-race {
    display: grid;
    grid-template-rows: auto minmax(8rem, 19rem) auto;
    align-content: space-evenly;
    gap: 0.9rem;
    width: min(100%, 38rem);
    margin-inline: auto;
    padding-block-end: 0.5rem;
  }
  .dots {
    display: flex;
    justify-content: center;
    gap: 0.35rem;
  }
  .dot {
    width: 0.8rem;
    height: 0.8rem;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    background: var(--surface);
    transition: background-color 0.2s ease;
  }
  .dot.now {
    background: var(--sun);
    scale: 1.25;
  }
  .dot.right {
    background: var(--go);
  }
  .dot.wrong {
    background: var(--no);
  }
  .question {
    position: relative;
    display: grid;
    place-items: center;
    padding: 1.6rem 1.1rem 1.3rem;
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-radius: 1.2rem 0.9rem 1.1rem 1rem;
    background: var(--surface);
    box-shadow: var(--play-shadow);
    text-align: center;
    animation: card-deal 0.42s var(--ease-spring);
  }
  .question p {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.45rem, 6.2vw, 2.1rem);
    line-height: 1.25;
    text-wrap: balance;
  }
  .question.picture p {
    font-size: clamp(5rem, 34vw, 9rem);
    line-height: 1;
  }
  .fuse {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    height: 0.5rem;
    background: var(--surface-2);
  }
  .fuse-fill {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--no), var(--sun) 40%, var(--go));
    transform-origin: left center;
  }
  :global([dir='rtl']) .fuse-fill {
    transform-origin: right center;
  }
  .fuse-fill.running {
    animation: fuse-burn var(--ms) linear forwards;
  }
  .fuse-fill.held {
    animation-play-state: paused;
  }
  .combo {
    position: absolute;
    inset-block-end: 0.5rem;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.1rem 0.55rem;
    border: 2px solid var(--ink);
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
    font-size: var(--text-xs);
    font-weight: 900;
    animation: play-pop 0.35s var(--ease-spring);
  }
  .options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.7rem;
  }
  .option {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 4.6rem;
    padding: 0.5rem 0.75rem;
    border: 2px solid var(--play-line);
    border-radius: 1rem 0.75rem 0.95rem 0.8rem;
    background: #fffdf7;
    box-shadow: 0 5px 0 var(--play-line);
    color: #172a45;
    font-size: clamp(0.95rem, 4vw, 1.1rem);
    font-weight: 800;
    line-height: 1.2;
    text-align: start;
    overflow-wrap: anywhere;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      translate 0.12s var(--ease-out),
      box-shadow 0.12s ease,
      background-color 0.18s ease,
      opacity 0.2s ease;
    animation: option-in 0.36s calc(90ms + var(--at) * 55ms) var(--ease-spring) backwards;
  }
  .option:active:not(:disabled) {
    translate: 0 5px;
    box-shadow: 0 0 0 var(--play-line);
  }
  .key {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.7rem;
    height: 1.7rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .option.right {
    background: var(--go);
    color: #fffdf7;
    animation: option-right 0.5s var(--ease-spring);
  }
  .option.wrong {
    background: var(--no);
    color: #fffdf7;
    animation: learn-shake 0.42s ease;
  }
  .option.rest {
    opacity: 0.45;
  }
  @keyframes fuse-burn {
    to {
      scale: 0 1;
    }
  }
  @keyframes card-deal {
    from {
      opacity: 0;
      translate: 2.4rem 0;
      rotate: 3deg;
    }
  }
  @keyframes option-in {
    from {
      opacity: 0;
      translate: 0 1.1rem;
    }
  }
  @keyframes option-right {
    40% {
      scale: 1.06;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .question,
    .option,
    .option.right,
    .option.wrong,
    .combo {
      animation: none;
    }
    /* The bar is information, not decoration: it steps down instead of sliding. */
    .fuse-fill.running {
      animation-duration: var(--ms) !important;
      animation-timing-function: steps(10);
    }
  }
</style>
