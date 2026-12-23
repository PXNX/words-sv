/*
 * WordCircle's API server: runs the endpoints in this folder next to their PostgreSQL database, as one
 * long-running Bun process (`bun server/main.ts`). The web app's /api/* requests reach it through the
 * proxy in api/[...path].ts. On start it applies database-schema.sql (idempotent), and every hour it
 * runs the reminder job itself, so no outside scheduler is needed. Every five seconds it also ends
 * Scribble rounds nobody guessed in time (server/_lib/scribbleGame.ts).
 *
 * Environment: DATABASE_URL, PORT (default 3791), TELEGRAM_BOT_TOKEN, TELEGRAM_BRIDGE_SECRET,
 * VAPID_SUBJECT / VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY (optional, for web push), APP_URL (optional).
 * With TELEGRAM_MOCK set, the Telegram endpoints answer from an in-memory fake database instead: no
 * DATABASE_URL or bot token is needed, and sign-in links the device straight away. The mock is ignored
 * with NODE_ENV=production or a DATABASE_URL set (server/_lib/telegram.ts).
 */
import { randomBytes } from 'node:crypto';
import { getDatabase } from './_lib/database.js';
import type { ApiRequest, ApiResponse } from './_lib/http.js';
import cronReminders from './cron/reminders.js';
import donate from './donate/index.js';
import gamesRooms, { liveRooms } from './games/rooms.js';
import gamesScore from './games/score.js';
import gamesScribble from './games/scribble.js';
import progressSync from './progress/sync.js';
import profilePublic from './profile/public.js';
import profilePlayers from './profile/players.js';
import push from './push/index.js';
import store from './store/index.js';
import streakProgress from './streak/progress.js';
import streakStatus from './streak/status.js';
import telegramDevice from './telegram/device.js';
import telegramGame from './telegram/game.js';
import telegramInvite from './telegram/invite.js';
import telegramPurchase from './telegram/purchase.js';
import telegramStart from './telegram/start.js';
import statsIngest from './stats/ingest.js';
import statsSummary from './stats/summary.js';
import { scribbleTick } from './_lib/scribbleGame.js';
import { telegramApi } from './_lib/games.js';
import { telegramMock } from './_lib/telegram.js';

type Handler = (req: ApiRequest, res: ApiResponse) => unknown;

export const ROUTES: Record<string, Handler> = {
  'cron/reminders': cronReminders,
  donate,
  'games/rooms': gamesRooms,
  'games/score': gamesScore,
  'games/scribble': gamesScribble,
  'progress/sync': progressSync,
  'profile/public': profilePublic,
  'profile/players': profilePlayers,
  push,
  store,
  'streak/progress': streakProgress,
  'streak/status': streakStatus,
  'telegram/device': telegramDevice,
  'telegram/game': telegramGame,
  'telegram/invite': telegramInvite,
  'telegram/purchase': telegramPurchase,
  'telegram/start': telegramStart,
  'stats/ingest': statsIngest,
  'stats/summary': statsSummary,
};

// Request bodies above this are refused; progress snapshots stay below 2 MB (progress/sync.ts).
const MAX_BODY_BYTES = 4_500_000;
const HOUR_MS = 60 * 60 * 1000;

/** The endpoint for a path: whatever follows the last `/api/`, so a path prefix in front does not matter. */
export function routeFor(pathname: string): Handler | undefined {
  const at = pathname.lastIndexOf('/api/');
  if (at < 0) return undefined;
  return ROUTES[pathname.slice(at + 5).replace(/\/+$/u, '')];
}

/** The request body as text, or null once it is larger than `limit` bytes: a declared length is
 * checked before anything is read, and a streamed body is cut off as soon as it passes the limit. */
async function readBody(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/** Runs one endpoint on a fetch Request, through the small Node-style req/res the endpoints expect. */
export async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const handler = routeFor(url.pathname);
  if (!handler) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
  let body: unknown;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const raw = await readBody(request, MAX_BODY_BYTES);
    if (raw === null) return Response.json({ ok: false, error: 'too_large' }, { status: 413 });
    let parsed: unknown;
    try {
      parsed = raw ? JSON.parse(raw) : {};
    } catch {
      return Response.json({ ok: false, error: 'invalid_json' }, { status: 400 });
    }
    // Endpoints read an object; `null`, a number or an array counts as an empty body (missing fields).
    body = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  }
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  let status = 200;
  let payload: string | undefined;
  const responseHeaders = new Headers({ 'cache-control': 'no-store' });
  const res: ApiResponse = {
    statusCode: 200,
    status(code) {
      status = code;
      this.statusCode = code;
      return this;
    },
    json(value) {
      payload = JSON.stringify(value);
      responseHeaders.set('content-type', 'application/json; charset=utf-8');
      return this;
    },
    setHeader(name, value) {
      responseHeaders.set(name, value);
      return this;
    },
    end(text) {
      if (text !== undefined) payload = text;
      return this;
    },
  };
  try {
    await handler({ method: request.method, headers, query, body }, res);
  } catch (error) {
    console.error('Endpoint failed', url.pathname, error);
    return Response.json({ ok: false, error: 'server_error' }, { status: 500 });
  }
  return new Response(payload ?? null, { status: res.statusCode || status, headers: responseHeaders });
}

async function applySchema() {
  const sql = await readTextFile(new URL('../database-schema.sql', import.meta.url));
  // Statements are separated by `;` at a line end; the file has no functions or quoted semicolons.
  for (const statement of sql
    .split(/;\s*$/mu)
    .map((part) => part.replace(/^\s*--.*$/gmu, '').trim())
    .filter(Boolean)) {
    await getDatabase().execute(statement);
  }
}

/** The hourly reminder job, run in-process through the same protected endpoint. */
async function runReminders() {
  const response = await handle(
    new Request('http://localhost/api/cron/reminders', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
    }),
  );
  if (!response.ok) console.warn('Reminder run failed', response.status, await response.text());
}

// Bun's own globals, typed here so the project needs no Bun type package.
type BunRuntime = {
  serve: (options: {
    port: number;
    hostname: string;
    maxRequestBodySize: number;
    idleTimeout: number;
    fetch: (request: Request) => Promise<Response>;
  }) => unknown;
};

/** Reads a text file through Bun's own file API, typed locally like `BunRuntime` above. */
async function readTextFile(url: URL) {
  return (globalThis as unknown as { Bun: { file: (path: URL) => { text(): Promise<string> } } }).Bun.file(url).text();
}

if ((import.meta as { main?: boolean }).main) {
  // Without a configured secret, the in-process job still authorizes itself; outside calls cannot.
  process.env.CRON_SECRET ||= randomBytes(32).toString('hex');
  // Mock mode runs the Telegram flow against an in-memory fake database, so there is no schema to apply.
  if (process.env.TELEGRAM_MOCK && !telegramMock())
    console.warn('TELEGRAM_MOCK is ignored in production and with DATABASE_URL set');
  if (!telegramMock()) await applySchema();
  const port = Number(process.env.PORT) || 3791;
  (globalThis as unknown as { Bun: BunRuntime }).Bun.serve({
    port,
    hostname: process.env.HOST || '0.0.0.0',
    // Bun refuses larger bodies itself, before `handle` buffers anything.
    maxRequestBodySize: MAX_BODY_BYTES,
    // Playing together holds a request open for up to eight seconds (server/_lib/rooms.ts).
    idleTimeout: 30,
    fetch: handle,
  });
  console.log(`WordCircle API listening on :${port}`);
  // Live Scribble: end rounds nobody guessed and skip drawers who never started.
  let ticking = false;
  setInterval(() => {
    if (ticking || !process.env.TELEGRAM_BOT_TOKEN) return;
    ticking = true;
    scribbleTick(getDatabase(), telegramApi)
      .catch((error: unknown) => console.warn('Scribble tick failed', error))
      .finally(() => {
        ticking = false;
      });
  }, 5000);
  // Live rooms end 45 minutes after their last activity; the names in them go with them.
  setInterval(liveRooms.dropStale, 5 * 60 * 1000);
  // First run a few minutes after the next full hour, then hourly.
  const untilNextHour = HOUR_MS - (Date.now() % HOUR_MS) + 2 * 60 * 1000;
  setTimeout(() => {
    void runReminders();
    setInterval(() => void runReminders(), HOUR_MS);
  }, untilNextHour);
}
