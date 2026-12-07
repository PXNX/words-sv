<!--
  The invite / referral page: the learner's shared identity, their invite link, how many friends
  came through it and how far that is from the character reward, plus what a friend gets.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { telegramDevice, type TelegramStatus } from '#lib/settings/telegramClient.js';
  import { checkInviteRewards } from './cosmetics.svelte.js';
  import { INVITE_REWARD_TARGET } from './cosmetics.js';
  import ProfileIdentity from './ProfileIdentity.svelte';
  import { publicProfileState } from './publicProfile.svelte.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import IconShare from '~icons/material-symbols/share-rounded';
  import IconCopy from '~icons/material-symbols/content-copy-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconGroupAdd from '~icons/material-symbols/group-add-rounded';
  import IconStar from '~icons/material-symbols/star-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  let telegram = $state<TelegramStatus | null>(null);
  let copied = $state(false);
  const rewardReached = $derived(telegram !== null && telegram.invited >= INVITE_REWARD_TARGET);

  async function share() {
    const url = telegram?.inviteUrl;
    if (!url) return;
    const text = m.invite_share_text({}, locale);
    if (navigator.share) {
      navigator.share({ text, url }).catch(() => {});
      return;
    }
    await copy(url);
  }

  async function copy(url = telegram?.inviteUrl) {
    if (!url || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
    }
  }

  onMount(() => {
    void telegramDevice('status').then((status) => {
      telegram = status;
      checkInviteRewards(status.invited);
    }).catch(() => undefined);
  });
</script>

<section class="invite-view stagger-in" dir={interfaceDirection} lang={settings.interfaceLocale} aria-label={m.invite_title({}, locale)}>
  <header class="invite-hero">
    <span class="invite-lilith" aria-hidden="true"><StoryCharacter id="lilith" mood="happy" /><span class="invite-hearts"><b>♥</b><b>♥</b></span></span>
    <h1>{m.invite_title({}, locale)}</h1>
    <p>{m.invite_page_lead({}, locale)}</p>
  </header>

  <section class="panel-play invite-card" style="--i:0" aria-labelledby="invite-you">
    <h2 id="invite-you">{m.invite_preview({}, locale)}</h2>
    <ProfileIdentity caption={m.invite_preview_caption({}, locale)} />
    {#if publicProfileState.code}
      <a class="invite-public" href={`/profile/${publicProfileState.code}`}>{m.invite_public_link({}, locale)}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></a>
    {/if}
  </section>

  <section class="panel-play invite-card" style="--i:1" aria-labelledby="invite-link-heading">
    <h2 id="invite-link-heading">{m.invite_link_label({}, locale)}</h2>
    {#if telegram?.inviteUrl}
      <div class="invite-link-row">
        <input readonly value={telegram.inviteUrl} aria-label={m.invite_link_label({}, locale)} onfocus={(event) => event.currentTarget.select()} />
        <button type="button" class="btn-play btn-play-sm" onclick={() => void copy()}><IconCopy aria-hidden="true" />{copied ? m.invite_copied({}, locale) : m.invite_share({}, locale)}</button>
        <button type="button" class="btn-play btn-play-ink btn-play-sm" onclick={share}><IconShare aria-hidden="true" />{m.invite_share({}, locale)}</button>
      </div>
      <div class="invite-count-row">
        <strong>🔥 {m.invite_count({ count: num(telegram.invited) }, locale)}</strong>
        <span>{m.invite_hint({ embers: num(telegram.inviteEmbers) }, locale)}</span>
      </div>
      <div class="invite-goal" style:--share={Math.min(1, telegram.invited / INVITE_REWARD_TARGET)}>
        <span class="invite-goal-track" aria-hidden="true"><i></i></span>
        <small>{m.invite_goal({ count: num(telegram.invited), target: num(INVITE_REWARD_TARGET) }, locale)}</small>
      </div>
      {#if rewardReached}
        <ConfettiBurst active={true} />
        <p class="invite-reward" role="status"><IconStar aria-hidden="true" />{m.invite_reward_earned({}, locale)}</p>
      {/if}
      <p class="invite-pro">{m.invite_pro_hint({ days: num(7) }, locale)}</p>
    {:else}
      <p class="invite-waiting">{m.invite_login({}, locale)}</p>
    {/if}
  </section>

  <section class="panel-play invite-card" style="--i:2" aria-labelledby="invite-how">
    <h2 id="invite-how">{m.invite_how_title({}, locale)}</h2>
    <ol class="invite-steps">
      <li><span class="invite-step-icon" aria-hidden="true"><IconShare /></span><span><strong>{m.invite_how_share({}, locale)}</strong><small>{m.invite_how_share_text({}, locale)}</small></span></li>
      <li><span class="invite-step-icon" aria-hidden="true"><IconGroupAdd /></span><span><strong>{m.invite_how_join({}, locale)}</strong><small>{m.invite_how_join_text({}, locale)}</small></span></li>
      <li><span class="invite-step-icon" aria-hidden="true"><IconStar /></span><span><strong>{m.invite_how_reward({}, locale)}</strong><small>{m.invite_how_reward_text({ target: num(INVITE_REWARD_TARGET) }, locale)}</small></span></li>
    </ol>
    {#if telegram?.linked}<p class="invite-done"><IconCheck aria-hidden="true" />{m.invite_how_linked({}, locale)}</p>{/if}
  </section>
</section>

<style>
  .invite-view { flex:1 1 auto;min-height:0;display:grid;grid-auto-rows:max-content;align-content:start;gap:1rem;padding:clamp(2.9rem,10vw,3.6rem) clamp(1rem,5vw,2rem) clamp(1.2rem,5vw,2rem);overflow-x:hidden;overflow-y:auto;font-family:var(--font-body); }
  @media (min-width:900px) { .invite-view { grid-template-columns:minmax(19rem,23rem) minmax(0,1fr);align-items:start;column-gap:1.2rem; } .invite-hero { grid-column:1 / -1; } }
  .invite-hero { display:grid;justify-items:center;gap:.4rem;text-align:center; }
  .invite-hero h1 { margin:0;color:var(--text);font-family:var(--font-display);font-size:clamp(1.6rem,7vw,2.2rem);font-weight:400;letter-spacing:-.03em;line-height:1; }
  .invite-hero p { margin:0;max-width:30rem;color:var(--text-soft);font-size:.95rem;font-weight:700;line-height:1.45; }
  .invite-lilith { position:relative;display:block;width:4.2rem;height:5.2rem;animation:invite-breathe 4.5s ease-in-out infinite; }
  .invite-lilith :global(.story-character) { width:100%;height:100%; }
  .invite-hearts { position:absolute;inset:-.3rem 0 auto;display:flex;justify-content:center;gap:.15rem;color:#d9546a;font-size:.9rem;line-height:1;pointer-events:none; }
  .invite-hearts b { animation:invite-heart 2s ease-in-out infinite; }
  .invite-hearts b:last-child { margin-top:.3rem;font-size:.72rem;animation-delay:.6s; }
  @keyframes invite-heart { 0% { opacity:0;translate:0 .3rem;scale:.7; } 35% { opacity:1; } 100% { opacity:0;translate:0 -1rem;scale:1; } }
  @keyframes invite-breathe { 0%,100% { scale:1; } 50% { scale:1.02; } }
  .invite-card { position:relative;display:grid;gap:.6rem;padding:.9rem .95rem 1rem; }
  .invite-public { display:flex;align-items:center;justify-content:space-between;gap:.4rem;padding-top:.5rem;border-top:1.5px dashed color-mix(in oklch,currentColor 18%,transparent);color:var(--color-accent);font-size:.875rem;font-weight:900;text-decoration:none; }
  .invite-public :global(svg) { width:1.1rem;height:1.1rem; transition: transform .2s ease; }
  .invite-public:hover :global(svg) { transform: translateX(3px); }
  .invite-reward { display:flex;align-items:center;justify-content:center;gap:.3rem;margin:.1rem 0 0;color:#34824d;font-size:.9rem;font-weight:900; animation: invite-reward-in .5s var(--ease-spring); }
  .invite-reward :global(svg) { width:1.1rem;height:1.1rem; }
  @keyframes invite-reward-in { 0% { opacity:0;transform:scale(.8); } 60% { transform:scale(1.06); } 100% { opacity:1;transform:scale(1); } }
  @media (prefers-reduced-motion: reduce) { .invite-reward { animation:none; } .invite-public :global(svg) { transition:none; } }
  .invite-card h2 { margin:0;color:var(--color-accent);font-size:.8125rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase; }
  .invite-link-row { display:flex;flex-wrap:wrap;gap:.4rem; }
  .invite-link-row input { flex:1 1 12rem;min-width:0;padding:.45rem .6rem;border:1.5px solid color-mix(in oklch,currentColor 22%,transparent);border-radius:.6rem;background:color-mix(in oklch,var(--paper) 80%,transparent);color:var(--text);font:inherit;font-size:.84rem;font-weight:700; }
  .invite-link-row :global(svg) { width:.95rem;height:.95rem; }
  .invite-count-row { display:grid;gap:.1rem; }
  .invite-count-row strong { color:var(--text);font-size:.95rem;font-weight:900; }
  .invite-count-row span { color:var(--text-soft);font-size:.84rem;font-weight:700;line-height:1.4; }
  .invite-goal { display:grid;gap:.3rem; }
  .invite-goal-track { display:block;height:.45rem;border-radius:999px;background:color-mix(in oklch,currentColor 12%,transparent);overflow:hidden; }
  .invite-goal-track i { display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#2aabee,#7ed9a3);width:calc(var(--share) * 100%);transition:width .5s cubic-bezier(.23,1,.32,1); }
  .invite-goal small { color:var(--text-soft);font-size:.8125rem;font-weight:800;line-height:1.4; }
  .invite-pro { margin:0;color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.4; }
  .invite-waiting { margin:0;color:var(--text-soft);font-size:.9rem;font-weight:700;line-height:1.45; }
  .invite-steps { display:grid;gap:.55rem;margin:0;padding:0;list-style:none; }
  .invite-steps li { display:flex;align-items:flex-start;gap:.6rem; }
  .invite-step-icon { display:grid;place-items:center;flex:none;width:2.1rem;height:2.1rem;border:2px solid var(--ink);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);color:var(--ink); }
  .invite-step-icon :global(svg) { width:1.15rem;height:1.15rem; }
  :global(html.dark) .invite-step-icon { border-color:var(--ink-deep);background:#2b4a73;color:var(--sun); }
  .invite-steps li > span:last-child { display:grid;gap:.1rem;min-width:0; }
  .invite-steps strong { color:var(--text);font-size:.9rem;font-weight:900; }
  .invite-steps small { color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.4; }
  .invite-done { display:flex;align-items:center;gap:.3rem;margin:.2rem 0 0;color:#2f7a4b;font-size:.84rem;font-weight:800; }
  .invite-done :global(svg) { width:1rem;height:1rem; }
  @media (prefers-reduced-motion: reduce) { .invite-lilith, .invite-hearts b { animation:none; } .invite-hearts b { opacity:1; } .invite-goal-track i { transition:none; } }
</style>
