# Follow-up implementation plan after the content and speech review

Date: 2026-12-30

## Why this pass exists

The deep-research findings files are delivered, but the first implementation pass stopped at the
main P0/P1 items and left several concrete, testable findings open. The process record also stopped
mid-way: the research scaffold still has empty data files, and the findings did not say which
recommendations were later fixed or deferred. This pass closes those gaps.

### Where the earlier subagents stopped finding results

- **Original research batch:** the three research subagents spent 28–62 tool calls reading and did
  not write their findings files before the first observation point; retries later wrote them and
  added deeper addenda (Oma leak correction, story template/lexicon findings, sentence-builder
  addendum, speech runtime probe). The full evidence is in
  `research/Content and speech review/findings/` and `painpoints.md` §11/§14.
- **First implementation batch:** it implemented the headline P0/P1 fixes (base-story allowlist,
  duplicate titles, we/weil semantics, keyboard access, speech lifecycle/SHA/consent/errors) but did
  not close several findings that were already in the findings files:
  - sentence-builder P0 curated copy issues and P1/P2 QA/lexicon gaps;
  - story P0/P1/P2 concrete gaps (`{name}`/Kumar collision, `de.c2` pack, English reading texts,
    language-leak hardening, level-fit reporting, template/duplicate prompts);
  - speech P2/P1 residuals (attribution check, Bark non-English fallback, repeated-download
    consent, per-language storage, docs typo);
  - research deliverables (ledger, manual-todo, project painpoints, resolution status).

## Investigation summary (before editing)

- `src/lib/grammar/sentenceBuilder.ts` still contains all five flagged awkward sentences from
  `findings/sentence-builder-audit.md` §3.7; `isCompatible` still rejects English dative with time;
  `content-qa` still audits only curated sentences, not generated pools; English curated counts are
  still 15–19 per level vs German 23–30; lexicon levels disagree with vocabulary packs
  (`teacher`, `student`, `cat`, `juice`, `ball`, `present`) and `Regenschirm` is absent from all
  German packs.
- `src/lib/story/stories.ts` and the story corpus still contain 20 stories where Kumar's stand-in
  collides with `{name}`; `src/lib/data/de.c2.json` has only 3 entries (`löhnen`, `Stand`,
  `wertlos`); `readingTexts` has 6 German levels but zero English texts; `languageLeak.ts` is still
  case-sensitive with only 12 terms; the 29 legacy short base stories remain guarded/allowlisted
  rather than rewritten.
- `src/lib/voice/speechRecognition.ts` falls back to the browser when Bark is chosen for a non-English
  language even when TinyASR is available; `confirmDownload({ always: true })` still reuses the
  session-wide `allowedThisSession` flag; `docs/voice-engines.md` still says "Zapformer" and
  `tinyasr:check` does not assert the Silero/YODAS attribution text; storage deletion is still
  whole-cache.
- Research scaffold: `data/research-ledger.jsonl` is empty, `manual-todo.md` says "none" for all
  sections, project `painpoints.md` is a blank template, and `README.md` does not record delivery
  status.

## Workstreams

### A. Research record and process pain points

1. Populate `research/Content and speech review/data/research-ledger.jsonl` with the real entries
   from the findings files (audits, scripts, tests, verification, negative evidence, source checks).
2. Fill `manual-todo.md` with the blocked/inaccessible/negative evidence actually recorded by the
   findings (no live browser/mic, no mobile metrics, no native-speaker sign-off).
3. Replace the stub `research/Content and speech review/painpoints.md` with the observed subagent
   and process pain points (late findings files, zero shared context, scaffold mismatch, rate-limit
   retries) and the fixes applied here.
4. Update `research/Content and speech review/README.md` with delivery status; add a resolution
   status table to this plan and append a follow-up section to the final report/painpoints.

### B. Sentence builder

1. Fix the flagged curated copy issues:
   - `Die Folgen ... in Generationen absehbar.` -> `... werden erst nach Generationen sichtbar.`
   - `Er macht schnelle Fortschritte dadurch, dass ...` -> `Er macht dadurch schnelle Fortschritte, dass ...`
   - `As far as I have followed the debate, ...` -> `As far as I can follow the debate, ...`
   - `The higher the rent rises, ...` -> `The higher the rent, ...`
   - remove the comma after `Anders als erwartet`.
   - `Wer auch immer das behauptet hat, er irrt sich.` -> `..., der irrt sich.`
   - change the misleading "every correct order" comments to describe the accepted natural order
     set accurately.
2. Align lexicon levels with the German vocabulary packs (`teacher` b1, `student` a1, `cat` a2,
   `juice` a1, `ball` a2, `present` a1); add `Regenschirm` to `de.a2.json` and `catalog.de.json`.
3. Remove the English dative+time rejection in `isCompatible`/`orderExercisePool`; add tests for
   valid English dative time orders.
4. Expand English curated sentences at B1/B2/C1/C2 to comparable depth (~25 each, varied advanced
   structures, natural alternatives where applicable), keeping token-equality tests green.
5. Extend `scripts/content-qa.ts` to audit generated pools deterministically: pool size, unique IDs
   across levels, generated quotas/caps, token equality of answers, semantic bans, and curated
   spillover. Add tests for all generated answer orders' verb placement/agreement where feasible.
6. Attach grammar structure metadata to order review events when it fits the existing
   `FeatureKey` taxonomy (otherwise document why not; do not invent invalid feature keys).

### C. Story content and curriculum

1. Resolve the `{name}`/Kumar collision in all 20 affected stories by rewriting the colliding
   lines so Kumar never addresses `{name}` and no beat mentions both `{name}` and Kumar with the
   stand-in active; add a corpus test.
2. Harden `languageLeak.ts` with case-insensitive matching and a broader safe term set; add
   lowercase leak fixtures.
3. Expand `src/lib/data/de.c2.json` from 3 to ~45–50 genuine C2 entries across nouns/verbs/
   adjectives/adverbs and register them in `catalog.de.json`; keep all vocabulary tests and QA clean.
4. Add one original English reading text per level (A1–C2) with questions and key words, varied
   genres, and register nothing extra because `readingTexts` is glob-loaded per level.
5. Add deterministic level-fit stats (story words min/median/max, beat/question ranges) and
   corpus QA warnings for duplicate prompts; fix concrete remaining defects where practical
   (`b1-banker` consecutive speaker lines, etc.).
6. Document the 29 legacy short base stories as remaining editorial debt (not silently rewritten);
   keep the allowlist guard.

### D. Speech recognition residuals

1. Fix docs typo `Zapformer` -> `Zipformer`; extend `tinyasr:check` to assert Apache-2.0 plus
   Silero VAD MIT and YODAS v3 CC BY 3.0 attribution in `static/tinyasr/README.md` / credits / docs.
2. Make `confirmDownload({ always: true })` ask again for each new pack download (do not let a
   previous session-wide Wi-Fi approval auto-approve a different 30–40 MB pack); update tests.
3. When Bark is explicitly chosen for a non-English language and TinyASR is available, prefer
   TinyASR over the browser (on-device preference); keep the browserless fallback tests and update
   docs/tests explicitly.
4. Add per-language TinyASR storage helpers and settings breakdown/delete if feasible without
   disrupting the existing storage UI; otherwise add the helper/tests and document the UI debt.
5. Keep browser/microphone E2E and mobile accuracy/performance as explicitly external validation
   debt (no microphone/browser device in this host session).

### E. Verification and delivery

- Run `bun --smol run check:fast`, `lint`, `fmt:check`, `qa:content`, `tinyasr:check`,
  `bun --smol run test`, and content stats.
- Update `CHANGELOG.md`, `docs/voice-engines.md`, report and `painpoints.md` (§16) with what changed
  and what remains.
- Commit in logical conventional commits and push; working tree clean.

## Resolution status

| Workstream                                           | Status                      | Notes                                                                                                                          |
| ---------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| A. Research record and process pain points           | Done                        | Ledger (20 entries), manual TODO, project painpoints, README delivery status populated; plan/report include resolution status. |
| B1. Flagged curated copy issues and comments         | Done                        | All five flags plus `Wer auch immer ... der irrt sich`; comments now describe common natural alternatives.                     |
| B2. Lexicon/vocabulary alignment                     | Done                        | Levels aligned; `Regenschirm` added to `de.a2` and catalog.                                                                    |
| B3. English dative+time and modals                   | Done                        | `isCompatible`/pool updated; `want to` and `would like to` generated; tests added.                                             |
| B4. English curated depth                            | Done                        | +36 sentences; counts 19/21/24/24/26/27 (A1–C2); regression test added.                                                        |
| B5. Generated-pool QA                                | Done                        | `content-qa` audits pools for IDs, tokens, matching, semantics, quotas, curated completeness.                                  |
| B6. Order review feature metadata                    | Deferred                    | Existing `FeatureKey` taxonomy only covers POS/case/tense/adjective features; no invented keys; documented here.               |
| C1. `{name}`/Kumar collision                         | Done                        | Removed all placeholders from Kumar stories; speaker fixes; corpus test added.                                                 |
| C2. Language-leak hardening                          | Done                        | Case-insensitive + broader terms; lowercase fixtures in tests.                                                                 |
| C3. `de.c2` expansion                                | Done                        | 76 new entries (79 total) + catalog entries; vocabulary/catalog tests green.                                                   |
| C4. English reading texts                            | Done                        | Six original texts A1–C2 with questions/key words; level slicing/prose tests green.                                            |
| C5. Level-fit stats, duplicate prompts, banker lines | Done                        | Stats and QA extended; `b1-banker` narration inserted.                                                                         |
| C6. Legacy short base stories                        | Guarded, editorial debt     | 29 stories remain allowlisted and documented; not rewritten.                                                                   |
| D1. Docs typo and attribution check                  | Done                        | Zipformer fixed; `tinyasr:check` asserts Apache/Silero/YODAS phrases.                                                          |
| D2. Per-pack consent                                 | Done                        | `always: true` asks for every new pack; test updated.                                                                          |
| D3. Bark non-English fallback                        | Done                        | Prefers TinyASR before browser; tests/docs updated.                                                                            |
| D4. Per-language storage                             | Partial/helpers + UI action | Helpers/tests and current-language delete in TinyASR settings card; whole-group delete remains for all packs.                  |
| D5. Browser/microphone E2E                           | Open external gate          | No live browser/microphone/mobile device in this session.                                                                      |

Verification after the follow-up: `check:fast` 0 errors (553 files), `lint` 0 problems (535 files),
`fmt:check` all 930 files, `qa:content` 0 errors (13 vocabulary warnings + duplicate-prompt
warnings), `tinyasr:check` OK, full `test` 11,292 pass / 0 fail across 195 files, and
`content-stats` reports 0 duplicate titles, 0 language leaks, 1 reading text per language and level,
duplicate prompt counts de 21 / en 4. Full `check`/`build` and browser E2E remain unrun locally.

---

## Final cleanup pass: all remaining actionable issues

After the first follow-up, a second pass closed the remaining actionable items:

- **Retired the 29 legacy short base stories** from `stories.ts` (they consisted of 3–5 beat
  vocabulary fillers and were the only stories under 10 beats). `legacyShortBaseStoryIds` and the
  allowlist were removed; story-corpus tests and QA now enforce the 10-beat minimum on every story,
  and `content-stats` no longer reports legacy gaps. Remaining corpus: **260 stories** (13 base:
  13 offered in German, 10 in English, 3 German-only; 175 German-file, 72 English-file entries).
- **English diversity wave:** added six English-only stories (one per level, 12 per level total)
  across a fable, mystery, alpine adventure, expository non-fiction, historical fiction and
  speculative/philosophical fiction, with varied question counts (4–7), inference/evaluation items,
  plausible wrong answers and some stories without `{name}` or without a reply beat. English-offered
  stories are now **82** vs German **188**; full volume parity is still an open content decision.
- **QA zero warnings:** fixed all 13 German vocabulary definitions that repeated the headword (level
  files + catalog), rewrote all 22 remaining duplicate question prompts with unique wording, and
  replaced the flagged absurd reply options in German and English stories with plausible wrong
  answers. `bun run qa:content` is now **0 errors, 0 warnings**.
- **Speech UX:** added shared TinyASR download progress (`voice/tinyAsrProgress.svelte.ts`,
  `SpeechModelProgress.svelte`) shown in Speaking, Shadowing, Pronunciation, Conversation and the
  mock test; the TinyASR settings card now lists every cached language pack and deletes each one
  separately. TinyASR init failures still show the error and do not silently fall back to a
  cloud-capable browser recognizer (documented design decision; choose Browser explicitly).
- **Verification after this pass:** `check:fast` 0 errors (554 files), `lint` 0 problems (536
  files), `fmt:check` all 932 files, `qa:content` **0 errors, 0 warnings**, `tinyasr:check` OK,
  full `test` **11,293 pass / 0 fail across 195 files**, and `content-stats` shows 0 duplicate
  titles, 0 language leaks, 0 duplicate prompts, 1 reading text per language and level.

Still external/editorial: real browser/microphone E2E and mobile performance/accuracy; native-
speaker pass over legacy-free corpus and generated sentences; B1–C2 generated lexicon/structures;
English volume parity; story `keyWords` metadata; full `bun run check`/`build` locally (RAM below
the ~4 GiB rule; CI runs the build).
