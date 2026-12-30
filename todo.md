# Product TODO — habit loop, sessions and progress

Working list for the next iterations. Ordered by the suggested sequence. Every phase ends with
tests/build, a focused commit and a push to `main`.

## 1. Let every meaningful session feed the streak (S–M)

- [x] Extend `StreakEvent` beyond `vocab_correct | circle_completed | wordle_completed`:
  - [x] `reading_completed` — all questions answered, or the text finished
  - [x] `story_completed` — use the existing completed-story signal in `StoryMode.svelte`
  - [x] `grammar_correct` — counts up, qualifies at 5 correct answers
  - [x] `listen_completed` — a full listening session finished
  - [x] `pronunciation_practised` — counts up, qualifies at 10 scored attempts
- [x] Show a small “counts toward today” indicator on every home card that can qualify.
- [x] Make the daily goal selectable (5 / 8 / 12) and persist it.
- [x] Show the goal on a progress ring (home streak card and `/progress`).
- [x] Keep the server streak endpoint and SQL schema in sync with the new fields.
- [x] Localise all new labels in the nine interface locales.

## 2. Turn the home screen into a “Today” coach (M)

- [x] Add one card above the mode grid that computes the next best action from local state:
  - [x] “N words are due, about M minutes” → `/vocab`
  - [x] “You left <text> at question N” → `/reading`
  - [x] “Your streak needs N more correct words” → `/vocab`
  - [x] “You marked N words in reading — repeat them” → review session
- [x] Aggregate existing data only: `readVocabularyProgressByLanguage`, reading/story progress,
      `readMissedWords`, streak.
- [x] Support deep links into the selected reading text and unfinished story.
- [x] Remove “menu paralysis”: the Today card is visually the primary action.

## 3. Give every session a real ending and a next step (S–M)

- [x] Vocabulary ends after the second pass instead of looping the queue forever.
  - [x] Recap: correct on first try, words to repeat.
  - [x] One primary button: “Practise the N tricky words”.
- [x] Reading: after the last question show score, “Mark these words for repetition” and
      “Read the next text”.
- [x] Story: offer “Mark these words for repetition” for the words answered wrong.
- [x] Listening: recap after a full session, plus replay.
- [x] No undo snapshot: mistakes are handled by the recap, the repeat queue and the 3-button self-rating instead (undo removed from vocabulary and grammar at the user's request).

## 4. Unify review state across modes (M–L)

- [x] Create one review ledger keyed by `language:item` with `repetitions`, `dueAt`, `lapses`
      and a `source`.
- [x] Write reading marks, vocabulary answers, grammar answers and pronunciation results into it.
- [x] Marked reading words resurface as grammar prompts and in generated stories.
- [x] Pronunciation scores feed the same “hard words” list.
- [x] Listening prioritises words the learner marked.
- [x] Add a **Repeat** hub with due count, grouped sources and a mixed session.
- [x] Keep the existing stores readable so no local progress is lost.

## 5. Milestones that mean something (M)

- [x] Learning milestones, not generic badges:
  - [x] First text / first story / first perfect pronunciation
  - [x] 100 words mastered, 7-day streak, all A1 texts read
  - [x] 10 tricky words cleared
- [x] Weekly recap: words mastered, minutes practised, best streak, hardest word.
- [x] Show the next milestone with a progress bar on `/progress`.
- [x] Add a light daily activity log so minutes practised are real, not guessed.
- [x] Make the weekly recap shareable.

## 6. Useful reminders instead of deadline nagging (M)

- [x] Add reminder types:
  - [x] “N words are due — 2 minutes” at an opt-in time
  - [x] “Continue <text>”
  - [x] Weekly recap notification
- [x] Support all nine interface locales (not only German/English).
- [x] Hard cap: one reminder per day; no repeat after dismissal.
- [x] Streak freeze/repair:
  - [x] Earn one freeze per 7 qualified days.
  - [x] Auto-consume a freeze to bridge one missed day.
  - [x] Offer “repair yesterday” with a short session.
- [x] Frame a reset as a restart (“Best: 41 days — start a new streak”).

## Quick fixes with outsized ROI

- [x] Localise the hardcoded home-card descriptions (hangman, definitions, pronunciation,
      Alltag, false friends, grammar determine/order).
- [x] Implement or remove `learning_known`: 3-button self-rating (Again / Hard / Good) in the
      word quiz.
- [x] Persist pronunciation and listening progress across navigation.
- [x] Show due counts on home cards (word quiz, grammar, reading).
- [x] Continue cards for the last unfinished story/text on home.
- [x] Keep the streak count visible but frame a reset as a restart.
- [x] Daily progress rings and pips in green instead of amber.
- [x] Lilith reacts with sad / shocked / happy moods and looks loving from a 5-day streak on.
- [x] Every game mode counts toward the daily streak: definitions, hangman and Alltag record
      their own streak events (`definitions_completed`, `hangman_completed`, `alltag_correct`) and
      show their progress badges on home and on `/progress`.
- [x] The daily word goal (5 / 8 / 12) can only be changed on the stats page; home just shows
      today's ring.

## 7. Shared word audio for Learn and Listen (M)

- [x] Generate the whole level's word bank with the natural voice model on a loading screen
      (`/vocab` and the natural path of `/listen`).
- [x] Keep the bank on the device (`wordcircle-word-audio-v1` in IndexedDB, 16-bit PCM) so a clip
      generated in one mode plays instantly in the other and survives a reload.
- [x] Resume where a session stopped and render the current round's words first.
- [x] Offer "play without waiting" on the loader; the remaining words stay for the next session.
- [x] Fall back to the browser voice whenever a clip is still missing.
- [x] Drop clips of an older voice model and cap decoded buffers in memory.

## 8. A learner profile that belongs to the player (M)

- [x] Move the first name out of the settings panel onto `/progress`, with a small edit button
      (save / cancel, empty state asks for the name).
- [x] Give the learner their own story character: face, eyes, nose, skin, hair style and colour,
      shirt style and colour, plus one accessory, all from a fixed storybook palette.
- [x] Draw the character with the same `StoryCharacter` component as the cast, so the preview and
      the stories match.
- [x] Let the learner's character take Kumar's part in the stories, under the learner's own name,
      once both a name and an avatar exist; stories without Kumar keep their own cast.
- [x] Add ten achievements on `/progress` (first step, 100 words, 5 stories, 5 texts, 50 grammar
      tasks, 10 perfect pronunciations, 3- and 7-day streaks, 50 mastered words, every mode tried).
- [x] Keep achievements a pure model over the activity log, best streak and mastered words.
- [x] Localise all new labels in the nine interface locales.

## 9. Voice loading and installed-app chrome (S)

- [x] Show an ETA on the word-bank loading screen in `/vocab` and `/listen`, fed by the voice
      download's own remaining-time estimate.
- [x] Run the installed app fullscreen (`display: fullscreen` with `standalone` as fallback), so
      no URL bar is shown.
- [x] Remove the duplicate manifest link from `app.html`.

## Verification checklist

- [x] Vitest suites for new pure helpers (streak, Today card, ledger, milestones, Lilith moods,
      word-bank ordering and spoken forms).
- [x] `npm run build` exits 0.
- [x] `npm run check` adds no new errors: it reports 76 errors / 6 warnings, of which 7 come
      from the earlier voice-provider modules (CDN URL imports and the missing
      `src/lib/data/neutts-voices.json`); the rest is the pre-existing baseline.
- [x] Touched Vitest suites pass; only the pre-existing cron endpoint fails without `CRON_SECRET`,
      and the legacy `node --test` suites still fail on old imports (`src/lib/modes.js`).
- [x] Each phase committed separately and pushed to `main`; `out.js` stays untracked.

## 10. Release hardening and the sentence composition mode (in progress)

### Phase T — TypeScript hardening

- [x] Drive `bun run check` to 0 errors / 0 warnings.
- [x] Port the legacy `node --test` suites to Vitest.
- [x] Strict typing at the API/domain boundaries; enable `noImplicitOverride`,
      `verbatimModuleSyntax` and `noUncheckedIndexedAccess`.
- [x] Shared `tests/support/api.ts` with `responseCapture()` typed against `api/_lib/http.ts`.
- [x] Add ESLint and a CI gate that fails on `check` errors (`eslint.config.ts`,
      `.github/workflows/ci.yml`: lint → check → tests → build).
- [x] Run the linter through Bun's built-in `bun lint` (same config, rules run natively).
- [x] Drop ESLint and Prettier entirely: `bun lint` and `bun fmt` from Bun, configured in `bunfig.toml`.
- [x] Move the app, tests, configs and build scripts to TypeScript: `src/lib/seo.ts`,
      `scripts/og.ts`, the six vocabulary/brand scripts, the three `.mjs` test suites and
      `tests/vitest.server.config.ts`. `tsconfig.json` now type-checks `scripts/*.ts` and
      `eslint.config.ts` too. The Vercel server functions in `api/` are TypeScript as well (Vercel
      runs them under Bun); `static/sw.js`, `static/voices/piper-worker.js` and the Mini App assets stay plain JS
      because they are served as-is.

### Phase I — quick fixes

- [x] Translate the remaining English Settings strings.
- [x] Describe "Aufgenommen" and "VoxCPM" (`voiceHint` on every voice card).
- [x] No duplicate "Aussprache" card exists in the current code (already resolved).

### Sentence composition mode

- [x] `src/lib/sentence/grading.ts` — rule-based scorer (`grade`, `WeightKey`,
      `GradeResult`, `isPassableForToday`, `emptyGrade`).
- [x] `src/lib/sentence/prompt.ts` — topic pool plus a stable per-day prompt index.
- [x] `src/routes/sentence/+page.svelte` — editor UI: prompt card, textarea, submit, score/verdict.
- [x] Streak wiring: `StreakMode` `'sentence'`, `sentenceCompleted`, `sentence_completed` event,
      `modeDone`, `qualifiesToday`, plus the server side in `api/_lib/streak.ts`.
- [x] Home card row with `group_sentence` heading and `mode_sentence` / `home_sentence` labels.
- [x] Localised keys in `messages/de.json` and `messages/en.json`; Paraglide regenerated.
- [x] Register the mode in `seo.js` and the Vercel rewrites (`/sentence`).
- [x] Split into two modes with their own home cards: `/sentence` (short) and
      `/sentence/full` (a whole text), sharing one scorer with per-mode thresholds.
- [x] Full-text writing tools: revealable model answer, word-target progress bar, live
      word/paragraph counts, localStorage draft autosave, reset.
- [x] `GradeResultCard.svelte` renders the result as localised factors, not raw strings.
- [x] Vitest coverage for the grader and the prompt index (`tests/sentence.test.ts`).
- [x] Hook an actual LLM grader behind `grade()`: `llmPrompt.ts` (pure JSON prompt/reply
      parsing) + `llmGrader.ts` + `graderClient.svelte.ts`, using the on-device WebLLM model.
      Every failure falls back to the rule scorer; the result card shows the source and comment.
- [x] Vitest coverage for the LLM prompt and reply parsing (`tests/llm-grader.test.ts`).

### Reading word explainer

- [x] Read the tapped word aloud from the word sheet: natural clip when neural voices are on,
      browser speech synthesis otherwise.
- [x] New `reading_word_speak` label in every locale.

### Verification

- [x] `bun run check` → 0 errors, 0 warnings.
- [x] `bun run lint` → 0 errors (30 `no-explicit-any` warnings).
- [x] `bun run test` → 31 files, 205 tests passing.
- [x] `bun run build` → 24 routes, OG tags written (the OG step now runs as
      `bun scripts/og.ts`).

## 11. Implementation plan: learning progress (from `impl-plan.md`)

Status of the full plan against the code. Items marked done above (sections 1–10) are not
repeated. Conventions in this repo win over the plan where they differ: commits go straight to
`main` (no feature branches or PRs), and the bot uses PostgreSQL.

### Done

- [x] `v1.0.0` baseline tag and GitHub release (9.1).
- [x] Phase T: strict flags, zero `check` errors, Vitest
      only, CI gate, typescript-eslint.
- [x] Domain types: `src/lib/domain/types.ts` (`LangCode`, `Level`, `Skill`, branded `ItemId` /
      `SessionId`, `assertNever`).
- [x] Typed grammar-feature taxonomy (3.7): `src/lib/grammar/taxonomy.ts` with `FeatureKey`,
      `featureKey()`, `ALL_FEATURE_KEYS` snapshot, `isFeatureKey`, rename map, `labelKey`; type tests.
- [x] Phase L core: `src/lib/format/format.ts` (one convention per learned language, explicit
      calendar/digits, cached `Intl` formatters, ordinals, week start, LTR isolate) and
      `src/lib/format/spoken.ts` (German/English numbers, ordinals, clock times); Settings →
      "Format like" (learned language / app language) with Persian calendar and native-digit options;
      progress, streak strip, listening history and sync time use it; ESLint bans raw
      `toLocale*String()`.
- [x] Semantic versioning 1.x.x (replaces the plan's CalVer, 9.2, 9.4, 9.5):
      `src/lib/app/version.ts` (`AppVersion`, `parseVersion`, `compareVersions`, `latestVersion`,
      `bumpVersion`), `scripts/release.ts` (minor by default, `--patch`/`--major`, tested `cutChangelog`),
      `CHANGELOG.md`, `__APP_VERSION__` from `package.json`.
- [x] Changelog page (9.6): `/changelog`, bundled and offline, newest first, unseen badge
      (`lastSeenVersion`), anchors per release, localised highlights (`changelog_v<version>`),
      GitHub links; Settings row with version and unseen dot.

### Phase T leftovers

- [x] `exactOptionalPropertyTypes`, for the whole project at once (only 30 places needed it).
- [x] Schema library (Valibot) at the boundaries: every `api/` reply through the typed fetch client
      (`src/lib/api/client.ts`, `schemas.ts`), IndexedDB aggregates and the sync metadata, the LLM
      grade JSON, Telegram `initData` (client and server). The older localStorage readers keep their
      hand-written normalisers, which the v1.0.0 fixture test covers.
- [x] Typed worker protocol (`src/lib/workers/protocol.ts`: calls with params, result and updates;
      shared client with timeouts and crash handling) for the LLM, Supertonic, VoxCPM and WAV workers.
      The Piper worker stays plain JS under `static/`.
- [x] Locale check (`tests/locales.test.ts`): English complete, no stray keys, same placeholders.
- [x] Type-aware lint rules (`no-floating-promises`, `switch-exhaustiveness-check`) over `src/` and
      `tests/`.

### Phase L leftovers

- [x] Byte sizes and download speeds follow the format setting.
- [x] Route the remaining numbers through `format.ts` (quiz counters, scores, recap minutes, ETAs,
      PWA reminder texts; there is no reminder time picker).
- [x] Alltag drills for clock times, dates (ordinals), numbers and prices in German and English
      (`vocab/everyday.ts`); Satzbau got its sentence builder.
- [x] Spoken forms of clock times and euro prices in German listening and story texts (`story/speech.ts`).
- [x] Interface formatting in Telegram and push reminder texts (the app's digit choice travels with the streak).

### Phase P — content packs and fast loading

- [x] Measured: the per-level word files are already hashed chunks loaded on demand (42 packs, 156 KB
      gzip in all, largest de.b1 37 KB). The story corpus (160 KB gzip) was pulled into every page that
      named a character; split out (`story/storyKit.ts`), home 489 → 320 KB.
- [x] Budgets: shell, route and pack sizes (gzip) checked in CI (`bun run budget`).
- [x] Messages load one interface language at a time (shell 316 → 159 KB gzip; a locale with its German
      fallback is at most 46 KB). Lighthouse runs in CI against the static build, warning only for now.
- [x] Stories and reading texts load per level (12 chunks, largest 38 KB); the heaviest page went from
      ~540 to 226 KB gzip. Budgets lowered to shell 180 / route 260.

### Phase A — progress foundation

- [x] Append-only `LearningEvent` log in IndexedDB (`progress/events.ts`, `progress/eventLog.ts`)
      with 12-month compaction into daily aggregates; review answers, reading questions and mode
      completions are logged. No backfill: the ledger keeps its state, events start now.
- [x] FSRS-5 scheduler (own implementation, no dependency) behind `schedule()`; SM-2 entries
      migrate on their next review without moving due dates.
- [x] Item stages `new → learning → young → mature`, leeches (6 lapses); "known" = R ≥ 0.9 and
      S ≥ 21 days.
- [x] Skill × level state (coverage, mastery, retained accuracy, confidence) in
      `progress/skillState.ts`.
- [x] Per-feature accuracy keyed by `FeatureKey` (`featureStats`); German grammar prompts name the
      features they test, wrong answers count against them; labels for every feature in de/en.
- [x] Writing scores and every hangman round are logged; the Today card suggests the weakest feature.
- [x] Log answers from the remaining modes (circle words, wordle rounds, words used in conversation).

### Phase B — assessment and visibility

- [x] Readiness ranges per skill, level ladder, known words, error profile on `/progress`.
- [x] Readiness per language level, all skills weighted the same (no exam-specific targets).
- [x] Placement test (`/placement`, yes/no vocabulary format with invented words, any language
      with 40+ words per level), saved as four-weekly checkpoints with a trend on `/progress`.
- [x] Forecast: weeks until 80 % of the current level is known, from weekly mastery snapshots.
- [x] Goal date per level against the forecast, listening items in checkpoints.

### Phase V — visual layer

- [x] V1 tokens in OKLCH for colours, skills, type and motion; every gender colour has a shape
      (`app.css`, `learn/GenderedWord.svelte`).
- [x] V2 word→picture map (`learn/pictures.ts`, emoji, 67 % of the A1 and 65 % of the A2 nouns) with a
      coverage report (`bun run pictures`); the word quiz asks by meaning, sound, picture, typing, dictation
      or letter tiles (`learn/modality.ts`) and follows the learner's style.
- [x] V4 teaching animation: the rule chain after a case answer (`grammar/RuleChain.svelte`).
- [x] V6 memory map on `/progress` (`progress/memoryMap.ts`).
- [x] V7 retention A/B: `teaching-animations` experiment, recall compared by how a card was shown
      (`experiments/`, `docs/experiments.md`, `/insights`).
- [x] V2 Credits page (`/credits`: typefaces, icons, voices, models and software with their licences).
- [x] V3 Lilith's idle rig (tail flick, ear twitch, a nod when happy) and inclusive avatar choices (afro,
      braids, headscarf, turban, kippah, hearing aid).
- [x] V5 scenes: market, town, shop, factory and school have their own drawings instead of borrowing one.

### Phases C, W, D, E, F, G, H, I

- [x] C: Formen (`/grammar?mode=forms`): typed German verb and adjective forms with partial credit
      (`grammar/formAnswer.ts`), feature errors and the credit as events.
- [x] C: gap sentences for Perfekt, Präteritum, Plusquamperfekt, Konjunktiv II, passive and genitive
      (`grammar/tenseGaps.ts`, 39 hand-checked sentences A2–C1).
- [x] C: 68 curated Satzbau sentences (15+ each for B2, C1, C2) and 119 tense gaps A2–C2 with Futur I/II
      and Konjunktiv I.
- [x] W: offline dictionary (`/dictionary`): search across levels, inflected forms to their base word,
      German cases and compound parts, listen, add to review; tap-to-lookup in reading opens it.
- [x] D: provider router in `localModel.svelte.ts` (device first, OpenRouter with the learner's own key
      as opt-in fallback or always), chat model and OpenRouter model per learning language.
- [x] E: RTL audit (`docs/rtl.md`, `tests/rtl-css.test.ts`) and L1 error priors (`progress/l1Priors.ts`,
      the coach's first grammar focus).
- [x] E: full Persian and Arabic interface translations.
- [x] E: fa/ar write the cast's names in their own script and Telegram in Latin throughout (kept by
      `tests/locales.test.ts`).
- [ ] E: have a native speaker review the fa/ar grammar terms.
- [x] F: writing rubric per level (`sentence/levelRubric.ts`, under the full-text grade) and a mock
      test per level (`/mock`: reading, listening, language, writing; no exam-specific formats).
- [x] F: speaking simulation (a spoken task in the mock test, transcribed by the browser and scored
      with the spoken rubric).
- [x] F: reading comprehension in the mock test (one of the level's texts with its questions).
- [x] G: offline audit (`docs/offline.md`), an offline pill, and network-only buttons disabled offline.
- [x] H: group competition through Telegram games (`/games`, `/top` in a group), scored on the server.
- [x] I: `/insights` (activity, return rates, modes, what helps recall, flagged content), on-device
      experiments, content QA in CI (`bun run qa:content`) and a flag on the word quiz card.

### First run

- [x] Animated welcome flow: Mia, Tom and Lilith walk in and introduce themselves, then language,
      name, character and a confetti finale.

### German vocabulary

- [x] Every German entry has a definition (686 written), mistyped adverbs/adjectives fixed,
      conjugated forms, participles and misspellings replaced by their infinitives or removed;
      `tests/data/german-vocabulary.test.ts` keeps it that way.
- [x] The 25 "Extra A2–C2" stories in `story/germanStories.ts` are real stories now
      (`tests/german-stories.test.ts`).
- [x] The other 35 filler stories (A1–C2) are real stories, and every reply goes to the last speaker
      (both checked in `tests/german-stories.test.ts`).
- [x] `a2-library` became the film night (`a2-filmabend`); `a2-butcher`, `a2-alps` and `a2-munich` keep
      their ids (progress and audio are stored under them) and stay B1 for their dialect, as the test
      documents; `b2-job-application` asks the learner for advice.

### Release process leftovers

- [x] `tests/fixtures/v1.0.0/` snapshot of a learner's local data for migration tests
      (`scripts/snapshot-local-data.ts`, `tests/local-data-migration.test.ts`).
- [x] Forced updates with a Lilith sheet, a what's new sheet after each update (1.3.0).
- [x] Service-worker caches are already keyed by the build version.
- [x] Version in the Telegram bot's `/version` (from `package.json`, `APP_VERSION` as override).
- [ ] Set up Google auth (user must do this).

## 12. Models asked for that could not be added (blocked)

Asked for on 2026-11-14. None runs in a stock browser runtime, so none is wired in — the gate in
`docs/voice-engines.md` ("Adding an engine", step 4) — and each is recorded in that doc's "Not
wired in" list instead (commit `bed3a0d`). What would unblock each:

- [ ] `IndexTeam/IndexTTS-2.5` (TTS): PyTorch-only weights (5.5 GB of `.pth`), needs the `index-tts`
      Python package and an NVIDIA GPU; no ONNX export, no transformers.js or browser example.
      Zero-shot voice cloning, so no named voices for the cast; of the app's languages only en/es
      overlap. bilibili-model-license (click-through, Chinese law, forbids improving other models).
      Unblocked by: an onnx-community-style ONNX build or an official browser demo, plus a licence review.
- [ ] `higurashi-ai/Haru-4B` (speech dialogue, not TTS): full-duplex speech-in/speech-out in 133 ms
      frames over a Qwen3.5-4B backbone with a VibeVoice codec and MeanFlow head; PyTorch or MLX only,
      ~12 GB VRAM, needs a character card and a reference clip; no WebLLM/MLC build for the conversation
      models either, and a research base model that does not answer like an assistant. Unblocked by: a
      browser runtime for it (the app's Audio-to-audio mode already offers the hands-free loop).
- [ ] A native audio-to-audio conversation model (asked for on 2026-12-08): one model that hears
      and speaks directly, instead of the Audio-to-audio mode's loop (browser speech recognition →
      text model → speech synthesis). None runs in the app's browser runtimes: WebLLM's model list has
      only text and vision models, and transformers.js 4.3.2 has ASR and text-to-audio pipelines but no
      speech-to-speech. The closest open export is `justinchuby/moshiko-full-duplex-onnx-catalogue`
      (Kyutai Moshiko 7B, INT4 ONNX, ~4.3 GB, English only): a CUDA/Python runner with no browser
      demo, far beyond a phone, and it would need a streaming audio pipeline around its stateful
      graphs. Unblocked by: a browser-runnable speech-to-speech build of a multilingual, phone-sized
      model.
- [ ] `Qwen/Qwen4-35B-A3B` (chat, asked for on 2026-12-07): a mixture-of-experts model with
      ~35B total parameters and 3B active per token - "A3B" is the compute per token, not the size
      in memory. No MLC/WebLLM build exists (the app runs chat models through WebLLM), and even a
      4-bit build is ~18-20 GB of weights, far beyond a phone (the largest wired-in model, Qwen 3.5
      9B, needs ~6.4 GB). The GSQ-RCO GGUF builds (`ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF`) need
      llama.cpp with Qwen4 support: 11.9-15.1 GB on the GPU plus a 21.8-41 GB n-gram table on disk,
      and their MTP layer only speeds up speculative decoding there - none of it runs in a browser.
      The AI page offers it as an OpenRouter cloud model instead. Unblocked for on-device by: an
      MLC build in the `mlc-ai` organization plus a phone-sized (≤ ~3 GB) variant.
- [x] `SebastianBodza/Kartoffel-TinyVoca-v0.4` (TTS, asked for on 2026-12-17): German-only
      31.5M-parameter Conformer with a two-step rectified-flow mel generator, an NSF-iSTFTNet
      vocoder and 73 named voices. Only the vocoder is exported to ONNX; the rest is PyTorch
      safetensors with Python inference code, and the G2P is the Python `dizione` package. No
      browser runtime or demo (the Space is Gradio). CC-BY-4.0. Added as a pre-recorded engine:
      the German story lines and words are rendered offline into `static/voices/kartoffel-0.4/`,
      `-0.5/`, `-0.6/` (v0.4 the teacher, v0.5 the 1-step MeanFlow student, v0.6 with emotions)
      and `static/voices/words-de/`, and the `kartoffel` setting plays the chosen version
      (`scripts/recorded-voices/`, docs/voice-engines.md). English lines and words are recorded
      with Kokoro into `static/voices/english/` and `words-en/` for the `recorded` setting. A
      live browser engine would still need a full ONNX export and a JavaScript G2P port.
- [ ] `FluidVoice-Labs/fluid-speech-pro` (ASR, not TTS): speech-to-text, and the app has no feature
      that transcribes speech. The Transformers weights need Transformers 5.22+ (the app runs
      transformers.js 4.3.2); the ONNX build targets onnx-asr / sherpa-onnx (Python and C++ runtimes),
      not onnxruntime-web. Unblocked by: a transformers.js build plus a product decision on what the
      app transcribes.
- [x] The voice engines' ONNX runtime is shaken at build time (2026-12-23, `scripts/shake-ai-wasm.ts`):
      26.86 MB -> 10.86 MB (-59.6 %) for the asyncify build transformers.js loads, from a trace
      recorded on Supertonic 2 + 3, Kokoro and Kitten (`scripts/train-onnx-voice.ts`).
      `verify-shake` proves every kept function identical; `/ort/` self-hosts it on the WebAssembly
      backend, and WebGPU or any trap falls back to the full CDN runtime. Re-record the trace when
      onnxruntime-web changes.
- [x] `LoyalAI/Underdog-Woof` (TTS, asked for on 2026-12-23): done as the `woof` story voice. The
      browser reads the community ONNX export (`masterofaudio2077/underdog-woof-onnx`) in
      `voice/woof.worker.ts`: a prefill and a step graph for the speech transformer and one audio
      decoder, 24 kHz, two voices (Juno, Mira). `voice/woofText.ts` is the text front end (a subset
      of the reference normalizer: numbers, times, money, symbols, sentence splitting),
      `voice/woofRandom.ts` its seeded noise and `voice/woofVoices.ts` the voice file reader. The
      port matches the Python reference take for take within float32 rounding. Licence: Underdog
      Non-Commercial 1.0 (the rights question was confirmed by the user); the credits page shows
      "Voice by Underdog Woof" with a link to underdog.ai as it asks.
- [x] `LoyalAI/Underdog-Bark-3.0` (ASR, asked for on 2026-12-23): Loyal AI's English speech
      recognition (the ONNX export is CC-BY-4.0). Done as the optional Bark recognizer: the int8
      transducer (`velddev/Underdog-Bark-3.0-sherpa-onnx`) runs on the app's own ONNX runtime in
      `voice/bark.worker.ts`, with NeMo's front end (`voice/barkFeatures.ts`, bit-identical to
      kaldi-native-fbank), sherpa-onnx's greedy TDT decode (`voice/barkTransducer.ts`), microphone
      capture and endpointing (`voice/barkRecognizer.ts`), and one shared recognizer interface for
      every speaking mode (`voice/speechRecognition.ts`). Chosen in the settings, English only,
      cached for offline use. Follow-up: re-record `scripts/onnx/voice.trace.json` with this model
      so the shaken ONNX runtime covers it too (until then its first use falls back to the full
      runtime).
- [x] `TelegramMessenger/TinyASR` (ASR, asked for on 2026-12-27): done as the optional `tinyasr`
      recognizer in `voice/tinyAsr.worker.ts` + `voice/tinyAsrCore.ts` (single-threaded WASM
      from `dkaraush/tinyasr` commit `c2e03f26`, pinned INT4 packs from HF revision `0b8ad96c`),
      covering all 13 app languages in 8 language packs. Shares `voice/localRecognizer.ts` /
      `voice/speechSegmenter.ts` with Bark, pins hashes via `bun run tinyasr:check`, ships the
      Apache-2.0 notice and credits entry. Follow-up: optional COOP/COEP headers for the 4-thread build.
