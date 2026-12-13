// What the server functions in `api/` answer, as Valibot schemas. Replies are checked before the
// app uses them, so a half-deployed server, a proxy's error page or an old cached reply becomes a
// clean "unavailable" instead of `undefined` deep inside the streak or sync code.
import * as v from 'valibot';

const count = v.pipe(v.number(), v.integer(), v.minValue(0));

export const TelegramStatusSchema = v.object({
  ok: v.literal(true),
  reminders: v.boolean(),
  linked: v.boolean(),
  connectUrl: v.nullable(v.string()),
  inviteUrl: v.nullable(v.string()),
  invited: count,
  inviteEmbers: count,
});

/** Who invites (name and look, once they shared their link) and what the friend gets. */
export const InviteCardSchema = v.object({
  ok: v.literal(true),
  name: v.nullable(v.string()),
  avatar: v.nullable(v.record(v.string(), v.string())),
  startUrl: v.string(),
  proDays: count,
});

export const PushKeySchema = v.object({ publicKey: v.pipe(v.string(), v.minLength(1)) });

/** The server's view of today's streak; fields it leaves out keep the device's values. */
export const ServerStreakSchema = v.object({
  dateKey: v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/u)),
  vocabCorrect: v.optional(count),
  circleCompleted: v.optional(v.boolean()),
  definitionsCompleted: v.optional(v.boolean()),
  wordleCompleted: v.optional(v.boolean()),
  readingCompleted: v.optional(v.boolean()),
  storyCompleted: v.optional(v.boolean()),
  grammarCorrect: v.optional(count),
  listenCompleted: v.optional(v.boolean()),
  pronunciationAttempts: v.optional(count),
  hangmanCompleted: v.optional(v.boolean()),
  anagramCompleted: v.optional(v.boolean()),
  pairsCompleted: v.optional(v.boolean()),
  tabooCompleted: v.optional(v.boolean()),
  alltagCorrect: v.optional(count),
  sentenceCompleted: v.optional(v.boolean()),
  qualified: v.boolean(),
  streakCount: count,
  bestStreak: v.optional(count),
  lastQualifiedDay: v.nullable(v.string()),
  proShieldWeek: v.optional(v.nullable(v.string())),
  vocabularyGoal: v.optional(count),
  minutesRemaining: v.optional(count),
  freezes: v.optional(count),
  qualifiedDays: v.optional(count),
  rewardCollected: v.optional(v.boolean()),
  embers: v.optional(count),
});
export type ServerStreak = v.InferOutput<typeof ServerStreakSchema>;

export const StreakReplySchema = v.object({ ok: v.literal(true), streak: ServerStreakSchema });

export const SyncReplySchema = v.object({
  ok: v.boolean(),
  linked: v.optional(v.boolean()),
  revision: v.optional(v.number()),
  snapshot: v.optional(v.nullable(v.record(v.string(), v.string()))),
  error: v.optional(v.string()),
});
export type SyncReply = v.InferOutput<typeof SyncReplySchema>;

/** A reply that came back but is not what the endpoint promises. */
export const OkSchema = v.object({ ok: v.optional(v.boolean()) });

/** The publish/unpublish answer: the share code, null after unpublishing. */
export const PublicProfilePublishSchema = v.object({
  ok: v.literal(true),
  linked: v.optional(v.boolean()),
  code: v.optional(v.nullable(v.string())),
});

/** What another player shows: name, look, streak, levels and finished achievements. */
export const PlayerCardSchema = v.object({
  name: v.string(),
  avatar: v.record(v.string(), v.string()),
  achievements: v.array(v.string()),
  levels: v.array(v.object({ code: v.string(), level: v.nullable(v.string()) })),
  streak: count,
});
export const PlayerViewSchema = v.object({ ok: v.literal(true), card: PlayerCardSchema, friend: v.boolean() });
export const FriendToggleSchema = v.object({ ok: v.literal(true), friend: v.boolean() });
export const FriendsSchema = v.object({
  ok: v.literal(true),
  linked: v.optional(v.boolean(), true),
  friends: v.optional(v.array(v.object({ ...PlayerCardSchema.entries, code: v.string(), mutual: v.boolean() })), []),
});

/** The learner's own friend-link code; null when the device has no Telegram account yet. */
export const FriendCodeSchema = v.object({ ok: v.literal(true), linked: v.boolean(), code: v.nullable(v.string()) });
/** What a friend link shows: who it belongs to and whether the visitor can add them. */
export const FriendViewSchema = v.object({
  ok: v.literal(true),
  name: v.string(),
  avatar: v.record(v.string(), v.string()),
  linked: v.boolean(),
  self: v.boolean(),
  friend: v.boolean(),
});
export const FriendAddSchema = v.object({
  ok: v.literal(true),
  name: v.string(),
  linked: v.boolean(),
  self: v.boolean(),
  friend: v.boolean(),
});
