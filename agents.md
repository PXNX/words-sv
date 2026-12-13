# Agent rules

Everything an agent needs to work in this repository. There is no separate `CLAUDE.md`: this file
is the single source, and other agent tools (Claude Code, Codex, opencode, …) read it through
their own instruction file if they need one.

## Concurrent sessions

Other agent sessions may be working in this same checkout at the same time and may edit the same
files you are editing.

- Only commit your own changes. Stage files (or hunks) explicitly, e.g. `git add <file>` or
  `git add -p`, never `git add -A` / `git add .` / `git commit -a`.
- Before committing, review `git diff --staged` and make sure every staged line is yours. If a file
  contains both your edits and someone else's, stage only your hunks.
- Do not revert, reformat, stash, or "clean up" changes you did not make (no `git stash`,
  `git checkout -- <file>`, `git restore`, or `git reset --hard` on files touched by others).
- If an unexpected change blocks your work (e.g. breaks the build), mention it to the user
  instead of fixing or discarding it yourself.

## Where things live

SvelteKit app (static adapter, PWA), Svelte 5 runes, Paraglide i18n. Code is grouped by feature
under `src/lib/<feature>/`; each route in `src/routes/<mode>/+page.svelte` is a thin wrapper around
its feature's main component.

| Feature                                                          | Folder                                                                      | Entry points                                                                                                                                                                                                                    |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Word modes                                                       | `vocab/`, `circle/`, `wordle/`, `hangman/`, `grammar/` (+ `routes/grammar`) | `PronunciationMode.svelte`, `AlltagMode.svelte`, `CircleGame.svelte`, `WordleMode.svelte`, `HangmanMode.svelte`                                                                                                                 |
| Stories, reading, listening                                      | `story/`                                                                    | `StoryMode.svelte`, `ReadingMode.svelte`, `ListenMode.svelte`, cast in `stories.ts` / `StoryCharacter.svelte`                                                                                                                   |
| Conversation (on-device LLM, or scripted without AI)             | `conversation/`                                                             | `ConversationMode.svelte`, prompt in `conversation.ts`, partners in `partners.ts`, model in `localModel.svelte.ts` + `llm.worker.ts`; without AI `scripted.ts` + `dialogues.ts`, with/without AI choice in `aiChoice.svelte.ts` |
| Speech engines                                                   | `voice/` + `story/naturalVoices.svelte.ts`                                  | `voice/engines.ts` (registry), one `*.worker.ts` per model; see `docs/voice-engines.md`                                                                                                                                         |
| Background work, word audio                                      | `audio/`                                                                    | `backgroundJobs.svelte.ts`, `priorityQueue.ts`, `wordBank.svelte.ts`, `wav.ts`                                                                                                                                                  |
| Downloads, storage, offline                                      | `offline/` + `src/service-worker.ts`                                        | `resumableDownload.ts`, `downloadSpeed.ts`, `storage.ts`                                                                                                                                                                        |
| Settings                                                         | `settings/`, `state/settings.svelte.ts`                                     | `SettingsPanel.svelte`, `ModelManager.svelte`                                                                                                                                                                                   |
| Profile, avatar, rewards                                         | `profile/`                                                                  | `avatar.ts`, `cosmetics.ts` (rules) / `cosmetics.svelte.ts` (state), `AvatarEditor.svelte`, `ProfilePage.svelte` (the `/profile` page)                                                                                          |
| Home page                                                        | `home/`, `today/`                                                           | `HomeCast.svelte` (header), `HomeMix.svelte` (today's mix), plan in `todayPlan.ts`, mode catalog in `homeModes.ts`                                                                                                              |
| Progress, streak, review                                         | `progress/`, `streak/`, `review/`, `today/`                                 | `activity.ts`, `achievements.ts`, `clientStreak.ts`, `ledger.ts`; page panels in `ProgressProfile.svelte`, `ProgressStreak.svelte`, `ProgressAchievements.svelte`, `ExamCoach.svelte`, `MemoryMap.svelte`                       |
| Sound and haptics                                                | `feedback/`                                                                 | `sounds.ts`, `haptics.ts`                                                                                                                                                                                                       |
| PWA, reminders                                                   | `pwa/`, `reminders/`                                                        | `pwaInstall.svelte.ts`, `pwaUpdate.ts`, `pwaReminders.ts`                                                                                                                                                                       |
| App shell                                                        | `app/`, `routes/+layout.svelte`                                             | `StartupLoader.svelte`, `TutorialDialog.svelte`, changelog in `changelog.ts` + `ChangelogSheet.svelte`                                                                                                                          |
| Vocabulary data                                                  | `data/`                                                                     | `vocabulary.ts` (word pools per language and level)                                                                                                                                                                             |
| API server (runs next to its PostgreSQL database, not on Vercel) | `server/` + `api/proxy.ts`                                                  | `server/main.ts` (Bun server, hourly reminders), endpoints for streak sync, push, Telegram, progress sync; Vercel only forwards `/api/*` through `api/proxy.ts` to `API_ORIGIN`                                                 |
| Telegram bot (@word_circle_bot)                                  | `bot/` (Rust with PostgreSQL, runs as its own process, not on Vercel)       | `bot/src/main.rs`, `bot/src/store.rs`, see `bot/README.md`                                                                                                                                                                      |

## Conventions

- Pure logic goes in `.ts` files with a Vitest test in `tests/` (add it to
  `tests/vitest.server.config.ts`); reactive state in `.svelte.ts`. Keep pure files free of `$state`
  imports so they stay testable.
- Heavy work (models, encoding) runs in a `*.worker.ts` behind a small client module; anything
  that can wait goes through `audio/priorityQueue.ts` as `'background'`.
- Everything runs on the device; do not add cloud LLM or TTS calls. The opt-in exceptions are Edge
  voices and OpenRouter with the learner's own key (`conversation/openRouter.ts`,
  `cloudModel.svelte.ts`), which the router in `localModel.svelte.ts` uses only when the learner
  turned it on.
- User-facing text goes in `messages/de.json` and `messages/en.json` (German is the base locale;
  other locales fall back to it). Keep message keys **snake_case**: paraglide renames camelCase
  keys (`mode_grammarTopics` becomes `mode_grammartopics1`), and the lazy message lookup in
  `src/lib/i18n/messages.ts` then cannot find them and renders an empty string.
- `bun run lint`, `bun run check`, `bun run test` and `bun run build` are clean on `main`, and CI
  runs the same four. `bun lint` and `bun fmt` are Bun's built-in linter and formatter (configured
  in `bunfig.toml`); the app, tests, scripts, the API server in `server/` and the Vercel proxy in
  `api/` are all TypeScript.
- Never claim a run is clean without seeing it: run `bun run lint` and `bun run test` too, not only
  `bun run check` - lint catches unused imports/`any`, and the tests catch message, SEO, RTL and
  changelog problems.

## Page and UI rules

- Use logical CSS properties (`margin-inline-start`, `padding-inline`, `text-align: start`,
  `border-inline-start`), never physical `left`/`right`/`margin-left`, so Persian and Arabic
  (right-to-left) layouts stay correct. `tests/rtl-css.test.ts` enforces this.
- Every new route needs a page entry in `src/lib/seo.ts` (title, description, kicker, icon) and a
  rewrite pattern in `vercel.json`; `tests/seo.test.ts` enforces both.
- Animations:
  - Never stack two animations (or an animation plus a hover rule) that both set `transform` on
    the same element - the later one wins and the first silently stops. Animate a wrapper/inner
    element instead, or use the individual `rotate` / `translate` / `scale` properties.
  - An entry animation with `fill-mode: both` and a `transform` keyframe overrides later hover
    transforms; prefer keyframes that animate individual properties or a child element.
  - Every new animation or hover transform needs a `@media (prefers-reduced-motion: reduce)`
    fallback.
  - `will-change` only on elements that actually animate, and remove it when the animation goes.
- Big route files are being split: a route's `+page.svelte` stays a thin wrapper; the panels live
  as components in the feature folder (`home/HomeCast.svelte`, `progress/ProgressStreak.svelte`,
  …). Keep new sections out of the route files.

## Changelog and versions

- `CHANGELOG.md` is kept by **UTC day**: one `## YYYY-MM-DD` heading per day, newest first. Add
  entries under `## Unreleased` while working.
- **Every user-facing change gets an entry**, in the same piece of work that makes it: a new
  feature, a visible UI/UX change, or a fix the learner can notice. Write it from the learner's
  point of view ("Fold the version history by day", not "refactor parseChangelog").
- **Keep out of the changelog:** docs, chores, refactors, tests, lint/type clean-ups, and anything
  internal or sensitive - backend/API/database/deployment specifics, server or host names,
  endpoints, credentials, security details. The changelog is bundled into the app (`releases.ts`)
  and shown to learners, so it must read like a product announcement, not an engineering log.
- There are **no version numbers and no SemVer tags**: a change is identified by the UTC day it
  shipped. `bun scripts/release.ts "One-line summary"` moves the unreleased entries into today's
  day section, commits and pushes. Settings shows the build day, not a version.

## Committing

- Every feature change must be committed automatically before ending the turn. No uncommitted
  feature work left behind.
- Commit feature by feature: one coherent slice per commit (rules layer, store, UI + messages,
  tests), never one big dump.
- Each commit should build on its own and have a message that says what that feature does,
  prefixed `feat(<mode>)`, `fix(<mode>)`, `chore(<mode>)`, `docs(<mode>)` or `refactor(<mode>)`;
  `<mode>` is the game / system touched (e.g. `home`, `profile`, `settings`, `streak`).
- Do not push after every commit. Commit feature by feature and leave the commits local; push
  only when the user asks for it (or when shipping a version).
- Push in batches, not commit by commit: every push to `main` triggers Vercel and its CI, and
  frequent pushes hit Vercel's rate limits and make deployments fail. Collect a few commits
  (roughly 3-10) before one `git push`, and never retry a rate-limited deploy in a loop.
- If work was interrupted, pick up exactly where it left off; do not summarize prior turns to the
  user.

## Git workflow

- Commit directly onto `main`, feature by feature. Do not push after every commit: the commits
  stay local until the user asks for a push. Do not create feature branches or pull requests
  unless asked.
- Only commit your own changes. Other work may be in progress in the same working tree, so stage
  files explicitly and leave unrelated changes alone.

## Running things on this machine

- The dev server is pinned to **port 5317** (`vite.config.ts`, `strictPort`): other projects on
  this machine use 5173 and the ports around it, so never let it drift. Start it with
  `bun run dev`, and stop it (`pkill -f "vite dev"`) when done - do not leave it running.
- For visual checks use the T3 browser preview: open a tab, snapshot (text mode on models without
  image input), evaluate what you need, then close the tab and stop the dev server.
- Every change that touches how a page looks gets a visual check before you report it done: load
  the route at desktop and phone width, confirm there is no horizontal overflow, no error page and
  no new console errors, and look at the states you changed (empty, filled, won, dark mode). When no
  browser is attached, say so and fall back to SSR/DOM checks and component tests - never claim a
  visual check you did not do.
- This host has limited RAM (12 Gi shared by many services): run heavy commands (`check`, `test`,
  `build`) with `bun --smol` where possible, one at a time, and bound them with `timeout`.
