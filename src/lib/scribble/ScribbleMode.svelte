<!--
  Scribble: draw a word, guess a drawing. Three ways to play:
  - Lilith draws: she sketches a word's picture stroke by stroke; the sooner the learner picks the
    right word, the more points.
  - Draw for a friend: pick one of three words, draw it, hand the phone over; the friend picks
    the word from four.
  - In a Telegram group (opened from the bot's Scribble game with a session): live, with turns,
    see GroupScribble.svelte.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { groupGame } from '#lib/games/groupGame.svelte.js';
  import { pictureFor, pictureTranslations } from '#lib/learn/pictures.js';
  import { spokenWord, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import DrawPad from './DrawPad.svelte';
  import LilithSketch from './LilithSketch.svelte';
  import ScribbleInvite from './ScribbleInvite.svelte';
  import GroupScribble from './GroupScribble.svelte';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import {
    answerOptions,
    checkGuess,
    DIFFICULTIES,
    drawableWords,
    pickDifficulty,
    pickWords,
    roundPoints,
    roundTiming,
    tracksScribblePractice,
    type Difficulty,
    type ScribbleSpeed,
    type ScribbleTime,
  } from './scribble';
  import { radioStep } from '#lib/learn/choiceNav.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { isModalOpen } from '#lib/app/modal.js';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconCross from '~icons/material-symbols/close-rounded';
  import IconTimer from '~icons/material-symbols/timer-rounded';
  import IconShuffle from '~icons/material-symbols/shuffle-rounded';
  import IconGroups from '~icons/material-symbols/groups-rounded';
  import IconBrush from '~icons/material-symbols/brush-rounded';
  import IconVisibility from '~icons/material-symbols/visibility-rounded';
  import IconArrowBack from '~icons/material-symbols/arrow-back-rounded';

  let { pools, language }: { pools: string[][]; language: string } = $props();

  type View = 'menu' | 'guess' | 'choose' | 'draw' | 'pass' | 'friend';
  const locale = $derived({ locale: settings.interfaceLocale });
  // What the game says about a round is heard in the language being learnt, not the app's language.
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const lang = $derived(language as Language);
  const inGroup = $derived(groupGame.session?.game === 'scribble');

  // Concrete words with a picture: nouns of the learner's level first, then of every level.
  const words = $derived.by(() => {
    const nouns = (pool: string[]) =>
      pool.filter((word) => (wordMetadata[lang]?.[word] as { type?: string } | undefined)?.type !== 'verb');
    const [first = [], ...rest] = pools;
    const level = drawableWords(language, nouns(first));
    return level.length >= 12 ? level : drawableWords(language, nouns([...first, ...rest.flat()]));
  });

  let view = $state<View>('menu');
  let target = $state('');
  let options = $state<string[]>([]);
  let choices = $state<string[]>([]);
  let picked = $state<string | null>(null);
  let score = $state(0);
  let difficulty = $state<Difficulty>('easy');
  let timeLeft = $state(0);
  let timedOut = $state(false);
  let lastPoints = $state(0);
  let typed = $state('');
  let hint = $state<'close' | 'wrong' | ''>('');
  let timer: ReturnType<typeof setInterval> | undefined;
  // Spell the answer instead of picking it from four: remembered on this device.
  const SPELL_KEY = 'wordcircle-scribble-spell';
  let spell = $state(readSpell());
  function readSpell() {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(SPELL_KEY) === '1';
    } catch {
      return false;
    }
  }
  function setSpell(value: boolean) {
    spell = value;
    try {
      localStorage.setItem(SPELL_KEY, value ? '1' : '0');
    } catch {
      /* not remembered, still on for now */
    }
  }
  // How long a round lasts and how fast Lilith draws: remembered on this device.
  const TIME_KEY = 'wordcircle-scribble-time';
  const SPEED_KEY = 'wordcircle-scribble-speed';
  const TIME_VALUES: readonly ScribbleTime[] = ['short', 'normal', 'long'];
  const SPEED_VALUES: readonly ScribbleSpeed[] = ['slow', 'normal', 'fast'];
  let timeChoice = $state<ScribbleTime>(readChoice(TIME_KEY, TIME_VALUES, 'normal'));
  let speedChoice = $state<ScribbleSpeed>(readChoice(SPEED_KEY, SPEED_VALUES, 'normal'));
  function readChoice<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
    try {
      const value = typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
      return allowed.includes(value as T) ? (value as T) : fallback;
    } catch {
      return fallback;
    }
  }

  // A choice row behaves like a native radio group: arrows move the choice and the focus.
  function onChoiceKeydown<T extends string>(
    event: KeyboardEvent,
    values: readonly T[],
    value: T,
    apply: (next: T) => void,
  ) {
    const next = radioStep(values.indexOf(value), event.key, values.length, document.documentElement.dir === 'rtl');
    if (next === null) return;
    event.preventDefault();
    const target = values[next];
    if (target === undefined) return;
    apply(target);
    const row = (event.currentTarget as HTMLElement).closest('[role="radiogroup"]');
    void Promise.resolve().then(() => row?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus());
  }

  function remember(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* not remembered, still used for now */
    }
  }
  let rounds = $state(0);
  // Drawings guessed in a row; each one sounds a note higher.
  let combo = $state(0);
  let drawing = $state('');
  let lines = $state(0);
  let pad = $state<DrawPad>();

  const finished = $derived(picked !== null);
  const right = $derived(picked === target);
  // Only for the HUD: the drawer already knows the word, so its length is no extra hint there.
  const wordLetters = $derived(Array.from(target).filter((letter) => letter !== ' ').length);
  const rule = $derived(DIFFICULTIES[difficulty]);
  const timing = $derived(roundTiming(rule, timeChoice, speedChoice));
  const difficultyLabel = $derived(
    difficulty === 'easy'
      ? m.scribble_easy({}, locale)
      : difficulty === 'medium'
        ? m.scribble_medium({}, locale)
        : m.scribble_hard({}, locale),
  );
  const display = (word: string) => spokenWord(lang, word);

  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = undefined;
  }
  $effect(() => stopTimer);

  function resetAnswer() {
    picked = null;
    typed = '';
    hint = '';
    timedOut = false;
    lastPoints = 0;
  }

  function startGuessing() {
    stopTimer();
    target = pickWords(words, 1)[0] ?? '';
    options = answerOptions(target, words, language);
    difficulty = pickDifficulty();
    resetAnswer();
    view = 'guess';
    timeLeft = roundTiming(DIFFICULTIES[difficulty], timeChoice, speedChoice).seconds;
    const ends = Date.now() + timeLeft * 1000;
    timer = setInterval(() => {
      timeLeft = Math.max(0, (ends - Date.now()) / 1000);
      if (timeLeft > 0) return;
      timedOut = true;
      finishGuess('');
    }, 200);
  }

  /** Ends Lilith's round: `word` is the answer given ('' for a wrong spelling or no answer in time). */
  function finishGuess(word: string) {
    if (finished) return;
    stopTimer();
    picked = word;
    rounds += 1;
    const right = word === target;
    // Only Lilith's rounds count as language practice; friend and group rounds depend on other players.
    if (tracksScribblePractice(view) && target) {
      logAnswer(lang, 'scribble', `SCRIBBLE:${target}`, right, { level: settings.vocabularyLevel });
      if (!right) recordMissedWord(lang, target);
    }
    if (right) {
      lastPoints = roundPoints(difficulty, timeLeft / timing.seconds);
      score += lastPoints;
      combo += 1;
      playComboSound(settings.sound, combo + 1);
      haptic('win');
    } else {
      combo = 0;
      playErrorSound(settings.sound, 'vocab');
      haptic('tap');
    }
  }

  /** A spelled answer: right ends the round, close or wrong lets the learner try again while time is left. */
  function submitSpelling(onRight: (word: string) => void) {
    if (finished || !typed.trim()) return;
    const result = checkGuess(typed, answersFor(target));
    if (result === 'right') {
      hint = '';
      onRight(target);
      return;
    }
    hint = result === 'close' ? 'close' : 'wrong';
    typed = '';
    playErrorSound(settings.sound, 'vocab');
    haptic('tap');
  }

  function startDrawing() {
    stopTimer();
    choices = pickWords(words, 3);
    target = '';
    // The previous round's answer list must not answer for this one.
    options = [];
    lines = 0;
    resetAnswer();
    view = 'choose';
  }

  function choose(word: string) {
    target = word;
    view = 'draw';
  }

  function finishDrawing() {
    drawing = pad?.exportImage() ?? '';
    options = answerOptions(target, words, language);
    resetAnswer();
    view = 'pass';
  }

  // Drawing for a friend is not logged as language practice: their drawing decides the guess.
  function friendGuess(word: string) {
    if (finished) return;
    picked = word;
    hint = '';
    if (word === target) {
      playSuccessSound(settings.sound, 'wordle');
      haptic('win');
    } else playErrorSound(settings.sound, 'vocab');
  }

  /** Every way the group may name the word: as written, with its article, and in German or English. */
  function answersFor(word: string): string[] {
    return [...new Set([word, display(word), ...pictureTranslations(language, word)])];
  }

  // On a desktop the numbered options answer by number (1-4), like the other quizzes. Only the
  // views that actually show numbered buttons take part: the 'choose' grid has none.
  function handleOptionsKeydown(event: KeyboardEvent) {
    if (
      isModalOpen() ||
      finished ||
      spell ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      isTypingTarget(event.target)
    )
      return;
    if (view !== 'guess' && view !== 'friend') return;
    const action = quizKeyAction(event.key, { choices: options.length, answer: null });
    if (action?.type !== 'choose') return;
    const option = options[action.index];
    if (option === undefined) return;
    event.preventDefault();
    if (view === 'guess') finishGuess(option);
    else friendGuess(option);
  }
</script>

{#snippet optionButtons(onpick: (word: string) => void)}
  <div class="scribble-options">
    {#each options as option, index (option)}
      {@const isRight = finished && option === target}
      {@const isWrong = finished && option === picked && option !== target}
      <button
        type="button"
        class="btn-play scribble-option"
        class:right={isRight}
        class:wrong={isWrong}
        disabled={finished}
        onclick={() => onpick(option)}
      >
        <span class="scribble-option-index" aria-hidden="true">{index + 1}</span>
        {display(option)}{#if isRight}<IconCheck
            aria-label={m.scribble_mark_right({}, learn)}
          />{:else if isWrong}<IconCross aria-label={m.scribble_mark_wrong({}, learn)} />{/if}
      </button>
    {/each}
    <p class="scribble-keys" aria-hidden="true">{m.scribble_keys({ count: options.length }, locale)}</p>
  </div>
{/snippet}

{#snippet spellForm(onright: (word: string) => void)}
  <form
    class="scribble-spell"
    onsubmit={(event) => {
      event.preventDefault();
      submitSpelling(onright);
    }}
  >
    <!-- svelte-ignore a11y_autofocus -->
    <input
      type="text"
      bind:value={typed}
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      autofocus
      aria-label={m.scribble_spell_label({}, locale)}
      placeholder={m.scribble_spell_placeholder({}, locale)}
      class:close={hint === 'close'}
      class:shake={hint === 'wrong'}
    />
    <button type="submit" class="btn-play btn-play-ink" disabled={!typed.trim()}
      >{m.scribble_spell_submit({}, locale)}</button
    >
  </form>
{/snippet}

<svelte:window onkeydown={handleOptionsKeydown} />

<section class="scribble" aria-labelledby="scribble-title">
  <header class="scribble-head flex items-center gap-[.6rem] w-[min(100%,40rem)] mx-auto">
    {#if view !== 'menu' && !inGroup}<button
        type="button"
        class="scribble-back"
        onclick={() => (view = 'menu')}
        aria-label={m.scribble_back({}, locale)}><IconArrowBack aria-hidden="true" class="rtl:rotate-180" /></button
      >{/if}
    <h1 id="scribble-title">{m.scribble_title({}, locale)}</h1>
    {#if view === 'guess'}<span class="scribble-score" aria-live="polite"
        >{m.scribble_score({ score: num(score) }, learn)}</span
      >{/if}
    {#if !inGroup}<ScribbleInvite />{/if}
  </header>

  {#if words.length < 4}
    <p class="scribble-note scribble-empty note-play">{m.scribble_unavailable({}, locale)}</p>
  {:else if inGroup}
    <div class="scribble-play scribble-group"><GroupScribble {words} {language} /></div>
  {:else if view === 'menu'}
    <div class="scribble-play scribble-menu">
      <div class="scribble-menu-cards grid gap-[.85rem]">
        <button type="button" class="scribble-card panel-play" onclick={startGuessing}>
          <span class="scribble-card-icon" aria-hidden="true"><IconVisibility /></span>
          <strong>{m.scribble_mode_guess({}, locale)}</strong>
          <small>{m.scribble_mode_guess_text({}, locale)}</small>
        </button>
        <button type="button" class="scribble-card panel-play" onclick={startDrawing}>
          <span class="scribble-card-icon" aria-hidden="true"><IconBrush /></span>
          <strong>{m.scribble_mode_draw({}, locale)}</strong>
          <small>{m.scribble_mode_draw_text({}, locale)}</small>
        </button>
        <a class="scribble-card scribble-card-live panel-play" href="/play?game=scribble">
          <span class="scribble-card-icon" aria-hidden="true"><IconGroups /></span>
          <strong>{m.room_title({}, locale)}</strong>
          <small>{m.room_hint_scribble({}, locale)}</small>
        </a>
      </div>
      <div class="scribble-settings">
        <div
          class="scribble-choice-row flex flex-wrap items-center gap-[.35rem]"
          role="radiogroup"
          aria-label={m.scribble_time_setting({}, locale)}
        >
          <span>{m.scribble_time_setting({}, locale)}</span>
          {#each TIME_VALUES as value (value)}
            <button
              type="button"
              role="radio"
              aria-checked={timeChoice === value}
              tabindex={timeChoice === value ? 0 : -1}
              onclick={() => {
                timeChoice = value;
                remember(TIME_KEY, value);
              }}
              onkeydown={(event) =>
                onChoiceKeydown(event, TIME_VALUES, value, (next) => {
                  timeChoice = next;
                  remember(TIME_KEY, next);
                })}
              >{value === 'short'
                ? m.scribble_time_short({}, locale)
                : value === 'normal'
                  ? m.scribble_time_normal({}, locale)
                  : m.scribble_time_long({}, locale)}</button
            >
          {/each}
        </div>
        <div
          class="scribble-choice-row flex flex-wrap items-center gap-[.35rem]"
          role="radiogroup"
          aria-label={m.scribble_speed_setting({}, locale)}
        >
          <span>{m.scribble_speed_setting({}, locale)}</span>
          {#each SPEED_VALUES as value (value)}
            <button
              type="button"
              role="radio"
              aria-checked={speedChoice === value}
              tabindex={speedChoice === value ? 0 : -1}
              onclick={() => {
                speedChoice = value;
                remember(SPEED_KEY, value);
              }}
              onkeydown={(event) =>
                onChoiceKeydown(event, SPEED_VALUES, value, (next) => {
                  speedChoice = next;
                  remember(SPEED_KEY, next);
                })}
              >{value === 'slow'
                ? m.scribble_speed_slow({}, locale)
                : value === 'normal'
                  ? m.scribble_speed_normal({}, locale)
                  : m.scribble_speed_fast({}, locale)}</button
            >
          {/each}
        </div>
        <label class="scribble-setting flex items-center gap-[.7rem] py-[.15rem] px-0 cursor-pointer"
          ><input
            type="checkbox"
            class="toggle toggle-sm toggle-primary"
            checked={spell}
            onchange={(event) => setSpell((event.currentTarget as HTMLInputElement).checked)}
          /><span
            ><strong>{m.scribble_spell({}, locale)}</strong><small>{m.scribble_spell_hint({}, locale)}</small></span
          ></label
        >
      </div>
      <p class="scribble-note">{m.scribble_group_hint({}, locale)}</p>
    </div>
  {:else if view === 'guess'}
    <div class="scribble-play scribble-round-stage" class:good={finished && right} class:bad={finished && !right}>
      <!-- The round label is pinned to the easel, like a card above a painting. -->
      <div class="scribble-label relative flex flex-wrap items-center gap-[.45rem] pt-[.6rem] px-[.8rem] pb-[.6rem]">
        <span class="scribble-pin" aria-hidden="true"></span>
        <span class="scribble-level {difficulty}"
          >{difficultyLabel}{#if rule.multiplier > 1}
            ×{num(rule.multiplier)}{/if}</span
        >
        <span class="scribble-time" class:low={timeLeft <= 5 && !finished}
          ><IconTimer aria-hidden="true" />{num(Math.ceil(timeLeft))}</span
        >
        {#if combo > 1}
          {#key combo}<span class="scribble-chip scribble-combo" aria-live="polite"
              ><IconFire aria-hidden="true" />{m.game_combo({ count: num(combo) }, locale)}</span
            >{/key}
        {:else if rounds > 1}<span class="scribble-chip">{m.scribble_rounds({ count: num(rounds) }, learn)}</span>{/if}
      </div>
      <div
        class="scribble-timer"
        role="progressbar"
        aria-label={m.scribble_time_left({}, locale)}
        aria-valuemin={0}
        aria-valuemax={timing.seconds}
        aria-valuenow={Math.ceil(timeLeft)}
      >
        <i style:width="{(timeLeft / timing.seconds) * 100}%" class:low={timeLeft <= 5}></i><span
          class="scribble-timer-ticks"
          aria-hidden="true"
        ></span>
      </div>

      <div class="scribble-guess-grid">
        <div class="scribble-easel">
          <span class="scribble-easel-clip" aria-hidden="true"></span>
          {#key target}<LilithSketch
              emoji={pictureFor(language, target) ?? '?'}
              {rule}
              duration={timing.drawMs}
              reveal={finished}
              label={m.scribble_sketch_label({}, locale)}
            />{/key}
          {#if finished}<span class="scribble-stamp" class:right aria-hidden="true"
              >{#if right}<IconCheck />{:else}<IconCross />{/if}</span
            >{/if}
        </div>

        <div class="scribble-answer grid gap-[.7rem] content-start">
          {#if finished}
            <div
              class="scribble-result panel-play relative grid justify-items-center gap-[.5rem] pt-[1.1rem] px-4 pb-4 text-center"
              role="status"
            >
              <ConfettiBurst active={right} />
              <span class="scribble-result-mark" class:right aria-hidden="true"
                >{#if right}<IconCheck />{:else}<IconCross />{/if}</span
              >
              <p class="scribble-result-text">
                {right
                  ? m.scribble_right({ points: num(lastPoints) }, learn)
                  : timedOut
                    ? m.scribble_timeout({ word: display(target) }, learn)
                    : m.scribble_wrong({ word: display(target) }, learn)}
              </p>
              {#if right}<p class="scribble-result-word">{display(target)}</p>{/if}
              <button type="button" class="btn-play btn-play-ink" onclick={startGuessing}
                >{m.scribble_next({}, locale)}</button
              >
            </div>
          {:else}
            <p class="scribble-prompt" aria-live="polite">
              {hint === 'close'
                ? m.scribble_close({}, learn)
                : hint === 'wrong'
                  ? m.scribble_try_again({}, learn)
                  : m.scribble_guess_prompt({}, learn)}
            </p>
            {#if spell}{@render spellForm(finishGuess)}{:else}{@render optionButtons(finishGuess)}{/if}
          {/if}
        </div>
      </div>
    </div>
  {:else if view === 'choose'}
    <div class="scribble-play scribble-choose">
      <p class="scribble-prompt">{m.scribble_choose({}, learn)}</p>
      <div class="scribble-options scribble-choice-grid">
        {#each choices as choice (choice)}
          <button type="button" class="btn-play scribble-choice" onclick={() => choose(choice)}
            ><span aria-hidden="true">{pictureFor(language, choice)}</span>{display(choice)}</button
          >
        {/each}
      </div>
      <button type="button" class="scribble-reroll" onclick={() => (choices = pickWords(words, 3))}
        ><IconShuffle aria-hidden="true" />{m.scribble_other_words({}, locale)}</button
      >
    </div>
  {:else if view === 'draw'}
    <div class="scribble-play scribble-draw-stage">
      <div class="scribble-word-label">
        <span class="scribble-pin" aria-hidden="true"></span>
        <p>{m.scribble_draw_prompt({ word: display(target) }, learn)}</p>
        <span class="scribble-chip">{m.scribble_live_letters({ count: num(wordLetters) }, learn)}</span>
      </div>
      <DrawPad bind:this={pad} onchange={(count) => (lines = count)} />
      <button
        type="button"
        class="btn-play btn-play-ink scribble-done justify-self-center min-w-36"
        disabled={lines === 0}
        onclick={finishDrawing}>{m.scribble_done({}, locale)}</button
      >
    </div>
  {:else if view === 'pass'}
    <div class="scribble-play scribble-pass">
      <div class="scribble-pass-card panel-play">
        <span class="scribble-pass-icon" aria-hidden="true"><IconVisibility /></span>
        <p class="scribble-prompt">{m.scribble_pass({}, learn)}</p>
        <button type="button" class="btn-play btn-play-ink" onclick={() => (view = 'friend')}
          >{m.scribble_pass_ready({}, locale)}</button
        >
      </div>
    </div>
  {:else if view === 'friend'}
    <div class="scribble-play scribble-friend-stage" class:good={finished && right} class:bad={finished && !right}>
      <div class="scribble-drawing-frame">
        <img class="scribble-drawing" src={drawing} alt={m.scribble_drawing_alt({}, locale)} />
        <span class="scribble-tape tape-a" aria-hidden="true"></span>
        <span class="scribble-tape tape-b" aria-hidden="true"></span>
      </div>
      {#if finished}
        <div
          class="scribble-result panel-play relative grid justify-items-center gap-[.5rem] pt-[1.1rem] px-4 pb-4 text-center"
          role="status"
        >
          <ConfettiBurst active={right} />
          <span class="scribble-result-mark" class:right aria-hidden="true"
            >{#if right}<IconCheck />{:else}<IconCross />{/if}</span
          >
          <p class="scribble-result-text">
            {right ? m.scribble_friend_right({}, learn) : m.scribble_wrong({ word: display(target) }, learn)}
          </p>
          {#if right}<p class="scribble-result-word">{display(target)}</p>{/if}
          <button type="button" class="btn-play btn-play-ink" onclick={startDrawing}
            >{m.scribble_swap({}, locale)}</button
          >
        </div>
      {:else}
        <p class="scribble-prompt" aria-live="polite">
          {hint === 'close'
            ? m.scribble_close({}, learn)
            : hint === 'wrong'
              ? m.scribble_try_again({}, learn)
              : m.scribble_friend_prompt({}, learn)}
        </p>
        {#if spell}
          {@render spellForm(friendGuess)}
          <button type="button" class="scribble-reroll" onclick={() => friendGuess('')}
            >{m.scribble_give_up({}, locale)}</button
          >
        {:else}
          {@render optionButtons(friendGuess)}
        {/if}
      {/if}
    </div>
  {/if}
</section>

<style>
  /* ---- the page -----------------------------------------------------------------------------
     Everything readable sits in one narrow column, so the page can grow to a desktop width without
     stretching the play panel. */
  .scribble {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-rows: auto minmax(min-content, 1fr);
    gap: var(--layout-gap);
    width: 100%;
    max-width: 64rem;
    /* The shell is a fixed-height, overflow:hidden flex column: fill it and scroll inside, so a
       short window can still reach the bottom of the draw pad and its Done button. */
    flex: 1;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    margin-inline: auto;
    padding-block: var(--mode-pad-top) var(--mode-pad-bottom);
    padding-inline: var(--layout-gutter);
  }
  .scribble-head,
  .scribble-play,
  .scribble-empty {
    position: relative;
    z-index: 1;
  }

  .scribble-head h1 {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.8rem, 5vw, 2.3rem);
    font-weight: 400;
    line-height: 1;
  }
  .scribble-head h1::after {
    content: '';
    display: block;
    width: 3.2rem;
    height: 0.3rem;
    margin-top: 0.3rem;
    border-radius: 999px;
    background: var(--skill-play);
    opacity: 0.75;
  }
  .scribble-back {
    display: grid;
    place-items: center;
    width: 2.3rem;
    height: 2.3rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    background: none;
    color: inherit;
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease,
      scale 0.15s var(--ease-spring, ease);
  }
  .scribble-back:active {
    scale: 0.92;
  }
  .scribble-back :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .scribble-score {
    padding: 0.2rem 0.6rem;
    border: 1.5px solid color-mix(in srgb, currentColor 30%, transparent);
    border-radius: 999px;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }

  /* ---- one column for the play, room for the studio around it -------------------------------- */
  .scribble-play {
    display: grid;
    gap: 0.85rem;
    width: min(100%, 40rem);
    min-width: 0;
    margin-inline: auto;
    align-content: safe center;
  }
  .scribble-menu {
    max-width: 34rem;
    align-content: start;
  }
  .scribble-group {
    width: min(100%, 40rem);
  }
  .scribble-empty {
    align-self: center;
    width: min(100%, 34rem);
    margin-inline: auto;
    padding: 1.2rem;
  }

  /* ---- menu: two index cards and a strip of settings --------------------------------------- */
  .scribble-menu {
    display: grid;
    gap: 0.9rem;
  }
  .scribble-card {
    position: relative;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.2rem 0.85rem;
    align-items: center;
    padding: 1rem 1.1rem;
    text-align: start;
    color: inherit;
    font: inherit;
    cursor: pointer;
    rotate: -1deg;
    transition:
      rotate 0.25s var(--play-ease, ease),
      translate 0.25s var(--play-ease, ease),
      scale 0.2s var(--play-ease, ease);
  }
  .scribble-card:nth-child(2) {
    rotate: 1deg;
  }
  @media (hover: hover) {
    .scribble-card:hover {
      rotate: 0deg;
      translate: -1px -2px;
    }
  }
  .scribble-card:active {
    rotate: 0deg;
    translate: 1px 1px;
    scale: 0.99;
  }
  .scribble-card::before {
    content: '';
    position: absolute;
    top: -0.45rem;
    inset-inline-start: 1.3rem;
    width: 2.4rem;
    height: 0.8rem;
    background: rgba(230, 165, 39, 0.5);
    box-shadow: inset 0 0 0 1px rgba(164, 94, 56, 0.25);
    transform: rotate(-4deg);
  }
  .scribble-card:nth-child(2)::before {
    inset-inline-start: auto;
    inset-inline-end: 1.3rem;
    transform: rotate(3deg);
  }
  .scribble-card-icon {
    grid-row: span 2;
    display: grid;
    place-items: center;
    width: 2.9rem;
    height: 2.9rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 52% 48% 46% 54% / 48% 54% 46% 52%;
    background: var(--skill-play);
    color: #fffdf7;
    box-shadow: 2px 2px 0 rgba(23, 42, 69, 0.25);
  }
  :global(html.dark) .scribble-card-icon {
    color: #172a45;
  }
  .scribble-card-icon :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }
  .scribble-card strong {
    font-size: 1.05rem;
    font-weight: 900;
  }
  .scribble-card small {
    font-weight: 700;
    opacity: 0.75;
  }

  .scribble-settings {
    display: grid;
    gap: 0.55rem;
    padding: 0.75rem 0.85rem;
    border: 1.5px dashed rgba(23, 42, 69, 0.28);
    border-radius: 1rem;
    background: color-mix(in srgb, #fffdf7 60%, transparent);
  }
  :global(html.dark) .scribble-settings {
    border-color: rgba(255, 253, 247, 0.24);
    background: rgba(255, 253, 247, 0.05);
  }
  .scribble-choice-row > span {
    flex: 1 1 100%;
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    opacity: 0.7;
  }
  .scribble-choice-row button {
    padding: 0.3rem 0.8rem;
    border: 2px solid currentColor;
    border-radius: 999px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.86rem;
    font-weight: 800;
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease,
      scale 0.15s var(--ease-spring, ease);
  }
  .scribble-choice-row button:active {
    scale: 0.94;
  }
  .scribble-choice-row button[aria-checked='true'] {
    background: var(--sun);
    color: #172a45;
    border-color: #172a45;
    box-shadow: 1.5px 1.5px 0 rgba(23, 42, 69, 0.25);
  }
  .scribble-setting span {
    display: grid;
    gap: 0.1rem;
  }
  .scribble-setting small {
    font-size: 0.82rem;
    font-weight: 700;
    opacity: 0.7;
  }

  /* ---- the pinned round label and the clock ------------------------------------------------- */
  .scribble-label {
    border: 2px solid var(--play-line, #172a45);
    border-radius: 0.5rem 0.7rem 0.55rem 0.8rem;
    background: #fffdf7;
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.18);
    rotate: -0.5deg;
  }
  :global(html.dark) .scribble-label {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.55);
  }
  .scribble-pin {
    position: absolute;
    top: -0.55rem;
    inset-inline: 0;
    width: 0.9rem;
    height: 0.9rem;
    margin-inline: auto;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #f6a1a1, #b54442 65%, #7d2422);
    box-shadow: 1px 2px 2px rgba(23, 42, 69, 0.3);
  }
  .scribble-pin::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    top: 60%;
    width: 2px;
    height: 0.35rem;
    margin-inline: auto;
    background: rgba(23, 42, 69, 0.4);
    transform: rotate(18deg);
  }
  .scribble-level {
    padding: 0.15rem 0.6rem;
    border: 1.5px solid currentColor;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    background: #d9efdd;
    color: #1f5a33;
  }
  .scribble-level.medium {
    background: #fbe9c4;
    color: #7a4f00;
  }
  .scribble-level.hard {
    background: #f6d5c9;
    color: #8a2c12;
  }
  .scribble-time {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    margin-inline-start: auto;
    font-size: 1.1rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .scribble-time :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .scribble-time.low {
    color: var(--no, #c4522e);
    animation: time-pulse 1s ease-in-out infinite;
  }
  .scribble-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.15rem 0.55rem;
    border: 1.5px solid rgba(23, 42, 69, 0.3);
    border-radius: 999px;
    background: rgba(255, 253, 247, 0.7);
    font-size: 0.75rem;
    font-weight: 800;
    white-space: nowrap;
  }
  :global(html.dark) .scribble-chip {
    border-color: rgba(255, 253, 247, 0.28);
    background: rgba(255, 253, 247, 0.08);
  }
  .scribble-combo {
    border-color: var(--sun);
    animation: play-pop 0.4s var(--ease-spring);
  }
  .scribble-combo :global(svg) {
    width: 1rem;
    height: 1rem;
  }

  .scribble-timer {
    position: relative;
    height: 0.6rem;
    border: 1.5px solid rgba(23, 42, 69, 0.4);
    border-radius: 999px;
    background: color-mix(in srgb, #fffdf7 70%, transparent);
    overflow: hidden;
  }
  :global(html.dark) .scribble-timer {
    border-color: rgba(255, 253, 247, 0.3);
    background: rgba(255, 253, 247, 0.08);
  }
  .scribble-timer i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--skill-play), var(--go, #34824d));
    transition:
      width 0.2s linear,
      background 0.3s ease;
  }
  .scribble-timer i.low {
    background: var(--no, #c4522e);
  }
  .scribble-timer-ticks {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
      90deg,
      transparent 0 calc(10% - 1px),
      rgba(23, 42, 69, 0.18) calc(10% - 1px) 10%
    );
    pointer-events: none;
  }

  /* ---- the easel: sketch, stamp and the answer beside it on a wide screen -------------------- */
  .scribble-guess-grid {
    display: grid;
    gap: 0.85rem;
    align-items: start;
  }
  @media (min-width: 44rem) {
    .scribble-guess-grid {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
  }
  .scribble-easel {
    position: relative;
    display: grid;
    justify-items: center;
    padding-top: 0.5rem;
  }
  .scribble-easel :global(.sketch-frame) {
    max-width: min(24rem, max(14rem, 40svh));
  }
  .scribble-easel::after {
    content: '';
    width: 72%;
    height: 0.45rem;
    margin-top: -0.05rem;
    border-radius: 0 0 0.25rem 0.25rem;
    background: linear-gradient(180deg, #d9b483, #b98a54);
    box-shadow: 0 3px 0 rgba(23, 42, 69, 0.14);
  }
  :global(html.dark) .scribble-easel::after {
    background: linear-gradient(180deg, #b98a54, #8a6238);
  }
  .scribble-easel-clip {
    position: absolute;
    top: -0.15rem;
    inset-inline: 0;
    z-index: 2;
    width: 1.1rem;
    height: 1.5rem;
    margin-inline: auto;
    border: 2px solid #172a45;
    border-radius: 0.2rem;
    background: linear-gradient(180deg, #e8c896, #c69a5e);
    transform: rotate(-2deg);
  }
  .scribble-stamp {
    position: absolute;
    inset-inline-end: 0.2rem;
    bottom: 1.1rem;
    z-index: 3;
    display: grid;
    place-items: center;
    width: 3.4rem;
    height: 3.4rem;
    border: 3px solid var(--no, #c4522e);
    border-radius: 50%;
    background: color-mix(in srgb, #fffdf7 72%, transparent);
    color: var(--no, #c4522e);
    transform: rotate(-12deg);
    animation: stamp-in 0.38s var(--ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)) both;
  }
  .scribble-stamp.right {
    border-color: var(--go, #34824d);
    color: var(--go, #34824d);
  }
  :global(html.dark) .scribble-stamp {
    background: rgba(23, 42, 69, 0.7);
  }
  .scribble-stamp :global(svg) {
    width: 1.9rem;
    height: 1.9rem;
  }
  @keyframes stamp-in {
    0% {
      opacity: 0;
      scale: 1.6;
      rotate: -22deg;
    }
    70% {
      opacity: 1;
      scale: 0.92;
    }
    100% {
      opacity: 1;
      scale: 1;
    }
  }

  .scribble-round-stage.bad,
  .scribble-friend-stage.bad {
    animation: stage-shake 0.4s ease;
  }
  @keyframes stage-shake {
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
  .scribble-round-stage.good .scribble-easel {
    filter: drop-shadow(0 0 1.2rem color-mix(in srgb, var(--go, #34824d) 40%, transparent));
  }

  .scribble-prompt {
    margin: 0;
    text-align: center;
    font-size: 1.05rem;
    font-weight: 800;
    line-height: 1.35;
  }

  /* ---- answer buttons: paper tiles with a number, and a clear right/wrong colour ------------ */
  .scribble-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }
  .scribble-option {
    position: relative;
    gap: 0.4rem;
    padding-inline: 0.8rem;
  }
  .scribble-option-index {
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    font-size: 0.72rem;
    font-weight: 900;
    opacity: 0.7;
  }
  @media (pointer: coarse) {
    .scribble-option-index {
      display: none;
    }
  }
  .scribble-options .right {
    background: var(--go, #34824d);
    color: #fffdf7;
    opacity: 1;
  }
  .scribble-options .wrong {
    background: var(--no, #c4522e);
    color: #fffdf7;
    opacity: 1;
  }
  .scribble-options .btn-play :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .scribble-keys {
    grid-column: 1 / -1;
    margin: 0;
    text-align: center;
    color: #5d6878;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  :global(html.dark) .scribble-keys {
    color: rgba(255, 253, 247, 0.72);
  }
  @media (pointer: coarse) {
    .scribble-keys {
      display: none;
    }
  }

  .scribble-choice-grid {
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  }
  .scribble-choice {
    gap: 0.45rem;
    min-height: 4rem;
  }
  .scribble-choice span {
    font-size: 1.5rem;
    line-height: 1;
  }
  .scribble-reroll {
    display: inline-flex;
    align-items: center;
    justify-self: center;
    gap: 0.3rem;
    padding: 0.3rem 0.6rem;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
    opacity: 0.8;
  }
  .scribble-reroll :global(svg) {
    width: 1.05rem;
    height: 1.05rem;
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .scribble-back {
      width: 2.75rem;
      height: 2.75rem;
    }
    .scribble-choice-row button,
    .scribble-reroll {
      min-height: 2.75rem;
      padding-inline: 0.85rem;
    }
    .scribble-spell input {
      min-height: 2.75rem;
    }
  }

  /* ---- drawing: the word label, the pad and the done button --------------------------------- */
  .scribble-draw-stage :global(.draw-frame) {
    max-width: min(30rem, max(14rem, 46svh));
  }
  .scribble-word-label {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.7rem 0.9rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 0.5rem 0.7rem 0.55rem 0.8rem;
    background: #fffdf7;
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.18);
    rotate: -0.5deg;
  }
  :global(html.dark) .scribble-word-label {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.55);
  }
  .scribble-word-label p {
    margin: 0;
    font-size: 1.08rem;
    font-weight: 900;
  }
  /* ---- pass the phone: a note tucked under the easel ---------------------------------------- */
  .scribble-pass {
    place-items: center;
    align-content: center;
  }
  .scribble-pass-card {
    display: grid;
    justify-items: center;
    gap: 0.9rem;
    width: 100%;
    padding: 1.3rem 1rem;
    text-align: center;
    rotate: -0.6deg;
  }
  .scribble-pass-icon {
    display: grid;
    place-items: center;
    width: 3.4rem;
    height: 3.4rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--skill-play) 22%, transparent);
    color: var(--skill-play);
  }
  .scribble-pass-icon :global(svg) {
    width: 1.8rem;
    height: 1.8rem;
  }

  /* ---- the friend's drawing and the result cards -------------------------------------------- */
  .scribble-drawing-frame {
    position: relative;
    justify-self: center;
    width: min(100%, 24rem);
    max-width: max(14rem, 40svh);
    padding: 0.7rem;
    border: 2px solid #172a45;
    border-radius: 1rem;
    background: linear-gradient(160deg, #f6efdf, #fffdf7 55%, #f0e6d3);
    box-shadow:
      4px 4px 0 #172a45,
      inset 0 0 0 3px rgba(255, 253, 247, 0.55);
    rotate: -0.6deg;
  }
  :global(html.dark) .scribble-drawing-frame {
    border-color: #fffdf7;
    background: linear-gradient(160deg, #24466d, #213a5d 55%, #172a45);
    box-shadow:
      4px 4px 0 #0a1626,
      inset 0 0 0 3px rgba(255, 253, 247, 0.1);
  }
  .scribble-drawing {
    display: block;
    width: 100%;
    border: 2px solid #172a45;
    border-radius: 0.35rem;
    background: #fff;
  }
  :global(html.dark) .scribble-drawing {
    border-color: rgba(255, 253, 247, 0.65);
  }
  .scribble-tape {
    position: absolute;
    width: 2.6rem;
    height: 0.85rem;
    background: rgba(230, 165, 39, 0.5);
    box-shadow: inset 0 0 0 1px rgba(164, 94, 56, 0.25);
  }
  .scribble-tape.tape-a {
    top: -0.45rem;
    inset-inline-start: -0.7rem;
    transform: rotate(-38deg);
  }
  .scribble-tape.tape-b {
    bottom: -0.45rem;
    inset-inline-end: -0.7rem;
    transform: rotate(-38deg);
  }

  .scribble-result {
    animation: result-in 0.4s var(--ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)) both;
  }
  .scribble-result-mark {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background: var(--no, #c4522e);
    color: #fffdf7;
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--no, #c4522e) 18%, transparent);
  }
  .scribble-result-mark.right {
    background: var(--go, #34824d);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--go, #34824d) 18%, transparent);
  }
  .scribble-result-mark :global(svg) {
    width: 1.7rem;
    height: 1.7rem;
  }
  .scribble-result-text {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 900;
  }
  .scribble-result-word {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: 1.8rem;
    line-height: 1.1;
  }
  .scribble-result .btn-play {
    margin-top: 0.2rem;
  }
  @keyframes result-in {
    from {
      opacity: 0;
      translate: 0 0.6rem;
      scale: 0.94;
    }
  }

  /* ---- spell an answer ---------------------------------------------------------------------- */
  .scribble-spell {
    display: flex;
    gap: 0.5rem;
  }
  .scribble-spell input {
    flex: 1;
    min-width: 0;
    padding: 0.65rem 0.85rem;
    border: 2px solid currentColor;
    border-radius: 0.9rem;
    background: color-mix(in srgb, #fffdf7 55%, transparent);
    color: inherit;
    font: inherit;
    font-size: 1.05rem;
    font-weight: 800;
  }
  :global(html.dark) .scribble-spell input {
    background: rgba(255, 253, 247, 0.06);
  }
  .scribble-spell input.close {
    border-color: var(--sun);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--sun) 35%, transparent);
  }
  .scribble-spell input.shake {
    animation: input-shake 0.3s ease;
  }
  @keyframes input-shake {
    25% {
      translate: -4px 0;
    }
    75% {
      translate: 4px 0;
    }
  }

  .scribble-note {
    margin: 0;
    text-align: center;
    font-size: 0.86rem;
    font-weight: 700;
    opacity: 0.7;
  }

  /* ---- keyboard, motion and theme ------------------------------------------------------------ */
  .scribble-back:focus-visible,
  .scribble-card:focus-visible,
  .scribble-reroll:focus-visible,
  .scribble-choice-row button:focus-visible,
  .scribble-setting input:focus-visible,
  .scribble-spell input:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
  }
  @keyframes time-pulse {
    50% {
      opacity: 0.55;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .scribble-card,
    .scribble-choice-row button,
    .scribble-timer i,
    .scribble-back {
      transition: none;
    }
    .scribble-round-stage.bad,
    .scribble-friend-stage.bad,
    .scribble-stamp,
    .scribble-result,
    .scribble-combo,
    .scribble-time.low,
    .scribble-spell input.shake {
      animation: none;
    }
  }
  :global(html.dark) .scribble-level {
    border-color: currentColor;
  }
  :global(html.dark) .scribble-time.low {
    color: #f08a80;
  }
</style>
