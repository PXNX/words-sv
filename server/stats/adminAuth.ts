import { bridgeAuthorized, ensureTelegramTables, telegramDatabaseProvider } from '../_lib/telegram.js';
import type { ApiRequest } from '../_lib/http.js';

/**
 * Admin access for the stats endpoints: a bearer token equal to ADMIN_STATS_SECRET (compared in
 * constant time, never accepted from the query string or body), or a device whose linked Telegram
 * account carries the admin flag. There is deliberately no fallback to the Telegram bridge secret,
 * which also authorizes rewards and must never be typed into a browser.
 */
export function adminSecretOk(req: ApiRequest): boolean {
	const headers = (req as { headers?: Record<string, string | string[] | undefined> }).headers;
	const value = headers?.authorization;
	const authorization = Array.isArray(value) ? value[0] : value;
	return bridgeAuthorized(authorization, process.env.ADMIN_STATS_SECRET ?? '');
}

/** True when the Telegram account linked to this device is an admin, on any of its devices. */
export async function isAdminDevice(deviceId: string): Promise<boolean> {
	try {
		const db = telegramDatabaseProvider();
		await ensureTelegramTables(db);
		const [rows] = (await db.execute(
			`SELECT 1 FROM wordcircle_telegram_links link
			 WHERE link.is_admin AND link.telegram_user_id = (SELECT telegram_user_id FROM wordcircle_telegram_links WHERE device_id = ? LIMIT 1)
			 LIMIT 1`,
			[deviceId]
		)) as [unknown[]];
		return (rows?.length ?? 0) > 0;
	} catch {
		return false;
	}
}
