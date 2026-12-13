// WordCircle opened as @word_circle_bot's Mini App: Telegram passes the signed launch data in the URL
// hash (`#tgWebAppData=…`). It is read once at start and kept for the session (the router replaces the
// hash on the first navigation). Telegram's script is only loaded for the screen insets, see
// loadTelegramWebApp.
import * as v from 'valibot';

const MiniAppUserSchema = v.object({
  id: v.pipe(v.number(), v.safeInteger(), v.minValue(1)),
  first_name: v.optional(v.string(), ''),
  language_code: v.optional(v.string()),
});
export type MiniAppUser = v.InferOutput<typeof MiniAppUserSchema>;
export type MiniAppLaunch = { initData: string; user: MiniAppUser };

const SESSION_KEY = 'wordcircle-telegram-init-data-v1';
let launch: MiniAppLaunch | null | undefined;

// In mock mode (VITE_TELEGRAM_MOCK, server in TELEGRAM_MOCK) there is no Telegram around, so the app
// fabricates the launch data a Mini App would have passed; the server trusts it unsigned.
function mockInitData(): string {
  const params = new URLSearchParams({
    user: JSON.stringify({ id: 4242, first_name: 'Mock', language_code: 'en' }),
    auth_date: String(Math.floor(Date.now() / 1000)),
    query_id: 'mock',
    hash: 'mock',
  });
  return params.toString();
}

function parse(initData: string | null): MiniAppLaunch | null {
  if (!initData) return null;
  try {
    const user = v.safeParse(MiniAppUserSchema, JSON.parse(new URLSearchParams(initData).get('user') ?? ''));
    return user.success ? { initData, user: user.output } : null;
  } catch {
    return null;
  }
}

export function miniAppLaunch(): MiniAppLaunch | null {
  if (launch !== undefined) return launch;
  if (typeof location === 'undefined') return null;
  const fromHash = new URLSearchParams(location.hash.slice(1)).get('tgWebAppData');
  try {
    if (fromHash) sessionStorage.setItem(SESSION_KEY, fromHash);
    launch = parse(fromHash ?? sessionStorage.getItem(SESSION_KEY));
  } catch {
    launch = parse(fromHash);
  }
  if (!launch && import.meta.env?.DEV && import.meta.env?.VITE_TELEGRAM_MOCK) launch = parse(mockInitData());
  return launch;
}

// In fullscreen, Telegram draws the status bar and its own close and menu buttons over the page.
// Its script keeps --tg-safe-area-inset-* (status bar) and --tg-content-safe-area-inset-* (Telegram's
// buttons) up to date on <html>; the layout moves the page below them. Older clients report no
// content inset, so `tg-fullscreen` on <html> lets the layout keep a header-sized strip free anyway.
// Outside Telegram nothing is loaded and the variables stay unset.
type TelegramWebApp = { ready(): void; isFullscreen?: boolean; onEvent?(event: string, handler: () => void): void };
export function loadTelegramWebApp() {
  if (typeof document === 'undefined' || document.getElementById('telegram-web-app')) return;
  const script = document.createElement('script');
  script.id = 'telegram-web-app';
  script.src = 'https://telegram.org/js/telegram-web-app.js';
  script.async = true;
  script.addEventListener('load', () => {
    const webApp = (window as { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
    if (!webApp) return;
    const mark = () => document.documentElement.classList.toggle('tg-fullscreen', Boolean(webApp.isFullscreen));
    mark();
    webApp.onEvent?.('fullscreenChanged', mark);
    webApp.ready();
  });
  document.head.append(script);
}
