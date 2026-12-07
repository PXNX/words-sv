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
  import { defaultAvatar } from './avatar.js';

  let { caption }: { caption?: string } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const levels = $derived(languageLevels(readVocabularyProgressByLanguage(playableLanguages.map((language) => language.code)), playableLanguages));
</script>

<div class="identity-card">
  <span class="identity-face" aria-hidden="true"><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></span>
  <div class="identity-text">
    <strong class="identity-name">{settings.firstName || m.profile_name_empty({}, locale)}</strong>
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
  .identity-name { overflow:hidden;color:var(--text);font-family:var(--font-display);font-size:1.4rem;font-weight:400;line-height:1.1;text-overflow:ellipsis;white-space:nowrap; }
  .identity-caption { color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.35; }
  .identity-levels { display:flex;flex-wrap:wrap;gap:.3rem;margin:0;padding:0;list-style:none; }
  .identity-level { display:inline-flex;align-items:center;gap:.3rem;padding:.12rem .45rem .12rem .35rem;border:1.5px solid color-mix(in oklch,currentColor 22%,transparent);border-radius:999px;color:var(--text-soft);font-size:.8125rem;font-weight:900; }
  .identity-level.has-level { border-color:var(--sun);background:color-mix(in oklch,var(--sun) 18%,transparent);color:var(--text); }
  .identity-lang { font-size:.6875rem;letter-spacing:.06em;opacity:.7; }
  .identity-level b { font-variant-numeric:tabular-nums; }
</style>
