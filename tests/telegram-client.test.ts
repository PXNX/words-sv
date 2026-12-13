import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withStorage } from './support/storage';
import { telegramDevice } from '../src/lib/settings/telegramClient';

const device = 'dev-device-0000000000000000';
const reply = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({
    ok: true,
    reminders: false,
    linked: false,
    connectUrl: null,
    inviteUrl: null,
    invited: 2,
    inviteEmbers: 3,
    ...overrides,
  });

function fakeFetch(answer: () => Response) {
  const calls: Array<{ url: string; body: Record<string, unknown> | null }> = [];
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, body: init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null });
    return answer();
  });
  vi.stubGlobal('fetch', fetcher);
  return calls;
}

beforeEach(() => {
  // Without the mock flag the client refuses to call at all under `vite dev`.
  vi.stubEnv('VITE_TELEGRAM_MOCK', '1');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('the Telegram device client', () => {
  it('sends the device id and action and validates the reply', async () => {
    await withStorage({ 'wordcircle-streak-device-v1': device }, async () => {
      const calls = fakeFetch(() => new Response(reply(), { status: 200 }));
      const status = await telegramDevice('status');
      expect(status).toMatchObject({ linked: false, invited: 2, inviteEmbers: 3 });
      expect(calls).toHaveLength(1);
      expect(calls[0]!.url).toBe('/api/telegram/device');
      expect(calls[0]!.body).toMatchObject({ deviceId: device, action: 'status' });
      expect(typeof calls[0]!.body!.timeZone).toBe('string');
    });
  });

  it('reports the service as unavailable for a reply it cannot use', async () => {
    await withStorage({ 'wordcircle-streak-device-v1': device }, async () => {
      fakeFetch(() => new Response(JSON.stringify({ ok: true, invited: 'many' }), { status: 200 }));
      await expect(telegramDevice('status')).rejects.toThrow('telegram_unavailable');
    });
  });

  it('refuses to call at all in plain dev mode', async () => {
    vi.unstubAllEnvs();
    await withStorage({ 'wordcircle-streak-device-v1': device }, async () => {
      const calls = fakeFetch(() => new Response(reply(), { status: 200 }));
      await expect(telegramDevice('status')).rejects.toThrow('telegram_unavailable');
      expect(calls).toHaveLength(0);
    });
  });
});
