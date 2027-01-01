import { describe, expect, it } from 'vitest';
import { parseChangelog } from '../src/lib/app/changelog';
import { briefChange, whatsNew, WHATS_NEW_FEATURE_LENGTH, WHATS_NEW_MAX_FEATURES } from '../src/lib/app/whatsNew';

const releases = parseChangelog(`## 2026-11-12

Two.

### New
${Array.from({ length: 8 }, (_, index) => `- Feature ${index + 1}`).join('\n')}
### Fixed
- Bug a
- Bug b

## 2026-11-10

One.

### New
- Older feature
### Fixed
- Older bug
`);

describe("what's new after an update", () => {
  it('shows features of every unseen release and counts the fixes', () => {
    const news = whatsNew(releases, '2026-11-08', true)!;
    expect(news.releases.map((release) => release.date)).toEqual(['2026-11-12', '2026-11-10']);
    expect(news.features).toHaveLength(WHATS_NEW_MAX_FEATURES);
    expect(news.moreFeatures).toBe(9 - WHATS_NEW_MAX_FEATURES);
    expect(news.fixes).toBe(3);
  });

  it('stays quiet on a fresh install and when everything was seen', () => {
    expect(whatsNew(releases, null, false)).toBeNull();
    expect(whatsNew(releases, '2026-11-12', true)).toBeNull();
  });

  it('shows only the newest release to a returning learner who never saw the sheet', () => {
    expect(whatsNew(releases, null, true)!.releases.map((release) => release.date)).toEqual(['2026-11-12']);
  });

  it('keeps the sheet brief with three short features', () => {
    expect(WHATS_NEW_MAX_FEATURES).toBe(3);
    expect(briefChange('First sentence. Second sentence.')).toBe('First sentence.');
    const long = `${'word '.repeat(40)}end`;
    expect(briefChange(long).length).toBeLessThanOrEqual(WHATS_NEW_FEATURE_LENGTH);
    expect(briefChange(long).endsWith('…')).toBe(true);
    const news = whatsNew(
      parseChangelog(`## 2026-11-13\n\nLong.\n\n### New\n- ${long}\n- Short one.\n- Short two.\n- Short three.`),
      '2026-11-12',
      true,
    )!;
    expect(news.features).toHaveLength(3);
    expect(news.features[0]!.endsWith('…')).toBe(true);
    expect(news.moreFeatures).toBe(1);
  });
});
