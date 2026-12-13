<!--
  Opens the card of someone at the same game table (Scribble, a group game's scoreboard) and lets the
  learner add them as a friend. Set `player` to a page id to open it; it resets to null on close.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import PlayerCardSheet from './PlayerCardSheet.svelte';
  import { setFriend, viewPlayer, type PlayerCard } from './players.js';

  let { session, player = $bindable(null) }: { session: string; player?: number | null } = $props();

  let open = $state(false);
  let card = $state<PlayerCard | null>(null);
  let friend = $state(false);
  let status = $state<'loading' | 'ready' | 'failed'>('loading');
  let busy = $state(false);
  let token = 0;

  $effect(() => {
    const target = player;
    if (target === null) return;
    untrack(() => {
      const mine = ++token;
      open = true;
      status = 'loading';
      card = null;
      viewPlayer({ session, player: target })
        .then((reply) => {
          if (mine !== token) return;
          card = reply.card;
          friend = reply.friend;
          status = 'ready';
        })
        .catch(() => {
          if (mine === token) status = 'failed';
        });
    });
  });
  $effect(() => {
    if (!open)
      untrack(() => {
        player = null;
      });
  });

  async function toggle(next: boolean) {
    if (player === null) return;
    busy = true;
    try {
      friend = (await setFriend({ session, player }, next)).friend;
    } catch {
      /* the button stays as it was */
    } finally {
      busy = false;
    }
  }
</script>

<PlayerCardSheet bind:open {card} seed={player ?? 0} {status} {friend} {busy} ontoggle={toggle} />
