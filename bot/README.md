# ptb-words

Lives in the words-sv repository under `bot/`.

Telegram bot [@word_circle_bot](https://t.me/word_circle_bot) for the WordCircle language app
([words-sv](https://words-sv.vercel.app)).

- Opens WordCircle as a Mini App (menu button and `/start`).
- Takes **voluntary Telegram Stars donations** (`/spenden`, `/donate`, or the deep link
  `https://t.me/word_circle_bot?start=donate`). A donation unlocks nothing
  and is **never refunded**; `/paysupport` explains this, as Telegram requires for Stars payments.
- Links the legal pages that live in WordCircle: `/terms`, `/privacy`, `/imprint`.
- Forwards the app's one-time `/start` links (`l_…` sign-in, `r_…` reminders, `i_…` invites) to
  WordCircle's `/api/telegram/start` and replies with the result. Needs `TELEGRAM_BRIDGE_SECRET`, the
  same value the app's server has.
- In groups the bot only posts Telegram game messages (picture, Play button, the group's scoreboard),
  never other messages: `/games` posts all games (Wordle, Hangman, Word quiz, Scribble), `/games <id>`
  or `/scribble` one of them, and typing `@word_circle_bot` in any chat offers them as inline game results.
  `/top` shows the group's scoreboards. Play opens the mode with a session from WordCircle's server,
  which puts every finished round on the game message's board (`setGameScore`). Each game has to be
  created once with @BotFather (`/newgame`) under its short name: `wordle`, `hangman`, `vocab`, `scribble`
  (a 640×360 picture each: `static/telegram/game-<id>-640.png`). A game not created yet is left out
  (and logged) until it is.
- Scribble: players take turns drawing a word in WordCircle, live. Whoever presses Play watches the
  drawing appear and guesses on that page; guesses show as speech bubbles over the players' faces. The
  faster the right guess, the more points for guesser and drawer; after five rounds the page shows the
  winner. The rounds run in WordCircle's server (`server/_lib/scribbleGame.ts`); nothing goes to the chat.
- `/version` shows the WordCircle version (from the repository's `package.json`, or `APP_VERSION`
  when only `bot/` is deployed) with a link to its changelog entry.
- `/set_cmd` (admins only) sets the profile photo (`res/img/profile.jpg`), name, description and short description in German and English.

## Layout

| Path   | What                                                                                                 |
| ------ | ---------------------------------------------------------------------------------------------------- |
| `src/` | Rust bot (long polling). Owns every update, including `pre_checkout_query` and `successful_payment`. |
| `res/` | Bot profile assets (photo used by `/set_cmd`).                                                       |

## Run locally

```sh
cp example.env .env   # fill in TELEGRAM and DATABASE_URL
cargo run
```

Run tests:

```sh
cargo test
```

## Deploy the bot

The bot is a long-running process (the built `ptb-words` binary, or `cargo run --release`) in `bot/`;
it creates its tables on start. It needs `.env` with `TELEGRAM`, `ADMINS`, `DATABASE_URL` and `TELEGRAM_BRIDGE_SECRET` (see
`example.env`). After pulling new code, rebuild and restart it: the code is only read at start-up.

Docker (build from the repo root):

```sh
docker build -f bot/Dockerfile --build-arg APP_VERSION=$(node -p "require('./package.json').version") -t ptb-words .
docker run --env-file bot/.env ptb-words
```
