/*
 * The page's side of a room (server/_lib/rooms.ts): opens or joins it, keeps one request open that
 * answers as soon as the room changes, and sends what the player does. A dropped connection is
 * retried until the room is gone; the seat is remembered for the tab, so a reload comes back to it.
 */
import * as v from 'valibot';
import { ApiError, callApi } from '#lib/api/client.js';
import type { LiveLine } from '#lib/scribble/scribble.js';
import { mergeDrawing, linesToSend } from './drawing.js';
import {
  JoinedSchema,
  RoomStateSchema,
  type Reaction,
  type RoomGame,
  type RoomPlayer,
  type RoomState,
} from './protocol.js';

const SEAT_KEY = 'wordcircle-room-seat-v1';
/** Between two requests when the server answers at once, e.g. right at a deadline. */
const MIN_GAP_MS = 120;
const RETRY_MS = [600, 1200, 2500, 5000];
const DRAW_EVERY_MS = 350;
const REACTION_MS = 2200;

export type RoomSettings = { game: RoomGame; language: string; level: string };
export type RoomIdentity = { name: string; avatar: string | null };
type Seat = { code: string; token: string };

const ActedSchema = v.object({ ...RoomStateSchema.entries, result: v.optional(v.string()) });

function readSeat(): Seat | null {
  try {
    const seat = JSON.parse(sessionStorage.getItem(SEAT_KEY) ?? 'null') as Partial<Seat> | null;
    return typeof seat?.code === 'string' && typeof seat.token === 'string'
      ? { code: seat.code, token: seat.token }
      : null;
  } catch {
    return null;
  }
}
function writeSeat(seat: Seat | null) {
  try {
    if (seat) sessionStorage.setItem(SEAT_KEY, JSON.stringify(seat));
    else sessionStorage.removeItem(SEAT_KEY);
  } catch {
    /* Without storage a reload has to join again. */
  }
}

/** The code of the room this tab was in, so a reload can go straight back. */
export const rememberedRoom = (): string | null => readSeat()?.code ?? null;

export class RoomSession {
  room = $state.raw<RoomState | null>(null);
  /** `offline` keeps the last state on screen while it reconnects; `closed` means the room is gone. */
  connection = $state<'idle' | 'live' | 'offline' | 'closed'>('idle');
  /** The drawing on the stage, merged from the lines that arrived so far. */
  drawing = $state.raw<LiveLine[]>([]);
  /** Reactions that arrived while this page was watching, by player, until their bubble has faded. */
  reactions = $state<Record<number, RoomState['reactions'][number]>>({});
  /** The server's clock, moved a few times a second while in a room. */
  now = $state(Date.now());

  readonly me = $derived<RoomPlayer | null>(this.room?.players.find(({ id }) => id === this.room!.me) ?? null);
  readonly isHost = $derived(this.room !== null && this.room.host === this.room.me);
  /** Everybody whose page is open. */
  readonly present = $derived(this.room?.players.filter(({ away }) => !away) ?? []);

  #seat: Seat | null = null;
  #revision = 0;
  #offset = 0;
  #bestTrip = Infinity;
  #poll: AbortController | null = null;
  #clock: ReturnType<typeof setInterval> | undefined;
  #sent: { turn: string; lines: LiveLine[] } = { turn: '', lines: [] };
  #drawing: { turn: number; lines: LiveLine[] } | null = null;
  #sending = false;
  /** The latest reaction seen; -1 until the first state, whose reactions are old news. */
  #reacted = -1;

  async create(settings: RoomSettings, identity: RoomIdentity) {
    await this.#enter({ action: 'create', ...settings, ...identity });
  }

  async join(code: string, identity: RoomIdentity) {
    const seat = readSeat();
    await this.#enter({ action: 'join', code, ...identity, ...(seat?.code === code ? { token: seat.token } : {}) });
  }

  async #enter(body: object) {
    const sentAt = Date.now();
    const joined = await callApi('/api/games/rooms', JoinedSchema, { body });
    this.#stop();
    this.#seat = { code: joined.code, token: joined.token };
    writeSeat(this.#seat);
    this.room = null;
    this.drawing = [];
    this.#revision = 0;
    this.#reacted = -1;
    this.reactions = {};
    this.#bestTrip = Infinity;
    this.#measure(sentAt, joined.now);
    this.#apply(joined);
    this.connection = 'live';
    this.#clock = setInterval(() => (this.now = Date.now() + this.#offset), 200);
    document.addEventListener('visibilitychange', this.#onVisible);
    void this.#listen();
  }

  /** The server's clock from the quickest answer so far; a held request says nothing about the trip. */
  #measure(sentAt: number, serverNow: number) {
    const trip = Date.now() - sentAt;
    if (trip > this.#bestTrip) return;
    this.#bestTrip = trip;
    this.#offset = serverNow - (sentAt + trip / 2);
    this.now = Date.now() + this.#offset;
  }

  #apply(state: RoomState) {
    if (this.room && state.version < this.room.version) return;
    this.room = state;
    this.#showReactions(state.reactions);
    const drawing = state.turn?.drawing;
    if (drawing && drawing.revision >= this.#revision) {
      this.#revision = drawing.revision;
      if (drawing.set.length > 0 || drawing.count !== this.drawing.length)
        this.drawing = mergeDrawing(this.drawing, drawing.count, drawing.set);
    }
  }

  #showReactions(all: RoomState['reactions']) {
    const fresh = this.#reacted < 0 ? [] : all.filter(({ id }) => id > this.#reacted);
    this.#reacted = Math.max(0, this.#reacted, ...all.map(({ id }) => id));
    for (const entry of fresh) {
      this.reactions[entry.player] = entry;
      setTimeout(() => {
        if (this.reactions[entry.player]?.id === entry.id) delete this.reactions[entry.player];
      }, REACTION_MS);
    }
  }

  async #listen() {
    let failures = 0;
    while (this.#seat) {
      const seat = this.#seat;
      const poll = new AbortController();
      this.#poll = poll;
      const askedAt = Date.now();
      try {
        const state = await callApi('/api/games/rooms', RoomStateSchema, {
          body: { action: 'state', ...seat, version: this.room?.version ?? -1, drawing: this.#revision },
          signal: poll.signal,
        });
        if (this.#seat !== seat) return;
        failures = 0;
        this.connection = 'live';
        this.#apply(state);
        const spent = Date.now() - askedAt;
        if (spent < MIN_GAP_MS) await pause(MIN_GAP_MS - spent);
      } catch (error) {
        if (this.#seat !== seat) return;
        // Woken by the page coming back to the front: ask again right away.
        if (poll.signal.aborted) continue;
        if (error instanceof ApiError && error.status === 404) return this.#close();
        this.connection = 'offline';
        await pause(RETRY_MS[Math.min(failures, RETRY_MS.length - 1)]!);
        failures += 1;
      }
    }
  }

  /** A phone that was locked has an open request that will never answer. */
  #onVisible = () => {
    if (document.visibilityState === 'visible') this.#poll?.abort();
  };

  #close() {
    this.#stop();
    writeSeat(null);
    this.connection = 'closed';
  }

  #stop() {
    this.#seat = null;
    this.#poll?.abort();
    this.#poll = null;
    this.#drawing = null;
    clearInterval(this.#clock);
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.#onVisible);
  }

  /** Sends an action and shows the room as it is afterwards. Answers the action's result, or null when it failed. */
  async #act(body: { action: string } & Record<string, unknown>): Promise<string | null> {
    const seat = this.#seat;
    if (!seat) return null;
    const sentAt = Date.now();
    try {
      const { result = 'ok', ...state } = await callApi('/api/games/rooms', ActedSchema, {
        body: { ...seat, drawing: this.#revision, ...body },
      });
      if (this.#seat !== seat) return null;
      this.#measure(sentAt, state.now);
      this.#apply(state);
      return result;
    } catch (error) {
      // A refused action (the round just ended, somebody else is host now) shows in the next state.
      if (error instanceof ApiError && error.code === 'unknown_room' && this.#seat === seat) this.#close();
      return null;
    }
  }

  configure = (settings: RoomSettings) => this.#act({ action: 'configure', ...settings });
  start = () => this.#act({ action: 'start' });
  toLobby = () => this.#act({ action: 'lobby' });
  react = (reaction: Reaction) => this.#act({ action: 'react', reaction });
  choose = (word: string, answers: string[]) => this.#act({ action: 'choose', word, answers });
  clue = (text: string) => this.#act({ action: 'clue', text });
  guess = (text: string) => this.#act({ action: 'guess', text });

  /** Reports the race. A final report is repeated until it arrives, or the others would wait for it. */
  async progress(match: number, score: number, progress: number, detail: number[], done: boolean) {
    const body = { action: 'progress', match, score, progress, detail, done };
    for (let attempt = 0; ; attempt += 1) {
      const answer = await this.#act(body);
      if (answer !== null || !done || !this.#seat || this.room?.match !== match || attempt >= 6) return;
      await pause(RETRY_MS[Math.min(attempt, RETRY_MS.length - 1)]!);
    }
  }

  /** Takes the whole drawing as often as it changes, and sends what is new a few times a second. */
  draw(turn: number, lines: LiveLine[]) {
    this.#drawing = { turn, lines };
    if (!this.#sending) void this.#sendDrawing();
  }

  async #sendDrawing() {
    this.#sending = true;
    while (this.#drawing && this.#seat && this.room) {
      const { turn, lines } = this.#drawing;
      this.#drawing = null;
      const key = `${this.room.match}.${turn}`;
      if (this.#sent.turn !== key) this.#sent = { turn: key, lines: [] };
      const change = linesToSend(this.#sent.lines, lines);
      if (change) {
        const answer = await this.#act({ action: 'draw', turn, ...change });
        // After a failure the server's drawing is unknown: the next one starts from the first line.
        this.#sent = { turn: key, lines: answer === null ? [] : lines };
        if (answer === null && !this.#drawing && this.room.turn?.stage === 'perform' && this.room.turn.index === turn)
          this.#drawing = { turn, lines };
      }
      await pause(DRAW_EVERY_MS);
    }
    this.#sending = false;
  }

  /** Gives the seat up, so nobody waits for this player. */
  async leave() {
    const seat = this.#seat;
    this.#stop();
    writeSeat(null);
    this.room = null;
    this.connection = 'idle';
    if (!seat) return;
    // `keepalive` is not needed: the page stays, only its room view goes.
    await callApi('/api/games/rooms', v.object({ ok: v.literal(true) }), {
      body: { action: 'leave', ...seat },
    }).catch(() => undefined);
  }

  /** The page is left without leaving the room: the seat stays for a reload until it counts as away. */
  dispose() {
    this.#stop();
  }
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
