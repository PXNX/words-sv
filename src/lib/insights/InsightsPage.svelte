<!--
  Insights: what the learner's own event log says about their practice. Activity over the last
  eight weeks, how often a day of practice was followed by another, and how the modes compare.
  The memory map of the current level lives here too. Everything is computed here, on the device,
  from data that never leaves it.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { formatDate } from '#lib/format/format.js';
  import { readEvents } from '#lib/progress/eventLog.js';
  import type { EventMode, LearningEvent } from '#lib/progress/events.js';
  import { dailyActivity, modeAccuracy, returnRates } from './insights.js';
  import MemoryMap from '#lib/progress/MemoryMap.svelte';

  const DAYS = 56;
  const locale = $derived({ locale: settings.interfaceLocale });
  let events = $state<LearningEvent[]>([]);
  let loaded = $state(false);

  const mine = $derived(events.filter((event) => event.lang === settings.lang));
  const days = $derived(dailyActivity(mine, DAYS));
  const busiest = $derived(Math.max(1, ...days.map((day) => day.answers)));
  const weeks = $derived(Array.from({ length: DAYS / 7 }, (_, index) => days.slice(index * 7, index * 7 + 7)));
  const totals = $derived({
    answers: days.reduce((sum, day) => sum + day.answers, 0),
    activeDays: days.filter((day) => day.answers > 0).length,
  });
  const activitySummary = $derived(
    totals.activeDays === 1
      ? m.insights_activity_one_day({ answers: num(totals.answers) }, locale)
      : m.insights_activity_summary({ answers: num(totals.answers), days: num(totals.activeDays) }, locale),
  );
  const rates = $derived(returnRates(mine));
  const modes = $derived(modeAccuracy(mine));

  const modeNames = $derived<Partial<Record<EventMode, string>>>({
    vocab: m.mode_word_quiz({}, locale),
    reading: m.reading_title({}, locale),
    listen: m.story_listen({}, locale),
    speak: m.mode_pronunciation({}, locale),
    write: m.group_sentence({}, locale),
    grammar: m.mode_grammar({}, locale),
    forms: m.grammar_forms({}, locale),
    story: m.story_title({}, locale),
    circle: m.mode_crossword({}, locale),
    wordle: m.mode_wordle({}, locale),
    hangman: m.mode_hangman({}, locale),
    taboo: m.mode_taboo({}, locale),
    alltag: m.mode_alltag({}, locale),
    conversation: m.mode_conversation({}, locale),
    scribble: m.mode_scribble({}, locale),
    dictionary: m.dictionary_title({}, locale),
  });
  const percent = (value: number | null) => (value === null ? '–' : `${num(Math.round(value * 100))} %`);
  const dayLabel = (day: { ts: number; answers: number }) =>
    `${formatDate(settings.formatContext, new Date(day.ts), 'short')}: ${num(day.answers)}`;

  onMount(() => {
    void readEvents(Date.now() - 400 * 24 * 60 * 60 * 1000).then((all) => {
      events = all;
      loaded = true;
    });
  });
</script>

<main class="insights" dir={getTextDirection(settings.interfaceLocale)} lang={settings.interfaceLocale}>
  <header>
    <div>
      <p class="insights-kicker">{m.insights_kicker({}, locale)}</p>
      <h1>{m.insights_title({}, locale)}</h1>
    </div>
  </header>
  <p class="insights-lead">{m.insights_lead({}, locale)}</p>

  <section class="panel-play" aria-labelledby="insights-activity">
    <h2 id="insights-activity">{m.insights_activity({}, locale)}</h2>
    <div class="heat" role="img" aria-label={activitySummary}>
      {#each weeks as week, index (index)}
        <div class="heat-week">
          {#each week as day (day.key)}
            <i
              class:empty={day.answers === 0}
              style={`--level:${day.answers ? 0.25 + 0.75 * (day.answers / busiest) : 0}`}
              title={dayLabel(day)}
            ></i>
          {/each}
        </div>
      {/each}
    </div>
    <p class="insights-note">
      {activitySummary}
    </p>
    <dl class="insights-facts">
      <div>
        <dt>{m.insights_next_day({}, locale)}</dt>
        <dd>{percent(rates.nextDay)}</dd>
      </div>
      <div>
        <dt>{m.insights_within_week({}, locale)}</dt>
        <dd>{percent(rates.withinWeek)}</dd>
      </div>
    </dl>
  </section>

  <MemoryMap />

  <section class="panel-play" aria-labelledby="insights-modes">
    <h2 id="insights-modes">{m.insights_modes({}, locale)}</h2>
    {#if modes.length}
      <table>
        <thead
          ><tr
            ><th scope="col">{m.insights_mode({}, locale)}</th><th scope="col">{m.insights_answers({}, locale)}</th><th
              scope="col">{m.insights_right({}, locale)}</th
            ><th scope="col">{m.insights_time({}, locale)}</th></tr
          ></thead
        >
        <tbody>
          {#each modes as row (row.mode)}
            <tr>
              <th scope="row">{modeNames[row.mode] ?? row.mode}</th>
              <td>{num(row.answers)}</td>
              <td><span class="bar" style={`--share:${row.accuracy}`}></span>{percent(row.accuracy)}</td>
              <td
                >{row.medianSeconds === null
                  ? '–'
                  : m.insights_seconds({ seconds: num(Math.round(row.medianSeconds * 10) / 10) }, locale)}</td
              >
            </tr>
          {/each}
        </tbody>
      </table>
    {:else}
      <p class="insights-note">{loaded ? m.insights_empty({}, locale) : m.insights_loading({}, locale)}</p>
    {/if}
  </section>
</main>

<style>
  .insights {
    --hub-max: 76rem;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: grid;
    align-content: start;
    gap: var(--layout-gap);
    padding: var(--layout-top) max(var(--layout-gutter), calc((100% - var(--hub-max)) / 2)) var(--layout-bottom);
    color: var(--text);
    font-family: var(--font-body);
  }
  /* A desktop puts the memory map beside the summary panels; the header spans both. */
  @media (min-width: 900px) {
    .insights {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: start;
      column-gap: var(--layout-gap);
    }
    /* The memory map is by far the tallest: it takes the second column, the rest stacks beside it. */
    .insights > :global(.memory) {
      grid-row: 3 / span 3;
      grid-column: 2;
    }
    .insights > header,
    .insights > .insights-lead {
      grid-column: 1 / -1;
    }
  }
  .insights header {
    display: grid;
    gap: 0.22rem;
    padding: 0;
  }
  .insights h1 {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: var(--layout-title);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
    text-align: start;
  }
  .insights-kicker,
  .insights h2 {
    margin: 0;
    color: var(--color-accent);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .insights-kicker {
    color: var(--clay-text);
    font-size: 0.75rem;
    letter-spacing: 0.14em;
  }
  .insights-lead {
    margin: 0;
    max-width: 46rem;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 600;
    line-height: 1.5;
  }
  .insights-note {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 1.5;
  }
  .insights section {
    display: grid;
    gap: 0.75rem;
    padding: 1rem 1.05rem 1.1rem;
  }
  /* Fixed cells keep this a compact contribution graph instead of stretching to the panel width. */
  .heat {
    display: flex;
    justify-content: start;
    gap: 3px;
    direction: ltr;
  }
  .heat-week {
    display: grid;
    gap: 3px;
  }
  .heat i {
    display: block;
    width: 14px;
    height: 14px;
    border-radius: 3px;
    background: color-mix(in oklch, var(--go) calc(var(--level) * 100%), var(--surface));
  }
  .heat i.empty {
    background: transparent;
    box-shadow: inset 0 0 0 1.5px var(--line-soft);
  }
  .insights-facts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
    margin: 0;
  }
  .insights-facts div {
    padding: 0.6rem 0.7rem;
    border: 2px solid var(--line-soft);
    border-radius: 12px;
  }
  .insights dt {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1.35;
  }
  .insights-facts dd {
    margin: 0.15rem 0 0;
    font-family: var(--font-display);
    font-size: 1.5rem;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  .insights table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  .insights th,
  .insights td {
    padding: 0.4rem 0.3rem;
    border-bottom: 1.5px solid var(--line-soft);
    text-align: start;
    font-weight: 700;
  }
  .insights thead th {
    color: var(--text-soft);
    font-weight: 800;
  }
  .insights tbody tr:last-child th,
  .insights tbody tr:last-child td {
    border-bottom: 0;
  }
  .bar {
    display: inline-block;
    width: 2.4rem;
    height: 0.45rem;
    margin-inline-end: 0.4rem;
    border-radius: 99px;
    background: linear-gradient(to right, var(--go) calc(var(--share) * 100%), var(--line-soft) 0);
    vertical-align: middle;
  }
  :global([dir='rtl']) .bar {
    background: linear-gradient(to left, var(--go) calc(var(--share) * 100%), var(--line-soft) 0);
  }
</style>
