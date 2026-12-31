<script lang="ts">
  import '../app.css';
  import type { Path } from '$app/types';
  import { resolve } from '$app/paths';
  // resolve() is overloaded per route; past 25 routes TS can no longer match a union path against it.
  const resolvePath = resolve as (path: Path) => string;
  import { afterNavigate, goto, onNavigate } from '$app/navigation';
  import { page, updated } from '$app/state';
  import { onMount } from 'svelte';
  import { startModeTimer, stopModeTimer } from '#lib/stats/telemetry.js';
  import { markModeVisited } from '#lib/today/modeVisits.js';
  import { HOME_MODES } from '#lib/today/homeModes.js';
  import { getTextDirection, locales, localizeHref, setLocale } from '#lib/paraglide/runtime.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playableLanguages, warmLanguage, refreshHintableBaseWords } from '#lib/data/vocabulary.js';
  import StartupLoader from '#lib/app/StartupLoader.svelte';
  import OfflinePill from '#lib/offline/OfflinePill.svelte';
  import { watchNetwork } from '#lib/offline/network.svelte.js';
  import { groupGame, initGroupGame } from '#lib/games/groupGame.svelte.js';
  import { cloudSync, startCloudSync } from '#lib/sync/cloudSync.svelte.js';
  import { refreshStore } from '#lib/store/storeClient.svelte.js';
  import { watchBrowserVoices } from '#lib/voice/browserVoices.js';
  import { webgpu } from '#lib/app/webgpuCheck.svelte.js';
  import { checkAchievementRewards, checkLanguageRewards } from '#lib/profile/cosmetics.svelte.js';
  import { readVocabularyProgressByLanguage } from '#lib/vocab/spacedRepetition.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { pwaInstall } from '#lib/pwa/pwaInstall.svelte.js';
  import { autoUpdateOnStart } from '#lib/pwa/pwaUpdate.js';
  import { pageTitle } from '#lib/seo.js';
  import { verifiedMiniAppLaunch } from '#lib/settings/telegramMiniApp.js';
  import { adoptMiniAppProfile } from '#lib/settings/telegramClient.js';
  import IconHome from '~icons/material-symbols/home-rounded';
  import AppDock from '#lib/app/AppDock.svelte';
  import NavProgress from '#lib/app/NavProgress.svelte';
  import { preloadDestinationsOfPage } from '#lib/app/navigationPreload.js';
  import { introFlow } from '#lib/app/intro.svelte.js';
  let { children } = $props();
  let hydrated = $state(false);
  let previousLanguage = settings.lang;
  // Inside Telegram the player's profile is taken over as soon as Telegram's script confirms the
  // launch; a #tgWebAppData hash in a plain browser tab is not enough to link the device.
  if (typeof window !== 'undefined')
    void verifiedMiniAppLaunch().then((launch) => {
      if (launch) void adoptMiniAppProfile(launch);
    });

  const routePath = $derived(page.url.pathname.replace(/\/+$/, '') || '/');

  function modeFromPath(path: string): string | null {
    const map: Record<string, string> = {
      '/circle': 'circle',
      '/circle/definitions': 'definitions',
      '/wordle': 'wordle',
      '/hangman': 'hangman',
      '/anagram': 'anagram',
      '/pairs': 'pairs',
      '/taboo': 'taboo',
      '/scribble': 'scribble',
      '/play': 'play',
      '/stories': 'story',
      '/reading': 'reading',
      '/listen': 'listen',
      '/conversation': 'conversation',
      '/sentence': 'sentence',
      '/sentence/full': 'sentence',
      '/vocab': 'vocab',
      '/pronunciation': 'pronunciation',
      '/script': 'script',
      '/alltag': 'alltag',
      '/dictionary': 'dictionary',
      '/grammar': 'grammar',
      '/grammar/topics': 'grammar',
      '/shadowing': 'shadowing',
      '/listening-lab': 'listen',
      '/speaking': 'speak',
    };
    return map[path] ?? null;
  }

  $effect(() => {
    const mode = modeFromPath(routePath);
    if (!mode) return;
    // The home card this page belongs to, matched by its link (grammar modes differ only by `?mode=`).
    const query = page.url.searchParams.get('mode');
    const visitId = HOME_MODES.find((entry) => {
      const [path, search] = entry.href.split('?');
      return path === routePath && (!search || new URLSearchParams(search).get('mode') === (query ?? 'fill'));
    })?.id;
    if (visitId) markModeVisited(visitId);
    startModeTimer(mode);
    return () => stopModeTimer(mode);
  });

  const isHome = $derived(routePath === '/');
  const isListPage = $derived(
    routePath === '/settings' ||
      routePath === '/settings/voices' ||
      routePath === '/progress' ||
      routePath === '/repeat' ||
      routePath === '/dictionary' ||
      routePath === '/insights' ||
      routePath === '/profile' ||
      routePath === '/changelog' ||
      routePath === '/docs' ||
      routePath.startsWith('/docs/') ||
      routePath === '/imprint' ||
      routePath === '/privacy' ||
      routePath === '/terms' ||
      routePath === '/withdrawal' ||
      routePath === '/credits',
  );
  // The hub pages share the dock; inside a mode the corner's home button leads back instead.
  const isHub = $derived(isHome || isListPage);
  // A game opened from Telegram's Play button stays that game: no way out into the rest of the app.
  const fromTelegramGame = $derived(Boolean(groupGame.session));
  // The first run's introduction takes the whole sheet: no dock, nothing else to tap.
  const showDock = $derived(isHub && !introFlow.active);
  const homeLabel = $derived(m.home_button({}, { locale: settings.interfaceLocale }));
  const shellLabel = $derived(m.label({}, { locale: settings.interfaceLocale }));

  $effect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', settings.theme);
  });
  $effect(() => {
    document.documentElement.lang = settings.interfaceLocale;
    document.documentElement.dir = getTextDirection(settings.interfaceLocale);
    void setLocale(settings.interfaceLocale, { reload: false });
  });
  // Switching the learning language while natural voices are on fetches that language's model,
  // unless it is already loaded or cached.
  $effect(() => {
    const language = settings.lang;
    if (language === previousLanguage) return;
    previousLanguage = language;
    if (settings.clipVoices)
      void import('#lib/story/naturalVoices.svelte.js').then(({ prepareNatural }) => prepareNatural(language));
  });

  // Ahead of the tap: the destinations linked on the page that just opened are fetched while the
  // learner is still choosing, so a slow connection only delays the very first visit to a page.
  $effect(() => {
    const path = routePath;
    if (!hydrated) return;
    return preloadDestinationsOfPage(path);
  });

  onNavigate((navigation) => {
    if (navigation.shallow && navigation.type === 'goto') return;
    if (!document.startViewTransition) return;
    // Going deeper (home → mode → tutorial) slides forward, going up or back in history slides back.
    const depth = (path = '/') => path.split('/').filter(Boolean).length;
    // `delta` only exists on a history (popstate) navigation.
    const back =
      'delta' in navigation
        ? navigation.delta < 0
        : depth(navigation.to?.url.pathname) < depth(navigation.from?.url.pathname);
    document.documentElement.dataset.navDirection = back ? 'back' : 'forward';
    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });

  // After a client-side navigation the focused link is gone and focus falls back to <body>, so
  // keyboard and screen-reader users restart from the top of the document. Only that case is
  // taken over: a dialog or input that focused itself on the new page keeps its focus.
  afterNavigate((navigation) => {
    if (navigation.type === 'popstate') return;
    if (document.activeElement !== document.body) return;
    document.querySelector<HTMLElement>('main.game-shell')?.focus({ preventScroll: true });
  });

  // Badges bring character items: check at startup and whenever a mode moves the streak (each one
  // does after practice). Language items unlock from the words practised in each language.
  $effect(() => {
    const { bestStreak, dateKey, vocabCorrect, qualified } = settings.streak;
    void dateKey;
    void vocabCorrect;
    void qualified;
    if (!hydrated) return;
    const progress = readVocabularyProgressByLanguage(playableLanguages.map((language) => language.code));
    checkAchievementRewards({ bestStreak, masteredWords: progress[settings.lang]?.masteredWords ?? 0 });
    checkLanguageRewards(
      Object.fromEntries(Object.entries(progress).map(([code, entry]) => [code, entry.wordsPracticed])),
    );
  });

  // Signed in with Telegram: what the account bought (on any device) unlocks here, and Pro's end date
  // reaches the streak, once per visit.
  let storeChecked = false;
  $effect(() => {
    if (cloudSync.linked !== true || storeChecked) return;
    storeChecked = true;
    void refreshStore();
  });

  onMount(() => {
    // Opened from a Telegram group game's Play button: rounds report to that group's scoreboard.
    initGroupGame(new URL(page.url.href));
    watchNetwork();
    // Profile sharing is gone: take down a profile shared before, in the background.
    void import('#lib/profile/publicProfile.svelte.js').then(({ withdrawSharedProfile }) => withdrawSharedProfile());
    // Whether WebGPU really has an adapter, so voice engines that need it fall back to Piper in time.
    // A finished WebGPU check (it runs before the first model) decides; otherwise a quick adapter probe.
    // Loaded on demand: the voice engine registry is big and most visits never speak.
    void import('#lib/voice/engines.js').then(({ probeWebGpu, setWebGpuUsable }) => {
      if (webgpu.result) setWebGpuUsable(webgpu.result.status === 'ok');
      else void probeWebGpu();
    });
    // Whether the browser can speak with its own voices at all: Telegram's Mini App webviews often
    // list none, and the `standard` engine then speaks with a rendered voice instead.
    const stopWatchingVoices = watchBrowserVoices((usable) => settings.setBrowserVoices(usable));
    // Removed voice engines' downloads (VoxCPM's 1.6 GB) are dead weight; free them once idle.
    setTimeout(
      () => void import('#lib/offline/storage.js').then(({ deleteRetiredStorage }) => deleteRetiredStorage()),
      15_000,
    );
    void autoUpdateOnStart();
    void updated.check();
    pwaInstall.init();
    // Fold learning events older than a year into daily aggregates once the app is idle.
    setTimeout(() => void import('#lib/progress/eventLog.js').then(({ compactEventLog }) => compactEventLog()), 10_000);
    // Linked to Telegram: merge with the account's progress, then keep saving it there.
    startCloudSync();
    hydrated = true;
    // app.html's boot screen; CSS hides it once the app renders, this covers browsers without :has().
    document.getElementById('boot')?.remove();
    // Fetch the learner's vocabulary in the background so game modes that need it don't
    // block on the first render. Other languages stay out of the bundle entirely.
    void warmLanguage(settings.lang).then(refreshHintableBaseWords);
    // Pinch zoom is blocked by CSS touch-action (app.css); iOS Safari ignores that for zooming and
    // needs its gesture events cancelled. No touchmove listener: a non-passive one on the document
    // makes every scroll wait for the main thread.
    const blockGesture = (event: Event) => event.preventDefault();
    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });
    document.addEventListener('gestureend', blockGesture, { passive: false });
    // iOS Safari only renders :active styles on elements with a touch listener in their ancestry;
    // this no-op listener enables the app-wide button press-down animations on touch devices.
    const enableActiveStates = () => {};
    document.addEventListener('touchstart', enableActiveStates, { passive: true });
    // Every game button and card answers a press with a light tick (haptics.ts; off in the settings).
    const tickOnPress = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest("button:not(:disabled), .btn-play, .card-play, [role='radio'], [role='tab']")
          : null;
      if (target) haptic('tap');
    };
    document.addEventListener('pointerdown', tickOnPress, { passive: true });
    const orientation = screen.orientation as ScreenOrientation & { lock?: (type: 'portrait') => Promise<void> };
    void orientation?.lock?.('portrait').catch(() => undefined);
    return () => {
      stopWatchingVoices();
      document.removeEventListener('gesturestart', blockGesture);
      document.removeEventListener('gesturechange', blockGesture);
      document.removeEventListener('gestureend', blockGesture);
      document.removeEventListener('touchstart', enableActiveStates);
      document.removeEventListener('pointerdown', tickOnPress);
    };
  });
</script>

<svelte:head><title>{pageTitle(page.url.pathname)}</title></svelte:head>

<div style="display:none">
  {#each locales as locale (locale)}
    <a href={resolvePath(localizeHref(page.url.pathname, { locale }) as Path)}>{locale}</a>
  {/each}
</div>

<div class="portrait-content">
  {#if !hydrated}
    <StartupLoader />
  {:else}
    <main class="game-shell" tabindex="-1">
      <section
        class="game-paper"
        class:paper-wide={isHome}
        class:paper-list={isListPage}
        class:paper-full={routePath === '/settings'}
        aria-label={shellLabel}
      >
        <NavProgress />
        {#if !isHub && !fromTelegramGame}<button
            class="btn-play btn-play-round home-trigger"
            onclick={() => void goto('/')}
            aria-label={homeLabel}><IconHome aria-hidden="true" /></button
          >{/if}
        {@render children()}
        {#if showDock}<AppDock path={routePath} />{/if}
      </section>
    </main>
    <!-- Overlays that only matter on demand load after the page is up, so the shell stays small. -->
    {#await import('#lib/profile/CosmeticUnlockToast.svelte') then { default: CosmeticUnlockToast }}<CosmeticUnlockToast
      />{/await}
    {#await import('#lib/streak/StreakToast.svelte') then { default: StreakToast }}<StreakToast />{/await}
    {#await import('#lib/games/GroupScoreSheet.svelte') then { default: GroupScoreSheet }}<GroupScoreSheet />{/await}
    <OfflinePill />
    {#await import('#lib/app/WhatsNewSheet.svelte') then { default: WhatsNewSheet }}<WhatsNewSheet
        menu={isHub}
      />{/await}
    {#await import('#lib/offline/MobileDataDialog.svelte') then { default: MobileDataDialog }}<MobileDataDialog
      />{/await}
    {#await import('#lib/audio/BackgroundJobsBadge.svelte') then { default: BackgroundJobsBadge }}<BackgroundJobsBadge
      />{/await}
  {/if}
</div>

<style>
  :global(html),
  :global(body) {
    width: 100%;
    min-height: 100%;
    touch-action: pan-y;
  }
  :global(::view-transition-old(root)) {
    animation: 0.22s cubic-bezier(0.4, 0, 1, 1) both vt-out;
  }
  :global(::view-transition-new(root)) {
    animation: 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.15) both vt-in;
  }
  :global(html[data-nav-direction='back']::view-transition-old(root)) {
    animation-name: vt-out-back;
  }
  :global(html[data-nav-direction='back']::view-transition-new(root)) {
    animation-name: vt-in-back;
  }
  @keyframes -global-vt-out {
    to {
      opacity: 0;
      transform: translateX(-12%) scale(0.96);
    }
  }
  @keyframes -global-vt-in {
    from {
      opacity: 0;
      transform: translateX(18%) rotate(1.2deg);
    }
  }
  @keyframes -global-vt-out-back {
    to {
      opacity: 0;
      transform: translateX(12%) scale(0.96);
    }
  }
  @keyframes -global-vt-in-back {
    from {
      opacity: 0;
      transform: translateX(-18%) rotate(-1.2deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :global(html[data-nav-direction]::view-transition-old(root)) {
      animation: 0.12s ease-out both vt-fade-out;
    }
    :global(html[data-nav-direction]::view-transition-new(root)) {
      animation: 0.12s ease-out both vt-fade-in;
    }
  }
  @keyframes -global-vt-fade-out {
    to {
      opacity: 0;
    }
  }
  @keyframes -global-vt-fade-in {
    from {
      opacity: 0;
    }
  }
  /* In Telegram's fullscreen mode its status bar and close/menu buttons sit on top of the page; the frame
	   starts below them (variables from telegram-web-app.js, unset and 0 everywhere else). The shell takes the
	   paper's colour so the strip behind Telegram's buttons looks like part of the page. */
  :global(:root) {
    --tg-inset-top: calc(var(--tg-safe-area-inset-top,0px) + var(--tg-content-safe-area-inset-top,0px));
    --tg-inset-bottom: calc(var(--tg-safe-area-inset-bottom,0px) + var(--tg-content-safe-area-inset-bottom,0px));
  }
  /* Fullscreen in a client that reports no content inset: keep at least the status bar plus Telegram's
	   header row (about 3.5rem) free, so the top bar's buttons are never under Telegram's own. */
  :global(html.tg-fullscreen) {
    --tg-inset-top: max(
      calc(var(--tg-safe-area-inset-top,0px) + var(--tg-content-safe-area-inset-top,0px)),
      calc(env(safe-area-inset-top,0px) + 3.5rem)
    );
  }
  .portrait-content {
    width: 100%;
    min-height: 100svh;
  }
  :global(.game-shell) {
    box-sizing: border-box;
    min-height: 100svh;
    padding: var(--tg-inset-top) 0 var(--tg-inset-bottom);
    display: flex;
    align-items: stretch;
    justify-content: center;
    background-color: #ede4d5;
  }
  :global(html.dark .game-shell) {
    background-color: #213a5d;
  }
  /* Focused programmatically after a navigation, not a control: no ring around the whole page. */
  :global(.game-shell:focus) {
    outline: none;
  }
  .game-paper {
    position: relative;
    isolation: isolate;
    box-sizing: border-box;
    overflow: hidden;
    width: 100%;
    height: calc(100svh - var(--tg-inset-top) - var(--tg-inset-bottom));
    min-height: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    border: 0;
    background-color: #ede4d5;
    background-image:
      radial-gradient(circle at 50% 15%, rgba(230, 165, 39, 0.18), transparent 34%),
      linear-gradient(rgba(23, 42, 69, 0.018) 1px, transparent 1px),
      linear-gradient(90deg, rgba(23, 42, 69, 0.018) 1px, transparent 1px);
    background-size:
      auto,
      24px 24px,
      24px 24px;
    box-shadow: none;
  }
  .game-paper::before {
    display: none;
  }
  .home-trigger {
    position: absolute;
    z-index: 105;
    top: 0.62rem;
    inset-inline-start: 0.62rem;
  }
  .home-trigger :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  :global(html.dark) .game-paper {
    background-color: #213a5d;
  }
  /* Phones (and phones held sideways, which are too short for a frame) stay full-bleed. Anything with room
	   around it gets a framed paper sheet: wider for the home menu, medium for lists, game-sized otherwise. */
  @media (min-width: 700px) and (min-height: 560px) {
    :global(html.dark body) {
      background-color: #172a45;
      background-image: none;
    }
    :global(.game-shell) {
      padding: calc(clamp(0.75rem, 2.2vw, 1.75rem) + var(--tg-inset-top)) clamp(0.75rem, 2.2vw, 1.75rem)
        calc(clamp(0.75rem, 2.2vw, 1.75rem) + var(--tg-inset-bottom));
      background-color: transparent;
    }
    :global(html.dark .game-shell) {
      background-color: transparent;
    }
    .game-paper {
      --paper-width: 640px;
      width: min(100%, var(--paper-width));
      height: calc(100svh - 2 * clamp(0.75rem, 2.2vw, 1.75rem) - var(--tg-inset-top) - var(--tg-inset-bottom));
      border: 1px solid rgba(23, 42, 69, 0.17);
      border-radius: 1.5rem;
      box-shadow:
        0 24px 70px rgba(30, 33, 44, 0.13),
        0 2px 0 rgba(23, 42, 69, 0.08);
    }
    .game-paper.paper-list {
      --paper-width: 760px;
    }
    .game-paper.paper-wide {
      --paper-width: 1000px;
    }
    /* A tablet or a desktop has room for more than a phone column: every kind of page grows. */
    @media (min-width: 1024px) {
      .game-paper {
        --paper-width: 740px;
      }
      .game-paper.paper-list {
        --paper-width: 920px;
      }
      .game-paper.paper-wide {
        --paper-width: 1200px;
      }
    }
    @media (min-width: 1280px) {
      .game-paper {
        --paper-width: 820px;
      }
      .game-paper.paper-list {
        --paper-width: 1040px;
      }
      .game-paper.paper-wide {
        --paper-width: 1360px;
      }
    }
    /* Very wide screens: the sheet keeps growing instead of leaving half the window empty. */
    @media (min-width: 1600px) {
      .game-paper {
        --paper-width: 900px;
      }
      .game-paper.paper-list {
        --paper-width: 1180px;
      }
      .game-paper.paper-wide {
        --paper-width: 1560px;
      }
    }
    /* Settings use the whole screen instead of a framed sheet with its own scroll box. */
    :global(.game-shell:has(.paper-full)) {
      padding: var(--tg-inset-top) 0 var(--tg-inset-bottom);
      background-color: #ede4d5;
    }
    :global(html.dark .game-shell:has(.paper-full)) {
      background-color: #213a5d;
    }
    .game-paper.paper-full {
      --paper-width: 100%;
      height: calc(100svh - var(--tg-inset-top) - var(--tg-inset-bottom));
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }
    .game-paper::before {
      content: '';
      display: block;
      position: absolute;
      z-index: -1;
      inset: 8px;
      border: 1px solid rgba(23, 42, 69, 0.13);
      border-radius: 1.1rem;
      pointer-events: none;
    }
    :global(html.dark) .game-paper {
      border-color: rgba(255, 253, 247, 0.18);
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.35);
    }
    :global(html.dark) .game-paper::before {
      border-color: rgba(255, 253, 247, 0.14);
    }
    .game-paper.paper-full::before {
      display: none;
    }
  }
</style>
