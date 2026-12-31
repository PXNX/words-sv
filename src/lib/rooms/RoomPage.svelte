<!--
  Playing together (`/play`): open a room or enter one with its code, then lobby, match and result in
  the same place. An invite link carries the code (`/play?room=ABCDE`), a game's own "play together"
  button its game (`/play?game=wordle`). The room's language and level apply here only; the learner's own
  settings stay as they are.
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { page } from '$app/state';
  import { beforeNavigate, goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { ApiError } from '#lib/api/client.js';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import { warmLanguage, isLanguage } from '#lib/data/vocabulary.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import { CODE_LENGTH, cleanCode, gameSpeaks, isRoomGame, NAME_MAX_LENGTH, type RoomGame } from './protocol.js';
  import { rememberedRoom, RoomSession } from './roomSession.svelte.js';
  import GamePicker from './GamePicker.svelte';
  import RoomLobby from './RoomLobby.svelte';
  import RoomMatch from './RoomMatch.svelte';
  import RoomResult from './RoomResult.svelte';
  import IconExit from '~icons/material-symbols/logout-rounded';
  import IconOffline from '~icons/material-symbols/wifi-off-rounded';
  import IconLogin from '~icons/material-symbols/login-rounded';
  import IconAdd from '~icons/material-symbols/add-rounded';

  const session = new RoomSession();
  const locale = $derived({ locale: settings.interfaceLocale });

  let name = $state(settings.firstName.slice(0, NAME_MAX_LENGTH));
  let code = $state(cleanCode(page.url.searchParams.get('room') ?? ''));
  const wished = page.url.searchParams.get('game');
  let game = $state<RoomGame>(isRoomGame(wished) && gameSpeaks(wished, settings.lang) ? wished : 'quiz');
  let busy = $state(false);
  let error = $state('');
  let confirming = $state(false);
  let remembered = $state<string | null>(null);
  let nameField = $state<HTMLInputElement>();

  const invited = $derived(cleanCode(page.url.searchParams.get('room') ?? '').length === CODE_LENGTH);
  const room = $derived(session.room);
  const closed = $derived(session.connection === 'closed');
  const playing = $derived(!closed && room?.phase === 'playing');

  // A finished match counts for the day like the same game alone. Only one that ended while the page was
  // open: a reload of the result does not count it again.
  const STREAK = {
    quiz: 'vocab_correct',
    wordle: 'wordle_completed',
    hangman: 'hangman_completed',
    anagram: 'anagram_completed',
    pairs: 'pairs_completed',
    circle: 'circle_completed',
    taboo: 'taboo_completed',
    scribble: null,
  } as const satisfies Record<RoomGame, string | null>;
  let wasPlaying = false;
  $effect(() => {
    const event = room ? STREAK[room.game] : null;
    if (wasPlaying && room?.phase === 'result' && event && (session.me?.score ?? 0) > 0)
      void untrack(() => settings.recordStreak(event));
    wasPlaying = room?.phase === 'playing';
  });

  // The words of the room's language load while everybody is still in the lobby.
  $effect(() => {
    if (room && isLanguage(room.language)) void warmLanguage(room.language).catch(() => undefined);
  });

  onMount(() => {
    remembered = rememberedRoom();
    // A reload in the middle of a match goes straight back to its seat.
    if (remembered && remembered === code) void enter(() => session.join(code, identity()));
    return () => session.dispose();
  });

  const identity = () => ({
    name: name.trim() || settings.firstName || '?',
    avatar: settings.avatar ? JSON.stringify(settings.avatar) : null,
  });

  /** Puts the room in the address bar, so a reload and a copied link both lead back here. */
  const address = (url: string) => void goto(url, { shallow: true, replace: true });

  async function enter(run: () => Promise<void>) {
    if (busy) return;
    busy = true;
    error = '';
    try {
      await run();
      if (!settings.firstName) settings.setFirstName(name);
      const joined = session.room?.code;
      if (joined) address(`${resolve('/play')}?room=${joined}`);
    } catch (failure) {
      const reason = failure instanceof ApiError ? failure.code : '';
      error =
        reason === 'unknown_room'
          ? m.room_error_unknown({}, locale)
          : reason === 'room_full'
            ? m.room_error_full({}, locale)
            : m.room_error_server({}, locale);
      haptic('error');
      remembered = null;
    } finally {
      busy = false;
    }
  }

  /** Both ways in need a name the others can read. */
  function named(): boolean {
    if (name.trim()) return true;
    nameField?.focus();
    haptic('error');
    return false;
  }
  function open() {
    if (named())
      void enter(() => session.create({ game, language: settings.lang, level: settings.vocabularyLevel }, identity()));
  }
  function join(target = code) {
    if (named() && target.length === CODE_LENGTH) void enter(() => session.join(target, identity()));
  }

  let confirmTimer: ReturnType<typeof setTimeout> | undefined;
  function leave() {
    // During a match leaving takes two taps, so a stray one does not cost the points.
    if (playing && !confirming) {
      confirming = true;
      clearTimeout(confirmTimer);
      confirmTimer = setTimeout(() => (confirming = false), 3000);
      return;
    }
    confirming = false;
    code = '';
    remembered = null;
    void session.leave();
    address(resolve('/play'));
  }
  // The home button leaves the page, not the room: a tap by mistake can come back to the same seat.
  beforeNavigate(({ to }) => {
    if (to?.url.pathname !== page.url.pathname) session.dispose();
  });
</script>

<section class="room" class:in-room={room !== null} aria-label={m.room_title({}, locale)}>
  {#if room}
    <h1 class="sr-only">{m.room_title({}, locale)}</h1>
    <button
      class="btn-play btn-play-round leave"
      class:confirming
      type="button"
      aria-label={confirming ? m.scribble_live_leave_confirm({}, locale) : m.room_leave({}, locale)}
      onclick={leave}
      ><IconExit aria-hidden="true" />{#if confirming}<span>{m.scribble_live_leave_confirm({}, locale)}</span
        >{/if}</button
    >
    {#if session.connection === 'offline'}
      <p class="offline" role="status"><IconOffline aria-hidden="true" />{m.room_offline({}, locale)}</p>
    {/if}
    {#if closed}
      <div class="closed">
        <span class="face" aria-hidden="true"><StoryCharacter id="lilith" mood="sad" /></span>
        <h2>{m.room_closed({}, locale)}</h2>
        <button class="btn-play btn-play-go" type="button" onclick={leave}>{m.room_open({}, locale)}</button>
      </div>
    {:else if room.phase === 'lobby'}<RoomLobby {session} {room} />
    {:else if room.phase === 'playing'}<RoomMatch {session} {room} />
    {:else}{#key room.match}<RoomResult {session} {room} />{/key}{/if}
  {:else}
    <div class="entry">
      <header>
        <div class="friends" aria-hidden="true">
          <span class="friend a"><StoryCharacter id="lilith" mood="happy" /></span>
          <span class="friend b"
            ><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></span
          >
          <span class="friend c"><StoryCharacter id="mia" mood="happy" /></span>
        </div>
        <h1>{m.room_title({}, locale)}</h1>
        <p>{m.room_tagline({}, locale)}</p>
      </header>

      {#if error}<p class="error" role="alert">{error}</p>{/if}

      <label class="name"
        ><span>{m.room_name({}, locale)}</span><input
          bind:this={nameField}
          bind:value={name}
          class="field-play"
          type="text"
          maxlength={NAME_MAX_LENGTH}
          autocomplete="nickname"
          dir="auto"
        /></label
      >

      {#if remembered && !invited}
        <button class="btn-play btn-play-sun back" type="button" disabled={busy} onclick={() => join(remembered!)}
          ><IconLogin aria-hidden="true" />{m.room_back({ code: remembered }, locale)}</button
        >
      {/if}

      {#if invited}
        <button class="btn-play btn-play-go main" type="button" disabled={busy} aria-busy={busy} onclick={() => join()}
          ><IconLogin aria-hidden="true" />{m.room_join({}, locale)} · {code}</button
        >
      {:else}
        <GamePicker value={game} language={settings.lang} onpick={(next) => (game = next)} />
        <button class="btn-play btn-play-go main" type="button" disabled={busy} aria-busy={busy} onclick={open}
          ><IconAdd aria-hidden="true" />{m.room_open({}, locale)}</button
        >
        <form
          class="by-code"
          onsubmit={(event) => {
            event.preventDefault();
            join();
          }}
        >
          <label for="room-code">{m.room_have_code({}, locale)}</label>
          <div>
            <input
              id="room-code"
              class="field-play"
              type="text"
              inputmode="text"
              autocomplete="off"
              autocapitalize="characters"
              spellcheck="false"
              maxlength="80"
              placeholder="ABC23"
              dir="ltr"
              value={code}
              oninput={(event) => {
                code = cleanCode(event.currentTarget.value);
                event.currentTarget.value = code;
              }}
            />
            <button class="btn-play" type="submit" disabled={busy || code.length < CODE_LENGTH}
              ><IconLogin aria-hidden="true" />{m.room_join({}, locale)}</button
            >
          </div>
        </form>
      {/if}
    </div>
  {/if}
</section>

<style>
  .room {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(min-content, 1fr);
    align-items: stretch;
    flex: 1;
    min-width: 0;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding-block: var(--mode-pad-top) var(--mode-pad-bottom);
    padding-inline: var(--layout-gutter);
    color: var(--text);
  }
  .leave {
    position: absolute;
    inset-block-start: 0.62rem;
    inset-inline-end: 0.62rem;
    z-index: 30;
  }
  .leave.confirming {
    width: auto;
    padding-inline: 0.8rem;
    border-radius: 999px;
    background: var(--no);
    color: #fffdf7;
  }
  .offline {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline: 3.6rem;
    z-index: 29;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0.35rem 0.8rem;
    border: 2px solid var(--ink);
    border-radius: 999px;
    background: var(--no);
    color: #fffdf7;
    font-size: var(--text-xs);
    font-weight: 900;
    animation: drop-in 0.3s var(--ease-out);
  }
  .entry {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.85rem;
    width: min(100%, 34rem);
    min-width: 0;
    min-height: 100%;
    margin-inline: auto;
    padding-block: 0.25rem 0;
  }
  header {
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    text-align: center;
  }
  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(2.1rem, 9vw, 2.9rem);
    font-weight: 400;
    line-height: 1;
  }
  header p {
    max-width: 25rem;
    margin: 0;
    color: var(--text-soft);
    font-weight: 700;
    line-height: 1.35;
    text-wrap: balance;
  }
  .friends {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: clamp(4.4rem, 13vh, 6.6rem);
    overflow: hidden;
    border-bottom: 3px solid var(--text);
  }
  .friend {
    display: block;
    width: 5rem;
    margin-inline: -0.3rem;
    animation: friend-up 0.6s var(--ease-spring) backwards;
  }
  .friend :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .friend.a {
    animation-delay: 0.12s;
  }
  .friend.b {
    z-index: 1;
    width: 5.6rem;
  }
  .friend.c {
    animation-delay: 0.22s;
  }
  .error {
    margin: 0;
    padding: 0.6rem 1rem;
    border: 2px solid var(--ink);
    border-radius: 0.9rem;
    background: var(--no-soft);
    color: #7a1f16;
    font-size: var(--text-sm);
    font-weight: 800;
    text-align: center;
    animation: learn-shake 0.42s ease;
  }
  .name {
    display: grid;
    gap: 0.25rem;
    width: min(100%, 20rem);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .name input,
  .by-code input {
    height: 2.9rem;
    padding-inline: 0.9rem;
    color: #172a45;
    font-size: 1.1rem;
    font-weight: 800;
  }
  .main {
    min-width: min(100%, 18rem);
    min-height: 3.2rem;
    font-size: 1.05rem;
  }
  .by-code {
    display: grid;
    justify-items: center;
    gap: 0.4rem;
    width: 100%;
    padding-block-start: 1rem;
    border-block-start: 2px dashed var(--line-soft);
    font-size: var(--text-sm);
    font-weight: 800;
  }
  .by-code div {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
    max-width: 100%;
  }
  .by-code input {
    width: 9rem;
    letter-spacing: 0.2em;
    text-align: center;
    text-transform: uppercase;
  }
  .closed {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 1rem;
    min-height: 100%;
    text-align: center;
  }
  .closed h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.7rem;
    font-weight: 400;
  }
  .closed .face {
    width: 7rem;
  }
  @keyframes friend-up {
    from {
      translate: 0 7rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .friend,
    .error,
    .offline {
      animation: none;
    }
  }
</style>
