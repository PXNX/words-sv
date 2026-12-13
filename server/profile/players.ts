/*
 * Player cards and friends: the people a learner plays with in a Telegram group (Scribble, or the
 * scoreboard of a group game) can tap each other's faces to see a small card (name, character,
 * streak, levels and finished achievements) and add each other as friends.
 *
 * Every learner keeps one card, sent by their own app (`card`). It is only ever shown to someone who
 * shares a game table with them, or who added them as a friend; nobody can look it up by Telegram id.
 * On the game pages players are known by their page id (a hash, see `playerId`), never by Telegram id;
 * outside them, friends are known by the card's random code.
 *
 *   POST { action: 'card', session | deviceId, card }       -> { ok, linked }
 *   POST { action: 'view', session, player }                -> { ok, card, friend }
 *   POST { action: 'add' | 'remove', session, player }      -> { ok, friend }
 *   POST { action: 'friends', deviceId }                    -> { ok, linked, friends: [card + code, mutual] }
 *   POST { action: 'unfriend', deviceId, code }             -> { ok }
 *   POST { action: 'code', deviceId }                       -> { ok, linked, code } (own link code)
 *   POST { action: 'friendView', code, deviceId }           -> { ok, name, avatar, linked, self, friend }
 *   POST { action: 'friendAdd', code, deviceId }            -> { ok, name, linked, self, friend }
 */
import * as v from 'valibot';
import { isMethod, readJson, respond } from '../_lib/http.js';
import { ensureGameTables, playerId, SessionIdSchema, CARD_SESSION_TTL_MS, SESSION_TTL_MS } from '../_lib/games.js';
import { ensureTelegramTables, newCode, telegramDatabaseProvider } from '../_lib/telegram.js';
import { tableKey } from '../_lib/scribbleGame.js';
import type { Database, Row } from '../_lib/database.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

export const NAME_MAX = 40;
const AVATAR_MAX = 400;
export const ACHIEVEMENTS_MAX = 40;
export const FRIENDS_MAX = 200;
const LEVELS_MAX = 8;

const TABLES = [
  `CREATE TABLE IF NOT EXISTS wordcircle_player_cards (
		telegram_user_id BIGINT NOT NULL PRIMARY KEY,
		code VARCHAR(16) NOT NULL UNIQUE,
		name VARCHAR(64) NOT NULL DEFAULT '',
		avatar TEXT NOT NULL DEFAULT '{}',
		achievements TEXT NOT NULL DEFAULT '[]',
		levels TEXT NOT NULL DEFAULT '[]',
		streak INTEGER NOT NULL DEFAULT 0,
		updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
	)`,
  `CREATE TABLE IF NOT EXISTS wordcircle_friends (
		user_id BIGINT NOT NULL,
		friend_id BIGINT NOT NULL,
		created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
		PRIMARY KEY (user_id, friend_id)
	)`,
  'CREATE INDEX IF NOT EXISTS wordcircle_friends_friend_idx ON wordcircle_friends (friend_id)',
];

let tablesReady: Promise<unknown> | undefined;
export function ensurePlayerTables(db: Database) {
  tablesReady ??= (async () => {
    for (const sql of TABLES) await db.execute(sql);
  })().catch((error: unknown) => {
    tablesReady = undefined;
    throw error;
  });
  return tablesReady;
}

export type CardLevel = { code: string; level: string | null };
export type PlayerCard = {
  name: string;
  avatar: Record<string, string>;
  achievements: string[];
  levels: CardLevel[];
  streak: number;
};

/** The card as the app sent it, cleaned and bounded. */
export function cleanCard(
  value: unknown,
): { name: string; avatar: string; achievements: string; levels: string; streak: number } | null {
  if (!value || typeof value !== 'object') return null;
  const card = value as Record<string, unknown>;
  const name = typeof card.name === 'string' ? card.name.trim().slice(0, NAME_MAX) : '';
  let avatar = '{}';
  if (card.avatar && typeof card.avatar === 'object' && !Array.isArray(card.avatar)) {
    const parts = Object.entries(card.avatar as Record<string, unknown>).filter(
      ([key, part]) => /^[a-z]{1,16}$/i.test(key) && typeof part === 'string' && part.length <= 24,
    );
    avatar = JSON.stringify(Object.fromEntries(parts));
    if (avatar.length > AVATAR_MAX) avatar = '{}';
  }
  const achievements = Array.isArray(card.achievements)
    ? [
        ...new Set(
          card.achievements.filter((id): id is string => typeof id === 'string' && /^[a-z0-9_]{1,32}$/.test(id)),
        ),
      ].slice(0, ACHIEVEMENTS_MAX)
    : [];
  const levels = Array.isArray(card.levels)
    ? card.levels
        .filter(
          (entry): entry is CardLevel =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof (entry as CardLevel).code === 'string' &&
            /^[a-z]{2}$/.test((entry as CardLevel).code),
        )
        .slice(0, LEVELS_MAX)
        .map((entry) => ({
          code: entry.code,
          level: typeof entry.level === 'string' && /^[abc][12]$/.test(entry.level) ? entry.level : null,
        }))
    : [];
  const streak =
    typeof card.streak === 'number' && Number.isFinite(card.streak)
      ? Math.max(0, Math.min(100_000, Math.round(card.streak)))
      : 0;
  return { name, avatar, achievements: JSON.stringify(achievements), levels: JSON.stringify(levels), streak };
}

const parse = <T>(raw: unknown, fallback: T): T => {
  try {
    return raw === null || raw === undefined ? fallback : (JSON.parse(String(raw)) as T);
  } catch {
    return fallback;
  }
};

function cardView(row: Row | undefined, fallback: { name?: unknown; avatar?: unknown } = {}): PlayerCard {
  return {
    name: String(row?.name || fallback.name || ''),
    avatar: parse<Record<string, string>>(row?.avatar ?? fallback.avatar, {}),
    achievements: parse<string[]>(row?.achievements, []),
    levels: parse<CardLevel[]>(row?.levels, []),
    streak: Number(row?.streak ?? 0),
  };
}

const Card = v.record(v.string(), v.unknown());
const LinkCode = v.pipe(v.string(), v.regex(/^[\w-]{6,24}$/));
const Request = v.variant('action', [
  v.object({
    action: v.literal('card'),
    session: v.optional(SessionIdSchema),
    deviceId: v.optional(v.string()),
    card: Card,
  }),
  v.object({ action: v.literal('view'), session: SessionIdSchema, player: v.number() }),
  v.object({ action: v.picklist(['add', 'remove']), session: SessionIdSchema, player: v.number() }),
  v.object({ action: v.literal('friends'), deviceId: v.string() }),
  v.object({ action: v.literal('unfriend'), deviceId: v.string(), code: v.pipe(v.string(), v.regex(/^[\w-]{6,16}$/)) }),
  v.object({ action: v.literal('code'), deviceId: v.string() }),
  v.object({ action: v.literal('friendView'), code: LinkCode, deviceId: v.optional(v.string()) }),
  v.object({ action: v.literal('friendAdd'), code: LinkCode, deviceId: v.string() }),
]);

const validDeviceId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9_-]{16,64}$/.test(value);

type Session = {
  userId: number;
  chatId: number | null;
  inlineMessageId: string | null;
  game: string;
  createdAt: number;
};

/** The session row, however old: the caller decides how long it may still be used for what. */
async function sessionOf(db: Database, session: string): Promise<Session | null> {
  await ensureGameTables(db);
  const [[row]] = await db.execute(
    'SELECT telegram_user_id, game, chat_id, inline_message_id, created_at FROM wordcircle_game_sessions WHERE id = ? LIMIT 1',
    [session],
  );
  if (!row) return null;
  return {
    userId: Number(row.telegram_user_id),
    chatId: row.chat_id ? Number(row.chat_id) : null,
    inlineMessageId: row.inline_message_id ? String(row.inline_message_id) : null,
    game: String(row.game),
    createdAt: new Date(row.created_at).getTime(),
  };
}
const tooOld = (session: Session, ttl: number) => Date.now() - session.createdAt > ttl;

async function userOfDevice(db: Database, deviceId: string): Promise<number | null> {
  await ensureTelegramTables(db);
  const [[link]] = await db.execute(
    'SELECT telegram_user_id FROM wordcircle_telegram_links WHERE device_id = ? LIMIT 1',
    [deviceId],
  );
  return link?.telegram_user_id ? Number(link.telegram_user_id) : null;
}

/**
 * The Telegram user behind a page id, among the people at the same table as the session: the
 * Scribble players there, or whoever opened the same group game message. Null when nobody matches,
 * so a page id from elsewhere reveals nothing.
 */
async function tablemate(
  db: Database,
  session: Session,
  player: number,
): Promise<{ userId: number; name: string; avatar: unknown } | null> {
  const candidates: Row[] = [];
  if (session.game === 'scribble') {
    const key = tableKey(session.inlineMessageId ? null : session.chatId, session.inlineMessageId);
    const [rows] = await db.execute(
      'SELECT user_id, first_name, avatar FROM wordcircle_scribble_players WHERE chat_id = ?',
      [key],
    );
    for (const row of rows as Row[])
      candidates.push({ user_id: row.user_id, first_name: row.first_name, avatar: row.avatar });
  }
  const [sessions] = session.inlineMessageId
    ? await db.execute(
        'SELECT DISTINCT telegram_user_id AS user_id, first_name FROM wordcircle_game_sessions WHERE inline_message_id = ?',
        [session.inlineMessageId],
      )
    : session.chatId
      ? await db.execute(
          'SELECT DISTINCT telegram_user_id AS user_id, first_name FROM wordcircle_game_sessions WHERE chat_id = ? AND game = ?',
          [session.chatId, session.game],
        )
      : [[]];
  candidates.push(...(sessions as Row[]));
  const match = candidates.find((row) => Number(row.user_id) !== session.userId && playerId(row.user_id) === player);
  return match
    ? { userId: Number(match.user_id), name: String(match.first_name ?? ''), avatar: match.avatar ?? null }
    : null;
}

async function isFriend(db: Database, userId: number, friendId: number) {
  const [[row]] = await db.execute(
    'SELECT 1 AS yes FROM wordcircle_friends WHERE user_id = ? AND friend_id = ? LIMIT 1',
    [userId, friendId],
  );
  return Boolean(row);
}

export function createPlayersEndpoint({
  databaseProvider = telegramDatabaseProvider,
}: { databaseProvider?: () => Database } = {}) {
  return async function players(req: ApiRequest, res: ApiResponse) {
    if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
    try {
      const parsed = v.safeParse(Request, await readJson(req));
      if (!parsed.success) return respond(res, 400, { ok: false, error: 'invalid_request' });
      const body = parsed.output;
      const db = databaseProvider();
      await ensurePlayerTables(db);

      if (body.action === 'card') {
        const clean = cleanCard(body.card);
        if (!clean) return respond(res, 400, { ok: false, error: 'invalid_card' });
        const userId = body.session
          ? ((await sessionOf(db, body.session))?.userId ?? null)
          : validDeviceId(body.deviceId)
            ? await userOfDevice(db, body.deviceId)
            : null;
        if (!userId) return respond(res, 200, { ok: true, linked: false });
        await db.execute(
          'INSERT INTO wordcircle_player_cards (telegram_user_id, code, name, avatar, achievements, levels, streak) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (telegram_user_id) DO UPDATE SET name = EXCLUDED.name, avatar = EXCLUDED.avatar, achievements = EXCLUDED.achievements, levels = EXCLUDED.levels, streak = EXCLUDED.streak, updated_at = now()',
          [userId, newCode(9), clean.name, clean.avatar, clean.achievements, clean.levels, clean.streak],
        );
        return respond(res, 200, { ok: true, linked: true });
      }

      if (body.action === 'friends' || body.action === 'unfriend') {
        if (!validDeviceId(body.deviceId)) return respond(res, 400, { ok: false, error: 'invalid_request' });
        const userId = await userOfDevice(db, body.deviceId);
        if (!userId) return respond(res, 200, { ok: true, linked: false, friends: [] });
        if (body.action === 'unfriend') {
          await db.execute(
            'DELETE FROM wordcircle_friends WHERE user_id = ? AND friend_id IN (SELECT telegram_user_id FROM wordcircle_player_cards WHERE code = ?)',
            [userId, body.code],
          );
          return respond(res, 200, { ok: true });
        }
        const [rows] = await db.execute(
          `SELECT c.code, c.name, c.avatar, c.achievements, c.levels, c.streak,
						EXISTS (SELECT 1 FROM wordcircle_friends back WHERE back.user_id = f.friend_id AND back.friend_id = f.user_id) AS mutual
					FROM wordcircle_friends f JOIN wordcircle_player_cards c ON c.telegram_user_id = f.friend_id
					WHERE f.user_id = ? ORDER BY f.created_at DESC LIMIT ?`,
          [userId, FRIENDS_MAX],
        );
        return respond(res, 200, {
          ok: true,
          linked: true,
          friends: (rows as Row[]).map((row) => ({
            code: String(row.code),
            mutual: Boolean(row.mutual),
            ...cardView(row),
          })),
        });
      }

      if (body.action === 'code') {
        if (!validDeviceId(body.deviceId)) return respond(res, 400, { ok: false, error: 'invalid_request' });
        const userId = await userOfDevice(db, body.deviceId);
        if (!userId) return respond(res, 200, { ok: true, linked: false, code: null });
        // A card (and with it a stable link code) exists from the first time a link is shared.
        await db.execute(
          'INSERT INTO wordcircle_player_cards (telegram_user_id, code) VALUES (?, ?) ON CONFLICT (telegram_user_id) DO NOTHING',
          [userId, newCode(9)],
        );
        const [[row]] = await db.execute(
          'SELECT code FROM wordcircle_player_cards WHERE telegram_user_id = ? LIMIT 1',
          [userId],
        );
        return respond(res, 200, { ok: true, linked: true, code: row?.code ? String(row.code) : null });
      }

      if (body.action === 'friendView' || body.action === 'friendAdd') {
        if (body.action === 'friendAdd' && !validDeviceId(body.deviceId))
          return respond(res, 400, { ok: false, error: 'invalid_request' });
        const [[card]] = await db.execute(
          'SELECT telegram_user_id, name, avatar FROM wordcircle_player_cards WHERE code = ? LIMIT 1',
          [body.code],
        );
        if (!card) return respond(res, 404, { ok: false, error: 'not_found' });
        const owner = Number(card.telegram_user_id);
        const name = String(card.name ?? '');
        const viewer = validDeviceId(body.deviceId) ? await userOfDevice(db, body.deviceId) : null;
        const self = viewer !== null && viewer === owner;
        if (body.action === 'friendView') {
          return respond(res, 200, {
            ok: true,
            name,
            avatar: parse<Record<string, string>>(card.avatar, {}),
            linked: viewer !== null,
            self,
            friend: viewer !== null && !self ? await isFriend(db, viewer, owner) : false,
          });
        }
        if (viewer === null) return respond(res, 200, { ok: true, name, linked: false, self: false, friend: false });
        if (self) return respond(res, 200, { ok: true, name, linked: true, self: true, friend: false });
        const [[count]] = await db.execute('SELECT COUNT(*) AS n FROM wordcircle_friends WHERE user_id = ?', [viewer]);
        if (Number(count?.n ?? 0) >= FRIENDS_MAX) return respond(res, 409, { ok: false, error: 'too_many_friends' });
        // The link is the owner's own invitation, so both sides are friends right away.
        await db.execute(
          'INSERT INTO wordcircle_friends (user_id, friend_id) VALUES (?, ?) ON CONFLICT (user_id, friend_id) DO NOTHING',
          [viewer, owner],
        );
        await db.execute(
          'INSERT INTO wordcircle_friends (user_id, friend_id) VALUES (?, ?) ON CONFLICT (user_id, friend_id) DO NOTHING',
          [owner, viewer],
        );
        return respond(res, 200, { ok: true, name, linked: true, self: false, friend: true });
      }

      const session = await sessionOf(db, body.session);
      if (!session || tooOld(session, body.action === 'view' ? CARD_SESSION_TTL_MS : SESSION_TTL_MS))
        return respond(res, 410, { ok: false, error: 'session_expired' });
      const mate = await tablemate(db, session, body.player);
      if (!mate) return respond(res, 404, { ok: false, error: 'not_found' });

      if (body.action === 'view') {
        const [[row]] = await db.execute(
          'SELECT name, avatar, achievements, levels, streak FROM wordcircle_player_cards WHERE telegram_user_id = ? LIMIT 1',
          [mate.userId],
        );
        return respond(res, 200, {
          ok: true,
          card: cardView(row, { name: mate.name, avatar: mate.avatar }),
          friend: await isFriend(db, session.userId, mate.userId),
        });
      }
      if (body.action === 'add') {
        const [[count]] = await db.execute('SELECT COUNT(*) AS n FROM wordcircle_friends WHERE user_id = ?', [
          session.userId,
        ]);
        if (Number(count?.n ?? 0) >= FRIENDS_MAX) return respond(res, 409, { ok: false, error: 'too_many_friends' });
        // Friends are listed by their card; someone who never opened the app since gets a bare one.
        await db.execute(
          'INSERT INTO wordcircle_player_cards (telegram_user_id, code, name, avatar) VALUES (?, ?, ?, ?) ON CONFLICT (telegram_user_id) DO NOTHING',
          [mate.userId, newCode(9), mate.name.slice(0, NAME_MAX), typeof mate.avatar === 'string' ? mate.avatar : '{}'],
        );
        await db.execute(
          'INSERT INTO wordcircle_friends (user_id, friend_id) VALUES (?, ?) ON CONFLICT (user_id, friend_id) DO NOTHING',
          [session.userId, mate.userId],
        );
        return respond(res, 200, { ok: true, friend: true });
      }
      await db.execute('DELETE FROM wordcircle_friends WHERE user_id = ? AND friend_id = ?', [
        session.userId,
        mate.userId,
      ]);
      return respond(res, 200, { ok: true, friend: false });
    } catch (error) {
      console.error('players failed', error);
      return respond(res, 503, { ok: false, error: 'players_unavailable' });
    }
  };
}

export default createPlayersEndpoint();
