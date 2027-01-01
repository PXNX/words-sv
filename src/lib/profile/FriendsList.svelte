<!--
  The learner's friends on the profile: everyone they added from a game table, as faces with names.
  A tap opens the friend's card, where they can be removed. Needs a Telegram sign-in.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { parseAvatar, seededAvatar } from './avatar.js';
  import PlayerCardSheet from './PlayerCardSheet.svelte';
  import { listFriends, publishMyCard, removeFriend, type Friend } from './players.js';

  let { linked }: { linked: boolean | null } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  let friends = $state<Friend[] | null>(null);
  let open = $state(false);
  let chosen = $state<Friend | null>(null);
  let busy = $state(false);

  const seedOf = (code: string) => [...code].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  const faceOf = (friend: Friend) => parseAvatar(JSON.stringify(friend.avatar)) ?? seededAvatar(seedOf(friend.code));

  function load() {
    void listFriends()
      .then((reply) => {
        friends = reply.friends;
      })
      .catch(() => {
        friends = friends ?? [];
      });
  }
  $effect(() => {
    if (linked) load();
  });
  onMount(() => {
    void publishMyCard({ device: true });
  });

  function show(friend: Friend) {
    chosen = friend;
    open = true;
  }
  async function toggle(keep: boolean) {
    if (!chosen || keep) return;
    busy = true;
    try {
      await removeFriend(chosen.code);
      const gone = chosen.code;
      friends = (friends ?? []).filter((friend) => friend.code !== gone);
      open = false;
    } catch {
      /* stays a friend */
    } finally {
      busy = false;
    }
  }
</script>

<section class="panel-play friends-card" style="--i:3" aria-labelledby="profile-friends-list-heading">
  <h2 id="profile-friends-list-heading" class="friends-kicker">
    {m.friends_title({}, locale)}{friends?.length ? ` · ${friends.length}` : ''}
  </h2>
  {#if linked === false}
    <p class="friends-note">{m.friends_sign_in({}, locale)}</p>
    <a class="btn-play btn-play-sm friends-signin" href="/settings">{m.sync_connect({}, locale)}</a>
  {:else if friends && friends.length === 0}
    <p class="friends-note">{m.friends_empty({}, locale)}</p>
  {:else if friends}
    <ul class="friends-grid">
      {#each friends as friend, index (friend.code)}
        <li style:--i={index}>
          <button
            type="button"
            class="friends-face"
            aria-label={m.player_open({ name: friend.name || '–' }, locale)}
            onclick={() => show(friend)}
          >
            <span class="friends-avatar" class:mutual={friend.mutual}
              ><StoryCharacter id="kumar" avatar={faceOf(friend)} still label={friend.name} /></span
            >
            <span class="friends-name">{friend.name || '–'}</span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<PlayerCardSheet
  bind:open
  card={chosen}
  seed={chosen ? seedOf(chosen.code) : 0}
  friend
  mutual={chosen?.mutual ?? false}
  {busy}
  ontoggle={toggle}
/>

<style>
  .friends-card {
    display: grid;
    gap: 0.6rem;
    padding: 0.9rem 0.95rem 1rem;
  }
  .friends-kicker {
    margin: 0;
    color: var(--color-accent);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .friends-note {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 700;
    opacity: 0.65;
  }
  .friends-signin {
    justify-self: start;
    text-transform: none;
    letter-spacing: 0;
  }
  .friends-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr));
    gap: 0.6rem 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .friends-grid li {
    animation: friends-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    animation-delay: calc(var(--i) * 40ms);
  }
  .friends-face {
    display: grid;
    justify-items: center;
    gap: 0.25rem;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .friends-avatar {
    display: block;
    width: 3.4rem;
    height: 3.4rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    background: #f7e2b0;
    overflow: hidden;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .friends-avatar.mutual {
    border-color: #34824d;
    box-shadow: 0 0 0 3px color-mix(in srgb, #34824d 30%, transparent);
  }
  .friends-face:hover .friends-avatar {
    transform: translateY(-2px) rotate(-3deg);
  }
  .friends-face:active .friends-avatar {
    transform: scale(0.94);
  }
  .friends-name {
    max-width: 100%;
    overflow: hidden;
    font-size: 0.8125rem;
    font-weight: 800;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  @keyframes friends-pop {
    from {
      opacity: 0;
      scale: 0.8;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .friends-grid li {
      animation: none;
    }
    .friends-avatar {
      transition: none;
    }
  }
</style>
