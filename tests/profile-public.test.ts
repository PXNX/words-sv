import { describe, expect, it } from 'vitest';
import { cleanPublicProfile, createPublicProfileEndpoint } from '../server/profile/public.js';
import { responseCapture } from './support/api';

function fakeDatabase(linkedUser: number | null = 42) {
  const rows = new Map<number, { code: string; name: string; avatar: string; levels: string; streak: number }>();
  return {
    rows,
    // SQL parameters are positional and untyped, like the Database interface they stand in for.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async execute(sql: string, params: any[] = []) {
      if (/^(CREATE|ALTER)/u.test(sql)) return [{}];
      if (sql.startsWith('SELECT telegram_user_id FROM wordcircle_telegram_links'))
        return [linkedUser ? [{ telegram_user_id: linkedUser }] : []];
      if (sql.startsWith('SELECT code FROM wordcircle_public_profiles'))
        return [rows.has(params[0]) ? [{ code: rows.get(params[0])!.code }] : []];
      if (sql.startsWith('INSERT INTO wordcircle_public_profiles')) {
        rows.set(params[0], {
          code: rows.get(params[0])?.code ?? params[1],
          name: params[2],
          avatar: params[3],
          levels: params[4],
          streak: params[5],
        });
        return [[{ code: rows.get(params[0])!.code }]];
      }
      if (sql.startsWith('SELECT name, avatar, levels, streak')) {
        const row = [...rows.values()].find((entry) => entry.code === params[0]);
        return [row ? [{ ...row, updated_at: '2026-12-07' }] : []];
      }
      if (sql.startsWith('DELETE FROM wordcircle_public_profiles')) {
        rows.delete(params[0]);
        return [{}];
      }
      throw new Error(`unexpected statement: ${sql}`);
    },
  };
}

const call = (
  database: ReturnType<typeof fakeDatabase>,
  req: { method: string; query?: Record<string, string>; body?: unknown },
) => {
  const res = responseCapture();
  return createPublicProfileEndpoint({ databaseProvider: () => database as never })({ ...req }, res as never).then(
    () => res.result.body as Record<string, unknown>,
  );
};

const profile = {
  name: 'Alex',
  avatar: { hair: 'short' },
  levels: [
    { code: 'de', level: 'a2' },
    { code: 'en', level: null },
  ],
  streak: 12,
};
const deviceId = 'device-0123456789abcdef';

describe('public profile', () => {
  it('publishes nothing before the device is linked to a Telegram account', async () => {
    const database = fakeDatabase(null);
    expect(await call(database, { method: 'POST', body: { deviceId, action: 'publish', profile } })).toEqual({
      ok: true,
      linked: false,
    });
    expect(database.rows.size).toBe(0);
  });

  it('publishes under a share code and reads it back without the Telegram id', async () => {
    const database = fakeDatabase();
    const published = await call(database, { method: 'POST', body: { deviceId, action: 'publish', profile } });
    expect(published.ok).toBe(true);
    expect(published.code).toMatch(/^[a-zA-Z0-9_-]{8,16}$/u);
    const read = await call(database, { method: 'GET', query: { code: published.code as string } });
    expect(read).toMatchObject({
      ok: true,
      profile: {
        name: 'Alex',
        avatar: { hair: 'short' },
        levels: [
          { code: 'de', level: 'a2' },
          { code: 'en', level: null },
        ],
        streak: 12,
      },
    });
    expect(JSON.stringify(read)).not.toContain('42');
    // Publishing again keeps the same code and updates the content.
    const again = await call(database, {
      method: 'POST',
      body: { deviceId, action: 'publish', profile: { ...profile, name: 'Alexa' } },
    });
    expect(again.code).toBe(published.code);
    const reread = await call(database, { method: 'GET', query: { code: published.code as string } });
    expect((reread.profile as { name: string }).name).toBe('Alexa');
  });

  it('unpublishes, and answers unknown or invalid codes', async () => {
    const database = fakeDatabase();
    const published = await call(database, { method: 'POST', body: { deviceId, action: 'publish', profile } });
    expect(await call(database, { method: 'POST', body: { deviceId, action: 'unpublish' } })).toMatchObject({
      ok: true,
      code: null,
    });
    expect(await call(database, { method: 'GET', query: { code: published.code as string } })).toMatchObject({
      ok: false,
      error: 'not_found',
    });
    expect(await call(database, { method: 'GET', query: { code: 'x' } })).toMatchObject({
      ok: false,
      error: 'invalid_code',
    });
  });

  it('cleans and bounds what is published', () => {
    expect(cleanPublicProfile(null)).toBeNull();
    expect(cleanPublicProfile({ name: '  ' })).toBeNull();
    expect(
      cleanPublicProfile({
        name: 'x'.repeat(100),
        levels: [{ code: 'de', level: 'z9' }, { code: 'toolong' }],
        streak: -4,
      }),
    ).toEqual({ name: 'x'.repeat(40), avatar: '{}', levels: [{ code: 'de', level: null }], streak: 0 });
  });
});
