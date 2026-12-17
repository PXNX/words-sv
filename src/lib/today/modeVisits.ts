const KEY = 'wordcircle-mode-visits-v1';

function read(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markModeVisited(id: string) {
  if (typeof localStorage === 'undefined' || !id) return;
  const seen = new Set(read());
  if (seen.has(id)) return;
  seen.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...seen]));
  } catch {
    /* storage is best effort: a mode simply counts as unvisited */
  }
}

export function hasVisitedMode(id: string): boolean {
  return read().includes(id);
}

export function visitedModes(): Set<string> {
  return new Set(read());
}
