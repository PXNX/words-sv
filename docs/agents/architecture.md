# Architecture

WordCircle is one repository with three runtimes that share TypeScript types and the PostgreSQL
schema:

```
Browser (static SvelteKit PWA)  ──/api/*──▶  API server (Bun)  ──▶  PostgreSQL
        ▲                                        ▲
        │ Mini App / deep links                  │ Telegram webhooks
        └────────────── Telegram ◀───────────────┘
                         ▲
                  Bot (Rust, long-polling)
```

## The web app

- **SvelteKit with the static adapter**: the whole app is prerendered into `build/` and served as
  files. Vercel only serves those files, rewrites page paths to their `index.html` (`vercel.json`)
  and forwards `/api/*` to the API server (`api/proxy.ts`).
- **Routing**: `src/routes/<mode>/+page.svelte` is a thin wrapper. The real component sits in the
  matching feature folder, e.g. `src/routes/conversation/+page.svelte` renders
  `src/lib/conversation/ConversationMode.svelte`.
- **State**: Svelte 5 runes. A global store is a singleton class in `src/lib/state/*.svelte.ts`
  (`settings`, `cloudSync`); feature-local state lives in its folder (`aiChoice.svelte.ts`,
  `conversationAudio.svelte.ts`, …). Pure logic is plain `.ts` and testable without a DOM.
- **Persistence** is `localStorage` for settings and small progress, IndexedDB for the event log and
  larger data. Nothing is stored server-side unless the learner links Telegram.
- **Everything on device**: models, speech and vocabulary all run in the browser. Heavy work runs
  in `*.worker.ts` modules; anything that can wait goes through `audio/priorityQueue.ts`.

## The API server (`server/`)

A Bun HTTP server next to the database. It handles the Telegram login/start flows, streak and
progress sync, push reminders, statistics, the Stars store and the Telegram group games, and serves
the opt-in public profiles (`server/profile/public.ts`, looked up by a random share code - never the
Telegram id). Routes live under `server/<area>/index.ts` and are small functions over a `Database`
interface; `server/_lib/` holds the shared pieces (store, Telegram helpers, the mock database used
in tests and mock mode). Every table is created both in `database-schema.sql` and by the endpoint
that uses it (`CREATE TABLE IF NOT EXISTS`), so a deployment needs no manual migration step.

### Live rooms (`/play`)

`server/_lib/rooms.ts` keeps every room in the server's memory; nothing is written to the database, so
a restart closes the open rooms and only one server process may answer `/api/games/rooms`. A page
holds one `state` request open (up to 8 s, well below the proxy's limit) that answers as soon as the
room's version changes; there are no server timers, each request first settles what the clock has
decided since. `src/lib/rooms/protocol.ts` holds the game list, times and points both sides share.

- **Race games** (`wordle`, `hangman`, `anagram`, `pairs`, `quiz`, `circle`): every page builds the same
  puzzle from the room's seed (`raceContent.ts`) and reports its own score. The server knows no words.
- **Stage games** (`scribble`, `taboo`): one player performs, the server judges the guesses, and the word
  only travels to those who may know it.

To add a race: a builder in `raceContent.ts` with a test, a component in `src/lib/rooms/races/`, and the
entries in `protocol.ts` and `games.ts`. To try it alone, run the API server with `TELEGRAM_MOCK=1` and
open `/play` in two tabs; each tab is its own player.

## The Telegram bot (`bot/`)

A separate Rust process (tokio + reqwest + teloxide) that long-polls Telegram, forwards one-time
`/start` payloads to the API server and posts group games. It has its own README.

## Vocabulary data (`src/lib/data/`)

- `vocabulary.ts`: the language list, level list and helpers.
- `<language>.<level>.json`: the word pools, keyed by the word's spelling, with definitions,
  metadata and article/gender information.
- Stories and reading texts are code (`src/lib/story/stories.ts`, `germanStories.ts`,
  `readingTexts.ts`), with generated stories woven around the learner's own words
  (`generated.ts`).

## Where a change usually belongs

| You change ...                              | Touch                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| What a mode shows or does                   | the feature component in `src/lib/<feature>/`                           |
| Something shared (card, button, sound)      | `src/app.css`, `src/lib/feedback/`, the owning feature                  |
| Text the learner reads                      | `messages/de.json` + `messages/en.json`                                 |
| A page's metadata                           | `src/lib/seo.ts` and the route list in `vercel.json`                    |
| A new hub page                              | `src/routes/<page>/+page.svelte` (thin wrapper) + the feature component |
| Streak, sync, Telegram, games on the server | `server/` (+ `database-schema.sql`)                                     |
| The bot                                     | `bot/`                                                                  |
| A release                                   | `CHANGELOG.md` (by UTC day), `bun scripts/release.ts`                   |
