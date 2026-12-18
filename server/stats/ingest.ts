import { isMethod, readJson, respond } from '../_lib/http.js';
import { getDatabase } from '../_lib/database.js';
import { telegramMock } from '../_lib/telegram.js';
import type { ApiRequest, ApiResponse } from '../_lib/http.js';

const validDeviceId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-zA-Z0-9_-]{16,64}$/.test(value);
const DAY_MS = 24 * 60 * 60 * 1000;
// A real calendar day within the client's 45-day window (one day of slack for time zones).
const validDay = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) return false;
  const now = Date.now();
  return time >= now - 46 * DAY_MS && time <= now + DAY_MS;
};
// Usage rows are deleted after 13 months (the privacy page promises it); pruned at most once a day.
const RETENTION_DAYS = 400;
let lastPruneAt = 0;
const validMode = (value: unknown): value is string => typeof value === 'string' && /^[a-z_]{2,32}$/.test(value);
const num = (value: unknown, max: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(max, Math.round(value))) : 0;

type TelemetryEvent = { day: string; mode: string; seconds: number; rounds: number; correct: number; wrong: number };

function parseEvents(value: unknown): TelemetryEvent[] {
  if (!Array.isArray(value)) return [];
  const out: TelemetryEvent[] = [];
  for (const item of value.slice(0, 200)) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    if (!validDay(e.day) || !validMode(e.mode)) continue;
    out.push({
      day: e.day,
      mode: e.mode,
      seconds: num(e.seconds, 24 * 60 * 60),
      rounds: num(e.rounds, 100000),
      correct: num(e.correct, 100000),
      wrong: num(e.wrong, 100000),
    });
  }
  return out;
}

export default async function statsIngest(req: ApiRequest, res: ApiResponse) {
  if (!isMethod(req, 'POST')) return respond(res, 405, { ok: false, error: 'method_not_allowed' });
  try {
    const body = await readJson(req);
    if (!validDeviceId(body.deviceId)) return respond(res, 400, { ok: false, error: 'invalid_request' });
    const events = parseEvents(body.events);
    if (events.length === 0) return respond(res, 200, { ok: true, stored: 0 });
    if (telegramMock()) return respond(res, 200, { ok: true, stored: events.length, mock: true });
    const db = getDatabase();
    // Events are absolute day totals from the device, so keeping the larger value makes a retried
    // or repeated flush harmless instead of counting the same answers again.
    for (const e of events) {
      await db.execute(
        `INSERT INTO wordcircle_telemetry_daily (device_id, day, mode, seconds, rounds, correct, wrong, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, now())
         ON CONFLICT (device_id, day, mode) DO UPDATE SET
           seconds = GREATEST(wordcircle_telemetry_daily.seconds, EXCLUDED.seconds),
           rounds = GREATEST(wordcircle_telemetry_daily.rounds, EXCLUDED.rounds),
           correct = GREATEST(wordcircle_telemetry_daily.correct, EXCLUDED.correct),
           wrong = GREATEST(wordcircle_telemetry_daily.wrong, EXCLUDED.wrong),
           updated_at = now()`,
        [body.deviceId, e.day, e.mode, e.seconds, e.rounds, e.correct, e.wrong],
      );
    }
    if (Date.now() - lastPruneAt > DAY_MS) {
      lastPruneAt = Date.now();
      const cutoff = new Date(Date.now() - RETENTION_DAYS * DAY_MS).toISOString().slice(0, 10);
      await db.execute('DELETE FROM wordcircle_telemetry_daily WHERE day < ?', [cutoff]);
    }
    return respond(res, 200, { ok: true, stored: events.length });
  } catch (error) {
    console.error('stats ingest failed', error);
    return respond(res, 503, { ok: false, error: 'telemetry_unavailable' });
  }
}
