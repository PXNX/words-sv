<!-- Home's way into a live room: three players peek over the edge of the card and hop when it is hovered. -->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<a class="together" href="/play">
  <span class="copy">
    <strong>{m.room_title({}, locale)}</strong>
    <small>{m.room_tagline({}, locale)}</small>
  </span>
  <span class="friends" aria-hidden="true">
    <span><StoryCharacter id="lilith" mood="happy" still /></span>
    <span><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" still /></span>
    <span><StoryCharacter id="mia" mood="happy" still /></span>
  </span>
</a>

<style>
  .together {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 6rem;
    padding: 0.8rem 0.9rem 0.8rem 1rem;
    overflow: hidden;
    border: 2px solid var(--play-line);
    border-radius: 1.2rem 0.9rem 1.1rem 1rem;
    background: var(--sun);
    box-shadow: var(--play-shadow);
    color: #172a45;
    text-decoration: none;
    transition:
      translate 0.18s var(--ease-spring),
      box-shadow 0.18s ease;
  }
  .friends {
    display: flex;
    flex: none;
    align-self: flex-end;
    margin-block-end: -0.85rem;
  }
  .friends > span {
    display: block;
    width: 2.8rem;
    margin-inline-end: -0.7rem;
    transition: translate 0.3s var(--ease-spring);
  }
  .friends > span:nth-child(2) {
    z-index: 1;
    width: 3.3rem;
  }
  .friends > span:last-child {
    margin-inline-end: 0;
  }
  .friends :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .copy {
    display: grid;
    flex: 1;
    gap: 0.15rem;
    min-width: 0;
  }
  strong {
    font-family: var(--font-display);
    font-size: 1.4rem;
    font-weight: 400;
    line-height: 1.05;
  }
  small {
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.3;
    text-wrap: balance;
  }
  @media (hover: hover) {
    .together:hover {
      translate: 0 -3px;
    }
    .together:hover .friends > span {
      translate: 0 -0.35rem;
    }
    .together:hover .friends > span:nth-child(2) {
      transition-delay: 70ms;
    }
    .together:hover .friends > span:nth-child(3) {
      transition-delay: 140ms;
    }
  }
  .together:active {
    translate: 0 3px;
    box-shadow: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .together,
    .together:hover,
    .friends > span,
    .together:hover .friends > span {
      translate: none;
      transition: none;
    }
  }
</style>
