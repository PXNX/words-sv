/*
 * Player cards and friends (server/profile/players.ts). The learner's own card goes up from the
 * game pages and the profile; tapping someone at a game table shows theirs, with "Add friend".
 * Everything degrades quietly: without the server the faces simply do not open a card.
 */
import * as v from 'valibot';
import { callApi } from '#lib/api/client.js';
import {
  FriendAddSchema,
  FriendCodeSchema,
  FriendsSchema,
  FriendToggleSchema,
  FriendViewSchema,
  OkSchema,
  PlayerViewSchema,
  type PlayerCardSchema,
} from '#lib/api/schemas.js';
import { settings } from '#lib/state/settings.svelte.js';
import { deviceId } from '#lib/streak/clientStreak.js';
import { readEarnedAchievements } from '#lib/progress/achievements.js';

export type PlayerCard = v.InferOutput<typeof PlayerCardSchema>;
export type Friend = PlayerCard & { code: string; mutual: boolean };
/** Where the card's owner was met: a game page's session and the player's page id there. */
export type Tablemate = { session: string; player: number };

/** The learner's own card, as others will see it. */
export function myCard(): PlayerCard & { avatar: Record<string, string> } {
  return {
    name: settings.firstName.trim(),
    avatar: { ...(settings.avatar ?? {}) } as Record<string, string>,
    achievements: readEarnedAchievements(),
    levels: [{ code: settings.lang, level: settings.vocabularyLevel }],
    streak: settings.streak.streakCount,
  };
}

let sentCard = '';
/** Sends the learner's card when it changed since the last time; from a game page or the profile. */
export async function publishMyCard(from: { session: string } | { device: true }): Promise<void> {
  const card = myCard();
  const key = JSON.stringify(card);
  if (key === sentCard) return;
  const body =
    'session' in from
      ? { action: 'card', session: from.session, card }
      : { action: 'card', deviceId: deviceId(), card };
  await callApi('/api/profile/players', OkSchema, { body })
    .then(() => {
      sentCard = key;
    })
    .catch(() => undefined);
}

export function viewPlayer({ session, player }: Tablemate) {
  return callApi('/api/profile/players', PlayerViewSchema, { body: { action: 'view', session, player } });
}

export function setFriend({ session, player }: Tablemate, friend: boolean) {
  return callApi('/api/profile/players', FriendToggleSchema, {
    body: { action: friend ? 'add' : 'remove', session, player },
  });
}

export function listFriends() {
  return callApi('/api/profile/players', FriendsSchema, { body: { action: 'friends', deviceId: deviceId() } });
}

export function removeFriend(code: string) {
  return callApi('/api/profile/players', OkSchema, { body: { action: 'unfriend', deviceId: deviceId(), code } });
}

/** The code in the learner's own friend link; null until the device is signed in to Telegram. */
export async function myFriendCode(): Promise<string | null> {
  const reply = await callApi('/api/profile/players', FriendCodeSchema, {
    body: { action: 'code', deviceId: deviceId() },
  });
  return reply.code;
}

/** Who a friend link belongs to, and whether this device may add them. */
export function viewFriendInvite(code: string) {
  return callApi('/api/profile/players', FriendViewSchema, {
    body: { action: 'friendView', code, deviceId: deviceId() },
  });
}

/** Adds the friend link's owner and is added back, so both sides see the friendship. */
export function addFriendByCode(code: string) {
  return callApi('/api/profile/players', FriendAddSchema, {
    body: { action: 'friendAdd', code, deviceId: deviceId() },
  });
}

export type FriendInvite = v.InferOutput<typeof FriendViewSchema>;
