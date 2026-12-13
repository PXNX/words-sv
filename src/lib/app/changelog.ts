// Parses CHANGELOG.md (maintained by hand and scripts/release.ts) into typed day entries for the
// version history sheet (app/ChangelogSheet.svelte). The changelog is kept by UTC day, not by SemVer
// release: one `## YYYY-MM-DD` heading per day, newest first. The "Unreleased" section is skipped.

export const CHANGE_TYPES = ['new', 'improved', 'fixed', 'migration', 'known'] as const;
export type ChangeType = (typeof CHANGE_TYPES)[number];

const HEADINGS: Record<string, ChangeType> = {
  new: 'new',
  added: 'new',
  neu: 'new',
  improved: 'improved',
  changed: 'improved',
  verbessert: 'improved',
  fixed: 'fixed',
  behoben: 'fixed',
  migration: 'migration',
  breaking: 'migration',
  'migration / breaking': 'migration',
  'known issues': 'known',
  'bekannte probleme': 'known',
};

/** A single bullet, tagged with the Conventional Commit scope it came from (null when unscoped). */
export interface ChangeEntry {
  text: string;
  scope: string | null;
}

/** Entries grouped by change type; within each type they are grouped again by scope. */
export type ChangeEntries = Partial<Record<ChangeType, ChangeEntry[]>>;

export interface ChangeScopeGroup {
  scope: string | null;
  entries: string[];
}

export interface ChangelogRelease {
  /** The UTC day, ISO `YYYY-MM-DD`; also the entry's identity. */
  date: string;
  /** One-line English summary, shown as the day's highlight. */
  summary: string;
  entries: ChangeEntries;
}

export class ChangelogError extends Error {}

const DAY_HEADING = /^## (\d{4}-\d{2}-\d{2})\s*$/u;

const DAY = /^\d{4}-\d{2}-\d{2}$/u;

/** Whether a string is a UTC day heading value (`YYYY-MM-DD`) naming a real calendar day. */
export function isChangelogDay(value: string): boolean {
  if (!DAY.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Consecutive entries that share a scope, in first-appearance order (unscoped entries first). */
export function groupByScope(entries: readonly ChangeEntry[]): ChangeScopeGroup[] {
  const groups = new Map<string, ChangeScopeGroup>();
  for (const { scope, text } of entries) {
    const key = scope ?? '';
    let group = groups.get(key);
    if (!group) {
      group = { scope, entries: [] };
      groups.set(key, group);
    }
    group.entries.push(text);
  }
  return [...groups.values()];
}

export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let current: ChangelogRelease | null = null;
  let section: ChangeType | null = null;
  let scope: string | null = null;
  let skipping = false;
  for (const [index, raw] of markdown.split(/\r?\n/u).entries()) {
    const line = raw.trimEnd();
    const at = `line ${index + 1}`;
    if (line.startsWith('## ')) {
      section = null;
      scope = null;
      if (/^## \[?unreleased\]?/iu.test(line)) {
        current = null;
        skipping = true;
        continue;
      }
      const match = DAY_HEADING.exec(line);
      if (!match || !isChangelogDay(match[1]!))
        throw new ChangelogError(`${at}: expected "## YYYY-MM-DD", got "${line}"`);
      skipping = false;
      current = { date: match[1]!, summary: '', entries: {} };
      releases.push(current);
    } else if (skipping || !current) {
      continue;
    } else if (line.startsWith('### ')) {
      const type = HEADINGS[line.slice(4).trim().toLowerCase()];
      if (!type) throw new ChangelogError(`${at}: unknown section "${line.slice(4).trim()}"`);
      section = type;
      scope = null;
    } else if (line.startsWith('#### ')) {
      if (!section) throw new ChangelogError(`${at}: scope outside a section`);
      const name = line.slice(5).trim();
      if (!name) throw new ChangelogError(`${at}: empty scope`);
      scope = name;
    } else if (/^[-*] /u.test(line)) {
      if (!section) throw new ChangelogError(`${at}: entry outside a section`);
      (current.entries[section] ??= []).push({ scope, text: line.slice(2).trim() });
    } else if (line.trim() && !section && !current.summary) {
      current.summary = line.trim();
    }
  }
  const days = releases.map((release) => release.date);
  if (new Set(days).size !== days.length) throw new ChangelogError('duplicate day heading');
  return releases.sort((a, b) => b.date.localeCompare(a.date));
}

const COMMIT = /^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/u;

/**
 * Changelog entries from Conventional Commit subjects: `feat(scribble): …` keeps the scope so
 * entries can be grouped by it, `feat`: stays unscoped. `feat` → new, `fix` → fixed, a `!` marks a
 * breaking change (migration). docs, chore, refactor, test, ci, style and build stay internal.
 */
export function commitEntries(subjects: readonly string[]): ChangeEntries {
  const entries: ChangeEntries = {};
  for (const subject of subjects) {
    const match = COMMIT.exec(subject.trim());
    if (!match) continue;
    const [, kind, commitScope, breaking, text] = match;
    const type: ChangeType | null = breaking ? 'migration' : kind === 'feat' ? 'new' : kind === 'fix' ? 'fixed' : null;
    if (!type) continue;
    const scope = commitScope?.trim() || null;
    const entry: ChangeEntry = {
      scope,
      text: text!.charAt(0).toLocaleUpperCase('en') + text!.slice(1).replace(/\.$/u, ''),
    };
    const list = (entries[type] ??= []);
    if (!list.some((existing) => existing.scope === entry.scope && existing.text === entry.text)) list.push(entry);
  }
  return entries;
}

/** Markdown sections (### New, #### scribble …) for entries, in the canonical order. */
export function entriesMarkdown(entries: ChangeEntries): string {
  const headings: Record<ChangeType, string> = {
    new: 'New',
    improved: 'Improved',
    fixed: 'Fixed',
    migration: 'Migration',
    known: 'Known issues',
  };
  return CHANGE_TYPES.filter((type) => entries[type]?.length)
    .map((type) => {
      const body = groupByScope(entries[type]!)
        .map(
          ({ scope, entries: texts }) =>
            `${scope ? `#### ${scope}\n` : ''}${texts.map((text) => `- ${text}`).join('\n')}`,
        )
        .join('\n\n');
      return `### ${headings[type]}\n${body}`;
    })
    .join('\n\n');
}

/** Releases newer than the last one the learner has opened the page for. */
export function unseenReleases(releases: readonly ChangelogRelease[], lastSeen: string | null): ChangelogRelease[] {
  if (!lastSeen || !isChangelogDay(lastSeen)) return [...releases];
  return releases.filter((release) => release.date > lastSeen);
}

/** Anchor id for a day entry, e.g. `2026-12-07`. */
export function releaseAnchor(date: string): string {
  return date;
}
