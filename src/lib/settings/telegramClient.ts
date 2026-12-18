import { deviceId, timeZone } from '#lib/streak/clientStreak.js';
import { ApiError, callApi } from '#lib/api/client.js';
import { InviteCardSchema, OkSchema, TelegramStatusSchema } from '#lib/api/schemas.js';
import type * as v from 'valibot';
import { reminderLocale } from '#lib/pwa/pwaReminders.js';
import { interfaceLocales, settings } from '#lib/state/settings.svelte.js';
import type { MiniAppLaunch } from '#lib/settings/telegramMiniApp.js';
import { noteLinked } from '#lib/sync/cloudSync.svelte.js';

// Connecting runs through the bot (a /start link), which links this device to the player's Telegram
// account: reminders turn on and progress is saved there from then on.
export async function connectTelegram(): Promise<TelegramStatus> {
  const status = await telegramDevice('connect');
  noteLinked(status.linked);
  if (!status.reminders && status.connectUrl) openTelegramLink(status.connectUrl);
  return status;
}

// The player's link to @word_circle_bot: streak reminders in Telegram and their invite link.
export type TelegramStatus = {
  reminders: boolean;
  linked: boolean;
  connectUrl: string | null;
  inviteUrl: string | null;
  invited: number;
  inviteEmbers: number;
};

export type TelegramAction = 'status' | 'connect' | 'disconnect' | 'miniapp' | 'signin' | 'signout';

export async function telegramDevice(action: TelegramAction, initData?: string): Promise<TelegramStatus> {
  // The /api functions only exist on Vercel; under `vite dev` every call would just 404, unless the
  // API server runs in mock mode (TELEGRAM_MOCK) and answers from its in-memory fake database.
  if (import.meta.env?.DEV && !import.meta.env?.VITE_TELEGRAM_MOCK) throw new Error('telegram_unavailable');
  try {
    return await callApi('/api/telegram/device', TelegramStatusSchema, {
      body: { deviceId: deviceId(), timeZone: timeZone(), locale: reminderLocale(), action, initData },
    });
  } catch (error) {
    // The device already belongs to another Telegram account: the server keeps that link unless the
    // player explicitly asks to move it, which the app never does on its own.
    if (error instanceof ApiError && error.status === 409) throw new Error(TELEGRAM_LINKED_ELSEWHERE, { cause: error });
    throw new Error('telegram_unavailable', { cause: error });
  }
}

/** telegramDevice's error when the device is linked to a different Telegram account. */
export const TELEGRAM_LINKED_ELSEWHERE = 'telegram_linked_elsewhere';

export type InviteCard = v.InferOutput<typeof InviteCardSchema>;

/** The card a friend sees on `/join?c=…`; null when the code is unknown or the server is away. */
export async function fetchInviteCard(code: string): Promise<InviteCard | null> {
  if (import.meta.env?.DEV && !import.meta.env?.VITE_TELEGRAM_MOCK) return null;
  return callApi(`/api/telegram/invite?code=${encodeURIComponent(code)}`, InviteCardSchema).catch(() => null);
}

let publishedCard = '';
/** Puts the learner's name and look on their invite card; sent when they copy or share the link. */
export function publishInviteCard() {
  if (import.meta.env?.DEV && !import.meta.env?.VITE_TELEGRAM_MOCK) return;
  const card = { name: settings.firstName.trim() || null, avatar: settings.avatar };
  const key = JSON.stringify(card);
  if (key === publishedCard) return;
  publishedCard = key;
  void callApi('/api/telegram/invite', OkSchema, { body: { deviceId: deviceId(), ...card } }).catch(() => {
    publishedCard = '';
  });
}

const SIGN_IN_POLL_MS = 2500;
const SIGN_IN_TIMEOUT_MS = 5 * 60 * 1000;

/**
 * Signs this device in to the player's Telegram account: opens a one-time link to the bot, and once
 * the player pressed Start there, the device is linked and its progress moves to the account. Resolves
 * true when linked (checked every few seconds and whenever the app is shown again), false on timeout.
 */
export async function signInWithTelegram(signal?: AbortSignal): Promise<boolean> {
  const started = await telegramDevice('signin');
  if (started.linked) {
    noteLinked(true);
    return true;
  }
  if (started.connectUrl) openTelegramLink(started.connectUrl);
  const until = Date.now() + SIGN_IN_TIMEOUT_MS;
  while (Date.now() < until && !signal?.aborted) {
    await new Promise((resolve) => setTimeout(resolve, SIGN_IN_POLL_MS));
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') continue;
    const status = await telegramDevice('status').catch(() => null);
    if (status?.linked) {
      noteLinked(true);
      return true;
    }
  }
  return false;
}

/** Unlinks this device: its local progress stays, and the account keeps the copy saved so far. */
export async function signOutOfTelegram(): Promise<TelegramStatus> {
  const status = await telegramDevice('signout');
  noteLinked(false);
  return status;
}

// Opened as the Mini App, the player's Telegram profile fills in what they have not set yet: their
// first name (so the intro skips asking for it) and, before they pick one, the interface language.
// The server checks Telegram's signature and links the device to their Telegram account, so turning
// on Telegram reminders needs no detour through the bot.
export function adoptMiniAppProfile(launch: MiniAppLaunch) {
  if (!settings.firstName && launch.user.first_name) settings.setFirstName(launch.user.first_name);
  const language = launch.user.language_code?.toLowerCase().split('-')[0];
  const locale = interfaceLocales.find((entry) => entry.code === language);
  if (locale && !settings.hasStoredInterfaceLocale()) void settings.setInterfaceLocale(locale.code);
  // Linked now: the progress made so far moves to the Telegram account (sync/cloudSync.svelte.ts).
  // A device linked to another Telegram account keeps that link (the server answers 409 and is never
  // asked to relink here), and so does the sync state: nothing changes until the player signs out.
  return telegramDevice('miniapp', launch.initData).then(
    (status) => noteLinked(status.linked),
    () => undefined,
  );
}

// Inside the Telegram Mini App, t.me links open in Telegram itself; elsewhere in a new tab or the app.
export function openTelegramLink(url: string) {
  const webApp = (window as { Telegram?: { WebApp?: { openTelegramLink?: (url: string) => void } } }).Telegram?.WebApp;
  if (webApp?.openTelegramLink) webApp.openTelegramLink(url);
  else if (!window.open(url, '_blank')) location.href = url;
}
