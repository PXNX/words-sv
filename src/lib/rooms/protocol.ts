/*
 * What the page and the API server agree on for playing together (server/_lib/rooms.ts holds the
 * rooms, src/lib/rooms/roomSession.svelte.ts talks to them). No imports besides valibot, so the
 * server uses the very same limits and names as the app.
 *
 * Two kinds of match:
 * - a race: every page builds the same puzzle from the room's seed, plays it on its own device and
 *   reports its score, so the server never needs to know any words;
 * - a stage: one player performs (draws, or describes), the others guess, and the server checks the
 *   guesses because only it and the performer know the word.
 */
import * as v from 'valibot';

export const RACE_GAMES = ['wordle', 'hangman', 'anagram', 'pairs', 'quiz', 'circle'] as const;
export const STAGE_GAMES = ['scribble', 'taboo'] as const;
export const ROOM_GAMES = [...RACE_GAMES, ...STAGE_GAMES] as const;
export type RaceGame = (typeof RACE_GAMES)[number];
export type StageGame = (typeof STAGE_GAMES)[number];
export type RoomGame = (typeof ROOM_GAMES)[number];

export const isRoomGame = (value: unknown): value is RoomGame =>
  typeof value === 'string' && (ROOM_GAMES as readonly string[]).includes(value);
export const isStageGame = (game: RoomGame): game is StageGame => (STAGE_GAMES as readonly string[]).includes(game);

/** Games that need more content than most learning languages have: picture words to draw, and enough
 * different letter wheels that a rematch is a new puzzle. */
const GAME_LANGUAGES: Partial<Record<RoomGame, readonly string[]>> = { scribble: ['de', 'en'], circle: ['de', 'en'] };
export const gameSpeaks = (game: RoomGame, language: string): boolean =>
  GAME_LANGUAGES[game]?.includes(language) ?? true;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const NAME_MAX_LENGTH = 24;

/** Letters and digits that cannot be mistaken for each other when a code is read aloud or typed. */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 5;

/** A typed or pasted code (or invite link) as the server knows it; '' when there is none in it. */
export function cleanCode(value: string): string {
  const linked = /[?&]room=([^&#\s]+)/iu.exec(value)?.[1] ?? value;
  const code = [...linked.toUpperCase()].filter((letter) => CODE_ALPHABET.includes(letter)).join('');
  return code.length >= CODE_LENGTH ? code.slice(0, CODE_LENGTH) : code;
}

/** How long a race may take; it ends earlier once everybody is done. */
export const RACE_SECONDS: Record<RaceGame, number> = {
  wordle: 240,
  hangman: 150,
  anagram: 120,
  pairs: 120,
  quiz: 100,
  circle: 180,
};
export const COUNTDOWN_MS = 3600;
export const CHOOSE_SECONDS = 20;
export const PERFORM_SECONDS: Record<StageGame, number> = { scribble: 80, taboo: 75 };
export const REVEAL_SECONDS = 6;
export const MAX_SCORE = 5000;

/** Points on a stage: a right guess is worth more the earlier it comes, the performer earns with every guesser. */
export const PERFORMER_POINTS = 30;
export const BUZZ_PENALTY = 10;
export function stagePoints(secondsLeft: number, seconds: number): number {
  const share = seconds > 0 ? Math.min(1, Math.max(0, secondsLeft / seconds)) : 0;
  return 50 + Math.round(50 * share);
}

/** Everybody performs: twice in a small group, once from four players on. */
export const stageTurns = (players: number): number => (players <= 3 ? players * 2 : players);

export const REACTIONS = ['clap', 'laugh', 'wow', 'fire', 'heart', 'think'] as const;
export type Reaction = (typeof REACTIONS)[number];

const Line = v.object({ c: v.string(), s: v.number(), p: v.array(v.number()) });

const PlayerView = v.object({
  id: v.number(),
  name: v.string(),
  avatar: v.nullable(v.string()),
  score: v.number(),
  /** 0 to 1: how far through the race. */
  progress: v.number(),
  /** What the opponents' little boards show, e.g. a Wordle row's colours; never the letters. */
  detail: v.array(v.number()),
  done: v.boolean(),
  /** False for somebody who came in during a race: they watch and join the next one. */
  playing: v.boolean(),
  wins: v.number(),
  away: v.boolean(),
});
export type RoomPlayer = v.InferOutput<typeof PlayerView>;

const TurnView = v.object({
  index: v.number(),
  of: v.number(),
  performer: v.number(),
  stage: v.picklist(['choose', 'perform', 'reveal']),
  /** The word for its performer, and for everybody once the turn is over. */
  word: v.nullable(v.string()),
  /** One entry per letter: null while it is hidden. */
  pattern: v.array(v.nullable(v.string())),
  startedAt: v.number(),
  endsAt: v.number(),
  guesses: v.array(
    v.object({
      id: v.number(),
      player: v.number(),
      result: v.picklist(['right', 'close', 'wrong']),
      text: v.nullable(v.string()),
    }),
  ),
  solved: v.array(v.object({ player: v.number(), points: v.number() })),
  clues: v.array(v.object({ id: v.number(), text: v.string() })),
  buzzes: v.number(),
  /** The drawing since the revision the page already has: changed lines by position, and how many there are. */
  drawing: v.object({
    revision: v.number(),
    count: v.number(),
    set: v.array(v.object({ at: v.number(), line: Line })),
  }),
});
export type RoomTurn = v.InferOutput<typeof TurnView>;

export const RoomStateSchema = v.object({
  ok: v.literal(true),
  /** The server's clock, so every page counts down to the same moment. */
  now: v.number(),
  version: v.number(),
  code: v.string(),
  game: v.picklist(ROOM_GAMES),
  language: v.string(),
  level: v.string(),
  phase: v.picklist(['lobby', 'playing', 'result']),
  /** Counts up with every match, so a late report of the previous one is ignored. */
  match: v.number(),
  seed: v.number(),
  startsAt: v.number(),
  endsAt: v.number(),
  host: v.number(),
  me: v.number(),
  players: v.array(PlayerView),
  /** Player ids, best first; filled when a match is over. */
  ranking: v.array(v.number()),
  reactions: v.array(v.object({ id: v.number(), player: v.number(), reaction: v.picklist(REACTIONS) })),
  turn: v.nullable(TurnView),
});
export type RoomState = v.InferOutput<typeof RoomStateSchema>;

export const JoinedSchema = v.object({ ...RoomStateSchema.entries, token: v.string() });
