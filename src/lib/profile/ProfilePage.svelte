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
  import { slide } from 'svelte/transition';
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
  import IconShare from '~icons/material-symbols/share-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  let editingLook = $state(false);
  let telegram = $state<TelegramStatus | null>(null);
  let inviteCopied = $state(false);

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
    if (new URLSearchParams(location.search).get('look') === '1') editingLook = true;
    void settings.refreshStreak();
    refreshTelegram();
  });
</script>

<section class="profile-view" dir={interfaceDirection} lang={settings.interfaceLocale} aria-label={m.profile_title({}, locale)}>
  <h1 class="profile-title">{m.profile_title({}, locale)}</h1>

  <section class="panel-play profile-card" aria-labelledby="profile-me-heading">
    <h2 id="profile-me-heading" class="profile-kicker">{m.profile_title({}, locale)}</h2>
    <div class="profile-head">
      <button type="button" class="profile-face" onclick={() => (editingLook = !editingLook)} aria-label={m.profile_edit({}, locale)} aria-expanded={editingLook}><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></button>
      <div class="profile-me">
        <p class="profile-name">{settings.firstName || m.profile_name_empty({}, locale)}</p>
        <p class="profile-hint">{m.profile_hint({}, locale)}</p>
      </div>
    </div>
    {#if !editingLook}<ProfileIdentity />{/if}
    <button type="button" class="btn-play btn-play-sm {editingLook ? 'btn-play-soft' : 'btn-play-sun'} profile-edit-btn" onclick={() => (editingLook = !editingLook)} aria-expanded={editingLook}>{editingLook ? m.cosmetic_close({}, locale) : m.profile_edit({}, locale)}</button>
    {#if editingLook}
      <div class="profile-editor" transition:slide={{ duration: 260 }}>
        <AvatarEditor value={settings.avatar ?? defaultAvatar} onchange={(next) => settings.setAvatar(next)} shop />
      </div>
    {/if}
  </section>

  <section class="panel-play profile-card" aria-labelledby="profile-streak-heading">
    <h2 id="profile-streak-heading" class="profile-kicker">{m.streak({}, locale)}</h2>
    <StreakStrip />
    <a class="profile-progress" href="/progress">{m.stats_title({}, locale)}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a>
  </section>

  <section class="panel-play profile-card" aria-labelledby="profile-friends-heading">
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
  .profile-edit-btn { justify-self:start; }
  .profile-editor { margin-top:.2rem; }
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
