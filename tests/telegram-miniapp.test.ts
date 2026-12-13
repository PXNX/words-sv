import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from './support/storage';

// A fresh module per test: the launch data is read once and kept for the session.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/settings/telegramMiniApp');
}
const initData = (user: Record<string, unknown>) =>
  `user=${encodeURIComponent(JSON.stringify(user))}&auth_date=1&hash=x`;
const withHash = (data: string) => ({ hash: `#tgWebAppData=${encodeURIComponent(data)}` });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('the Mini App launch', () => {
  it('is nothing outside Telegram', async () => {
    const module = await fresh();
    expect(module.miniAppLaunch()).toBeNull();
  });

  it('reads the launch data from the hash and keeps it for the session', async () => {
    const storage = memoryStorage();
    vi.stubGlobal('sessionStorage', storage);
    const data = initData({ id: 42, first_name: 'Alex', language_code: 'de' });
    vi.stubGlobal('location', withHash(data));
    const module = await fresh();
    expect(module.miniAppLaunch()?.user).toMatchObject({ id: 42, first_name: 'Alex', language_code: 'de' });
    expect(storage.getItem('wordcircle-telegram-init-data-v1')).toBe(data);
  });

  it('falls back to the stored launch data when the hash is gone', async () => {
    vi.stubGlobal(
      'sessionStorage',
      memoryStorage({ 'wordcircle-telegram-init-data-v1': initData({ id: 7, first_name: 'Mia' }) }),
    );
    vi.stubGlobal('location', { hash: '' });
    const module = await fresh();
    expect(module.miniAppLaunch()?.user.id).toBe(7);
  });

  it('rejects launch data without a usable user', async () => {
    vi.stubGlobal('sessionStorage', memoryStorage());
    vi.stubGlobal('location', withHash('user=notjson'));
    const module = await fresh();
    expect(module.miniAppLaunch()).toBeNull();
  });

  it('fabricates launch data in mock mode', async () => {
    vi.stubGlobal('sessionStorage', memoryStorage());
    vi.stubGlobal('location', { hash: '' });
    vi.stubEnv('VITE_TELEGRAM_MOCK', '1');
    const module = await fresh();
    expect(module.miniAppLaunch()?.user.id).toBe(4242);
  });
});
