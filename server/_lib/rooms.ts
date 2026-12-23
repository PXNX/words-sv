/*
 * Rooms for playing together (src/lib/rooms/protocol.ts). A player opens a room, shares its code,
 * and up to eight people play match after match in it, without an account.
 *
 * Rooms live in this process's memory: they last for one sitting, hold nothing worth keeping (a first
 * name and a drawn face), and every change is one synchronous step, so two guesses in the same
 * instant cannot both win a turn. A restart closes the open rooms; the pages say so.
 *
 * No match runs on a timer. Every request first settles what the clock has decided since the last one
 * (`settle`), and a waiting page is woken at the next deadline, so a match goes on as long as somebody
 * is looking at it. A page keeps one request open that answers as soon as the room changes
 * (`waitForChange`); a player whose page stopped asking counts as away after AWAY_MS.
 */
import { randomBytes } from 'node:crypto';
import {
  BUZZ_PENALTY,
  CHOOSE_SECONDS,
  CODE_ALPHABET,
  CODE_LENGTH,
  COUNTDOWN_MS,
  isStageGame,
  MAX_PLAYERS,
  MAX_SCORE,
  MIN_PLAYERS,
  NAME_MAX_LENGTH,
  PERFORM_SECONDS,
  PERFORMER_POINTS,
  RACE_SECONDS,
  REVEAL_SECONDS,
  stagePoints,
  stageTurns,
  type Reaction,
  type RoomGame,
  type RoomState,
  type RoomTurn,
} from '../../src/lib/rooms/protocol.js';
import { checkGuess, foldGuess, type GuessResult } from '../../src/lib/scribble/guess.js';
import { tabooHits } from '../../src/lib/taboo/taboo.js';
import { bareWord, cleanAvatar, cleanLines, MAX_LINE_POINTS, revealPattern } from './scribbleGame.js';

/** How long a request waits for news before it answers "nothing new"; below every timeout on the way. */
export const HOLD_MS = 8000;
/** A page asks again at least every HOLD_MS; one that is silent this long is closed or asleep. */
export const AWAY_MS = 20_000;
/** An abandoned room is forgotten after this long. */
export const ROOM_TTL_MS = 45 * 60 * 1000;
export const MAX_ROOMS = 2000;
/** A last score may still be on its way when the time is up. */
const LATE_MS = 1500;
const MAX_GUESSES = 60;
const MAX_CLUES = 40;
const REACTION_GAP_MS = 350;

type Line = NonNullable<ReturnType<typeof cleanLines>>[number];

type Player = {
  id: number;
  token: string;
  name: string;
  avatar: string | null;
  seenAt: number;
  playing: boolean;
  score: number;
  progress: number;
  detail: number[];
  finishedAt: number | null;
  wins: number;
  reactedAt: number;
};

type Turn = {
  index: number;
  of: number;
  performer: number;
  stage: RoomTurn['stage'];
  word: string;
  answers: string[];
  startedAt: number;
  endsAt: number;
  guesses: RoomTurn['guesses'];
  solved: RoomTurn['solved'];
  clues: RoomTurn['clues'];
  buzzes: number;
  lines: Array<{ line: Line; revision: number }>;
  revision: number;
};

export type Room = {
  code: string;
  game: RoomGame;
  language: string;
  level: string;
  phase: RoomState['phase'];
  match: number;
  seed: number;
  startsAt: number;
  endsAt: number;
  host: number;
  players: Player[];
  ranking: number[];
  reactions: RoomState['reactions'];
  order: number[];
  turn: Turn | null;
  version: number;
  touchedAt: number;
  nextId: number;
  /** Who was there at the last look, so somebody dropping out counts as a change. */
  presence: string;
  waiting: Set<() => void>;
};

export type RoomError =
  | 'unknown_room'
  | 'unknown_player'
  | 'room_full'
  | 'busy'
  | 'not_host'
  | 'not_your_turn'
  | 'too_few_players'
  | 'wrong_phase'
  | 'invalid_request';

export class RoomFailure extends Error {
  constructor(readonly code: RoomError) {
    super(code);
    this.name = 'RoomFailure';
  }
}

export type Settings = { game: RoomGame; language: string; level: string };
export type Identity = { name: string; avatar?: string | null | undefined; token?: string | undefined };
export type Progress = { match: number; score: number; progress: number; detail: number[]; done: boolean };

const cleanName = (name: string) =>
  [...name.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAME_MAX_LENGTH).join('') || '?';

/** Whether a clue gives the word away: a word of its family, or the word itself inside an unspaced script. */
export function clueHits(word: string, clue: string): boolean {
  const bare = bareWord(word);
  if (tabooHits(bare, clue).length > 0) return true;
  const target = foldGuess(bare);
  const unspaced = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(target);
  return target.length > 0 && (unspaced || target.length >= 4) && foldGuess(clue).includes(target);
}

export function createRooms({
  now = Date.now,
  random = Math.random,
  token = () => randomBytes(16).toString('hex'),
}: { now?: () => number; random?: () => number; token?: () => string } = {}) {
  const rooms = new Map<string, Room>();

  const isAway = (player: Player) => now() - player.seenAt > AWAY_MS;
  const present = (room: Room) => room.players.filter((player) => !isAway(player));
  const byId = (room: Room, id: number) => room.players.find((player) => player.id === id);
  const seed = () => Math.floor(random() * 4294967296) >>> 0;

  /** Marks a change and answers every waiting page. */
  function bump(room: Room) {
    room.version += 1;
    const waiting = [...room.waiting];
    room.waiting.clear();
    for (const wake of waiting) wake();
  }

  /** Forgets rooms nobody uses any more; the server also calls it on a timer, so names do not linger. */
  function dropStale() {
    for (const [code, room] of rooms) if (now() - room.touchedAt > ROOM_TTL_MS) rooms.delete(code);
  }

  function newCode(): string {
    for (;;) {
      const code = Array.from(
        { length: CODE_LENGTH },
        () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]!,
      ).join('');
      if (!rooms.has(code)) return code;
    }
  }

  function addPlayer(room: Room, { name, avatar }: Identity): Player {
    const player: Player = {
      id: room.nextId++,
      token: token(),
      name: cleanName(name),
      avatar: cleanAvatar(avatar),
      seenAt: now(),
      // A stage takes newcomers in as guessers right away; a race is watched until the next one.
      playing: room.phase === 'playing' && isStageGame(room.game),
      score: 0,
      progress: 0,
      detail: [],
      finishedAt: null,
      wins: 0,
      reactedAt: 0,
    };
    room.players.push(player);
    return player;
  }

  function create(settings: Settings, identity: Identity): { room: Room; player: Player } {
    dropStale();
    if (rooms.size >= MAX_ROOMS) throw new RoomFailure('busy');
    const room: Room = {
      code: newCode(),
      ...settings,
      phase: 'lobby',
      match: 0,
      seed: seed(),
      startsAt: 0,
      endsAt: 0,
      host: 1,
      players: [],
      ranking: [],
      reactions: [],
      order: [],
      turn: null,
      version: 1,
      touchedAt: now(),
      nextId: 1,
      presence: '',
      waiting: new Set(),
    };
    rooms.set(room.code, room);
    const player = addPlayer(room, identity);
    room.presence = presenceOf(room);
    return { room, player };
  }

  const presenceOf = (room: Room) =>
    present(room)
      .map((player) => player.id)
      .join();

  function find(code: string): Room {
    const room = rooms.get(code);
    if (!room || now() - room.touchedAt > ROOM_TTL_MS) throw new RoomFailure('unknown_room');
    return room;
  }

  /** Comes in with the code; a page that was here before (same token) gets its seat and points back. */
  function join(code: string, identity: Identity): { room: Room; player: Player } {
    const room = find(code);
    const known = identity.token ? room.players.find((player) => player.token === identity.token) : undefined;
    if (known) {
      known.name = cleanName(identity.name);
      known.avatar = cleanAvatar(identity.avatar);
      known.seenAt = now();
      settle(room);
      bump(room);
      return { room, player: known };
    }
    if (room.players.length >= MAX_PLAYERS) {
      // Seats of people who have gone are free again, but not in the middle of their match.
      const gone = room.players.find((player) => isAway(player) && !(room.phase === 'playing' && player.playing));
      if (!gone) throw new RoomFailure('room_full');
      room.players = room.players.filter((player) => player !== gone);
    }
    const player = addPlayer(room, identity);
    settle(room);
    bump(room);
    return { room, player };
  }

  /** The room and seat of a request, with the clock's decisions applied. */
  function enter(code: string, playerToken: string): { room: Room; player: Player } {
    const room = find(code);
    const player = room.players.find((entry) => entry.token === playerToken);
    if (!player) throw new RoomFailure('unknown_player');
    player.seenAt = now();
    room.touchedAt = now();
    settle(room);
    return { room, player };
  }

  // --- Matches ------------------------------------------------------------------------------------

  function requireHost(room: Room, player: Player) {
    if (room.host !== player.id) throw new RoomFailure('not_host');
  }

  function configure(room: Room, player: Player, settings: Settings) {
    requireHost(room, player);
    if (room.phase === 'playing') throw new RoomFailure('wrong_phase');
    Object.assign(room, settings);
    toLobby(room);
    bump(room);
  }

  function toLobby(room: Room) {
    room.phase = 'lobby';
    room.turn = null;
    room.ranking = [];
    for (const player of room.players) player.playing = false;
  }

  function start(room: Room, player: Player) {
    requireHost(room, player);
    if (room.phase === 'playing') throw new RoomFailure('wrong_phase');
    const players = present(room);
    if (players.length < MIN_PLAYERS) throw new RoomFailure('too_few_players');
    room.phase = 'playing';
    room.match += 1;
    room.seed = seed();
    room.ranking = [];
    room.startsAt = now() + COUNTDOWN_MS;
    for (const entry of room.players) {
      entry.playing = players.includes(entry);
      entry.score = 0;
      entry.progress = 0;
      entry.detail = [];
      entry.finishedAt = null;
    }
    if (isStageGame(room.game)) {
      room.order = shuffled(players.map((entry) => entry.id));
      room.endsAt = 0;
      beginTurn(room, 0, stageTurns(players.length), room.startsAt);
    } else {
      room.turn = null;
      room.endsAt = room.startsAt + RACE_SECONDS[room.game] * 1000;
    }
    bump(room);
  }

  function shuffled(ids: number[]): number[] {
    const order = [...ids];
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return order;
  }

  function finish(room: Room) {
    room.phase = 'result';
    room.turn = null;
    const played = room.players.filter((player) => player.playing);
    played.sort((a, b) => b.score - a.score || (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity) || a.id - b.id);
    room.ranking = played.map((player) => player.id);
    // Equal points share the win: whoever was quicker is only listed first.
    const best = played[0]?.score ?? 0;
    if (best > 0) for (const player of played) if (player.score === best) player.wins += 1;
    bump(room);
  }

  function progress(room: Room, player: Player, report: Progress) {
    // A report of the previous match, or one that arrives after the end, changes nothing.
    if (room.phase !== 'playing' || isStageGame(room.game) || report.match !== room.match) return;
    if (!player.playing || player.finishedAt !== null || now() < room.startsAt) return;
    player.score = Math.min(MAX_SCORE, Math.max(0, Math.round(report.score)));
    player.progress = Math.min(1, Math.max(0, report.progress));
    player.detail = report.detail;
    if (report.done) player.finishedAt = now();
    settle(room);
    bump(room);
  }

  // --- Stage: one performs, the others guess --------------------------------------------------------

  /** Opens turn `index` for the next player in the order who is still there; ends the match after the last. */
  function beginTurn(room: Room, index: number, of: number, at: number) {
    for (let turn = index; turn < of; turn += 1) {
      const performer = byId(room, room.order[turn % room.order.length]!);
      if (!performer || isAway(performer)) continue;
      room.turn = {
        index: turn,
        of,
        performer: performer.id,
        stage: 'choose',
        word: '',
        answers: [],
        startedAt: at,
        endsAt: at + CHOOSE_SECONDS * 1000,
        guesses: [],
        solved: [],
        clues: [],
        buzzes: 0,
        lines: [],
        // Revisions count on through the room's turns, so a page that still shows an older drawing
        // is behind every line of this one and gets them all.
        revision: room.nextId++,
      };
      return;
    }
    finish(room);
  }

  const nextTurn = (room: Room, turn: Turn) => beginTurn(room, turn.index + 1, turn.of, now());

  function reveal(turn: Turn) {
    turn.stage = 'reveal';
    turn.endsAt = now() + REVEAL_SECONDS * 1000;
  }

  function performing(room: Room, player: Player, stage: Turn['stage']): Turn {
    const { turn } = room;
    if (room.phase !== 'playing' || !turn || turn.stage !== stage) throw new RoomFailure('wrong_phase');
    if (turn.performer !== player.id) throw new RoomFailure('not_your_turn');
    return turn;
  }

  function choose(room: Room, player: Player, word: string, answers: string[]) {
    const turn = performing(room, player, 'choose');
    if (!isStageGame(room.game) || now() < room.startsAt) throw new RoomFailure('wrong_phase');
    turn.word = word;
    turn.answers = [word, ...answers];
    turn.stage = 'perform';
    turn.startedAt = now();
    turn.endsAt = now() + PERFORM_SECONDS[room.game] * 1000;
    bump(room);
  }

  /** The drawing from line `from` on; what was after it is replaced, so an undo sends no lines at all. */
  function draw(room: Room, player: Player, index: number, from: number, value: unknown) {
    const turn = performing(room, player, 'perform');
    if (room.game !== 'scribble' || turn.index !== index) throw new RoomFailure('wrong_phase');
    const lines = cleanLines(value);
    if (!lines || from > turn.lines.length) throw new RoomFailure('invalid_request');
    const kept = turn.lines.slice(0, from);
    const points = [...kept.map(({ line }) => line), ...lines].reduce((sum, line) => sum + line.p.length / 2, 0);
    if (points > MAX_LINE_POINTS) throw new RoomFailure('invalid_request');
    turn.revision = room.nextId++;
    turn.lines = [...kept, ...lines.map((line) => ({ line, revision: turn.revision }))];
    bump(room);
  }

  /** A clue reaches the guessers unless it uses the word itself, which buzzes and costs points. */
  function clue(room: Room, player: Player, text: string): 'sent' | 'buzz' {
    const turn = performing(room, player, 'perform');
    if (room.game !== 'taboo') throw new RoomFailure('wrong_phase');
    if (clueHits(turn.word, text)) {
      turn.buzzes += 1;
      player.score = Math.max(0, player.score - BUZZ_PENALTY);
      bump(room);
      return 'buzz';
    }
    if (turn.clues.length < MAX_CLUES) turn.clues.push({ id: room.nextId++, text });
    bump(room);
    return 'sent';
  }

  const guessers = (room: Room, turn: Turn) =>
    present(room).filter((player) => player.playing && player.id !== turn.performer);

  function guess(room: Room, player: Player, text: string): GuessResult | 'none' {
    const { turn } = room;
    if (room.phase !== 'playing' || !turn || turn.stage !== 'perform' || turn.performer === player.id) return 'none';
    if (!player.playing || turn.solved.some((entry) => entry.player === player.id)) return 'none';
    const result = checkGuess(text, turn.answers);
    turn.guesses.push({ id: room.nextId++, player: player.id, result, text });
    if (turn.guesses.length > MAX_GUESSES) turn.guesses.shift();
    if (result === 'right') {
      const points = stagePoints((turn.endsAt - now()) / 1000, (turn.endsAt - turn.startedAt) / 1000);
      player.score = Math.min(MAX_SCORE, player.score + points);
      turn.solved.push({ player: player.id, points });
      const performer = byId(room, turn.performer);
      if (performer) performer.score = Math.min(MAX_SCORE, performer.score + PERFORMER_POINTS);
      settle(room);
    }
    bump(room);
    return result;
  }

  // --- The clock ------------------------------------------------------------------------------------

  /** Applies everything the clock and people leaving have decided since the last request. */
  function settle(room: Room) {
    const presence = presenceOf(room);
    let changed = presence !== room.presence;
    room.presence = presence;
    const here = present(room);
    if (here.length > 0 && !here.some((player) => player.id === room.host)) {
      room.host = here[0]!.id;
      changed = true;
    }
    if (room.phase === 'playing' && !isStageGame(room.game)) {
      const racing = here.filter((player) => player.playing);
      if (racing.every((player) => player.finishedAt !== null) || now() > room.endsAt + LATE_MS) return finish(room);
    }
    const { turn } = room;
    if (room.phase === 'playing' && turn) {
      // Alone on the stage there is nobody left to guess.
      if (here.filter((player) => player.playing).length < MIN_PLAYERS) return finish(room);
      const performer = byId(room, turn.performer);
      const gone = !performer || isAway(performer);
      const over = now() >= turn.endsAt;
      if (turn.stage === 'choose' && (gone || over)) {
        nextTurn(room, turn);
        changed = true;
      } else if (turn.stage === 'perform') {
        const open = guessers(room, turn).filter((entry) => !turn.solved.some(({ player }) => player === entry.id));
        if (gone || over || open.length === 0) {
          reveal(turn);
          changed = true;
        }
      } else if (turn.stage === 'reveal' && over) {
        nextTurn(room, turn);
        changed = true;
      }
    }
    if (changed) bump(room);
  }

  /** When the clock decides something next, so a waiting page can be answered right then. */
  function nextDeadline(room: Room): number {
    if (room.phase !== 'playing') return Infinity;
    return room.turn ? room.turn.endsAt : room.endsAt + LATE_MS + 1;
  }

  /** Resolves when the room differs from `version`, at the next deadline, or after HOLD_MS. */
  async function waitForChange(room: Room, version: number) {
    if (room.version !== version) return;
    const wait = Math.max(0, Math.min(HOLD_MS, nextDeadline(room) - now()));
    await new Promise<void>((resolve) => {
      const wake = () => {
        clearTimeout(timer);
        room.waiting.delete(wake);
        resolve();
      };
      const timer = setTimeout(wake, wait);
      room.waiting.add(wake);
    });
    settle(room);
  }

  // --- The rest --------------------------------------------------------------------------------------

  function react(room: Room, player: Player, reaction: Reaction) {
    if (now() - player.reactedAt < REACTION_GAP_MS) return;
    player.reactedAt = now();
    room.reactions = [...room.reactions, { id: room.nextId++, player: player.id, reaction }].slice(-12);
    bump(room);
  }

  function leave(room: Room, player: Player) {
    room.players = room.players.filter((entry) => entry !== player);
    if (room.players.length === 0) {
      rooms.delete(room.code);
      return;
    }
    settle(room);
    bump(room);
  }

  function turnView(turn: Turn, room: Room, player: Player, revision: number): RoomTurn {
    const mine = turn.performer === player.id;
    const open = mine || turn.stage === 'reveal';
    const seconds = (turn.endsAt - turn.startedAt) / 1000;
    const solved = turn.solved.some((entry) => entry.player === player.id);
    return {
      index: turn.index,
      of: turn.of,
      performer: turn.performer,
      stage: turn.stage,
      word: turn.word && (open || solved) ? turn.word : null,
      pattern: !turn.word
        ? []
        : open || solved
          ? [...bareWord(turn.word)]
          : revealPattern(turn.word, room.seed + turn.index, (now() - turn.startedAt) / 1000, seconds, true),
      startedAt: turn.startedAt,
      endsAt: turn.endsAt,
      // What was right or nearly right would give the word away, so only those who know it can read it.
      guesses: turn.guesses.map((entry) => ({
        ...entry,
        text: open || solved || entry.result === 'wrong' || entry.player === player.id ? entry.text : null,
      })),
      solved: turn.solved,
      clues: turn.clues,
      buzzes: turn.buzzes,
      drawing: {
        revision: turn.revision,
        count: turn.lines.length,
        set: turn.lines.flatMap(({ line, revision: changed }, at) => (changed > revision ? [{ at, line }] : [])),
      },
    };
  }

  /** The room as one player sees it. `revision` is the drawing's revision the page already shows. */
  function view(room: Room, player: Player, revision = 0): RoomState {
    return {
      ok: true,
      now: now(),
      version: room.version,
      code: room.code,
      game: room.game,
      language: room.language,
      level: room.level,
      phase: room.phase,
      match: room.match,
      seed: room.seed,
      startsAt: room.startsAt,
      endsAt: room.endsAt,
      host: room.host,
      me: player.id,
      players: room.players.map((entry) => ({
        id: entry.id,
        name: entry.name,
        avatar: entry.avatar,
        score: entry.score,
        progress: entry.progress,
        detail: entry.detail,
        done: entry.finishedAt !== null,
        playing: entry.playing,
        wins: entry.wins,
        away: isAway(entry),
      })),
      ranking: room.ranking,
      reactions: room.reactions,
      turn: room.turn ? turnView(room.turn, room, player, revision) : null,
    };
  }

  return {
    rooms,
    create,
    join,
    enter,
    configure,
    start,
    progress,
    choose,
    draw,
    clue,
    guess,
    react,
    leave,
    settle,
    waitForChange,
    view,
    dropStale,
    toLobby(room: Room, player: Player) {
      requireHost(room, player);
      if (room.phase === 'playing') throw new RoomFailure('wrong_phase');
      toLobby(room);
      bump(room);
    },
  };
}

export type Rooms = ReturnType<typeof createRooms>;
