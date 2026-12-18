// An in-memory stand-in for the PostgreSQL tables the Telegram endpoints touch. Used by the tests
// and, when TELEGRAM_MOCK is set, by the server itself, so the login/link flow can run without a
// database or a bot.

import { LINK_CODE_TTL_MINUTES } from './telegram.js';

export type MockDevice = {
  embers?: number;
  freezes?: number;
  invite_freezes?: number;
  qualified_days?: number;
  locale?: string;
  timezone?: string;
  day_key?: string;
  last_qualified_day?: string;
  current_qualified?: number;
  streak_count?: number;
};
export type MockLink = {
  device_id: string;
  invite_code?: string;
  link_code?: string | null;
  link_code_created_at?: Date | null;
  chat_id?: number | null;
  telegram_user_id?: number | null;
  reminders?: number;
  last_reminded_day?: string | null;
  invite_name?: string | null;
  invite_avatar?: string | null;
};
export type MockInvite = { telegram_user_id: number; inviter_device_id: string };
export type MockGift = { code: string; sender_user_id: number; days: number; redeemed_by: number | null };
export type MockSnapshot = { telegram_user_id: number; revision: number; snapshot: string };
export type MockPublicProfile = {
  telegram_user_id: number;
  code: string;
  name: string;
  avatar: string;
  levels: string;
  streak: number;
};
export type MockPlayerCard = {
  telegram_user_id: number;
  code: string;
  name: string;
  avatar: string;
  achievements: string;
  levels: string;
  streak: number;
};
export type MockFriend = { user_id: number; friend_id: number; created_at: number };
export type MockGameSession = {
  id: string;
  telegram_user_id: number;
  first_name: string;
  game: string;
  chat_id: number | null;
  inline_message_id: string | null;
  created_at: Date;
};
export type MockSentMessage = [chatId: number, text: string, buttonUrl: string];

export type MockDatabase = {
  devices: Record<string, MockDevice>;
  links: MockLink[];
  invites: MockInvite[];
  gifts: MockGift[];
  pro: Record<number, Date>;
  snapshots: Record<number, MockSnapshot>;
  profiles: MockPublicProfile[];
  cards: MockPlayerCard[];
  friends: MockFriend[];
  gameSessions: MockGameSession[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  execute: (sql: string, params?: any[]) => Promise<unknown[]>;
};

/** A tiny in-memory stand-in for the few statements the Telegram endpoints run. */
export function mockDatabase({
  devices = {},
  links = [],
  invites = [],
  gifts = [],
  pro = {},
  snapshots = {},
  profiles = [],
  cards = [],
  friends = [],
  gameSessions = [],
}: {
  devices?: Record<string, MockDevice>;
  links?: MockLink[];
  invites?: MockInvite[];
  gifts?: MockGift[];
  pro?: Record<number, Date>;
  snapshots?: Record<number, MockSnapshot>;
  profiles?: MockPublicProfile[];
  cards?: MockPlayerCard[];
  friends?: MockFriend[];
  gameSessions?: MockGameSession[];
} = {}): MockDatabase {
  const db: MockDatabase = {
    devices,
    links,
    invites,
    gifts,
    pro,
    snapshots,
    profiles,
    cards,
    friends,
    gameSessions,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a stand-in for the pg driver, which takes any parameter values
    async execute(sql: string, params: any[] = []) {
      if (/^(CREATE|ALTER)/.test(sql)) return [{}];
      if (sql.startsWith('SELECT code, sender_user_id, days, redeemed_by FROM wordcircle_gifts'))
        return [[gifts.find((gift) => gift.code === params[0]) ?? null]];
      if (sql.startsWith('UPDATE wordcircle_gifts SET redeemed_by')) {
        const gift = gifts.find((entry) => entry.code === params[1] && entry.redeemed_by === null);
        if (gift) gift.redeemed_by = params[0] as number;
        return [{ affectedRows: gift ? 1 : 0 }];
      }
      if (sql.startsWith('INSERT INTO wordcircle_pro')) {
        const before = pro[params[0] as number];
        pro[params[0] as number] = before && before > params[1] ? before : params[1];
        return [{}];
      }
      if (sql.startsWith('SELECT code, days FROM wordcircle_gifts'))
        return [
          [
            gifts
              .filter((gift) => gift.sender_user_id === params[0] && gift.redeemed_by === null)
              .map((gift) => ({ code: gift.code, days: gift.days })),
          ],
        ];
      if (sql.startsWith('INSERT INTO wordcircle_streak_devices')) {
        const device = devices[params[0] as string];
        if (device) Object.assign(device, { timezone: params[1], locale: params[2] });
        else
          devices[params[0] as string] = {
            timezone: params[1] as string,
            locale: params[2] as string,
            day_key: params[3] as string,
          };
        return [{}];
      }
      if (sql.startsWith('INSERT INTO wordcircle_telegram_links')) {
        if (!links.some((entry) => entry.device_id === params[0]))
          links.push({ device_id: params[0] as string, invite_code: params[1] as string });
        return [{}];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET chat_id = CASE WHEN')) {
        // miniapp: chat_id is set for the user, kept when already theirs, cleared otherwise; a device
        // linked to someone else is only taken over with `relink`
        const link = links.find(
          (entry) =>
            entry.device_id === params[4] &&
            (entry.telegram_user_id == null || entry.telegram_user_id === params[5] || params[6] === 1),
        );
        if (link) {
          link.chat_id = params[0] === 1 ? params[1] : link.telegram_user_id === params[2] ? link.chat_id : null;
          link.telegram_user_id = params[3];
        }
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET chat_id') && sql.includes('WHERE device_id')) {
        // mock mode signin/connect: the chat is linked straight away, no one-time code
        const link = links.find((entry) => entry.device_id === params[2]);
        if (link)
          Object.assign(
            link,
            { chat_id: params[0], telegram_user_id: params[1], link_code: null },
            sql.includes('reminders = 1') ? { reminders: 1 } : {},
          );
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET chat_id')) {
        // a /start with a one-time code: only a code made within the last LINK_CODE_TTL_MINUTES counts
        const link = links.find(
          (entry) =>
            entry.link_code === params[2] &&
            entry.link_code_created_at != null &&
            Date.now() - entry.link_code_created_at.getTime() < LINK_CODE_TTL_MINUTES * 60 * 1000,
        );
        if (link)
          Object.assign(
            link,
            { chat_id: params[0], telegram_user_id: params[1], link_code: null },
            sql.includes('reminders = 1') ? { reminders: 1 } : {},
          );
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET link_code')) {
        const link = links.find((entry) => entry.device_id === params[1]);
        if (link) Object.assign(link, { link_code: params[0] as string | null, link_code_created_at: new Date() });
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET reminders = 1')) {
        const link = links.find((entry) => entry.device_id === params[0] && entry.chat_id != null);
        if (link) {
          link.reminders = 1;
          link.link_code = null;
        }
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET reminders = 0')) {
        const link = links.find((entry) => entry.device_id === params[0]);
        if (link) link.reminders = 0;
        return [{}];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET telegram_user_id = NULL')) {
        const link = links.find((entry) => entry.device_id === params[0]);
        if (link) Object.assign(link, { telegram_user_id: null, chat_id: null, reminders: 0, link_code: null });
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET invite_name')) {
        const link = links.find((entry) => entry.device_id === params[2]);
        if (link)
          Object.assign(link, { invite_name: params[0] as string | null, invite_avatar: params[1] as string | null });
        return [{ affectedRows: link ? 1 : 0 }];
      }
      if (sql.includes('FROM wordcircle_telegram_links WHERE invite_code'))
        return [links.filter((entry) => entry.invite_code === params[0])];
      if (sql.includes('FROM wordcircle_telegram_links WHERE telegram_user_id'))
        return [links.filter((entry) => entry.telegram_user_id === params[0])];
      if (sql.startsWith('SELECT telegram_user_id FROM wordcircle_telegram_links WHERE device_id'))
        return [links.filter((entry) => entry.device_id === params[0])];
      if (
        sql.startsWith(
          'SELECT invite_code, chat_id, telegram_user_id, reminders FROM wordcircle_telegram_links WHERE device_id',
        )
      )
        return [links.filter((entry) => entry.device_id === params[0])];
      if (sql.startsWith('INSERT INTO wordcircle_telegram_invites')) {
        if (invites.some((entry) => entry.telegram_user_id === params[0]))
          throw Object.assign(new Error('dup'), { code: '23505' });
        invites.push({ telegram_user_id: params[0] as number, inviter_device_id: params[1] as string });
        return [{}];
      }
      if (sql.startsWith('SELECT embers, freezes'))
        return [devices[params[0] as string] ? [devices[params[0] as string]] : []];
      if (sql.startsWith('SELECT * FROM wordcircle_streak_devices WHERE device_id'))
        return [devices[params[0] as string] ? [devices[params[0] as string]] : []];
      if (sql.startsWith('UPDATE wordcircle_streak_devices SET embers')) {
        const device = devices[params[3] as string];
        if (!device) throw new Error('unknown device');
        Object.assign(device, {
          embers: params[0],
          freezes: params[1],
          invite_freezes: Math.min(2, (device.invite_freezes ?? 0) + params[2]),
        });
        return [{ affectedRows: 1 }];
      }
      if (sql.startsWith('SELECT d.*, t.chat_id'))
        return [
          links
            .filter((entry) => entry.reminders && entry.chat_id)
            .map((entry) => ({ ...devices[entry.device_id], device_id: entry.device_id, chat_id: entry.chat_id })),
        ];
      if (sql.startsWith('UPDATE wordcircle_telegram_links SET last_reminded_day')) {
        const link = links.find((entry) => entry.device_id === params[1]);
        const claimed = Boolean(link && link.last_reminded_day !== params[0]);
        if (claimed && link) link.last_reminded_day = params[0] as string;
        return [{ affectedRows: claimed ? 1 : 0 }];
      }
      if (sql.startsWith('SELECT COUNT(*) AS count FROM wordcircle_telegram_invites'))
        return [[{ count: invites.filter((entry) => entry.inviter_device_id === params[0]).length }]];
      if (sql.startsWith('SELECT revision, snapshot FROM wordcircle_progress_snapshots WHERE telegram_user_id')) {
        const snap = snapshots[params[0] as number];
        return [snap ? [snap] : []];
      }
      if (sql.startsWith('UPDATE wordcircle_progress_snapshots SET revision')) {
        const snap = snapshots[params[3] as number];
        if (!snap) throw new Error('unknown snapshot');
        snap.revision += 1;
        snap.snapshot = params[0] as string;
        return [{ affectedRows: 1 }];
      }
      if (sql.startsWith('INSERT INTO wordcircle_progress_snapshots')) {
        const userId = params[0] as number;
        if (snapshots[userId]) throw Object.assign(new Error('dup'), { code: '23505' });
        snapshots[userId] = { telegram_user_id: userId, revision: 1, snapshot: params[1] as string };
        return [{ affectedRows: 1 }];
      }
      if (sql.startsWith('SELECT code FROM wordcircle_public_profiles'))
        return [
          profiles.filter((entry) => entry.telegram_user_id === params[0]).map((entry) => ({ code: entry.code })),
        ];
      if (sql.startsWith('INSERT INTO wordcircle_public_profiles')) {
        const [userId, code, name, avatar, levels, streak] = params;
        const row = profiles.find((entry) => entry.telegram_user_id === userId);
        if (row) Object.assign(row, { name, avatar, levels, streak });
        else profiles.push({ telegram_user_id: userId, code, name, avatar, levels, streak });
        return [{}];
      }
      if (sql.startsWith('SELECT name, avatar, levels, streak'))
        return [
          profiles
            .filter((entry) => entry.code === params[0])
            .map((entry) => ({ ...entry, updated_at: new Date().toISOString() })),
        ];
      if (sql.startsWith('DELETE FROM wordcircle_public_profiles')) {
        const at = profiles.findIndex((entry) => entry.telegram_user_id === params[0]);
        if (at >= 0) profiles.splice(at, 1);
        return [{}];
      }
      // Player cards and friends (server/profile/players.ts), so the flow also runs locally.
      if (
        sql.startsWith(
          'SELECT telegram_user_id, game, chat_id, inline_message_id, created_at FROM wordcircle_game_sessions WHERE id',
        )
      )
        return [gameSessions.filter((entry) => entry.id === params[0])];
      if (sql.startsWith('SELECT user_id, first_name, avatar FROM wordcircle_scribble_players')) return [[]];
      if (sql.startsWith('SELECT DISTINCT telegram_user_id AS user_id, first_name FROM wordcircle_game_sessions')) {
        const rows = gameSessions.filter((entry) =>
          sql.includes('inline_message_id = ?')
            ? entry.inline_message_id === params[0]
            : entry.chat_id === params[0] && entry.game === params[1],
        );
        return [rows.map((entry) => ({ user_id: entry.telegram_user_id, first_name: entry.first_name }))];
      }
      if (sql.startsWith('INSERT INTO wordcircle_player_cards (telegram_user_id, code, name, avatar, achievements')) {
        const [id, code, name, avatar, achievements, levels, streak] = params as [
          number,
          string,
          string,
          string,
          string,
          string,
          number,
        ];
        const card = cards.find((entry) => entry.telegram_user_id === id);
        if (card) Object.assign(card, { name, avatar, achievements, levels, streak });
        else cards.push({ telegram_user_id: id, code, name, avatar, achievements, levels, streak });
        return [{}];
      }
      if (sql.startsWith('INSERT INTO wordcircle_player_cards (telegram_user_id, code, name, avatar)')) {
        const [id, code, name, avatar] = params as [number, string, string, string];
        if (!cards.some((entry) => entry.telegram_user_id === id))
          cards.push({ telegram_user_id: id, code, name, avatar, achievements: '[]', levels: '[]', streak: 0 });
        return [{}];
      }
      if (sql.startsWith('INSERT INTO wordcircle_player_cards (telegram_user_id, code)')) {
        const [id, code] = params as [number, string];
        if (!cards.some((entry) => entry.telegram_user_id === id))
          cards.push({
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
      if (sql.startsWith('SELECT code FROM wordcircle_player_cards'))
        return [cards.filter((entry) => entry.telegram_user_id === params[0]).map((entry) => ({ code: entry.code }))];
      if (sql.startsWith('SELECT telegram_user_id, name, avatar FROM wordcircle_player_cards'))
        return [cards.filter((entry) => entry.code === params[0])];
      if (sql.startsWith('SELECT name, avatar, achievements, levels, streak FROM wordcircle_player_cards'))
        return [cards.filter((entry) => entry.telegram_user_id === params[0])];
      if (sql.startsWith('SELECT 1 AS yes FROM wordcircle_friends'))
        return [
          friends.some((entry) => entry.user_id === params[0] && entry.friend_id === params[1]) ? [{ yes: 1 }] : [],
        ];
      if (sql.startsWith('SELECT COUNT(*) AS n FROM wordcircle_friends'))
        return [[{ n: friends.filter((entry) => entry.user_id === params[0]).length }]];
      if (sql.startsWith('INSERT INTO wordcircle_friends')) {
        if (!friends.some((entry) => entry.user_id === params[0] && entry.friend_id === params[1]))
          friends.push({
            user_id: params[0] as number,
            friend_id: params[1] as number,
            created_at: friends.length + 1,
          });
        return [{}];
      }
      if (sql.startsWith('DELETE FROM wordcircle_friends WHERE user_id = ? AND friend_id IN')) {
        const target = cards.find((entry) => entry.code === params[1])?.telegram_user_id;
        friends.splice(
          0,
          friends.length,
          ...friends.filter((entry) => !(entry.user_id === params[0] && entry.friend_id === target)),
        );
        return [{}];
      }
      if (sql.startsWith('DELETE FROM wordcircle_friends WHERE user_id = ? AND friend_id = ?')) {
        friends.splice(
          0,
          friends.length,
          ...friends.filter((entry) => !(entry.user_id === params[0] && entry.friend_id === params[1])),
        );
        return [{}];
      }
      if (sql.startsWith('SELECT c.code')) {
        const mine = friends
          .filter((entry) => entry.user_id === params[0])
          .sort((left, right) => right.created_at - left.created_at);
        return [
          mine.flatMap((entry) => {
            const card = cards.find((candidate) => candidate.telegram_user_id === entry.friend_id);
            return card
              ? [
                  {
                    ...card,
                    mutual: friends.some(
                      (back) => back.user_id === entry.friend_id && back.friend_id === entry.user_id,
                    ),
                  },
                ]
              : [];
          }),
        ];
      }
      if (sql.includes('wordcircle_push_subscriptions')) return [[]];
      throw new Error(`unexpected statement: ${sql}`);
    },
  };
  return db;
}

let sharedMockDB: MockDatabase | undefined;
/** One shared fake database for the whole mock-mode server, so state survives across requests. */
export function getMockDatabase(): MockDatabase {
  sharedMockDB ??= mockDatabase({
    devices: {
      'dev-device-0000000000000000': {
        embers: 5,
        freezes: 1,
        qualified_days: 3,
        locale: 'en',
        timezone: 'UTC',
        day_key: '2026-10-17',
        streak_count: 1,
      },
    },
    links: [
      {
        device_id: 'dev-device-0000000000000000',
        invite_code: 'inviteDefault123',
        link_code: null,
        chat_id: 11111,
        telegram_user_id: 4242,
        reminders: 0,
        last_reminded_day: null,
      },
    ],
    invites: [],
    snapshots: {},
    // One friend with a card, so the friends list and a player card can be seen locally too.
    cards: [
      {
        telegram_user_id: 5252,
        code: 'mockfriend42',
        name: 'Lina',
        avatar: '{"hairStyle":"bun"}',
        achievements: '["streak_3"]',
        levels: '[{"code":"de","level":"a2"}]',
        streak: 5,
      },
    ],
    friends: [{ user_id: 4242, friend_id: 5252, created_at: 1 }],
  });
  return sharedMockDB;
}
