<!--
  The home header: the learner's own face and greeting, the drifting letter tiles, and the cast
  under their arch. Lilith can be petted (a tap) or held (a burst of hearts), which is why the
  petting state lives here rather than in the page.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import PhysicsTiles from '#lib/app/PhysicsTiles.svelte';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { lilithFace, lilithMood, type StreakRepair } from '#lib/streak/clientStreak.js';

  let { repairOffer = null }: { repairOffer?: StreakRepair | null } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const lilith = $derived(lilithMood(settings.streak, repairOffer));

  // Loose letter tiles around the cast, like on a game table: they drift, and can be flicked about.
  const FLOATING_TILES = ['W', 'O', 'R', 'T'];

  let petting = $state(false);
  // A short tap pets her (purr + wiggle); holding her bursts hearts above her head.
  let hearts = $state(0);
  let heartsShown = $state(false);
  let heartsTimer = 0;
  let heldLong = $state(false);
  let holdTimer = 0;
  // A press that leaves the page must not fire its haptic or hearts afterwards.
  onDestroy(() => {
    window.clearTimeout(holdTimer);
    window.clearTimeout(heartsTimer);
  });
  function petLilith() {
    playSoundEffect(settings.sound, 'purr');
    petting = false;
    requestAnimationFrame(() => (petting = true));
  }
  function burstHearts() {
    hearts += 1;
    heartsShown = true;
    window.clearTimeout(heartsTimer);
    heartsTimer = window.setTimeout(() => (heartsShown = false), 2200);
  }
  function pressLilith() {
    heldLong = false;
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      heldLong = true;
      burstHearts();
      haptic('win');
    }, 600);
  }
  function releaseLilith() {
    window.clearTimeout(holdTimer);
    if (!heldLong) petLilith();
    else heldLong = false;
  }
  // Keyboard taps (Enter, Space) arrive as clicks without pointer events.
  function clickLilith(event: MouseEvent) {
    if (event.detail === 0) petLilith();
  }
</script>

<header
  class="home-header max-[380px]:flex-col! max-[380px]:items-stretch! max-[380px]:gap-[0.35rem]! max-[380px]:min-h-0!"
>
  <PhysicsTiles letters={FLOATING_TILES} />
  <div class="home-hello">
    <a class="home-me" href="/profile" aria-label={m.profile_title({}, locale)}
      ><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></a
    >
    <div class="home-hello-text">
      <h1 class="home-title text-balance">{m.home_greeting({ name: settings.firstName }, locale)}</h1>
      <span class="home-cast-note">{m.home_cast({}, locale)}</span>
    </div>
  </div>
  <div class="home-family max-[380px]:self-end!">
    <span class="home-family-people" aria-hidden="true"><StoryCharacter id="mia" /><StoryCharacter id="tom" /></span
    ><button
      type="button"
      class="home-lilith-pet"
      class:petting
      onpointerdown={pressLilith}
      onpointerup={releaseLilith}
      onpointerleave={() => window.clearTimeout(holdTimer)}
      onpointercancel={() => window.clearTimeout(holdTimer)}
      onclick={clickLilith}
      onanimationend={() => (petting = false)}
      aria-label={m.pet_lilith({}, locale)}
      ><span class="home-lilith" class:loving={lilith === 'loving'}
        ><StoryCharacter
          id="lilith"
          mood={petting && lilith !== 'loving' ? 'happy' : lilithFace(lilith)}
          purring={petting}
        />{#if lilith === 'loving'}<span class="home-lilith-hearts" aria-hidden="true"
            ><span>♥</span><span>♥</span></span
          >{/if}{#if heartsShown}{#key hearts}<span class="home-lilith-burst" aria-hidden="true"
              ><b>♥</b><b>♥</b><b>♥</b></span
            >{/key}{/if}</span
      ></button
    >
  </div>
</header>

<style>
  /* Header: the learner's own face and greeting on one side, the cast under their arch on the other. */
  .home-header {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 0.6rem;
    min-height: 6.4rem;
    margin-bottom: 0.3rem;
  }
  /* The loose tiles keep to the cast's side, clear of the greeting. */
  .home-header > :global(.physics-tiles) {
    z-index: 0;
    inset-inline-start: 46%;
    inset-block-start: -1.2rem;
  }
  .home-hello,
  .home-family {
    position: relative;
    z-index: 1;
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
    will-change: transform;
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
  .home-cast-note {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1.3;
  }
  @keyframes home-rise {
    from {
      opacity: 0;
      translate: 0 0.6rem;
    }
  }

  .home-family {
    flex: none;
    display: flex;
    align-items: flex-end;
    height: 5.6rem;
  }
  .home-family-people {
    display: flex;
    align-items: flex-end;
    height: 100%;
    padding: 0.5rem 0.8rem 0 0.5rem;
    border: 2px solid var(--ink);
    border-bottom-width: 0;
    border-radius: 3rem 3rem 0.4rem 0.4rem;
    background: radial-gradient(
      circle at 50% 85%,
      var(--sun-soft),
      color-mix(in oklch, var(--sun-soft) 45%, var(--paper)) 70%
    );
    overflow: hidden;
  }
  .home-family-people :global(.story-character) {
    width: 3.5rem;
    height: 4.8rem;
    transform-origin: 50% 100%;
    animation: home-hop 9s ease-in-out infinite;
    transition: transform 0.25s ease;
  }
  .home-family-people :global(.story-character + .story-character) {
    margin-inline-start: -0.85rem;
    animation-delay: 1.3s;
  }
  .home-family-people:hover :global(.story-character) {
    transform: rotate(-4deg) translateY(-2px);
  }
  .home-family::after {
    content: '';
    position: absolute;
    inset: auto -0.5rem 0;
    height: 2px;
    border-radius: 2px;
    background: var(--ink);
  }
  @keyframes home-hop {
    0%,
    88%,
    100% {
      translate: 0 0;
      scale: 1;
    }
    91% {
      translate: 0 0;
      scale: 1.06 0.94;
    }
    94% {
      translate: 0 -0.6rem;
      scale: 0.97 1.04;
    }
    97% {
      translate: 0 0;
      scale: 1.03 0.97;
    }
  }
  .home-lilith {
    position: relative;
    display: block;
    width: 3.9rem;
    height: 4.9rem;
    transform-origin: 50% 100%;
    animation: lilith-breathe 4.5s ease-in-out infinite;
  }
  .home-lilith :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .home-lilith-hearts {
    position: absolute;
    inset: -0.4rem 0 auto;
    display: flex;
    justify-content: center;
    gap: 0.15rem;
    color: #d9546a;
    font-size: 0.9rem;
    line-height: 1;
    pointer-events: none;
  }
  .home-lilith-hearts span {
    display: block;
    animation: lilith-heart 2s ease-in-out infinite;
  }
  .home-lilith-hearts span:last-child {
    margin-top: 0.35rem;
    font-size: 0.7rem;
    animation-delay: 0.7s;
  }
  /* A hold bursts hearts once above her head, like the story's petting. */
  .home-lilith-burst {
    position: absolute;
    inset: -0.6rem 0 auto;
    display: flex;
    justify-content: center;
    gap: 0.18rem;
    color: #d9546a;
    pointer-events: none;
  }
  .home-lilith-burst b {
    font-size: 0.95rem;
    line-height: 1;
    animation: home-burst 1.6s ease-out forwards;
  }
  .home-lilith-burst b:nth-child(2) {
    margin-top: 0.35rem;
    font-size: 0.78rem;
    animation-delay: 0.12s;
  }
  .home-lilith-burst b:nth-child(3) {
    margin-top: 0.7rem;
    font-size: 0.62rem;
    animation-delay: 0.24s;
  }
  @keyframes home-burst {
    0% {
      opacity: 0;
      translate: 0 0.2rem;
      scale: 0.6;
    }
    25% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      translate: 0 -1.1rem;
      scale: 1.15;
    }
  }
  @keyframes lilith-heart {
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
  .home-lilith-pet {
    display: block;
    margin-inline-start: -1.25rem;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transform-origin: 50% 100%;
  }
  .home-lilith-pet:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 2px;
    border-radius: 1rem;
  }
  .home-lilith-pet.petting {
    animation: lilith-wiggle 0.9s var(--ease-spring);
  }
  @media (hover: hover) {
    .home-lilith-pet:hover:not(.petting) {
      animation: lilith-wiggle 0.6s ease;
    }
  }
  @keyframes lilith-wiggle {
    0%,
    100% {
      rotate: 0deg;
    }
    20% {
      rotate: -4deg;
    }
    45% {
      rotate: 3deg;
    }
    70% {
      rotate: -1.5deg;
    }
  }
  @keyframes lilith-breathe {
    0%,
    100% {
      scale: 1;
    }
    50% {
      scale: 1.018 1.012;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    /* Ambient motion stops: no bob, breathing or hover wiggle. The purr after a tap or hold stays,
       because the learner asked for it by touching Lilith. */
    .home-title,
    .home-family-people :global(.story-character),
    .home-lilith {
      animation: none;
    }
    .home-me:hover {
      transform: none;
    }
    .home-family-people:hover :global(.story-character) {
      transform: none;
    }
    .home-lilith-hearts span {
      animation: none;
      opacity: 1;
    }
    .home-lilith-burst {
      display: none;
    }
    .home-lilith-pet:hover:not(.petting) {
      animation: none;
    }
  }
  @media (min-width: 640px) {
    .home-family {
      height: 6.6rem;
    }
    .home-family-people :global(.story-character) {
      width: 4.2rem;
      height: 5.7rem;
    }
    .home-lilith {
      width: 4.6rem;
      height: 5.8rem;
    }
    .home-me {
      width: 3.4rem;
      height: 3.4rem;
    }
  }

  :global(html.dark) .home-family-people {
    border-color: var(--ink-deep);
    background: radial-gradient(circle at 50% 85%, #2b4a73, #213a5d 70%);
  }
  :global(html.dark) .home-family::after {
    background: var(--ink-deep);
  }
  :global(html.dark) .home-me {
    border-color: var(--ink-deep);
    background: #2b4a73;
    box-shadow: 2px 2px 0 var(--ink-deep);
  }
</style>
