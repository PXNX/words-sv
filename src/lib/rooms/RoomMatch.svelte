<!--
  A match in a room, from the countdown to the last answer: the players with their live progress on
  top, the time, the board, and the row of reactions below. The board is built from the room's seed
  once the language's words are there, so every page plays the same match.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { flip } from 'svelte/animate';
  import { prefersReducedMotion } from 'svelte/motion';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import {
    isLanguage,
    isVocabularyLevel,
    warmLanguage,
    wordDefinitions,
    wordPools,
    type Language,
  } from '#lib/data/vocabulary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { pictureFor } from '#lib/learn/pictures.js';
  import Countdown from '#lib/play/Countdown.svelte';
  import { holdPopups } from '#lib/play/playing.svelte.js';
  import TimeBar from '#lib/play/TimeBar.svelte';
  import { raceComponents } from './games.js';
  import { isStageGame, RACE_SECONDS, type RaceGame, type RoomPlayer, type RoomState } from './protocol.js';
  import type { RaceVocabulary } from './raceContent.js';
  import type { RoomSession } from './roomSession.svelte.js';
  import type { RaceReport } from './races/race.js';
  import PlayerFace from './PlayerFace.svelte';
  import RaceLanes from './RaceLanes.svelte';
  import ReactionBar from './ReactionBar.svelte';
  import StagePlay from './StagePlay.svelte';
  import IconSync from '~icons/material-symbols/progress-activity';

  let { session, room }: { session: RoomSession; room: RoomState } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const language = $derived<Language>(isLanguage(room.language) ? room.language : settings.lang);
  const untilStart = $derived(room.startsAt - session.now);
  const left = $derived((room.endsAt - session.now) / 1000);
  const race = $derived<RaceGame | null>(isStageGame(room.game) ? null : room.game);
  const watching = $derived(session.me !== null && !session.me.playing);
  const done = $derived(session.me?.done === true);

  // Nothing may cover the board while the clock runs.
  onMount(holdPopups);

  // Whoever is done sees their board a moment longer, then how the others get on.
  const LAST_LOOK_MS = 2200;
  let atStands = $state(false);
  const match = $derived(room.match);
  $effect(() => {
    match;
    if (!done || race === null) {
      atStands = false;
      return;
    }
    const timer = setTimeout(() => (atStands = true), LAST_LOOK_MS);
    return () => clearTimeout(timer);
  });

  const vocabulary = $derived<RaceVocabulary>({
    level: isVocabularyLevel(room.level) ? room.level : 'a1',
    pools: wordPools[language],
    definitions: wordDefinitions[language],
    layout: keyboardLayoutFor(language),
    picture: (word) => pictureFor(language, word),
  });

  // Best score first; the strip reorders itself while everybody plays.
  const ranked = $derived(
    room.players.filter((player) => player.playing).toSorted((a, b) => b.score - a.score || a.id - b.id),
  );
  // Nobody wears the crown while the lead is shared.
  const leader = $derived(ranked[0] && ranked[0].score > (ranked[1]?.score ?? 0) ? ranked[0].id : null);

  const BUBBLE_MS = 3200;
  // What was guessed before the page opened is old news; anything newer pops up over its player.
  let bubbles = $state<Record<number, { id: number; text: string; result: 'right' | 'close' | 'wrong' }>>({});
  let newest = -1;
  $effect(() => {
    const guesses = room.turn?.guesses ?? [];
    const fresh = newest === -1 ? [] : guesses.filter(({ id }) => id > newest);
    newest = Math.max(0, newest, ...guesses.map(({ id }) => id));
    for (const { id, player, result, text } of fresh) {
      bubbles[player] = {
        id,
        result,
        text:
          result === 'right'
            ? m.scribble_live_bubble_right({}, locale)
            : result === 'close'
              ? m.scribble_live_bubble_close({}, locale)
              : (text ?? ''),
      };
      setTimeout(() => {
        if (bubbles[player]?.id === id) delete bubbles[player];
      }, BUBBLE_MS);
    }
  });

  /** The colours of an opponent's latest Wordle row, as a hint of how close they are. */
  const row = (player: RoomPlayer) =>
    room.game === 'wordle' && player.id !== room.me ? player.detail.slice(0, 7) : [];

  const ready = $derived(warmLanguage(language).then(() => (race ? raceComponents[race]() : null)));

  function report(match: number, { score, progress, detail, done: finished }: RaceReport) {
    void session.progress(match, score, progress, detail, finished);
  }
</script>

<div class="match">
  <ul class="strip">
    {#each ranked as player (player.id)}
      <li animate:flip={{ duration: prefersReducedMotion.current ? 0 : 420 }}>
        <PlayerFace
          {player}
          me={player.id === room.me}
          leader={leader === player.id}
          performing={room.turn?.performer === player.id && room.turn.stage !== 'reveal' && isStageGame(room.game)
            ? room.game
            : false}
          reaction={session.reactions[player.id] ?? null}
          bubble={bubbles[player.id] ?? null}
        />
        {#if row(player).length > 0}
          <span class="row" aria-hidden="true"
            >{#each row(player) as mark, at (at)}<i class="mark-{mark}"></i>{/each}</span
          >
        {/if}
      </li>
    {/each}
  </ul>

  <div class="board">
    {#if race && !watching}
      <TimeBar
        left={Math.min(left, RACE_SECONDS[race])}
        total={RACE_SECONDS[race]}
        label={m.scribble_time_left({}, locale)}
      />
    {/if}
    {#await ready}
      <p class="waiting" role="status"><IconSync aria-hidden="true" />{m.room_ready({}, locale)}</p>
    {:then module}
      {#if room.turn && isStageGame(room.game)}
        <StagePlay {session} turn={room.turn} game={room.game} {vocabulary} {language} live={untilStart <= 0} />
      {:else if watching || atStands}
        <div class="stands">
          <p role="status">{watching ? m.room_watch({}, locale) : m.room_done({}, locale)}</p>
          <RaceLanes players={ranked} me={room.me} />
        </div>
      {:else if module && race}
        {@const Race = module.default}
        {#key room.match}
          <div class="race" inert={done || left <= 0}>
            <Race
              {vocabulary}
              {language}
              seed={room.seed}
              seconds={RACE_SECONDS[race]}
              left={() => Math.max(0, left)}
              live={untilStart <= 0 && left > 0 && !done}
              onreport={(entry) => report(room.match, entry)}
            />
          </div>
        {/key}
      {/if}
    {:catch}
      <p class="waiting" role="alert">{m.room_error_server({}, locale)}</p>
    {/await}
    {#if race && !watching && !atStands && (done || left <= 0)}
      <p class="finished" role="status">{done ? m.room_done({}, locale) : m.room_time_up({}, locale)}</p>
    {/if}
    {#if !watching}
      <Countdown left={untilStart} ready={m.room_ready({}, locale)} go={m.room_go({}, locale)} />
    {/if}
  </div>

  <ReactionBar onreact={session.react} />
</div>

<style>
  .match {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 0.5rem;
    min-height: 100%;
  }
  .strip {
    display: flex;
    justify-content: center;
    gap: clamp(0.4rem, 2.5vw, 1.4rem);
    margin: 0;
    padding: 0.9rem 0 0;
    list-style: none;
  }
  .strip li {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.2rem;
    min-width: 0;
  }
  .row {
    display: flex;
    gap: 2px;
  }
  .row i {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 2px;
    background: var(--line-soft);
    animation: play-pop 0.3s var(--ease-spring);
  }
  .row .mark-1 {
    background: var(--sun);
  }
  .row .mark-2 {
    background: var(--go);
  }
  .board {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-width: 0;
    border-radius: 1rem;
  }
  .race {
    display: grid;
    flex: 1;
    min-width: 0;
    transition: opacity 0.3s ease;
  }
  .waiting {
    display: grid;
    place-items: center;
    gap: 0.5rem;
    margin: 0;
    padding: 3rem 1rem;
    font-weight: 800;
    text-align: center;
  }
  .waiting :global(svg) {
    width: 1.6rem;
    height: 1.6rem;
    animation: startup-spin 1s linear infinite;
  }
  .stands {
    display: grid;
    align-content: center;
    gap: 1.4rem;
    flex: 1;
    padding-block-end: 3rem;
    animation: stands-in 0.4s var(--ease-out);
  }
  @keyframes stands-in {
    from {
      opacity: 0;
      translate: 0 1rem;
    }
  }
  .stands p {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 900;
    text-align: center;
    text-wrap: balance;
  }
  .finished {
    position: sticky;
    inset-block-end: 0.5rem;
    z-index: 8;
    align-self: center;
    margin: 0;
    padding: 0.6rem 1.2rem;
    border: 2px solid var(--ink);
    border-radius: 999px;
    background: var(--sun);
    box-shadow: var(--play-shadow);
    color: #172a45;
    font-weight: 900;
    text-align: center;
    animation: play-pop 0.4s var(--ease-spring);
  }
  @media (prefers-reduced-motion: reduce) {
    .row i,
    .stands,
    .finished,
    .waiting :global(svg) {
      animation: none;
    }
  }
</style>
