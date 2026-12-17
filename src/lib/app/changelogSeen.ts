// Remembers the newest day entry the learner has opened the version history for (per device).
import { isChangelogDay } from './changelog.js';

const LAST_SEEN_KEY = 'wordcircle-changelog-seen-v1';

export function lastSeenVersion(): string | null {
  try {
    const value = localStorage.getItem(LAST_SEEN_KEY);
    return value && isChangelogDay(value) ? value : null;
  } catch {
    return null;
  }
}

export function markVersionSeen(date: string) {
  try {
    localStorage.setItem(LAST_SEEN_KEY, date);
  } catch {
    /* storage is best effort: the marker only saves a repeat visit */
  }
}
