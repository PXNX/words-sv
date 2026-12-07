<!--
  Someone else's shared profile at /profile/<code>: what they chose to publish (name, character,
  language levels, streak) and a way into the app. Nothing else is shown, and an unknown code says
  so kindly.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { fetchPublicProfile, type SharedProfile } from './publicProfile.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { defaultAvatar, type Avatar } from './avatar.js';
  import IconFlame from '~icons/material-symbols/local-fire-department-rounded';
  import IconPersonAdd from '~icons/material-symbols/person-add-rounded';

  let { code }: { code: string } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  let profile = $state<SharedProfile | null>(null);
  let view = $state<'loading' | 'found' | 'missing' | 'failed'>('loading');

  onMount(() => {
    let live = true;
    void fetchPublicProfile(code)
      .then((found) => { if (!live) return; profile = found; view = found ? 'found' : 'missing'; })
      .catch(() => { if (live) view = 'failed'; });
    return () => { live = false; };
  });

  const avatar = $derived((profile?.avatar ?? defaultAvatar) as unknown as Avatar);
</script>

<section class="public-profile" dir={interfaceDirection} lang={settings.interfaceLocale} aria-label={m.profile_title({}, locale)}>
  {#if view === 'loading'}
    <span class="loading loading-dots loading-md public-loading" aria-label={m.dictionary_loading({}, locale)}></span>
  {:else if view === 'found' && profile}
    <article class="panel-play public-card">
      <span class="public-face" aria-hidden="true"><StoryCharacter id="kumar" {avatar} mood="happy" /></span>
      <h1 class="public-name">{profile.name}</h1>
      <p class="public-kicker">{m.profile_title({}, locale)}</p>
      {#if profile.levels.length}
        <ul class="public-levels" aria-label={m.profile_levels_title({}, locale)}>
          {#each profile.levels as entry (entry.code)}
            <li class="public-level" class:has-level={entry.level !== null}><span class="public-lang" dir="ltr">{entry.code.toUpperCase()}</span><b>{entry.level ? entry.level.toUpperCase() : '–'}</b></li>
          {/each}
        </ul>
      {:else}
        <p class="public-note">{m.profile_levels_none({}, locale)}</p>
      {/if}
      {#if profile.streak > 0}
        <p class="public-streak"><IconFlame aria-hidden="true" />{m.today_streak({ count: profile.streak }, locale)}</p>
      {/if}
    </article>
    <a class="btn-play btn-play-go public-cta" href="/"><IconPersonAdd aria-hidden="true" />{m.public_profile_join({}, locale)}</a>
  {:else}
    <article class="panel-play public-card">
      <span class="public-face sad" aria-hidden="true"><StoryCharacter id="lilith" mood="curious" /></span>
      <h1 class="public-name">{view === 'missing' ? m.public_profile_missing({}, locale) : m.public_profile_failed({}, locale)}</h1>
      <p class="public-note">{view === 'missing' ? m.public_profile_missing_hint({}, locale) : m.public_profile_failed_hint({}, locale)}</p>
      <a class="btn-play btn-play-go public-cta" href="/">{m.public_profile_home({}, locale)}</a>
    </article>
  {/if}
</section>

<style>
  .public-profile { flex:1 1 auto;min-height:0;display:grid;place-content:center;justify-items:center;gap:1rem;padding:clamp(2.9rem,10vw,3.6rem) clamp(1rem,5vw,2rem) clamp(1.2rem,5vw,2rem);overflow-y:auto;font-family:var(--font-body); }
  .public-loading { margin-top:2rem; }
  .public-card { display:grid;justify-items:center;gap:.5rem;width:min(100%,24rem);padding:1.2rem 1rem 1.3rem;text-align:center; }
  .public-face { display:block;width:5rem;height:5rem;overflow:hidden;border:2px solid var(--ink);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);box-shadow:3px 3px 0 var(--ink);animation:public-in .45s var(--ease-spring) both; }
  .public-face :global(.story-character) { width:100%;height:118%;margin-top:6%; }
  .public-face.sad { animation-delay:.05s; }
  .public-name { margin:0;color:var(--text);font-family:var(--font-display);font-size:clamp(1.5rem,6vw,2rem);font-weight:400;line-height:1.1; }
  .public-kicker { margin:0;color:var(--color-accent);font-size:.75rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase; }
  .public-levels { display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem;margin:.2rem 0 0;padding:0;list-style:none; }
  .public-level { display:inline-flex;align-items:center;gap:.3rem;padding:.12rem .45rem .12rem .35rem;border:1.5px solid color-mix(in oklch,currentColor 22%,transparent);border-radius:999px;color:var(--text-soft);font-size:.8125rem;font-weight:900; }
  .public-level.has-level { border-color:var(--sun);background:color-mix(in oklch,var(--sun) 18%,transparent);color:var(--text); }
  .public-lang { font-size:.6875rem;letter-spacing:.06em;opacity:.7; }
  .public-level b { font-variant-numeric:tabular-nums; }
  .public-streak { display:inline-flex;align-items:center;gap:.25rem;margin:.1rem 0 0;color:#e8622c;font-size:.9rem;font-weight:900; }
  .public-streak :global(svg) { width:1.1rem;height:1.1rem; }
  .public-note { margin:0;color:var(--text-soft);font-size:.9rem;font-weight:700;line-height:1.45; }
  .public-cta { width:min(100%,24rem);justify-content:center;text-decoration:none; }
  @keyframes public-in { from { opacity:0;scale:.7; } }
  @media (prefers-reduced-motion: reduce) { .public-face { animation:none; } }
  :global(html.dark) .public-face { border-color:var(--ink-deep);background:#2b4a73;box-shadow:3px 3px 0 var(--ink-deep); }
</style>
