import * as v from 'valibot';
import { isMethod, readJson, respond } from '../_lib/http.js';
import { createRooms, RoomFailure, type RoomError, type Rooms } from '../_lib/rooms.js';
import { cleanCode, gameSpeaks, REACTIONS, ROOM_GAMES } from '../../src/lib/rooms/protocol.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

// Playing together (server/_lib/rooms.ts): `create` opens a room and `join` enters one with its code;
// both answer a token that stands for the seat in every later call. `state` is held open until
// something changes. Every other action answers the room as it is afterwards, so the page that
// acted does not have to wait for its own change to come around.
const Text = (length: number) => v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(length));
const Identity = {
  name: v.pipe(v.string(), v.maxLength(200)),
  avatar: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(400)))),
};
const Settings = {
  game: v.picklist(ROOM_GAMES),
  language: v.pipe(v.string(), v.regex(/^[a-z]{2}$/u)),
  level: v.pipe(v.string(), v.regex(/^[a-c][12]$/u)),
};
const Seat = {
  code: v.pipe(v.string(), v.maxLength(200), v.transform(cleanCode)),
  token: v.pipe(v.string(), v.regex(/^[0-9a-f]{32}$/u)),
  /** The drawing's revision the page already shows, so only new lines travel. */
  drawing: v.optional(v.number(), 0),
};
const Share = v.pipe(v.number(), v.finite());
const Position = v.pipe(v.number(), v.integer(), v.minValue(0));

const Request = v.variant('action', [
  v.object({ action: v.literal('create'), ...Identity, ...Settings }),
  v.object({
    action: v.literal('join'),
    ...Identity,
    code: Seat.code,
    token: v.optional(v.pipe(v.string(), v.maxLength(64))),
  }),
  v.object({ action: v.literal('state'), ...Seat, version: v.optional(v.number(), -1) }),
  v.object({ action: v.literal('configure'), ...Seat, ...Settings }),
  v.object({ action: v.literal('start'), ...Seat }),
  v.object({ action: v.literal('lobby'), ...Seat }),
  v.object({
    action: v.literal('progress'),
    ...Seat,
    match: v.number(),
    score: Share,
    progress: Share,
    detail: v.pipe(v.array(v.pipe(v.number(), v.integer(), v.minValue(-1), v.maxValue(99))), v.maxLength(80)),
    done: v.boolean(),
  }),
  v.object({
    action: v.literal('choose'),
    ...Seat,
    word: Text(64),
    answers: v.pipe(v.array(Text(64)), v.maxLength(12)),
  }),
  v.object({ action: v.literal('draw'), ...Seat, turn: Position, from: Position, lines: v.unknown() }),
  v.object({ action: v.literal('clue'), ...Seat, text: Text(160) }),
  v.object({ action: v.literal('guess'), ...Seat, text: Text(64) }),
  v.object({ action: v.literal('react'), ...Seat, reaction: v.picklist(REACTIONS) }),
  v.object({ action: v.literal('leave'), ...Seat }),
]);

const STATUS: Record<RoomError, number> = {
  unknown_room: 404,
  unknown_player: 404,
  room_full: 409,
  busy: 503,
  not_host: 403,
  not_your_turn: 409,
  too_few_players: 409,
  wrong_phase: 409,
  invalid_request: 400,
};

export function createRoomsEndpoint(rooms: Rooms = createRooms()) {
  return async function roomsEndpoint(req: ApiRequest, res: ApiResponse) {
    if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
    const parsed = v.safeParse(Request, await readJson(req));
    if (!parsed.success) return respond(res, 400, { ok: false, error: 'invalid_request' });
    const input = parsed.output;
    try {
      if ((input.action === 'create' || input.action === 'configure') && !gameSpeaks(input.game, input.language))
        throw new RoomFailure('invalid_request');
      if (input.action === 'create' || input.action === 'join') {
        const { room, player } =
          input.action === 'create'
            ? rooms.create({ game: input.game, language: input.language, level: input.level }, input)
            : rooms.join(input.code, input);
        return respond(res, 200, { ...rooms.view(room, player), token: player.token });
      }
      const { room, player } = rooms.enter(input.code, input.token);
      const answer = (extra: object = {}) =>
        respond(res, 200, { ...rooms.view(room, player, input.drawing), ...extra });
      switch (input.action) {
        case 'state':
          await rooms.waitForChange(room, input.version);
          return answer();
        case 'configure':
          rooms.configure(room, player, { game: input.game, language: input.language, level: input.level });
          return answer();
        case 'start':
          rooms.start(room, player);
          return answer();
        case 'lobby':
          rooms.toLobby(room, player);
          return answer();
        case 'progress':
          rooms.progress(room, player, input);
          return answer();
        case 'choose':
          rooms.choose(room, player, input.word, input.answers);
          return answer();
        case 'draw':
          rooms.draw(room, player, input.turn, input.from, input.lines);
          return answer();
        case 'clue':
          return answer({ result: rooms.clue(room, player, input.text) });
        case 'guess':
          return answer({ result: rooms.guess(room, player, input.text) });
        case 'react':
          rooms.react(room, player, input.reaction);
          return answer();
        case 'leave':
          rooms.leave(room, player);
          return respond(res, 200, { ok: true });
      }
    } catch (error) {
      if (error instanceof RoomFailure) return respond(res, STATUS[error.code], { ok: false, error: error.code });
      throw error;
    }
  };
}

/** The rooms of this server process. */
export const liveRooms = createRooms();
export default createRoomsEndpoint(liveRooms);
