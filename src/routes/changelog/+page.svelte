<!--
  The version history as its own page (/changelog). The releases come bundled from CHANGELOG.md, so
  it works offline. The newest release is marked as seen once the page opens; releases the learner
  has not looked at yet carry a badge, read before the marking. The sheet after an update links here
  too.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { formatDate, isolateLtr } from '#lib/format/format.js';
  import {
    CHANGE_TYPES,
    groupByScope,
    unseenReleases,
    type ChangeType,
    type ChangelogRelease,
  } from '#lib/app/changelog.js';
  import { lastSeenVersion, markVersionSeen } from '#lib/app/changelogSeen.js';
  import { releases } from '#lib/app/releases.js';
  import IconChevron from '~icons/material-symbols/expand-more-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const direction = $derived(getTextDirection(settings.interfaceLocale));
  let unseen = $state<Set<string>>(new Set());

  // The changelog is English throughout: its own section names instead of the interface language.
  const sectionTitle: Record<ChangeType, string> = {
    new: 'New features',
    improved: 'Improved',
    fixed: 'Fixes',
    migration: 'Migration',
    known: 'Known issues',
  };

  onMount(() => {
    // Read before the newest release counts as seen, so the badges last this visit.
    unseen = new Set(unseenReleases(releases, lastSeenVersion()).map((release) => release.date));
    const newest = releases[0];
    if (newest) markVersionSeen(newest.date);
  });

  function releaseDate(release: ChangelogRelease) {
    const text = formatDate(settings.formatContext, Date.parse(`${release.date}T12:00:00Z`), 'long', 'UTC');
    return settings.formatContext.learning && direction === 'rtl' ? isolateLtr(text) : text;
  }
</script>

<svelte:head>
  <title>{m.changelog_title({}, locale)} · WordCircle</title>
</svelte:head>

<section class="changelog-page" dir={direction} lang={settings.interfaceLocale} aria-labelledby="changelog-title">
  <div class="changelog-inner">
    <header class="changelog-header">
      <p class="changelog-kicker">{m.changelog_settings({}, locale)}</p>
      <h1 id="changelog-title" class="changelog-title">{m.changelog_title({}, locale)}</h1>
      <p class="changelog-version">{m.changelog_version({ date: __APP_VERSION__ }, locale)}</p>
      <p class="changelog-lead" lang="en" dir="ltr">{m.changelog_lead({}, locale)}</p>
    </header>

    <div class="changelog-list">
      {#each releases as release, index (release.date)}
        <details class="panel-play changelog-release" open={index < 2 || unseen.has(release.date)}>
          <!-- Folded, the entry still says what it was: the day on top, the summary under it. -->
          <summary>
            <span class="changelog-when">
              <time class="changelog-date" datetime={release.date}>{releaseDate(release)}</time>
              {#if unseen.has(release.date)}<span class="changelog-badge">{m.changelog_unseen({}, locale)}</span>{/if}
            </span>
            {#if release.summary}<span class="changelog-title-line" dir="auto">{release.summary}</span>{/if}
            <span class="changelog-chevron" aria-hidden="true"><IconChevron /></span>
          </summary>
          <div class="changelog-details" dir="ltr" lang="en">
            {#each CHANGE_TYPES as type}
              {@const groups = release.entries[type] ? groupByScope(release.entries[type]) : []}
              {#if groups.length}
                <h2 class={`changelog-type changelog-type-${type}`}>{sectionTitle[type]}</h2>
                {#each groups as group}
                  {#if group.scope}<h3 class="changelog-scope" dir="ltr">{group.scope}</h3>{/if}
                  <ul>
                    {#each group.entries as entry}<li>{entry}</li>{/each}
                  </ul>
                {/each}
              {/if}
            {/each}
          </div>
        </details>
      {/each}
    </div>
  </div>
</section>

<style>
  .changelog-page {
    --hub-max: 56rem;
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    padding: var(--layout-top) max(var(--layout-gutter), calc((100% - var(--hub-max)) / 2)) var(--layout-bottom);
    overflow-x: clip;
    overflow-y: auto;
    color: var(--text);
    font-family: var(--font-body);
  }
  .changelog-inner {
    display: grid;
    gap: var(--layout-gap);
    width: 100%;
  }
  .changelog-header {
    display: grid;
    gap: 0.25rem;
    padding-bottom: 0.95rem;
    border-bottom: 2px solid var(--line);
  }
  .changelog-kicker {
    margin: 0;
    color: var(--clay-text);
    font-size: 0.75rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .changelog-title {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: var(--layout-title);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .changelog-version {
    margin: 0.15rem 0 0;
    color: var(--text-soft);
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .changelog-lead {
    margin: 0.35rem 0 0;
    max-width: 42rem;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 600;
    line-height: 1.5;
  }
  .changelog-list {
    display: grid;
    gap: 0.8rem;
  }
  .changelog-release {
    overflow: clip;
    scroll-margin-top: 1rem;
  }
  .changelog-release summary {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.25rem 0.75rem;
    padding: 0.8rem 0.95rem;
    cursor: pointer;
    list-style: none;
    transition: background-color var(--dur-quick) ease;
  }
  .changelog-release summary::-webkit-details-marker {
    display: none;
  }
  .changelog-release summary:hover {
    background: color-mix(in oklch, var(--sun) 10%, transparent);
  }
  .changelog-release summary:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: -3px;
    border-radius: inherit;
  }
  .changelog-when {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
  }
  .changelog-badge {
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .changelog-date {
    color: var(--clay-text);
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .changelog-title-line {
    grid-column: 1 / -1;
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.15rem;
    font-weight: 400;
    line-height: 1.2;
  }
  .changelog-chevron {
    grid-row: 1;
    grid-column: 2;
    display: grid;
    place-items: center;
    color: var(--text-soft);
    transition: rotate var(--dur-quick) ease;
  }
  .changelog-chevron :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
  }
  .changelog-release[open] .changelog-chevron {
    rotate: 180deg;
  }
  .changelog-details {
    padding: 0.1rem 0.95rem 1rem;
    border-top: 1.5px dashed var(--line-soft);
  }
  .changelog-details ul {
    margin: 0 0 0.55rem;
    padding-inline-start: 1.1rem;
    list-style: disc;
    color: var(--text-soft);
    font-size: 0.9rem;
    line-height: 1.5;
  }
  .changelog-details ul:last-child {
    margin-bottom: 0;
  }
  .changelog-details li {
    margin-block: 0.18rem;
  }
  .changelog-details li::marker {
    color: var(--sun);
  }
  .changelog-type {
    margin: 0.95rem 0 0.3rem;
    color: var(--clay-text);
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.13em;
    text-transform: uppercase;
  }
  .changelog-type-fixed {
    color: var(--go);
  }
  .changelog-scope {
    margin: 0.55rem 0 0.15rem;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  :global(html.dark) .changelog-type {
    color: var(--sun);
  }
  :global(html.dark) .changelog-type-fixed {
    color: #8ed8a2;
  }
  :global(html.dark) .changelog-release summary:hover {
    background: color-mix(in oklch, var(--sun) 12%, transparent);
  }
  @media (prefers-reduced-motion: reduce) {
    .changelog-chevron,
    .changelog-release summary {
      transition: none;
    }
  }
  @media (min-width: 700px) {
    .changelog-release summary {
      padding: 0.9rem 1.1rem;
    }
    .changelog-details {
      padding: 0.15rem 1.1rem 1.15rem;
    }
  }
</style>
