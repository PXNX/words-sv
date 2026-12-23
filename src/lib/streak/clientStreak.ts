import { publishReminderState, reminderLocale, reminderNativeDigits } from '../pwa/pwaReminders.js';
import { useProShield } from './proShield.js';
import { callApi } from '../api/client.js';
import { StreakReplySchema, type ServerStreak } from '../api/schemas.js';

export type StreakEvent =
  | 'sync'
  | 'vocab_correct'
  | 'circle_completed'
  | 'definitions_completed'
  | 'wordle_completed'
  | 'reading_completed'
  | 'story_completed'
  | 'grammar_correct'
  | 'listen_completed'
  | 'pronunciation_practised'
  | 'hangman_completed'
  | 'anagram_completed'
  | 'pairs_completed'
  | 'taboo_completed'
  | 'alltag_correct'
  | 'sentence_completed'
  | 'reward_collected';

export type StreakMode =
  | 'vocab'
  | 'circle'
  | 'definitions'
  | 'wordle'
  | 'reading'
  | 'story'
  | 'grammar'
  | 'listen'
  | 'pronunciation'
  | 'hangman'
  | 'anagram'
  | 'pairs'
  | 'taboo'
  | 'alltag'
  | 'sentence';

export type ClientStreak = {
  dateKey: string;
  vocabCorrect: number;
  circleCompleted: boolean;
  definitionsCompleted: boolean;
  wordleCompleted: boolean;
  readingCompleted: boolean;
  storyCompleted: boolean;
  grammarCorrect: number;
  listenCompleted: boolean;
  pronunciationAttempts: number;
  hangmanCompleted: boolean;
  anagramCompleted: boolean;
  pairsCompleted: boolean;
  tabooCompleted: boolean;
  alltagCorrect: number;
  sentenceCompleted: boolean;
  qualified: boolean;
  streakCount: number;
  bestStreak: number;
  lastQualifiedDay: string | null;
  /** The ISO week whose Pro shield bridged a missed day, so it is used once a week. */
  proShieldWeek: string | null;
  vocabularyGoal: number;
  minutesRemaining: number;
  // One earned freeze bridges a single missed day, so a long streak does not vanish overnight.
  freezes: number;
  // Freezes bought with Stars, kept separately so a server sync cannot overwrite them.
  paidFreezes: number;
  // Every qualified day counts toward the streak history.
  qualifiedDays: number;
  // Finishing today's challenge unlocks one ember; collecting FREEZE_EVERY embers forges a freeze.
  rewardCollected: boolean;
  embers: number;
};

export const VOCABULARY_GOALS = [5, 8, 12] as const;
export const GRAMMAR_GOAL = 5;
export const PRONUNCIATION_GOAL = 10;
export const ALLTAG_GOAL = 5;
export const FREEZE_EVERY = 7;
export const MAX_FREEZES = 2;
const DEFAULT_VOCABULARY_GOAL = 8;

const DEVICE_KEY = 'wordcircle-streak-device-v1';
const STREAK_KEY = 'wordcircle-streak-state-v1';
const DAILY_GOAL_KEY = 'wordcircle-daily-goal-v1';
// Remembers a broken-but-repairable streak for the rest of the day, so opening the app before
// the repair session does not erase the count we are about to restore.
const REPAIR_KEY = 'wordcircle-streak-repair-v1';
const PAID_FREEZE_KEY = 'wordcircle-paid-freezes-v1';
export const REPAIR_WORDS = 5;

export type StreakRepair = { dateKey: string; streakCount: number; bestStreak: number };

let resolvedTimeZone: string | null = null;
export function timeZone() {
  // The zone cannot change under a running page; rebuilding the formatter for it was pure cost.
  resolvedTimeZone ??= Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  return resolvedTimeZone;
}
let dayFormat: { timeZone: string; formatter: Intl.DateTimeFormat } | null = null;
function dayFormatter(zone: string) {
  if (dayFormat?.timeZone !== zone)
    dayFormat = {
      timeZone: zone,
      formatter: new Intl.DateTimeFormat('en-CA', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }),
    };
  return dayFormat.formatter;
}
export function dateKey(now = new Date()) {
  const pieces = dayFormatter(timeZone()).formatToParts(now);
  const value = Object.fromEntries(
    pieces.filter((piece) => piece.type !== 'literal').map((piece) => [piece.type, piece.value]),
  );
  return `${value.year}-${value.month}-${value.day}`;
}
export function previousDate(key: string) {
  const value = new Date(`${key}T12:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() - 1);
  return value.toISOString().slice(0, 10);
}
export function minutesLeft(now = new Date()) {
  const today = dateKey(now);
  let probe = now.getTime() + 27 * 60 * 60 * 1000;
  while (dateKey(new Date(probe)) === today) probe += 6 * 60 * 60 * 1000;
  let low = now.getTime();
  let high = probe;
  while (high - low > 1_000) {
    const middle = Math.floor((low + high) / 2);
    if (dateKey(new Date(middle)) === today) low = middle;
    else high = middle;
  }
  return Math.max(0, Math.ceil((high - now.getTime()) / 60_000));
}

function daysBetween(earlier: string, later: string) {
  const start = Date.parse(`${earlier}T12:00:00.000Z`);
  const end = Date.parse(`${later}T12:00:00.000Z`);
  return Math.round((end - start) / (24 * 60 * 60 * 1000));
}

export function normalizeVocabularyGoal(value: unknown): number {
  const numeric = Number(value);
  return (VOCABULARY_GOALS as readonly number[]).includes(numeric) ? numeric : DEFAULT_VOCABULARY_GOAL;
}

const PRO_KEY = 'wordcircle-pro-v1';

/** Until when this device's Telegram account has Pro (epoch ms), as the store last reported it. */
export function readProUntil(): number | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const until = Number(JSON.parse(localStorage.getItem(PRO_KEY) ?? 'null')?.until);
    return Number.isFinite(until) && until > 0 ? until : null;
  } catch {
    return null;
  }
}

export function writeProUntil(until: number | null) {
  if (typeof localStorage === 'undefined') return;
  try {
    if (until) localStorage.setItem(PRO_KEY, JSON.stringify({ until }));
    else localStorage.removeItem(PRO_KEY);
  } catch {
    /* Pro still applies on the server */
  }
}

/** Stars-bought freezes live outside the synced streak, so they survive a server reply. */
export function readPaidFreezes(): number {
  if (typeof localStorage === 'undefined') return 0;
  const count = Number(localStorage.getItem(PAID_FREEZE_KEY));
  return Number.isSafeInteger(count) && count > 0 ? Math.min(count, 10) : 0;
}

// The account reports every freeze it ever sold, not how many are left, so the spent ones are
// remembered here: a refresh must not hand a used freeze back.
const PAID_FREEZE_SPENT_KEY = 'wordcircle-paid-freezes-spent-v1';

export function readSpentPaidFreezes(): number {
  if (typeof localStorage === 'undefined') return 0;
  const count = Number(localStorage.getItem(PAID_FREEZE_SPENT_KEY));
  return Number.isSafeInteger(count) && count > 0 ? count : 0;
}

export function writeSpentPaidFreezes(count: number) {
  if (typeof localStorage === 'undefined') return;
  try {
    const value = Math.max(0, Math.floor(count));
    if (value) localStorage.setItem(PAID_FREEZE_SPENT_KEY, String(value));
    else localStorage.removeItem(PAID_FREEZE_SPENT_KEY);
  } catch {
    /* Storage may be full; the count stays as it was. */
  }
}

/** Reconciles with the account's lifetime freeze purchases, keeping already spent ones spent. */
export function syncPaidFreezes(bought: number) {
  writePaidFreezes(Math.max(0, Math.floor(bought) - readSpentPaidFreezes()));
}

export function writePaidFreezes(count: number) {
  if (typeof localStorage === 'undefined') return;
  try {
    const value = Math.min(Math.max(0, Math.floor(count)), 10);
    if (value) localStorage.setItem(PAID_FREEZE_KEY, String(value));
    else localStorage.removeItem(PAID_FREEZE_KEY);
  } catch {
    /* A full storage must not interrupt the streak. */
  }
}

export function readDailyGoal(): number {
  if (typeof localStorage === 'undefined') return DEFAULT_VOCABULARY_GOAL;
  return normalizeVocabularyGoal(localStorage.getItem(DAILY_GOAL_KEY));
}

export function deviceId() {
  if (typeof localStorage === 'undefined') return 'server-render-placeholder';
  let value = localStorage.getItem(DEVICE_KEY);
  if (!value) {
    value = crypto.randomUUID().replaceAll('-', '');
    localStorage.setItem(DEVICE_KEY, value);
  }
  return value;
}

function defaultState(now = new Date()): ClientStreak {
  return {
    dateKey: dateKey(now),
    vocabCorrect: 0,
    circleCompleted: false,
    definitionsCompleted: false,
    wordleCompleted: false,
    readingCompleted: false,
    storyCompleted: false,
    grammarCorrect: 0,
    listenCompleted: false,
    pronunciationAttempts: 0,
    hangmanCompleted: false,
    anagramCompleted: false,
    pairsCompleted: false,
    tabooCompleted: false,
    alltagCorrect: 0,
    sentenceCompleted: false,
    qualified: false,
    streakCount: 0,
    bestStreak: 0,
    lastQualifiedDay: null,
    proShieldWeek: null,
    vocabularyGoal: readDailyGoal(),
    minutesRemaining: minutesLeft(now),
    freezes: 0,
    paidFreezes: readPaidFreezes(),
    qualifiedDays: 0,
    rewardCollected: false,
    embers: 0,
  };
}

function numberField(value: unknown, fallback = 0) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : fallback;
}

// Devices from before the daily reward keep their progress toward the next freeze.
function embersField(saved: Partial<ClientStreak>) {
  return saved.embers === undefined
    ? numberField(saved.qualifiedDays) % FREEZE_EVERY
    : Math.min(FREEZE_EVERY, numberField(saved.embers));
}

function rememberRepair(dateKeyValue: string, saved: Partial<ClientStreak>) {
  if (typeof localStorage === 'undefined') return;
  const streakCount = numberField(saved.streakCount);
  if (streakCount < 1) return;
  const repair: StreakRepair = {
    dateKey: dateKeyValue,
    streakCount,
    bestStreak: numberField(saved.bestStreak),
  };
  try {
    localStorage.setItem(REPAIR_KEY, JSON.stringify(repair));
  } catch {
    /* Storage may be full; the streak just resets. */
  }
}

/** Reads a stored state into today's shape, consuming one freeze when it can bridge one missed day. */
export function readStreak(now = new Date()) {
  if (typeof localStorage === 'undefined') return defaultState(now);
  try {
    const saved = JSON.parse(localStorage.getItem(STREAK_KEY) ?? 'null') as Partial<ClientStreak> | null;
    const today = dateKey(now);
    if (!saved) return defaultState(now);
    const goal = normalizeVocabularyGoal(saved.vocabularyGoal ?? readDailyGoal());
    if (saved.dateKey !== today) {
      const yesterday = previousDate(today);
      let lastQualifiedDay = typeof saved.lastQualifiedDay === 'string' ? saved.lastQualifiedDay : null;
      let freezes = Math.min(MAX_FREEZES, numberField(saved.freezes));
      let paidFreezes = readPaidFreezes();
      let proShieldWeek = typeof saved.proShieldWeek === 'string' ? saved.proShieldWeek : null;
      let spentPaidFreeze = false;
      const missedYesterday = Boolean(
        lastQualifiedDay && lastQualifiedDay < yesterday && daysBetween(lastQualifiedDay, yesterday) === 1,
      );
      // Pro forgives one missed day a week before a freeze is spent.
      const shield = missedYesterday ? useProShield(yesterday, readProUntil(), proShieldWeek) : null;
      if (shield) {
        ({ lastQualifiedDay, proShieldWeek } = shield);
      } else if (missedYesterday && freezes > 0) {
        freezes -= 1;
        lastQualifiedDay = yesterday;
      } else if (missedYesterday && paidFreezes > 0) {
        // A bought freeze is the last line of defence, after Pro and earned freezes.
        paidFreezes -= 1;
        writePaidFreezes(paidFreezes);
        writeSpentPaidFreezes(readSpentPaidFreezes() + 1);
        lastQualifiedDay = yesterday;
        spentPaidFreeze = true;
      } else if (missedYesterday) {
        // One missed day is repairable with a short session later that day instead of losing months.
        rememberRepair(today, saved);
      }
      const streakCount = lastQualifiedDay && lastQualifiedDay >= yesterday ? numberField(saved.streakCount) : 0;
      const rolledOver: ClientStreak = {
        ...defaultState(now),
        vocabularyGoal: goal,
        streakCount,
        bestStreak: Math.max(numberField(saved.bestStreak), streakCount),
        lastQualifiedDay,
        proShieldWeek,
        freezes,
        paidFreezes,
        qualifiedDays: numberField(saved.qualifiedDays),
        embers: embersField(saved),
      };
      // Persist the bridged day: a second read in the same session must not spend a bought freeze
      // twice. What is stored is today's fresh state, not yesterday's progress under today's date.
      if (spentPaidFreeze) writeStreak(rolledOver);
      return rolledOver;
    }
    return {
      ...defaultState(now),
      ...saved,
      dateKey: today,
      vocabCorrect: numberField(saved.vocabCorrect),
      grammarCorrect: numberField(saved.grammarCorrect),
      pronunciationAttempts: numberField(saved.pronunciationAttempts),
      alltagCorrect: numberField(saved.alltagCorrect),
      circleCompleted: Boolean(saved.circleCompleted),
      definitionsCompleted: Boolean(saved.definitionsCompleted),
      wordleCompleted: Boolean(saved.wordleCompleted),
      readingCompleted: Boolean(saved.readingCompleted),
      storyCompleted: Boolean(saved.storyCompleted),
      listenCompleted: Boolean(saved.listenCompleted),
      hangmanCompleted: Boolean(saved.hangmanCompleted),
      anagramCompleted: Boolean(saved.anagramCompleted),
      pairsCompleted: Boolean(saved.pairsCompleted),
      tabooCompleted: Boolean(saved.tabooCompleted),
      sentenceCompleted: Boolean(saved.sentenceCompleted),
      qualified: Boolean(saved.qualified),
      vocabularyGoal: goal,
      minutesRemaining: minutesLeft(now),
      freezes: Math.min(MAX_FREEZES, numberField(saved.freezes)),
      paidFreezes: readPaidFreezes(),
      qualifiedDays: numberField(saved.qualifiedDays),
      rewardCollected: Boolean(saved.rewardCollected),
      embers: embersField(saved),
    };
  } catch {
    return defaultState(now);
  }
}

const DAY_COUNTERS = ['vocabCorrect', 'grammarCorrect', 'pronunciationAttempts', 'alltagCorrect'] as const;
const DAY_FLAGS = [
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
] as const;

/**
 * The server's streak over the device's: every field the server sent wins, the rest stay. Today's
 * progress never goes backwards though: answers given while the request was on its way are not in
 * the reply yet, so the higher counter and every finished mode are kept and the day settled again.
 */
export function mergeServerStreak(local: ClientStreak, server: ServerStreak): ClientStreak {
  const values: Record<string, unknown> = { ...local };
  for (const [key, value] of Object.entries(server)) if (value !== undefined) values[key] = value;
  const merged = values as ClientStreak;
  if (merged.dateKey !== local.dateKey) return merged;
  // A reply that has not seen today's collected reward yet (sent before it, or overtaken by a newer
  // one) must not take it back: the reward and the ember and freeze it paid out stay as they are.
  if (local.rewardCollected && !merged.rewardCollected) {
    merged.rewardCollected = true;
    merged.embers = local.embers;
    merged.freezes = local.freezes;
  }
  let ahead = false;
  for (const key of DAY_COUNTERS) {
    if (local[key] > merged[key]) {
      merged[key] = local[key];
      ahead = true;
    }
  }
  for (const key of DAY_FLAGS) {
    if (local[key] && !merged[key]) {
      merged[key] = true;
      ahead = true;
    }
  }
  return ahead ? settleQualification(merged) : merged;
}

export function writeStreak(state: ClientStreak) {
  if (typeof localStorage !== 'undefined') localStorage.setItem(STREAK_KEY, JSON.stringify(state));
  return state;
}

export function qualifiesToday(state: ClientStreak): boolean {
  return (
    state.vocabCorrect >= state.vocabularyGoal ||
    state.circleCompleted ||
    state.definitionsCompleted ||
    state.wordleCompleted ||
    state.readingCompleted ||
    state.storyCompleted ||
    state.grammarCorrect >= GRAMMAR_GOAL ||
    state.listenCompleted ||
    state.pronunciationAttempts >= PRONUNCIATION_GOAL ||
    state.hangmanCompleted ||
    state.anagramCompleted ||
    state.pairsCompleted ||
    state.tabooCompleted ||
    state.alltagCorrect >= ALLTAG_GOAL ||
    state.sentenceCompleted
  );
}

/* Qualifies the day if the counters now meet the goal. An already-qualified day stays qualified,
   even when the learner raises the goal afterwards. */
function settleQualification(state: ClientStreak, force = false): ClientStreak {
  const qualifies = force || qualifiesToday(state) || state.qualified;
  const next = { ...state, qualified: qualifies };
  if (!qualifies || state.qualified) {
    next.bestStreak = Math.max(next.bestStreak, next.streakCount);
    return next;
  }
  next.qualifiedDays = state.qualifiedDays + 1;
  // A last qualified day that is not in the past means the clock went back (a flight west, a changed
  // time zone): that day already counted, so the streak stays as it is instead of starting over.
  const ahead = Boolean(state.lastQualifiedDay && state.lastQualifiedDay >= state.dateKey);
  if (ahead) next.streakCount = Math.max(1, state.streakCount);
  else next.streakCount = state.lastQualifiedDay === previousDate(state.dateKey) ? state.streakCount + 1 : 1;
  next.lastQualifiedDay = ahead ? state.lastQualifiedDay : state.dateKey;
  next.bestStreak = Math.max(state.bestStreak, next.streakCount);
  return next;
}

/** Whether today's challenge is done and its ember still waits to be collected. */
export function rewardReady(state: ClientStreak): boolean {
  return state.qualified && !state.rewardCollected;
}

/* Collects today's ember once. A full set of embers turns into a freeze as soon as there is room
   for one, so embers collected while both freezes are stocked are not lost. */
export function collectReward(state: ClientStreak): ClientStreak {
  if (!rewardReady(state)) return state;
  const next = { ...state, rewardCollected: true, embers: Math.min(FREEZE_EVERY, state.embers + 1) };
  if (next.embers >= FREEZE_EVERY && next.freezes < MAX_FREEZES) {
    next.freezes += 1;
    next.embers = 0;
  }
  return next;
}

export function applyLocalEvent(current: ClientStreak, event: StreakEvent, now = new Date()) {
  const base = readStreak(now);
  const start = current.dateKey === base.dateKey ? { ...base, ...current, dateKey: base.dateKey } : base;
  const next: ClientStreak = { ...start, minutesRemaining: minutesLeft(now) };
  if (event === 'vocab_correct') next.vocabCorrect += 1;
  if (event === 'circle_completed') next.circleCompleted = true;
  if (event === 'definitions_completed') next.definitionsCompleted = true;
  if (event === 'wordle_completed') next.wordleCompleted = true;
  if (event === 'reading_completed') next.readingCompleted = true;
  if (event === 'story_completed') next.storyCompleted = true;
  if (event === 'grammar_correct') next.grammarCorrect += 1;
  if (event === 'listen_completed') next.listenCompleted = true;
  if (event === 'pronunciation_practised') next.pronunciationAttempts += 1;
  if (event === 'hangman_completed') next.hangmanCompleted = true;
  if (event === 'anagram_completed') next.anagramCompleted = true;
  if (event === 'pairs_completed') next.pairsCompleted = true;
  if (event === 'taboo_completed') next.tabooCompleted = true;
  if (event === 'alltag_correct') next.alltagCorrect += 1;
  if (event === 'sentence_completed') next.sentenceCompleted = true;
  if (event === 'reward_collected') return writeStreak(collectReward(next));
  return writeStreak(settleQualification(next));
}

/** Changing the goal must not take a qualified day away, but a lower goal can qualify the day at once. */
export function setStreakGoal(current: ClientStreak, goal: number, now = new Date()) {
  const base = readStreak(now);
  const start = current.dateKey === base.dateKey ? { ...base, ...current, dateKey: base.dateKey } : base;
  const next = { ...start, vocabularyGoal: normalizeVocabularyGoal(goal), minutesRemaining: minutesLeft(now) };
  if (typeof localStorage !== 'undefined') localStorage.setItem(DAILY_GOAL_KEY, String(next.vocabularyGoal));
  return writeStreak(settleQualification(next));
}

function storedRepairCandidate(now = new Date()): StreakRepair | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(REPAIR_KEY) ?? 'null') as Partial<StreakRepair> | null;
    if (!parsed || parsed.dateKey !== dateKey(now)) return null;
    if (numberField(parsed.streakCount) < 1) return null;
    return {
      dateKey: parsed.dateKey,
      streakCount: numberField(parsed.streakCount),
      bestStreak: numberField(parsed.bestStreak),
    };
  } catch {
    return null;
  }
}

/** A broken streak that yesterday’s short session can restore, or null. */
export function repairCandidate(now = new Date()): StreakRepair | null {
  const streak = readStreak(now);
  const candidate = storedRepairCandidate(now);
  if (!candidate) return null;
  // Once today is qualified — normally or by repair — there is nothing left to restore.
  if (streak.qualified || streak.lastQualifiedDay === previousDate(streak.dateKey)) return null;
  return candidate;
}

/** Restores the streak and counts today, so the repair session ends the day qualified. */
export function repairStreak(now = new Date()) {
  const current = readStreak(now);
  const candidate = storedRepairCandidate(now);
  if (!candidate) return current;
  if (typeof localStorage !== 'undefined') localStorage.removeItem(REPAIR_KEY);
  const repaired = settleQualification(
    {
      ...current,
      lastQualifiedDay: previousDate(current.dateKey),
      streakCount: candidate.streakCount,
      bestStreak: Math.max(current.bestStreak, candidate.bestStreak, candidate.streakCount),
    },
    true,
  );
  return writeStreak(repaired);
}

/** Clearing a candidate the learner declined; the rolled-over state is saved so it stays gone. */
export function dismissRepair(now = new Date()) {
  if (typeof localStorage === 'undefined') return;
  const state = readStreak(now);
  if (storedRepairCandidate(now)) localStorage.removeItem(REPAIR_KEY);
  writeStreak(state);
}

export type LilithMood = 'loving' | 'happy' | 'sad' | 'surprised';

/**
 * Lilith's face for the streak header: in love from five days on, content once today is
 * qualified, sad about a broken or repairable streak, and playfully shocked while a live streak
 * still waits for its session.
 */
export function lilithMood(state: ClientStreak, repair: StreakRepair | null = null): LilithMood {
  if (state.streakCount >= 5) return 'loving';
  if (state.qualified) return 'happy';
  if (repair || (state.streakCount === 0 && state.bestStreak > 0)) return 'sad';
  return 'surprised';
}

const lilithFaces = { loving: 'laughing', happy: 'happy', sad: 'sad', surprised: 'surprised' } as const;

export function lilithFace(mood: LilithMood) {
  return lilithFaces[mood];
}

export function modeDone(state: ClientStreak, mode: StreakMode): boolean {
  if (mode === 'vocab') return state.vocabCorrect >= state.vocabularyGoal;
  if (mode === 'circle') return state.circleCompleted;
  if (mode === 'definitions') return state.definitionsCompleted;
  if (mode === 'wordle') return state.wordleCompleted;
  if (mode === 'reading') return state.readingCompleted;
  if (mode === 'story') return state.storyCompleted;
  if (mode === 'grammar') return state.grammarCorrect >= GRAMMAR_GOAL;
  if (mode === 'listen') return state.listenCompleted;
  if (mode === 'hangman') return state.hangmanCompleted;
  if (mode === 'anagram') return state.anagramCompleted;
  if (mode === 'pairs') return state.pairsCompleted;
  if (mode === 'taboo') return state.tabooCompleted;
  if (mode === 'alltag') return state.alltagCorrect >= ALLTAG_GOAL;
  if (mode === 'sentence') return state.sentenceCompleted;
  return state.pronunciationAttempts >= PRONUNCIATION_GOAL;
}

// Streak requests are numbered as they leave; a reply older than one already applied describes an
// older server state (replies can arrive out of order) and is dropped instead of undoing the newer one.
let requestSequence = 0;
let appliedSequence = 0;

/** Sends the device's streak and merges the server's reply into what the device stores by then. */
async function sendStreak(event: StreakEvent, snapshot: ClientStreak): Promise<ClientStreak | null> {
  const sequence = ++requestSequence;
  const { streak } = await callApi('/api/streak/progress', StreakReplySchema, {
    body: {
      deviceId: deviceId(),
      timeZone: timeZone(),
      locale: reminderLocale(),
      nativeDigits: reminderNativeDigits(),
      event,
      snapshot,
    },
  });
  if (sequence < appliedSequence) return null;
  appliedSequence = sequence;
  return writeStreak(mergeServerStreak(readStreak(), streak));
}

/**
 * Sends an event that `applyLocalEvent` already counted on the device. The reply is merged into
 * what the device stores by then, not into the state the request left with, so events recorded
 * while it was on its way survive.
 */
export function pushStreak(event: StreakEvent, optimistic: ClientStreak): Promise<ClientStreak> {
  void publishReminderState(optimistic);
  // The /api functions only exist on Vercel; under `vite dev` every call would just 404.
  if (import.meta.env?.DEV) return Promise.resolve(optimistic);
  return new Promise((resolve) => {
    // One request at a time: while it is on the wire, further events replace each other here. The
    // next snapshot already contains their effect (the server merges counters with max), so a
    // burst of answers costs one round trip instead of one request per answer.
    if (queuedPush) {
      queuedPush.event = event;
      queuedPush.snapshot = optimistic;
      queuedPush.waiters.push(resolve);
    } else {
      queuedPush = { event, snapshot: optimistic, waiters: [resolve] };
    }
    void drainPushQueue();
  });
}

let queuedPush: {
  event: StreakEvent;
  snapshot: ClientStreak;
  waiters: Array<(state: ClientStreak) => void>;
} | null = null;
let pushing = false;

async function drainPushQueue() {
  if (pushing) return;
  pushing = true;
  try {
    while (queuedPush) {
      const { event, snapshot, waiters } = queuedPush;
      queuedPush = null;
      let saved: ClientStreak | null = null;
      try {
        saved = await sendStreak(event, snapshot);
      } catch {
        /* Offline play retains the local cache and retries with the next event. */
      }
      const state = saved ?? readStreak();
      if (saved) void publishReminderState(saved);
      for (const resolve of waiters) resolve(state);
    }
  } finally {
    pushing = false;
  }
}

export async function syncStreak(event: StreakEvent, fallback = readStreak()) {
  return pushStreak(event, applyLocalEvent(fallback, event));
}

export async function syncStreakGoal(goal: number, fallback = readStreak()) {
  const optimistic = setStreakGoal(fallback, goal);
  void publishReminderState(optimistic);
  if (import.meta.env?.DEV) return optimistic;
  try {
    // Merged into what the device stores by the time the reply arrives, like pushStreak, so events
    // counted meanwhile are not overwritten by the state the request left with.
    const saved = await sendStreak('sync', optimistic);
    if (saved) return saved;
  } catch {
    /* Local goal still applies; the next event retries it. */
  }
  return readStreak();
}
