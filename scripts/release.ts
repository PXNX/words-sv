// Ships the changelog: moves the "Unreleased" entries of CHANGELOG.md into the current UTC day
// (there are no version numbers - the history is kept by day), commits and pushes.
//
//   bun scripts/release.ts "One-line summary" [--dry-run]
//
// Run it on a clean, pushed `main`. The summary is the highlight shown in the app's changelog.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import {
  commitEntries,
  entriesMarkdown,
  isChangelogDay,
  parseChangelog,
  type ChangeEntries,
  type ChangeEntry,
  type ChangeType,
} from '../src/lib/app/changelog.js';

/**
 * Moves the Unreleased entries into the section of `date` (merging when the day already has one),
 * adding the `feat`/`fix` commits as entries only when none were written by hand (docs and chore
 * commits never show up); throws when there is nothing to ship.
 */
export function cutChangelog(
  markdown: string,
  date: string,
  summary: string,
  commitSubjects: readonly string[] = [],
): { changelog: string; notes: string } {
  if (!isChangelogDay(date)) throw new Error(`Not a UTC day: ${date}`);
  const start = markdown.search(/^## \[?unreleased\]?.*$/imu);
  if (start < 0) throw new Error('CHANGELOG.md has no "## Unreleased" section');
  const headingEnd = markdown.indexOf('\n', start) + 1;
  const nextDay = markdown.slice(headingEnd).search(/^## /mu);
  const end = nextDay < 0 ? markdown.length : headingEnd + nextDay;
  const manual = parseChangelog(`## 2000-01-01\n\n${markdown.slice(headingEnd, end)}`)[0]?.entries ?? {};
  // Curated Unreleased entries say what the learner sees; commits only fill in when none were
  // written, so internal fixes never leak into the changelog.
  const fromCommits = Object.keys(manual).length ? {} : commitEntries(commitSubjects);
  const entries: ChangeEntries = {};
  for (const source of [manual, fromCommits]) {
    for (const [type, items] of Object.entries(source) as Array<[ChangeType, ChangeEntry[]]>) {
      const list = (entries[type] ??= []);
      for (const item of items) {
        if (!list.some((existing) => existing.scope === item.scope && existing.text === item.text)) list.push(item);
      }
    }
  }
  const body = entriesMarkdown(entries);
  if (!body) throw new Error('Nothing to ship: no entries under "Unreleased" and no feat/fix commits');

  // The day of the ship: merge into its section when it already exists, else open one on top.
  const dayStart = markdown.search(new RegExp(`^## ${date}\\s*$`, 'mu'));
  let changelog: string;
  if (dayStart >= 0) {
    const dayEnd = markdown.slice(dayStart + 1).search(/^## /mu);
    const dayStop = dayEnd < 0 ? markdown.length : dayStart + 1 + dayEnd;
    const dayBlock = markdown.slice(dayStart, dayStop);
    const existing = parseChangelog(dayBlock)[0]?.entries ?? {};
    const merged: ChangeEntries = {};
    for (const source of [existing, entries]) {
      for (const [type, items] of Object.entries(source) as Array<[ChangeType, ChangeEntry[]]>) {
        const list = (merged[type] ??= []);
        for (const item of items)
          if (!list.some((e) => e.scope === item.scope && e.text === item.text)) list.push(item);
      }
    }
    const daySummary = parseChangelog(dayBlock)[0]?.summary || summary.trim();
    const block = `## ${date}\n\n${daySummary}\n\n${entriesMarkdown(merged)}\n\n`;
    changelog = `${markdown.slice(0, start)}## Unreleased\n\n${markdown.slice(end, dayStart)}${block}${markdown.slice(dayStop)}`;
  } else {
    const block = `## ${date}\n\n${summary.trim()}\n\n${body}\n\n`;
    changelog = `${markdown.slice(0, start)}## Unreleased\n\n${block}${markdown.slice(end)}`;
  }
  changelog = changelog.replace(/\n{3,}/gu, '\n\n');
  parseChangelog(changelog);
  return { changelog, notes: `${summary.trim()}\n\n${body}\n` };
}

function run(command: string, args: string[], dryRun: boolean) {
  console.log(`$ ${command} ${args.join(' ')}`);
  if (!dryRun) execFileSync(command, args, { stdio: 'inherit' });
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const summary = args.find((arg) => !arg.startsWith('--'));
  if (!summary) throw new Error('Usage: bun scripts/release.ts "One-line summary" [--dry-run]');

  if (execFileSync('git', ['status', '--porcelain', '--', 'CHANGELOG.md'], { encoding: 'utf8' }).trim()) {
    throw new Error('CHANGELOG.md has uncommitted changes');
  }
  const date = new Date().toISOString().slice(0, 10);
  const subjects = execFileSync('git', ['log', '--format=%s', 'origin/main..HEAD'], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
    .reverse();
  const { changelog, notes } = cutChangelog(readFileSync('CHANGELOG.md', 'utf8'), date, summary, subjects);
  console.log(`Shipping ${date}\n\n${notes}`);
  if (!dryRun) writeFileSync('CHANGELOG.md', changelog);
  run('git', ['add', 'CHANGELOG.md'], dryRun);
  run('git', ['commit', '-m', `chore(changelog): ${date}`], dryRun);
  run('git', ['push', 'origin', 'main'], dryRun);
}
