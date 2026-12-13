<!--
  The achievements grid of the progress page: one badge per achievement, each showing the learner's
  own character wearing the item it brings, with a meter and the numbers behind it.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import { checkAchievementRewards, cosmetics } from '#lib/profile/cosmetics.svelte.js';
  import {
    buildAchievements,
    readEarnedAchievements,
    unlockedCount,
    type AchievementId,
  } from '#lib/progress/achievements.js';
  import { achievementLabel } from '#lib/progress/achievementLabels.js';
  import { readActivity, type ActivityEvent } from '#lib/progress/activity.js';
  import { readScribbleWins } from '#lib/scribble/scribbleWins.js';
  import { readVocabularyProgressByLanguage } from '#lib/vocab/spacedRepetition.js';
  import IconCheck from '~icons/material-symbols/check-circle-rounded';

  // The panel reads its own data, so it can stand on any page (it lives on the profile).
  let activity = $state<ActivityEvent[]>([]);
  onMount(() => {
    activity = readActivity();
  });
  const masteredWords = $derived(readVocabularyProgressByLanguage([settings.lang])[settings.lang]?.masteredWords ?? 0);
  const achievements = $derived(
    buildAchievements({
      activity,
      bestStreak: settings.streak.bestStreak,
      masteredWords,
      scribbleWins: readScribbleWins(),
      earned: readEarnedAchievements(),
    }),
  );
  const unlocked = $derived(unlockedCount(achievements));
  // Finished badges hand out their character items.
  $effect(() => checkAchievementRewards({ bestStreak: settings.streak.bestStreak, masteredWords }));

  const locale = $derived({ locale: settings.interfaceLocale });
  const labels = $derived({
    achievementsTitle: m.achievements_title({}, locale),
    achievementsUnlocked: (done: number, total: number) =>
      m.achievements_unlocked({ done: num(done), total: num(total) }, locale),
    achievementsNone: m.achievements_none({}, locale),
  });
  const achievementLabels = $derived(
    Object.fromEntries(
      achievements.map((achievement) => [achievement.id, achievementLabel(achievement.id, locale) ?? achievement.id]),
    ) as Record<AchievementId, string>,
  );
  // Each badge shows the learner's own character wearing the piece it brings.
  function rewardLook(id: AchievementId) {
    const item = cosmetics[`achievement_${id}`];
    return { ...(settings.avatar ?? defaultAvatar), [item.part]: item.choice };
  }
</script>

<section class="panel-play mt-4 px-4 pt-[.9rem] pb-4" aria-labelledby="progress-achievements-heading">
  <div class="flex items-baseline justify-between gap-3">
    <h2
      id="progress-achievements-heading"
      class="m-0 text-accent text-[.8125rem] font-extrabold tracking-[.12em] uppercase"
    >
      {labels.achievementsTitle}
    </h2>
    <span class="text-base-content/55 text-[.8125rem] font-extrabold tabular-nums"
      >{labels.achievementsUnlocked(unlocked, achievements.length)}</span
    >
  </div>
  <ul class="achievement-grid stagger-in">
    {#each achievements as achievement (achievement.id)}
      <li class="achievement" class:done={achievement.done} title={m.stats_reward_item({}, locale)}>
        <span class="achievement-look" aria-hidden="true"
          ><StoryCharacter
            id="kumar"
            avatar={rewardLook(achievement.id)}
            mood={achievement.done ? 'happy' : 'curious'}
          /></span
        >
        <span class="achievement-label"
          >{#if achievement.done}<IconCheck class="achievement-check" aria-hidden="true" />{/if}{achievementLabels[
            achievement.id
          ]}</span
        >
        <span class="achievement-meter" aria-hidden="true"
          ><span style:width={`${Math.round((achievement.value / achievement.target) * 100)}%`}></span></span
        >
        <span class="achievement-progress tabular-nums">{num(achievement.value)}/{num(achievement.target)}</span>
      </li>
    {/each}
  </ul>
  {#if unlocked === 0}<p class="m-0 mt-[.5rem] text-base-content/55 text-[.8125rem] font-bold leading-[1.4]">
      {labels.achievementsNone}
    </p>{/if}
</section>

<style>
  .achievement-grid {
    margin: 0.6rem 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
    gap: 0.35rem;
  }
  .achievement {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto auto;
    column-gap: 0.45rem;
    row-gap: 0.2rem;
    align-items: center;
    padding: 0.4rem 0.5rem;
    border: 1.5px solid var(--play-line);
    border-radius: 0.6rem;
    opacity: 0.7;
  }
  .achievement.done {
    opacity: 1;
    background: rgba(230, 165, 39, 0.12);
    border-color: #e6a527;
  }
  .achievement-look {
    grid-row: 1 / span 3;
    display: block;
    width: 2.6rem;
    height: 3.25rem;
  }
  .achievement-look :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .achievement-meter {
    display: block;
    height: 0.3rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.1);
    overflow: hidden;
  }
  .achievement-meter span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #e6a527;
  }
  .achievement.done .achievement-meter span {
    background: #34824d;
  }
  .achievement-label {
    color: var(--play-ink, #172a45);
    font-size: 0.84rem;
    font-weight: 800;
    line-height: 1.25;
  }
  .achievement-label :global(.achievement-check) {
    width: 0.8rem;
    height: 0.8rem;
    margin-inline-end: 0.2rem;
    vertical-align: -0.12rem;
    color: #34824d;
  }
  .achievement-progress {
    color: var(--play-ink, #172a45);
    opacity: 0.55;
    font-size: 0.8125rem;
    font-weight: 800;
  }
  :global(html.dark) .achievement {
    border-color: rgba(255, 253, 247, 0.2);
  }
  :global(html.dark) .achievement.done {
    border-color: #e6a527;
    background: rgba(230, 165, 39, 0.16);
  }
  :global(html.dark) .achievement-meter {
    background: rgba(255, 253, 247, 0.14);
  }
</style>
