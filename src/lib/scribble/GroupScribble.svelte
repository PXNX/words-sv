<!--
  Scribble with a Telegram group, live (server/_lib/scribbleGame.ts). The page asks the server about
  once a second what is going on:
  - your turn: pick one of three words, then draw; every line reaches the others while you draw,
    and you see the clock and who guessed it;
  - someone else draws: watch the picture appear, see the blanks and the clock, type guesses
    (guessing happens only here, never in the chat);
  - between turns: whose turn it is; after five rounds, the winner;
  - alone at the table: nothing starts until a second player presses Play (one draws, the rest guess).
  Every guess of the round is listed under the picture for the drawer and the guessers alike; a
  page that is closed drops out after a few seconds, the same as pressing Leave (which takes two taps).
  Above it all sit the players' faces with their match points; every guess pops up as a speech
  bubble over its player (right and close ones without the word). With "reveal letters" on, the
  word's underlined slots fill in one letter at a time.
-->
<script lang="ts">
  import * as v from 'valibot';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { callApi, ApiError } from '#lib/api/client.js';
  import { groupGame, leaveGroupGame } from '#lib/games/groupGame.svelte.js';
  import { pictureFor, pictureTranslations } from '#lib/learn/pictures.js';
  import { spokenWord, type Language } from '#lib/data/vocabulary.js';
  import { parseAvatar, seededAvatar } from '#lib/profile/avatar.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import TablemateCard from '#lib/profile/TablemateCard.svelte';
  import { publishMyCard } from '#lib/profile/players.js';
  import DrawPad from './DrawPad.svelte';
  import LiveCanvas from './LiveCanvas.svelte';
  import { pickWords, type LiveLine } from './scribble';
  import { recordScribbleWins } from './scribbleWins';
  import IconTimer from '~icons/material-symbols/timer-rounded';
  import IconBrush from '~icons/material-symbols/brush-rounded';
  import IconHourglass from '~icons/material-symbols/hourglass-top-rounded';
  import IconMedal from '~icons/material-symbols/workspace-premium-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconSpell from '~icons/material-symbols/spellcheck-rounded';
  import IconExit from '~icons/material-symbols/logout-rounded';
  import { radioStep } from '#lib/learn/choiceNav.js';

  let { words, language }: { words: string[]; language: string } = $props();

  const POLL_MS = 1000;
  const SEND_MS = 600;
  const LineSchema = v.object({ c: v.string(), s: v.number(), p: v.array(v.number()) });
  const StateSchema = v.object({
    ok: v.literal(true),
    role: v.picklist(['draw', 'watch', 'wait']),
    players: v.optional(v.number(), 2),
    minPlayers: v.optional(v.number(), 2),
    me: v.object({ name: v.string(), wins: v.number() }),
    drawer: v.nullable(v.string()),
    roundSeconds: v.number(),
    roundTimes: v.array(v.number()),
    turnSecondsLeft: v.number(),
    guesses: v.optional(
      v.array(
        v.object({
          id: v.number(),
          player: v.number(),
          name: v.string(),
          result: v.string(),
          text: v.nullable(v.string()),
        }),
      ),
      [],
    ),
    reveal: v.optional(v.boolean(), true),
    round: v.nullable(
      v.object({
        id: v.number(),
        status: v.picklist(['drawing', 'solved', 'timeout']),
        drawer: v.string(),
        mine: v.boolean(),
        letters: v.number(),
        pattern: v.optional(v.array(v.nullable(v.string())), []),
        word: v.nullable(v.string()),
        guesser: v.nullable(v.string()),
        guessedByMe: v.boolean(),
        points: v.nullable(v.number()),
        seconds: v.number(),
        secondsLeft: v.number(),
        version: v.number(),
        lines: v.nullable(v.array(LineSchema)),
      }),
    ),
    match: v.object({
      round: v.number(),
      of: v.number(),
      standings: v.array(
        v.object({
          id: v.optional(v.number(), 0),
          name: v.string(),
          points: v.number(),
          me: v.boolean(),
          avatar: v.optional(v.nullable(v.string()), null),
          drawing: v.optional(v.boolean(), false),
        }),
      ),
      champion: v.optional(v.nullable(v.object({ name: v.string(), points: v.number(), wins: v.number() })), null),
    }),
  });
  type State = v.InferOutput<typeof StateSchema>;
  const OkSchema = v.object({ ok: v.literal(true) });
  const StartSchema = v.object({ ok: v.literal(true), round: v.number() });
  const GuessSchema = v.object({ ok: v.literal(true), result: v.picklist(['right', 'close', 'wrong', 'none']) });

  const locale = $derived({ locale: settings.interfaceLocale });
  // Announcements about the round are in the language being learnt; controls stay in the app's language.
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const lang = $derived(language as Language);
  const session = $derived(groupGame.session?.session ?? '');
  const display = (word: string) => spokenWord(lang, word);

  let game = $state<State | null>(null);
  let failed = $state('');
  let lines = $state.raw<LiveLine[]>([]);
  let version = -1;
  let roundId = 0;
  let choices = $state<string[]>([]);
  let chosen = $state('');
  let starting = $state(false);
  // The drawer's choice of round time; the group's last choice until they pick another.
  let seconds = $state<number | null>(null);
  let typed = $state('');
  let hint = $state<'close' | 'wrong' | ''>('');
  // Whether letters of the word appear over time; the group's last choice until the drawer picks.
  let reveal = $state<boolean | null>(null);
  let pending: LiveLine[] | null = null;
  let sending = false;
  let leaving = $state(false);
  // Leaving takes two taps, so a stray one does not throw away the match points.
  let confirmLeave = $state(false);
  let confirmTimer: ReturnType<typeof setTimeout> | undefined;
  // The poll in flight, so leaving waits for it instead of being undone by its late join.
  let inflight: Promise<void> | null = null;
  let leftNotice = $state('');
  let leftTimer: ReturnType<typeof setTimeout> | undefined;
  // Compared on every poll so the others hear when someone leaves instead of staring at a face that no longer plays.
  let seenPlayers = new Map<number, string>();

  // The learner's avatar goes to the table with the first poll and again whenever it changes.
  let sentAvatar: string | null | undefined;
  function avatarUpdate(): { avatar?: string | null } {
    const avatar = settings.avatar ? JSON.stringify(settings.avatar) : null;
    if (avatar === sentAvatar) return {};
    sentAvatar = avatar;
    return { avatar };
  }

  type Guess = State['guesses'][number];
  type Bubble = { key: number; result: string; text: string | null };
  const BUBBLE_MS = 3500;
  // The newest guess per player floats above their face for a few seconds.
  let bubbles = $state<Record<number, Bubble>>({});
  let seenGuess = -1;
  let bubbleRound = 0;
  function showBubbles(guesses: Guess[], round: number) {
    if (round !== bubbleRound) {
      bubbleRound = round;
      // Joining mid-round: what was said before stays unsaid.
      seenGuess = game === null ? Math.max(-1, ...guesses.map((guess) => guess.id)) : -1;
    }
    for (const guess of guesses) {
      if (guess.id <= seenGuess) continue;
      seenGuess = guess.id;
      bubbles[guess.player] = { key: guess.id, result: guess.result, text: guess.text };
      setTimeout(() => {
        if (bubbles[guess.player]?.key === guess.id) delete bubbles[guess.player];
      }, BUBBLE_MS);
    }
  }

  function faceOf(player: { id: number; avatar: string | null; me: boolean }) {
    if (player.me && settings.avatar) return settings.avatar;
    return parseAvatar(player.avatar) ?? seededAvatar(player.id);
  }
  function bubbleText(bubble: Bubble) {
    if (bubble.result === 'right') return m.scribble_live_bubble_right({}, learn);
    if (bubble.result === 'close') return m.scribble_live_bubble_close({}, learn);
    return bubble.text ?? '';
  }

  /** Announce a player who vanished from the standings, but not our own exit. */
  function notePlayers(standings: State['match']['standings']) {
    const now = new Map(standings.map((player) => [player.id, player.name]));
    const me = standings.find((player) => player.me)?.id ?? 0;
    for (const [id, name] of seenPlayers) {
      if (now.has(id) || id === me) continue;
      leftNotice = m.scribble_live_left({ name: name || '–' }, learn);
      if (leftTimer) clearTimeout(leftTimer);
      leftTimer = setTimeout(() => (leftNotice = ''), 5000);
    }
    seenPlayers = now;
  }

  /** Leave the table for good: the server passes the turn on, and this page returns to the solo modes. */
  async function leave() {
    if (leaving || !session) return;
    if (!confirmLeave) {
      confirmLeave = true;
      if (confirmTimer) clearTimeout(confirmTimer);
      confirmTimer = setTimeout(() => (confirmLeave = false), 3000);
      return;
    }
    leaving = true;
    await inflight;
    try {
      await callApi('/api/games/scribble', OkSchema, { body: { action: 'leave', session }, accept: [404, 410] });
    } catch {
      /* the session may already be gone; leaving this page still works */
    }
    leaveGroupGame();
  }

  const round = $derived(game?.round ?? null);
  const drawing = $derived(round?.status === 'drawing');
  const iDraw = $derived(Boolean(round?.mine && drawing));
  // One slot per letter: underlined, filled once revealed (or for the drawer and after the round).
  const waitingForPlayers = $derived(Boolean(game && game.players < game.minPlayers && !drawing));
  // Newest first; the drawer and the guessers see the same list.
  const feed = $derived(game ? game.guesses.toReversed() : []);
  const slots = $derived(
    round ? (round.pattern.length ? round.pattern : Array.from({ length: round.letters }, () => null)) : [],
  );

  function poll() {
    inflight = pollOnce().finally(() => (inflight = null));
    return inflight;
  }
  let cardSent = false;
  // Tapping someone else's face opens their card, with "Add friend".
  let cardOf = $state<number | null>(null);
  async function pollOnce() {
    if (!session || leaving) return;
    try {
      const next = await callApi('/api/games/scribble', StateSchema, {
        body: { action: 'state', session, since: version, locale: settings.interfaceLocale, ...avatarUpdate() },
      });
      failed = '';
      // The learner's card, so the others at the table can open it (once per page).
      if (!cardSent) {
        cardSent = true;
        void publishMyCard({ session });
      }
      if (next.round?.id !== roundId) {
        roundId = next.round?.id ?? 0;
        version = -1;
        lines = [];
        typed = '';
        hint = '';
      }
      // The drawer keeps their own lines; everybody else takes the server's newest.
      if (next.round?.lines && !(next.round.mine && next.round.status === 'drawing')) lines = next.round.lines;
      if (next.round) version = next.round.version;
      if (next.round && next.round.status !== 'drawing' && game?.round?.status === 'drawing') {
        if (next.round.guessedByMe || (next.round.mine && next.round.status === 'solved')) {
          playSuccessSound(settings.sound, 'wordle');
          haptic('win');
        }
      }
      if (next.role === 'draw' && !next.round?.mine && choices.length === 0) choices = pickWords(words, 3);
      if (next.role !== 'draw') {
        choices = [];
        chosen = '';
      }
      showBubbles(next.guesses, next.round?.id ?? 0);
      notePlayers(next.match.standings);
      // Only the match wins for the Scribble achievements; group guesses are not learning events.
      recordScribbleWins(next.me.wins);
      if (leaving) return;
      game = next;
    } catch (error) {
      failed =
        error instanceof ApiError && error.code === 'session_expired'
          ? m.scribble_live_expired({}, locale)
          : m.scribble_live_offline({}, locale);
    }
  }

  $effect(() => {
    if (!session) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const loop = async () => {
      await poll();
      if (!stopped && !leaving) timer = setTimeout(loop, POLL_MS);
    };
    void loop();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  });

  /** Every few hundred milliseconds, the drawer's newest lines go out (one request at a time). */
  $effect(() => {
    const timer = setInterval(() => void flush(), SEND_MS);
    return () => clearInterval(timer);
  });
  async function flush() {
    if (sending || !pending || !iDraw || !round) return;
    const batch = pending;
    pending = null;
    sending = true;
    try {
      await callApi('/api/games/scribble', OkSchema, {
        body: { action: 'lines', session, round: round.id, lines: batch },
        accept: [409],
      });
    } catch {
      pending ??= batch;
    } finally {
      sending = false;
    }
  }

  function answersFor(word: string): string[] {
    return [...new Set([word, display(word), ...pictureTranslations(language, word)])];
  }

  async function start(word: string) {
    if (starting) return;
    starting = true;
    chosen = word;
    try {
      await callApi('/api/games/scribble', StartSchema, {
        body: {
          action: 'start',
          session,
          word: display(word),
          answers: answersFor(word),
          seconds: seconds ?? game?.roundSeconds ?? 90,
          reveal: reveal ?? game?.reveal ?? true,
        },
      });
      lines = [];
      await poll();
    } catch (error) {
      chosen = '';
      failed =
        error instanceof ApiError && error.code === 'round_running'
          ? m.scribble_error_running({}, locale)
          : error instanceof ApiError && error.code === 'not_your_turn'
            ? m.scribble_error_turn({}, locale)
            : m.scribble_error_send({}, locale);
    } finally {
      starting = false;
    }
  }

  async function sendGuess() {
    const text = typed.trim();
    if (!text || !drawing) return;
    typed = '';
    try {
      const reply = await callApi('/api/games/scribble', GuessSchema, { body: { action: 'guess', session, text } });
      if (reply.result === 'right') {
        hint = '';
        playSuccessSound(settings.sound, 'wordle');
        haptic('win');
        await poll();
      } else if (reply.result === 'close' || reply.result === 'wrong') {
        hint = reply.result;
        playErrorSound(settings.sound, 'vocab');
        haptic('tap');
      }
    } catch {
      failed = m.scribble_live_offline({}, locale);
    }
  }

  // The round time is a radio group, and the word choices answer by number on a desktop.
  function onTimeKeydown(event: KeyboardEvent, option: number) {
    const options = game?.roundTimes ?? [];
    const next = radioStep(options.indexOf(option), event.key, options.length, document.documentElement.dir === 'rtl');
    if (next === null) return;
    event.preventDefault();
    const target = options[next];
    if (target === undefined) return;
    seconds = target;
    const row = (event.currentTarget as HTMLElement).closest('[role="radiogroup"]');
    void Promise.resolve().then(() => row?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus());
  }
  function onChoiceKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
    if (!/^[1-9]$/u.test(event.key)) return;
    // Only while the "choose a word" card is on screen, not during the drawing itself.
    if (game?.role !== 'draw' || round?.mine) return;
    const word = choices[Number(event.key) - 1];
    if (!word || starting) return;
    event.preventDefault();
    void start(word);
  }
</script>

<svelte:window onkeydown={onChoiceKeydown} />

{#snippet wordSlots(pattern: Array<string | null>, letters: number)}
  <p class="live-slots" aria-label={m.scribble_live_letters({ count: num(letters) }, learn)}>
    {#each pattern as slot, index (index)}
      {#if slot === ' '}<span class="gap"></span>{:else}<span class="slot" class:open={slot !== null}
          >{#if slot !== null}<span class="letter">{slot}</span>{/if}</span
        >{/if}
    {/each}
    <small>({num(letters)})</small>
  </p>
{/snippet}

{#snippet guessFeed()}
  <section
    class="live-feed grid gap-[.5rem] py-[.75rem] px-[.85rem] rounded-[1rem]"
    aria-label={m.scribble_live_guesses({}, locale)}
  >
    <h2>{m.scribble_live_guesses({}, locale)}</h2>
    {#if feed.length === 0}
      <p class="live-feed-empty">{m.scribble_live_no_guesses({}, learn)}</p>
    {:else}
      <ol aria-live="polite">
        {#each feed as entry (entry.id)}
          <li class={entry.result}>
            <b>{entry.name || '–'}</b>
            <span lang={settings.lang} dir={scriptDirection(settings.lang)}
              >{#if entry.result === 'right'}{entry.text ? `${entry.text} · ` : ''}{m.scribble_live_bubble_right(
                  {},
                  learn,
                )}{:else if entry.result === 'close'}{entry.text
                  ? `${entry.text} · `
                  : ''}{m.scribble_live_bubble_close({}, learn)}{:else}{entry.text}{/if}</span
            >
          </li>
        {/each}
      </ol>
    {/if}
  </section>
{/snippet}

<div class="group-scribble grid gap-[.85rem]">
  {#if failed}<p class="live-error" role="alert">{failed}</p>{/if}

  {#if !game}
    <div class="live-card live-wait">
      <span class="live-badge pulse" aria-hidden="true"><IconBrush /></span>
      <p class="live-note">{m.scribble_live_loading({}, locale)}</p>
    </div>
  {:else}
    <header class="live-head flex flex-wrap items-center gap-[.5rem]">
      <!-- Where the match stands on the left, the clock (or your turn) and Leave on the right. -->
      <div class="live-progress">
        <span class="live-round"
          >{m.scribble_live_round({ round: num(Math.max(1, game.match.round)), of: num(game.match.of) }, learn)}</span
        >
        <span class="live-dots inline-flex gap-[.3rem]" aria-hidden="true">
          {#each Array.from({ length: game.match.of }, (_, index) => index) as index (index)}<i
              class:done={index < game.match.round - (drawing ? 1 : 0)}
              class:now={drawing && index === game.match.round - 1}
            ></i>{/each}
        </span>
      </div>
      {#if round && drawing}
        <span class="live-pill live-time" class:low={round.secondsLeft <= Math.min(10, round.seconds / 4)}
          ><IconTimer aria-hidden="true" />{num(round.secondsLeft)}</span
        >
      {:else if game.role === 'draw' && !round?.mine}
        <span class="live-pill live-turn"><IconBrush aria-hidden="true" />{m.scribble_live_your_turn({}, learn)}</span>
      {/if}
      <button
        type="button"
        class="live-leave"
        class:confirm={confirmLeave}
        onclick={leave}
        disabled={leaving}
        aria-label={confirmLeave ? m.scribble_live_leave_confirm({}, locale) : m.scribble_live_leave({}, locale)}
        title={m.scribble_live_leave({}, locale)}
        ><IconExit aria-hidden="true" />{#if confirmLeave}<span>{m.scribble_live_leave_confirm({}, locale)}</span
          >{/if}</button
      >
      {#if round && drawing}<span class="live-bar" aria-hidden="true"
          ><i
            class:low={round.secondsLeft <= Math.min(10, round.seconds / 4)}
            style:width="{Math.max(0, Math.min(100, (round.secondsLeft / round.seconds) * 100))}%"
          ></i></span
        >{/if}
    </header>

    {#if leftNotice}<p class="live-left" role="status" aria-live="polite">{leftNotice}</p>{/if}

    {#if game.match.standings.length > 0}
      <!-- Everyone at the table: face, points, who draws, and their latest guess as a speech bubble. -->
      <ul class="live-players" aria-label={m.scribble_live_players({}, locale)}>
        {#each game.match.standings as player, index (player.id || index)}
          {@const bubble = bubbles[player.id]}
          <li class:me={player.me} class:drawing={player.drawing} class:lead={index === 0 && player.points > 0}>
            {#if bubble}
              {#key bubble.key}<span class="live-bubble {bubble.result}" aria-live="polite">{bubbleText(bubble)}</span
                >{/key}
            {/if}
            <svelte:element
              this={player.me || !player.id ? 'span' : 'button'}
              class="live-face"
              role={player.me || !player.id ? undefined : 'button'}
              type={player.me || !player.id ? undefined : 'button'}
              aria-label={player.me || !player.id ? undefined : m.player_open({ name: player.name || '–' }, locale)}
              onclick={player.me || !player.id ? undefined : () => (cardOf = player.id)}
            >
              <StoryCharacter id="kumar" avatar={faceOf(player)} still label={player.name} />
              {#if player.drawing}<span class="live-face-badge" aria-hidden="true"><IconBrush /></span
                >{:else if index === 0 && player.points > 0}<span class="live-face-badge gold" aria-hidden="true"
                  ><IconMedal /></span
                >{/if}
            </svelte:element>
            <span class="live-name">{player.name || '–'}</span>
            <b class="live-points">{num(player.points)}</b>
          </li>
        {/each}
      </ul>
    {/if}

    {#if game.match.champion}
      <div class="live-card live-champion" aria-live="polite">
        <span class="live-badge gold" aria-hidden="true"><IconMedal /></span>
        <p class="live-prompt m-0 text-center text-[1.08rem] font-black">
          {m.scribble_live_champion({ name: game.match.champion.name || '–' }, learn)}
        </p>
        <small class="live-note"
          >{m.scribble_live_champion_points(
            { points: num(game.match.champion.points), wins: num(game.match.champion.wins) },
            learn,
          )}</small
        >
      </div>
    {/if}

    {#if game.role === 'draw' && !round?.mine}
      <!-- Your turn: choose the word. -->
      <div class="live-card">
        <p class="live-prompt m-0 text-center text-[1.08rem] font-black">{m.scribble_choose_group({}, learn)}</p>
        <div class="live-options grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-[.55rem] w-full">
          {#each choices as choice (choice)}
            <button type="button" class="live-choice" disabled={starting} onclick={() => start(choice)}
              ><span class="live-emoji" aria-hidden="true">{pictureFor(language, choice)}</span><span
                >{display(choice)}</span
              ></button
            >
          {/each}
          <p class="live-keys" aria-hidden="true">{m.scribble_keys({ count: choices.length }, locale)}</p>
        </div>
        <div
          class="live-times flex flex-wrap items-center justify-center gap-[.35rem]"
          role="radiogroup"
          aria-label={m.scribble_live_round_time({}, locale)}
        >
          <span><IconTimer aria-hidden="true" />{m.scribble_live_round_time({}, locale)}</span>
          {#each game.roundTimes as option (option)}
            <button
              type="button"
              role="radio"
              aria-checked={(seconds ?? game.roundSeconds) === option}
              tabindex={(seconds ?? game.roundSeconds) === option ? 0 : -1}
              onclick={() => (seconds = option)}
              onkeydown={(event) => onTimeKeydown(event, option)}
              >{m.scribble_seconds({ seconds: num(option) }, locale)}</button
            >
          {/each}
        </div>
        <label class="live-switch">
          <input
            type="checkbox"
            checked={reveal ?? game.reveal}
            onchange={(event) => (reveal = event.currentTarget.checked)}
          />
          <span class="track" aria-hidden="true"></span>
          <IconSpell aria-hidden="true" />{m.scribble_live_reveal({}, locale)}
        </label>
        <small class="live-note"
          ><IconHourglass aria-hidden="true" />{m.scribble_live_turn_left(
            { seconds: num(game.turnSecondsLeft) },
            learn,
          )}</small
        >
      </div>
    {:else if iDraw && round}
      <div class="live-stage grid gap-[.7rem]">
        <p class="live-prompt m-0 text-center text-[1.08rem] font-black live-word">
          {m.scribble_draw_prompt({ word: round.word ?? chosen }, learn)}
        </p>
        <DrawPad onlive={(next) => (pending = next)} />
        <small class="live-note">{m.scribble_live_drawing_hint({}, learn)}</small>
        {@render guessFeed()}
      </div>
    {:else if round}
      <div class="live-stage grid gap-[.7rem]">
        <div class="live-canvas">
          <LiveCanvas {lines} label={m.scribble_live_canvas({ name: round.drawer }, learn)} />
        </div>
        {#if drawing}
          <p class="live-prompt m-0 text-center text-[1.08rem] font-black">
            {m.scribble_live_watch({ name: round.drawer }, learn)}
          </p>
          {@render wordSlots(slots, round.letters)}
          <form
            class="live-guess flex gap-[.5rem]"
            onsubmit={(event) => {
              event.preventDefault();
              void sendGuess();
            }}
          >
            <input
              type="text"
              bind:value={typed}
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              enterkeyhint="send"
              aria-label={m.scribble_spell_label({}, locale)}
              placeholder={m.scribble_spell_placeholder({}, locale)}
              class:close={hint === 'close'}
              class:shake={hint === 'wrong'}
            />
            <button type="submit" class="btn-play btn-play-ink" disabled={!typed.trim()}
              >{m.scribble_spell_submit({}, locale)}</button
            >
          </form>
          {#if hint}<p class="live-hint" class:close={hint === 'close'} aria-live="polite">
              {hint === 'close' ? m.scribble_close({}, learn) : m.scribble_try_again({}, learn)}
            </p>{/if}
          {@render guessFeed()}
        {:else}
          {@render wordSlots(slots, round.letters)}
          <p
            class="live-result"
            class:solved={round.status === 'solved'}
            class:timeout={round.status === 'timeout'}
            aria-live="polite"
          >
            <span class="live-stamp" class:solved={round.status === 'solved'} aria-hidden="true"
              >{#if round.status === 'solved'}<IconCheck />{:else}<IconHourglass />{/if}</span
            >
            <span class="live-result-text">
              {round.status === 'solved'
                ? round.guessedByMe
                  ? m.scribble_live_you_got_it({ word: round.word ?? '', points: num(round.points ?? 0) }, learn)
                  : m.scribble_live_guessed({ name: round.guesser ?? '', word: round.word ?? '' }, learn)
                : m.scribble_timeout({ word: round.word ?? '' }, learn)}
            </span>
          </p>
          {#if feed.length > 0}{@render guessFeed()}{/if}
        {/if}
      </div>
    {/if}

    {#if waitingForPlayers}
      <!-- Alone at the table: nothing starts until somebody else presses Play. -->
      <div class="live-card live-wait">
        <span class="live-seats flex gap-[.5rem]" aria-hidden="true"
          >{#each Array.from({ length: game.minPlayers }, (_, index) => index) as index (index)}<i
              class:taken={index < game.players}
            ></i>{/each}</span
        >
        <p class="live-prompt m-0 text-center text-[1.08rem] font-black">{m.scribble_live_need_players({}, learn)}</p>
        <small class="live-note">{m.scribble_live_need_players_hint({}, learn)}</small>
      </div>
    {:else if (!round || !drawing) && game.role === 'wait'}
      <div class="live-card live-wait">
        <span class="live-badge pulse" aria-hidden="true"><IconBrush /></span>
        <p class="live-prompt m-0 text-center text-[1.08rem] font-black">
          {game.drawer
            ? m.scribble_live_waiting({ name: game.drawer }, learn)
            : m.scribble_live_waiting_anyone({}, learn)}
        </p>
      </div>
    {/if}
  {/if}
</div>
{#if session}<TablemateCard {session} bind:player={cardOf} />{/if}

<style>
  .live-progress {
    position: relative;
    display: grid;
    gap: 0.3rem;
    margin-inline-end: auto;
    padding: 0.45rem 0.75rem 0.4rem;
    border: 2px solid #172a45;
    border-radius: 0.5rem 0.7rem 0.55rem 0.8rem;
    background: #fffdf7;
    box-shadow: 2px 2px 0 rgba(23, 42, 69, 0.16);
    rotate: -0.5deg;
  }
  .live-progress::before {
    content: '';
    position: absolute;
    top: -0.45rem;
    left: 1.1rem;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #f6a1a1, #b54442 65%, #7d2422);
    box-shadow: 1px 2px 2px rgba(23, 42, 69, 0.3);
  }
  :global(html.dark) .live-progress {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.55);
  }
  .live-round {
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.75;
  }
  .live-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.28rem 0.7rem;
    border: 2px solid currentColor;
    border-radius: 999px;
    font-size: 0.88rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .live-pill :global(svg) {
    width: 1.05rem;
    height: 1.05rem;
  }
  .live-time.low {
    color: #c4522e;
    animation: live-pulse 1s ease-in-out infinite;
  }
  .live-turn {
    background: #e6a527;
    color: #172a45;
    border-color: #172a45;
  }
  .live-leave {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    min-width: 2.3rem;
    height: 2.3rem;
    padding: 0 0.55rem;
    border: 2px solid currentColor;
    border-radius: 999px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.82rem;
    font-weight: 800;
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease;
  }
  .live-leave.confirm {
    background: #c4522e;
    border-color: #c4522e;
    color: #fffdf7;
    animation: live-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .live-leave:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .live-leave :global(svg) {
    width: 0.95rem;
    height: 0.95rem;
  }
  .live-left {
    margin: 0;
    padding: 0.35rem 0.7rem;
    border-radius: 0.7rem;
    text-align: center;
    font-size: 0.85rem;
    font-weight: 800;
    background: color-mix(in srgb, #c4522e 12%, transparent);
  }
  .live-dots i {
    width: 0.6rem;
    height: 0.6rem;
    border: 2px solid currentColor;
    border-radius: 50%;
    opacity: 0.45;
  }
  .live-dots i.done {
    background: currentColor;
    opacity: 0.8;
  }
  .live-dots i.now {
    background: #e6a527;
    border-color: #e6a527;
    opacity: 1;
  }
  .live-bar {
    position: relative;
    flex: 1 1 100%;
    height: 0.45rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 999px;
    background: color-mix(in srgb, #fffdf7 65%, transparent);
    overflow: hidden;
  }
  .live-bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--skill-play), #34824d);
    transition:
      width 1s linear,
      background-color 0.3s;
  }
  .live-bar::after {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
      90deg,
      transparent 0 calc(10% - 1px),
      rgba(23, 42, 69, 0.18) calc(10% - 1px) 10%
    );
    pointer-events: none;
  }
  .live-bar i.low {
    background: #c4522e;
  }
  .live-seats i {
    width: 2.6rem;
    height: 2.6rem;
    border: 2px dashed currentColor;
    border-radius: 50%;
    opacity: 0.45;
  }
  .live-seats i.taken {
    border-style: solid;
    background: #e6a527;
    opacity: 1;
    animation: live-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .live-seats i:not(.taken) {
    animation: live-pulse 1.6s ease-in-out infinite;
  }
  /* Every guess as a sticky note on the board, newest first. */
  .live-feed {
    border: 2px solid color-mix(in srgb, currentColor 22%, transparent);
    background: color-mix(in srgb, #fffdf7 42%, transparent);
  }
  .live-feed h2 {
    margin: 0;
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.7;
  }
  .live-feed ol {
    display: grid;
    gap: 0.5rem;
    max-height: 11rem;
    margin: 0;
    padding: 0.2rem 0.1rem 0;
    list-style: none;
    overflow-y: auto;
  }
  .live-feed li {
    position: relative;
    display: flex;
    gap: 0.45rem;
    align-items: baseline;
    padding: 0.4rem 0.6rem 0.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.16);
    border-radius: 0.2rem 0.2rem 0.2rem 0.4rem;
    background: #fff7c9;
    box-shadow: 1.5px 2px 0 rgba(23, 42, 69, 0.12);
    rotate: -0.7deg;
    font-size: 0.92rem;
    animation: live-feed-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .live-feed li:nth-child(even) {
    rotate: 0.8deg;
  }
  .live-feed li::before {
    content: '';
    position: absolute;
    top: -0.3rem;
    left: 50%;
    width: 0.9rem;
    height: 0.5rem;
    background: rgba(230, 165, 39, 0.5);
    transform: translateX(-50%) rotate(-3deg);
  }
  .live-feed li b {
    flex: none;
    font-weight: 900;
  }
  .live-feed li span {
    min-width: 0;
    overflow-wrap: anywhere;
    font-weight: 700;
  }
  .live-feed li.right {
    background: #d8efd9;
  }
  .live-feed li.close {
    background: #fbe7b5;
  }
  .live-feed-empty {
    margin: 0;
    font-size: 0.88rem;
    font-weight: 700;
    opacity: 0.6;
  }
  :global(html.dark) .live-feed {
    background: rgba(255, 253, 247, 0.05);
  }
  :global(html.dark) .live-feed li {
    border-color: rgba(255, 253, 247, 0.16);
    background: #3a4f66;
    color: #fffdf7;
  }
  :global(html.dark) .live-feed li.right {
    background: #254c37;
  }
  :global(html.dark) .live-feed li.close {
    background: #5a4a22;
  }
  /* Cards are sheets of paper taped to the wall, not plain boxes. */
  .live-card {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.7rem;
    padding: 1.1rem 1rem;
    border: 2px solid #172a45;
    border-radius: 0.7rem 0.9rem 0.75rem 1rem;
    background: linear-gradient(160deg, #fffdf7, #fbf5e8);
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.16);
  }
  .live-card::before {
    content: '';
    position: absolute;
    top: -0.45rem;
    left: 1.2rem;
    width: 2.4rem;
    height: 0.8rem;
    background: rgba(230, 165, 39, 0.5);
    box-shadow: inset 0 0 0 1px rgba(164, 94, 56, 0.25);
    transform: rotate(-4deg);
  }
  :global(html.dark) .live-card {
    background: linear-gradient(160deg, #24466d, #213a5d);
    border-color: rgba(255, 253, 247, 0.55);
    box-shadow: 3px 3px 0 #0a1626;
  }
  .live-canvas {
    border-radius: 1rem;
    overflow: hidden;
    box-shadow: 0 0.35rem 0 color-mix(in srgb, currentColor 18%, transparent);
  }
  .live-word {
    font-size: 1.2rem;
  }
  .live-keys {
    margin: 0;
    text-align: center;
    color: #5d6878;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .live-keys {
      display: none;
    }
  }
  .live-choice {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.3rem;
    padding: 0.85rem 0.5rem;
    border: 2px solid currentColor;
    border-radius: 0.6rem 0.8rem 0.65rem 0.9rem;
    background: #fffdf7;
    color: inherit;
    font: inherit;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 2px 2px 0 rgba(23, 42, 69, 0.14);
    transition:
      transform 0.12s ease,
      background 0.12s ease,
      rotate 0.12s ease;
  }
  .live-choice:nth-child(odd) {
    rotate: -0.7deg;
  }
  .live-choice:hover:not(:disabled),
  .live-choice:focus-visible {
    background: #e6a527;
    color: #172a45;
    transform: translateY(-2px);
    rotate: 0deg;
  }
  .live-choice:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .live-emoji {
    display: grid;
    place-items: center;
    width: 2.6rem;
    height: 2.6rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--skill-play) 18%, transparent);
    font-size: 1.7rem;
    line-height: 1;
  }
  :global(html.dark) .live-choice {
    background: #213a5d;
  }
  .live-times span {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    flex: 1 1 100%;
    justify-content: center;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .live-times span :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .live-times button {
    padding: 0.3rem 0.7rem;
    border: 2px solid currentColor;
    border-radius: 999px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.86rem;
    font-weight: 800;
    cursor: pointer;
    transition:
      background 0.15s ease,
      scale 0.15s var(--ease-spring, ease);
  }
  .live-times button:active {
    scale: 0.94;
  }
  .live-times button[aria-checked='true'] {
    background: #e6a527;
    color: #172a45;
    border-color: #172a45;
    box-shadow: 1.5px 1.5px 0 rgba(23, 42, 69, 0.25);
  }
  .live-guess input {
    flex: 1;
    min-width: 0;
    padding: 0.65rem 0.85rem;
    border: 2px solid currentColor;
    border-radius: 0.9rem;
    background: color-mix(in srgb, #fffdf7 55%, transparent);
    color: inherit;
    font: inherit;
    font-size: 1.05rem;
    font-weight: 800;
  }
  :global(html.dark) .live-guess input {
    background: rgba(255, 253, 247, 0.06);
  }
  .live-guess input.close {
    border-color: #e6a527;
    box-shadow: 0 0 0 3px color-mix(in srgb, #e6a527 35%, transparent);
  }
  .live-guess input.shake {
    animation: live-shake 0.3s ease;
  }
  .live-hint {
    margin: 0;
    text-align: center;
    font-weight: 800;
    color: #c4522e;
  }
  .live-hint.close {
    color: #b07a12;
  }
  /* The round-end card: a stamped verdict with the word spelled out in the text. */
  .live-result {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    margin: 0;
    padding: 0.8rem 1rem;
    border: 2px solid color-mix(in srgb, #c4522e 45%, transparent);
    border-radius: 0.7rem 0.9rem 0.75rem 1rem;
    text-align: center;
    font-size: 1.05rem;
    font-weight: 900;
    background: color-mix(in srgb, #c4522e 10%, #fffdf7);
    animation: live-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .live-result.solved {
    border-color: color-mix(in srgb, #34824d 48%, transparent);
    background: color-mix(in srgb, #34824d 12%, #fffdf7);
  }
  .live-result-text {
    min-width: 0;
  }
  .live-stamp {
    display: grid;
    place-items: center;
    flex: none;
    width: 2.6rem;
    height: 2.6rem;
    border: 3px solid #c4522e;
    border-radius: 50%;
    color: #c4522e;
    transform: rotate(-10deg);
  }
  .live-stamp.solved {
    border-color: #34824d;
    color: #34824d;
  }
  .live-stamp :global(svg) {
    width: 1.4rem;
    height: 1.4rem;
  }
  :global(html.dark) .live-result {
    background: #432b2b;
  }
  :global(html.dark) .live-result.solved {
    background: #254c37;
  }
  .live-badge {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: 50%;
    background: #e6a527;
    color: #172a45;
  }
  .live-badge :global(svg) {
    width: 1.6rem;
    height: 1.6rem;
  }
  .live-badge.pulse {
    animation: live-pulse 1.6s ease-in-out infinite;
  }
  .live-champion {
    border-color: #e6a527;
    background: linear-gradient(160deg, #fff8e2, #fdf0c8);
  }
  :global(html.dark) .live-champion {
    background: linear-gradient(160deg, #4a3d1c, #3a3016);
  }
  .live-note {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    margin: 0;
    text-align: center;
    font-size: 0.86rem;
    font-weight: 700;
    opacity: 0.7;
  }
  .live-note :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .live-error {
    margin: 0;
    text-align: center;
    color: #c4522e;
    font-weight: 800;
  }
  .live-players {
    display: flex;
    gap: 0.55rem;
    margin: 0;
    padding: 2.4rem 0.1rem 0.2rem;
    list-style: none;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .live-players::-webkit-scrollbar {
    display: none;
  }
  .live-players li {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.1rem;
    flex: 0 0 4.2rem;
    min-width: 0;
    font-variant-numeric: tabular-nums;
  }
  .live-face {
    position: relative;
    display: block;
    width: 3.2rem;
    height: 3.2rem;
    padding: 0;
    border: 2px solid currentColor;
    border-radius: 50%;
    background: #f7e2b0;
    color: inherit;
    font: inherit;
    overflow: hidden;
  }
  button.live-face {
    cursor: pointer;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  button.live-face:hover {
    transform: translateY(-2px) rotate(-3deg);
  }
  button.live-face:active {
    transform: scale(0.94);
  }
  .live-face :global(.story-character) {
    position: absolute;
    left: -30%;
    top: -4%;
    width: 160%;
    height: auto;
  }
  .live-players li.me .live-face {
    border-color: #2a6fa8;
    box-shadow: 0 0 0 3px color-mix(in srgb, #2a6fa8 35%, transparent);
  }
  .live-players li.drawing .live-face {
    border-color: #e6a527;
    box-shadow: 0 0 0 3px color-mix(in srgb, #e6a527 45%, transparent);
  }
  .live-face-badge {
    position: absolute;
    right: -0.05rem;
    bottom: -0.05rem;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: 50%;
    background: #e6a527;
    color: #172a45;
  }
  .live-face-badge :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .live-name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.78rem;
    font-weight: 800;
  }
  .live-points {
    font-size: 0.82rem;
    font-weight: 900;
    opacity: 0.75;
  }
  .live-players li.lead .live-points {
    color: #b07a12;
    opacity: 1;
  }
  /* A guess floats over its player as a little sticky note with a folded corner. */
  .live-bubble {
    position: absolute;
    bottom: calc(100% - 0.2rem);
    left: 50%;
    z-index: 2;
    max-width: 8rem;
    padding: 0.35rem 0.6rem 0.45rem;
    border: 1.5px solid rgba(23, 42, 69, 0.2);
    border-radius: 0.2rem 0.2rem 0.2rem 0.4rem;
    background: #fff7c9;
    color: #172a45;
    box-shadow: 2px 2px 0 rgba(23, 42, 69, 0.14);
    font-size: 0.8rem;
    font-weight: 800;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transform: translateX(-50%) rotate(-2deg);
    animation: live-bubble 3.5s ease forwards;
  }
  .live-bubble::before {
    content: '';
    position: absolute;
    top: -0.28rem;
    left: 50%;
    width: 0.8rem;
    height: 0.45rem;
    background: rgba(230, 165, 39, 0.55);
    transform: translateX(-50%) rotate(-3deg);
  }
  .live-bubble::after {
    content: '';
    position: absolute;
    right: -1.5px;
    bottom: -1.5px;
    width: 0.55rem;
    height: 0.55rem;
    background: linear-gradient(135deg, transparent 48%, rgba(23, 42, 69, 0.16) 50%);
  }
  .live-bubble.right {
    background: #d8efd9;
    color: #1f5a33;
  }
  .live-bubble.close {
    background: #fbe7b5;
    color: #7a5306;
  }
  .live-players li:first-child .live-bubble {
    left: 0;
    transform: rotate(-2deg);
  }
  :global(html.dark) .live-bubble {
    border-color: rgba(255, 253, 247, 0.2);
    background: #3a4f66;
    color: #fffdf7;
  }
  :global(html.dark) .live-bubble.right {
    background: #254c37;
    color: #d8efd9;
  }
  :global(html.dark) .live-bubble.close {
    background: #5a4a22;
    color: #fbe7b5;
  }
  .live-slots {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: center;
    gap: 0.3rem;
    margin: 0;
    padding: 0.75rem 0.9rem 0.55rem;
    border: 2px solid #172a45;
    border-radius: 0.5rem 0.7rem 0.55rem 0.8rem;
    background: #fffdf7;
    box-shadow: 2px 2px 0 rgba(23, 42, 69, 0.16);
    rotate: -0.4deg;
  }
  .live-slots::before {
    content: '';
    position: absolute;
    top: -0.45rem;
    left: 50%;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #f6a1a1, #b54442 65%, #7d2422);
    box-shadow: 1px 2px 2px rgba(23, 42, 69, 0.3);
    transform: translateX(-50%);
  }
  :global(html.dark) .live-slots {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.55);
  }
  .live-slots .slot {
    display: grid;
    place-items: end center;
    width: 1.5rem;
    height: 2rem;
    border-bottom: 3px solid currentColor;
    font-size: 1.35rem;
    font-weight: 900;
    line-height: 1;
    text-transform: uppercase;
  }
  .live-slots .slot.open {
    border-color: #e6a527;
  }
  .live-slots .letter {
    animation: live-letter 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .live-slots .gap {
    width: 0.8rem;
  }
  .live-slots small {
    align-self: center;
    margin-inline-start: 0.35rem;
    font-size: 0.85rem;
    font-weight: 800;
    opacity: 0.65;
  }
  .live-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
    font-weight: 800;
    cursor: pointer;
  }
  .live-switch input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
  }
  .live-switch .track {
    position: relative;
    width: 2.3rem;
    height: 1.3rem;
    border: 2px solid currentColor;
    border-radius: 999px;
    transition: background 0.15s ease;
  }
  .live-switch .track::after {
    content: '';
    position: absolute;
    top: 0.12rem;
    left: 0.12rem;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    background: currentColor;
    transition: transform 0.15s ease;
  }
  .live-switch input:checked + .track {
    background: #e6a527;
  }
  .live-switch input:checked + .track::after {
    transform: translateX(1rem);
  }
  .live-switch input:focus-visible + .track {
    outline: 2px solid #2a6fa8;
    outline-offset: 2px;
  }
  .live-switch :global(svg) {
    width: 1.05rem;
    height: 1.05rem;
  }
  @keyframes live-bubble {
    0% {
      opacity: 0;
      translate: 0 0.4rem;
      scale: 0.8;
    }
    10% {
      opacity: 1;
      translate: 0 0;
      scale: 1;
    }
    85% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      translate: 0 -0.3rem;
    }
  }
  @keyframes live-letter {
    from {
      opacity: 0;
      transform: translateY(-0.6rem) scale(0.6);
    }
  }
  @keyframes live-pulse {
    50% {
      transform: scale(1.08);
    }
  }
  @keyframes live-pop {
    0% {
      scale: 0.7;
    }
    60% {
      scale: 1.08;
    }
    100% {
      scale: 1;
    }
  }
  @keyframes live-feed-in {
    from {
      opacity: 0;
      translate: 0 -0.35rem;
    }
  }
  @keyframes live-shake {
    25% {
      transform: translateX(-4px);
    }
    75% {
      transform: translateX(4px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .live-badge.pulse,
    .live-time.low,
    .live-guess input.shake,
    .live-slots .letter,
    .live-leave.confirm,
    .live-seats i,
    .live-feed li {
      animation: none;
    }
    .live-bubble {
      animation-name: none;
    }
    .live-bar i,
    .live-choice,
    .live-times button {
      transition: none;
    }
  }
  :global(html.dark) .live-keys {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .live-bar {
    border-color: rgba(255, 253, 247, 0.28);
    background: rgba(255, 253, 247, 0.1);
  }
  :global(html.dark) .live-bar::after {
    background: repeating-linear-gradient(
      90deg,
      transparent 0 calc(10% - 1px),
      rgba(255, 253, 247, 0.18) calc(10% - 1px) 10%
    );
  }
  :global(html.dark) .live-stamp {
    color: #f08a80;
    border-color: #f08a80;
  }
  :global(html.dark) .live-stamp.solved {
    color: #7fc08f;
    border-color: #7fc08f;
  }
</style>
