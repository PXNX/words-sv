// Ships a version: bumps the semantic version (minor by default), moves the "Unreleased" entries
// of CHANGELOG.md into the UTC day of the release (the changelog is kept by day, not by version),
// updates package.json, commits, tags, pushes and creates the GitHub release with those notes.
//
//   bun scripts/release.ts "One-line summary" [--major | --patch] [--dry-run]
//
// Run it on a clean, pushed `main`. The summary is the highlight shown in the app's changelog.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { commitEntries, entriesMarkdown, isChangelogDay, parseChangelog, type ChangeEntries, type ChangeEntry, type ChangeType } from '../src/lib/app/changelog.js';
import { bumpVersion, latestVersion, type AppVersion } from '../src/lib/app/version.js';

/**
 * Moves the Unreleased section under a new heading, adding the `feat`/`fix` commits since the last
 * tag (docs and chore commits never show up); throws when there is nothing to release.
 */
export function cutChangelog(markdown: string, version: AppVersion, date: string, summary: string, commitSubjects: readonly string[] = []): { changelog: string; notes: string } {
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
  if (!body) throw new Error('Nothing to release: no entries under "Unreleased" and no feat/fix commits');

  // The day of the release: merge into its section when it already exists, else open one on top.
  const dayStart = markdown.search(new RegExp(`^## ${date}\\s*$`, 'mu'));
  let changelog: string;
  if (dayStart >= 0) {
    const dayEnd = markdown.slice(dayStart + 1).search(/^## /mu);
    const dayStop = dayEnd < 0 ? markdown.length : dayStart + 1 + dayEnd;
    const dayBlock = markdown.slice(dayStart, dayStop);
    const versions = /^Versions: (.+)$/mu.exec(dayBlock)?.[1]?.split(/,\s*/u).map((entry) => entry.trim().replace(/\.$/u, '')).filter(Boolean) ?? [];
    const existing = parseChangelog(dayBlock)[0]?.entries ?? {};
    const merged: ChangeEntries = {};
    for (const source of [existing, entries]) {
      for (const [type, items] of Object.entries(source) as Array<[ChangeType, ChangeEntry[]]>) {
        const list = (merged[type] ??= []);
        for (const item of items) if (!list.some((e) => e.scope === item.scope && e.text === item.text)) list.push(item);
      }
    }
    const daySummary = parseChangelog(dayBlock)[0]?.summary || summary.trim();
    const block = `## ${date}\n\n${daySummary}\n\n${entriesMarkdown(merged)}\n\nVersions: ${[...versions, version].join(', ')}.\n\n`;
    changelog = `${markdown.slice(0, start)}## Unreleased\n\n${markdown.slice(end, dayStart)}${block}${markdown.slice(dayStop)}`;
  } else {
    const block = `## ${date}\n\n${summary.trim()}\n\n${body}\n\nVersions: ${version}.\n\n`;
    changelog = `${markdown.slice(0, start)}## Unreleased\n\n${block}${markdown.slice(end)}`;
  }
  changelog = changelog.replace(/\n{3,}/gu, '\n\n');
  parseChangelog(changelog);
  return { changelog, notes: `${summary.trim()}\n\n${body}\n` };
}

/** GitHub's "Full Changelog" line: every commit between the previous release and this one. */
export function fullChangelogLink(repository: string, previous: string, version: string): string {
  return `**Full Changelog**: https://github.com/${repository}/compare/v${previous}...v${version}`;
}

function run(command: string, args: string[], dryRun: boolean) {
  console.log(`$ ${command} ${args.join(' ')}`);
  if (!dryRun) execFileSync(command, args, { stdio: 'inherit' });
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const summary = args.find((arg) => !arg.startsWith('--'));
  if (!summary) throw new Error('Usage: bun scripts/release.ts "One-line summary" [--major | --patch] [--dry-run]');

  if (execFileSync('git', ['status', '--porcelain', '--', 'CHANGELOG.md', 'package.json'], { encoding: 'utf8' }).trim()) {
    throw new Error('CHANGELOG.md or package.json has uncommitted changes');
  }
  execFileSync('git', ['fetch', '--tags', '--quiet']);
  const tags = execFileSync('git', ['tag', '--list', 'v*'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const now = new Date();
  const bump = args.includes('--major') ? 'major' : args.includes('--patch') ? 'patch' : 'minor';
  const version = bumpVersion(latestVersion(tags), bump);
  const date = now.toISOString().slice(0, 10);
  const previous = latestVersion(tags);
  const subjects = execFileSync('git', ['log', '--format=%s', `v${previous}..HEAD`], { encoding: 'utf8' }).split('\n').filter(Boolean).reverse();
  const { changelog, notes } = cutChangelog(readFileSync('CHANGELOG.md', 'utf8'), version, date, summary, subjects);
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  pkg.version = version;

  const repository = execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], { encoding: 'utf8' }).trim();
  const releaseNotes = `${notes}\n${fullChangelogLink(repository, previous, version)}\n`;
  console.log(`Releasing ${version}\n\n${releaseNotes}`);
  if (!dryRun) {
    writeFileSync('CHANGELOG.md', changelog);
    writeFileSync('package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  }
  run('git', ['add', 'CHANGELOG.md', 'package.json'], dryRun);
  run('git', ['commit', '-m', `chore(release): ${version}`], dryRun);
  run('git', ['tag', '-a', `v${version}`, '-m', `WordCircle ${version}: ${summary}`], dryRun);
  run('git', ['push', 'origin', 'HEAD', `v${version}`], dryRun);
  run('gh', ['release', 'create', `v${version}`, '--title', `WordCircle ${version}`, '--notes', releaseNotes], dryRun);
}
