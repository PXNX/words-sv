import { describe, expect, expectTypeOf, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { appVersion, compareVersions, isAppVersion, bumpVersion, latestVersion, parseVersion, type AppVersion } from '../src/lib/app/version';
import { ChangelogError, commitEntries, entriesMarkdown, groupByScope, parseChangelog, releaseAnchor, unseenReleases } from '../src/lib/app/changelog';
import { cutChangelog, fullChangelogLink } from '../scripts/release';

describe('versions', () => {
  it('parses versions and release candidates', () => {
    expect(parseVersion('1.0.0')).toEqual({ major: 1, minor: 0, patch: 0, rc: null });
    expect(parseVersion('v1.2.0-rc.1')).toEqual({ major: 1, minor: 2, patch: 0, rc: 1 });
    expect(parseVersion('1.02.0')).toBeNull();
    expect(isAppVersion('1.1.0')).toBe(true);
    expect(isAppVersion('v1.1.0')).toBe(false);
    expectTypeOf(appVersion('v1.1.0')).toEqualTypeOf<AppVersion>();
    expect(appVersion('v1.1.0')).toBe('1.1.0');
  });

  it('orders versions numerically, candidates before their release', () => {
    const sorted = ['1.10.0', '1.0.0', '1.2.0', '2.0.0', '1.2.0-rc.1'].sort(compareVersions);
    expect(sorted).toEqual(['1.0.0', '1.2.0-rc.1', '1.2.0', '1.10.0', '2.0.0']);
  });

  it('bumps semantic versions from the latest final tag', () => {
    expect(latestVersion([])).toBe('1.0.0');
    expect(latestVersion(['v1.0.0', 'v1.2.0', 'v1.10.1', 'v1.11.0-rc.1', 'nightly'])).toBe('1.10.1');
    expect(bumpVersion('1.10.1', 'minor')).toBe('1.11.0');
    expect(bumpVersion('1.10.1', 'patch')).toBe('1.10.2');
    expect(bumpVersion('1.10.1', 'major')).toBe('2.0.0');
    expect(bumpVersion('1.2.0-rc.2', 'patch')).toBe('1.2.1');
  });
});

const SAMPLE = `# Changelog

## Unreleased

### New
- Work in progress

## 2026-11-12

Formatting follows the learned language.

### New
- Format like setting
### Fixed
- Weekday names

## 2026-11-10

Baseline.

### New
- Everything
`;

describe('changelog', () => {
  it('lists UTC days newest first and skips unreleased work', () => {
    const releases = parseChangelog(SAMPLE);
    expect(releases.map((release) => release.date)).toEqual(['2026-11-12', '2026-11-10']);
    expect(releases[0]).toEqual({ date: '2026-11-12', summary: 'Formatting follows the learned language.', entries: { new: [{ scope: null, text: 'Format like setting' }], fixed: [{ scope: null, text: 'Weekday names' }] } });
  });

  it('rejects malformed entries', () => {
    expect(() => parseChangelog('## 2026.11 - 2026-11-12')).toThrow(ChangelogError);
    expect(() => parseChangelog('## 2026-02-30')).toThrow(ChangelogError);
    expect(() => parseChangelog('## 2026-11-12\n### Stuff\n- x')).toThrow('unknown section');
    expect(() => parseChangelog('## 2026-11-12\n- x')).toThrow('outside a section');
  });

  it('finds unseen days and names anchors', () => {
    const releases = parseChangelog(SAMPLE);
    expect(unseenReleases(releases, null)).toHaveLength(2);
    expect(unseenReleases(releases, '2026-11-10').map((release) => release.date)).toEqual(['2026-11-12']);
    expect(unseenReleases(releases, '2026-11-12')).toEqual([]);
    expect(releaseAnchor('2026-11-12')).toBe('2026-11-12');
  });

  it('keeps the real CHANGELOG.md valid', () => {
    const releases = parseChangelog(readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8'));
    expect(releases.length).toBeGreaterThan(0);
    expect(new Set(releases.map((release) => release.date)).size).toBe(releases.length);
  });

  it('ships the unreleased entries into the day of the release', () => {
    const { changelog, notes } = cutChangelog(SAMPLE, appVersion('1.2.0'), '2026-11-20', 'Next one.');
    const releases = parseChangelog(changelog);
    expect(releases[0]).toMatchObject({ date: '2026-11-20', summary: 'Next one.', entries: { new: [{ scope: null, text: 'Work in progress' }] } });
    expect(changelog).toMatch(/## Unreleased\n\n## 2026-11-20\n/u);
    expect(changelog).toContain('Versions: 1.2.0.');
    expect(notes).toContain('- Work in progress');
    expect(() => cutChangelog(changelog, appVersion('1.3.0'), '2026-11-21', 'Empty')).toThrow('Nothing to release');
  });

  it('merges a second release of the same day into the same day section', () => {
    const first = cutChangelog(SAMPLE, appVersion('1.2.0'), '2026-11-20', 'First.').changelog;
    const second = cutChangelog(`# C\n\n## Unreleased\n\n### Fixed\n- Later fix\n\n${first.slice(first.indexOf('## 2026-11-20'))}`, appVersion('1.2.1'), '2026-11-20', 'Second.');
    const releases = parseChangelog(second.changelog);
    const day = releases.filter((release) => release.date === '2026-11-20');
    expect(day).toHaveLength(1);
    expect(day[0]!.entries.new).toHaveLength(1);
    expect(day[0]!.entries.fixed).toHaveLength(1);
    expect(second.changelog).toContain('Versions: 1.2.0, 1.2.1.');
  });
});

describe('release notes from commits', () => {
  it('lists features and fixes with their scope, never docs or chore', () => {
    expect(commitEntries([
      'feat(pwa): offer updates in a bottom sheet',
      'fix(data): restore the directory listing.',
      'docs(todo): track the plan',
      'chore(release): 1.1.0',
      'refactor(format): cache week info',
      'feat(api)!: drop the old sync endpoint',
      'Merge branch main'
    ])).toEqual({
      new: [{ scope: 'pwa', text: 'Offer updates in a bottom sheet' }],
      fixed: [{ scope: 'data', text: 'Restore the directory listing' }],
      migration: [{ scope: 'api', text: 'Drop the old sync endpoint' }]
    });
  });

  it('merges commit entries into the unreleased section as scope-grouped bullets', () => {
    const { changelog } = cutChangelog('# C\n\n## Unreleased\n\n## 2026-11-10\n\nBase.\n\n### New\n- X\n', appVersion('1.1.0'), '2026-11-11', 'Next.', ['feat(a): add a', 'fix(b): fix b', 'chore(c): bump']);
    expect(changelog).toContain('## 2026-11-11\n\nNext.\n\n### New\n#### a\n- Add a\n\n### Fixed\n#### b\n- Fix b\n');
    expect(changelog).not.toContain('bump');
  });
});

describe('grouping by scope', () => {
  it('groups consecutive entries by scope, keeping unscoped ones first', () => {
    expect(groupByScope([
      { scope: null, text: 'Manual' },
      { scope: 'scribble', text: 'First scribble change' },
      { scope: 'bot', text: 'Bot change' },
      { scope: 'scribble', text: 'Second scribble change' }
    ])).toEqual([
      { scope: null, entries: ['Manual'] },
      { scope: 'scribble', entries: ['First scribble change', 'Second scribble change'] },
      { scope: 'bot', entries: ['Bot change'] }
    ]);
  });

  it('writes scope subheadings under each type in markdown', () => {
    const entries = commitEntries([
      'feat: a general improvement',
      'feat(bot): invite links',
      'feat(scribble): live rounds',
      'feat(bot): group games',
      'fix(grammar): word order'
    ]);
    expect(entriesMarkdown(entries)).toBe(
      '### New\n- A general improvement\n\n#### bot\n- Invite links\n- Group games\n\n#### scribble\n- Live rounds\n\n### Fixed\n#### grammar\n- Word order'
    );
  });

  it('reads scope subheadings back and keeps them per release', () => {
    const [newest, older] = parseChangelog('## 2026-11-12\n\nHi.\n\n### New\n- General\n\n#### bot\n- Scoped\n\n## 2026-11-10\n\nBase.\n\n### Fixed\n#### scribble\n- Older\n');
    expect(newest!.entries).toEqual({ new: [{ scope: null, text: 'General' }, { scope: 'bot', text: 'Scoped' }] });
    expect(older!.entries).toEqual({ fixed: [{ scope: 'scribble', text: 'Older' }] });
  });

  it('rejects a scope before its type and deduplicates by scope and text', () => {
    expect(() => parseChangelog('## 2026-11-12\n\n#### bot\n- Scoped\n')).toThrow('scope outside a section');
    expect(commitEntries(['feat(bot): same', 'feat(bot): same', 'feat(scribble): same'])).toEqual({
      new: [{ scope: 'bot', text: 'Same' }, { scope: 'scribble', text: 'Same' }]
    });
  });
});

describe('full changelog link', () => {
  it('compares the previous release with the new one', () => {
    expect(fullChangelogLink('PXNX/words-sv', '1.2.0', '1.3.0')).toBe('**Full Changelog**: https://github.com/PXNX/words-sv/compare/v1.2.0...v1.3.0');
  });
});

describe('changelog curation', () => {
  it('keeps internal commits out when the unreleased section was written', () => {
    const { changelog } = cutChangelog('# C\n\n## Unreleased\n\n### New\n- A visible feature\n\n## 2026-11-10\n\nBase.\n', appVersion('1.1.0'), '2026-11-11', 'Next.', ['fix(seo): internal route metadata', 'feat(home): visible thing']);
    expect(changelog).toContain('- A visible feature');
    expect(changelog).not.toContain('Internal route metadata');
    expect(changelog).not.toContain('Visible thing');
  });
});
