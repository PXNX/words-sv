<!--
  Who the learner is, as friends see them: their character, their name and the level they have
  reached in each language they practised. Shared by the profile and the invite page.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playableLanguages } from '#lib/data/vocabulary.js';
  import { readVocabularyProgressByLanguage } from '#lib/vocab/spacedRepetition.js';
  import { languageLevels } from './languageLevels.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import IconShare from '~icons/material-symbols/share-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import { defaultAvatar } from './avatar.js';

  let { caption }: { caption?: string } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const levels = $derived(languageLevels(readVocabularyProgressByLanguage(playableLanguages.map((language) => language.code)), playableLanguages));

  // One tap shares who you are and what you reached, as text - there is no public profile server.
  let shared = $state(false);
  let sharedTimer = 0;
  async function share() {
    const badges = levels.map((entry) => `${entry.code.toUpperCase()} ${entry.level ? entry.level.toUpperCase() : '-'}`).join(' · ');
    const text = m.profile_share_text({ name: settings.firstName || m.profile_name_empty({}, locale), levels: badges || '-' }, locale);
    const url = typeof location !== 'undefined' ? location.origin : undefined;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: m.profile_title({}, locale), text, ...(url ? { url } : {}) });
        return;
      }
      await navigator.clipboard.writeText(url ? `${text} ${url}` : text);
      shared = true;
      window.clearTimeout(sharedTimer);
      sharedTimer = window.setTimeout(() => (shared = false), 2000);
    } catch {
      // Sharing was dismissed: nothing to report.
    }
  }
</script>

<div class="identity-card">
  <span class="identity-face" aria-hidden="true"><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></span>
  <div class="identity-text">
    <span class="identity-name-row">
      <strong class="identity-name">{settings.firstName || m.profile_name_empty({}, locale)}</strong>
      <button type="button" class="identity-share" class:copied={shared} onclick={() => void share()} aria-label={m.profile_share({}, locale)} title={m.profile_share({}, locale)}>
        {#if shared}<IconCheck aria-hidden="true" />{:else}<IconShare aria-hidden="true" />{/if}
      </button>
    </span>
    {#if caption}<small class="identity-caption">{caption}</small>{/if}
    {#if levels.length}
      <ul class="identity-levels" aria-label={m.profile_levels_title({}, locale)}>
        {#each levels as entry (entry.code)}
          <li class="identity-level" class:has-level={entry.level !== null} title={`${entry.label}: ${entry.mastered}/${entry.total}`}>
            <span class="identity-lang" dir="ltr">{entry.code.toUpperCase()}</span>
            <b>{entry.level ? entry.level.toUpperCase() : '–'}</b>
          </li>
        {/each}
      </ul>
    {:else}
      <small class="identity-caption">{m.profile_levels_none({}, locale)}</small>
    {/if}
  </div>
</div>

<style>
  .identity-card { display:flex;align-items:center;gap:.8rem;min-width:0; }
  .identity-face { flex:none;width:4rem;height:4rem;overflow:hidden;border:2px solid var(--ink);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);box-shadow:2px 2px 0 var(--ink); }
  .identity-face :global(.story-character) { width:100%;height:118%;margin-top:6%; }
  :global(html.dark) .identity-face { border-color:var(--ink-deep);background:#2b4a73;box-shadow:2px 2px 0 var(--ink-deep); }
  .identity-text { display:grid;gap:.25rem;min-width:0; }
  .identity-name-row { display:flex;align-items:center;gap:.35rem;min-width:0; }
  .identity-share { display:grid;place-items:center;flex:none;width:1.7rem;height:1.7rem;padding:0;border:1.5px solid color-mix(in oklch,currentColor 22%,transparent);border-radius:999px;background:transparent;color:var(--text-soft);cursor:pointer; transition: transform .2s var(--ease-spring), color .2s ease, border-color .2s ease; }
  .identity-share:hover { transform: scale(1.1); color:var(--text); }
  .identity-share:active { transform: scale(.94); }
  .identity-share.copied { border-color:var(--go); color:var(--go); animation: identity-share-pop .35s var(--ease-spring); }
  .identity-share :global(svg) { width:.95rem;height:.95rem; }
  @keyframes identity-share-pop { 0%{ transform:scale(.7); } 60%{ transform:scale(1.15); } 100%{ transform:scale(1); } }
  @media (prefers-reduced-motion: reduce) { .identity-share { transition:none; } .identity-share:hover { transform:none; } .identity-share.copied { animation:none; } }
  .identity-name { overflow:hidden;color:var(--text);font-family:var(--font-display);font-size:1.4rem;font-weight:400;line-height:1.1;text-overflow:ellipsis;white-space:nowrap; }
  .identity-caption { color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.35; }
  .identity-levels { display:flex;flex-wrap:wrap;gap:.3rem;margin:0;padding:0;list-style:none; }
  .identity-level { display:inline-flex;align-items:center;gap:.3rem;padding:.12rem .45rem .12rem .35rem;border:1.5px solid color-mix(in oklch,currentColor 22%,transparent);border-radius:999px;color:var(--text-soft);font-size:.8125rem;font-weight:900; }
  .identity-level.has-level { border-color:var(--sun);background:color-mix(in oklch,var(--sun) 18%,transparent);color:var(--text); }
  .identity-lang { font-size:.6875rem;letter-spacing:.06em;opacity:.7; }
  .identity-level b { font-variant-numeric:tabular-nums; }
</style>
