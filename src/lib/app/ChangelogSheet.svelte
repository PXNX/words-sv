<!--
  The whole version history as a bottom sheet over the settings (Settings → version history). The
  releases come bundled from CHANGELOG.md, so it works offline. The newest release is marked as seen
  as soon as the sheet opens; releases the learner has not looked at yet carry a badge, read before
  the marking. It replaced the /changelog page, and the sheet after an update opens it too.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { formatDate, isolateLtr } from '#lib/format/format.js';
  import BottomSheet from './BottomSheet.svelte';
  import { CHANGE_TYPES, groupByScope, unseenReleases, type ChangeType, type ChangelogRelease } from './changelog.js';
  import { lastSeenVersion, markVersionSeen } from './changelogSeen.js';
  import { releases } from './releases.js';
  import { changelogSheet } from './changelogSheet.svelte.js';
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

  // Read on every opening, before the newest release counts as seen, so the badges last this visit.
  $effect(() => {
    if (!changelogSheet.open) return;
    unseen = new Set(unseenReleases(releases, lastSeenVersion()).map((release) => release.date));
    const newest = releases[0];
    if (newest) markVersionSeen(newest.date);
  });

  function releaseDate(release: ChangelogRelease) {
    const text = formatDate(settings.formatContext, Date.parse(`${release.date}T12:00:00Z`), 'long', 'UTC');
    return settings.formatContext.learning && direction === 'rtl' ? isolateLtr(text) : text;
  }
</script>

<BottomSheet bind:open={changelogSheet.open} title={m.changelog_title({}, locale)}>
  <p class="changelog-version">{m.changelog_version({ date: __APP_VERSION__ }, locale)}</p>
  {#each releases as release, index (release.date)}
    <details class="panel-play changelog-release" open={index < 2 || unseen.has(release.date)}>
      <!-- Folded, the entry still says what it was: the day on top, the summary under it. -->
      <summary>
        <span class="changelog-when">
          <time class="changelog-date" datetime={release.date}>{releaseDate(release)}</time>
          {#if unseen.has(release.date)}<span class="changelog-badge">{m.changelog_unseen({}, locale)}</span>{/if}
        </span>
        {#if release.summary}<span class="changelog-title" dir="auto">{release.summary}</span>{/if}
        <span class="changelog-chevron" aria-hidden="true"><IconChevron /></span>
      </summary>
      <div class="changelog-details" dir="ltr" lang="en">
        {#each CHANGE_TYPES as type}
          {@const groups = release.entries[type] ? groupByScope(release.entries[type]) : []}
          {#if groups.length}
            <h3 class={`changelog-type-${type}`}>{sectionTitle[type]}</h3>
            {#each groups as group}
              {#if group.scope}<h4 class="changelog-scope" dir="ltr">{group.scope}</h4>{/if}
              <ul>
                {#each group.entries as entry}<li>{entry}</li>{/each}
              </ul>
            {/each}
          {/if}
        {/each}
      </div>
    </details>
  {/each}
</BottomSheet>

<style>
  .changelog-version {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.2rem 0.6rem;
    margin: 0;
    color: #596477;
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .changelog-release {
    padding: 0.65rem 0.8rem;
    scroll-margin-top: 1rem;
  }
  .changelog-release summary {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 0.2rem 0.6rem;
    cursor: pointer;
    list-style: none;
  }
  .changelog-release summary::-webkit-details-marker {
    display: none;
  }
  .changelog-release summary:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 3px;
    border-radius: 0.4rem;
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
    background: #e6a527;
    color: #172a45;
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .changelog-date {
    color: #a45e38;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .changelog-title {
    grid-column: 1 / -1;
    color: #243449;
    font-size: 0.95rem;
    font-weight: 800;
    line-height: 1.35;
  }
  .changelog-chevron {
    grid-row: 1;
    grid-column: 2;
    display: grid;
    place-items: center;
    color: #596477;
    transition: rotate 0.2s ease;
  }
  .changelog-chevron :global(svg) {
    width: 1.2rem;
    height: 1.2rem;
  }
  .changelog-release[open] .changelog-chevron {
    rotate: 180deg;
  }
  .changelog-details h3 {
    margin: 0.65rem 0 0.2rem;
    color: #a45e38;
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .changelog-details ul {
    margin: 0;
    padding-inline-start: 1.05rem;
    list-style: disc;
    font-size: 0.875rem;
    line-height: 1.45;
  }
  .changelog-scope {
    margin: 0.45rem 0 0.1rem;
    color: #5b6475;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .changelog-details li {
    margin-block: 0.15rem;
  }
  .changelog-details li::marker {
    color: #e6a527;
  }
  /* Prefixed on purpose: a bare "fixed" class would match Tailwind's position utility and float the heading. */
  .changelog-details h3.changelog-type-fixed {
    color: #34824d;
  }
  :global(html.dark) .changelog-version {
    color: rgba(255, 253, 247, 0.68);
  }
  :global(html.dark) .changelog-details h3 {
    color: #e6a527;
  }
  :global(html.dark) .changelog-details h3.changelog-type-fixed {
    color: #7fc29b;
  }
  @media (prefers-reduced-motion: reduce) {
    .changelog-chevron {
      transition: none;
    }
  }
  :global(html.dark) .changelog-date {
    color: #f0c06a;
  }
  :global(html.dark) .changelog-title {
    color: rgba(255, 253, 247, 0.9);
  }
  :global(html.dark) .changelog-chevron {
    color: rgba(255, 253, 247, 0.6);
  }
</style>
