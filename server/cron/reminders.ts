import { timingSafeEqual } from 'node:crypto';
import { getDatabase } from '../_lib/database.js';
import { respond } from '../_lib/http.js';
import { sendPush } from '../_lib/push.js';
import { reminderNotification, reminderTypes } from '../_lib/streak.js';
import { appUrl, htmlMessage, sendTelegram } from '../_lib/telegram.js';
import type { Database, Row } from '../_lib/database.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';
import type { PushSubscriptionJson } from '../_lib/push.js';

type TelegramSender = (chatId: number, text: string, buttonUrl: string) => Promise<unknown>;

export interface ReminderEndpointOptions {
  databaseProvider?: () => Database;
  pushSender?: (subscription: PushSubscriptionJson, payload: Record<string, unknown>) => Promise<unknown>;
  telegramSender?: TelegramSender;
  now?: () => Date;
}

function constantTimeMatch(left: string, right: string) {
  const leftValue = Buffer.from(left);
  const rightValue = Buffer.from(right);
  return leftValue.length === rightValue.length && timingSafeEqual(leftValue, rightValue);
}

export function cronAuthorized(authorization: unknown, secret = process.env.CRON_SECRET ?? '') {
  if (!secret || typeof authorization !== 'string') return false;
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  return Boolean(token) && constantTimeMatch(token, secret);
}

/** Until when the row's Telegram account has Pro (epoch ms), as /api/streak/progress reads it. */
function proUntilOf(row: Row): number | null {
  return row.pro_until ? new Date(row.pro_until).getTime() : null;
}

// Players who linked the bot get a Telegram message when their streak is about to expire: once a
// local day, in the last two hours before midnight. Telegram has its own once-a-day mark, so it
// arrives whether or not a push reminder went out too.
async function sendTelegramReminders(db: Database, telegramSender: TelegramSender, now: Date) {
  let rows: Row[];
  try {
    [rows] = await db.execute(
      'SELECT d.*, t.chat_id, p.pro_until FROM wordcircle_streak_devices d INNER JOIN wordcircle_telegram_links t ON t.device_id = d.device_id LEFT JOIN wordcircle_pro p ON p.telegram_user_id = t.telegram_user_id WHERE t.reminders = 1 AND t.chat_id IS NOT NULL',
    );
  } catch (error) {
    // Nobody has linked Telegram yet: /api/telegram/device creates the table on first use.
    if ((error as { code?: string } | null)?.code === '42P01') return { attempted: 0, delivered: 0 };
    throw error;
  }
  let attempted = 0;
  let delivered = 0;
  for (const row of rows) {
    const { summary, types } = reminderTypes(row, row.timezone, now, proUntilOf(row));
    if (!types.includes('deadline')) continue;
    const [claim] = await db.execute(
      'UPDATE wordcircle_telegram_links SET last_reminded_day = ? WHERE device_id = ? AND (last_reminded_day IS NULL OR last_reminded_day <> ?)',
      [summary.dateKey, row.device_id, summary.dateKey],
    );
    if (claim?.affectedRows !== 1) continue;
    attempted += 1;
    try {
      await telegramSender(
        row.chat_id,
        htmlMessage(reminderNotification('deadline', row.locale, summary.minutesRemaining, Boolean(row.native_digits))),
        appUrl(),
      );
      delivered += 1;
    } catch (error) {
      // 403: the player blocked the bot or deleted the chat.
      if ((error as { statusCode?: number } | null)?.statusCode === 403)
        await db.execute('UPDATE wordcircle_telegram_links SET reminders = 0 WHERE device_id = ?', [row.device_id]);
    }
  }
  return { attempted, delivered };
}

export function createRemindersEndpoint({
  databaseProvider = getDatabase,
  pushSender = sendPush,
  telegramSender = sendTelegram,
  now = () => new Date(),
}: ReminderEndpointOptions = {}) {
  return async function remindersEndpoint(req: ApiRequest, res: ApiResponse) {
    if (!['GET', 'POST'].includes(req.method ?? 'GET')) {
      return respond(res, 405, { ok: false, error: 'method_not_allowed' });
    }
    if (!cronAuthorized(req.headers?.authorization)) {
      return respond(res, 401, { ok: false, error: 'unauthorized' });
    }
    try {
      const db = databaseProvider();
      const [rows] = await db.execute(
        `SELECT d.*, s.endpoint_hash, s.endpoint, s.p256dh_key, s.auth_key, p.pro_until FROM wordcircle_streak_devices d INNER JOIN wordcircle_push_subscriptions s ON s.device_id = d.device_id LEFT JOIN wordcircle_telegram_links t ON t.device_id = d.device_id LEFT JOIN wordcircle_pro p ON p.telegram_user_id = t.telegram_user_id WHERE s.enabled = 1`,
      );
      let attempted = 0;
      let delivered = 0;
      // A device with several push subscriptions (a rotated endpoint, a second browser profile) is
      // claimed once and then reaches every one of them; a dead endpoint must not use up the day.
      const claims = new Map<string, boolean>();
      for (const row of rows) {
        const { summary, types } = reminderTypes(row, row.timezone, now(), proUntilOf(row));
        for (const type of types) {
          const key = `${row.device_id}|${summary.dateKey}|${type}`;
          if (!claims.has(key)) {
            // One reminder per device and day, but the deadline warning takes over the day's row from
            // the new-day nudge sent just after midnight: otherwise it could never be sent at all.
            const [claim] = await db.execute(
              `INSERT INTO wordcircle_reminder_deliveries (device_id, delivery_date, delivery_type) VALUES (?, ?, ?)
						ON CONFLICT (device_id, delivery_date) DO UPDATE SET delivery_type = EXCLUDED.delivery_type
						WHERE EXCLUDED.delivery_type = 'deadline' AND wordcircle_reminder_deliveries.delivery_type <> 'deadline'`,
              [row.device_id, summary.dateKey, type],
            );
            claims.set(key, (claim as { affectedRows?: number } | undefined)?.affectedRows !== 0);
          }
          if (!claims.get(key)) continue;
          attempted += 1;
          const payload = {
            ...reminderNotification(type, row.locale, summary.minutesRemaining, Boolean(row.native_digits)),
            url: '/',
          };
          try {
            await pushSender({ endpoint: row.endpoint, keys: { p256dh: row.p256dh_key, auth: row.auth_key } }, payload);
            delivered += 1;
          } catch (error) {
            const statusCode = (error as { statusCode?: number } | null)?.statusCode;
            if (statusCode === 404 || statusCode === 410)
              await db.execute('UPDATE wordcircle_push_subscriptions SET enabled = 0 WHERE endpoint_hash = ?', [
                row.endpoint_hash,
              ]);
          }
        }
      }
      const telegram = await sendTelegramReminders(db, telegramSender, now());
      return respond(res, 200, { ok: true, attempted, delivered, telegram });
    } catch (error) {
      console.error('cron/reminders failed', error);
      return respond(res, 503, { ok: false, error: 'reminders_unavailable' });
    }
  };
}

export default createRemindersEndpoint();
