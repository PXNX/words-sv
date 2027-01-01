import { afterEach, describe, expect, it, vi } from 'vitest';
import { responseCapture } from './support/api';

const { isAdminDevice, execute } = vi.hoisted(() => ({
  isAdminDevice: vi.fn(),
  execute: vi.fn(async () => [[]]),
}));
vi.mock('../server/stats/adminAuth.js', () => ({ isAdminDevice }));
vi.mock('../server/_lib/database.js', () => ({ getDatabase: () => ({ execute }) }));

const statsSummary = (await import('../server/stats/summary.js')).default;
const deviceId = 'device-0123456789abcdef';

async function call(body: unknown, method = 'POST') {
  const res = responseCapture();
  await statsSummary({ method, body } as never, res as never);
  return { status: res.result.statusCode, body: res.result.body as Record<string, unknown> };
}

afterEach(() => {
  isAdminDevice.mockReset();
  execute.mockReset();
  execute.mockImplementation(async () => [[]]);
});

describe('admin summary auth gate', () => {
  it('only accepts POST', async () => {
    expect((await call({}, 'GET')).status).toBe(405);
  });

  it('refuses missing or malformed device ids without checking or querying', async () => {
    expect((await call({})).status).toBe(403);
    expect((await call({ deviceId: 'short' })).status).toBe(403);
    expect(isAdminDevice).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
  });

  it('refuses devices that are not admins before touching the database', async () => {
    isAdminDevice.mockResolvedValue(false);
    expect(await call({ deviceId })).toEqual({ status: 403, body: { ok: false, error: 'forbidden' } });
    expect(execute).not.toHaveBeenCalled();
  });

  it('returns the summary only for an admin device', async () => {
    isAdminDevice.mockResolvedValue(true);
    const answer = await call({ deviceId, days: 7 });
    expect(answer.status).toBe(200);
    expect(answer.body).toMatchObject({ ok: true, days: 7 });
    expect(execute).toHaveBeenCalled();
  });
});
