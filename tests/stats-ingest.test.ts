import { afterEach, describe, expect, it, vi } from 'vitest';
import { responseCapture } from './support/api';

// The endpoint opens the real database only on the storing path; the test watches what it writes.
const execute = vi.hoisted(() => vi.fn(async (_sql: string, _params?: unknown[]) => [{}]));
vi.mock('../server/_lib/database.js', () => ({ getDatabase: () => ({ execute }) }));

import statsIngest from '../server/stats/ingest.js';

const deviceId = 'device-0123456789abcdef';
const event = (overrides: Record<string, unknown> = {}) => ({
  day: '2026-12-07',
  mode: 'vocab',
  seconds: 61.4,
  rounds: 2,
  correct: 1,
  wrong: 1,
  ...overrides,
});

async function call(req: { method: string; body?: unknown }) {
  const res = responseCapture();
  await statsIngest(req as never, res as never);
  return { status: res.result.statusCode, body: res.result.body as Record<string, unknown> };
}

afterEach(() => {
  execute.mockClear();
  vi.unstubAllEnvs();
});

describe('telemetry ingest', () => {
  it('only accepts POST', async () => {
    expect((await call({ method: 'GET' })).status).toBe(405);
  });

  it('needs a device id', async () => {
    expect((await call({ method: 'POST', body: {} })).status).toBe(400);
    expect((await call({ method: 'POST', body: { deviceId: 'short' } })).status).toBe(400);
  });

  it('stores nothing without usable events', async () => {
    expect(await call({ method: 'POST', body: { deviceId, events: [{ day: 'yesterday', mode: 'vocab' }] } })).toEqual({
      status: 200,
      body: { ok: true, stored: 0 },
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it('writes the events, clamped and rounded', async () => {
    const answer = await call({
      method: 'POST',
      body: { deviceId, events: [event(), event({ mode: 'pairs', seconds: -5, rounds: 1e9, correct: 1.6 })] },
    });
    expect(answer).toEqual({ status: 200, body: { ok: true, stored: 2 } });
    const inserts = execute.mock.calls.filter(([sql]) => sql.includes('INSERT'));
    expect(inserts).toHaveLength(2);
    expect(inserts[0]![1]).toEqual([deviceId, '2026-12-07', 'vocab', 61, 2, 1, 1]);
    expect(inserts[1]![1]).toEqual([deviceId, '2026-12-07', 'pairs', 0, 100000, 2, 1]);
    // Rows older than the 13-month retention are pruned, at most once a day.
    expect(execute.mock.calls.filter(([sql]) => sql.startsWith('DELETE'))).toHaveLength(1);
  });

  it('keeps the mock server database-free', async () => {
    vi.stubEnv('TELEGRAM_MOCK', '1');
    expect(await call({ method: 'POST', body: { deviceId, events: [event()] } })).toEqual({
      status: 200,
      body: { ok: true, stored: 1, mock: true },
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it('answers a fixed code without the database error when the database fails', async () => {
    execute.mockRejectedValueOnce(new Error('down'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await call({ method: 'POST', body: { deviceId, events: [event()] } })).toEqual({
      status: 503,
      body: { ok: false, error: 'telemetry_unavailable' },
    });
  });
});
