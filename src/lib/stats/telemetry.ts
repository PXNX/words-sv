/*
 * Lightweight learning telemetry: per day, per mode counts (rounds/correct/wrong) and seconds spent.
 * Stored locally and flushed to the server (POST /api/stats/ingest) so the admin dashboard can show
 * aggregate usage. No personal content is sent, only the opaque device id and mode counters.
 */
import { deviceId } from '#lib/streak/clientStreak.js';

const KEY = 'wordcircle-telemetry-v1';
const OFF_KEY = 'wordcircle-telemetry-off';
const FLUSH_MS = 60_000;

/** Usage statistics are on unless the learner objected in the settings (Art. 21 GDPR). */
export function telemetryEnabled(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(OFF_KEY) !== '1';
  } catch {
    return true;
  }
}

/** Turning statistics off also drops what was collected locally and not sent yet. */
export function setTelemetryEnabled(enabled: boolean) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (enabled) localStorage.removeItem(OFF_KEY);
    else {
      localStorage.setItem(OFF_KEY, '1');
      localStorage.removeItem(KEY);
    }
  } catch {
    /* storage blocked */
  }
}

// `changedAt` marks buckets that grew since the last successful flush. Buckets are sent as absolute
// day totals and the server keeps the larger value, so a retry or a lost response never counts twice.
type Bucket = {
  day: string;
  mode: string;
  seconds: number;
  rounds: number;
  correct: number;
  wrong: number;
  changedAt?: number;
};
type Store = { buckets: Bucket[]; lastFlushAt: number };

/** The learner's local calendar day (the streak uses the same), not the UTC one. */
export function dayKey(ts = Date.now()): string {
  const date = new Date(ts);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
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
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* quota */
  }
}

function upsert(mode: string, patch: Partial<Pick<Bucket, 'seconds' | 'rounds' | 'correct' | 'wrong'>>) {
  if (!telemetryEnabled()) return;
  const store = read();
  const day = dayKey();
  let b = store.buckets.find((x) => x.day === day && x.mode === mode);
  if (!b) {
    b = { day, mode, seconds: 0, rounds: 0, correct: 0, wrong: 0 };
    store.buckets.push(b);
  }
  b.seconds += Math.max(0, Math.round(patch.seconds ?? 0));
  b.rounds += Math.max(0, Math.round(patch.rounds ?? 0));
  b.correct += Math.max(0, Math.round(patch.correct ?? 0));
  b.wrong += Math.max(0, Math.round(patch.wrong ?? 0));
  b.changedAt = Date.now();
  const cutoff = dayKey(Date.now() - 45 * 24 * 60 * 60 * 1000);
  store.buckets = store.buckets.filter((x) => x.day >= cutoff);
  write(store);
  void maybeFlush();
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
async function maybeFlush(force = false) {
  if (flushing || !telemetryEnabled()) return;
  const store = read();
  if (!force && Date.now() - store.lastFlushAt < FLUSH_MS) return;
  const sentAt = Date.now();
  const changed = store.buckets.filter((bucket) => (bucket.changedAt ?? sentAt) > store.lastFlushAt);
  if (changed.length === 0) return;
  flushing = true;
  try {
    const events = changed.map(({ day, mode, seconds, rounds, correct, wrong }) => ({
      day,
      mode,
      seconds,
      rounds,
      correct,
      wrong,
    }));
    const res = await fetch('/api/stats/ingest', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ deviceId: deviceId(), events }),
    });
    if (res.ok) {
      // Re-read: answers recorded while the request ran must not be overwritten by the old copy.
      const latest = read();
      latest.lastFlushAt = sentAt;
      write(latest);
    }
  } catch {
    // offline/server down: keep local, retry later
  } finally {
    flushing = false;
  }
}

export function flushTelemetryNow() {
  return maybeFlush(true);
}

// Simple per-mode visibility timer.
const timers = new Map<string, number>();
const visibilityHandlers = new Map<string, () => void>();

export function startModeTimer(mode: string) {
  if (typeof document === 'undefined') return;
  stopModeTimer(mode);
  timers.set(mode, Date.now());
  const onVis = () => {
    if (document.visibilityState !== 'visible') {
      const start = timers.get(mode);
      if (start) {
        recordModeSeconds(mode, (Date.now() - start) / 1000);
        timers.set(mode, Date.now());
      }
    } else {
      timers.set(mode, Date.now());
    }
  };
  document.addEventListener('visibilitychange', onVis);
  visibilityHandlers.set(mode, onVis);
}

export function stopModeTimer(mode: string) {
  const start = timers.get(mode);
  if (start) recordModeSeconds(mode, (Date.now() - start) / 1000);
  timers.delete(mode);
  const onVis = visibilityHandlers.get(mode);
  visibilityHandlers.delete(mode);
  if (onVis && typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis);
}
