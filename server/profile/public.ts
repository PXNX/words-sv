/*
 * The public profile a learner can share: an opt-in snapshot of their identity (display name,
 * character, language levels and streak) under a random share code - never their Telegram id, so
 * profiles cannot be enumerated. Nothing is stored until the learner publishes, and unpublishing
 * deletes it.
 *
 *   POST { deviceId, action: 'publish', profile: { name, avatar, levels, streak } }
 *        -> { ok, code }   (the device must be linked to a Telegram account)
 *   POST { deviceId, action: 'unpublish' } -> { ok }
 *   GET  ?code=XXXXXXXX -> { ok, profile: { name, avatar, levels, streak, updatedAt } }
 */
import { isMethod, readJson, respond } from '../_lib/http.js';
import { ensureTelegramTables, newCode, telegramDatabaseProvider } from '../_lib/telegram.js';
import type { Database } from '../_lib/database.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

const validDeviceId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9_-]{16,64}$/.test(value);
const validCode = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9_-]{8,16}$/.test(value);
export const NAME_MAX = 40;
export const LEVELS_MAX = 8;
const AVATAR_MAX = 600;

const TABLE = `CREATE TABLE IF NOT EXISTS wordcircle_public_profiles (
	telegram_user_id BIGINT NOT NULL PRIMARY KEY,
	code VARCHAR(16) NOT NULL UNIQUE,
	name VARCHAR(64) NOT NULL,
	avatar TEXT NOT NULL,
	levels TEXT NOT NULL,
	streak INTEGER NOT NULL DEFAULT 0,
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

let tableReady: Promise<unknown> | undefined;
function ensureProfileTable(db: Database) {
  tableReady ??= db.execute(TABLE).catch((error: unknown) => {
    tableReady = undefined;
    throw error;
  });
  return tableReady;
}

export type PublicLevel = { code: string; level: string | null };

/** What the learner chose to publish, cleaned and bounded before it is stored. */
export function cleanPublicProfile(
  value: unknown,
): { name: string; avatar: string; levels: PublicLevel[]; streak: number } | null {
  if (!value || typeof value !== 'object') return null;
  const profile = value as { name?: unknown; avatar?: unknown; levels?: unknown; streak?: unknown };
  const name = typeof profile.name === 'string' ? profile.name.trim().slice(0, NAME_MAX) : '';
  if (!name) return null;
  const avatar =
    profile.avatar && typeof profile.avatar === 'object' ? JSON.stringify(profile.avatar).slice(0, AVATAR_MAX) : '{}';
  const levels = Array.isArray(profile.levels)
    ? profile.levels
        .filter(
          (entry): entry is PublicLevel =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof (entry as PublicLevel).code === 'string' &&
            /^[a-z]{2}$/.test((entry as PublicLevel).code),
        )
        .slice(0, LEVELS_MAX)
        .map((entry) => ({
          code: entry.code,
          level: typeof entry.level === 'string' && /^[abc][12]$/.test(entry.level) ? entry.level : null,
        }))
    : [];
  const streak =
    typeof profile.streak === 'number' && Number.isFinite(profile.streak)
      ? Math.max(0, Math.min(100_000, Math.round(profile.streak)))
      : 0;
  return { name, avatar, levels, streak };
}

export function createPublicProfileEndpoint({
  databaseProvider = telegramDatabaseProvider,
}: { databaseProvider?: () => Database } = {}) {
  return async function publicProfile(req: ApiRequest, res: ApiResponse) {
    try {
      if (isMethod(req, 'GET')) {
        const query = req.query?.code;
        const code = typeof query === 'string' ? query : '';
        if (!validCode(code)) return respond(res, 400, { ok: false, error: 'invalid_code' });
        const db = databaseProvider();
        await ensureProfileTable(db);
        const [[row]] = await db.execute(
          'SELECT name, avatar, levels, streak, updated_at FROM wordcircle_public_profiles WHERE code = ? LIMIT 1',
          [code],
        );
        if (!row) return respond(res, 404, { ok: false, error: 'not_found' });
        const parse = <T>(raw: unknown, fallback: T): T => {
          try {
            return JSON.parse(String(raw)) as T;
          } catch {
            return fallback;
          }
        };
        return respond(res, 200, {
          ok: true,
          profile: {
            name: String(row.name),
            avatar: parse<Record<string, string>>(row.avatar, {}),
            levels: parse<PublicLevel[]>(row.levels, []),
            streak: Number(row.streak ?? 0),
            updatedAt: row.updated_at ?? null,
          },
        });
      }
      if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
      const { deviceId, action = 'publish', profile } = await readJson(req);
      if (!validDeviceId(deviceId) || (action !== 'publish' && action !== 'unpublish'))
        return respond(res, 400, { ok: false, error: 'invalid_request' });
      const db = databaseProvider();
      await ensureTelegramTables(db);
      await ensureProfileTable(db);
      const [[link]] = await db.execute(
        'SELECT telegram_user_id FROM wordcircle_telegram_links WHERE device_id = ? LIMIT 1',
        [deviceId],
      );
      const userId =
        link?.telegram_user_id === null || link?.telegram_user_id === undefined ? null : Number(link.telegram_user_id);
      if (!userId) return respond(res, 200, { ok: true, linked: false });
      if (action === 'unpublish') {
        await db.execute('DELETE FROM wordcircle_public_profiles WHERE telegram_user_id = ?', [userId]);
        return respond(res, 200, { ok: true, linked: true, code: null });
      }
      const clean = cleanPublicProfile(profile);
      if (!clean) return respond(res, 400, { ok: false, error: 'invalid_profile' });
      const [[existing]] = await db.execute(
        'SELECT code FROM wordcircle_public_profiles WHERE telegram_user_id = ? LIMIT 1',
        [userId],
      );
      const code = existing?.code ? String(existing.code) : newCode(10);
      // RETURNING the stored code: two quick first publishes would otherwise hand back a code that lost the race.
      const [[saved]] = await db.execute(
        'INSERT INTO wordcircle_public_profiles (telegram_user_id, code, name, avatar, levels, streak) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (telegram_user_id) DO UPDATE SET name = EXCLUDED.name, avatar = EXCLUDED.avatar, levels = EXCLUDED.levels, streak = EXCLUDED.streak, updated_at = now() RETURNING code',
        [userId, code, clean.name, clean.avatar, JSON.stringify(clean.levels), clean.streak],
      );
      return respond(res, 200, { ok: true, linked: true, code: saved?.code ? String(saved.code) : code });
    } catch (error) {
      console.error('public profile failed', error);
      return respond(res, 500, { ok: false, error: 'server_error' });
    }
  };
}

export default createPublicProfileEndpoint();
