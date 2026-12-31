<!--
  Scribble or Taboo in a room: one player performs, the others guess. The performer picks one of three
  words and draws it, or describes it in short clues; every line and clue reaches the others at once.
  The server judges the guesses, so the word never travels to somebody who does not have it yet.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSoundEffect, playSuccessSound } from '#lib/feedback/sounds.js';
  import { spokenWord, wordDefinitions, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { makeRng } from '#lib/circle/engine.js';
  import { pictureFor, pictureTranslations } from '#lib/learn/pictures.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { drawableWords, pickWords, type LiveLine } from '#lib/scribble/scribble.js';
  import DrawPad from '#lib/scribble/DrawPad.svelte';
  import LiveCanvas from '#lib/scribble/LiveCanvas.svelte';
  import TimeBar from '#lib/play/TimeBar.svelte';
  import { tabooWords } from './raceContent.js';
  import { BUZZ_PENALTY, CHOOSE_SECONDS, PERFORM_SECONDS, type RoomTurn, type StageGame } from './protocol.js';
  import type { RaceVocabulary } from './raceContent.js';
  import type { RoomSession } from './roomSession.svelte.js';
  import WordReveal from './races/WordReveal.svelte';
  import IconSend from '~icons/material-symbols/send-rounded';
  import IconBrush from '~icons/material-symbols/brush-rounded';
  import IconVoice from '~icons/material-symbols/record-voice-over-rounded';

  let {
    session,
    turn,
    game,
    vocabulary,
    language,
    live,
  }: {
    session: RoomSession;
    turn: RoomTurn;
    game: StageGame;
    vocabulary: RaceVocabulary;
    language: Language;
    live: boolean;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const direction = $derived(scriptDirection(language));
  const mine = $derived(turn.performer === session.room?.me);
  const performer = $derived(session.room?.players.find(({ id }) => id === turn.performer)?.name ?? '');
  const left = $derived((turn.endsAt - session.now) / 1000);
  const total = $derived(turn.stage === 'choose' ? CHOOSE_SECONDS : PERFORM_SECONDS[game]);
  const solvedByMe = $derived(turn.solved.find(({ player }) => player === session.room?.me));
  const guessing = $derived(!mine && turn.stage === 'perform' && !solvedByMe);

  // Three words to choose from, dealt from the room's seed and the turn, so nothing repeats too soon.
  const choices = $derived.by(() => {
    const seed = (session.room?.seed ?? 0) + turn.index * 65_537;
    const words =
      game === 'scribble' ? drawableWords(language, vocabulary.pools[vocabulary.level]) : tabooWords(vocabulary);
    return pickWords(words, 3, makeRng(seed));
  });
  let choosing = $state('');

  let typed = $state('');
  let form = $state<HTMLFormElement>();
  let field = $state<HTMLInputElement>();

  // A new turn starts with an empty field; the cursor waits where the player types next.
  $effect(() => {
    turn.index;
    untrack(() => {
      typed = '';
      choosing = '';
    });
  });
  $effect(() => {
    if ((guessing || (mine && game === 'taboo' && turn.stage === 'perform')) && matchMedia('(pointer: fine)').matches)
      field?.focus();
  });

  async function choose(word: string) {
    if (choosing || !live) return;
    choosing = word;
    haptic('select');
    // The article stays at home: it would add letters to the slots, and nobody has to guess it.
    const spelling = wordMetadata[language][word]?.spelling ?? word;
    const answers = game === 'scribble' ? pictureTranslations(language, word) : [];
    if ((await session.choose(spelling, answers)) === null) choosing = '';
  }

  // Shaken in place: recreating the field would close the keyboard of a phone after every wrong guess.
  function shake() {
    if (!prefersReducedMotion.current)
      form?.animate({ translate: ['0', '-7px', '6px', '-4px', '3px', '0'] }, { duration: 420, easing: 'ease' });
  }

  async function send() {
    const text = typed.trim();
    if (!text) return;
    typed = '';
    if (mine) {
      if ((await session.clue(text)) !== 'buzz') return;
      shake();
      playSoundEffect(settings.sound, 'gong');
      haptic('error');
      return;
    }
    const result = await session.guess(text);
    if (result === 'right') {
      playSuccessSound(settings.sound, 'wordle');
      haptic('win');
    } else if (result === 'wrong' || result === 'close') {
      shake();
      playErrorSound(settings.sound, 'vocab');
    } else if (result === null) typed = text;
  }

  // Whoever guesses practises the word: found or not, it goes into the learning log once per turn.
  let logged = '';
  $effect(() => {
    if (turn.stage !== 'reveal' || !turn.word || mine) return;
    const played = `${session.room?.match}.${turn.index}`;
    if (logged === played) return;
    logged = played;
    const right = Boolean(solvedByMe);
    if (game === 'taboo') logAnswer(language, 'taboo', `TABOO:${key}`, right, { level: vocabulary.level });
  });

  /** The vocabulary's key for the word on the stage. */
  const key = $derived((turn.word ?? '').toLocaleUpperCase());
  const lastWrong = $derived(turn.guesses.filter((guess) => guess.player === session.room?.me).at(-1));
</script>

<div class="stage">
  <div class="top">
    <span class="step">{m.room_step({ current: num(turn.index + 1), total: num(turn.of) }, locale)}</span>
    {#if turn.stage !== 'reveal'}
      <TimeBar left={Math.min(total, left)} {total} label={m.scribble_time_left({}, locale)} />
    {/if}
  </div>

  {#if turn.stage === 'choose'}
    {#if mine}
      <div class="choose">
        <span class="choose-icon" aria-hidden="true"
          >{#if game === 'scribble'}<IconBrush />{:else}<IconVoice />{/if}</span
        >
        <h2>{m.room_choose({}, locale)}</h2>
        <div class="cards" lang={language} dir={direction}>
          {#each choices as word, at (word)}
            <button
              type="button"
              class="word-card"
              class:chosen={choosing === word}
              style:--at={at}
              disabled={choosing !== '' || !live}
              onclick={() => choose(word)}
            >
              {#if game === 'scribble'}<span class="picture" aria-hidden="true">{pictureFor(language, word)}</span>{/if}
              <b>{spokenWord(language, word)}</b>
              {#if game === 'taboo'}<small>{wordDefinitions[language][word]}</small>{/if}
            </button>
          {/each}
        </div>
      </div>
    {:else}
      <div class="choose waiting">
        <span class="choose-icon busy" aria-hidden="true"
          >{#if game === 'scribble'}<IconBrush />{:else}<IconVoice />{/if}</span
        >
        <h2 dir="auto">{m.room_choosing({ name: performer }, locale)}</h2>
      </div>
    {/if}
  {:else}
    <div class="word" lang={language} dir={direction}>
      {#if turn.word && turn.stage === 'reveal'}
        <span class="word-label">{m.room_word_was({}, locale)}</span>
        <WordReveal word={key} {language} right={mine ? turn.solved.length > 0 : Boolean(solvedByMe)} />
      {:else if mine && turn.word}
        <span class="word-label">{game === 'taboo' ? m.room_describe({}, locale) : m.room_draw({}, locale)}</span>
        <b class="secret">{spokenWord(language, key)}</b>
      {:else}
        <span class="word-label" dir="auto"
          >{game === 'taboo'
            ? m.room_describes({ name: performer }, locale)
            : m.room_draws({ name: performer }, locale)}</span
        >
        <span class="slots" role="img" aria-label={m.scribble_live_letters({ count: num(turn.pattern.length) }, locale)}
          >{#each turn.pattern as letter, at (at)}<span class="slot" class:gap={letter === ' '} class:open={letter}
              >{letter ?? ''}</span
            >{/each}</span
        >
      {/if}
    </div>

    {#if game === 'scribble'}
      <div class="canvas">
        {#key turn.index}
          {#if mine && turn.stage === 'perform'}
            <DrawPad onlive={(lines: LiveLine[]) => session.draw(turn.index, lines)} />
          {:else}
            <LiveCanvas lines={session.drawing} label={m.scribble_live_canvas({ name: performer }, locale)} />
          {/if}
        {/key}
      </div>
    {:else}
      <div class="clues" lang={language} dir={direction} aria-live="polite">
        {#each turn.clues as clue (clue.id)}<p class="clue">{clue.text}</p>
        {:else}<p class="no-clue">{mine ? wordDefinitions[language][key] : m.room_no_clue({}, locale)}</p>{/each}
        {#if turn.buzzes > 0}{#key turn.buzzes}<p class="buzz" lang={settings.interfaceLocale} dir="auto">
              {m.room_buzz({ points: num(BUZZ_PENALTY) }, locale)}
            </p>{/key}{/if}
      </div>
    {/if}

    {#if guessing || (mine && game === 'taboo' && turn.stage === 'perform')}
      <form
        bind:this={form}
        class="say"
        onsubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <input
          bind:this={field}
          bind:value={typed}
          class="field-play"
          type="text"
          lang={language}
          dir={direction}
          maxlength={mine ? 160 : 64}
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="send"
          aria-label={mine ? m.room_clue({}, locale) : m.room_guess({}, locale)}
          placeholder={mine ? m.room_clue({}, locale) : m.room_guess({}, locale)}
        />
        <button class="btn-play btn-play-go btn-play-round" type="submit" aria-label={m.room_send({}, locale)}
          ><IconSend aria-hidden="true" /></button
        >
      </form>
      {#if !mine && lastWrong && lastWrong.result === 'close'}<p class="close">
          {m.scribble_live_bubble_close({}, locale)}
        </p>{/if}
    {:else if solvedByMe && turn.stage === 'perform' && turn.word}
      <p class="solved">{m.scribble_live_you_got_it({ word: turn.word, points: num(solvedByMe.points) }, locale)}</p>
    {/if}
  {/if}
</div>

<style>
  .stage {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.7rem;
    width: min(100%, 34rem);
    min-width: 0;
    min-height: 0;
    margin-inline: auto;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 0.7rem;
  }
  .step {
    flex: none;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .choose {
    display: grid;
    flex: 1;
    align-content: center;
    justify-items: center;
    gap: 0.9rem;
    padding-block: clamp(0.8rem, 5svh, 3rem);
    text-align: center;
  }
  .choose h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.6rem;
    font-weight: 400;
    text-wrap: balance;
  }
  .choose-icon {
    display: grid;
    place-items: center;
    width: 4.4rem;
    height: 4.4rem;
    border: 2px solid var(--play-line);
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: var(--sun);
    box-shadow: var(--play-shadow);
    color: #172a45;
  }
  .choose-icon :global(svg) {
    width: 2.2rem;
    height: 2.2rem;
  }
  .choose-icon.busy {
    animation: stage-think 1.6s ease-in-out infinite;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.7rem;
    width: 100%;
  }
  .word-card {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.35rem;
    min-height: 9.5rem;
    padding: 0.8rem 0.4rem;
    border: 2px solid var(--play-line);
    border-radius: 1.1rem 0.85rem 1rem 0.9rem;
    background: #fff3cf;
    box-shadow: 0 5px 0 var(--play-line);
    color: #172a45;
    cursor: pointer;
    transition:
      translate 0.16s var(--ease-spring),
      box-shadow 0.16s ease,
      opacity 0.2s ease;
    animation: card-fan 0.5s calc(var(--at) * 90ms) var(--ease-spring) backwards;
  }
  .word-card b {
    max-width: 100%;
    font-family: var(--font-display);
    font-size: clamp(1rem, 4.4vw, 1.3rem);
    font-weight: 400;
    line-height: 1.1;
    overflow-wrap: anywhere;
    hyphens: auto;
  }
  .word-card small {
    font-size: 0.72rem;
    font-weight: 700;
    line-height: 1.2;
  }
  .picture {
    font-size: 2.8rem;
    line-height: 1;
  }
  .word-card:disabled:not(.chosen) {
    opacity: 0.4;
  }
  .word-card.chosen,
  .word-card:active {
    translate: 0 5px;
    box-shadow: 0 0 0 3px var(--go);
  }
  @media (hover: hover) {
    .word-card:hover:not(:disabled) {
      translate: 0 -4px;
      box-shadow: 0 9px 0 var(--play-line);
    }
  }
  .word {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    text-align: center;
  }
  .word-label {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .secret {
    font-family: var(--font-display);
    font-size: 1.7rem;
    font-weight: 400;
    line-height: 1.1;
  }
  .slots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.3rem;
  }
  .slot {
    display: grid;
    place-items: center;
    width: 1.45rem;
    height: 1.9rem;
    border-bottom: 3px solid var(--text);
    font-family: var(--font-display);
    font-size: 1.4rem;
    line-height: 1;
  }
  .slot.open {
    animation: play-pop 0.35s var(--ease-spring);
  }
  .slot.gap {
    border: 0;
  }
  .canvas {
    width: min(100%, clamp(12rem, 44svh, 30rem));
    max-width: 100%;
    margin-inline: auto;
  }
  .clues {
    display: grid;
    flex: 1;
    max-height: 30rem;
    overflow-y: auto;
    align-content: start;
    gap: 0.55rem;
    min-height: 9rem;
    padding: 1rem;
    border: 2px solid var(--play-line);
    border-radius: 1.2rem 0.9rem 1.1rem 1rem;
    background: var(--surface);
    box-shadow: var(--play-shadow);
  }
  .clues p {
    margin: 0;
  }
  .clue {
    justify-self: start;
    max-width: 88%;
    padding: 0.5rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 1.1rem;
    border-end-start-radius: 0.25rem;
    background: #dceafb;
    color: #172a45;
    font-size: 1.05rem;
    font-weight: 700;
    line-height: 1.3;
    overflow-wrap: anywhere;
    transform-origin: left bottom;
    animation: clue-in 0.35s var(--ease-spring);
  }
  .clue:dir(rtl) {
    transform-origin: right bottom;
  }
  .clue:nth-child(even) {
    background: #fff3cf;
  }
  .no-clue {
    place-self: center;
    color: var(--text-soft);
    font-weight: 700;
    text-align: center;
    text-wrap: balance;
  }
  .buzz {
    justify-self: center;
    padding: 0.35rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--no);
    color: #fffdf7;
    font-size: var(--text-sm);
    font-weight: 900;
    animation: learn-shake 0.42s ease;
  }
  .say {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .say input {
    flex: 1;
    min-width: 0;
    height: 2.9rem;
    padding-inline: 0.9rem;
    color: #172a45;
    font-size: 1.05rem;
    font-weight: 700;
  }
  .say button {
    width: 2.9rem;
    height: 2.9rem;
  }
  .close,
  .solved {
    margin: 0;
    font-weight: 900;
    text-align: center;
  }
  .solved {
    padding: 0.55rem 1rem;
    border: 2px solid var(--play-line);
    border-radius: 1rem;
    background: var(--go);
    color: #fffdf7;
    animation: play-pop 0.4s var(--ease-spring);
  }
  @keyframes stage-think {
    50% {
      translate: 0 -0.5rem;
      rotate: -8deg;
    }
  }
  @keyframes card-fan {
    from {
      opacity: 0;
      translate: 0 2rem;
      rotate: calc((var(--at) - 1) * 9deg);
    }
  }
  @keyframes clue-in {
    from {
      opacity: 0;
      scale: 0.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .choose-icon.busy,
    .word-card,
    .slot.open,
    .clue,
    .buzz,
    .solved {
      animation: none;
    }
  }
</style>
