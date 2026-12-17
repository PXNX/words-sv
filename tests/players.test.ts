import { describe, expect, it } from 'vitest';
import { cleanCard, createPlayersEndpoint } from '../server/profile/players.js';
import { playerId } from '../server/_lib/games.js';
import { tableKey } from '../server/_lib/scribbleGame.js';
import { mockDatabase } from '../server/_lib/mockDatabase.js';
import { responseCapture } from './support/api';

type Card = {
  telegram_user_id: number;
  code: string;
  name: string;
  avatar: string;
  achievements: string;
  levels: string;
  streak: number;
};

// Just enough of the tables for the endpoint: sessions, Scribble players, links, cards and friends.
function fakeDatabase() {
  const sessions = new Map<string, Record<string, unknown>>();
  const scribble: Array<{ chat_id: number; user_id: number; first_name: string; avatar: string | null }> = [];
  const links = new Map<string, number>();
  const cards = new Map<number, Card>();
  const friends: Array<{ user_id: number; friend_id: number; created_at: number }> = [];
  let clock = 0;
  const db = {
    sessions,
    scribble,
    links,
    cards,
    friends,
    // SQL parameters are positional and untyped, like the Database interface they stand in for.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async execute(sql: string, params: any[] = []) {
      const text = sql.replace(/\s+/g, ' ').trim();
      if (/^(CREATE|ALTER)/.test(text)) return [{}];
      if (text.startsWith('SELECT telegram_user_id, game, chat_id'))
        return [sessions.has(String(params[0])) ? [sessions.get(String(params[0]))] : []];
      if (text.startsWith('SELECT telegram_user_id FROM wordcircle_telegram_links'))
        return [links.has(String(params[0])) ? [{ telegram_user_id: links.get(String(params[0])) }] : []];
      if (text.startsWith('SELECT user_id, first_name, avatar FROM wordcircle_scribble_players'))
        return [scribble.filter((row) => row.chat_id === params[0])];
      if (text.startsWith('SELECT DISTINCT telegram_user_id AS user_id')) {
        const rows = [...sessions.values()].filter((row) =>
          text.includes('inline_message_id = ?')
            ? row.inline_message_id === params[0]
            : row.chat_id === params[0] && row.game === params[1],
        );
        return [rows.map((row) => ({ user_id: row.telegram_user_id, first_name: row.first_name }))];
      }
      if (text.startsWith('INSERT INTO wordcircle_player_cards (telegram_user_id, code, name, avatar, achievements')) {
        const [id, code, name, avatar, achievements, levels, streak] = params as [
          number,
          string,
          string,
          string,
          string,
          string,
          number,
        ];
        const old = cards.get(id);
        cards.set(id, { telegram_user_id: id, code: old?.code ?? code, name, avatar, achievements, levels, streak });
        return [{}];
      }
      if (text.startsWith('INSERT INTO wordcircle_player_cards (telegram_user_id, code, name, avatar)')) {
        const [id, code, name, avatar] = params as [number, string, string, string];
        if (!cards.has(id))
          cards.set(id, { telegram_user_id: id, code, name, avatar, achievements: '[]', levels: '[]', streak: 0 });
        return [{}];
      }
      if (text.startsWith('INSERT INTO wordcircle_player_cards (telegram_user_id, code)')) {
        const [id, code] = params as [number, string];
        if (!cards.has(id))
          cards.set(id, {
            telegram_user_id: id,
            code,
            name: '',
            avatar: '{}',
            achievements: '[]',
            levels: '[]',
            streak: 0,
          });
        return [{}];
      }
      if (text.startsWith('SELECT code FROM wordcircle_player_cards'))
        return [
          [...cards.values()]
            .filter((card) => card.telegram_user_id === params[0])
            .map((card) => ({ code: card.code })),
        ];
      if (text.startsWith('SELECT telegram_user_id, name, avatar FROM wordcircle_player_cards'))
        return [[...cards.values()].filter((card) => card.code === params[0])];
      if (text.startsWith('SELECT name, avatar, achievements'))
        return [cards.has(Number(params[0])) ? [cards.get(Number(params[0]))] : []];
      if (text.startsWith('SELECT 1 AS yes FROM wordcircle_friends'))
        return [friends.some((row) => row.user_id === params[0] && row.friend_id === params[1]) ? [{ yes: 1 }] : []];
      if (text.startsWith('SELECT COUNT(*) AS n FROM wordcircle_friends'))
        return [[{ n: friends.filter((row) => row.user_id === params[0]).length }]];
      if (text.startsWith('INSERT INTO wordcircle_friends')) {
        if (!friends.some((row) => row.user_id === params[0] && row.friend_id === params[1]))
          friends.push({ user_id: Number(params[0]), friend_id: Number(params[1]), created_at: ++clock });
        return [{}];
      }
      if (text.startsWith('DELETE FROM wordcircle_friends WHERE user_id = ? AND friend_id IN')) {
        const target = [...cards.values()].find((card) => card.code === params[1])?.telegram_user_id;
        friends.splice(
          0,
          friends.length,
          ...friends.filter((row) => !(row.user_id === params[0] && row.friend_id === target)),
        );
        return [{}];
      }
      if (text.startsWith('DELETE FROM wordcircle_friends WHERE user_id = ? AND friend_id = ?')) {
        friends.splice(
          0,
          friends.length,
          ...friends.filter((row) => !(row.user_id === params[0] && row.friend_id === params[1])),
        );
        return [{}];
      }
      if (text.startsWith('SELECT c.code')) {
        const mine = friends.filter((row) => row.user_id === params[0]).sort((a, b) => b.created_at - a.created_at);
        return [
          mine.map((row) => ({
            ...cards.get(row.friend_id),
            mutual: friends.some((back) => back.user_id === row.friend_id && back.friend_id === row.user_id),
          })),
        ];
      }
      throw new Error(`unexpected statement: ${text}`);
    },
  };
  return db;
}

const ANNA = 1001;
const BEN = 1002;
const STRANGER = 1003;
const CHAT = -100500;

function setup() {
  const db = fakeDatabase();
  const now = new Date();
  db.sessions.set('a'.repeat(32), {
    telegram_user_id: ANNA,
    first_name: 'Anna',
    game: 'scribble',
    chat_id: CHAT,
    message_id: 9,
    inline_message_id: null,
    created_at: now,
  });
  db.sessions.set('b'.repeat(32), {
    telegram_user_id: BEN,
    first_name: 'Ben',
    game: 'scribble',
    chat_id: CHAT,
    message_id: 9,
    inline_message_id: null,
    created_at: now,
  });
  db.scribble.push(
    { chat_id: tableKey(CHAT, null), user_id: ANNA, first_name: 'Anna', avatar: null },
    { chat_id: tableKey(CHAT, null), user_id: BEN, first_name: 'Ben', avatar: '{"hairStyle":"bun"}' },
  );
  db.links.set('device-anna-0000000000', ANNA);
  const endpoint = createPlayersEndpoint({ databaseProvider: () => db });
  const call = async (body: Record<string, unknown>) => {
    const res = responseCapture();
    await endpoint({ method: 'POST', headers: {}, body }, res);
    return res.result;
  };
  return { db, call };
}

describe('player cards', () => {
  it('cleans what the app sends', () => {
    const card = cleanCard({
      name: '  Anna  ',
      avatar: { hairStyle: 'bun', evil: { nested: true }, 'bad key': 'x' },
      achievements: ['streak_7', 'streak_7', 'DROP TABLE', 5],
      levels: [
        { code: 'de', level: 'b1' },
        { code: 'xx1', level: 'b1' },
        { code: 'en', level: 'z9' },
      ],
      streak: -4,
    });
    expect(card).toEqual({
      name: 'Anna',
      avatar: '{"hairStyle":"bun"}',
      achievements: '["streak_7"]',
      levels: '[{"code":"de","level":"b1"},{"code":"en","level":null}]',
      streak: 0,
    });
    expect(cleanCard(null)).toBeNull();
  });

  it('shows a tablemate their card and lets them add and remove a friend', async () => {
    const { db, call } = setup();
    expect(
      (
        await call({
          action: 'card',
          session: 'b'.repeat(32),
          card: {
            name: 'Benji',
            avatar: { hairStyle: 'afro' },
            achievements: ['streak_3'],
            levels: [{ code: 'de', level: 'a2' }],
            streak: 12,
          },
        })
      ).statusCode,
    ).toBe(200);

    const view = await call({ action: 'view', session: 'a'.repeat(32), player: playerId(BEN) });
    expect(view.statusCode).toBe(200);
    expect(view.body).toEqual({
      ok: true,
      friend: false,
      card: {
        name: 'Benji',
        avatar: { hairStyle: 'afro' },
        achievements: ['streak_3'],
        levels: [{ code: 'de', level: 'a2' }],
        streak: 12,
      },
    });

    expect((await call({ action: 'add', session: 'a'.repeat(32), player: playerId(BEN) })).body).toEqual({
      ok: true,
      friend: true,
    });
    expect((await call({ action: 'view', session: 'a'.repeat(32), player: playerId(BEN) })).body.friend).toBe(true);

    const list = await call({ action: 'friends', deviceId: 'device-anna-0000000000' });
    expect(list.body.friends).toEqual([
      expect.objectContaining({ name: 'Benji', streak: 12, mutual: false, code: db.cards.get(BEN)!.code }),
    ]);

    await call({ action: 'add', session: 'b'.repeat(32), player: playerId(ANNA) });
    expect((await call({ action: 'friends', deviceId: 'device-anna-0000000000' })).body.friends[0].mutual).toBe(true);

    expect(
      (await call({ action: 'unfriend', deviceId: 'device-anna-0000000000', code: db.cards.get(BEN)!.code }))
        .statusCode,
    ).toBe(200);
    expect((await call({ action: 'friends', deviceId: 'device-anna-0000000000' })).body.friends).toEqual([]);
  });

  it('falls back to the table name and look for a player without a card', async () => {
    const { call } = setup();
    const view = await call({ action: 'view', session: 'a'.repeat(32), player: playerId(BEN) });
    expect(view.body.card).toEqual({
      name: 'Ben',
      avatar: { hairStyle: 'bun' },
      achievements: [],
      levels: [],
      streak: 0,
    });
  });

  it('never reveals someone who is not at the table, nor the player themselves', async () => {
    const { call } = setup();
    expect((await call({ action: 'view', session: 'a'.repeat(32), player: playerId(STRANGER) })).statusCode).toBe(404);
    expect((await call({ action: 'view', session: 'a'.repeat(32), player: playerId(ANNA) })).statusCode).toBe(404);
    expect((await call({ action: 'add', session: 'a'.repeat(32), player: playerId(STRANGER) })).statusCode).toBe(404);
    expect((await call({ action: 'view', session: 'c'.repeat(32), player: playerId(BEN) })).statusCode).toBe(410);
  });

  it('keeps a card openable from an old table, but only a fresh session adds a friend', async () => {
    const { db, call } = setup();
    const old = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    db.sessions.get('a'.repeat(32))!.created_at = old;

    expect((await call({ action: 'view', session: 'a'.repeat(32), player: playerId(BEN) })).statusCode).toBe(200);
    expect((await call({ action: 'add', session: 'a'.repeat(32), player: playerId(BEN) })).statusCode).toBe(410);

    db.sessions.get('a'.repeat(32))!.created_at = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
    expect((await call({ action: 'view', session: 'a'.repeat(32), player: playerId(BEN) })).statusCode).toBe(410);
  });

  it('keeps no list for a device without a Telegram account', async () => {
    const { call } = setup();
    expect((await call({ action: 'friends', deviceId: 'device-nobody-00000000' })).body).toEqual({
      ok: true,
      linked: false,
      friends: [],
    });
    expect((await call({ action: 'card', deviceId: 'device-nobody-00000000', card: { name: 'X' } })).body).toEqual({
      ok: true,
      linked: false,
    });
    expect((await call({ action: 'view', session: 'a'.repeat(32) })).statusCode).toBe(400);
  });

  it('shares a friend link that makes both sides friends', async () => {
    const { db, call } = setup();
    db.links.set('device-ben-00000000000', BEN);
    await call({
      action: 'card',
      deviceId: 'device-anna-0000000000',
      card: { name: 'Anna', avatar: { hairStyle: 'bun' } },
    });
    const mine = await call({ action: 'code', deviceId: 'device-anna-0000000000' });
    expect(mine.body).toEqual({ ok: true, linked: true, code: expect.any(String) });
    const code = mine.body.code as string;
    expect(db.cards.get(ANNA)?.code).toBe(code);

    expect((await call({ action: 'friendView', code, deviceId: 'device-ben-00000000000' })).body).toEqual({
      ok: true,
      name: 'Anna',
      avatar: { hairStyle: 'bun' },
      linked: true,
      self: false,
      friend: false,
    });
    expect((await call({ action: 'friendAdd', code, deviceId: 'device-ben-00000000000' })).body).toEqual({
      ok: true,
      name: 'Anna',
      linked: true,
      self: false,
      friend: true,
    });
    expect(db.friends).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ user_id: BEN, friend_id: ANNA }),
        expect.objectContaining({ user_id: ANNA, friend_id: BEN }),
      ]),
    );
    expect((await call({ action: 'friendView', code, deviceId: 'device-ben-00000000000' })).body.friend).toBe(true);
    expect(
      (await call({ action: 'friendView', code: 'unknowncode1', deviceId: 'device-ben-00000000000' })).statusCode,
    ).toBe(404);
  });

  it('does not friend yourself, and needs a Telegram account to add', async () => {
    const { call } = setup();
    const code = (await call({ action: 'code', deviceId: 'device-anna-0000000000' })).body.code as string;
    expect((await call({ action: 'friendView', code, deviceId: 'device-anna-0000000000' })).body).toMatchObject({
      self: true,
      friend: false,
      linked: true,
    });
    expect((await call({ action: 'friendAdd', code, deviceId: 'device-anna-0000000000' })).body).toMatchObject({
      self: true,
      friend: false,
    });

    expect((await call({ action: 'code', deviceId: 'device-nobody-00000000' })).body).toEqual({
      ok: true,
      linked: false,
      code: null,
    });
    expect((await call({ action: 'friendView', code, deviceId: 'device-nobody-00000000' })).body).toMatchObject({
      linked: false,
      friend: false,
      self: false,
    });
    expect((await call({ action: 'friendAdd', code, deviceId: 'device-nobody-00000000' })).body).toMatchObject({
      linked: false,
      friend: false,
    });
  });

  it('runs on the in-memory mock database used by the local server', async () => {
    const db = mockDatabase({
      links: [{ device_id: 'device-anna-0000000000', telegram_user_id: ANNA, chat_id: 111 }],
      cards: [
        {
          telegram_user_id: BEN,
          code: 'friendcode1',
          name: 'Ben',
          avatar: '{}',
          achievements: '[]',
          levels: '[]',
          streak: 3,
        },
      ],
      friends: [{ user_id: ANNA, friend_id: BEN, created_at: 1 }],
    });
    const endpoint = createPlayersEndpoint({ databaseProvider: () => db });
    const call = async (body: Record<string, unknown>) => {
      const res = responseCapture();
      await endpoint({ method: 'POST', headers: {}, body }, res);
      return res.result;
    };

    expect((await call({ action: 'friends', deviceId: 'device-anna-0000000000' })).body.friends).toEqual([
      expect.objectContaining({ code: 'friendcode1', name: 'Ben', mutual: false }),
    ]);
    expect(
      (await call({ action: 'card', deviceId: 'device-anna-0000000000', card: { name: 'Anna', streak: 4 } })).body,
    ).toEqual({ ok: true, linked: true });
    expect(db.cards.find((entry) => entry.telegram_user_id === ANNA)).toMatchObject({ name: 'Anna', streak: 4 });
    const mine = await call({ action: 'code', deviceId: 'device-anna-0000000000' });
    expect(mine.body.code).toBe(db.cards.find((entry) => entry.telegram_user_id === ANNA)?.code);
    expect(
      (await call({ action: 'friendView', code: 'friendcode1', deviceId: 'device-anna-0000000000' })).body,
    ).toMatchObject({ name: 'Ben', friend: true, self: false, linked: true });
  });
});
