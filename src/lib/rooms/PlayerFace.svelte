<!--
  A player in a room: their face in a ring that fills up with their progress, name and points under
  it. Reactions and guesses pop up over the face, points they win float up from it.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { parseAvatar, seededAvatar } from '#lib/profile/avatar.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import ScorePop from '#lib/play/ScorePop.svelte';
  import { reactionIcons } from './reactions.js';
  import type { Reaction, RoomPlayer, StageGame } from './protocol.js';
  import IconCrown from '~icons/fluent-emoji-flat/crown';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconBrush from '~icons/material-symbols/brush-rounded';
  import IconVoice from '~icons/material-symbols/record-voice-over-rounded';

  let {
    player,
    me = false,
    size = 'md',
    showScore = true,
    leader = false,
    performing = false,
    mood = 'neutral',
    reaction = null,
    bubble = null,
  }: {
    player: RoomPlayer;
    me?: boolean;
    size?: 'md' | 'lg';
    showScore?: boolean;
    /** The best score so far wears the crown. */
    leader?: boolean;
    /** The stage game this player performs in right now. */
    performing?: StageGame | false;
    mood?: Mood;
    reaction?: { id: number; reaction: Reaction } | null;
    bubble?: { id: number; text: string; result: 'right' | 'close' | 'wrong' } | null;
  } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const avatar = $derived(
    me && settings.avatar ? settings.avatar : (parseAvatar(player.avatar) ?? seededAvatar(player.id * 7919)),
  );
  // Points won since the last look float up once; a new match starting again at zero does not.
  let pop = $state({ id: 0, points: 0 });
  let shown = untrack(() => player.score);
  $effect(() => {
    const gained = player.score - shown;
    shown = player.score;
    if (gained !== 0 && player.score > 0) pop = { id: untrack(() => pop.id) + 1, points: gained };
  });
  const Icon = $derived(reaction ? reactionIcons[reaction.reaction].icon : null);
</script>

<div class="face face-{size}" class:me class:away={player.away} class:performing={performing !== false}>
  <span class="face-ring" style:--progress={player.done ? 1 : player.progress}>
    <span class="face-disc">
      <StoryCharacter id="kumar" {avatar} {mood} still label={player.name} />
    </span>
    {#if leader}<span class="face-crown" aria-hidden="true"><IconCrown /></span>{/if}
    {#if performing}<span class="face-badge" aria-hidden="true"
        >{#if performing === 'taboo'}<IconVoice />{:else}<IconBrush />{/if}</span
      >
    {:else if player.done}<span class="face-badge done" aria-hidden="true"><IconCheck /></span>{/if}
    {#if reaction && Icon}{#key reaction.id}<span
          class="face-reaction"
          role="img"
          aria-label={reactionIcons[reaction.reaction].emoji}><Icon /></span
        >{/key}{/if}
    {#if bubble}{#key bubble.id}<span class="face-bubble {bubble.result}" dir="auto">{bubble.text}</span>{/key}{/if}
    <ScorePop {...pop} />
  </span>
  <span class="face-name" dir="auto">{me ? m.room_you({}, locale) : player.name}</span>
  {#if player.away}<span class="face-note">{m.room_away({}, locale)}</span>
  {:else if showScore}{#key player.score}<b class="face-score">{num(player.score)}</b>{/key}{/if}
</div>

<style>
  .face {
    --face: 3rem;
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.1rem;
    min-width: 0;
    max-width: 5.2rem;
    transition: opacity var(--dur-move) ease;
  }
  .face-lg {
    --face: 5rem;
    max-width: 7rem;
  }
  .face.away {
    opacity: 0.45;
    filter: grayscale(0.8);
  }
  .face-ring {
    position: relative;
    display: grid;
    place-items: center;
    width: calc(var(--face) + 0.6rem);
    height: calc(var(--face) + 0.6rem);
    border-radius: 50%;
    background: conic-gradient(var(--go) calc(var(--progress) * 360deg), var(--line-soft) 0);
    transition: --progress 0.5s var(--ease-out);
  }
  @property --progress {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }
  .face-disc {
    position: relative;
    width: var(--face);
    height: var(--face);
    overflow: hidden;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: #fbe7bd;
  }
  .face.me .face-disc {
    background: #cfe4f7;
  }
  .face-disc :global(svg) {
    position: absolute;
    inset-block-start: 4%;
    inset-inline-start: -12%;
    width: 124%;
    height: auto;
  }
  .face.performing .face-ring {
    background: var(--sun);
  }
  .face-crown {
    position: absolute;
    inset-block-start: -0.75rem;
    inset-inline-start: 50%;
    z-index: 2;
    width: 1.5rem;
    margin-inline-start: -0.75rem;
    animation: crown-drop 0.5s var(--ease-spring);
  }
  .face-crown :global(svg),
  .face-reaction :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .face-badge {
    position: absolute;
    inset-block-end: -0.1rem;
    inset-inline-end: -0.1rem;
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: var(--sun);
    color: #172a45;
  }
  .face-badge.done {
    background: var(--go);
    color: #fffdf7;
    animation: play-pop 0.35s var(--ease-spring);
  }
  .face-badge :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .face-name {
    max-width: 100%;
    overflow: hidden;
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.15;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .face-score {
    font-size: 0.9rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
    animation: score-bump 0.35s var(--ease-spring);
  }
  .face-note {
    color: var(--text-soft);
    font-size: 0.72rem;
    font-weight: 800;
  }
  .face-reaction {
    position: absolute;
    inset-block-start: -0.4rem;
    z-index: 6;
    width: 2.3rem;
    pointer-events: none;
    animation: reaction-float 2s var(--ease-out) forwards;
  }
  .face-bubble {
    position: absolute;
    inset-block-start: calc(100% - 0.7rem);
    z-index: 7;
    width: max-content;
    max-width: 7.5rem;
    padding: 0.2rem 0.5rem;
    overflow: hidden;
    border: 2px solid var(--ink);
    border-radius: 0.8rem;
    background: #fffdf7;
    color: #172a45;
    font-size: var(--text-xs);
    font-weight: 800;
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
    animation: bubble-in 0.3s var(--ease-spring);
  }
  .face-bubble.right {
    background: var(--go);
    color: #fffdf7;
  }
  .face-bubble.close {
    background: var(--sun);
  }
  @keyframes crown-drop {
    from {
      opacity: 0;
      translate: 0 -1.2rem;
      rotate: -25deg;
    }
  }
  @keyframes score-bump {
    from {
      scale: 1.45;
      color: var(--go);
    }
  }
  @keyframes bubble-in {
    from {
      opacity: 0;
      scale: 0.5;
    }
  }
  @keyframes reaction-float {
    0% {
      opacity: 0;
      scale: 0.3;
    }
    15% {
      opacity: 1;
      scale: 1.25;
      rotate: -10deg;
    }
    30% {
      scale: 1;
      rotate: 8deg;
    }
    70% {
      opacity: 1;
      rotate: 0deg;
    }
    100% {
      opacity: 0;
      translate: 0 -2.6rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .face-crown,
    .face-badge.done,
    .face-score,
    .face-bubble {
      animation: none;
    }
    .face-ring {
      transition: none;
    }
    .face-reaction {
      animation: reaction-gone 1ms 2s forwards;
    }
  }
  @keyframes reaction-gone {
    to {
      opacity: 0;
    }
  }
</style>
