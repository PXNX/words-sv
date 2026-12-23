<!--
  Ten scrambled words. Tap the letters into place (or type them); a full row is checked at once, and
  right words in a row are worth more. Skipping costs the row.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { wordDefinitions } from '#lib/data/vocabulary.js';
  import { anagramRace } from '../raceContent.js';
  import { anagramPoints, finishBonus } from '../raceRules.js';
  import type { RaceProps } from './race.js';
  import WordReveal from './WordReveal.svelte';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import IconUndo from '~icons/material-symbols/undo-rounded';
  import IconSkip from '~icons/material-symbols/skip-next-rounded';

  let { vocabulary, language, seed, left, live, onreport }: RaceProps = $props();

  const words = untrack(() => anagramRace(vocabulary, seed)) ?? [];
  let index = $state(0);
  /** Positions in the scrambled letters, in the order they were picked. */
  let picked = $state<number[]>([]);
  let score = $state(0);
  let combo = $state(0);
  let solved = $state(0);
  let answered = $state<'right' | 'wrong' | null>(null);
  let wrong = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  const locale = $derived({ locale: settings.interfaceLocale });
  const current = $derived(words[Math.min(index, words.length - 1)]!);
  const answer = $derived(picked.map((at) => current.letters[at]!));
  const open = $derived(live && answered === null && !wrong);
  const definition = $derived(wordDefinitions[language][current.word] ?? '');

  function report(done = false) {
    onreport({ score, progress: (index + (answered ? 1 : 0)) / words.length, detail: [solved], done });
  }

  function settle(right: boolean) {
    answered = right ? 'right' : 'wrong';
    const last = index + 1 >= words.length;
    if (right) {
      combo += 1;
      solved += 1;
      score += anagramPoints(combo) + (last ? finishBonus(left()) : 0);
      playSuccessSound(settings.sound, 'vocab');
      haptic('success');
    } else combo = 0;
    logAnswer(language, 'anagram', `ANAGRAM:${current.word}`, right, { level: vocabulary.level });
    report(last);
    if (last) return;
    timer = setTimeout(
      () => {
        index += 1;
        picked = [];
        answered = null;
      },
      right ? 900 : 1900,
    );
  }

  function pick(at: number) {
    if (!open || picked.includes(at)) return;
    haptic('tap');
    picked = [...picked, at];
    if (picked.length < current.letters.length) return;
    if (picked.map((place) => current.letters[place]).join('') === current.word) return settle(true);
    wrong = true;
    playErrorSound(settings.sound, 'vocab');
    timer = setTimeout(() => {
      wrong = false;
      picked = [];
    }, 480);
  }
  function back(position = picked.length - 1) {
    if (open) picked = picked.filter((_, at) => at !== position);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target))
      return;
    if (event.key === 'Backspace') {
      event.preventDefault();
      back();
      return;
    }
    if ([...event.key].length !== 1) return;
    const letter = event.key.toLocaleUpperCase();
    const at = current.letters.findIndex((entry, place) => entry === letter && !picked.includes(place));
    if (at < 0) return;
    event.preventDefault();
    pick(at);
  }
</script>

<svelte:window {onkeydown} />

{#if words.length > 0}
  <div class="anagram-race">
    <div class="head">
      <span class="step">{m.room_step({ current: num(index + 1), total: num(words.length) }, locale)}</span>
      {#if combo >= 2}{#key combo}<span class="combo"
            ><IconFire aria-hidden="true" />{m.game_combo({ count: num(combo) }, locale)}</span
          >{/key}{/if}
    </div>
    <!-- The meaning is the clue: the race is about knowing the word, not only about juggling letters. -->
    <p class="clue" lang={language} dir={scriptDirection(language)}>{definition}</p>
    {#key index}
      <div
        class="slots"
        class:wrong
        class:right={answered === 'right'}
        lang={language}
        dir={scriptDirection(language)}
        style:--count={current.letters.length}
      >
        {#each current.letters as _, at (at)}
          {@const letter = answer[at]}
          <button class="slot" type="button" disabled={!letter || !open} onclick={() => back(at)}
            >{#if letter}<span class="tile placed" style:--at={at}>{letter}</span>{/if}</button
          >
        {/each}
      </div>
      <div class="below">
        {#if answered}<WordReveal word={current.word} {language} right={answered === 'right'} />{/if}
      </div>
      <div class="rack" lang={language} dir={scriptDirection(language)}>
        {#each current.letters as letter, at (at)}
          <button
            class="tile"
            class:used={picked.includes(at)}
            style:--at={at}
            type="button"
            disabled={!open || picked.includes(at)}
            onclick={() => pick(at)}>{letter}</button
          >
        {/each}
      </div>
    {/key}
    <div class="tools">
      <button class="btn-play btn-play-sm" type="button" disabled={!open || picked.length === 0} onclick={() => back()}
        ><IconUndo aria-hidden="true" />{m.wordle_delete({}, locale)}</button
      >
      <button class="btn-play btn-play-sm" type="button" disabled={!open} onclick={() => settle(false)}
        ><IconSkip aria-hidden="true" />{m.room_skip({}, locale)}</button
      >
    </div>
  </div>
{/if}

<style>
  .anagram-race {
    display: grid;
    justify-items: center;
    align-content: space-evenly;
    gap: 0.8rem;
    width: min(100%, 34rem);
    margin-inline: auto;
    padding-block-start: 0.4rem;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 1.8rem;
  }
  .step {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .combo {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.15rem 0.6rem;
    border: 2px solid var(--ink);
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
    font-size: var(--text-xs);
    font-weight: 900;
    animation: play-pop 0.35s var(--ease-spring);
  }
  .clue {
    min-height: 2.6em;
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.3rem, 5.8vw, 1.7rem);
    line-height: 1.25;
    text-align: center;
    text-wrap: balance;
  }
  .slots,
  .rack {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
  }
  .slot,
  .tile {
    display: grid;
    place-items: center;
    width: clamp(2.35rem, calc((min(100vw, 34rem) - 5.2rem) / var(--count, 6)), 4.1rem);
    aspect-ratio: 1 / 1.12;
    padding: 0;
    border-radius: 0.7rem 0.5rem 0.65rem 0.55rem;
  }
  .slot {
    border: 2px dashed color-mix(in oklch, var(--text) 45%, transparent);
    background: color-mix(in oklch, var(--text) 5%, transparent);
  }
  .tile {
    width: clamp(2.7rem, 14.5vw, 4.1rem);
    border: 2px solid var(--play-line);
    background: #fff3cf;
    box-shadow: 0 4px 0 var(--play-line);
    color: #172a45;
    font-family: var(--font-display);
    font-size: 1.7rem;
    line-height: 1;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      translate 0.12s var(--ease-out),
      box-shadow 0.12s ease,
      opacity 0.15s ease;
    animation: tile-deal 0.35s calc(var(--at) * 35ms) var(--ease-spring) backwards;
  }
  .rack .tile:nth-child(3n + 1) {
    rotate: -2.5deg;
  }
  .rack .tile:nth-child(3n) {
    rotate: 2deg;
  }
  .tile:active:not(:disabled) {
    translate: 0 4px;
    box-shadow: 0 0 0 var(--play-line);
  }
  .tile.used {
    opacity: 0.16;
    box-shadow: none;
  }
  .tile.placed {
    width: 100%;
    height: 100%;
    box-shadow: 0 2px 0 var(--play-line);
    animation: play-pop 0.2s var(--ease-spring);
  }
  .slots.right .tile {
    background: var(--go);
    color: #fffdf7;
    animation: tile-hop 0.45s calc(var(--at) * 45ms) var(--ease-out);
  }
  .slots.wrong {
    animation: learn-shake 0.42s ease;
  }
  .slots.wrong .tile {
    background: var(--no);
    color: #fffdf7;
  }
  .below {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 3.6rem;
  }
  .tools {
    display: flex;
    gap: 0.6rem;
    margin-block-start: 0.4rem;
  }
  @keyframes tile-deal {
    from {
      opacity: 0;
      translate: 0 1.6rem;
      scale: 0.5;
    }
  }
  @keyframes tile-hop {
    40% {
      translate: 0 -0.7rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tile,
    .tile.placed,
    .combo,
    .slots.right .tile,
    .slots.wrong {
      animation: none;
    }
  }
</style>
