<!-- After a match: the podium rises, third place first, the rest of the ranking follows below. -->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSoundEffect } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import type { RoomPlayer, RoomState } from './protocol.js';
  import type { RoomSession } from './roomSession.svelte.js';
  import PlayerFace from './PlayerFace.svelte';
  import ReactionBar from './ReactionBar.svelte';
  import IconReplay from '~icons/material-symbols/replay-rounded';
  import IconGames from '~icons/material-symbols/grid-view-rounded';

  let { session, room }: { session: RoomSession; room: RoomState } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const ranking = $derived(
    room.ranking
      .map((id) => room.players.find((player) => player.id === id))
      .filter((player): player is RoomPlayer => player !== undefined),
  );
  /** Equal points share a place. */
  const placeOf = (player: RoomPlayer) => 1 + ranking.filter(({ score }) => score > player.score).length;
  const best = $derived(ranking.filter((player) => player.score > 0 && placeOf(player) === 1));
  /** A tie at the top has no winner: no win counted, no crown, no confetti. */
  const winner = $derived(best.length === 1 ? best[0]! : null);
  const iWon = $derived(winner?.id === room.me);
  const host = $derived(room.players.find((player) => player.id === room.host)?.name ?? '');
  const canStart = $derived(session.present.length >= 2);
  // Second on the left, first in the middle, third on the right, like on a real podium.
  const steps = $derived(
    [ranking[1], ranking[0], ranking[2]]
      .filter((player) => player !== undefined)
      .map((player) => ({ player, place: placeOf(player) })),
  );

  $effect(() => {
    if (!winner) return;
    const timer = setTimeout(() => {
      if (iWon) {
        playSoundEffect(settings.sound, 'trumpet');
        haptic('win');
      } else if (session.me?.playing) playErrorSound(settings.sound, 'vocab');
    }, 700);
    return () => clearTimeout(timer);
  });
</script>

<div class="result">
  <h2 dir="auto">
    {best.length > 1
      ? m.room_tie({}, locale)
      : winner === null
        ? m.room_time_up({}, locale)
        : iWon
          ? m.room_you_win({}, locale)
          : m.room_wins({ name: winner.name }, locale)}
  </h2>
  <div class="podium">
    <ConfettiBurst active={iWon} />
    {#each steps as { player, place } (player.id)}
      <div class="step place-{place}">
        <PlayerFace
          {player}
          me={player.id === room.me}
          size={place === 1 ? 'lg' : 'md'}
          showScore={false}
          leader={player.id === winner?.id}
          mood={place === 1 ? 'happy' : 'neutral'}
          reaction={session.reactions[player.id] ?? null}
        />
        <span class="block"><b>{num(place)}</b><span>{m.room_points({ points: num(player.score) }, locale)}</span></span
        >
      </div>
    {/each}
  </div>
  {#if ranking.length > 3}
    <ol class="rest" start="4">
      {#each ranking.slice(3) as player, at (player.id)}
        <li style:--at={at} class:me={player.id === room.me}>
          <b>{num(placeOf(player))}</b><span dir="auto">{player.name}</span><span
            >{m.room_points({ points: num(player.score) }, locale)}</span
          >
        </li>
      {/each}
    </ol>
  {/if}
  {#if winner && winner.wins > 1}<p class="wins" dir="auto">
      {winner.name}: {m.room_total_wins({ count: num(winner.wins) }, locale)}
    </p>{/if}
  <div class="actions">
    {#if session.isHost}
      <button class="btn-play btn-play-go" type="button" disabled={!canStart} onclick={() => session.start()}
        ><IconReplay aria-hidden="true" />{m.room_rematch({}, locale)}</button
      >
      <button class="btn-play" type="button" onclick={() => session.toLobby()}
        ><IconGames aria-hidden="true" />{m.room_change({}, locale)}</button
      >
    {:else}<p class="hint" role="status" dir="auto">{m.room_host_starts({ name: host }, locale)}</p>{/if}
    {#if session.isHost && !canStart}<p class="hint" role="status">{m.room_need_player({}, locale)}</p>{/if}
  </div>
  <ReactionBar onreact={session.react} />
</div>

<style>
  .result {
    display: grid;
    align-content: space-evenly;
    justify-items: center;
    gap: 1.1rem;
    min-height: 100%;
    padding-block-start: 1.6rem;
  }
  h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(2rem, 9vw, 3rem);
    font-weight: 400;
    line-height: 1.05;
    text-align: center;
    text-wrap: balance;
    animation: title-land 0.6s 0.55s var(--ease-spring) backwards;
  }
  .podium {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 0.5rem;
    width: min(100%, 26rem);
    min-height: 15rem;
  }
  .step {
    display: grid;
    flex: 1;
    justify-items: center;
    gap: 0.4rem;
    min-width: 0;
    max-width: 8rem;
    animation: step-rise 0.65s var(--ease-spring) backwards;
  }
  .place-3 {
    animation-delay: 0.05s;
  }
  .place-2 {
    animation-delay: 0.25s;
  }
  .place-1 {
    animation-delay: 0.5s;
  }
  .block {
    --tall: clamp(3.6rem, 9svh, 6rem);
    display: grid;
    align-content: start;
    justify-items: center;
    width: 100%;
    height: var(--tall);
    padding-block-start: 0.45rem;
    border: 2px solid var(--play-line);
    border-radius: 0.8rem 0.6rem 0.2rem 0.2rem;
    background: #d99a6c;
    box-shadow: var(--play-shadow);
    color: #172a45;
    font-size: var(--text-xs);
    font-weight: 900;
    text-align: center;
  }
  .block b {
    font-family: var(--font-display);
    font-size: 1.8rem;
    font-weight: 400;
    line-height: 1;
  }
  .place-2 .block {
    --tall: clamp(5rem, 14svh, 9rem);
    background: #d5dbe4;
  }
  .place-1 .block {
    --tall: clamp(7rem, 21svh, 13rem);
    background: var(--sun);
  }
  .rest {
    display: grid;
    gap: 0.4rem;
    width: min(100%, 24rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rest li {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.45rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 0.8rem;
    background: var(--surface);
    font-size: var(--text-sm);
    font-weight: 800;
    animation: learn-rise 0.4s calc(0.9s + var(--at) * 90ms) var(--ease-out) backwards;
  }
  .rest li.me {
    background: color-mix(in srgb, var(--sun) 22%, var(--surface));
  }
  .rest li > :last-child {
    margin-inline-start: auto;
  }
  .wins,
  .hint {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 800;
    text-align: center;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.8rem;
  }
  .actions .hint {
    flex-basis: 100%;
  }
  @keyframes step-rise {
    from {
      opacity: 0;
      translate: 0 5rem;
    }
  }
  @keyframes title-land {
    from {
      opacity: 0;
      scale: 1.5;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    h2,
    .step,
    .rest li {
      animation: none;
    }
  }
</style>
