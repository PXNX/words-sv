import { isMethod, readJson, respond } from '../_lib/http.js';
import { getDatabase } from '../_lib/database.js';
import { ensureTelegramTables, telegramDatabaseProvider } from '../_lib/telegram.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

const validDeviceId = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9_-]{16,64}$/.test(value);

function header(req: ApiRequest, name: string): string | undefined {
	const h = (req as { headers?: Record<string, string | string[] | undefined> }).headers;
	const v = h?.[name] ?? h?.[name.toLowerCase()];
	return typeof v === 'string' ? v : Array.isArray(v) ? v[0] : undefined;
}

function adminSecretOk(req: ApiRequest, body: Record<string, unknown>): boolean {
	const secret = process.env.ADMIN_STATS_SECRET || process.env.TELEGRAM_BRIDGE_SECRET || '';
	if (!secret) return false;
	const auth = header(req, 'authorization');
	if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
		const token = auth.slice(7);
		if (token === secret) return true;
	}
	const q = req.query?.key;
	if (typeof q === 'string' && q === secret) return true;
	if (typeof body.key === 'string' && body.key === secret) return true;
	return false;
}

async function isAdminDevice(deviceId: string): Promise<boolean> {
	try {
		const db = telegramDatabaseProvider();
		await ensureTelegramTables(db);
		const [rows] = (await db.execute('SELECT is_admin FROM wordcircle_telegram_links WHERE device_id = ? LIMIT 1', [deviceId])) as [Array<{ is_admin?: boolean }>];
		const row = rows?.[0];
		return row?.is_admin === true;
	} catch {
		return false;
	}
}

export default async function statsSummary(req: ApiRequest, res: ApiResponse) {
	if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
	try {
		const body = (await readJson(req)) as Record<string, unknown>;
		const deviceId = validDeviceId(body.deviceId) ? (body.deviceId as string) : null;
		const allowed = adminSecretOk(req, body) || (deviceId ? await isAdminDevice(deviceId) : false);
		if (!allowed) return respond(res, 403, { ok: false, error: 'forbidden' });

		const days = typeof body.days === 'number' && Number.isFinite(body.days) ? Math.max(1, Math.min(365, Math.round(body.days))) : 30;
		const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
		const db = getDatabase();

		const [byMode] = (await db.execute(
			`SELECT mode,
              SUM(seconds)::int AS seconds,
              SUM(rounds)::int AS rounds,
              SUM(correct)::int AS correct,
              SUM(wrong)::int AS wrong,
              COUNT(DISTINCT device_id)::int AS devices
       FROM wordcircle_telemetry_daily
       WHERE day >= ?
       GROUP BY mode
       ORDER BY seconds DESC`,
			[since]
		)) as [Array<Record<string, unknown>>];

		const [byDay] = (await db.execute(
			`SELECT day::text AS day,
              SUM(seconds)::int AS seconds,
              SUM(rounds)::int AS rounds,
              COUNT(DISTINCT device_id)::int AS devices
       FROM wordcircle_telemetry_daily
       WHERE day >= ?
       GROUP BY day
       ORDER BY day ASC`,
			[since]
		)) as [Array<Record<string, unknown>>];

		const [totalsRows] = (await db.execute(
			`SELECT COALESCE(SUM(seconds),0)::int AS seconds,
              COALESCE(SUM(rounds),0)::int AS rounds,
              COALESCE(SUM(correct),0)::int AS correct,
              COALESCE(SUM(wrong),0)::int AS wrong,
              COUNT(DISTINCT device_id)::int AS devices
       FROM wordcircle_telemetry_daily
       WHERE day >= ?`,
			[since]
		)) as [Array<Record<string, unknown>>];
		const totals = totalsRows?.[0] ?? { seconds: 0, rounds: 0, correct: 0, wrong: 0, devices: 0 };

		const [usersRows] = (await db.execute(`SELECT COUNT(*)::int AS linked_users, COUNT(*) FILTER (WHERE is_admin)::int AS admins FROM wordcircle_telegram_links`)) as [Array<Record<string, unknown>>];
		const users = usersRows?.[0] ?? { linked_users: 0, admins: 0 };
		const [streakRows] = (await db.execute(`SELECT COUNT(*)::int AS devices, COALESCE(AVG(streak_count),0)::real AS avg_streak, COALESCE(MAX(streak_count),0)::int AS max_streak, COALESCE(SUM(embers),0)::int AS embers FROM wordcircle_streak_devices`)) as [Array<Record<string, unknown>>];
		const streaks = streakRows?.[0] ?? { devices: 0, avg_streak: 0, max_streak: 0, embers: 0 };
		const [progressRows] = (await db.execute(`SELECT COUNT(*)::int AS snapshots, COALESCE(AVG(revision),0)::real AS avg_revision FROM wordcircle_progress_snapshots`)) as [Array<Record<string, unknown>>];
		const progress = progressRows?.[0] ?? { snapshots: 0, avg_revision: 0 };

		return respond(res, 200, { ok: true, since, days, totals, byMode, byDay, users, streaks, progress });
	} catch (error) {
		return respond(res, 503, { ok: false, error: error instanceof Error ? error.message : 'stats_unavailable' });
	}
}
