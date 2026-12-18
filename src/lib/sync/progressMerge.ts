/*
 * Progress saved to a Telegram account is the app's own storage: every `wordcircle-` entry except
 * the ones that only make sense on this device. When a device's progress and the account's meet
 * (the first link, or another phone that played meanwhile), they are merged so nothing learned is
 * lost: lists are joined, review entries keep their newest version, counters keep the higher
 * number, a day's state keeps the newer day, and plain settings keep this device's choice.
 */

export type ProgressSnapshot = Record<string, string>;

export const SYNC_PREFIX = 'wordcircle-';

// Device-only: ids, downloads and caches, hardware choices, per-device look and feel, bookkeeping,
// and credentials the learner entered on this device (their own API keys must never leave it).
const DEVICE_ONLY = new Set([
  'wordcircle-streak-device-v1',
  'wordcircle-openrouter-v1',
  'wordcircle-edge-speech-key-v1',
  'wordcircle-edge-speech-region-v1',
  'wordcircle-admin-stats-key',
  'wordcircle-install-hint-dismissed-v1',
  'wordcircle-chat-model-v1',
  'wordcircle-voice-quality-v1',
  'wordcircle-natural-model-v1',
  'wordcircle-audio-v1',
  'wordcircle-word-audio-v1',
  'wordcircle-auto-update-at',
  'wordcircle-on-demand',
  'wordcircle-reminders',
  'wordcircle-streak-reminder',
  'wordcircle-telegram-init-data-v1',
  'wordcircle-theme',
  'wordcircle-sound',
  'wordcircle-vibration',
]);

// Top-level numbers that only ever grow; other top-level numbers are settings (e.g. the goal).
const COUNTERS = new Set(['wordcircle-completed-rounds-v1']);

// The activity log's cap (progress/activity.ts); joined logs keep the most recent events.
const MAX_TIMELINE = 4000;

// A safety net for credentials added later without being listed above: a key named like one
// (…-key, …-api-key-v1, …-token-…, …-secret, …-password) is never synced either.
const CREDENTIAL_NAME = /-(?:api-?key|key|token|secret|password|credentials?)(?:-|$)/;

export function isSyncedKey(key: string): boolean {
  // The sync's own bookkeeping (wordcircle-sync-…) stays on the device too.
  return (
    key.startsWith(SYNC_PREFIX) &&
    !key.startsWith('wordcircle-sync-') &&
    !DEVICE_ONLY.has(key) &&
    !CREDENTIAL_NAME.test(key)
  );
}

/** The synced entries of a storage-like object. */
export function collectSnapshot(storage: Pick<Storage, 'length' | 'key' | 'getItem'>): ProgressSnapshot {
  const snapshot: ProgressSnapshot = {};
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key || !isSyncedKey(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) snapshot[key] = value;
  }
  return snapshot;
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
const isObject = (value: unknown): value is Record<string, Json> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

function parse(raw: string): { ok: true; value: Json } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(raw) as Json };
  } catch {
    return { ok: false };
  }
}

function previousDay(day: string): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) - 86_400_000).toISOString().slice(0, 10);
}

function mergeArrays(local: Json[], remote: Json[]): Json[] {
  const primitive = (value: Json) => value === null || typeof value !== 'object';
  if (local.every(primitive) && remote.every(primitive))
    return [...local, ...remote.filter((value) => !local.includes(value))];
  // Timelines (events with a timestamp `at`): join, drop duplicates, keep order and the newest.
  const timed = (value: Json) => isObject(value) && typeof value.at === 'number';
  if (local.every(timed) && remote.every(timed)) {
    const seen = new Set<string>();
    const joined = [...local, ...remote].filter((value) => {
      const id = JSON.stringify(value);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    joined.sort((a, b) => (a as { at: number }).at - (b as { at: number }).at);
    return joined.slice(-MAX_TIMELINE);
  }
  return remote.length > local.length ? remote : local;
}

/** Merges two parsed values; `local` wins where neither side is clearly further along. */
export function mergeJson(local: Json, remote: Json): Json {
  if (Array.isArray(local) && Array.isArray(remote)) return mergeArrays(local, remote);
  if (isObject(local) && isObject(remote)) {
    // A versioned record (a review entry): the newer one, whole.
    if (typeof local.updatedAt === 'number' && typeof remote.updatedAt === 'number')
      return remote.updatedAt > local.updatedAt ? remote : local;
    // A day's state (the streak): another day's counters must not mix in, so the newer day wins.
    if (isDay(local.dateKey) && isDay(remote.dateKey) && local.dateKey !== remote.dateKey) {
      const newer = remote.dateKey > local.dateKey ? remote : local;
      const older = newer === remote ? local : remote;
      // Lifetime records still keep the better of both.
      const best = Math.max(Number(newer.bestStreak) || 0, Number(older.bestStreak) || 0);
      const day: Record<string, Json> = 'bestStreak' in newer ? { ...newer, bestStreak: best } : { ...newer };
      // A device that has not played yet today (new, or idle for a while) holds the newer day but
      // not the streak: the other side's is still alive when it qualified the day before, so it is
      // carried into today instead of being replaced by an empty one.
      const lastOf = (side: Record<string, Json>) => (isDay(side.lastQualifiedDay) ? side.lastQualifiedDay : '');
      if (lastOf(older) > lastOf(newer) && lastOf(older) >= previousDay(newer.dateKey as string)) {
        for (const key of ['lastQualifiedDay', 'streakCount', 'freezes', 'embers', 'proShieldWeek'])
          if (key in older) day[key] = older[key]!;
        day.qualifiedDays = Math.max(Number(newer.qualifiedDays) || 0, Number(older.qualifiedDays) || 0);
      }
      return day;
    }
    const merged: Record<string, Json> = { ...remote, ...local };
    // Each local key exists on both devices: if it isn't in `remote` it is purely local, so the
    // result already has the right value — no undefined access. The daily goal is this device's
    // setting, not a counter, so the higher one must not win.
    for (const key of Object.keys(local))
      if (key in remote && key !== 'vocabularyGoal') merged[key] = mergeJson(local[key]!, remote[key]!);
    return merged;
  }
  if (typeof local === 'number' && typeof remote === 'number') return Math.max(local, remote);
  if (typeof local === 'boolean' && typeof remote === 'boolean') return local || remote;
  if (isDay(local) && isDay(remote)) return local > remote ? local : remote;
  return local;
}

const STREAK_KEY = 'wordcircle-streak-state-v1';
// The streak's per-day progress: counters keep the higher value, finished modes stay finished.
const STREAK_DAY_COUNTERS = ['vocabCorrect', 'grammarCorrect', 'pronunciationAttempts', 'alltagCorrect'];
const STREAK_DAY_FLAGS = [
  'circleCompleted',
  'definitionsCompleted',
  'wordleCompleted',
  'readingCompleted',
  'storyCompleted',
  'listenCompleted',
  'hangmanCompleted',
  'anagramCompleted',
  'pairsCompleted',
  'tabooCompleted',
  'sentenceCompleted',
  'qualified',
];
// The streak's ledger: these depend on each other (an ember turns into a freeze, a collected reward
// added an ember), so they come as one set from one side. Taking the maximum of each on its own would
// mint freezes and embers that were never earned.
const STREAK_LEDGER = [
  'streakCount',
  'lastQualifiedDay',
  'proShieldWeek',
  'freezes',
  'embers',
  'rewardCollected',
  'qualifiedDays',
];

/** Two streak states of the same day: the day's progress is joined, the ledger comes from one side. */
function mergeStreakDay(local: Record<string, Json>, remote: Record<string, Json>): Record<string, Json> {
  const num = (value: Json | undefined) => Number(value) || 0;
  // The side further along: more qualified days, then a qualified today, then a collected reward,
  // then the longer streak; on a full tie this device's.
  const rank = (side: Record<string, Json>) => [
    num(side.qualifiedDays),
    side.qualified ? 1 : 0,
    side.rewardCollected ? 1 : 0,
    num(side.streakCount),
  ];
  const [l, r] = [rank(local), rank(remote)];
  const index = l.findIndex((value, at) => value !== r[at]);
  const ledger = index >= 0 && r[index]! > l[index]! ? remote : local;
  const merged: Record<string, Json> = { ...remote, ...local };
  for (const key of STREAK_LEDGER) {
    if (key in ledger) merged[key] = ledger[key]!;
    else delete merged[key];
  }
  for (const key of STREAK_DAY_COUNTERS)
    if (key in local || key in remote) merged[key] = Math.max(num(local[key]), num(remote[key]));
  for (const key of STREAK_DAY_FLAGS)
    if (key in local || key in remote) merged[key] = Boolean(local[key]) || Boolean(remote[key]);
  if ('bestStreak' in local || 'bestStreak' in remote)
    merged.bestStreak = Math.max(num(local.bestStreak), num(remote.bestStreak), num(merged.streakCount));
  return merged;
}

/** Merges one stored entry. */
export function mergeEntry(key: string, local: string, remote: string): string {
  if (local === remote) return local;
  const a = parse(local);
  const b = parse(remote);
  if (!a.ok || !b.ok) return local;
  if (
    key === STREAK_KEY &&
    isObject(a.value) &&
    isObject(b.value) &&
    isDay(a.value.dateKey) &&
    a.value.dateKey === b.value.dateKey
  ) {
    const merged = mergeStreakDay(a.value, b.value);
    return JSON.stringify(merged) === JSON.stringify(a.value) ? local : JSON.stringify(merged);
  }
  // A single top-level value is a setting (this device's choice), unless it is a counter.
  if (!isObject(a.value) && !Array.isArray(a.value)) {
    if (COUNTERS.has(key) && typeof a.value === 'number' && typeof b.value === 'number')
      return String(Math.max(a.value, b.value));
    return local;
  }
  const merged = mergeJson(a.value, b.value);
  return JSON.stringify(merged) === JSON.stringify(a.value) ? local : JSON.stringify(merged);
}

/** Merges the account's snapshot into this device's; entries only on one side are kept. */
export function mergeSnapshots(local: ProgressSnapshot, remote: ProgressSnapshot | null): ProgressSnapshot {
  if (!remote) return { ...local };
  const merged: ProgressSnapshot = {};
  for (const [key, value] of Object.entries(remote))
    if (isSyncedKey(key) && typeof value === 'string') merged[key] = value;
  for (const [key, value] of Object.entries(local))
    merged[key] = key in merged ? mergeEntry(key, value, merged[key]!) : value;
  return merged;
}

/** The entries that differ from what this device stores (what a merge would write back). */
export function changedEntries(local: ProgressSnapshot, merged: ProgressSnapshot): ProgressSnapshot {
  const changed: ProgressSnapshot = {};
  for (const [key, value] of Object.entries(merged)) if (local[key] !== value) changed[key] = value;
  return changed;
}

/** A cheap fingerprint, to tell whether anything changed since the last push. */
export function snapshotFingerprint(snapshot: ProgressSnapshot): string {
  let hash = 2166136261;
  const text = Object.keys(snapshot)
    .sort()
    .map((key) => `${key}\u0000${snapshot[key]}`)
    .join('\u0001');
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${text.length}:${(hash >>> 0).toString(36)}`;
}
