-- WordCircle's server database (PostgreSQL). Idempotent: the API server applies this file on every
-- start, so a fresh database needs no manual step. Flags are SMALLINT 0/1, as the endpoints compare
-- them with numbers. The Telegram, store, game and sync tables are also created on first use by the
-- endpoints that own them.

CREATE TABLE IF NOT EXISTS wordcircle_streak_devices (
  device_id VARCHAR(64) NOT NULL PRIMARY KEY,
  timezone VARCHAR(64) NOT NULL,
  locale VARCHAR(8) NOT NULL DEFAULT 'en',
  day_key CHAR(10) NOT NULL,
  vocab_correct INTEGER NOT NULL DEFAULT 0,
  circle_completed SMALLINT NOT NULL DEFAULT 0,
  definitions_completed SMALLINT NOT NULL DEFAULT 0,
  wordle_completed SMALLINT NOT NULL DEFAULT 0,
  reading_completed SMALLINT NOT NULL DEFAULT 0,
  story_completed SMALLINT NOT NULL DEFAULT 0,
  grammar_correct INTEGER NOT NULL DEFAULT 0,
  listen_completed SMALLINT NOT NULL DEFAULT 0,
  pronunciation_attempts INTEGER NOT NULL DEFAULT 0,
  hangman_completed SMALLINT NOT NULL DEFAULT 0,
  taboo_completed SMALLINT NOT NULL DEFAULT 0,
  alltag_correct INTEGER NOT NULL DEFAULT 0,
  sentence_completed SMALLINT NOT NULL DEFAULT 0,
  -- The ISO week whose WordCircle Pro shield bridged a missed day.
  pro_shield_week CHAR(8) NULL,
  -- Reminders use the interface's own digits (Persian, Arabic-Indic, …) when the learner chose them.
  native_digits SMALLINT NOT NULL DEFAULT 0,
  current_qualified SMALLINT NOT NULL DEFAULT 0,
  last_qualified_day CHAR(10) NULL,
  streak_count INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  vocabulary_goal SMALLINT NOT NULL DEFAULT 8,
  freezes SMALLINT NOT NULL DEFAULT 0,
  qualified_days INTEGER NOT NULL DEFAULT 0,
  reward_collected SMALLINT NOT NULL DEFAULT 0,
  -- NULL until the first collection; read as qualified_days % 7 so old progress carries over.
  embers SMALLINT NULL,
  -- Freezes forged from invite embers on the server (see server/_lib/telegram.ts).
  invite_freezes SMALLINT NOT NULL DEFAULT 0,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_streak_devices_last_qualified_idx ON wordcircle_streak_devices (last_qualified_day);

CREATE TABLE IF NOT EXISTS wordcircle_push_subscriptions (
  endpoint_hash CHAR(64) NOT NULL PRIMARY KEY,
  device_id VARCHAR(64) NOT NULL REFERENCES wordcircle_streak_devices(device_id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  p256dh_key VARCHAR(512) NOT NULL,
  auth_key VARCHAR(512) NOT NULL,
  enabled SMALLINT NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_push_subscriptions_device_idx ON wordcircle_push_subscriptions (device_id);

-- Telegram: a player's link to @word_circle_bot (streak reminders, sign-in) and their invite code.
CREATE TABLE IF NOT EXISTS wordcircle_telegram_links (
  device_id VARCHAR(64) NOT NULL PRIMARY KEY REFERENCES wordcircle_streak_devices(device_id) ON DELETE CASCADE,
  invite_code VARCHAR(24) NOT NULL UNIQUE,
  link_code VARCHAR(24) NULL UNIQUE,
  chat_id BIGINT NULL,
  telegram_user_id BIGINT NULL,
  reminders SMALLINT NOT NULL DEFAULT 0,
  last_reminded_day CHAR(10) NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_telegram_links_user_idx ON wordcircle_telegram_links (telegram_user_id);

-- Every Telegram user counts once as an invited player.
CREATE TABLE IF NOT EXISTS wordcircle_telegram_invites (
  telegram_user_id BIGINT NOT NULL PRIMARY KEY,
  inviter_device_id VARCHAR(64) NOT NULL REFERENCES wordcircle_streak_devices(device_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_telegram_invites_inviter_idx ON wordcircle_telegram_invites (inviter_device_id);

CREATE TABLE IF NOT EXISTS wordcircle_reminder_deliveries (
  device_id VARCHAR(64) NOT NULL REFERENCES wordcircle_streak_devices(device_id) ON DELETE CASCADE,
  delivery_date CHAR(10) NOT NULL,
  delivery_type VARCHAR(16) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (device_id, delivery_date)
);

-- Progress saved to a player's Telegram account: one JSON snapshot of the app's storage per Telegram
-- user, written compare-and-set on `revision`.
CREATE TABLE IF NOT EXISTS wordcircle_progress_snapshots (
  telegram_user_id BIGINT NOT NULL PRIMARY KEY,
  revision INTEGER NOT NULL DEFAULT 0,
  snapshot TEXT NOT NULL,
  updated_by_device VARCHAR(64) NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The public profile a player opted to share: an identity snapshot under a random share code
-- (never the Telegram id), deleted when they unpublish.
CREATE TABLE IF NOT EXISTS wordcircle_public_profiles (
  telegram_user_id BIGINT NOT NULL PRIMARY KEY,
  code VARCHAR(16) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL,
  avatar TEXT NOT NULL,
  levels TEXT NOT NULL,
  streak INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Telegram group games: one session per Play press, valid for a day.
CREATE TABLE IF NOT EXISTS wordcircle_game_sessions (
  id CHAR(32) NOT NULL PRIMARY KEY,
  telegram_user_id BIGINT NOT NULL,
  first_name VARCHAR(64) NOT NULL DEFAULT '',
  game VARCHAR(16) NOT NULL,
  chat_id BIGINT NULL,
  message_id BIGINT NULL,
  inline_message_id VARCHAR(255) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_game_sessions_created_idx ON wordcircle_game_sessions (created_at);

-- Store: paid products and the Pro subscription.
CREATE TABLE IF NOT EXISTS wordcircle_purchases (
  charge_id VARCHAR(255) NOT NULL PRIMARY KEY,
  telegram_user_id BIGINT NOT NULL,
  product VARCHAR(32) NOT NULL,
  stars INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_purchases_user_idx ON wordcircle_purchases (telegram_user_id);

CREATE TABLE IF NOT EXISTS wordcircle_pro (
  telegram_user_id BIGINT NOT NULL PRIMARY KEY,
  pro_until TIMESTAMPTZ NOT NULL
);

-- Scribble in Telegram groups: players take turns drawing a word, the others guess on the page.
-- The API server (server/_lib/scribbleGame.ts) runs the turns and checks guesses.
CREATE TABLE IF NOT EXISTS wordcircle_scribble_players (
  chat_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  first_name VARCHAR(64) NOT NULL DEFAULT '',
  points INTEGER NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (chat_id, user_id)
);

CREATE TABLE IF NOT EXISTS wordcircle_scribble_state (
  chat_id BIGINT NOT NULL PRIMARY KEY,
  game_message_id BIGINT NOT NULL,
  drawer_id BIGINT NULL,
  turn_started_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wordcircle_scribble_rounds (
  id BIGSERIAL PRIMARY KEY,
  chat_id BIGINT NOT NULL,
  game_message_id BIGINT NOT NULL,
  photo_message_id BIGINT NOT NULL,
  drawer_id BIGINT NOT NULL,
  drawer_name VARCHAR(64) NOT NULL DEFAULT '',
  word VARCHAR(64) NOT NULL,
  -- JSON array of the accepted answers (the word, with its article, in German and English).
  answers TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  solved_at TIMESTAMPTZ NULL,
  -- NULL while running, 0 when the time ran out, else the Telegram id of the guesser.
  solved_by BIGINT NULL
);
CREATE INDEX IF NOT EXISTS wordcircle_scribble_rounds_photo_idx ON wordcircle_scribble_rounds (chat_id, photo_message_id);

-- Live Scribble: the drawer's lines reach the watchers through the API server; rounds count towards
-- a match of five, whose winner counts a win for the app's achievements.
ALTER TABLE wordcircle_scribble_players ADD COLUMN IF NOT EXISTS match_points INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS match_rounds INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS skips INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS lang VARCHAR(8) NOT NULL DEFAULT 'en';
ALTER TABLE wordcircle_scribble_rounds ADD COLUMN IF NOT EXISTS lines TEXT NOT NULL DEFAULT '[]';
ALTER TABLE wordcircle_scribble_rounds ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE wordcircle_scribble_rounds ADD COLUMN IF NOT EXISTS guesser_name VARCHAR(64) NULL;
ALTER TABLE wordcircle_scribble_rounds ADD COLUMN IF NOT EXISTS points INTEGER NULL;

CREATE TABLE IF NOT EXISTS wordcircle_scribble_champions (
  telegram_user_id BIGINT NOT NULL PRIMARY KEY,
  first_name VARCHAR(64) NOT NULL DEFAULT '',
  wins INTEGER NOT NULL DEFAULT 0
);

-- Round time, chosen by the drawer; the group's last choice is the next default.
ALTER TABLE wordcircle_scribble_rounds ADD COLUMN IF NOT EXISTS seconds INTEGER NOT NULL DEFAULT 90;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS round_seconds INTEGER NOT NULL DEFAULT 90;

-- Scribble without chat messages: a game shared inline is a table too (its scores go to the inline
-- message), and the last match's winner is shown on the players' pages for a minute.
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS inline_message_id VARCHAR(255) NULL;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS champion_name VARCHAR(64) NULL;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS champion_points INTEGER NULL;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS champion_wins INTEGER NULL;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS champion_at TIMESTAMPTZ NULL;

-- Live Scribble on the page: each player's avatar (as the app stores it, checked when drawn), every
-- guess of a round for the speech bubbles, and letters of the word revealed over time when the
-- drawer turns that on (the group's last choice is the next default).
ALTER TABLE wordcircle_scribble_players ADD COLUMN IF NOT EXISTS avatar VARCHAR(400) NULL;
ALTER TABLE wordcircle_scribble_rounds ADD COLUMN IF NOT EXISTS reveal BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE wordcircle_scribble_state ADD COLUMN IF NOT EXISTS reveal BOOLEAN NOT NULL DEFAULT true;
CREATE TABLE IF NOT EXISTS wordcircle_scribble_guesses (
  id BIGSERIAL PRIMARY KEY,
  round_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  first_name VARCHAR(64) NOT NULL DEFAULT '',
  text VARCHAR(64) NOT NULL,
  -- 'wrong', 'close' or 'right'; only wrong guesses are shown with their text.
  result VARCHAR(8) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wordcircle_scribble_guesses_round_idx ON wordcircle_scribble_guesses (round_id, id);

-- Live Scribble presence: a player's page asks for the state every second; one that stopped asking
-- has been closed, so they drop out of turns and standings until they come back.
ALTER TABLE wordcircle_scribble_players ADD COLUMN IF NOT EXISTS last_seen TIMESTAMPTZ NOT NULL DEFAULT now();

-- Learning telemetry: per device, per day, per mode (time/counts). Aggregated on ingest; used for
-- the admin dashboard and a learner's own stats. No personal data beyond the opaque device id.
CREATE TABLE IF NOT EXISTS wordcircle_telemetry_daily (
  device_id VARCHAR(64) NOT NULL,
  day DATE NOT NULL,
  mode VARCHAR(32) NOT NULL,
  seconds INTEGER NOT NULL DEFAULT 0,
  rounds INTEGER NOT NULL DEFAULT 0,
  correct INTEGER NOT NULL DEFAULT 0,
  wrong INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (device_id, day, mode)
);
CREATE INDEX IF NOT EXISTS wordcircle_telemetry_daily_day_idx ON wordcircle_telemetry_daily (day);

-- Account role for admin dashboard access.
ALTER TABLE wordcircle_telegram_links ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE wordcircle_telegram_links ADD COLUMN IF NOT EXISTS email VARCHAR(320) NULL;
-- When the current one-time /start link code was made: codes older than 15 minutes are refused.
ALTER TABLE wordcircle_telegram_links ADD COLUMN IF NOT EXISTS link_code_created_at TIMESTAMPTZ NULL;

-- Player cards (what tablemates and friends see) and friends.
CREATE TABLE IF NOT EXISTS wordcircle_player_cards (
  telegram_user_id BIGINT NOT NULL PRIMARY KEY,
  code VARCHAR(16) NOT NULL UNIQUE,
  name VARCHAR(64) NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '{}',
  achievements TEXT NOT NULL DEFAULT '[]',
  levels TEXT NOT NULL DEFAULT '[]',
  streak INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wordcircle_friends (
  user_id BIGINT NOT NULL,
  friend_id BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, friend_id)
);
CREATE INDEX IF NOT EXISTS wordcircle_friends_friend_idx ON wordcircle_friends (friend_id);
