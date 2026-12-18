import { isMethod, readJson, respond } from '../_lib/http.js';
import { FREEZE_EVERY, normalizeReminderLocale } from '../_lib/streak.js';
import {
  INVITEE_PRO_DAYS,
  INVITE_EMBERS,
  INVITE_PRO_DAYS,
  INVITE_PRO_EVERY,
  INVITE_REWARD_TARGET,
  LINK_CODE_TTL_MINUTES,
  addEmbers,
  inviteMilestone,
  appUrl,
  bridgeAuthorized,
  ensureTelegramTables,
  htmlMessage,
  invitePro,
  inviteThanks,
  parseStartPayload,
  sendTelegram,
  telegramDatabaseProvider,
} from '../_lib/telegram.js';
import { ensureStoreTables } from '../_lib/store.js';
import type { Database } from '../_lib/database.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

type TelegramSender = (chatId: number, text: string, buttonUrl: string) => Promise<unknown>;

const validId = (value: unknown): value is number => Number.isSafeInteger(value) && value !== 0;
// One-time /start codes (reminders, sign-in) are only good for a short while after the app made them.
const FRESH_LINK_CODE = `link_code_created_at > now() - interval '${LINK_CODE_TTL_MINUTES} minutes'`;

// Called by the ptb-words bot for every `/start r_…`, `l_…`, `i_…` or `g_…` it receives.
// Answers with what happened, so the bot can reply in the player's language:
// reminders_on | signed_in | expired | invited | known | own_invite | gifted | gift_used | own_gift | unknown.
export function createStartEndpoint({
  databaseProvider = telegramDatabaseProvider,
  telegramSender = sendTelegram,
}: { databaseProvider?: () => Database; telegramSender?: TelegramSender } = {}) {
  return async function telegramStart(req: ApiRequest, res: ApiResponse) {
    if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
    if (!bridgeAuthorized(req.headers?.authorization)) return respond(res, 401, { ok: false, error: 'unauthorized' });
    try {
      const { payload, userId, chatId } = await readJson(req);
      const start = parseStartPayload(payload);
      if (!start || !validId(userId) || !validId(chatId))
        return respond(res, 400, { ok: false, error: 'invalid_request' });
      const db = databaseProvider();
      await ensureTelegramTables(db);
      await ensureStoreTables(db);
      if (start.kind === 'gift') {
        return respond(res, 200, { ok: true, result: await redeemGift(db, start.code, Number(userId)) });
      }
      if (start.kind === 'reminders') {
        const [result] = await db.execute(
          `UPDATE wordcircle_telegram_links SET chat_id = ?, telegram_user_id = ?, reminders = 1, link_code = NULL WHERE link_code = ? AND ${FRESH_LINK_CODE}`,
          [chatId, userId, start.code],
        );
        return respond(res, 200, { ok: true, result: result.affectedRows === 1 ? 'reminders_on' : 'expired' });
      }
      if (start.kind === 'login') {
        // Pressing Start lets the bot write to the player, so the chat is stored for reminders later.
        const [result] = await db.execute(
          `UPDATE wordcircle_telegram_links SET chat_id = ?, telegram_user_id = ?, link_code = NULL WHERE link_code = ? AND ${FRESH_LINK_CODE}`,
          [chatId, userId, start.code],
        );
        return respond(res, 200, { ok: true, result: result.affectedRows === 1 ? 'signed_in' : 'expired' });
      }
      return respond(res, 200, {
        ok: true,
        result: await creditInvite(db, start.code, Number(userId), telegramSender),
      });
    } catch (error) {
      console.error('telegram/start failed', error);
      return respond(res, 503, { ok: false, error: 'telegram_unavailable' });
    }
  };
}

/** Redeems a friend's Pro gift once, extending the recipient's Pro from today if it ran out. */
async function redeemGift(db: Database, code: string, userId: number): Promise<string> {
  const [[gift]] = await db.execute(
    'SELECT code, sender_user_id, days, redeemed_by FROM wordcircle_gifts WHERE code = ? LIMIT 1',
    [code],
  );
  if (!gift || gift.redeemed_by) return 'gift_used';
  if (Number(gift.sender_user_id) === userId) return 'own_gift';
  // Compare-and-set: of two Starts racing for the same gift, only the one that claimed it extends Pro.
  const [claim] = await db.execute(
    'UPDATE wordcircle_gifts SET redeemed_by = ? WHERE code = ? AND redeemed_by IS NULL',
    [userId, code],
  );
  if (claim?.affectedRows !== 1) return 'gift_used';
  const until = new Date(Date.now() + Number(gift.days) * 24 * 60 * 60 * 1000);
  await db.execute(
    'INSERT INTO wordcircle_pro (telegram_user_id, pro_until) VALUES (?, ?) ON CONFLICT (telegram_user_id) DO UPDATE SET pro_until = GREATEST(wordcircle_pro.pro_until, EXCLUDED.pro_until)',
    [userId, until],
  );
  return 'gifted';
}

async function creditInvite(db: Database, code: string, userId: number, telegramSender: TelegramSender) {
  const [[inviter]] = await db.execute(
    'SELECT device_id, chat_id, telegram_user_id FROM wordcircle_telegram_links WHERE invite_code = ? LIMIT 1',
    [code],
  );
  if (!inviter) return 'unknown';
  if (Number(inviter.telegram_user_id) === userId) return 'own_invite';
  // Only players new to WordCircle count: someone who already linked the bot to the app is not.
  const [[linked]] = await db.execute(
    'SELECT device_id FROM wordcircle_telegram_links WHERE telegram_user_id = ? LIMIT 1',
    [userId],
  );
  if (linked) return 'known';
  try {
    await db.execute('INSERT INTO wordcircle_telegram_invites (telegram_user_id, inviter_device_id) VALUES (?, ?)', [
      userId,
      inviter.device_id,
    ]);
  } catch (error) {
    if ((error as { code?: string } | null)?.code === '23505') return 'known';
    throw error;
  }
  // The friend's welcome gift: a few days of Pro on their Telegram account.
  const welcomeUntil = new Date(Date.now() + INVITEE_PRO_DAYS * 24 * 60 * 60 * 1000);
  await db.execute(
    'INSERT INTO wordcircle_pro (telegram_user_id, pro_until) VALUES (?, ?) ON CONFLICT (telegram_user_id) DO UPDATE SET pro_until = GREATEST(wordcircle_pro.pro_until, EXCLUDED.pro_until)',
    [userId, welcomeUntil],
  );
  // Compare-and-set, so two friends joining at once both count.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const [[device]] = await db.execute(
      'SELECT embers, freezes, qualified_days, locale FROM wordcircle_streak_devices WHERE device_id = ? LIMIT 1',
      [inviter.device_id],
    );
    if (!device) break;
    const embers =
      device.embers === null || device.embers === undefined
        ? Number(device.qualified_days ?? 0) % FREEZE_EVERY
        : Number(device.embers);
    const freezes = Number(device.freezes ?? 0);
    const next = addEmbers(embers, freezes, INVITE_EMBERS);
    const [result] = await db.execute(
      'UPDATE wordcircle_streak_devices SET embers = ?, freezes = ?, invite_freezes = LEAST(2, invite_freezes + ?::int) WHERE device_id = ? AND embers IS NOT DISTINCT FROM ?::smallint AND freezes = ?',
      [next.embers, next.freezes, next.freezes - freezes, inviter.device_id, device.embers ?? null, freezes],
    );
    if (result.affectedRows !== 1) continue;
    if (inviter.chat_id)
      await telegramSender(
        inviter.chat_id,
        htmlMessage(inviteThanks(normalizeReminderLocale(device.locale), INVITE_EMBERS)),
        appUrl(),
      ).catch(() => undefined);
    const [[invites]] = await db.execute(
      'SELECT COUNT(*) AS count FROM wordcircle_telegram_invites WHERE inviter_device_id = ?',
      [inviter.device_id],
    );
    const invited = Number(invites?.count ?? 0);
    const locale = normalizeReminderLocale(device.locale);
    if (inviter.chat_id && invited === INVITE_REWARD_TARGET) {
      await telegramSender(inviter.chat_id, htmlMessage(inviteMilestone(locale, INVITE_REWARD_TARGET)), appUrl()).catch(
        () => undefined,
      );
    }
    // A real credit, not just a cosmetic: every fifth friend earns a week of Pro.
    if (invited > 0 && invited % INVITE_PRO_EVERY === 0 && inviter.telegram_user_id) {
      const until = new Date(Date.now() + INVITE_PRO_DAYS * 24 * 60 * 60 * 1000);
      await db.execute(
        'INSERT INTO wordcircle_pro (telegram_user_id, pro_until) VALUES (?, ?) ON CONFLICT (telegram_user_id) DO UPDATE SET pro_until = GREATEST(wordcircle_pro.pro_until, EXCLUDED.pro_until)',
        [Number(inviter.telegram_user_id), until],
      );
      if (inviter.chat_id)
        await telegramSender(inviter.chat_id, htmlMessage(invitePro(locale, invited, INVITE_PRO_DAYS)), appUrl()).catch(
          () => undefined,
        );
    }
    break;
  }
  return 'invited';
}

export default createStartEndpoint();
