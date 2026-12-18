import * as v from 'valibot';
import { getDatabase } from '../_lib/database.js';
import { isMethod, readJson, respond } from '../_lib/http.js';
import { ensureGameTables, playerId, SessionIdSchema, SESSION_TTL_MS, telegramApi } from '../_lib/games.js';
import {
  activePlayers,
  bareWord,
  claimTurn,
  cleanAvatar,
  cleanLines,
  currentRound,
  guess,
  joinPlayer,
  leavePlayer,
  MATCH_ROUNDS,
  MIN_PLAYERS,
  recentChampion,
  recentGuesses,
  revealPattern,
  ROUND_SECONDS,
  ROUND_TIMES,
  roundSeconds,
  saveLines,
  settleTable,
  startRound,
  tableKey,
  TURN_SECONDS,
  validRoundSeconds,
  winsOf,
  type Table,
  type Telegram,
} from '../_lib/scribbleGame.js';
import type { Database, Row } from '../_lib/database.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

// Live Scribble for the page opened from a group's Scribble game (server/_lib/scribbleGame.ts):
// `state` is polled about once a second and answers the player's role, the round (with the
// drawer's lines when they changed), the round's latest guesses (speech bubbles; only wrong ones
// with their text) and the players with their avatars and match points; the drawer `start`s a round
// with the chosen word and sends its `lines` as they grow; everybody else sends `guess`es.
const Text = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(64));
const Request = v.variant('action', [
  v.object({
    action: v.literal('state'),
    session: SessionIdSchema,
    since: v.optional(v.number(), -1),
    locale: v.optional(v.string(), 'en'),
    avatar: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(400)))),
  }),
  v.object({
    action: v.literal('start'),
    session: SessionIdSchema,
    word: Text,
    answers: v.pipe(v.array(Text), v.minLength(1), v.maxLength(12)),
    seconds: v.optional(v.number(), ROUND_SECONDS),
    reveal: v.optional(v.boolean(), false),
  }),
  v.object({ action: v.literal('lines'), session: SessionIdSchema, round: v.number(), lines: v.unknown() }),
  v.object({ action: v.literal('guess'), session: SessionIdSchema, text: v.pipe(v.string(), v.maxLength(64)) }),
  v.object({ action: v.literal('leave'), session: SessionIdSchema }),
]);

type Player = { userId: number; name: string; chatId: number; table: Table };

async function player(db: Database, session: string): Promise<Player | 'unknown' | 'expired' | 'no_chat'> {
  const [[row]] = await db.execute(
    'SELECT telegram_user_id, first_name, game, chat_id, message_id, inline_message_id, created_at FROM wordcircle_game_sessions WHERE id = ? LIMIT 1',
    [session],
  );
  if (!row || row.game !== 'scribble') return 'unknown';
  if (Date.now() - new Date(row.created_at).getTime() > SESSION_TTL_MS) return 'expired';
  const inlineMessageId = row.inline_message_id ? String(row.inline_message_id) : null;
  if (!inlineMessageId && !(row.chat_id && row.message_id)) return 'no_chat';
  const key = tableKey(inlineMessageId ? null : Number(row.chat_id), inlineMessageId);
  return {
    userId: Number(row.telegram_user_id),
    name: String(row.first_name ?? ''),
    chatId: key,
    table: { key, messageId: Number(row.message_id ?? 0), inlineMessageId },
  };
}

function roundView(round: Row | undefined, me: number, since: number) {
  if (!round) return null;
  const ended = round.solved_by !== null;
  const mine = Number(round.drawer_id) === me;
  const version = Number(round.version ?? 0);
  const elapsed = (Date.now() - new Date(round.created_at).getTime()) / 1000;
  return {
    id: Number(round.id),
    status: !ended ? 'drawing' : Number(round.solved_by) === 0 ? 'timeout' : 'solved',
    drawer: String(round.drawer_name ?? ''),
    mine,
    letters: bareWord(String(round.word)).length,
    // The word's slots: revealed letters (when the drawer turned that on) for the guessers, all of them once it is over.
    pattern:
      mine || ended
        ? [...bareWord(String(round.word))]
        : revealPattern(String(round.word), Number(round.id), elapsed, roundSeconds(round), Boolean(round.reveal)),
    // The word only for its drawer, or once the round is over.
    word: mine || ended ? String(round.word) : null,
    guesser: ended && Number(round.solved_by) ? String(round.guesser_name ?? '') : null,
    guessedByMe: ended && Number(round.solved_by) === me,
    points: round.points === null || round.points === undefined ? null : Number(round.points),
    seconds: roundSeconds(round),
    secondsLeft: ended ? 0 : Math.max(0, Math.ceil(roundSeconds(round) - elapsed)),
    version,
    lines: version !== since ? JSON.parse(String(round.lines ?? '[]')) : null,
  };
}

export function createScribbleEndpoint({
  databaseProvider = getDatabase,
  telegram = telegramApi as Telegram,
}: { databaseProvider?: () => Database; telegram?: Telegram } = {}) {
  return async function scribble(req: ApiRequest, res: ApiResponse) {
    if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
    try {
      const parsed = v.safeParse(Request, await readJson(req));
      if (!parsed.success) return respond(res, 400, { ok: false, error: 'invalid_request' });
      const input = parsed.output;
      const db = databaseProvider();
      await ensureGameTables(db);
      const me = await player(db, input.session);
      if (me === 'unknown') return respond(res, 404, { ok: false, error: 'unknown_session' });
      if (me === 'expired') return respond(res, 410, { ok: false, error: 'session_expired' });
      if (me === 'no_chat') return respond(res, 409, { ok: false, error: 'no_chat' });

      switch (input.action) {
        case 'state': {
          await joinPlayer(
            db,
            me.chatId,
            me.userId,
            me.name,
            input.avatar === undefined ? undefined : cleanAvatar(input.avatar),
          );
          await settleTable(db, me.chatId);
          const state = await claimTurn(db, me.table, me.userId, input.locale.slice(0, 2) === 'de' ? 'de' : 'en');
          const round = await currentRound(db, me.chatId);
          const drawerId = state.drawer_id === null ? null : Number(state.drawer_id);
          const [[drawer]] =
            drawerId === null
              ? [[undefined]]
              : await db.execute(
                  'SELECT first_name FROM wordcircle_scribble_players WHERE chat_id = ? AND user_id = ?',
                  [me.chatId, drawerId],
                );
          // Only the players whose page is open: a closed one drops out after a few seconds.
          const standings = await activePlayers(db, me.chatId);
          const running = round && round.solved_by === null;
          const myRound = round ? Number(round.drawer_id) === me.userId : false;
          return respond(res, 200, {
            ok: true,
            role: running
              ? myRound
                ? 'draw'
                : 'watch'
              : drawerId === me.userId && standings.length >= MIN_PLAYERS
                ? 'draw'
                : 'wait',
            players: standings.length,
            minPlayers: MIN_PLAYERS,
            me: { name: me.name, wins: await winsOf(db, me.userId) },
            drawer: drawer ? String(drawer.first_name ?? '') : null,
            roundSeconds: validRoundSeconds(Number(state.round_seconds)) ? Number(state.round_seconds) : ROUND_SECONDS,
            roundTimes: ROUND_TIMES,
            turnSecondsLeft: Math.max(
              0,
              Math.ceil(TURN_SECONDS - (Date.now() - new Date(state.turn_started_at).getTime()) / 1000),
            ),
            round: roundView(round, me.userId, input.since),
            guesses: round
              ? (await recentGuesses(db, Number(round.id))).map((row) => ({
                  id: Number(row.id),
                  player: playerId(row.user_id),
                  name: String(row.first_name ?? ''),
                  result: String(row.result),
                  text:
                    row.result === 'wrong' || !running || myRound || Number(row.user_id) === me.userId
                      ? String(row.text)
                      : null,
                }))
              : [],
            reveal: state.reveal !== false,
            match: {
              round: Math.min(MATCH_ROUNDS, Number(state.match_rounds ?? 0) + (running ? 1 : 0)),
              of: MATCH_ROUNDS,
              standings: standings.map((row) => ({
                id: playerId(row.user_id),
                name: String(row.first_name ?? ''),
                points: Number(row.match_points ?? 0),
                me: Number(row.user_id) === me.userId,
                avatar: row.avatar ? String(row.avatar) : null,
                drawing: Number(row.user_id) === drawerId,
              })),
              champion: recentChampion(state),
            },
          });
        }
        case 'start': {
          if (!validRoundSeconds(input.seconds)) return respond(res, 400, { ok: false, error: 'invalid_seconds' });
          const started = await startRound(
            db,
            me.chatId,
            me.userId,
            me.name,
            input.word,
            input.answers,
            input.seconds,
            input.reveal,
          );
          if (!started.ok) return respond(res, 409, { ok: false, error: started.error });
          return respond(res, 200, { ok: true, round: Number(started.round.id) });
        }
        case 'lines': {
          const lines = cleanLines(input.lines);
          if (!lines) return respond(res, 400, { ok: false, error: 'invalid_lines' });
          const saved = await saveLines(db, me.chatId, me.userId, input.round, lines);
          return respond(res, saved ? 200 : 409, saved ? { ok: true } : { ok: false, error: 'round_over' });
        }
        case 'guess': {
          const result = await guess(db, telegram, me.chatId, me.userId, me.name, input.text);
          return respond(res, 200, { ok: true, result });
        }
        case 'leave': {
          await leavePlayer(db, me.chatId, me.userId);
          return respond(res, 200, { ok: true });
        }
        default:
          return respond(res, 400, { ok: false, error: 'invalid_request' });
      }
    } catch (error) {
      console.error('games/scribble failed', error);
      return respond(res, 503, { ok: false, error: 'scribble_unavailable' });
    }
  };
}

export default createScribbleEndpoint();
