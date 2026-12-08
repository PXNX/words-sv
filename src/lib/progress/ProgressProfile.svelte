<!--
  The profile card of the progress page: the learner's name and own story character as a short
  summary, linking to the profile page where the name and the look are changed.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<section class="panel-play mt-[1.2rem] px-4 pt-[.9rem] pb-4" aria-labelledby="progress-profile-heading">
  <h2 id="progress-profile-heading" class="m-0 text-accent text-[.8125rem] font-extrabold tracking-[.12em] uppercase">{m.profile_title({}, locale)}</h2>
  <a class="profile-head" href="/profile">
    <span class="profile-face"><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></span>
    <div class="min-w-0 flex-1">
      <p class="progress-name">{settings.firstName || m.profile_name_empty({}, locale)}</p>
      <p class="m-0 mt-[.25rem] text-base-content/65 text-[.8125rem] font-bold leading-[1.4]">{m.profile_hint({}, locale)}</p>
    </div>
    <IconChevronRight aria-hidden="true" />
  </a>
</section>

<style>
  .profile-head { display:flex;align-items:center;gap:.8rem;margin-top:.45rem;color:inherit;text-decoration:none; }
  .profile-face { flex:none;width:4.2rem;height:4.2rem;padding:0;overflow:hidden;border:2px solid var(--play-line);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);box-shadow:var(--play-shadow);transition:translate var(--dur-move) var(--ease-spring),box-shadow var(--dur-move) var(--ease-spring); }
  .profile-face :global(.story-character) { width:100%;height:118%;margin-top:6%; }
  .profile-head:hover .profile-face { translate:-1px -1px; }
  .profile-head:active .profile-face { translate:2px 2px;box-shadow:var(--play-shadow-press); }
  .profile-head:focus-visible { outline:3px dashed var(--sun);outline-offset:3px;border-radius:.6rem; }
  :global(html.dark) .profile-face { background:#2b4a73; }
  .progress-name { margin:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);font-family:'DM Serif Display',serif;font-size:1.35rem;line-height:1.1; }
  .profile-head :global(svg) { flex:none;width:1.3rem;height:1.3rem;color:var(--color-accent); }
  @media (prefers-reduced-motion: reduce) { .profile-face { transition:none; } .profile-head:hover .profile-face { translate:none; } }
</style>
