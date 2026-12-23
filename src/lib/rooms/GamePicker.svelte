<!-- The games to play together, races first; a game without enough content in the language stays out. -->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { radioStep } from '#lib/learn/choiceNav.js';
  import { roomGames } from './games.js';
  import { gameSpeaks, isStageGame, type RoomGame } from './protocol.js';

  let { value, language, onpick }: { value: RoomGame; language: string; onpick: (game: RoomGame) => unknown } =
    $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const games = $derived((Object.keys(roomGames) as RoomGame[]).filter((game) => gameSpeaks(game, language)));

  function pick(game: RoomGame) {
    if (game === value) return;
    haptic('select');
    onpick(game);
  }
  function onkeydown(event: KeyboardEvent) {
    const next = radioStep(games.indexOf(value), event.key, games.length, document.documentElement.dir === 'rtl');
    if (next === null) return;
    event.preventDefault();
    const group = event.currentTarget as HTMLElement;
    pick(games[next]!);
    group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="games" role="radiogroup" aria-label={m.home_play({}, locale)} {onkeydown}>
  {#each games as game, at (game)}
    {@const { icon: Icon, name, hint, colour } = roomGames[game]}
    <button
      type="button"
      class="game"
      class:chosen={game === value}
      style:--colour={colour}
      style:--at={at}
      role="radio"
      aria-checked={game === value}
      tabindex={game === value ? 0 : -1}
      onclick={() => pick(game)}
    >
      <span class="icon" aria-hidden="true"><Icon /></span>
      <b>{name({}, locale)}</b>
      <span class="kind">{isStageGame(game) ? m.room_stage({}, locale) : m.room_race({}, locale)}</span>
      <span class="sr-only">{hint({}, locale)}</span>
    </button>
  {/each}
</div>
<p class="hint">
  {#key value}<span>{roomGames[value].hint({}, locale)}</span>{/key}
</p>

<style>
  .games {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(max(4.9rem, 22%), 1fr));
    gap: 0.6rem;
    width: min(100%, 36rem);
    margin-inline: auto;
  }
  .game {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.15rem;
    min-width: 0;
    min-height: 6.2rem;
    padding: 0.55rem 0.1rem;
    border: 2px solid var(--play-line);
    border-radius: 1rem 0.75rem 0.95rem 0.8rem;
    background: color-mix(in srgb, var(--colour) 10%, var(--surface));
    box-shadow: 0 4px 0 var(--play-line);
    color: var(--text);
    cursor: pointer;
    touch-action: manipulation;
    transition:
      translate 0.16s var(--ease-spring),
      box-shadow 0.16s ease,
      background-color 0.2s ease;
    animation: game-in 0.4s calc(var(--at) * 40ms) var(--ease-spring) backwards;
  }
  .game b {
    max-width: 100%;
    font-size: clamp(0.74rem, 3.2vw, 0.84rem);
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .kind {
    color: var(--text-soft);
    font-size: 0.68rem;
    font-weight: 700;
    line-height: 1.1;
  }
  .icon :global(svg) {
    display: block;
    width: 2.1rem;
    height: 2.1rem;
    transition: scale 0.25s var(--ease-spring);
  }
  .game.chosen {
    translate: 0 4px;
    background: color-mix(in srgb, var(--colour) 38%, var(--surface));
    box-shadow: 0 0 0 3px var(--colour);
  }
  .game.chosen .icon :global(svg) {
    scale: 1.2;
    rotate: -6deg;
  }
  .hint {
    min-height: 1.3em;
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.3;
    text-align: center;
    text-wrap: balance;
  }
  .hint span {
    display: inline-block;
    animation: hint-in 0.3s var(--ease-out);
  }
  @keyframes game-in {
    from {
      opacity: 0;
      translate: 0 1rem;
    }
  }
  @keyframes hint-in {
    from {
      opacity: 0;
      translate: 0 0.4rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .game,
    .hint span {
      animation: none;
    }
  }
</style>
