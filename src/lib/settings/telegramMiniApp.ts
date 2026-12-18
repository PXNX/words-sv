// WordCircle opened as @word_circle_bot's Mini App: Telegram passes the signed launch data in the URL
// hash (`#tgWebAppData=…`). It is read once at start and kept for the session (the router replaces the
// hash on the first navigation). Anyone can put such a hash into a link, though, so the hash alone is
// only a hint (miniAppLaunch, for the look of the settings): the device is linked to an account only
// with what Telegram's own script reports once it runs inside a Telegram client
// (verifiedMiniAppLaunch). The script also keeps the screen insets up to date, see loadTelegramWebApp.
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
type TelegramWebApp = {
  ready(): void;
  initData?: string;
  isFullscreen?: boolean;
  onEvent?(event: string, handler: () => void): void;
};
type TelegramWindow = {
  Telegram?: { WebApp?: TelegramWebApp };
  TelegramWebviewProxy?: unknown;
  external?: unknown;
  parent?: unknown;
};

let webAppLoading: Promise<TelegramWebApp | null> | null = null;

/** Loads Telegram's script once; resolves with its WebApp object, or null when it did not load. */
export function loadTelegramWebApp(): Promise<TelegramWebApp | null> {
  if (typeof document === 'undefined') return Promise.resolve(null);
  if (webAppLoading) return webAppLoading;
  const current = () => (window as TelegramWindow).Telegram?.WebApp ?? null;
  webAppLoading = new Promise((resolve) => {
    const ready = () => {
      const webApp = current();
      if (webApp) {
        const mark = () => document.documentElement.classList.toggle('tg-fullscreen', Boolean(webApp.isFullscreen));
        mark();
        webApp.onEvent?.('fullscreenChanged', mark);
        webApp.ready();
      }
      resolve(webApp);
    };
    if (current()) return ready();
    let script = document.getElementById('telegram-web-app') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'telegram-web-app';
      script.src = 'https://telegram.org/js/telegram-web-app.js';
      script.async = true;
      document.head.append(script);
    }
    script.addEventListener('load', ready, { once: true });
    script.addEventListener('error', () => resolve(null), { once: true });
  });
  return webAppLoading;
}

// Telegram's clients talk to a Mini App through a bridge they inject (the mobile and desktop apps) or
// through the parent window (the web clients embed it in a frame). A plain browser tab has neither.
function insideTelegramClient(): boolean {
  const scope = window as unknown as TelegramWindow;
  if (scope.TelegramWebviewProxy !== undefined) return true;
  if (typeof scope.external === 'object' && scope.external !== null && 'notify' in scope.external) return true;
  return scope.parent !== undefined && scope.parent !== window;
}

let verifying: Promise<MiniAppLaunch | null> | null = null;

/**
 * The launch data to link this device with, only when the app really runs inside a Telegram client:
 * the signed data Telegram's script reports, never the URL hash on its own (a link with a forged or
 * someone else's hash would otherwise sign the device in to that account). Null everywhere else.
 */
export function verifiedMiniAppLaunch(): Promise<MiniAppLaunch | null> {
  if (verifying) return verifying;
  verifying = (async () => {
    if (typeof window === 'undefined') return null;
    if (import.meta.env?.DEV && import.meta.env?.VITE_TELEGRAM_MOCK) return miniAppLaunch();
    // Without a launch hint (no hash this session) this is a normal visit: nothing to load.
    if (!miniAppLaunch() || !insideTelegramClient()) return forget();
    const webApp = await loadTelegramWebApp();
    const verified = parse(webApp?.initData?.trim() || null);
    if (!verified) return forget();
    launch = verified;
    try {
      sessionStorage.setItem(SESSION_KEY, verified.initData);
    } catch {
      /* the launch stays in memory for this page */
    }
    return verified;
  })();
  return verifying;
}

// A hash that turned out not to come from Telegram is dropped, so the app stops acting as a Mini App.
function forget(): null {
  launch = null;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* nothing stored */
  }
  return null;
}
