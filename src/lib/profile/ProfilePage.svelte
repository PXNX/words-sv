<!--
  The profile page: who the learner is and how they look, their streak, and the friends they can
  invite (with the Pro gift they can buy for one). Progress details stay on the progress page,
  which this page links to.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import AvatarEditor from './AvatarEditor.svelte';
  import ProfileIdentity from './ProfileIdentity.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { defaultAvatar } from './avatar.js';
  import StreakStrip from '#lib/streak/StreakStrip.svelte';
  import GiftCard from '#lib/store/GiftCard.svelte';
  import { telegramDevice, type TelegramStatus } from '#lib/settings/telegramClient.js';
  import { checkInviteRewards } from './cosmetics.svelte.js';
  import { INVITE_REWARD_TARGET } from './cosmetics.js';
  import { noteLinked } from '#lib/sync/cloudSync.svelte.js';
  import { publishProfile, publicProfileState, unpublishProfile } from './publicProfile.svelte.js';
  import IconShare from '~icons/material-symbols/share-rounded';
  import IconLink from '~icons/material-symbols/link-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  let telegram = $state<TelegramStatus | null>(null);
  let inviteCopied = $state(false);
  // Publishing is opt-in: the card explains what would be shared and only sends it when asked.
  let needsLogin = $state(false);
  let profileCopied = $state(false);
  const shareUrl = $derived(publicProfileState.code && typeof location !== 'undefined' ? `${location.origin}/profile/${publicProfileState.code}` : '');
  async function publish() {
    needsLogin = false;
    const code = await publishProfile().catch(() => undefined);
    if (code === null) needsLogin = true;
  }
  async function copyProfileLink() {
    if (!shareUrl || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      profileCopied = true;
      setTimeout(() => (profileCopied = false), 2000);
    } catch {
      profileCopied = false;
    }
  }

  function refreshTelegram() {
    void telegramDevice('status').then((status) => {
      telegram = status;
      checkInviteRewards(status.invited);
      noteLinked(status.linked);
    }).catch(() => undefined);
  }

  async function shareInvite() {
    const url = telegram?.inviteUrl;
    if (!url) return;
    const text = m.invite_share_text({}, locale);
    if (navigator.share) {
      navigator.share({ text, url }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(`${text} ${url}`).catch(() => undefined);
    inviteCopied = true;
    setTimeout(() => (inviteCopied = false), 2000);
  }

  onMount(() => {
    void settings.refreshStreak();
    refreshTelegram();
  });
</script>

<section class="profile-view stagger-in" dir={interfaceDirection} lang={settings.interfaceLocale} aria-label={m.profile_title({}, locale)}>
  <h1 class="profile-title">{m.profile_title({}, locale)}</h1>

  <section class="panel-play profile-card" style="--i:0" aria-labelledby="profile-me-heading">
    <h2 id="profile-me-heading" class="profile-kicker">{m.profile_title({}, locale)}</h2>
    <div class="profile-head">
      <span class="profile-face"><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></span>
      <div class="profile-me">
        <p class="profile-name">{settings.firstName || m.profile_name_empty({}, locale)}</p>
        <p class="profile-hint">{m.profile_hint({}, locale)}</p>
      </div>
    </div>
    <ProfileIdentity celebrate />
    <!-- The look editor is part of the page: always open, nothing to close. -->
    <div class="profile-editor">
      <AvatarEditor value={settings.avatar ?? defaultAvatar} onchange={(next) => settings.setAvatar(next)} shop />
    </div>
  </section>

  <section class="panel-play profile-card" style="--i:1" aria-labelledby="profile-streak-heading">
    <h2 id="profile-streak-heading" class="profile-kicker">{m.streak({}, locale)}</h2>
    <StreakStrip />
    <a class="profile-progress" href="/progress">{m.stats_title({}, locale)}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a>
  </section>

  <section class="panel-play profile-card" style="--i:2" aria-labelledby="profile-friends-heading">
    <h2 id="profile-friends-heading" class="profile-kicker">{m.invite_title({}, locale)}</h2>
    {#if telegram?.inviteUrl}
      <div class="profile-invite">
        <span>🔥 {m.invite_count({ count: num(telegram.invited) }, locale)}</span>
        <button type="button" class="btn-play btn-play-sm" onclick={shareInvite}><IconShare aria-hidden="true" />{inviteCopied ? m.invite_copied({}, locale) : m.invite_share({}, locale)}</button>
      </div>
      {#if telegram.invited < INVITE_REWARD_TARGET}
        <div class="profile-invite-goal" style:--share={telegram.invited / INVITE_REWARD_TARGET}><span aria-hidden="true"></span><small>{m.invite_goal({ count: num(telegram.invited), target: num(INVITE_REWARD_TARGET) }, locale)}</small></div>
      {/if}
      <small class="profile-invite-pro">{m.invite_pro_hint({ days: num(7) }, locale)}</small>
    {/if}
    <a class="profile-progress" href="/invite">{m.invite_title({}, locale)}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a>
    <div class="profile-gift"><GiftCard /></div>
  </section>

  <section class="panel-play profile-card" style="--i:3" aria-labelledby="profile-public-heading">
    <h2 id="profile-public-heading" class="profile-kicker">{m.profile_public_title({}, locale)}</h2>
    {#if publicProfileState.code}
      <p class="profile-public-text">{m.profile_public_ready({}, locale)}</p>
      <div class="profile-public-link">
        <input readonly value={shareUrl} aria-label={m.profile_public_ready({}, locale)} onfocus={(event) => event.currentTarget.select()} />
        <button type="button" class="btn-play btn-play-sm" onclick={() => void copyProfileLink()}><IconLink aria-hidden="true" />{profileCopied ? m.profile_public_copied({}, locale) : m.profile_public_copy({}, locale)}</button>
      </div>
      <a class="profile-progress" href={`/profile/${publicProfileState.code}`}>{m.profile_public_open({}, locale)}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a>
      <button type="button" class="btn-play btn-play-soft btn-play-sm profile-public-action" disabled={publicProfileState.busy} onclick={() => void unpublishProfile()}>{m.profile_public_unpublish({}, locale)}</button>
    {:else}
      <p class="profile-public-text">{m.profile_public_hint({}, locale)}</p>
      <button type="button" class="btn-play btn-play-sun btn-play-sm profile-public-action" disabled={publicProfileState.busy} onclick={() => void publish()}><IconShare aria-hidden="true" />{m.profile_public_publish({}, locale)}</button>
    {/if}
    {#if needsLogin}<small class="profile-public-note">{m.profile_public_needs_login({}, locale)}</small>{/if}
    {#if publicProfileState.failed}<small class="profile-public-note error">{m.profile_public_failed({}, locale)}</small>{/if}
  </section>
</section>

<style>
  .profile-view { flex:1 1 auto;min-height:0;display:grid;grid-auto-rows:max-content;align-content:start;gap:1rem;padding:clamp(2.9rem,10vw,3.6rem) clamp(1rem,5vw,2rem) clamp(1.2rem,5vw,2rem);overflow-x:hidden;overflow-y:auto;font-family:var(--font-body); }
  .profile-title { margin:0;text-align:center;color:var(--text);font-family:var(--font-display);font-size:clamp(1.6rem,7vw,2.2rem);font-weight:400;letter-spacing:-.03em;line-height:1; }
  @media (min-width:760px) { .profile-view { grid-template-columns:repeat(2,minmax(0,1fr));align-items:start; } .profile-title { grid-column:1 / -1; } .profile-card:last-child { grid-column:1 / -1; } }
  .profile-card { display:grid;gap:.6rem;padding:.9rem .95rem 1rem; }
  .profile-kicker { margin:0;color:var(--color-accent);font-size:.8125rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase; }
  .profile-head { display:flex;align-items:center;gap:.8rem; }
  .profile-face { flex:none;width:4.6rem;height:4.6rem;padding:0;overflow:hidden;border:2px solid var(--play-line);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);box-shadow:var(--play-shadow);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:translate var(--dur-move) var(--ease-spring),box-shadow var(--dur-move) var(--ease-spring); }
  .profile-face :global(.story-character) { width:100%;height:118%;margin-top:6%; }
  .profile-face:active { translate:2px 2px;box-shadow:var(--play-shadow-press); }
  .profile-face:focus-visible { outline:3px dashed var(--sun);outline-offset:3px; }
  :global(html.dark) .profile-face { background:#2b4a73; }
  .profile-me { display:grid;gap:.15rem;min-width:0; }
  .profile-name { margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);font-family:var(--font-display);font-size:1.45rem;line-height:1.1; }
  .profile-hint { margin:0;color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.4; }
  .profile-editor { margin-top:.2rem; }
  .profile-public-text { margin:0;color:var(--text-soft);font-size:.9rem;font-weight:700;line-height:1.45; }
  .profile-public-link { display:flex;flex-wrap:wrap;gap:.4rem; }
  .profile-public-link input { flex:1 1 12rem;min-width:0;padding:.45rem .6rem;border:1.5px solid color-mix(in oklch,currentColor 22%,transparent);border-radius:.6rem;background:color-mix(in oklch,var(--paper) 80%,transparent);color:var(--text);font:inherit;font-size:.84rem;font-weight:700; }
  .profile-public-action { justify-self:start; }
  .profile-public-note { color:var(--text-soft);font-size:.8125rem;font-weight:800; }
  .profile-public-note.error { color:#b23a3a; }
  .profile-public-link :global(svg), .profile-public-action :global(svg) { width:.95rem;height:.95rem; }
  .profile-progress { display:flex;align-items:center;justify-content:space-between;gap:.4rem;margin-top:.2rem;padding-top:.6rem;border-top:1.5px dashed color-mix(in srgb, currentColor 18%, transparent);color:var(--color-accent);font-size:.9rem;font-weight:900;text-decoration:none; }
  .profile-progress :global(svg) { width:1.1rem;height:1.1rem; transition: transform .2s ease; }
  .profile-progress:hover :global(svg) { transform: translateX(3px); }
  .profile-invite { display:flex;align-items:center;justify-content:space-between;gap:.6rem;font-size:.9rem;font-weight:900; }
  .profile-invite :global(svg) { width:.85rem;height:.85rem; }
  .profile-invite-goal { display:grid;gap:.3rem; }
  .profile-invite-goal span { height:.35rem;border-radius:999px;background:linear-gradient(90deg,#2aabee calc(var(--share) * 100%),color-mix(in srgb,currentColor 12%,transparent) 0); }
  .profile-invite-goal small { font-size:.8125rem;font-weight:800;color:#2a6fa8; }
  :global(html.dark) .profile-invite-goal small { color:#9cc8ec; }
  .profile-invite-pro { font-size:.8125rem;font-weight:700;line-height:1.4;color:var(--text-soft); }
  .profile-gift { margin-top:.2rem; }
  @media (prefers-reduced-motion:reduce) { .profile-progress :global(svg) { transition:none; } .profile-progress:hover :global(svg) { transform:none; } }
</style>
