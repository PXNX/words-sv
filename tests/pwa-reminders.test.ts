import { describe, expect, it } from 'vitest';
import type { ReminderState } from '../src/lib/pwa/pwaReminders.js';
import {
  dateKeyFor,
  dueReminderTypes,
  minutesUntilNextLocalDate,
  previousDateKey,
  reminderNativeDigits,
  reminderNotification,
} from '../src/lib/pwa/pwaReminders.js';

const base: ReminderState = {
  enabled: true,
  timeZone: 'Europe/Berlin',
  dateKey: '2026-10-19',
  qualified: true,
  lastQualifiedDay: '2026-10-19',
  locale: 'en',
  dueWords: 0,
  readingTitle: null,
  weeklyReady: false,
  nativeDigits: false,
};

describe('pwa streak reminders', () => {
  it('derives the local date key around midnight', () => {
    expect(dateKeyFor('Europe/Berlin', new Date('2026-10-19T21:59:00Z'))).toBe('2026-10-19');
    expect(dateKeyFor('Europe/Berlin', new Date('2026-10-19T22:01:00Z'))).toBe('2026-10-20');
    expect(previousDateKey('2026-10-20')).toBe('2026-10-19');
  });

  it('reminds about a new day shortly after local midnight', () => {
    const result = dueReminderTypes(base, new Date('2026-10-19T23:30:00Z'));
    expect(result).toMatchObject({ dateKey: '2026-10-20', types: ['new_day'] });
  });

  it('reminds before midnight when the streak is at risk', () => {
    const state = { ...base, dateKey: '2026-10-20', qualified: false };
    const result = dueReminderTypes(state, new Date('2026-10-20T21:30:00Z'));
    expect(result).toMatchObject({ dateKey: '2026-10-20', types: ['deadline'] });
    expect(result.minutesRemaining).toBeGreaterThan(0);
    expect(result.minutesRemaining).toBeLessThanOrEqual(31);
  });

  it('stays quiet during the day and after qualifying', () => {
    const midday = new Date('2026-10-20T10:00:00Z');
    expect(dueReminderTypes({ ...base, dateKey: '2026-10-20', qualified: false }, midday).types).toEqual([]);
    expect(
      dueReminderTypes({ ...base, dateKey: '2026-10-20', qualified: true, lastQualifiedDay: '2026-10-20' }, midday)
        .types,
    ).toEqual([]);
  });

  it('reminds about due words during the day, and the deadline still wins', () => {
    const noon = new Date('2026-10-20T10:00:00Z');
    const due = { ...base, dateKey: '2026-10-20', qualified: false, lastQualifiedDay: null, dueWords: 3 };
    expect(dueReminderTypes(due, noon).types).toEqual(['due']);
    const urgent = { ...due, lastQualifiedDay: '2026-10-19' };
    expect(dueReminderTypes(urgent, noon).types).toEqual(['due']);
    const deadline = dueReminderTypes(urgent, new Date('2026-10-20T21:30:00Z'));
    expect(deadline.types).toEqual(['deadline']);
  });

  it('never fires while reminders are disabled', () => {
    expect(dueReminderTypes({ ...base, enabled: false }, new Date('2026-10-20T21:30:00Z')).types).toEqual([]);
  });

  it('counts minutes until the next local midnight', () => {
    const minutes = minutesUntilNextLocalDate('Europe/Berlin', new Date('2026-10-20T21:30:00Z'));
    expect(minutes).toBeGreaterThanOrEqual(29);
    expect(minutes).toBeLessThanOrEqual(31);
  });
});

describe('weekly recap reminder', () => {
  it('is announced on the day it was published, not on the days after', () => {
    const state = { ...base, dateKey: '2026-10-19', qualified: false, lastQualifiedDay: null, weeklyReady: true };
    expect(dueReminderTypes(state, new Date('2026-10-19T10:00:00Z')).types).toEqual(['weekly']);
    expect(dueReminderTypes(state, new Date('2026-10-20T10:00:00Z')).types).toEqual([]);
    expect(dueReminderTypes(state, new Date('2026-10-22T10:00:00Z')).types).toEqual([]);
  });
});

describe('reminder number format', () => {
  it('uses Western digits unless the learner picked native ones', () => {
    expect(reminderNotification('due', 'fa', 30, { count: 12 }).body).toContain('12');
    const native = reminderNotification('due', 'fa', 30, { count: 12, nativeDigits: true }).body;
    expect(native).toContain('۱۲');
    expect(native).not.toContain('12');
    expect(reminderNotification('deadline', 'ar', 45, { nativeDigits: true }).body).toContain('٤٥');
  });

  it('reads the digit choice the way the settings store it', () => {
    const storage = (values: Record<string, string>) => ({ getItem: (key: string) => values[key] ?? null });
    expect(
      reminderNativeDigits(
        storage({ 'wordcircle-format-source-v1': 'interface', 'wordcircle-interface-digits-v1': 'native' }),
      ),
    ).toBe(true);
    expect(
      reminderNativeDigits(
        storage({ 'wordcircle-format-source-v1': 'learning', 'wordcircle-interface-digits-v1': 'native' }),
      ),
    ).toBe(false);
    expect(reminderNativeDigits(null)).toBe(false);
  });
});
