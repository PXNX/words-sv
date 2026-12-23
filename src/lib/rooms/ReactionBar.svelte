<!-- Six faces to throw at the others; each one pops up over your own face on every page. -->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { REACTIONS, type Reaction } from './protocol.js';
  import { reactionIcons } from './reactions.js';

  let { onreact }: { onreact: (reaction: Reaction) => unknown } = $props();
</script>

<div class="reactions" role="group" aria-label={m.room_react({}, { locale: settings.interfaceLocale })}>
  {#each REACTIONS as reaction (reaction)}
    {@const { icon: Icon, emoji } = reactionIcons[reaction]}
    <button
      type="button"
      aria-label={emoji}
      onclick={() => {
        haptic('tap');
        onreact(reaction);
      }}><Icon aria-hidden="true" /></button
    >
  {/each}
</div>

<style>
  .reactions {
    display: flex;
    justify-content: center;
    gap: 0.2rem;
  }
  button {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.5rem;
    padding: 0;
    border: 0;
    border-radius: 0.8rem;
    background: transparent;
    cursor: pointer;
    touch-action: manipulation;
    transition: scale 0.2s var(--ease-spring);
  }
  button :global(svg) {
    width: 1.55rem;
    height: 1.55rem;
  }
  button:active {
    scale: 0.75;
  }
  @media (hover: hover) {
    button:hover {
      scale: 1.25;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    button {
      transition: none;
    }
  }
</style>
