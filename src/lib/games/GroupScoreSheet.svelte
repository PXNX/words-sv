<!--
  After a round of a Telegram group game: the score, whether it is a new personal best on the group's
  board, and the board around the player, rising in from below. Telegram itself posts a message in
  the group for a new best; this shows the standing right here.
-->
<script lang="ts">
  import { fly } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { num } from '#lib/format/num.svelte.js';
  import { groupGame } from './groupGame.svelte.js';
  import TablemateCard from '#lib/profile/TablemateCard.svelte';
  import IconTrophy from '~icons/material-symbols/trophy-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  // The group score is game feedback, so it reads in the language being learnt.
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const result = $derived(groupGame.last);
  const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration);
  // Tapping someone else on the board opens their card.
  let cardOf = $state<number | null>(null);
</script>

{#if result}
  <div
    class="group-score"
    role="status"
    dir={getTextDirection(settings.lang)}
    lang={settings.lang}
    transition:fly={{ y: 160, duration: ms(420), easing: backOut }}
  >
    <button
      type="button"
      class="group-score-close"
      aria-label={m.cosmetic_close({}, locale)}
      onclick={() => (groupGame.last = null)}><IconClose aria-hidden="true" /></button
    >
    <p class="group-score-head">
      {#if result.newBest}<span class="group-score-trophy" aria-hidden="true"><IconTrophy /></span>{/if}<strong
        >{result.newBest
          ? m.group_game_best({ score: num(result.score) }, learn)
          : m.group_game_score({ score: num(result.score) }, learn)}</strong
      >
    </p>
    {#if result.leaderboard.length}
      <ol class="group-score-board">
        {#each result.leaderboard as row, index (row.position)}
          <li class:me={row.me} style:--i={index}>
            {#if !row.me && row.player && groupGame.session}
              <button
                type="button"
                class="group-score-row"
                aria-label={m.player_open({ name: row.name || '–' }, locale)}
                onclick={() => (cardOf = row.player)}
                ><span>{num(row.position)}.</span><span class="name">{row.name || '–'}</span><b>{num(row.score)}</b
                ></button
              >
            {:else}
              <span>{num(row.position)}.</span><span class="name">{row.name || '–'}</span><b>{num(row.score)}</b>
            {/if}
          </li>
        {/each}
      </ol>
    {/if}
    <small>{m.group_game_hint({}, learn)}</small>
  </div>
{/if}
{#if groupGame.session}<TablemateCard session={groupGame.session.session} bind:player={cardOf} />{/if}

<style>
  .group-score {
    position: fixed;
    z-index: 90;
    inset-inline: max(0.75rem, calc(50% - 15rem));
    bottom: calc(0.9rem + env(safe-area-inset-bottom));
    display: grid;
    gap: 0.45rem;
    padding: 0.8rem 0.9rem 0.7rem;
    border: 2px solid #172a45;
    border-radius: 1.1rem;
    background: #fffdf7;
    color: #172a45;
    box-shadow: 4px 4px 0 #172a45;
    font-family: 'DM Sans', sans-serif;
  }
  :global(html.dark) .group-score {
    border-color: #fffdf7;
    background: #152b47;
    color: #fffdf7;
    box-shadow: 4px 4px 0 #0a1626;
  }
  .group-score-close {
    position: absolute;
    top: 0.4rem;
    inset-inline-end: 0.4rem;
    display: grid;
    place-items: center;
    width: 1.8rem;
    height: 1.8rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .group-score-close :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .group-score-head {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    font-size: 0.95rem;
    font-weight: 900;
  }
  .group-score-trophy {
    display: grid;
    place-items: center;
    color: #c9832f;
    animation: group-score-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .group-score-trophy :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
  }
  .group-score-board {
    display: grid;
    gap: 0.15rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.9rem;
    font-variant-numeric: tabular-nums;
  }
  .group-score-board li {
    display: grid;
    grid-template-columns: 2rem 1fr auto;
    padding: 0.2rem 0.45rem;
    border-radius: 0.6rem;
    animation: group-score-row 0.35s ease-out both;
    animation-delay: calc(var(--i) * 60ms + 150ms);
  }
  .group-score-board li.me {
    background: rgba(230, 165, 39, 0.2);
    font-weight: 900;
  }
  .group-score-row {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .group-score-row .name {
    text-decoration: underline dotted;
    text-underline-offset: 0.2em;
  }
  .group-score-board .name {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .group-score small {
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.65;
  }
  @keyframes group-score-pop {
    from {
      scale: 0.2;
      rotate: -40deg;
    }
  }
  @keyframes group-score-row {
    from {
      opacity: 0;
      translate: 0 0.4rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .group-score-trophy,
    .group-score-board li {
      animation: none;
    }
  }
</style>
