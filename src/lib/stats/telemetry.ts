/*
 * Lightweight learning telemetry: per day, per mode counts (rounds/correct/wrong) and seconds spent.
 * Stored locally and flushed to the server (POST /api/stats/ingest) so the admin dashboard can show
 * aggregate usage. No personal content is sent, only the opaque device id and mode counters.
 */
import { deviceId } from '#lib/streak/clientStreak.js';

const KEY = 'wordcircle-telemetry-v1';
const FLUSH_MS = 60_000;

type Bucket = { day: string; mode: string; seconds: number; rounds: number; correct: number; wrong: number };
type Store = { buckets: Bucket[]; lastFlushAt: number };

function dayKey(ts = Date.now()): string {
  return new Date(ts).toISOString().slice(0, 10);
}

function read(): Store {
  if (typeof localStorage === 'undefined') return { buckets: [], lastFlushAt: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { buckets: [], lastFlushAt: 0 };
    const parsed = JSON.parse(raw) as Store;
    if (!parsed || !Array.isArray(parsed.buckets)) return { buckets: [], lastFlushAt: 0 };
    return { buckets: parsed.buckets.filter(Boolean), lastFlushAt: Number(parsed.lastFlushAt) || 0 };
  } catch {
    return { buckets: [], lastFlushAt: 0 };
  }
}

function write(store: Store) {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* quota */ }
}

function upsert(mode: string, patch: Partial<Pick<Bucket, 'seconds' | 'rounds' | 'correct' | 'wrong'>>) {
  if (typeof localStorage === 'undefined') return;
  const store = read();
  const day = dayKey();
  let b = store.buckets.find((x) => x.day === day && x.mode === mode);
  if (!b) { b = { day, mode, seconds: 0, rounds: 0, correct: 0, wrong: 0 }; store.buckets.push(b); }
  b.seconds += Math.max(0, Math.round(patch.seconds ?? 0));
  b.rounds += Math.max(0, Math.round(patch.rounds ?? 0));
  b.correct += Math.max(0, Math.round(patch.correct ?? 0));
  b.wrong += Math.max(0, Math.round(patch.wrong ?? 0));
  const cutoff = dayKey(Date.now() - 45 * 24 * 60 * 60 * 1000);
  store.buckets = store.buckets.filter((x) => x.day >= cutoff);
  write(store);
  void maybeFlush(store);
}

export function recordModeResult(mode: string, correct: boolean | null) {
  upsert(mode, { rounds: 1, correct: correct === true ? 1 : 0, wrong: correct === false ? 1 : 0 });
}

export function recordModeSeconds(mode: string, seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  upsert(mode, { seconds });
}

export function readLocalTelemetry(): Bucket[] {
  return read().buckets;
}

let flushing = false;
async function maybeFlush(store?: Store) {
  const s = store ?? read();
  if (flushing) return;
  if (Date.now() - s.lastFlushAt < FLUSH_MS) return;
  if (s.buckets.length === 0) return;
  flushing = true;
  try {
    const res = await fetch('/api/stats/ingest', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ deviceId: deviceId(), events: s.buckets })
    });
    if (res.ok) {
      s.lastFlushAt = Date.now();
      write(s);
    }
  } catch {
    // offline/server down: keep local, retry later
  } finally {
    flushing = false;
  }
}

export function flushTelemetryNow() {
  const s = read();
  s.lastFlushAt = 0;
  write(s);
  return maybeFlush(s);
}

// Simple per-mode visibility timer.
const timers = new Map<string, number>();

export function startModeTimer(mode: string) {
  if (typeof document === 'undefined') return;
  stopModeTimer(mode);
  timers.set(mode, Date.now());
  const onVis = () => {
    if (document.visibilityState !== 'visible') {
      const start = timers.get(mode);
      if (start) { recordModeSeconds(mode, (Date.now() - start) / 1000); timers.set(mode, Date.now()); }
    } else {
      timers.set(mode, Date.now());
    }
  };
  document.addEventListener('visibilitychange', onVis);
  (timers as unknown as Record<string, unknown>)[`__vis_${mode}`] = onVis;
}

export function stopModeTimer(mode: string) {
  const start = timers.get(mode);
  if (start) recordModeSeconds(mode, (Date.now() - start) / 1000);
  timers.delete(mode);
  const onVis = (timers as unknown as Record<string, unknown>)[`__vis_${mode}`] as (() => void) | undefined;
  if (onVis && typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis);
}
