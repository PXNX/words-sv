import { isMethod, readJson, respond } from '../_lib/http.js';
import { ensureTelegramTables, telegramDatabaseProvider } from '../_lib/telegram.js';
import { adminSecretOk } from './adminAuth.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

const validDeviceId = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9_-]{16,64}$/.test(value);

export default async function statsAdmin(req: ApiRequest, res: ApiResponse) {
	if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
	try {
		const body = (await readJson(req)) as Record<string, unknown>;
		if (!adminSecretOk(req)) return respond(res, 403, { ok: false, error: 'forbidden' });
		const db = telegramDatabaseProvider();
		await ensureTelegramTables(db);
		if (validDeviceId(body.deviceId)) {
			const makeAdmin = body.admin !== false;
			await db.execute('UPDATE wordcircle_telegram_links SET is_admin = ? WHERE device_id = ?', [makeAdmin, body.deviceId]);
			return respond(res, 200, { ok: true, deviceId: body.deviceId, admin: makeAdmin });
		}
		if (typeof body.telegramUserId === 'number' && Number.isFinite(body.telegramUserId)) {
			const makeAdmin = body.admin !== false;
			await db.execute('UPDATE wordcircle_telegram_links SET is_admin = ? WHERE telegram_user_id = ?', [makeAdmin, Math.trunc(body.telegramUserId)]);
			return respond(res, 200, { ok: true, telegramUserId: Math.trunc(body.telegramUserId), admin: makeAdmin });
		}
		return respond(res, 400, { ok: false, error: 'invalid_request' });
	} catch (error) {
		console.error('stats admin failed', error);
		return respond(res, 503, { ok: false, error: 'admin_unavailable' });
	}
}
