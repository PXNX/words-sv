<!--
  The profile card of the progress page: the learner's name and own story character, edited right
  here. The look editor stays folded away until asked for (or until /progress?look=1 opens it).
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings, FIRST_NAME_MAX_LENGTH } from '#lib/state/settings.svelte.js';
  import { slide } from 'svelte/transition';
  import { onMount } from 'svelte';
  import AvatarEditor from '#lib/profile/AvatarEditor.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import IconCheck from '~icons/material-symbols/check-circle-rounded';
  import IconEdit from '~icons/material-symbols/edit-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const labels = $derived({
    profileTitle: m.profile_title({}, locale),
    profileHint: m.profile_hint({}, locale),
    profileNameEdit: m.profile_name_edit({}, locale),
    profileNameSave: m.profile_name_save({}, locale),
    profileNameCancel: m.profile_name_cancel({}, locale),
    profileNameEmpty: m.profile_name_empty({}, locale)
  });

  // The name and the character are edited right here, not in the settings panel.
  let editingLook = $state(false);
  let editingName = $state(false);
  let nameDraft = $state('');
  function startNameEdit() {
    nameDraft = settings.firstName;
    editingName = true;
  }
  function submitName(event: SubmitEvent) {
    event.preventDefault();
    const name = nameDraft.trim();
    if (!name) return;
    settings.setFirstName(name);
    nameDraft = settings.firstName;
    editingName = false;
  }
  function cancelNameEdit() {
    editingName = false;
    nameDraft = settings.firstName;
  }
  onMount(() => {
    if (new URLSearchParams(location.search).get('look') === '1') editingLook = true;
  });
</script>

<section class="panel-play mt-[1.2rem] px-4 pt-[.9rem] pb-4" aria-labelledby="progress-profile-heading">
  <h2 id="progress-profile-heading" class="m-0 text-accent text-[.8125rem] font-extrabold tracking-[.12em] uppercase">{labels.profileTitle}</h2>
  <div class="profile-head">
    <button type="button" class="profile-face" onclick={() => (editingLook = !editingLook)} aria-label={m.profile_edit({}, locale)} aria-expanded={editingLook}><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></button>
    <div class="min-w-0 flex-1">
      {#if editingName}
        <form class="flex items-center gap-[.3rem]" onsubmit={submitName}>
          <!-- svelte-ignore a11y_autofocus -->
          <input class="progress-name-input" bind:value={nameDraft} type="text" autocomplete="given-name" autocapitalize="words" maxlength={FIRST_NAME_MAX_LENGTH} aria-label={labels.profileNameEdit} autofocus />
          <button type="submit" class="progress-edit" aria-label={labels.profileNameSave} title={labels.profileNameSave}><IconCheck aria-hidden="true" /></button>
          <button type="button" class="progress-edit" aria-label={labels.profileNameCancel} title={labels.profileNameCancel} onclick={cancelNameEdit}><IconClose aria-hidden="true" /></button>
        </form>
      {:else}
        <div class="flex items-center gap-[.35rem]">
          <p class="progress-name">{settings.firstName || labels.profileNameEmpty}</p>
          <button type="button" class="progress-edit" aria-label={labels.profileNameEdit} title={labels.profileNameEdit} onclick={startNameEdit}><IconEdit aria-hidden="true" /></button>
        </div>
      {/if}
      <p class="m-0 mt-[.25rem] text-base-content/65 text-[.8125rem] font-bold leading-[1.4]">{labels.profileHint}</p>
    </div>
  </div>
  <!-- The editor stays folded away until asked for, so the page opens on the learner's progress. -->
  <button type="button" class="btn-play btn-play-sm {editingLook ? 'btn-play-soft' : 'btn-play-sun'} mt-[.7rem]" onclick={() => (editingLook = !editingLook)} aria-expanded={editingLook}>{editingLook ? m.cosmetic_close({}, locale) : m.profile_edit({}, locale)}</button>
  {#if editingLook}
    <div class="mt-[.8rem]" transition:slide={{ duration: 260 }}>
      <AvatarEditor value={settings.avatar ?? defaultAvatar} onchange={(next) => settings.setAvatar(next)} shop />
    </div>
  {/if}
</section>

<style>
  .profile-head { display:flex;align-items:center;gap:.8rem;margin-top:.45rem; }
  .profile-face { flex:none;width:4.2rem;height:4.2rem;padding:0;overflow:hidden;border:2px solid var(--play-line);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);box-shadow:var(--play-shadow);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:translate var(--dur-move) var(--ease-spring),box-shadow var(--dur-move) var(--ease-spring); }
  .profile-face :global(.story-character) { width:100%;height:118%;margin-top:6%; }
  .profile-face:active { translate:2px 2px;box-shadow:var(--play-shadow-press); }
  .profile-face:focus-visible { outline:3px dashed var(--sun);outline-offset:3px; }
  :global(html.dark) .profile-face { background:#2b4a73; }
  .progress-name { margin:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);font-family:'DM Serif Display',serif;font-size:1.35rem;line-height:1.1; }
  .progress-name-input { min-width:0;flex:1;min-height:2rem;padding:.15rem .5rem;border:2px solid var(--play-line);border-radius:.55rem;background:#fffdf7;color:#172a45;font-size:.95rem;font-weight:800;outline:0; }
  .progress-edit { display:grid;place-items:center;flex:none;width:1.7rem;height:1.7rem;padding:0;border:1.5px solid var(--play-line);border-radius:999px;background:transparent;color:var(--play-ink,#172a45);cursor:pointer; }
  .progress-edit :global(svg) { width:1rem;height:1rem; }
  .progress-edit:focus-visible,.progress-name-input:focus-visible { outline:2px solid #e6a527;outline-offset:2px; }
  :global(html.dark) .progress-name-input { border-color:#0b1626;background:#2b4a70;color:#fffdf7; }
</style>
