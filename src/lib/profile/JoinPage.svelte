<!--
  What a friend sees when they open someone's link: an invite (`/join?c=…`) shows who invites
  them, the welcome gift and the way into the bot, where the invite is counted and the gift lands
  on their Telegram account; a friend link (`/join?f=…`) shows whose it is and adds the two as
  friends right away.
-->
<script lang="ts">
  import { page } from '$app/state';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { num } from '#lib/format/num.svelte.js';
  import { fetchInviteCard, openTelegramLink, type InviteCard } from '#lib/settings/telegramClient.js';
  import { addFriendByCode, viewFriendInvite, type FriendInvite } from './players.js';
  import { parseAvatar, defaultAvatar } from './avatar.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import IconTelegram from '~icons/fa6-brands/telegram';
  import IconGift from '~icons/material-symbols/featured-seasonal-and-gifts-rounded';
  import IconFriends from '~icons/material-symbols/handshake-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const code = $derived(page.url.searchParams.get('c') ?? '');
  const friendCode = $derived(page.url.searchParams.get('f') ?? '');

  let card = $state<InviteCard | null>(null);
  let status = $state<'loading' | 'ready' | 'unknown'>('loading');
  let friendCard = $state<FriendInvite | null>(null);
  let friendStatus = $state<'loading' | 'ready' | 'unknown'>('loading');
  let added = $state(false);
  let addBusy = $state(false);

  $effect(() => {
    if (friendCode) return;
    const wanted = code;
    if (!/^[a-zA-Z0-9_-]{8,24}$/.test(wanted)) {
      status = 'unknown';
      return;
    }
    status = 'loading';
    void fetchInviteCard(wanted).then((answer) => {
      if (wanted !== code) return;
      card = answer;
      status = answer ? 'ready' : 'unknown';
    });
  });

  $effect(() => {
    const wanted = friendCode;
    if (!wanted) return;
    if (!/^[a-zA-Z0-9_-]{6,24}$/.test(wanted)) {
      friendStatus = 'unknown';
      return;
    }
    friendStatus = 'loading';
    void viewFriendInvite(wanted)
      .then((answer) => {
        if (wanted !== friendCode) return;
        friendCard = answer;
        friendStatus = 'ready';
      })
      .catch(() => {
        if (wanted === friendCode) friendStatus = 'unknown';
      });
  });

  const avatar = $derived((card?.avatar && parseAvatar(JSON.stringify(card.avatar))) || defaultAvatar);
  const name = $derived(card?.name?.trim() || '');
  const title = $derived(name ? m.join_title({ name }, locale) : m.join_title_friend({}, locale));
  const how = $derived(name ? m.join_gift_how({ name }, locale) : m.join_gift_how_friend({}, locale));
  const friendAvatar = $derived(
    (friendCard?.avatar && parseAvatar(JSON.stringify(friendCard.avatar))) || defaultAvatar,
  );
  const friendName = $derived(friendCard?.name?.trim() || '');

  function accept(event: MouseEvent) {
    if (!card) return;
    event.preventDefault();
    openTelegramLink(card.startUrl);
  }

  async function addFriend() {
    if (!friendCode || addBusy) return;
    addBusy = true;
    try {
      const reply = await addFriendByCode(friendCode);
      if (friendCard) friendCard = { ...friendCard, linked: reply.linked, self: reply.self, friend: reply.friend };
      if (reply.friend) added = true;
    } catch {
      /* stays open, the button can be tried again */
    } finally {
      addBusy = false;
    }
  }
</script>

<section
  class="join-view stagger-in"
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
  aria-busy={friendCode ? friendStatus === 'loading' : status === 'loading'}
>
  {#if friendCode}
    {#if friendStatus === 'unknown'}
      <header class="join-hero">
        <span class="join-avatar" aria-hidden="true"><StoryCharacter id="lilith" mood="happy" /></span>
        <h1>{m.join_title_friend({}, locale)}</h1>
        <p>{m.join_unknown({}, locale)}</p>
      </header>
      <a class="btn-play btn-play-go join-cta" href="/">{m.join_browse({}, locale)}</a>
    {:else}
      <header class="join-hero">
        <span class="join-avatar" class:join-avatar-waiting={friendStatus === 'loading'} aria-hidden="true"
          ><StoryCharacter id="kumar" avatar={friendAvatar} mood="happy" /><span class="join-hearts"
            ><b>♥</b><b>♥</b></span
          ></span
        >
        <h1>
          {friendStatus === 'loading' || !friendName
            ? m.join_title_friend({}, locale)
            : m.join_friend_title({ name: friendName }, locale)}
        </h1>
        <p>{m.join_friend_lead({}, locale)}</p>
      </header>

      <div class="join-actions" style="--i:1">
        {#if added}
          <strong class="join-friend-note">{m.join_friend_added({}, locale)}</strong>
          <a class="btn-play join-cta" href="/profile">{m.join_friend_profile({}, locale)}</a>
        {:else if friendStatus === 'ready' && friendCard}
          {#if friendCard.self}
            <small class="join-friend-note">{m.join_friend_self({}, locale)}</small>
          {:else if friendCard.friend}
            <small class="join-friend-note">{m.join_friend_already({}, locale)}</small>
          {:else if friendCard.linked}
            <button type="button" class="btn-play btn-play-ink join-cta" disabled={addBusy} onclick={addFriend}
              ><IconFriends aria-hidden="true" />{m.player_add_friend({}, locale)}</button
            >
          {:else}
            <small class="join-friend-note">{m.join_friend_sign_in({}, locale)}</small>
            <a class="btn-play btn-play-soft join-cta" href="/settings">{m.sync_connect({}, locale)}</a>
          {/if}
        {/if}
        <a class="join-browse" href="/">{m.join_browse({}, locale)}</a>
      </div>
    {/if}
  {:else if status === 'unknown'}
    <header class="join-hero">
      <span class="join-avatar" aria-hidden="true"><StoryCharacter id="lilith" mood="happy" /></span>
      <h1>{m.join_title_friend({}, locale)}</h1>
      <p>{m.join_unknown({}, locale)}</p>
    </header>
    <a class="btn-play btn-play-go join-cta" href="/">{m.join_browse({}, locale)}</a>
  {:else}
    <header class="join-hero">
      <span class="join-avatar" class:join-avatar-waiting={status === 'loading'} aria-hidden="true"
        ><StoryCharacter id="kumar" {avatar} mood="happy" /><span class="join-hearts"><b>♥</b><b>♥</b></span></span
      >
      <h1>{status === 'loading' ? m.join_title_friend({}, locale) : title}</h1>
      <p>{m.join_lead({}, locale)}</p>
    </header>

    <section class="panel-play join-gift" style="--i:1" aria-labelledby="join-gift-heading">
      <span class="join-gift-icon" aria-hidden="true"><IconGift /></span>
      <div>
        <h2 id="join-gift-heading">{m.join_gift_title({}, locale)}</h2>
        <strong>{m.join_gift_pro({ days: num(card?.proDays ?? 3) }, locale)}</strong>
        <p>{m.store_pro_benefit({}, locale)}</p>
      </div>
    </section>

    <div class="join-actions" style="--i:2">
      <a
        class="btn-play btn-play-ink join-cta"
        href={card?.startUrl ?? '#'}
        aria-disabled={!card}
        onclick={accept}
        target="_blank"
        rel="noreferrer"><IconTelegram aria-hidden="true" />{m.join_accept({}, locale)}</a
      >
      <small>{how}</small>
      <small>{m.join_new_only({}, locale)}</small>
      <a class="join-browse" href="/">{m.join_browse({}, locale)}</a>
    </div>
  {/if}
</section>

<style>
  .join-view {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-auto-rows: max-content;
    align-content: safe center;
    justify-items: center;
    gap: var(--layout-gap);
    width: 100%;
    max-width: 32rem;
    margin-inline: auto;
    padding: var(--mode-pad-top) var(--layout-gutter) var(--mode-pad-bottom);
    overflow-x: hidden;
    overflow-y: auto;
    font-family: var(--font-body);
  }
  .join-hero {
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    text-align: center;
  }
  .join-hero h1 {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 7vw, 2.2rem);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1.05;
  }
  .join-hero p {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .join-avatar {
    position: relative;
    display: block;
    width: 6rem;
    height: 7.5rem;
    animation: join-wave 4.5s ease-in-out infinite;
  }
  .join-avatar :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .join-avatar-waiting {
    opacity: 0.55;
  }
  .join-hearts {
    position: absolute;
    inset: -0.3rem 0 auto;
    display: flex;
    justify-content: center;
    gap: 0.15rem;
    color: #d9546a;
    font-size: 1rem;
    line-height: 1;
    pointer-events: none;
  }
  .join-hearts b {
    animation: join-heart 2s ease-in-out infinite;
  }
  .join-hearts b:last-child {
    margin-top: 0.3rem;
    font-size: 0.8rem;
    animation-delay: 0.6s;
  }
  @keyframes join-heart {
    0% {
      opacity: 0;
      translate: 0 0.3rem;
      scale: 0.7;
    }
    35% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      translate: 0 -1rem;
      scale: 1;
    }
  }
  @keyframes join-wave {
    0%,
    100% {
      rotate: 0deg;
    }
    50% {
      rotate: -2deg;
    }
  }
  .join-gift {
    display: flex;
    align-items: flex-start;
    gap: 0.8rem;
    width: 100%;
    padding: 1rem;
  }
  .join-gift-icon {
    display: grid;
    place-items: center;
    flex: none;
    width: 2.8rem;
    height: 2.8rem;
    border: 2px solid var(--ink);
    border-radius: 50% 46% 52% 48% / 48% 52% 46% 50%;
    background: var(--sun-soft);
    color: var(--ink);
  }
  .join-gift-icon :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }
  :global(html.dark) .join-gift-icon {
    border-color: var(--ink-deep);
    background: #2b4a73;
    color: var(--sun);
  }
  .join-gift div {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }
  .join-gift h2 {
    margin: 0;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .join-gift strong {
    color: var(--text);
    font-size: 1.1rem;
    font-weight: 900;
    line-height: 1.25;
  }
  .join-gift p {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.84rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .join-actions {
    display: grid;
    justify-items: center;
    gap: 0.45rem;
    width: 100%;
    text-align: center;
  }
  .join-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    width: 100%;
    max-width: 20rem;
  }
  .join-cta :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .join-cta[aria-disabled='true'] {
    opacity: 0.6;
    pointer-events: none;
  }
  .join-actions small {
    color: var(--text-soft);
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .join-friend-note {
    color: var(--text);
    font-size: 0.95rem;
    font-weight: 900;
    line-height: 1.4;
  }
  .join-browse {
    margin-top: 0.3rem;
    color: var(--text-soft);
    font-size: 0.875rem;
    font-weight: 800;
  }
  @media (prefers-reduced-motion: reduce) {
    .join-avatar,
    .join-hearts b {
      animation: none;
    }
    .join-hearts b {
      opacity: 1;
    }
  }
</style>
