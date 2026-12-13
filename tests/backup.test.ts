import { describe, expect, it } from 'vitest';
import { backupJson, collectBackup, parseBackup, restoreBackup } from '../src/lib/state/backup';
import { memoryStorage } from './support/storage';

describe('backup and restore', () => {
  it('collects only the app entries', () => {
    const backup = collectBackup(
      memoryStorage({ 'wordcircle-first-name-v1': 'Alex', 'other-app': 'x', 'wordcircle-streak-state-v1': '{}' }),
      new Date('2026-12-07T10:00:00Z'),
    );
    expect(Object.keys(backup.entries).sort()).toEqual(['wordcircle-first-name-v1', 'wordcircle-streak-state-v1']);
    expect(backup).toMatchObject({ app: 'wordcircle', version: 1, exportedAt: '2026-12-07T10:00:00.000Z' });
  });

  it('round-trips through the file text', () => {
    const storage = memoryStorage({ 'wordcircle-first-name-v1': 'Alex' });
    const backup = collectBackup(storage);
    const parsed = parseBackup(backupJson(backup));
    expect(parsed?.entries).toEqual(backup.entries);
    expect(parseBackup('{"app":"other"}')).toBeNull();
    expect(parseBackup('not json')).toBeNull();
    expect(parseBackup('{"app":"wordcircle","version":1,"entries":{"evil":"x"}}')?.entries).toEqual({});
  });

  it('replaces or merges when restoring', () => {
    const backup = {
      app: 'wordcircle' as const,
      version: 1,
      exportedAt: '',
      entries: { 'wordcircle-first-name-v1': 'Mia' },
    };
    const replaced = memoryStorage({ 'wordcircle-first-name-v1': 'Alex', 'wordcircle-old': 'stale' });
    expect(restoreBackup(replaced, backup)).toBe(1);
    expect(replaced.getItem('wordcircle-first-name-v1')).toBe('Mia');
    expect(replaced.getItem('wordcircle-old')).toBeNull();

    const merged = memoryStorage({ 'wordcircle-old': 'kept' });
    restoreBackup(merged, backup, { replace: false });
    expect(merged.getItem('wordcircle-old')).toBe('kept');
    expect(merged.getItem('wordcircle-first-name-v1')).toBe('Mia');
  });
});
