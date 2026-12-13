import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';

const h = vi.hoisted(() => ({
  callApi: vi.fn(),
  setReminderEnabled: vi.fn(async () => undefined),
  registerPeriodicReminders: vi.fn(async () => true),
  unregisterPeriodicReminders: vi.fn(async () => undefined),
  periodicRemindersRegistered: vi.fn(async () => false),
  publishReminderState: vi.fn(async () => undefined),
  requestReminderCheck: vi.fn(async () => undefined),
}));
vi.mock('#lib/api/client.js', () => ({ callApi: h.callApi }));
vi.mock('#lib/pwa/pwaReminders.js', () => ({
  setReminderEnabled: h.setReminderEnabled,
  registerPeriodicReminders: h.registerPeriodicReminders,
  unregisterPeriodicReminders: h.unregisterPeriodicReminders,
  periodicRemindersRegistered: h.periodicRemindersRegistered,
  publishReminderState: h.publishReminderState,
  requestReminderCheck: h.requestReminderCheck,
  reminderLocale: () => 'de',
}));

import { disablePush, enablePush, pushEnabled, pushSupported } from '../src/lib/settings/pushClient';

function browser({ permission = 'granted', subscription = null as null | Record<string, unknown> } = {}) {
  const made = {
    endpoint: 'https://push.example/1',
    toJSON: () => ({ endpoint: 'https://push.example/1' }),
    unsubscribe: vi.fn(async () => true),
  };
  const pushManager = {
    getSubscription: vi.fn(async () => subscription ?? (h.callApi.mock.calls.length ? made : null)),
    subscribe: vi.fn(async () => made),
  };
  const registration = { pushManager };
  vi.stubGlobal('window', { PushManager: class {}, Notification: class {} });
  vi.stubGlobal('Notification', { permission, requestPermission: vi.fn(async () => permission) });
  vi.stubGlobal('navigator', {
    serviceWorker: { ready: Promise.resolve(registration), getRegistration: vi.fn(async () => registration) },
  });
  return { registration, made };
}

beforeEach(() => {
  h.callApi.mockReset();
  h.setReminderEnabled.mockClear();
  h.registerPeriodicReminders.mockReset().mockResolvedValue(true);
  h.unregisterPeriodicReminders.mockClear();
  h.periodicRemindersRegistered.mockReset().mockResolvedValue(false);
  h.publishReminderState.mockClear();
  h.requestReminderCheck.mockClear();
});
afterEach(() => vi.unstubAllGlobals());

describe('push reminders', () => {
  it('is unsupported without the browser pieces', () => {
    expect(pushSupported()).toBe(false);
  });

  it('refuses without permission', async () => {
    browser({ permission: 'denied' });
    await expect(enablePush()).rejects.toThrow('permission_denied');
    expect(h.setReminderEnabled).not.toHaveBeenCalled();
  });

  it('uses the server when a subscription is possible, and stops the local path', async () => {
    await withStorage({}, async () => {
      browser();
      h.callApi.mockImplementation(async (path: string, _schema: unknown, options?: { body?: unknown }) =>
        options?.body ? { ok: true } : { publicKey: 'BKey' },
      );
      await expect(enablePush()).resolves.toBe(true);
      expect(h.registerPeriodicReminders).not.toHaveBeenCalled();
      expect(h.unregisterPeriodicReminders).toHaveBeenCalled();
      expect(h.requestReminderCheck).toHaveBeenCalled();
    });
  });

  it('falls back to periodic sync when the server push is unavailable', async () => {
    await withStorage({}, async () => {
      browser();
      h.callApi.mockRejectedValue(new Error('unavailable'));
      await expect(enablePush()).resolves.toBe(true);
      expect(h.registerPeriodicReminders).toHaveBeenCalled();
      expect(h.setReminderEnabled).toHaveBeenLastCalledWith(true);
    });
  });

  it('turns reminders back off when neither path works', async () => {
    await withStorage({}, async () => {
      browser();
      h.callApi.mockRejectedValue(new Error('unavailable'));
      h.registerPeriodicReminders.mockResolvedValue(false);
      await expect(enablePush()).rejects.toThrow('push_unavailable');
      expect(h.setReminderEnabled).toHaveBeenLastCalledWith(false);
    });
  });

  it('turns everything off on disable', async () => {
    browser();
    await disablePush();
    expect(h.setReminderEnabled).toHaveBeenCalledWith(false);
    expect(h.unregisterPeriodicReminders).toHaveBeenCalled();
  });

  it('is enabled only with permission and one delivery path', async () => {
    browser({ permission: 'default' });
    expect(await pushEnabled()).toBe(false);
    browser({ permission: 'granted' });
    h.periodicRemindersRegistered.mockResolvedValue(true);
    expect(await pushEnabled()).toBe(true);
    h.periodicRemindersRegistered.mockResolvedValue(false);
    browser({ permission: 'granted', subscription: { endpoint: 'https://push.example/1' } });
    expect(await pushEnabled()).toBe(true);
  });
});
