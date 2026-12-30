<!--
  The streak panel of the progress page: the flame with today's ring and count, Lilith beside it,
  the daily goal pips and goal choice, freezes, the repair offer, and the Pro card.
  It owns the 30-second streak refresh, so the page around it stays stateless.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import {
    REPAIR_WORDS,
    VOCABULARY_GOALS,
    lilithFace,
    lilithMood,
    type StreakRepair,
  } from '#lib/streak/clientStreak.js';
  import IconFlame from '~icons/material-symbols/local-fire-department-rounded';
  import Companion from '#lib/story/Companion.svelte';
  import ProCard from '#lib/store/ProCard.svelte';
  import StoreSignIn from '#lib/store/StoreSignIn.svelte';
  import { cloudSync } from '#lib/sync/cloudSync.svelte.js';
  import { storeState } from '#lib/store/storeClient.svelte.js';
  import { formatNumber } from '#lib/format/format.js';
  import type { Mood } from '#lib/story/stories.js';

  const locale = $derived({ locale: settings.interfaceLocale });
  const linked = $derived(cloudSync.linked === true || storeState.linked === true);
  // Lilith turns loving at five days, happy once today is qualified, sad about a broken streak and
  // playfully shocked while the current one still waits for its session.
  const lilith = $derived(lilithMood(settings.streak));
  const streakMood = $derived<Mood>(lilithFace(lilith));
  const goalProgress = $derived(
    settings.streak.qualified
      ? 1
      : Math.min(1, settings.streak.vocabCorrect / Math.max(1, settings.streak.vocabularyGoal)),
  );

  const labels = $derived({
    streak: m.streak({}, locale),
    streakDone: m.streak_done({}, locale),
    streakTimeLeft: m.streak_time_left({}, locale),
    streakBest: m.streak_best({}, locale),
    streakGoalHint: m.streak_goal_hint({}, locale),
    streakGoalChoose: m.streak_goal_choose({}, locale),
    streakGoalWords: (count: number) => m.streak_goal_words({ count }, locale),
    dailyGoal: m.stats_daily_goal({}, locale),
    completed: m.completed({}, locale),
    streakFreezes: (count: number) => m.streak_freezes({ count }, locale),
    streakFreezeHint: m.streak_freeze_hint({}, locale),
    streakRepairHint: (count: number, need: number) => m.streak_repair_hint({ count, need }, locale),
    streakRepairCta: m.streak_repair_cta({}, locale),
    // "1 days" is wrong in every language, so a best of one day gets the plain invitation.
    streakRestart: (count: number) =>
      count > 1 ? m.streak_restart({ count }, locale) : m.streak_nudge_start({}, locale),
  });

  function formatMinutes(minutes: number) {
    const hours = Math.floor(minutes / 60);
    return hours > 0
      ? `${num(hours)}h ${formatNumber(settings.formatContext, minutes % 60, { minimumIntegerDigits: 2 })}m`
      : `${num(minutes)}m`;
  }

  let streakTimer: number | null = null;
  let repairOffer = $state<StreakRepair | null>(null);
  function refreshStreak() {
    return settings.refreshStreak().then(() => {
      repairOffer = settings.repairCandidate();
    });
  }
  onMount(() => {
    void refreshStreak();
    streakTimer = window.setInterval(() => void refreshStreak(), 30_000);
    return () => {
      if (streakTimer !== null) window.clearInterval(streakTimer);
    };
  });
</script>

<section class="panel-play mt-[1.2rem] px-4 pt-[.9rem] pb-4" aria-labelledby="progress-streak-heading">
  <div class="flex items-end justify-between gap-3">
    <div class="min-w-0">
      <h2
        id="progress-streak-heading"
        class="m-0 text-accent text-[.8125rem] font-extrabold tracking-[.12em] uppercase"
      >
        {labels.streak}
      </h2>
      <div class="mt-[.3rem] flex items-center gap-[.5rem]">
        <span class="relative grid place-items-center" aria-hidden="true">
          <svg class="progress-ring absolute w-[3.2rem] h-[3.2rem]" viewBox="0 0 36 36">
            <circle class="progress-ring-track" cx="18" cy="18" r="16" pathLength="100" />
            <circle
              class="progress-ring-value"
              cx="18"
              cy="18"
              r="16"
              pathLength="100"
              stroke-dasharray="100"
              stroke-dashoffset={100 - goalProgress * 100}
            />
          </svg>
          <IconFlame
            class={`w-[2.4rem] h-[2.4rem] ${settings.streak.qualified ? 'text-[#e8622c]' : 'text-base-content/30'}`}
          />
        </span>
        <strong class="font-['DM_Serif_Display',serif] text-[2.8rem] font-normal leading-none text-base-content"
          >{num(settings.streak.streakCount)}</strong
        >
      </div>
    </div>
    <span class="progress-lilith" class:loving={lilith === 'loving'}
      ><Companion id="lilith" mood={streakMood} />{#if lilith === 'loving'}<span
          class="progress-lilith-hearts"
          aria-hidden="true"><span>♥</span><span>♥</span></span
        >{/if}</span
    >
  </div>

  <div class="mt-[.8rem]">
    <div class="flex items-center justify-between gap-3 text-base-content text-[.84rem] font-extrabold">
      <span>{labels.dailyGoal}</span>
      <span class="tabular-nums"
        >{num(Math.min(settings.streak.vocabCorrect, settings.streak.vocabularyGoal))}/{num(
          settings.streak.vocabularyGoal,
        )}</span
      >
    </div>
    <div
      class="m-0 mt-[.35rem] flex gap-[.3rem]"
      role="progressbar"
      aria-valuenow={Math.min(settings.streak.vocabCorrect, settings.streak.vocabularyGoal)}
      aria-valuemin="0"
      aria-valuemax={settings.streak.vocabularyGoal}
      aria-label={labels.dailyGoal}
    >
      {#each Array.from({ length: settings.streak.vocabularyGoal }) as _, index (index)}
        <span
          class={`pip flex-1 h-[.6rem] ${index < settings.streak.vocabCorrect ? 'bg-[#34824d]' : 'bg-base-content/10'}`}
          aria-hidden="true"
        ></span>
      {/each}
    </div>
    <p class="m-0 mt-[.45rem] text-[.84rem] font-extrabold text-base-content/70">
      {#if settings.streak.qualified}{labels.streakDone}{:else}{labels.streakTimeLeft}: {formatMinutes(
          settings.streak.minutesRemaining,
        )}{/if}
    </p>
    <div class="mt-[.5rem] flex flex-wrap items-center gap-[.3rem]" role="group" aria-label={labels.streakGoalChoose}>
      {#each VOCABULARY_GOALS as goal (goal)}
        <button
          type="button"
          class="progress-goal"
          class:active={goal === settings.streak.vocabularyGoal}
          aria-pressed={goal === settings.streak.vocabularyGoal}
          onclick={() => void settings.setDailyGoal(goal)}>{labels.streakGoalWords(goal)}</button
        >
      {/each}
    </div>
    <p class="m-0 mt-[.3rem] text-base-content/55 text-[.8125rem] font-bold">{labels.streakGoalHint}</p>
    <p class="m-0 mt-[.2rem] text-base-content/55 text-[.8125rem] font-bold">
      {labels.streakFreezes(settings.streak.freezes)} · {labels.streakFreezeHint}
    </p>
    {#if repairOffer}
      <div class="mt-[.55rem] p-[.6rem] border border-base-content/25 rounded-[.6rem] bg-[#fff4d9] dark:bg-[#294666]">
        <p class="m-0 text-base-content text-[.8125rem] font-extrabold leading-[1.4]">
          {labels.streakRepairHint(repairOffer.streakCount, REPAIR_WORDS)}
        </p>
        <a class="btn-play btn-play-ink btn-play-sm mt-[.4rem]" href="/vocab?repair=1">{labels.streakRepairCta}</a>
      </div>
    {:else if !settings.streak.qualified && settings.streak.streakCount === 0 && settings.streak.bestStreak > 0}
      <p class="m-0 mt-[.35rem] text-base-content/65 text-[.8125rem] font-bold">
        {labels.streakRestart(settings.streak.bestStreak)}
      </p>
    {/if}
  </div>
  <!-- Signed in with Telegram: WordCircle Pro, which keeps the streak through one missed day a week. -->
  <div class="mt-[.7rem] grid gap-[.6rem]">
    <ProCard showSignIn={false} />{#if !linked}<StoreSignIn />{/if}
  </div>

  <dl
    class="m-0 mt-[.8rem] pt-[.7rem] grid grid-cols-2 border-t border-base-content/[.14] dark:border-base-content/[.22]"
  >
    <div class="grid gap-[.1rem] text-center">
      <dd class="m-0 order-1 font-['DM_Serif_Display',serif] text-[1.4rem] leading-none text-base-content">
        {num(settings.streak.bestStreak)}
      </dd>
      <dt class="order-2 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
        {labels.streakBest}
      </dt>
    </div>
    <div class="grid gap-[.1rem] text-center border-s border-base-content/[.14] dark:border-base-content/[.22]">
      <dd class="m-0 order-1 font-['DM_Serif_Display',serif] text-[1.4rem] leading-none text-base-content">
        {num(settings.completedRounds)}
      </dd>
      <dt class="order-2 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
        {labels.completed}
      </dt>
    </div>
  </dl>
</section>

<style>
  .pip {
    border: 2px solid var(--play-line);
    border-radius: 5px;
  }
  .progress-ring {
    rotate: -90deg;
    overflow: visible;
  }
  .progress-ring-track {
    fill: none;
    stroke: var(--play-line);
    stroke-width: 2.4;
    opacity: 0.28;
  }
  .progress-ring-value {
    fill: none;
    stroke: #34824d;
    stroke-width: 2.4;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.45s ease;
  }
  .progress-lilith {
    position: relative;
    display: block;
    flex: none;
  }
  .progress-lilith-hearts {
    position: absolute;
    inset: -0.5rem 0 auto;
    display: flex;
    justify-content: center;
    gap: 0.12rem;
    color: #d9546a;
    font-size: 0.95rem;
    line-height: 1;
    pointer-events: none;
  }
  .progress-lilith-hearts span {
    display: block;
    animation: progress-heart 2s ease-in-out infinite;
  }
  .progress-lilith-hearts span:last-child {
    margin-top: 0.35rem;
    font-size: 0.8125rem;
    animation-delay: 0.7s;
  }
  @keyframes progress-heart {
    0% {
      opacity: 0;
      translate: 0 0.3rem;
      scale: 0.7;
    }
    35% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      translate: 0 -1rem;
      scale: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .progress-lilith-hearts span {
      animation: none;
      opacity: 1;
    }
  }
  .progress-goal {
    min-height: 1.7rem;
    padding: 0.15rem 0.55rem;
    border: 1.5px solid var(--play-line);
    border-radius: 999px;
    background: transparent;
    color: var(--play-ink, #172a45);
    font-size: 0.8125rem;
    font-weight: 900;
    cursor: pointer;
  }
  .progress-goal.active {
    border-color: #172a45;
    background: #172a45;
    color: #fffdf7;
  }
  .progress-goal:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  :global(html.dark) .progress-goal.active {
    border-color: #e6a527;
    background: #e6a527;
    color: #172a45;
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .progress-goal {
      min-height: 2.75rem;
      padding-inline: 0.8rem;
    }
  }
</style>
