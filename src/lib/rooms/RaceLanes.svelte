<!--
  A race seen from the stands: one lane per player, their face running towards the flag as they get
  through the puzzle. For those who came too late for this match and those who are done already.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { parseAvatar, seededAvatar } from '#lib/profile/avatar.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { RoomPlayer } from './protocol.js';
  import IconFlag from '~icons/fluent-emoji-flat/chequered-flag';

  let { players, me }: { players: readonly RoomPlayer[]; me: number } = $props();

  // Lanes keep their place while everybody runs; only the faces move.
  const lanes = $derived(players.toSorted((a, b) => a.id - b.id));
  const look = (player: RoomPlayer) =>
    player.id === me && settings.avatar
      ? settings.avatar
      : (parseAvatar(player.avatar) ?? seededAvatar(player.id * 7919));
</script>

<ul class="lanes">
  {#each lanes as player (player.id)}
    {@const way = player.done ? 1 : player.progress}
    <li class="lane" class:me={player.id === me} class:home={player.done} class:away={player.away}>
      <span class="track" style:--way={way}>
        <span class="runner"
          ><span class="disc"><StoryCharacter id="kumar" avatar={look(player)} still label={player.name} /></span></span
        >
        <span class="flag" aria-hidden="true"><IconFlag /></span>
      </span>
      <b>{num(player.score)}</b>
    </li>
  {/each}
</ul>

<style>
  .lanes {
    display: grid;
    gap: 0.5rem;
    width: min(100%, 32rem);
    margin: 0 auto;
    padding: 0;
    list-style: none;
  }
  .lane {
    display: grid;
    grid-template-columns: 1fr minmax(2.6rem, auto);
    align-items: center;
    gap: 0.6rem;
  }
  .lane b {
    font-variant-numeric: tabular-nums;
    text-align: end;
  }
  .track {
    --disc: 2.5rem;
    position: relative;
    display: block;
    height: calc(var(--disc) + 0.3rem);
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background:
      repeating-linear-gradient(
          to right,
          color-mix(in srgb, var(--play-line) 22%, transparent) 0 0.7rem,
          transparent 0.7rem 1.4rem
        )
        center / 100% 2px no-repeat,
      var(--surface);
  }
  .me .track {
    background-color: color-mix(in srgb, var(--sun) 24%, var(--surface));
  }
  .home .track {
    background-color: color-mix(in srgb, var(--go) 24%, var(--surface));
  }
  /* As wide as the way to the flag, so a percentage of it is a place on the track. */
  .runner {
    --step: calc(var(--way) * 100%);
    position: absolute;
    inset-block: 0;
    inset-inline: 0 calc(var(--disc) + 0.1rem);
    translate: var(--step) 0;
    transition: translate 0.7s var(--ease-spring);
  }
  .runner:dir(rtl) {
    --step: calc(var(--way) * -100%);
  }
  .disc {
    position: relative;
    display: block;
    width: var(--disc);
    height: var(--disc);
    margin: 1px;
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    background: #fff3d6;
  }
  .disc :global(svg) {
    position: absolute;
    inset-block-start: 4%;
    inset-inline-start: -12%;
    width: 124%;
    height: auto;
  }
  .flag {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0.35rem;
    display: grid;
    place-items: center;
    transition: opacity 0.3s ease;
  }
  .flag :global(svg) {
    width: 1.9rem;
    height: 1.9rem;
    padding: 0.2rem;
    border-radius: 50%;
    background: #fff3d6;
  }
  .home .flag {
    opacity: 0;
  }
  .away {
    opacity: 0.55;
  }
  @media (prefers-reduced-motion: reduce) {
    .runner {
      transition: none;
    }
  }
</style>
