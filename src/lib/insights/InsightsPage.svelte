<!--
  Insights: what the learner's own event log says about their practice. Activity over the last
  eight weeks, how often a day of practice was followed by another, how the modes compare, what
  pictures and animated explanations did for recall (experiments.ts), and the content they
  flagged as wrong. The memory map of the current level lives here too. Everything is computed
  here, on the device, from data that never leaves it.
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
  import { EXPERIMENTS, presentationReport, type ArmResult, type ExperimentKey } from '#lib/experiments/experiments.js';
  import { variant } from '#lib/experiments/experiments.svelte.js';
  import { flagsAsText, readFlags, removeFlag, writeFlags, type ContentFlag } from '#lib/content/flags.js';
  import { dailyActivity, modeAccuracy, returnRates } from './insights.js';
  import MemoryMap from '#lib/progress/MemoryMap.svelte';
  import { readLocalTelemetry } from '#lib/stats/telemetry.js';
  import IconCopy from '~icons/material-symbols/content-copy-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  const DAYS = 56;
  const locale = $derived({ locale: settings.interfaceLocale });
  let events = $state<LearningEvent[]>([]);
  let loaded = $state(false);
  let flags = $state<ContentFlag[]>([]);
  let copied = $state(false);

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
  const pictures = $derived(presentationReport(mine, 'image'));
  const animations = $derived(presentationReport(mine, 'animation'));
  const experimentKeys = Object.keys(EXPERIMENTS) as ExperimentKey[];
  // Readable names for the experiment keys, so the learner never sees the internal id.
  const experimentNames = $derived<Record<ExperimentKey, string>>({
    'teaching-animations': m.insights_animations({}, locale),
  });
  const telemetry = $derived(readLocalTelemetry().filter((b) => b.seconds > 0 || b.rounds > 0));
  const timeByMode = $derived(() => {
    const map = new Map<string, { seconds: number; rounds: number; correct: number; wrong: number }>();
    for (const b of telemetry) {
      const cur = map.get(b.mode) ?? { seconds: 0, rounds: 0, correct: 0, wrong: 0 };
      cur.seconds += b.seconds;
      cur.rounds += b.rounds;
      cur.correct += b.correct;
      cur.wrong += b.wrong;
      map.set(b.mode, cur);
    }
    return [...map.entries()].map(([mode, v]) => ({ mode, ...v })).sort((a, b) => b.seconds - a.seconds);
  });
  const totalSeconds = $derived(timeByMode().reduce((s, r) => s + r.seconds, 0));
  function fmtDuration(sec: number) {
    const minutes = Math.floor(sec / 60);
    const min = (count: number) => m.stats_minutes_short({ count: num(count) }, locale);
    if (minutes < 60) return min(minutes);
    return `${m.stats_hours_short({ count: num(Math.floor(minutes / 60)) }, locale)} ${min(minutes % 60)}`;
  }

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
    dictionary: m.dictionary_title({}, locale),
  });
  const percent = (value: number | null) => (value === null ? '–' : `${num(Math.round(value * 100))} %`);
  const armText = (result: ArmResult) =>
    result.answers
      ? m.insights_arm({ percent: percent(result.accuracy), count: num(result.answers) }, locale)
      : m.insights_no_data({}, locale);
  const dayLabel = (day: { ts: number; answers: number }) =>
    `${formatDate(settings.formatContext, new Date(day.ts), 'short')}: ${num(day.answers)}`;

  onMount(() => {
    flags = readFlags();
    void readEvents(Date.now() - 400 * 24 * 60 * 60 * 1000).then((all) => {
      events = all;
      loaded = true;
    });
  });

  function dropFlag(item: string) {
    flags = removeFlag(flags, item);
    writeFlags(flags);
  }
  async function copyFlags() {
    try {
      await navigator.clipboard.writeText(flagsAsText(flags));
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      /* no clipboard: the list is on screen to select by hand */
    }
  }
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

  <section class="panel-play" aria-labelledby="insights-time">
    <h2 id="insights-time">{m.insights_time_by_mode({}, locale)}</h2>
    {#if timeByMode().length}
      <p class="insights-note">{m.insights_total_time({ time: fmtDuration(totalSeconds) }, locale)}</p>
      <table>
        <thead
          ><tr
            ><th scope="col">{m.insights_mode({}, locale)}</th><th scope="col">{m.insights_time_spent({}, locale)}</th
            ><th scope="col">{m.insights_answers({}, locale)}</th><th scope="col">{m.insights_right({}, locale)}</th
            ></tr
          ></thead
        >
        <tbody>
          {#each timeByMode() as row (row.mode)}
            <tr>
              <th scope="row">{modeNames[row.mode as EventMode] ?? row.mode}</th>
              <td>{fmtDuration(row.seconds)}</td>
              <td>{num(row.rounds)}</td>
              <td>{row.rounds ? percent(row.correct / row.rounds) : '–'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {:else}
      <p class="insights-note">{loaded ? m.insights_no_time({}, locale) : m.insights_loading({}, locale)}</p>
    {/if}
  </section>

  <section class="panel-play" aria-labelledby="insights-experiments">
    <h2 id="insights-experiments">{m.insights_experiments({}, locale)}</h2>
    <p class="insights-note">{m.insights_experiments_hint({}, locale)}</p>
    <dl class="insights-compare">
      <div>
        <dt>{m.insights_pictures({}, locale)}</dt>
        <dd>{m.insights_with({}, locale)}: {armText(pictures.with)}</dd>
        <dd>{m.insights_without({}, locale)}: {armText(pictures.without)}</dd>
      </div>
      <div>
        <dt>{m.insights_animations({}, locale)}</dt>
        <dd>{m.insights_with({}, locale)}: {armText(animations.with)}</dd>
        <dd>{m.insights_without({}, locale)}: {armText(animations.without)}</dd>
      </div>
    </dl>
    <ul class="insights-variants">
      {#each experimentKeys as key (key)}
        <li><span>{experimentNames[key]}</span><b>{variant(key)}</b></li>
      {/each}
    </ul>
  </section>

  <section class="panel-play" aria-labelledby="insights-flags">
    <h2 id="insights-flags">{m.insights_flags({}, locale)}</h2>
    {#if flags.length}
      <ul class="insights-flags stagger-in">
        {#each flags as flag (flag.item)}
          {@const flagged =
            flag.kind === 'word' && flag.item.includes(':') ? flag.item.slice(flag.item.indexOf(':') + 1) : null}
          <li>
            <div>
              {#if flagged}<a class="insights-flag-word" href={`/dictionary?word=${encodeURIComponent(flagged)}`}
                  ><strong lang={flag.language}>{flag.text || flag.item}</strong></a
                >
              {:else}<strong lang={flag.language}>{flag.text || flag.item}</strong>{/if}
              {#if flag.note}<span>{flag.note}</span>{/if}
            </div>
            <button
              type="button"
              class="btn-play btn-play-round btn-play-sm btn-play-soft"
              onclick={() => dropFlag(flag.item)}
              aria-label={m.flag_remove({}, locale)}><IconClose aria-hidden="true" /></button
            >
          </li>
        {/each}
      </ul>
      <button type="button" class="btn-play btn-play-ink btn-play-sm" onclick={copyFlags}
        ><IconCopy aria-hidden="true" />{copied ? m.insights_copied({}, locale) : m.insights_copy({}, locale)}</button
      >
    {:else}
      <p class="insights-note">{m.insights_flags_empty({}, locale)}</p>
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
      grid-row: 3 / span 5;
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
  .insights-compare {
    display: grid;
    gap: 0.6rem;
    margin: 0;
  }
  .insights-compare dd {
    margin: 0.1rem 0 0;
    font-size: var(--text-sm);
    font-weight: 700;
  }
  .insights-variants {
    display: grid;
    gap: 0.3rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--text-xs);
  }
  .insights-variants li {
    display: flex;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.35rem 0.6rem;
    border-radius: 8px;
    background: color-mix(in oklch, currentColor 6%, transparent);
  }
  .insights-flags {
    display: grid;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .insights-flags li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.5rem 0.6rem;
    border: 2px solid var(--line-soft);
    border-radius: 12px;
  }
  .insights-flags div {
    display: grid;
    gap: 0.1rem;
    min-width: 0;
  }
  .insights-flags strong {
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
  }
  .insights-flag-word {
    color: inherit;
    text-decoration: underline;
    text-decoration-style: dotted;
    text-underline-offset: 3px;
  }
  .insights-flag-word:hover strong {
    color: var(--color-accent);
  }
  .insights-flags span {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .insights section > .btn-play {
    justify-self: start;
  }
</style>
