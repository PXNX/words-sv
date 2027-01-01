<!--
  The home greeting: the learner's own face as a link to the profile, and their name.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { defaultAvatar } from '#lib/profile/avatar.js';
</script>

<header class="home-header">
  <div class="home-hello">
    <a class="home-me" href="/profile" aria-label={m.profile_title({}, { locale: settings.interfaceLocale })}
      ><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></a
    >
    <h1 class="home-title">{m.home_greeting({ name: settings.firstName }, { locale: settings.interfaceLocale })}</h1>
  </div>
</header>

<style>
  .home-header {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.6rem;
    min-height: 4.5rem;
    margin-bottom: 0.3rem;
  }
  .home-hello {
    display: grid;
    gap: 0.45rem;
    min-width: 0;
    padding-bottom: 0.35rem;
  }
  .home-me {
    display: block;
    width: 2.9rem;
    height: 2.9rem;
    overflow: hidden;
    border: 2px solid var(--ink);
    border-radius: 50% 46% 52% 48% / 48% 52% 46% 50%;
    background: var(--sun-soft);
    box-shadow: 2px 2px 0 var(--ink);
    transition:
      translate var(--dur-move) var(--ease-spring),
      box-shadow var(--dur-move) var(--ease-spring),
      transform 0.2s ease;
  }
  .home-me :global(.story-character) {
    width: 100%;
    height: 118%;
    margin-top: 6%;
  }
  .home-me:active {
    translate: 2px 2px;
    box-shadow: 0 0 0 var(--ink);
  }
  .home-me:hover {
    transform: translateY(-2px) scale(1.05);
  }
  .home-me:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
  }
  .home-title {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.75rem, 8vw, 2.4rem);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
    overflow-wrap: anywhere;
    animation: home-rise var(--dur-show) var(--ease-spring) both;
  }
  @keyframes home-rise {
    from {
      opacity: 0;
      translate: 0 0.5rem;
    }
  }
  :global(html.dark) .home-me {
    background: #2b4a73;
  }
  @media (prefers-reduced-motion: reduce) {
    .home-me,
    .home-title {
      animation: none;
      transition: none;
    }
  }
</style>
