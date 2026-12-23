<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { playableLanguages, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { readVocabularyProgressByLanguage } from '#lib/vocab/spacedRepetition.js';
  import { readGrammarProgressByLanguage } from '#lib/grammar/learning.js';
  import { readMissedWords } from '#lib/story/missedWords.js';
  import { readReviewLedger, type ReviewLedger } from '#lib/review/ledger.js';
  import { activityFor, readActivity, type ActivityEvent } from '#lib/progress/activity.js';
  import { buildWeeklyRecap, weekStartTimestamp } from '#lib/progress/weeklyRecap.js';
  import { cloudSync } from '#lib/sync/cloudSync.svelte.js';
  import { dailyActivity, modeShares } from '#lib/progress/statsView.js';
  import type { ActivityKind } from '#lib/progress/activity.js';
  import SyncHint from '#lib/sync/SyncHint.svelte';
  import { formatWeekday } from '#lib/format/format.js';
  import ExamCoach from '#lib/progress/ExamCoach.svelte';
  import ProgressRecords from '#lib/progress/ProgressRecords.svelte';
  import ProgressStreak from '#lib/progress/ProgressStreak.svelte';
  import ProgressProfile from '#lib/progress/ProgressProfile.svelte';

  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  const labels = $derived({
    title: m.stats_title({}, { locale: settings.interfaceLocale }),
    streakModeDone: m.streak_mode_done({}, { locale: settings.interfaceLocale }),
    story: m.story_title({}, { locale: settings.interfaceLocale }),
    reading: m.reading_title({}, { locale: settings.interfaceLocale }),
    listen: m.story_listen({}, { locale: settings.interfaceLocale }),
    pronunciation: m.mode_pronunciation({}, { locale: settings.interfaceLocale }),
    today: m.stats_today({}, { locale: settings.interfaceLocale }),
    modeCrossword: m.mode_crossword({}, { locale: settings.interfaceLocale }),
    modeDefinitions: m.mode_definitions({}, { locale: settings.interfaceLocale }),
    modeWordle: m.mode_wordle({}, { locale: settings.interfaceLocale }),
    modeHangman: m.mode_hangman({}, { locale: settings.interfaceLocale }),
    modeAnagram: m.mode_anagram({}, { locale: settings.interfaceLocale }),
    modePairs: m.mode_pairs({}, { locale: settings.interfaceLocale }),
    alltag: m.mode_alltag({}, { locale: settings.interfaceLocale }),
    vocab: m.stats_vocab({}, { locale: settings.interfaceLocale }),
    grammar: m.mode_grammar({}, { locale: settings.interfaceLocale }),
    wordsPracticed: m.stats_words_practiced({}, { locale: settings.interfaceLocale }),
    grammarPracticed: m.stats_grammar_practiced({}, { locale: settings.interfaceLocale }),
    repetitions: m.stats_repetitions({}, { locale: settings.interfaceLocale }),
    nothingYet: m.stats_nothing_yet({}, { locale: settings.interfaceLocale }),
    topWords: m.stats_top_words({}, { locale: settings.interfaceLocale }),
    trickyWords: m.stats_tricky_words({}, { locale: settings.interfaceLocale }),
    noneYet: m.stats_none_yet({}, { locale: settings.interfaceLocale }),
    weekTitle: m.week_title({}, { locale: settings.interfaceLocale }),
    weekWords: m.week_words({}, { locale: settings.interfaceLocale }),
    weekMinutes: m.week_minutes({}, { locale: settings.interfaceLocale }),
    weekBestStreak: m.week_best_streak({}, { locale: settings.interfaceLocale }),
    weekHardest: m.week_hardest({}, { locale: settings.interfaceLocale }),
    weekEmpty: m.week_empty({}, { locale: settings.interfaceLocale }),
  });

  // The whole page is about the language being learned right now; switching it in Settings
  // switches every number here. Tricky words are the ones most often answered wrong (missedWords.ts).
  const vocabProgress = $derived(readVocabularyProgressByLanguage([settings.lang]));
  const grammarProgress = $derived(readGrammarProgressByLanguage([settings.lang]));
  const learningLanguage = $derived(
    playableLanguages.find((language) => language.code === settings.lang) ?? playableLanguages[0]!,
  );
  const practicedLanguages = $derived([
    {
      ...learningLanguage,
      vocab: vocabProgress[settings.lang],
      grammar: grammarProgress[settings.lang],
      trickyWords: readMissedWords(settings.lang)
        .sort((left, right) => right.count - left.count)
        .slice(0, 5),
    },
  ]);

  // Milestones and the weekly recap read the activity log and the shared review ledger. Both are
  // loaded on the client so server rendering never sees a half-empty history.
  let allActivity = $state<ActivityEvent[]>([]);
  let allLedger = $state<ReviewLedger>({});
  const activity = $derived(activityFor(allActivity, settings.lang));
  const ledger = $derived(
    Object.fromEntries(
      Object.entries(allLedger).filter(([key]) => key.startsWith(`${settings.lang}:`)),
    ) as ReviewLedger,
  );

  // The week as bars (minutes per day) and the modes played most this week.
  const week = $derived(dailyActivity(activity));
  const weekMax = $derived(Math.max(1, ...week.map((day) => day.minutes)));
  const topModes = $derived(modeShares(activity, weekStartTimestamp()).slice(0, 4));
  const dayName = $derived.by(() => {
    const context = settings.formatContext;
    return (start: number) => formatWeekday(context, start, 'short');
  });
  const minutesLabel = (count: number) =>
    m.stats_minutes_short({ count: num(count) }, { locale: settings.interfaceLocale });
  const kindNames = $derived<Record<ActivityKind, string>>({
    vocab: m.stats_vocab({}, { locale: settings.interfaceLocale }),
    grammar: m.mode_grammar({}, { locale: settings.interfaceLocale }),
    reading: m.reading_title({}, { locale: settings.interfaceLocale }),
    story: m.story_title({}, { locale: settings.interfaceLocale }),
    listen: m.story_listen({}, { locale: settings.interfaceLocale }),
    pronunciation: m.mode_pronunciation({}, { locale: settings.interfaceLocale }),
    circle: m.mode_crossword({}, { locale: settings.interfaceLocale }),
    wordle: m.mode_wordle({}, { locale: settings.interfaceLocale }),
    hangman: m.mode_hangman({}, { locale: settings.interfaceLocale }),
    anagram: m.mode_anagram({}, { locale: settings.interfaceLocale }),
    pairs: m.mode_pairs({}, { locale: settings.interfaceLocale }),
    taboo: m.mode_taboo({}, { locale: settings.interfaceLocale }),
    alltag: m.mode_alltag({}, { locale: settings.interfaceLocale }),
    tricky_cleared: '',
  });
  const weekly = $derived(
    buildWeeklyRecap({
      ledger,
      activity,
      bestStreak: settings.streak.bestStreak,
      since: weekStartTimestamp(),
    }),
  );

  function spellingOf(language: Language, word: string) {
    return wordMetadata[language]?.[word.toLocaleUpperCase()]?.spelling ?? word.toLocaleLowerCase();
  }

  onMount(() => {
    allActivity = readActivity();
    allLedger = readReviewLedger();
  });
</script>

<section
  class="flex-1 min-h-0 m-0 px-[clamp(1rem,5vw,2rem)] pb-[clamp(1rem,5vw,2rem)] pt-[clamp(2.9rem,10vw,3.6rem)] overflow-x-hidden overflow-y-auto bg-transparent"
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
  aria-label={labels.title}
>
  <h1
    class="m-0 text-center text-base-content font-['DM_Serif_Display',serif] text-[clamp(1.6rem,7vw,2.2rem)] font-normal tracking-[-.03em] leading-none"
  >
    {labels.title}
  </h1>

  <!-- A tablet or desktop shows the panels in two columns; a phone keeps the single scroll.
       The two wrappers disappear on a phone (display:contents), so the reading order is unchanged. -->
  <div class="progress-columns">
    <div class="progress-col">
      <ProgressProfile />

      <!-- Not signed in with Telegram yet: the offer to save progress there (and to buy bundles and Pro). -->
      {#if cloudSync.linked === false}
        <div class="mt-4"><SyncHint /></div>
      {/if}

      <ExamCoach />
    </div>

    <div class="progress-col">
      <h2 class="progress-group">{m.coach_keep_going({}, { locale: settings.interfaceLocale })}</h2>
      <ProgressStreak />
      <ProgressRecords />

      <!-- Weekly recap: what actually happened this week, not a guessed average. -->
      <section class="panel-play mt-4 px-4 pt-[.9rem] pb-4" aria-labelledby="progress-week-heading">
        <h2
          id="progress-week-heading"
          class="m-0 text-accent text-[.8125rem] font-extrabold tracking-[.12em] uppercase"
        >
          {labels.weekTitle}
        </h2>
        <figure class="week-chart">
          <figcaption>{m.stats_week_chart({}, { locale: settings.interfaceLocale })}</figcaption>
          <!-- Bars carry minutes; only today and the busiest day get a number, the rest show it on hover. -->
          <div class="week-bars" aria-hidden="true">
            {#each week as day (day.start)}
              <div
                class="week-bar"
                class:today={day.today}
                title={`${dayName(day.start)}: ${minutesLabel(day.minutes)}`}
              >
                <span class="week-value tabular-nums"
                  >{#if day.minutes > 0 && (day.today || day.minutes === weekMax)}{num(day.minutes)}{/if}</span
                >
                <span
                  class="week-fill"
                  class:empty={day.minutes === 0}
                  style:height={`${day.minutes > 0 ? Math.max(6, (day.minutes / weekMax) * 100) : 0}%`}
                ></span>
                <span class="week-day">{dayName(day.start)}</span>
              </div>
            {/each}
          </div>
          <table class="sr-only">
            <caption>{m.stats_week_chart({}, { locale: settings.interfaceLocale })}</caption>
            <tbody
              >{#each week as day (day.start)}<tr
                  ><th scope="row">{dayName(day.start)}</th><td>{minutesLabel(day.minutes)}</td></tr
                >{/each}</tbody
            >
          </table>
        </figure>
        <dl class="m-0 mt-[.6rem] grid grid-cols-2 gap-x-4 gap-y-[.55rem]">
          <div class="grid gap-[.1rem]">
            <dd class="m-0 order-1 font-['DM_Serif_Display',serif] text-[1.5rem] leading-none text-base-content">
              {num(weekly.wordsMastered)}
            </dd>
            <dt class="order-2 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
              {labels.weekWords}
            </dt>
          </div>
          <div class="grid gap-[.1rem]">
            <dd class="m-0 order-1 font-['DM_Serif_Display',serif] text-[1.5rem] leading-none text-base-content">
              {num(weekly.minutes)}
            </dd>
            <dt class="order-2 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
              {labels.weekMinutes}
            </dt>
          </div>
          <div class="grid gap-[.1rem]">
            <dd class="m-0 order-1 font-['DM_Serif_Display',serif] text-[1.5rem] leading-none text-base-content">
              {num(weekly.bestStreak)}
            </dd>
            <dt class="order-2 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
              {labels.weekBestStreak}
            </dt>
          </div>
          <div class="grid gap-[.1rem] min-w-0">
            <dd class="m-0 order-1 truncate text-base-content text-[.95rem] font-extrabold leading-[1.9]">
              {weekly.hardestWord ?? '—'}
            </dd>
            <dt class="order-2 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
              {labels.weekHardest}
            </dt>
          </div>
        </dl>
        {#if topModes.length > 0}
          <p class="m-0 mt-[.7rem] text-base-content/60 text-[.8125rem] font-extrabold tracking-[.06em] uppercase">
            {m.stats_most_played({}, { locale: settings.interfaceLocale })}
          </p>
          <ul class="mode-shares">
            {#each topModes as mode (mode.kind)}
              <li>
                <span class="mode-share-name">{kindNames[mode.kind]}</span><span
                  class="mode-share-bar"
                  aria-hidden="true"><span style:width={`${Math.round(mode.share * 100)}%`}></span></span
                ><b class="tabular-nums">{num(mode.count)}</b>
              </li>
            {/each}
          </ul>
        {/if}
        {#if weekly.wordsMastered === 0 && weekly.minutes === 0}
          <p class="m-0 mt-[.5rem] text-base-content/55 text-[.84rem] font-bold">{labels.weekEmpty}</p>
        {/if}
      </section>

      <!-- Your words in the learning language: the tricky ones to repeat and the most practised -->
      <section class="panel-play mt-4 px-4 pt-[.9rem] pb-4" aria-labelledby="progress-words-heading">
        <div class="flex items-baseline justify-between gap-3">
          <h2
            id="progress-words-heading"
            class="m-0 text-accent text-[.8125rem] font-extrabold tracking-[.12em] uppercase"
          >
            {m.coach_words({ language: learningLanguage.label }, { locale: settings.interfaceLocale })}
          </h2>
          {#if vocabProgress[settings.lang]}<span
              class="text-base-content/55 text-[.8125rem] font-extrabold tabular-nums"
              >{labels.wordsPracticed}: {num(vocabProgress[settings.lang]!.wordsPracticed)}</span
            >{/if}
        </div>
        <div class="grid grid-cols-2 gap-4 mt-[.6rem]">
          {#each [{ heading: labels.trickyWords, words: practicedLanguages[0]!.trickyWords.map( (entry) => ({ word: entry.word, count: entry.count }) ) }, { heading: labels.topWords, words: vocabProgress[settings.lang]?.mostRepeated.map( (entry) => ({ word: entry.word, count: entry.repetitions }) ) ?? [] }] as list (list.heading)}
            <div class="min-w-0">
              <h3 class="m-0 text-base-content/60 text-[.8125rem] font-extrabold tracking-[.08em] uppercase">
                {list.heading}
              </h3>
              {#if list.words.length > 0}
                <ol class="m-0 mt-[.3rem] p-0 list-none grid gap-[.2rem]">
                  {#each list.words as entry (entry.word)}
                    <li class="flex items-center justify-between gap-2 text-base-content text-[.875rem] font-bold">
                      <span class="truncate" lang={settings.lang} dir={scriptDirection(settings.lang)}
                        >{spellingOf(settings.lang, entry.word)}</span
                      ><span class="text-base-content/50 tabular-nums">{num(entry.count)}×</span>
                    </li>
                  {/each}
                </ol>
              {:else}
                <p class="m-0 mt-[.3rem] text-base-content/50 text-[.84rem] font-bold">{labels.noneYet}</p>
              {/if}
            </div>
          {/each}
        </div>
        {#if practicedLanguages[0]!.trickyWords.length}<a
            class="btn-play btn-play-soft btn-play-sm mt-[.7rem]"
            href="/repeat">{m.coach_repeat({}, { locale: settings.interfaceLocale })}</a
          >{/if}
      </section>
    </div>
  </div>
</section>

<style>
  /* A phone keeps the single column: the wrappers vanish from the layout entirely. */
  .progress-columns,
  .progress-col {
    display: contents;
  }
  /* Two columns from tablet width up: the panels find a place next to each other instead of
     trailing down one long phone column. */
  @media (min-width: 900px) {
    .progress-columns {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
      column-gap: 1rem;
      margin-top: 1.1rem;
    }
    .progress-col {
      display: block;
    }
    .progress-col > :global(*) {
      margin-top: 0;
    }
    .progress-col > :global(* + *) {
      margin-top: 0.9rem;
    }
    .progress-columns > .progress-col:last-child > :global(:first-child) {
      margin-top: 0;
    }
  }
  .progress-group {
    margin: 1.6rem 0 0;
    color: var(--color-accent);
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    text-align: center;
  }
  .week-chart {
    margin: 0.7rem 0 0.2rem;
  }
  .week-chart figcaption {
    color: var(--text-soft);
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .week-bars {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 0.35rem;
    height: 7rem;
    margin-top: 0.45rem;
    padding-bottom: 1.1rem;
    position: relative;
    background: linear-gradient(rgba(23, 42, 69, 0.1), rgba(23, 42, 69, 0.1)) left bottom 1.1rem / 100% 1px no-repeat;
  }
  .week-bar {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    min-width: 0;
    cursor: default;
  }
  .week-fill {
    width: min(100%, 1.6rem);
    border-radius: 4px 4px 0 0;
    background: #e6a527;
    transition: height 0.45s cubic-bezier(0.23, 1, 0.32, 1);
    transform-origin: bottom center;
    animation: week-grow 0.55s cubic-bezier(0.34, 1.4, 0.64, 1) both;
  }
  @keyframes week-grow {
    from {
      scale: 1 0;
    }
  }
  @supports (animation-delay: calc(sibling-index() * 0.05s)) {
    .week-bar {
      --week-index: calc(sibling-index() - 1);
    }
    .week-bar .week-fill {
      animation-delay: calc(var(--week-index) * 0.05s);
    }
  }
  @supports not (animation-delay: calc(sibling-index() * 0.05s)) {
    .week-bar:nth-child(2) .week-fill {
      animation-delay: 0.05s;
    }
    .week-bar:nth-child(3) .week-fill {
      animation-delay: 0.1s;
    }
    .week-bar:nth-child(4) .week-fill {
      animation-delay: 0.15s;
    }
    .week-bar:nth-child(5) .week-fill {
      animation-delay: 0.2s;
    }
    .week-bar:nth-child(6) .week-fill {
      animation-delay: 0.25s;
    }
    .week-bar:nth-child(7) .week-fill {
      animation-delay: 0.3s;
    }
  }
  .week-bar.today .week-fill {
    background: #c9832f;
  }
  .week-value {
    margin-bottom: 0.15rem;
    color: var(--play-ink, #172a45);
    font-size: 0.8125rem;
    font-weight: 900;
    line-height: 1;
  }
  .week-day {
    position: absolute;
    bottom: -1.1rem;
    color: var(--text-soft);
    font-size: 0.8125rem;
    font-weight: 800;
    white-space: nowrap;
  }
  .week-bar.today .week-day {
    color: var(--play-ink, #172a45);
    font-weight: 900;
  }
  .mode-shares {
    margin: 0.35rem 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.3rem;
  }
  .mode-shares li {
    display: grid;
    grid-template-columns: minmax(5rem, 7.5rem) 1fr auto;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8125rem;
    font-weight: 800;
    color: var(--play-ink, #172a45);
  }
  .mode-share-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mode-share-bar {
    height: 0.4rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.08);
    overflow: hidden;
  }
  .mode-share-bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #e6a527;
  }
  @media (prefers-reduced-motion: reduce) {
    .week-fill {
      transition: none;
      animation: none;
    }
  }
  :global(html.dark) .week-bars {
    background-image: linear-gradient(rgba(255, 253, 247, 0.16), rgba(255, 253, 247, 0.16));
  }
  :global(html.dark) .mode-share-bar {
    background: rgba(255, 253, 247, 0.14);
  }
  :global(html.dark) .week-bar.today .week-fill {
    background: #f0c06a;
  }
</style>
