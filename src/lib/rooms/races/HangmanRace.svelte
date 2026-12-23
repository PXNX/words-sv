<!--
  Four hidden words. Lilith rides in a basket under six balloons: every letter that is not in the word
  pops one and lets her sink a little. Each new word brings fresh balloons.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSoundEffect, playSuccessSound } from '#lib/feedback/sounds.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { HANGMAN_LIVES, isHangmanLost, isHangmanWon, letterFromKey, wrongLetters } from '#lib/hangman/hangman.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import WordleKeyboard from '#lib/wordle/WordleKeyboard.svelte';
  import type { WordleMark } from '#lib/wordle/keyboardLayouts.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { hangmanRace } from '../raceContent.js';
  import { hangmanPoints } from '../raceRules.js';
  import { ANSWER_MS, type RaceProps } from './race.js';
  import WordReveal from './WordReveal.svelte';

  let { vocabulary, language, seed, live, onreport }: RaceProps = $props();

  const words = untrack(() => hangmanRace(vocabulary, seed)) ?? [];
  const COLOURS = ['#d9546a', '#e6a527', '#58a86a', '#5b9bd5', '#8a4fb0', '#c4522e'];

  let index = $state(0);
  let guessed = $state<string[]>([]);
  let score = $state(0);
  let answered = $state<'right' | 'wrong' | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  const locale = $derived({ locale: settings.interfaceLocale });
  const target = $derived(words[Math.min(index, words.length - 1)] ?? '');
  const lives = $derived(HANGMAN_LIVES - wrongLetters(target, guessed).length);
  const open = $derived(live && answered === null);
  const marks = $derived(
    Object.fromEntries(
      guessed.map((letter): [string, WordleMark] => [letter, target.includes(letter) ? 'correct' : 'absent']),
    ),
  );

  function report(done = false) {
    const share = answered
      ? 1
      : new Set([...target].filter((letter) => guessed.includes(letter))).size / new Set(target).size;
    onreport({ score, progress: Math.min(1, (index + share) / words.length), detail: [lives], done });
  }

  function press(letter: string) {
    if (!open || guessed.includes(letter)) return;
    guessed = [...guessed, letter];
    if (target.includes(letter)) haptic('select');
    else {
      playSoundEffect(settings.sound, 'pop');
      haptic('error');
    }
    const won = isHangmanWon(target, guessed);
    if (!won && !isHangmanLost(target, guessed)) return report();
    answered = won ? 'right' : 'wrong';
    if (won) {
      score += hangmanPoints(lives);
      playSuccessSound(settings.sound, 'wordle');
      haptic('success');
    } else playErrorSound(settings.sound, 'vocab');
    logAnswer(language, 'hangman', `HANGMAN:${target}`, won, { level: vocabulary.level });
    const last = index + 1 >= words.length;
    report(last);
    if (last) return;
    timer = setTimeout(() => {
      index += 1;
      guessed = [];
      answered = null;
      report();
    }, ANSWER_MS);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target))
      return;
    const letter = letterFromKey(event.key, vocabulary.layout);
    if (!letter) return;
    event.preventDefault();
    press(letter);
  }
</script>

<svelte:window {onkeydown} />

{#if words.length > 0}
  <div class="hangman-race">
    <p class="step">{m.room_step({ current: num(index + 1), total: num(words.length) }, locale)}</p>
    <div class="sky" role="img" aria-label="{num(lives)} / {num(HANGMAN_LIVES)}">
      <span class="cloud a"></span><span class="cloud b"></span>
      {#key index}
        <div
          class="ride"
          class:won={answered === 'right'}
          class:lost={answered === 'wrong'}
          style:--wrong={HANGMAN_LIVES - lives}
        >
          <div class="balloons">
            {#each COLOURS as colour, at (at)}
              <span class="balloon" class:popped={at >= lives} style:--at={at} style:--colour={colour}></span>
            {/each}
          </div>
          <div class="basket">
            <span class="cat"
              ><StoryCharacter
                id="lilith"
                still
                mood={answered === 'wrong'
                  ? 'sad'
                  : answered === 'right'
                    ? 'happy'
                    : lives <= 2
                      ? 'surprised'
                      : 'curious'}
              /></span
            >
          </div>
        </div>
      {/key}
      <span class="ground"></span>
    </div>
    <p class="slots" lang={language} dir={scriptDirection(language)}>
      {#each [...target] as letter, at (`${index}.${at}`)}
        {@const found = guessed.includes(letter)}
        <span class="slot" class:found class:missed={answered === 'wrong' && !found}
          >{#if found || answered}<span>{letter}</span>{/if}</span
        >
      {/each}
    </p>
    <div class="below">
      {#if answered}<WordReveal word={target} {language} right={answered === 'right'} />{/if}
    </div>
    <div class="keys">
      <WordleKeyboard
        {language}
        {marks}
        disabled={!open}
        ariaLabel={m.wordle_input({}, locale)}
        showRemove={false}
        onPress={press}
        onRemove={() => {}}
      />
    </div>
  </div>
{/if}

<style>
  .hangman-race {
    display: grid;
    justify-items: center;
    align-content: space-between;
    gap: 0.45rem;
    width: 100%;
  }
  .step {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .sky {
    position: relative;
    width: min(100%, 30rem);
    height: clamp(11rem, 36svh, 20rem);
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-radius: 1.2rem 0.9rem 1.1rem 1rem;
    background: linear-gradient(#a9d5f2, #e4f2f8 72%);
    box-shadow: var(--play-shadow);
  }
  :global(html.dark) .sky {
    background: linear-gradient(#1c3a63, #35608f 78%);
  }
  .ground {
    position: absolute;
    inset-block-end: -1.6rem;
    inset-inline: -10%;
    height: 3.2rem;
    border-top: 2px solid var(--play-line);
    border-radius: 50%;
    background: #7fc08f;
  }
  .cloud {
    position: absolute;
    width: 4.6rem;
    height: 1.4rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.8);
    box-shadow: 1.1rem -0.55rem 0 -0.1rem rgba(255, 255, 255, 0.8);
    animation: cloud-drift 16s ease-in-out infinite alternate;
  }
  .cloud.a {
    inset-block-start: 18%;
    inset-inline-start: 8%;
  }
  .cloud.b {
    inset-block-start: 42%;
    inset-inline-end: 9%;
    scale: 0.75;
    animation-duration: 21s;
  }
  .ride {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline: 0;
    display: grid;
    justify-items: center;
    translate: 0 calc(var(--wrong) * 0.28rem);
    transition: translate 0.7s var(--ease-spring);
    animation: ride-in 0.6s var(--ease-out);
  }
  .ride.won {
    animation: ride-away 1.7s 0.2s ease-in forwards;
  }
  .ride.lost {
    translate: 0 3rem;
  }
  .balloons {
    position: relative;
    width: 11rem;
    height: clamp(4.6rem, 13svh, 7rem);
  }
  .balloon {
    --lean: calc((var(--at) - 2.5) * 11deg);
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 50%;
    width: 2px;
    height: 100%;
    background: var(--play-line);
    transform-origin: bottom center;
    rotate: var(--lean);
    transition:
      opacity 0.2s ease,
      scale 0.2s ease;
  }
  .balloon::before {
    position: absolute;
    inset-block-start: -0.3rem;
    inset-inline-start: calc(-1.1rem + 1px);
    width: 2.2rem;
    height: 2.65rem;
    border: 2px solid var(--play-line);
    border-radius: 50% 50% 48% 48% / 46% 46% 54% 54%;
    background: radial-gradient(circle at 32% 26%, rgba(255, 255, 255, 0.75) 0 12%, transparent 14%), var(--colour);
    content: '';
    animation: balloon-sway 3.4s calc(var(--at) * -0.6s) ease-in-out infinite alternate;
  }
  .balloon:nth-child(even)::before {
    inset-block-start: 0.75rem;
  }
  .balloon.popped {
    opacity: 0;
    scale: 1.25;
  }
  .basket {
    position: relative;
    display: grid;
    justify-items: center;
    width: 4.4rem;
  }
  .cat {
    display: block;
    width: 3.5rem;
    margin-block-end: -1.35rem;
  }
  .cat :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .basket::after {
    position: relative;
    width: 100%;
    height: 1.7rem;
    border: 2px solid var(--play-line);
    border-radius: 0.3rem 0.3rem 1rem 1rem;
    background:
      repeating-linear-gradient(45deg, rgba(23, 42, 69, 0.16) 0 3px, transparent 3px 8px),
      repeating-linear-gradient(-45deg, rgba(23, 42, 69, 0.16) 0 3px, transparent 3px 8px), #c98f4e;
    content: '';
  }
  .slots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.35rem;
    margin: 0.2rem 0 0;
  }
  .slot {
    display: grid;
    place-items: center;
    width: clamp(1.9rem, 8.5vw, 2.5rem);
    height: clamp(2.3rem, 10vw, 2.9rem);
    border-bottom: 4px solid var(--text);
    font-family: var(--font-display);
    font-size: 1.7rem;
    line-height: 1;
  }
  .slot span {
    animation: slot-in 0.35s var(--ease-spring);
  }
  .slot.found {
    border-color: var(--go);
  }
  .slot.missed {
    border-color: var(--no);
    color: var(--no);
  }
  .below {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 3.4rem;
  }
  .keys {
    width: min(100%, 34rem);
  }
  @keyframes ride-in {
    from {
      translate: 0 -12rem;
    }
  }
  @keyframes ride-away {
    30% {
      translate: 0 0.6rem;
    }
    100% {
      translate: 0 -20rem;
    }
  }
  @keyframes balloon-sway {
    from {
      rotate: -5deg;
    }
    to {
      rotate: 5deg;
    }
  }
  @keyframes cloud-drift {
    to {
      translate: 1.6rem 0;
    }
  }
  @keyframes slot-in {
    from {
      opacity: 0;
      translate: 0 0.7rem;
      scale: 0.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cloud,
    .ride,
    .ride.won,
    .balloon::before,
    .slot span {
      animation: none;
    }
    .ride {
      transition: none;
    }
  }
</style>
