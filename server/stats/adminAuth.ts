import { ensureTelegramTables, telegramDatabaseProvider } from '../_lib/telegram.js';

/**
 * Admin access for the stats endpoints: the Telegram account linked to the requesting device
 * carries the admin flag (`wordcircle_telegram_links.is_admin`, set in the database). Any of
 * that account's devices counts, so a new phone works once it is linked.
 */
export async function isAdminDevice(deviceId: string): Promise<boolean> {
  try {
    const db = telegramDatabaseProvider();
    await ensureTelegramTables(db);
    const [rows] = (await db.execute(
      `SELECT 1 FROM wordcircle_telegram_links link
			 WHERE link.is_admin AND link.telegram_user_id = (SELECT telegram_user_id FROM wordcircle_telegram_links WHERE device_id = ? LIMIT 1)
			 LIMIT 1`,
      [deviceId],
    )) as [unknown[]];
    return (rows?.length ?? 0) > 0;
  } catch {
    return false;
  }
}
