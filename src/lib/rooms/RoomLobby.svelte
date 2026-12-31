<!--
  Before a match: the code to share, who is here, and the game. The host picks game and level and
  starts; the others see the choice change live.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import { flip } from 'svelte/animate';
  import { scale } from 'svelte/transition';
  import { prefersReducedMotion } from 'svelte/motion';
  import { page } from '$app/state';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import { playableLanguages, vocabularyLevels, type VocabularyLevel } from '#lib/data/vocabulary.js';
  import Segmented from '#lib/settings/ui/Segmented.svelte';
  import { roomGames } from './games.js';
  import { MAX_PLAYERS, type RoomGame, type RoomState } from './protocol.js';
  import type { RoomSession } from './roomSession.svelte.js';
  import GamePicker from './GamePicker.svelte';
  import PlayerFace from './PlayerFace.svelte';
  import ReactionBar from './ReactionBar.svelte';
  import IconShare from '~icons/material-symbols/ios-share-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconPlay from '~icons/material-symbols/play-arrow-rounded';

  let { session, room }: { session: RoomSession; room: RoomState } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const chosen = $derived(roomGames[room.game]);
  const ChosenIcon = $derived(chosen.icon);
  const languageName = $derived(playableLanguages.find(({ code }) => code === room.language)?.label ?? room.language);
  const host = $derived(room.players.find((player) => player.id === room.host)?.name ?? '');
  const canStart = $derived(session.present.length >= 2);
  const seats = $derived(
    Math.max(0, Math.min(MAX_PLAYERS, Math.max(4, room.players.length + 1)) - room.players.length),
  );
  const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration);

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  // Somebody coming in is worth a sound; the ones already here when the page opened are not.
  let count = 0;
  $effect(() => {
    if (count > 0 && room.players.length > count) {
      playSoundEffect(settings.sound, 'pop');
      haptic('select');
    }
    count = room.players.length;
  });

  async function invite() {
    haptic('tap');
    const url = `${page.url.origin}/play?room=${room.code}`;
    const text = m.room_invite_text({ game: chosen.name({}, locale), code: room.code }, locale);
    // Phones share the link into a chat; everywhere else it lands on the clipboard.
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: 'WordCircle', text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
      clearTimeout(timer);
      timer = setTimeout(() => (copied = false), 2200);
    } catch {
      /* Without clipboard access the code on screen is still there to read out. */
    }
  }
  const pick = (game: RoomGame) => session.configure({ game, language: room.language, level: room.level });
  const setLevel = (level: string) => session.configure({ game: room.game, language: room.language, level });
</script>

<div class="lobby">
  <section class="ticket" aria-label={m.room_code({}, locale)}>
    <p class="code" aria-label={room.code.split('').join(' ')}>
      {#each room.code as letter, at (at)}<span style:--at={at} aria-hidden="true">{letter}</span>{/each}
    </p>
    <button class="btn-play btn-play-sun" class:copied type="button" onclick={invite}>
      {#if copied}<IconCheck aria-hidden="true" />{m.room_copied({}, locale)}{:else}<IconShare
          aria-hidden="true"
        />{m.room_invite({}, locale)}{/if}
    </button>
  </section>

  <ul class="seats">
    {#each room.players as player (player.id)}
      <li
        in:scale={{ duration: ms(380), start: 0.4 }}
        out:scale={{ duration: ms(200) }}
        animate:flip={{ duration: ms(300) }}
      >
        <PlayerFace
          {player}
          me={player.id === room.me}
          showScore={false}
          leader={player.id === room.host}
          mood="happy"
          reaction={session.reactions[player.id] ?? null}
        />
      </li>
    {/each}
    {#each { length: seats } as _, at (`seat-${at}`)}<li class="seat" style:--at={at} aria-hidden="true">
        <span>?</span>
      </li>{/each}
  </ul>

  {#if session.isHost}
    <div class="setup">
      <GamePicker value={room.game} language={room.language} onpick={pick} />
      <div class="level">
        <Segmented
          value={room.level as VocabularyLevel}
          options={vocabularyLevels.map((level) => ({ value: level, label: level.toUpperCase() }))}
          label={m.mock_level_label({}, locale)}
          onchange={setLevel}
        />
      </div>
    </div>
  {:else}
    {#key room.game}
      <section class="chosen" style:--colour={chosen.colour}>
        <span class="chosen-icon" aria-hidden="true"><ChosenIcon /></span>
        <span class="chosen-text"
          ><b>{chosen.name({}, locale)}</b><span>{chosen.hint({}, locale)}</span><small
            >{languageName} · {room.level.toUpperCase()}</small
          ></span
        >
      </section>
    {/key}
  {/if}

  <div class="go">
    {#if !canStart}<p role="status">{m.room_need_player({}, locale)}</p>
    {:else if !session.isHost}<p role="status" dir="auto">{m.room_host_starts({ name: host }, locale)}</p>{/if}
    {#if session.isHost}
      <button
        class="btn-play btn-play-go start"
        class:ready={canStart}
        type="button"
        disabled={!canStart}
        onclick={() => session.start()}><IconPlay aria-hidden="true" />{m.room_start({}, locale)}</button
      >
    {/if}
    <ReactionBar onreact={session.react} />
  </div>
</div>

<style>
  .lobby {
    display: grid;
    align-content: space-evenly;
    gap: var(--layout-gap);
    width: min(100%, 40rem);
    min-width: 0;
    min-height: 100%;
    margin-inline: auto;
  }
  .ticket {
    display: grid;
    justify-items: center;
    gap: 0.8rem;
    padding-block-start: 0.4rem;
  }
  .code {
    display: flex;
    gap: 0.35rem;
    margin: 0;
    direction: ltr;
    user-select: all;
  }
  .code span {
    display: grid;
    place-items: center;
    width: clamp(2.6rem, 13vw, 3.4rem);
    aspect-ratio: 1 / 1.18;
    border: 2px solid var(--play-line);
    border-radius: 0.75rem 0.55rem 0.7rem 0.6rem;
    background: #fff3cf;
    box-shadow: 0 5px 0 var(--play-line);
    color: #172a45;
    font-family: var(--font-display);
    font-size: clamp(1.7rem, 8vw, 2.3rem);
    line-height: 1;
    animation: code-drop 0.5s calc(var(--at) * 70ms) var(--ease-spring) backwards;
  }
  .code span:nth-child(even) {
    rotate: 2.5deg;
  }
  .code span:nth-child(odd) {
    rotate: -2deg;
  }
  .ticket button.copied {
    background: var(--go);
    color: #fffdf7;
  }
  .seats {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.7rem 1rem;
    margin: 0;
    padding: 0.9rem 0 0;
    list-style: none;
  }
  .seat {
    display: grid;
    align-content: start;
  }
  .seat span {
    display: grid;
    place-items: center;
    width: 3.4rem;
    height: 3.4rem;
    margin: 0.1rem;
    border: 2px dashed color-mix(in oklch, var(--text) 40%, transparent);
    border-radius: 50%;
    color: color-mix(in oklch, var(--text) 45%, transparent);
    font-family: var(--font-display);
    font-size: 1.5rem;
    animation: seat-wait 2.4s calc(var(--at) * 0.3s) ease-in-out infinite;
  }
  .setup {
    display: grid;
    gap: 0.8rem;
  }
  .level {
    width: min(100%, 24rem);
    margin-inline: auto;
  }
  .chosen {
    display: flex;
    align-items: center;
    gap: 1rem;
    width: min(100%, 26rem);
    margin-inline: auto;
    padding: 1rem;
    border: 2px solid var(--play-line);
    border-radius: 1.2rem 0.9rem 1.1rem 1rem;
    background: color-mix(in srgb, var(--colour) 16%, var(--surface));
    box-shadow: var(--play-shadow);
    animation: play-pop 0.4s var(--ease-spring);
  }
  .chosen-icon :global(svg) {
    display: block;
    width: 3.2rem;
    height: 3.2rem;
  }
  .chosen-text {
    display: grid;
    gap: 0.1rem;
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.3;
  }
  .chosen-text b {
    font-family: var(--font-display);
    font-size: 1.45rem;
    font-weight: 400;
    line-height: 1.1;
  }
  .chosen-text small {
    color: var(--text-soft);
    font-size: var(--text-xs);
  }
  .go {
    display: grid;
    justify-items: center;
    gap: 0.6rem;
  }
  .go p {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 800;
    text-align: center;
  }
  .start {
    min-width: min(100%, 15rem);
    min-height: 3.2rem;
    font-size: 1.05rem;
  }
  .start.ready {
    animation: start-nudge 2.6s 1s ease-in-out infinite;
  }
  @keyframes code-drop {
    from {
      opacity: 0;
      translate: 0 -2rem;
      scale: 0.5;
    }
  }
  @keyframes seat-wait {
    50% {
      scale: 0.88;
      opacity: 0.55;
    }
  }
  @keyframes start-nudge {
    0%,
    80%,
    100% {
      rotate: 0deg;
    }
    85% {
      rotate: -2deg;
    }
    92% {
      rotate: 2deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .code span,
    .seat span,
    .chosen,
    .start.ready {
      animation: none;
    }
  }
</style>
