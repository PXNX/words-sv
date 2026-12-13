<!--
  Another player's card in a bottom sheet: their character, name, streak, levels and finished
  achievements, with "Add friend" (at a game table) or "Remove friend" (in the friends list).
  The caller loads the card; this only shows it and reports the friend button.
-->
<script lang="ts">
  import BottomSheet from '#lib/app/BottomSheet.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { num } from '#lib/format/num.svelte.js';
  import { parseAvatar, seededAvatar } from '#lib/profile/avatar.js';
  import { playableLanguages } from '#lib/data/vocabulary.js';
  import { achievementLabel } from '#lib/progress/achievementLabels.js';
  import type { PlayerCard } from './players.js';
  import IconFire from '~icons/material-symbols/local-fire-department-rounded';
  import IconTrophy from '~icons/material-symbols/trophy-rounded';
  import IconPersonAdd from '~icons/material-symbols/person-add-rounded';
  import IconPersonRemove from '~icons/material-symbols/person-remove-rounded';
  import IconFriends from '~icons/material-symbols/handshake-rounded';

  let {
    open = $bindable(false),
    card,
    seed = 0,
    status = 'ready',
    friend = false,
    mutual = false,
    busy = false,
    ontoggle,
  }: {
    open?: boolean;
    card: PlayerCard | null;
    /** Picks a character for a player who never chose one. */
    seed?: number;
    status?: 'loading' | 'ready' | 'failed';
    friend?: boolean;
    mutual?: boolean;
    busy?: boolean;
    /** Adds or removes the friend; without it the sheet has no friend button. */
    ontoggle?: (friend: boolean) => void;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const avatar = $derived(card ? (parseAvatar(JSON.stringify(card.avatar)) ?? seededAvatar(seed)) : seededAvatar(seed));
  const achievements = $derived(
    (card?.achievements ?? [])
      .map((id) => achievementLabel(id, locale))
      .filter((label): label is string => Boolean(label)),
  );
  const languageLabel = (code: string) =>
    playableLanguages.find((language) => language.code === code)?.label ?? code.toUpperCase();
</script>

<BottomSheet bind:open title={card?.name || m.player_card_title({}, locale)}>
  {#if status === 'loading'}
    <div class="player-loading" aria-busy="true"><span></span><span></span><span></span></div>
  {:else if status === 'failed' || !card}
    <p class="player-note">{m.player_unavailable({}, locale)}</p>
  {:else}
    <div class="player-head">
      <span class="player-face" aria-hidden="true"><StoryCharacter id="kumar" {avatar} mood="happy" /></span>
      <div class="player-facts">
        {#if card.streak > 0}<span class="player-chip fire"
            ><IconFire aria-hidden="true" />{m.player_streak({ count: num(card.streak) }, locale)}</span
          >{/if}
        {#each card.levels.filter((level) => level.level) as level (level.code)}
          <span class="player-chip">{languageLabel(level.code)} · {level.level?.toUpperCase()}</span>
        {/each}
        {#if friend}<span class="player-chip friend"
            ><IconFriends aria-hidden="true" />{mutual
              ? m.player_mutual({}, locale)
              : m.player_is_friend({}, locale)}</span
          >{/if}
      </div>
    </div>

    <h3 class="player-sub">
      <IconTrophy aria-hidden="true" />{m.achievements_title({}, locale)}{achievements.length
        ? ` · ${num(achievements.length)}`
        : ''}
    </h3>
    {#if achievements.length}
      <ul class="player-achievements">
        {#each achievements as label, index (label)}<li style:--i={index}>{label}</li>{/each}
      </ul>
    {:else}
      <p class="player-note">{m.player_achievements_none({}, locale)}</p>
    {/if}

    {#if ontoggle}
      <button
        type="button"
        class={friend ? 'btn-play btn-play-sm player-action' : 'btn-play player-action'}
        disabled={busy}
        onclick={() => ontoggle(!friend)}
      >
        {#if friend}<IconPersonRemove aria-hidden="true" />{m.player_remove_friend({}, locale)}{:else}<IconPersonAdd
            aria-hidden="true"
          />{m.player_add_friend({}, locale)}{/if}
      </button>
    {/if}
  {/if}
</BottomSheet>

<style>
  .player-head {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .player-face {
    display: block;
    flex: none;
    width: 5.6rem;
    height: 7rem;
    animation: player-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .player-facts {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    min-width: 0;
  }
  .player-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.3rem 0.6rem;
    border: 1.5px solid color-mix(in srgb, currentColor 18%, transparent);
    border-radius: 999px;
    font-size: 0.84rem;
    font-weight: 800;
  }
  .player-chip :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .player-chip.fire {
    color: #c2410c;
    border-color: color-mix(in srgb, #ea580c 40%, transparent);
    background: color-mix(in srgb, #fb923c 12%, transparent);
  }
  .player-chip.friend {
    color: #2f7a4a;
    border-color: color-mix(in srgb, #34824d 40%, transparent);
    background: color-mix(in srgb, #34824d 10%, transparent);
  }
  :global(html.dark) .player-chip.fire {
    color: #fdba74;
  }
  :global(html.dark) .player-chip.friend {
    color: #86d3a3;
  }
  .player-sub {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin: 1rem 0 0.45rem;
    color: var(--color-accent, #a45e38);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .player-sub :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .player-achievements {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .player-achievements li {
    padding: 0.3rem 0.6rem;
    border-radius: 0.55rem;
    background: color-mix(in srgb, #e6a527 16%, transparent);
    font-size: 0.84rem;
    font-weight: 800;
    animation: player-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    animation-delay: calc(var(--i) * 30ms);
  }
  .player-note {
    margin: 0.2rem 0;
    font-size: 0.9rem;
    font-weight: 700;
    opacity: 0.65;
  }
  .player-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    width: 100%;
    margin-top: 1.1rem;
  }
  .player-action :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .player-loading {
    display: flex;
    justify-content: center;
    gap: 0.4rem;
    padding: 2rem 0;
  }
  .player-loading span {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.35;
    animation: player-dot 1s ease-in-out infinite;
  }
  .player-loading span:nth-child(2) {
    animation-delay: 0.15s;
  }
  .player-loading span:nth-child(3) {
    animation-delay: 0.3s;
  }
  @keyframes player-pop {
    from {
      opacity: 0;
      scale: 0.85;
    }
  }
  @keyframes player-dot {
    50% {
      opacity: 0.9;
      translate: 0 -4px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .player-face,
    .player-achievements li,
    .player-loading span {
      animation: none;
    }
  }
</style>
