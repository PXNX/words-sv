# Recipes

## Add a page

1. `src/routes/<name>/+page.svelte`: a thin wrapper around a feature component.
2. The component in `src/lib/<feature>/` (or reuse an existing one).
3. `src/lib/seo.ts`: add the route with `title`, `description` (≤ 160 chars), `kicker`, `icon`.
4. `vercel.json`: add the path to the rewrite pattern.
5. `bun run check` and `bun run test` (`tests/seo.test.ts` checks both the metadata and the rewrite).

## Add or change a message

1. Add the key to `messages/de.json` and `messages/en.json` (snake_case, same placeholders).
2. Other locales may stay empty (they fall back to German) but must not carry keys German lacks.
3. Regenerate paraglide (see `verification.md`), then use `m.your_key({ ...params }, { locale })`.
4. `tests/locales.test.ts` validates keys and placeholders.

## Add a game mode

1. A component in `src/lib/<feature>/` plus a route wrapper.
2. Register it in `src/lib/today/homeModes.ts` (id, href, group, channels, streak kind) so it shows
   on the home page and in the daily mix.
3. If it has a round-based streak, add the streak kind in `src/lib/streak/clientStreak.ts`.
4. Word-level practice logs answers with `logAnswer(...)` so progress and weak spots see it.
5. Tests for the pure parts (round building, scoring) in `tests/`.

## Log a learner's answer (for progress)

```ts
logAnswer(language, kind, `MODE:${itemId}`, correct, { level });
```

`kind` is the activity kind (`vocab`, `grammar`, `reading`, `listen`, `speak`, `mock`, …) used by
the progress page and the event log.

## Ship a version

```bash
bun scripts/release.ts "One-line summary"     # bumps package.json, cuts entries into today's day
```

The script bumps the SemVer version, moves the `## Unreleased` changelog entries into the current
UTC day section (the changelog is kept by day, see `agents.md`), commits, tags `vX.Y.Z`, pushes
and creates the GitHub release. Only user-facing entries belong there: no docs, chores, refactors,
backend internals or security details.

## Add a changelog entry

Under `## Unreleased` in `CHANGELOG.md`, in `### New` / `### Improved` / `### Fixed`, with a
`#### scope` line when it helps. Write it from the learner's point of view. The changelog is
bundled into the app and shown to learners.
