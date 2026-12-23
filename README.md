# WordCircle

A local-first language-learning app that feels like a game table: word games, stories you read or
listen to, speaking practice and exam preparation, for **German, English, French, Italian, Spanish,
Portuguese and Ukrainian**, from A1 to C2.

The web app is a static SvelteKit PWA - everything runs on the device, no account or cloud key is
needed to practise. An optional API server next to a PostgreSQL database syncs streaks and serves
the Telegram group games; a Telegram bot ([@word_circle_bot](https://t.me/word_circle_bot)) posts
them into chats and opens the app as a Mini App.

## What is inside

- **Word games** - crossword-style word circles, Wordle, Hangman, Anagram, Pairs, Taboo, Scribble
  (alone, with a friend or in a Telegram group).
- **Playing together** - live rooms for up to eight players with just a code: races on the same puzzle
  and rounds where one player draws or describes and the others guess.
- **Stories, reading and listening** - illustrated stories with your own character in the cast,
  reading texts with comprehension questions, and audio stories.
- **Speaking and writing** - pronunciation, shadowing, speaking prompts, sentence building, full
  texts scored with a level rubric.
- **Conversation** - chat with Mia, Tom or Lilith using the on-device language model, with scripted
  dialogues where no model can run. Text, voice, or audio-to-audio (hands-free, with barge-in).
- **Exam prep** - a placement test and a timed mock exam per level (reading, text comprehension,
  listening, grammar, writing, speaking) with a detailed result.
- **Progress** - daily streak with embers and freezes, achievements, weekly recap, a profile page
  with your character and the friends you invite.

## Getting started

```bash
bun install --frozen-lockfile
bun run dev        # http://localhost:5317
```

The dev server is pinned to **port 5317** (`strictPort`), so it never collides with another Vite app
on this machine. Vocabulary, voices and models are downloaded on the device when a mode first needs
them.

The Telegram login can be tried without a bot, token or database: run the API server in mock mode
(an in-memory fake database) and the app in dev mode.

```bash
TELEGRAM_MOCK=1 bun server/main.ts   # API server with the fake Telegram database
VITE_TELEGRAM_MOCK=1 bun run dev     # the app calls that server instead of refusing
```

## Commands

| Command                     | What it does                                      |
| --------------------------- | ------------------------------------------------- |
| `bun run dev`               | Dev server on port 5317                           |
| `bun run build`             | Production build (static) plus Open Graph images  |
| `bun run check`             | Svelte and TypeScript check                       |
| `bun run check:fast`        | TypeScript-only check with Bun's built-in checker |
| `bun run test`              | Bun's test runner (Vitest-compatible)             |
| `bun run lint`              | ESLint                                            |
| `bun run fmt` / `fmt:check` | Format / verify formatting                        |
| `bun run qa:content`        | Vocabulary definition checks                      |
| `bun run test:e2e`          | Playwright end-to-end tests                       |

`bun run ci` runs lint, checks and tests. On a memory-tight machine, run heavy commands one at a
time under `bun --smol` and a `timeout`.

## Project layout

Code is grouped by feature under `src/lib/<feature>/`; each route in `src/routes/<mode>/+page.svelte`
is a thin wrapper around its feature's main component.

| Area                      | Where                                                                                                                                                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routes                    | `src/routes/` (home, games, stories, reading, listen, conversation, grammar, mock, placement, profile + a shared profile under `/profile/<code>`, invite, store, progress, repeat, dictionary, insights, settings, Widerruf/legal pages) |
| Word modes                | `src/lib/vocab/`, `circle/`, `wordle/`, `hangman/`, `grammar/`, `pairs/`, `taboo/`, `scribble/`                                                                                                                                          |
| Stories and audio         | `src/lib/story/` (`StoryMode`, `ReadingMode`, `ListenMode`, cast, speech)                                                                                                                                                                |
| Conversation and models   | `src/lib/conversation/`                                                                                                                                                                                                                  |
| Speech engines            | `src/lib/voice/`, `src/lib/story/naturalVoices.svelte.ts`                                                                                                                                                                                |
| Assessment and exam prep  | `src/lib/assessment/`                                                                                                                                                                                                                    |
| Profile, progress, streak | `src/lib/profile/` (`ProfilePage`, `InvitePage`, `ProfileIdentity`, levels), `progress/`, `streak/`, `review/`                                                                                                                           |
| Settings and app shell    | `src/lib/settings/`, `app/`, `src/routes/+layout.svelte`                                                                                                                                                                                 |
| Vocabulary data           | `src/lib/data/` (`vocabulary.ts`, `<language>.<level>.json`)                                                                                                                                                                             |
| API server                | `server/`, `api/proxy.ts` (streak/progress sync, Telegram, push, store, public profiles, group games)                                                                                                                                    |
| Telegram bot              | `bot/` (Rust, see `bot/README.md`)                                                                                                                                                                                                       |
| Tests                     | `tests/` (`bun test`, configured in `bunfig.toml`)                                                                                                                                                                                       |
| Scripts                   | `scripts/` (content QA, brand images, releases, budgets)                                                                                                                                                                                 |

## Privacy

Everything runs on the device. The only opt-in exceptions are Edge voices and OpenRouter with the
learner's own key, used only when the learner turns them on. A live room sends the player's chosen name, look and moves
to the app's server while it is open. Progress is saved locally and, if the
learner links Telegram, synced to the app's server.

## Docs

- For agents and contributors: [agents.md](agents.md) (rules) and [docs/agents/](docs/agents/) (reference).
- General: [deployment](docs/deploy.md), [offline](docs/offline.md), [right-to-left](docs/rtl.md),
  [voice engines](docs/voice-engines.md), [TTS research](docs/tts-research.md),
  [experiments](docs/experiments.md).
