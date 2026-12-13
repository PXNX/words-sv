/*
 * A backup of everything the app keeps on the device in localStorage (settings, progress,
 * streak, review queue, flags, …): one JSON file the learner can keep and load back later.
 * IndexedDB (the event log) and downloaded models are not part of it. Pure list handling; the
 * page adds the file download and the confirmation.
 */
export const BACKUP_VERSION = 1;
export const BACKUP_PREFIX = 'wordcircle-';

export type Backup = {
  app: 'wordcircle';
  version: number;
  exportedAt: string;
  entries: Record<string, string>;
};

type ReadableStorage = {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
};
type WritableStorage = ReadableStorage & { setItem(key: string, value: string): void; removeItem(key: string): void };

/** Every WordCircle entry of a storage, as a backup object. */
export function collectBackup(storage: ReadableStorage, now = new Date()): Backup {
  const entries: Record<string, string> = {};
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key || !key.startsWith(BACKUP_PREFIX)) continue;
    const value = storage.getItem(key);
    if (value !== null) entries[key] = value;
  }
  return { app: 'wordcircle', version: BACKUP_VERSION, exportedAt: now.toISOString(), entries };
}

/** The backup as a pretty JSON file. */
export function backupJson(backup: Backup): string {
  return JSON.stringify(backup, null, 2) + '\n';
}

/** Reads a backup file back, or null when it is not a WordCircle backup. */
export function parseBackup(text: string): Backup | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;
  const backup = value as Partial<Backup>;
  if (
    backup.app !== 'wordcircle' ||
    typeof backup.version !== 'number' ||
    !backup.entries ||
    typeof backup.entries !== 'object'
  )
    return null;
  // A newer file may carry keys this build does not know; the shared ones still restore.
  const entries: Record<string, string> = {};
  for (const [key, entry] of Object.entries(backup.entries)) {
    if (key.startsWith(BACKUP_PREFIX) && typeof entry === 'string') entries[key] = entry;
  }
  return {
    app: 'wordcircle',
    version: backup.version,
    exportedAt: typeof backup.exportedAt === 'string' ? backup.exportedAt : '',
    entries,
  };
}

/**
 * Writes a backup back. `replace` clears the app's current entries first (a full restore);
 * otherwise the backup is merged over them. Returns how many entries were written.
 */
export function restoreBackup(
  storage: WritableStorage,
  backup: Backup,
  { replace = true }: { replace?: boolean } = {},
): number {
  if (replace) {
    const existing: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(BACKUP_PREFIX)) existing.push(key);
    }
    for (const key of existing) storage.removeItem(key);
  }
  let written = 0;
  for (const [key, value] of Object.entries(backup.entries)) {
    storage.setItem(key, value);
    written += 1;
  }
  return written;
}
