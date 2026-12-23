import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import {
  addEmbers,
  bridgeAuthorized,
  parseStartPayload,
  verifyInitData,
  sendTelegram,
  telegramDatabaseProvider,
  telegramMock,
} from '../server/_lib/telegram.js';
import { getMockDatabase, mockDatabase, type MockDatabase, type MockSentMessage } from '../server/_lib/mockDatabase.js';
import { createStartEndpoint } from '../server/telegram/start.js';
import { createDeviceEndpoint } from '../server/telegram/device.js';
import { cleanInviteCard, createInviteEndpoint } from '../server/telegram/invite.js';
import { createRemindersEndpoint } from '../server/cron/reminders.js';
import { responseCapture } from './support/api';

const secret = 'bridge-secret-for-tests-0123456789';
async function start(db: MockDatabase, body: Record<string, unknown>, sent: MockSentMessage[] = []) {
  process.env.TELEGRAM_BRIDGE_SECRET = secret;
  const res = responseCapture();
  await createStartEndpoint({
    databaseProvider: () => db,
    telegramSender: async (...args) => {
      sent.push(args);
    },
  })({ method: 'POST', headers: { authorization: `Bearer ${secret}` }, body }, res);
  return res.result;
}

describe('telegram helpers', () => {
  it('reads reminder and invite start payloads only', () => {
    expect(parseStartPayload('r_abcdefgh1234')).toEqual({ kind: 'reminders', code: 'abcdefgh1234' });
    expect(parseStartPayload('i_abcdefgh1234')).toEqual({ kind: 'invite', code: 'abcdefgh1234' });
    expect(parseStartPayload('l_abcdefgh1234')).toEqual({ kind: 'login', code: 'abcdefgh1234' });
    expect(parseStartPayload('g_abcdefgh1234')).toEqual({ kind: 'gift', code: 'abcdefgh1234' });
    expect(parseStartPayload('donate')).toBeNull();
    expect(parseStartPayload('i_short')).toBeNull();
  });

  it('forges a freeze from a full set of embers and carries the rest', () => {
    expect(addEmbers(1, 0, 2)).toEqual({ embers: 3, freezes: 0 });
    expect(addEmbers(6, 0, 2)).toEqual({ embers: 1, freezes: 1 });
    expect(addEmbers(6, 2, 2)).toEqual({ embers: 7, freezes: 2 });
  });

  it('checks the bridge secret', () => {
    expect(bridgeAuthorized(`Bearer ${secret}`, secret)).toBe(true);
    expect(bridgeAuthorized('Bearer nope', secret)).toBe(false);
    expect(bridgeAuthorized(`Bearer ${secret}`, '')).toBe(false);
  });
});

describe('telegram start bridge', () => {
  it('rejects calls without the bridge secret', async () => {
    const res = responseCapture();
    await createStartEndpoint({ databaseProvider: () => mockDatabase() })(
      { method: 'POST', headers: {}, body: {} },
      res,
    );
    expect(res.result.statusCode).toBe(401);
  });

  it('turns on reminders with a one-time code', async () => {
    const db = mockDatabase({
      links: [
        { device_id: 'device-a', invite_code: 'inviteA', link_code: 'linkcode1234', link_code_created_at: new Date() },
      ],
    });
    expect((await start(db, { payload: 'r_linkcode1234', userId: 11, chatId: 11 })).body.result).toBe('reminders_on');
    expect(db.links[0]).toMatchObject({ chat_id: 11, telegram_user_id: 11, reminders: 1, link_code: null });
    expect((await start(db, { payload: 'r_linkcode1234', userId: 11, chatId: 11 })).body.result).toBe('expired');
  });

  it('signs a device in with a one-time code, without turning reminders on', async () => {
    const db = mockDatabase({
      links: [
        {
          device_id: 'device-a',
          invite_code: 'inviteA',
          link_code: 'logincode123',
          link_code_created_at: new Date(),
          reminders: 0,
        },
      ],
    });
    expect((await start(db, { payload: 'l_logincode123', userId: 11, chatId: 11 })).body.result).toBe('signed_in');
    expect(db.links[0]).toMatchObject({ chat_id: 11, telegram_user_id: 11, reminders: 0, link_code: null });
    expect((await start(db, { payload: 'l_logincode123', userId: 11, chatId: 11 })).body.result).toBe('expired');
  });

  it('refuses one-time codes older than 15 minutes, and codes made before they were dated', async () => {
    const old = new Date(Date.now() - 16 * 60 * 1000);
    const db = mockDatabase({
      links: [
        { device_id: 'device-a', invite_code: 'inviteA', link_code: 'logincode123', link_code_created_at: old },
        { device_id: 'device-b', invite_code: 'inviteB', link_code: 'remindcode12', link_code_created_at: old },
        { device_id: 'device-c', invite_code: 'inviteC', link_code: 'undatedcode1' },
      ],
    });
    expect((await start(db, { payload: 'l_logincode123', userId: 11, chatId: 11 })).body.result).toBe('expired');
    expect((await start(db, { payload: 'r_remindcode12', userId: 11, chatId: 11 })).body.result).toBe('expired');
    expect((await start(db, { payload: 'l_undatedcode1', userId: 11, chatId: 11 })).body.result).toBe('expired');
    expect(db.links.every((link) => link.telegram_user_id == null)).toBe(true);
  });

  it('dates the one-time code the device endpoint hands out', async () => {
    const db = mockDatabase();
    const res = responseCapture();
    await createDeviceEndpoint({ databaseProvider: () => db })(
      { method: 'POST', headers: {}, body: { deviceId: 'device-a-0000000000000', timeZone: 'UTC', action: 'signin' } },
      res,
    );
    const code = String(res.result.body.connectUrl).split('start=l_')[1];
    expect(db.links[0]).toMatchObject({ link_code: code });
    expect(db.links[0]!.link_code_created_at).toBeInstanceOf(Date);
    expect((await start(db, { payload: `l_${code}`, userId: 11, chatId: 11 })).body.result).toBe('signed_in');
  });

  it('says so in Telegram when the tenth friend joins', async () => {
    const db = mockDatabase({
      devices: { 'device-a': { embers: 0, freezes: 2, qualified_days: 0, locale: 'en' } },
      links: [{ device_id: 'device-a', invite_code: 'inviteCodeB1', chat_id: 11, telegram_user_id: 11 }],
    });
    const sent: MockSentMessage[] = [];
    for (let userId = 100; userId < 111; userId += 1)
      await start(db, { payload: 'i_inviteCodeB1', userId, chatId: userId }, sent);
    // Eleven thanks, a Pro reward at five and ten, and the cosmetic milestone at ten.
    expect(sent).toHaveLength(14);
    expect(sent.some((message) => message[1].includes('10 friends'))).toBe(true);
    expect(sent.filter((message) => message[1].includes('Pro'))).toHaveLength(2);
    expect(db.pro[11]!.getTime()).toBeGreaterThan(Date.now());
  });

  it('redeems a bought Pro gift once for the friend who opens it', async () => {
    const db = mockDatabase({ gifts: [{ code: 'giftCode1234', sender_user_id: 11, days: 30, redeemed_by: null }] });
    expect((await start(db, { payload: 'g_giftCode1234', userId: 11, chatId: 11 })).body.result).toBe('own_gift');
    expect((await start(db, { payload: 'g_giftCode1234', userId: 21, chatId: 21 })).body.result).toBe('gifted');
    expect(db.pro[21]!.getTime()).toBeGreaterThan(Date.now());
    expect((await start(db, { payload: 'g_giftCode1234', userId: 22, chatId: 22 })).body.result).toBe('gift_used');
    expect((await start(db, { payload: 'g_unknownCode1', userId: 23, chatId: 23 })).body.result).toBe('gift_used');
  });

  it('gives a gift to only one of two friends who open it at the same time', async () => {
    const db = mockDatabase({ gifts: [{ code: 'giftCode1234', sender_user_id: 11, days: 30, redeemed_by: null }] });
    // Both read the gift as still open before either claims it.
    const execute = db.execute;
    const waiting: Array<() => void> = [];
    db.execute = async (sql, params) => {
      const result = await execute(sql, params);
      if (!sql.startsWith('SELECT code, sender_user_id')) return result;
      // A copy, as a real database answers: the other request's claim must not show up in it.
      const rows = (result as [Array<Record<string, unknown>>])[0].map((row) => ({ ...row }));
      await new Promise<void>((resolve) => {
        waiting.push(resolve);
        if (waiting.length === 2) for (const release of waiting) release();
      });
      return [rows];
    };
    const results = await Promise.all([
      start(db, { payload: 'g_giftCode1234', userId: 21, chatId: 21 }),
      start(db, { payload: 'g_giftCode1234', userId: 22, chatId: 22 }),
    ]);
    expect(results.map((result) => result.body.result).sort()).toEqual(['gift_used', 'gifted']);
    expect(Object.keys(db.pro)).toHaveLength(1);
  });

  it('pays embers for every new player, once per player, without a limit', async () => {
    const db = mockDatabase({
      devices: { 'device-a': { embers: 5, freezes: 0, qualified_days: 5, locale: 'de' } },
      links: [{ device_id: 'device-a', invite_code: 'inviteCodeA1', chat_id: 11, telegram_user_id: 11 }],
    });
    const sent: MockSentMessage[] = [];
    for (const userId of [21, 22, 23, 24, 25])
      expect((await start(db, { payload: 'i_inviteCodeA1', userId, chatId: userId }, sent)).body.result).toBe(
        'invited',
      );
    // Every friend gets a few days of Pro to start with.
    for (const userId of [21, 22, 23, 24, 25]) expect(db.pro[userId]!.getTime()).toBeGreaterThan(Date.now());
    // 5 + 5 × 2 = 15 embers: two freezes forged, the last ember stays.
    expect(db.devices['device-a']).toMatchObject({ embers: 1, freezes: 2, invite_freezes: 2 });
    // Five thanks plus the fifth friend's Pro reward.
    expect(sent).toHaveLength(6);
    expect(sent[0]![0]).toBe(11);
    expect(sent[5]![1]).toContain('Pro');
    expect((await start(db, { payload: 'i_inviteCodeA1', userId: 21, chatId: 21 })).body.result).toBe('known');
    expect((await start(db, { payload: 'i_inviteCodeA1', userId: 11, chatId: 11 })).body.result).toBe('own_invite');
    expect((await start(db, { payload: 'i_unknownCode1', userId: 30, chatId: 30 })).body.result).toBe('unknown');
  });
});

describe('telegram streak reminders', () => {
  it('messages a linked player once, two hours before their streak expires', async () => {
    process.env.CRON_SECRET ??= 'cron-secret-for-tests-0123456789abcdef';
    const db = mockDatabase({
      devices: {
        'device-a': {
          timezone: 'UTC',
          locale: 'en',
          day_key: '2026-10-27',
          last_qualified_day: '2026-10-26',
          current_qualified: 0,
          streak_count: 4,
        },
      },
      links: [{ device_id: 'device-a', invite_code: 'inviteCodeA1', chat_id: 11, reminders: 1 }],
    });
    const sent: MockSentMessage[] = [];
    const run = async (iso: string) => {
      const res = responseCapture();
      await createRemindersEndpoint({
        databaseProvider: () => db,
        telegramSender: async (...args) => {
          sent.push(args);
        },
        now: () => new Date(iso),
      })({ method: 'POST', headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }, res);
      return res.result.body;
    };
    expect((await run('2026-10-27T20:30:00Z')).telegram).toEqual({ attempted: 0, delivered: 0 });
    expect((await run('2026-10-27T22:30:00Z')).telegram).toEqual({ attempted: 1, delivered: 1 });
    expect(sent[0]![0]).toBe(11);
    expect(sent[0]![1]).toContain('91 minutes remain');
    expect((await run('2026-10-27T23:30:00Z')).telegram).toEqual({ attempted: 0, delivered: 0 });
  });
});

describe('telegram mini app', () => {
  const token = '123456:test-bot-token';
  function signed(fields: Record<string, string>, botToken = token) {
    const params = new URLSearchParams(fields);
    const checkString = [...params.entries()]
      .map(([key, value]) => `${key}=${value}`)
      .sort()
      .join('\n');
    const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
    params.set('hash', createHmac('sha256', secret).update(checkString).digest('hex'));
    return params.toString();
  }
  const now = Date.UTC(2026, 9, 27, 12);
  const authDate = String(now / 1000 - 60);
  const user = JSON.stringify({ id: 42, first_name: 'Anna', language_code: 'de', allows_write_to_pm: true });

  it('accepts launch data signed with the bot token', () => {
    expect(verifyInitData(signed({ auth_date: authDate, user, query_id: 'AAA' }), token, now)).toMatchObject({
      id: 42,
      first_name: 'Anna',
    });
  });

  it('rejects forged, tampered and stale launch data', () => {
    expect(verifyInitData(signed({ auth_date: authDate, user }, '999:other-bot'), token, now)).toBeNull();
    expect(verifyInitData(signed({ auth_date: authDate, user }).replace('Anna', 'Eve'), token, now)).toBeNull();
    expect(verifyInitData(signed({ auth_date: String(now / 1000 - 3 * 24 * 60 * 60), user }), token, now)).toBeNull();
    expect(verifyInitData('user=%7B%22id%22%3A42%7D', token, now)).toBeNull();
    expect(verifyInitData(`hash=${encodeURIComponent('ä'.repeat(64))}`, token, now)).toBeNull();
    expect(verifyInitData(signed({ auth_date: authDate, user }), '', now)).toBeNull();
  });

  describe('linking a device', () => {
    const deviceId = 'device-a-0000000000000';
    const fresh = () => String(Math.floor(Date.now() / 1000) - 60);
    async function miniapp(db: MockDatabase, initData: string, extra: Record<string, unknown> = {}) {
      const res = responseCapture();
      await createDeviceEndpoint({ databaseProvider: () => db })(
        { method: 'POST', headers: {}, body: { deviceId, timeZone: 'UTC', action: 'miniapp', initData, ...extra } },
        res,
      );
      return res.result;
    }
    afterEach(() => {
      delete process.env.TELEGRAM_BOT_TOKEN;
    });

    it('does not move a device linked to another account over without relink', async () => {
      process.env.TELEGRAM_BOT_TOKEN = token;
      const db = mockDatabase({
        links: [{ device_id: deviceId, invite_code: 'inviteA', telegram_user_id: 7, chat_id: 7 }],
      });
      const launch = signed({ auth_date: fresh(), user });
      expect(await miniapp(db, launch)).toMatchObject({ statusCode: 409, body: { error: 'linked_elsewhere' } });
      expect(db.links[0]).toMatchObject({ telegram_user_id: 7, chat_id: 7 });
      expect(await miniapp(db, launch, { relink: 'yes' })).toMatchObject({ statusCode: 409 });
      expect(await miniapp(db, launch, { relink: true })).toMatchObject({ statusCode: 200, body: { linked: true } });
      expect(db.links[0]).toMatchObject({ telegram_user_id: 42, chat_id: 42 });
      // The same account again is no move at all.
      expect(await miniapp(db, launch)).toMatchObject({ statusCode: 200, body: { linked: true } });
    });

    it('links an unlinked device, but only with launch data from the last hour', async () => {
      process.env.TELEGRAM_BOT_TOKEN = token;
      const db = mockDatabase();
      const stale = String(Math.floor(Date.now() / 1000) - 2 * 60 * 60);
      expect(await miniapp(db, signed({ auth_date: stale, user }))).toMatchObject({ statusCode: 401 });
      expect(await miniapp(db, signed({ auth_date: fresh(), user }))).toMatchObject({ statusCode: 200 });
      expect(db.links[0]).toMatchObject({ telegram_user_id: 42 });
    });
  });
});

describe('telegram mock mode', () => {
  const mockDevice = 'dev-device-0000000000000000';
  afterEach(() => {
    delete process.env.TELEGRAM_MOCK;
  });

  it('trusts the user field without a signature when TELEGRAM_MOCK is set', () => {
    process.env.TELEGRAM_MOCK = '1';
    expect(verifyInitData('user=%7B%22id%22%3A42%2C%22first_name%22%3A%22Anna%22%7D')).toMatchObject({
      id: 42,
      first_name: 'Anna',
    });
    expect(verifyInitData('user=%7B%22id%22%3A42%7D', '', 0)).toMatchObject({ id: 42 });
    expect(verifyInitData('auth_date=1')).toBeNull();
  });

  it('refuses unsigned launch data without TELEGRAM_MOCK', () => {
    expect(verifyInitData('user=%7B%22id%22%3A42%7D')).toBeNull();
  });

  it('is ignored in production and next to a real database', () => {
    process.env.TELEGRAM_MOCK = '1';
    expect(telegramMock()).toBe(true);
    vi.stubEnv('NODE_ENV', 'production');
    expect(telegramMock()).toBe(false);
    expect(verifyInitData('user=%7B%22id%22%3A42%7D', '')).toBeNull();
    vi.unstubAllEnvs();
    vi.stubEnv('DATABASE_URL', 'postgres://db.example/words');
    expect(telegramMock()).toBe(false);
    expect(telegramDatabaseProvider()).not.toBe(getMockDatabase());
    vi.unstubAllEnvs();
  });

  it('serves the fake database from the telegram provider', () => {
    process.env.TELEGRAM_MOCK = '1';
    expect(telegramDatabaseProvider()).toBe(getMockDatabase());
    expect(mockDatabase().links).toEqual([]);
  });

  it('links the device straight away for signin and connect', async () => {
    process.env.TELEGRAM_MOCK = '1';
    const call = async (action: string) => {
      const res = responseCapture();
      await createDeviceEndpoint()(
        { method: 'POST', headers: {}, body: { deviceId: mockDevice, timeZone: 'UTC', locale: 'en', action } },
        res,
      );
      return res.result.body;
    };
    expect((await call('signin')).linked).toBe(true);
    expect((await call('connect')).reminders).toBe(true);
  });

  it('sends nothing through the bot in mock mode', async () => {
    process.env.TELEGRAM_MOCK = '1';
    const token = process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_BOT_TOKEN;
    try {
      await expect(sendTelegram(11, 'mock')).resolves.toBeUndefined();
    } finally {
      if (token) process.env.TELEGRAM_BOT_TOKEN = token;
    }
  });
});

describe('telegram invite card', () => {
  const deviceId = 'device-a-0000000000000';
  async function call(db: MockDatabase, req: Record<string, unknown>) {
    const res = responseCapture();
    await createInviteEndpoint({ databaseProvider: () => db })({ headers: {}, ...req } as never, res);
    return res.result;
  }

  it('shows who invites once they shared their link, and what the friend gets', async () => {
    const db = mockDatabase({ links: [{ device_id: deviceId, invite_code: 'inviteCodeA1' }] });
    expect((await call(db, { method: 'GET', query: { code: 'inviteCodeA1' } })).body).toMatchObject({
      ok: true,
      name: null,
      avatar: null,
      proDays: 3,
    });
    expect(
      (
        await call(db, {
          method: 'POST',
          body: { deviceId, name: '  Ana  ', avatar: { hairStyle: 'bob', skin: '#f1c7a5' } },
        })
      ).statusCode,
    ).toBe(200);
    const card = await call(db, { method: 'GET', query: { code: 'inviteCodeA1' } });
    expect(card.body).toMatchObject({ name: 'Ana', avatar: { hairStyle: 'bob', skin: '#f1c7a5' } });
    expect(String(card.body.startUrl)).toMatch(/\?start=i_inviteCodeA1$/);
    expect((await call(db, { method: 'GET', query: { code: 'unknownCode1' } })).statusCode).toBe(404);
    expect((await call(db, { method: 'GET', query: { code: '<bad>' } })).statusCode).toBe(400);
  });

  it('keeps only a short name and short string choices', () => {
    expect(cleanInviteCard('x'.repeat(80), { hairStyle: 'bob', bad: { nested: true }, 'no key': 'x' })).toEqual({
      name: 'x'.repeat(40),
      avatar: '{"hairStyle":"bob"}',
    });
    expect(cleanInviteCard('', [])).toEqual({ name: null, avatar: null });
  });
});
