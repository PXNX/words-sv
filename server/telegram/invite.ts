import { isMethod, readJson, respond } from '../_lib/http.js';
import { INVITEE_PRO_DAYS, ensureTelegramTables, startLink, telegramDatabaseProvider } from '../_lib/telegram.js';
import type { Database } from '../_lib/database.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

/*
 * The invite card a friend sees when they open someone's invite link (`/join?c=…`):
 *   GET  ?code=…                      -> { ok, name, avatar, startUrl, proDays }
 *   POST { deviceId, name, avatar }   -> stores what the card shows; the app sends it when the
 *                                        inviter copies or shares their link, never before.
 */
const validDeviceId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9_-]{16,64}$/.test(value);
const validCode = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9_-]{8,24}$/.test(value);
const NAME_MAX = 40;
const AVATAR_MAX = 600;

/** A name and a flat object of short string choices; the page checks each choice against its list. */
export function cleanInviteCard(name: unknown, avatar: unknown): { name: string | null; avatar: string | null } {
  const cleanName = typeof name === 'string' ? name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) : '';
  let cleanAvatar: string | null = null;
  if (avatar && typeof avatar === 'object' && !Array.isArray(avatar)) {
    const parts = Object.entries(avatar as Record<string, unknown>).filter(
      ([key, value]) => /^[a-zA-Z]{1,16}$/.test(key) && typeof value === 'string' && value.length <= 24,
    );
    const json = JSON.stringify(Object.fromEntries(parts));
    if (parts.length > 0 && json.length <= AVATAR_MAX) cleanAvatar = json;
  }
  return { name: cleanName || null, avatar: cleanAvatar };
}

export function createInviteEndpoint({
  databaseProvider = telegramDatabaseProvider,
}: { databaseProvider?: () => Database } = {}) {
  return async function telegramInvite(req: ApiRequest, res: ApiResponse) {
    try {
      if (isMethod(req, 'GET')) {
        const code = req.query?.code;
        if (!validCode(code)) return respond(res, 400, { ok: false, error: 'invalid_code' });
        const db = databaseProvider();
        await ensureTelegramTables(db);
        const [[link]] = await db.execute(
          'SELECT invite_name, invite_avatar FROM wordcircle_telegram_links WHERE invite_code = ? LIMIT 1',
          [code],
        );
        if (!link) return respond(res, 404, { ok: false, error: 'not_found' });
        let avatar: Record<string, string> | null = null;
        try {
          avatar = link.invite_avatar ? (JSON.parse(String(link.invite_avatar)) as Record<string, string>) : null;
        } catch {
          avatar = null;
        }
        return respond(res, 200, {
          ok: true,
          name: link.invite_name ? String(link.invite_name) : null,
          avatar,
          startUrl: startLink(`i_${code}`),
          proDays: INVITEE_PRO_DAYS,
        });
      }
      if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
      const { deviceId, name, avatar } = await readJson(req);
      if (!validDeviceId(deviceId)) return respond(res, 400, { ok: false, error: 'invalid_request' });
      const card = cleanInviteCard(name, avatar);
      const db = databaseProvider();
      await ensureTelegramTables(db);
      await db.execute('UPDATE wordcircle_telegram_links SET invite_name = ?, invite_avatar = ? WHERE device_id = ?', [
        card.name,
        card.avatar,
        deviceId,
      ]);
      return respond(res, 200, { ok: true });
    } catch (error) {
      console.error('telegram invite failed', error);
      return respond(res, 503, { ok: false, error: 'telegram_unavailable' });
    }
  };
}

export default createInviteEndpoint();
