<!--
  The profile page: who the learner is and how they look, their streak, and the friends they can
  invite (with the Pro gift they can buy for one). Progress details stay on the progress page,
  which this page links to.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount, tick } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings, FIRST_NAME_MAX_LENGTH } from '#lib/state/settings.svelte.js';
  import AvatarEditor from './AvatarEditor.svelte';
  import ProgressAchievements from '#lib/progress/ProgressAchievements.svelte';
  import { defaultAvatar } from './avatar.js';
  import GiftCard from '#lib/store/GiftCard.svelte';
  import FriendsList from './FriendsList.svelte';
  import { myFriendCode } from './players.js';
  import { publishInviteCard, telegramDevice, type TelegramStatus } from '#lib/settings/telegramClient.js';
  import { checkInviteRewards } from './cosmetics.svelte.js';
  import { INVITE_REWARD_TARGET } from './cosmetics.js';
  import { noteLinked } from '#lib/sync/cloudSync.svelte.js';
  import { proActive } from '#lib/store/storeClient.svelte.js';
  import ProBadge from './ProBadge.svelte';
  import IconShare from '~icons/material-symbols/share-rounded';
  import IconFriends from '~icons/material-symbols/handshake-rounded';
  import IconEdit from '~icons/material-symbols/edit-rounded';
  import IconCheck from '~icons/material-symbols/check-circle-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const isPro = $derived(proActive());

  let telegram = $state<TelegramStatus | null>(null);
  let inviteCopied = $state(false);
  let friendCode = $state<string | null>(null);
  let friendCopied = $state(false);

  // The name is changed here, on the profile page; the progress page only links to it.
  let editingName = $state(false);
  let nameDraft = $state('');
  let editButton = $state<HTMLButtonElement>();
  // Saving or cancelling puts focus back on the edit button instead of dropping it on <body>.
  async function focusEdit() {
    await tick();
    editButton?.focus();
  }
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
    void focusEdit();
  }
  function cancelNameEdit() {
    editingName = false;
    nameDraft = settings.firstName;
    void focusEdit();
  }
  // Escape leaves the field without saving, like the cancel button.
  function nameKeys(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    cancelNameEdit();
  }

  function refreshTelegram() {
    void telegramDevice('status')
      .then((status) => {
        telegram = status;
        checkInviteRewards(status.invited);
        noteLinked(status.linked);
      })
      .catch(() => undefined);
  }

  async function shareLink(url: string, text: string): Promise<boolean> {
    if (navigator.share) {
      navigator.share({ text, url }).catch(() => {});
      return false;
    }
    await navigator.clipboard?.writeText(`${text} ${url}`).catch(() => undefined);
    return true;
  }

  async function shareInvite() {
    const url = telegram?.inviteUrl;
    if (!url) return;
    publishInviteCard();
    if (!(await shareLink(url, m.invite_share_text({}, locale)))) return;
    inviteCopied = true;
    setTimeout(() => (inviteCopied = false), 2000);
  }

  async function shareFriendLink() {
    if (!friendCode) return;
    if (
      !(await shareLink(`${location.origin}/join?f=${encodeURIComponent(friendCode)}`, m.friend_share_text({}, locale)))
    )
      return;
    friendCopied = true;
    setTimeout(() => (friendCopied = false), 2000);
  }

  onMount(() => {
    void settings.refreshStreak();
    refreshTelegram();
    void myFriendCode()
      .then((code) => {
        friendCode = code;
      })
      .catch(() => undefined);
  });
</script>

<section
  class="profile-view stagger-in"
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
  aria-label={m.profile_title({}, locale)}
>
  <h1 class="profile-title">{m.profile_title({}, locale)}</h1>

  <section class="panel-play profile-card" class:pro={isPro} style="--i:0" aria-labelledby="profile-me-heading">
    <h2 id="profile-me-heading" class="profile-kicker">
      {m.profile_title({}, locale)}{#if isPro}
        <ProBadge />{/if}
    </h2>
    <div class="profile-head">
      <div class="profile-me">
        {#if editingName}
          <form class="profile-name-row" onsubmit={submitName}>
            <!-- svelte-ignore a11y_autofocus -->
            <input
              class="profile-name-input"
              bind:value={nameDraft}
              type="text"
              autocomplete="given-name"
              autocapitalize="words"
              maxlength={FIRST_NAME_MAX_LENGTH}
              aria-label={m.profile_name_edit({}, locale)}
              onkeydown={nameKeys}
              autofocus
            />
            <button
              type="submit"
              class="profile-edit"
              aria-label={m.profile_name_save({}, locale)}
              title={m.profile_name_save({}, locale)}><IconCheck aria-hidden="true" /></button
            >
            <button
              type="button"
              class="profile-edit"
              aria-label={m.profile_name_cancel({}, locale)}
              title={m.profile_name_cancel({}, locale)}
              onclick={cancelNameEdit}><IconClose aria-hidden="true" /></button
            >
          </form>
        {:else}
          <div class="profile-name-row">
            <p class="profile-name">{settings.firstName || m.profile_name_empty({}, locale)}</p>
            <button
              type="button"
              class="profile-edit"
              bind:this={editButton}
              aria-label={m.profile_name_edit({}, locale)}
              title={m.profile_name_edit({}, locale)}
              onclick={startNameEdit}><IconEdit aria-hidden="true" /></button
            >
          </div>
        {/if}
      </div>
    </div>
    <!-- The look editor is part of the page: always open, nothing to close. -->
    <div class="profile-editor">
      <AvatarEditor value={settings.avatar ?? defaultAvatar} onchange={(next) => settings.setAvatar(next)} shop />
    </div>
  </section>

  <section class="panel-play profile-card" style="--i:2" aria-labelledby="profile-friends-heading">
    <h2 id="profile-friends-heading" class="profile-kicker">{m.invite_title({}, locale)}</h2>
    {#if telegram?.inviteUrl}
      <div class="profile-invite">
        <span>🔥 {m.invite_count({ count: num(telegram.invited) }, locale)}</span>
        <button type="button" class="btn-play btn-play-sm" onclick={shareInvite}
          ><IconShare aria-hidden="true" />{inviteCopied
            ? m.invite_copied({}, locale)
            : m.invite_share({}, locale)}</button
        >
      </div>
      {#if telegram.invited < INVITE_REWARD_TARGET}
        <div class="profile-invite-goal" style:--share={telegram.invited / INVITE_REWARD_TARGET}>
          <span aria-hidden="true"></span><small
            >{m.invite_goal({ count: num(telegram.invited), target: num(INVITE_REWARD_TARGET) }, locale)}</small
          >
        </div>
      {/if}
      <small class="profile-invite-pro">{m.invite_pro_hint({ days: num(7) }, locale)}</small>
    {/if}
    {#if friendCode}
      <div class="profile-invite profile-invite-friend">
        <button type="button" class="btn-play btn-play-sm" onclick={shareFriendLink}
          ><IconFriends aria-hidden="true" />{friendCopied
            ? m.invite_copied({}, locale)
            : m.friend_share({}, locale)}</button
        >
      </div>
    {/if}
    <div class="profile-gift"><GiftCard /></div>
  </section>

  <FriendsList linked={telegram ? telegram.linked : null} />

  <div class="profile-achievements"><ProgressAchievements /></div>
</section>

<style>
  .profile-view {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-auto-rows: max-content;
    align-content: start;
    gap: var(--layout-gap);
    padding: var(--layout-top) max(var(--layout-gutter), calc((100% - 68rem) / 2)) var(--layout-bottom);
    overflow-x: hidden;
    overflow-y: auto;
    font-family: var(--font-body);
  }
  .profile-title {
    margin: 0;
    text-align: start;
    color: var(--text);
    font-family: var(--font-display);
    font-size: var(--layout-title);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  @media (min-width: 760px) {
    .profile-view {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }
    .profile-title {
      grid-column: 1 / -1;
    }
    .profile-achievements {
      grid-column: 1 / -1;
    }
  }
  .profile-card {
    position: relative;
    display: grid;
    gap: 0.7rem;
    padding: 1rem;
    min-width: 0;
  }
  /* Pro members get a warmer, gold-trimmed card; it is only a look, nothing moves. */
  .profile-card.pro {
    border-color: #e6a527;
    background: linear-gradient(160deg, #fff8e6, #fffdf7 60%);
    box-shadow: 0 0 0 1.5px rgba(230, 165, 39, 0.35);
  }
  .profile-card.pro::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(circle at 100% 0, rgba(230, 165, 39, 0.22), transparent 45%);
  }
  .profile-card.pro .profile-kicker {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    color: #a45e38;
  }
  :global(html.dark) .profile-card.pro {
    background: linear-gradient(160deg, #4a3a1a, #213a5d 60%);
  }
  :global(html.dark) .profile-card.pro .profile-kicker {
    color: #f0c46a;
  }
  .profile-achievements {
    display: grid;
  }
  .profile-kicker {
    margin: 0;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .profile-head {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
  .profile-me {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
  }
  .profile-name-row {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    min-width: 0;
  }
  .profile-name {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.45rem;
    line-height: 1.1;
  }
  .profile-name-input {
    min-width: 0;
    flex: 1;
    min-height: 2rem;
    padding: 0.15rem 0.5rem;
    border: 2px solid var(--play-line);
    border-radius: 0.55rem;
    background: #fffdf7;
    color: #172a45;
    font-size: 0.95rem;
    font-weight: 800;
    outline: 0;
  }
  .profile-edit {
    display: grid;
    place-items: center;
    flex: none;
    width: 2.2rem;
    height: 2.2rem;
    padding: 0;
    border: 1.5px solid var(--play-line);
    border-radius: 999px;
    background: transparent;
    color: var(--play-ink, #172a45);
    cursor: pointer;
  }
  .profile-edit :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .profile-edit:focus-visible,
  .profile-name-input:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  :global(html.dark) .profile-name-input {
    border-color: #0b1626;
    background: #2b4a70;
    color: #fffdf7;
  }
  .profile-editor {
    margin-top: 0.2rem;
  }
  .profile-invite {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .profile-invite-friend {
    justify-content: flex-start;
  }
  .profile-invite :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .profile-invite-goal {
    display: grid;
    gap: 0.3rem;
  }
  .profile-invite-goal span {
    height: 0.35rem;
    border-radius: 999px;
    background: linear-gradient(
      90deg,
      #2aabee calc(var(--share) * 100%),
      color-mix(in srgb, currentColor 12%, transparent) 0
    );
  }
  .profile-invite-goal small {
    font-size: 0.8125rem;
    font-weight: 800;
    color: #2a6fa8;
  }
  :global(html.dark) .profile-invite-goal small {
    color: #9cc8ec;
  }
  .profile-invite-pro {
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.4;
    color: var(--text-soft);
  }
  .profile-gift {
    margin-top: 0.2rem;
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .profile-edit {
      width: 2.75rem;
      height: 2.75rem;
    }
    .profile-name-input {
      min-height: 2.75rem;
    }
  }
</style>
