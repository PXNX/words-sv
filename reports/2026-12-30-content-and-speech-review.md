# Content and speech review

**Research date:** 2026-12-30  
**Repository snapshot:** `words-sv` at `8fb96eca` (content waves through `d62c0b61`, content audit fixes through `8fb96eca`)  
**Research project:** `research/Content and speech review/`

## Executive summary

This review combined three parallel subagent audits with deterministic corpus/statistics scripts and targeted tests:

| Area                         | Verdict                                      | Strongest finding                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| German/English story corpus  | **Mixed**                                    | 66 new English-only stories and 175 German-only entries are structurally strong and all have >=10 beats, but the 42 older base stories hide a loophole: 29 have only 3–5 beats and read like vocabulary lists; four duplicate German titles and three mislabeled "multilingual" base stories remain. English content is roughly half the German volume and lacks 12 scenes / 17 cast ids. |
| Formable sentences (Satzbau) | **Needs work**                               | Generated exercises come entirely from an A1/A2 lexicon (34 nouns, 19 verbs, 24 adjectives, 4 modals; no B1+ lexemes), so C1/C2 generated pools are elementary and produce implausible sentences (`weil` "happy because" frames, `modal` oddities). One English C1 curated agreement error was verified and fixed during synthesis.                                                       |
| On-device speech recognition | **Functionally fixed, not release-verified** | All painpoints §9 fixes are present and pass static/pure tests, and the TinyASR licence was **Apache-2.0**, not GPL-3.0-or-later as previously documented (corrected during synthesis). There is still no real browser/microphone end-to-end test, no non-English accuracy data, and single-thread `beam=1` performance/memory is unmeasured.                                             |
| Alternatives to TinyASR      | **No switch justified yet**                  | TinyASR remains the best fit for all 13 app languages at 30–39 MB per pack. Whisper via existing transformers.js and sherpa-onnx are the best benchmark candidates; Moonshine is English-only for verified MIT models; Parakeet is far larger and misses Arabic/Farsi/Japanese/Chinese; Vosk is older and per-model licensed. Benchmark before switching.                                 |

**Recommendation:** before the next content wave or speech-recognition release, close the base-story loophole and sentence-builder generation gaps (P0), fix the remaining recognizer lifecycle/consent/error UX and run a real browser E2E smoke test (P0/P1), then measure mobile performance/accuracy and add browser checks (P1). Full evidence and exact numbers are in the three findings files under `research/Content and speech review/findings/`. **Implementation status:** the P0 fixes and most P1 code fixes were implemented after this review; see the final "Implementation update" section.

---

## 1. Story corpus audit

Full evidence: [`research/Content and speech review/findings/story-corpus-audit.md`](../research/Content%20and%20speech%20review/findings/story-corpus-audit.md).

### 1.1 Exact current state

Deterministic `bun scripts/content-stats.ts --json` and follow-up read-only scripts found:

- **283 story records** total:
  - 217 German-offered (42 base + 175 `germanStories.ts`)
  - 105 English-offered (39 shared base + 66 `englishStories.ts`; 3 base stories are `languages: ["de"]`)
  - 0 language leaks by the official `findLanguageLeaks()` check; an additional scan for umlauts/ß and common German function words in English-offered text found no German text (only English homographs such as `am`, `hat`, `war`).
- **Per-level counts:** German a1 37, a2 43, b1 44, b2 36, c1 30, c2 27; English a1 19, a2 19, b1 17, b2 17, c1 17, c2 16. English-only additions are uniformly 11 per level vs German-only additions of 22–38 per level.
- **Questions/replies:** German 1,247 total; English 489 total. `germanStories` / `englishStories` average 6–7 question/reply beats per story, while base stories average only 1.8–3.4.
- **Scenes/casts:** German uses 35 scenes and 34 cast ids; English uses 23 scenes and 17 cast ids. English lacks `beergarden, berlin, boutique, butcher, castle, factory, frankfurt, lindau, mainau, munich, perfumery, zoo` and cast ids `albert, banker, bird, cow, crow, deer, elephant, enzo, fox, giraffe, horse, ludwig, seagull, selma, snake, tobias, wirt`.

### 1.2 Verified defects

1. **Base-story length/filler loophole (P0).** 29 of 42 base stories have **3–5 beats** (all 175 `germanStories` and 66 `englishStories` have >=10). Existing length/filler tests only cover `germanStories` or `englishStories`, and `scripts/content-qa.ts` has no minimum beat/length check, so base stories pass. Examples inspected:
   - `a1-abfahrt` (5 beats): forced vocabulary line `"Ich bin der Absender des Briefes"` followed by unrelated station questions.
   - `b1-architektur` (3 beats, 23 words): `"…Das Argument für das Design ist klar. Ich werde den Abfall abnehmen."` — words chained only by initial letter.
   - `c2-lohnen` / `c2-lohnen2` (4 beats each): two near-identical short stories sharing the title `Es lohnt sich`.
2. **Duplicate German titles (P0).** Four title pairs escape the German-only test because they cross the base/file boundary:
   - `Verspätung`: `a2-station` (base) vs `c1-delay` (base)
   - `Der erste Arbeitstag`: `b1-office` (base) vs `a1-buerostart` (germanStories)
   - `Beim Arzt`: `a1-arzt` (base) vs `a1-doctor` (germanStories)
   - `Es lohnt sich`: `c2-lohnen` vs `c2-lohnen2` (both base)
3. **Three base stories mislabeled multilingual (P1).** `b2-beergarden`, `c1-delay`, `b2-platform` have `languages: ["de"]` yet carry German strings in `title.en`; `content-stats.ts` labels all base stories "multilingual". Harmless while filtered, but a trap for future translation/audit scripts.
4. **English parity and level-fit gaps (P1).** English is 105 vs German 217 stories; English C2 has 16 vs German 27. Base stories do not grow with level (base English averages stay ~45–53 words across A1–C2, ~1.8–3.4 questions), whereas `englishStories`/`germanStories` grow substantially. These are word/beat proxies, not a human CEFR readability evaluation.

### 1.3 Recommendations

- **P0:** close the corpus-wide test/QA loophole (either require >=10 beats/level-appropriate length for all stories with an explicit documented allowlist for intentional micro-stories, or rewrite/retire the 29 short base stories). Fix the four duplicate titles and add a corpus-wide unique-title test for both German and English.
- **P1:** decide an English parity target; translate the 3 de-only base stories or remove their misleading `title.en`; fill high-value English scene/cast gaps; add level-fit proxy checks (word count, beats, questions) to `content-stats`/QA.
- **P2:** reduce top-heavy German reuse (`mia` in 120/217 stories, `office` in 36); broaden `languageLeak.ts` (case-insensitive matching, more terms); split the `multilingual` stat label into "base" and "offered in English".

---

## 2. Formable sentence audit

Full evidence: [`research/Content and speech review/findings/sentence-builder-audit.md`](../research/Content%20and%20speech%20review/findings/sentence-builder-audit.md).

### 2.1 Exact current state

- **Curated exercises:** German 153 total (18/23/24/30/29/29 by level), English 97 (19/17/16/15/15/15). Generated pool: 28 per language/level. Pool totals (including the previous level's curated spillover): German 46/69/75/82/87/86; English 47/64/61/59/58/58.
- **Lexicon coverage:** 34 nouns (27 A1, 7 A2), 19 verbs (13 A1, 6 A2), 24 adjectives (20 A1, 4 A2), 4 modals (all A2), 7 time expressions (English has 4; `today`/`tomorrow`/`now` empty), 3 `dass` frames. **Zero B1–C2 lexemes.**
- **Structure skew:** seeded random sampling produces heavy skew: German B2 9/28 `weil`; German C1 9/28 `modal`; English B1 only 1 `negation`; English B2 6/28 `dass`; etc. `STRUCTURES_BY_LEVEL` is narrower at C1/C2 (only inversion/modal/dative/dass/weil) than at A1/A2.
- **Curated spillover:** each level pool appends the previous level's curated exercises, yielding **124 duplicate IDs in German** and **82 in English** across successive pools (e.g. all 18 German A1 curated items appear in A2). Within one pool IDs are unique.

### 2.2 Verified defects

1. **English C1 subject-verb agreement error:** `Not only citizens but also the administration demand more transparency.` The nearer subject `the administration` is singular; standard agreement is `demands`. The paired German curated sentence (`Nicht nur die Bürger, sondern auch die Verwaltung fordern mehr Transparenz.`) has the same nearest-subject agreement concern; standard is `fordert`. **Both were corrected during synthesis** (see §4).
2. **Semantically absurd generated sentences:** e.g. `Wir wollen den blauen Ball verlieren.` (`unwelcome` is checked only for `weil`, not `modal`), `Die Lehrerin kann einen großen Regenschirm finden.`, `The old grandmother can wash the ball on Sundays.`, `Der Mann kann einen kleinen Hund haben.`
3. **Mechanical `weil` frame:** every generated `weil` sentence uses `X is happy because …` with arbitrary actions: `Der Mann ist glücklich, weil er eine Tasche wäscht.`, `The woman is happy because she washes an old bike.` Counts: German B2 9, C1 4, C2 5; English B1 3, B2 4, C1 7, C2 3.
4. **Level mismatch:** C1/C2 generated pools use A1/A2 vocabulary and present tense only; e.g. English C2 generated `I can read a new book.` / `We hope that the grandmother buys an umbrella.` Curated sentences carry the real C1/C2 structures.
5. **Awkward negation+time and marginal dative+time answers:** German A2 generated `Der Student isst jeden Tag keinen frischen Apfel.`; German C1 generated dative-with-time accepts marginal orders such as `Der Student zeigt der Lehrerin den Regenschirm am Abend.` (neutral German prefers time before definite objects).
6. **Coverage gaps:** tests check German conjugation and English agreement only on A2 generated pools; `scripts/content-qa.ts` inspects only curated sentences, not generated pools; no test checks cross-level duplicate IDs or semantic plausibility. English generated pools exclude dative+time and `weil` for nouns without an explicit pronoun (e.g. `teacher`, `neighbor`, `student`, `child`).

### 2.3 Recommendations

- **P0:** fix the agreement error (done); add semantic compatibility rules for `modal`/`weil` (apply `unwelcome`, restrict absurd verb/object pairs, use plausible cause clauses or a frame bank); remove/gate awkward negation+time and marginal dative+time orderings.
- **P1:** add a B1–C2 lexicon or level-gated vocabulary for generated exercises; add structure quotas per pool; expand English modals/time expressions/pronoun-bearing nouns; document or remove curated spillover duplicate IDs.
- **P2:** extend generated-pool tests to all levels (agreement, conjugation, token multiplicity, comma placement, level-vocabulary checks); extend `qa:content` to generated pools; expand English curated B1–C2 sets.

---

## 3. Speech-recognition review

Full evidence: [`research/Content and speech review/findings/speech-recognition-review.md`](../research/Content%20and%20speech%20review/findings/speech-recognition-review.md).

### 3.1 Verified status of earlier fixes

All functional fixes claimed in `painpoints.md` §9 are present and pass targeted checks (`bun run tinyasr:check`; 34 targeted tests pass across tinyasr/speech/bark/consent/resumable suites):

- **Fixed in code:** worker drains early `tinyasr_file_next` pieces during push and after finish; JSON word parsing/`join` spacing; serialized worker queue + per-file client loads + idle-release reset; capability check includes `DecompressionStream` and `caches`; raw-audio constraints + 3-tap resampler; shared `LocalRecognizer`/`SpeechSegmenter`; pinned upstream commit/HF revision/WASM+VAD SHA-256 and pack metadata; per-language settings cache check and on-demand metered consent; docs/changelog/todo/credits entries; service-worker on-demand WASM/worker cache.
- **Partial/open:** per-language settings UI exists, but speaking-mode first use on Wi-Fi/unknown auto-downloads ~34–40 MB with no progress or confirmation; consent size always adds full VAD even if cached; storage delete remains whole-cache; `LocalRecognizer.fail()` does not cancel queued utterances; `abort()` does not cancel an in-flight worker transcription; worker crash/timeout restarts skip `onRelease`, leaving `loadedFile` stale and bypassing consent/progress on recovery; modes do not surface `RecognitionError.message`.
- **Unverified:** no real browser/microphone end-to-end test; no mobile performance/RAM measurements; only one English JFK sample has been transcribed; no non-English/CJK pack accuracy data; no Safari/iOS/Telegram webview matrix; `beam=1` vs `beam=4` not compared; single-thread WASM due no COOP/COEP headers.

### 3.2 Critical correction: TinyASR is Apache-2.0, not GPL-3.0-or-later

Upstream evidence (HF model card frontmatter/API and GitHub commit `c2e03f26…`) confirms **Apache-2.0** for the TinyASR library, WASM builds and model packs. The bundled `static/tinyasr/LICENSE.txt` was already the Apache License 2.0 text (byte-identical to upstream), yet code comments, docs, credits, `static/tinyasr/README.md`, `todo.md` and earlier `painpoints.md` sections said GPL-3.0-or-later. This was corrected in source/docs during synthesis (see §4), and `bun run tinyasr:check` now checks the Apache header and rejects GPL-3.0-or-later claims in the TinyASR notice files. Attribution notes: Silero VAD is MIT; model training data is primarily YODAS v3 (CC BY 3.0) per the upstream card.

### 3.3 Remaining technical risks

- **Performance/memory:** single-thread SIMD128 + greedy `beam=1`; upstream's ~60× realtime figure assumes 4 threads and `beam=4`. Peak memory during gzip download + decompression + WASM copy is unmeasured; no request timeout/cancellation; PCM is cloned rather than transferred to the worker.
- **Browser compatibility:** no check for module-worker/SIMD128/AudioContext/quota; if TinyASR init fails after engine selection, there is no automatic fallback to browser recognition; `ScriptProcessorNode` remains on the main thread; raw-audio constraints without AEC/NS/AGC risk prompt/partner echo in speaking/conversation modes.
- **Integrity:** downloaded packs/VAD are not SHA-verified at runtime (only CLI check); mapped language list from `loadTinyAsrModel()` is not checked before `tinyasr_file_new`; wrapper allocation/NUL-scan/dealloc paths have hardening gaps.
- **Variants/content features:** Chinese fixed to `zh-Hans` (no Traditional), Japanese generic `ja`, Arabic standard `ar` only; app dialect setting ignored; optional `tinypar` paragraph model and `tinylid` language ID unused; English uses `en-ru-uk` pack without comparison against `en-es-it-pt`/`en-fa`.
- **Licence/documentation nits:** docs say “Zapformer” while upstream uses both Zipformer/Zapformer terms; verify wording; historical `painpoints.md` sections retain GPL text as history, with erratum added in §14.

### 3.4 Alternatives comparison (summary)

| Option                           | Fit for app                                                                                                                | Key trade-offs                                                                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TinyASR (current)**            | Best size/language fit: all 13 app languages in 8 packs, 30–39 MB each + 1.9 MB VAD                                        | Apache-2.0; hand-port ABI; single-thread in this app; variants limited; no browser E2E/perf data                                                  |
| **Whisper via transformers.js**  | Strong fallback/benchmark candidate; already have transformers.js/ORT stack; ~99 languages; Apache-2.0 weights/ONNX models | Larger/slower on single-thread WASM; 30 s fixed window; exact quantized sizes/RAM unverified for app                                              |
| **Whisper via whisper.cpp WASM** | Mature CPU/WASM path; quantized ggml models                                                                                | Extra runtime/build pipeline; model sizes need verification; no clear win over transformers.js without benchmarking                               |
| **Moonshine**                    | Lightweight English benchmark; ONNX/transformers.js model; MIT for verified models                                         | Cached Moonshine card says English only; legacy non-English models under non-commercial Community License; newer multilingual coverage unverified |
| **Parakeet TDT 0.6B v3**         | High-accuracy European option (9/13 app languages)                                                                         | CC-BY-4.0; 627M params / large ONNX export; missing Arabic/Farsi/Japanese/Chinese; not a full replacement                                         |
| **sherpa-onnx**                  | Mature Apache-2.0 WASM runtime with VAD/ASR demos; alternative plumbing to hand-written C ABI                              | Model-dependent size/language/licence; still needs sourcing/benchmarking a multilingual model                                                     |
| **Vosk / vosk-browser**          | Small mature browser package                                                                                               | Older Kaldi models; one model per language; per-model licences vary                                                                               |
| **Browser Web Speech API**       | Zero download default/fallback                                                                                             | May use network/provider; browser/region dependent; no guaranteed offline                                                                         |
| **Bark**                         | Existing English local model                                                                                               | ~685 MB, English only; reasonable only as explicit downloaded fallback                                                                            |

**Takeaway:** do not switch without a measured benchmark on the app's own audio corpus and phone-class hardware (cold/warm start, latency, memory, download, WER) plus licence review. TinyASR remains the right baseline.

---

## 4. Corrections applied during synthesis

- **TinyASR licence:** corrected GPL-3.0-or-later -> **Apache-2.0** in `src/lib/voice/tinyAsrFiles.ts`, `src/lib/voice/tinyAsrModels.ts`, `docs/voice-engines.md`, `static/tinyasr/README.md`, `src/routes/credits/+page.svelte`, `todo.md`; added Silero VAD MIT / YODAS v3 CC BY 3.0 attribution notes; `scripts/tinyasr.ts check` now verifies Apache-2.0 LICENSE text and rejects GPL-3.0-or-later in notices; `painpoints.md` has an erratum section (§14).
- **Sentence agreement:** changed English C1 curated sentence to `...the administration demands more transparency.` and German counterpart to `...die Verwaltung fordert mehr Transparenz.`; added regression assertions in `tests/content-language.test.ts`.
- **Content leak hardening (previous turn):** `Oma`/`Miau`/`Muh` fixed in `englishStories.ts`; `findLanguageLeaks()` wired into `qa:content` and tests; `scripts/content-stats.ts` added.

---

## 5. Prioritized next steps

### P0

1. **Story corpus:** close the base-story loophole (29/42 have 3–5 beats); either expand/rewrite them to narrative length or explicitly classify/allowlist them as micro-stories; fix the 4 duplicate German titles; add corpus-wide length/duplicate-title tests.
2. **Sentence builder:** fix generated `weil`/`modal` semantics and awkward negation/time orderings; add tests over all generated pools, not only A2.
3. **Speech recognition:** run a real-browser E2E smoke test (Chromium + WebKit/iOS/Telegram webview if possible): worker/WASM load, resumable Cache download, consent accept/decline, settings download/delete, mic capture → transcript in English + a non-English language + CJK, worker crash/offline/error recovery, memory/latency on phone-class hardware. Add an automated browser check or documented manual gate.

### P1

4. **Speech lifecycle/UX:** make first-use downloads explicit/progress-visible in speaking modes (not just metered consent); reset `loadedFile` on worker crash/timeout via `onRestart`; cancel queued/in-flight work on `fail()`/`abort()`; surface `RecognitionError.message` in modes; add request timeouts; transfer PCM buffers to worker.
5. **Sentence level alignment:** add B1–C2 lexicon/structures or generate fewer high-level generated items; structure quotas; address curated spillover duplicate IDs; expand English high-level curated sets.
6. **Story parity:** decide English parity target (currently 105 vs 217 German), fill English scene/cast gaps, fix the 3 de-only base `title.en` values, add level-fit proxy checks to QA.
7. **Performance/accuracy decision:** measure single-thread `beam=1` vs upstream threaded/`beam=4`; decide on COOP/COEP; evaluate English pack choice and CJK/Arabic/Japanese variants; add non-English audio fixtures/WER checks; consider `tinylid`/`tinypar` only with evidence.

### P2

8. Refactor large corpus files (`germanStories.ts` ~22k lines, `englishStories.ts` ~8.4k lines) or add a data-driven generator; broaden `languageLeak.ts` (case-insensitive, more terms); rename `content-stats` "multilingual" label; harden WASM wrapper checks; clean up `research` scaffold lock/ledger; keep this report/findings updated when fixes land.

---

## 6. Sources, limitations and ledger

- Subagent findings files:
  - `research/Content and speech review/findings/story-corpus-audit.md` (211 lines)
  - `research/Content and speech review/findings/sentence-builder-audit.md` (120 lines)
  - `research/Content and speech review/findings/speech-recognition-review.md` (225 lines; includes full source/access ledger and cached upstream URLs accessed 2026-12-30)
- Deterministic checks run during synthesis/audits: `bun scripts/content-stats.ts --json`, `bun run qa:content`, `bun run check:fast`, `bun run lint`, `bun run fmt:check`, `bun --smol test` (full suite), `bun run tinyasr:check`, targeted speech/sentence tests (`47 pass` sentence-builder; `34 pass` speech/surrounding tests).
- Limitations: no live microphone/browser run in this host session; speech review retry used cached upstream files (no live fetch); CEFR/readability findings are word/beat proxies, not human review; some external alternative specs (exact quantized sizes/RAM for Whisper/Moonshine/Parakeet ONNX in this app) remain unverified; full `bun run check`/`build` were not run locally due host memory pressure (~2.8 GiB available) and await CI.

---

## Addendum after resumed subagent retries (2026-12-30)

The original rate-limited subagents were retried directly and extended the findings files after the
initial synthesis; key additions:

- **Story corpus:** all 66 English-only and 42 newest German stories share the same `5 multiple-choice
questions + 1 reply` structure with recurring absurd distractors and repeated prompts; concrete
  content errors found include `Hinter der garage` (`b1-german-garten-nachbarn`), `Was macht die
Fischerboote?` (`c2-german-letzte-faehre`), the meta narration "Then Grandma asks the learner a
  question" (`a1-english-library-card`), and `Ali and his neighbours` spoken by Ali himself
  (`b2-english-night-market`). Six playable languages (ru, el, ar, fa, ja, zh) still have no stories.
- **Sentence builder:** `weil` silently drops supplied subject adjectives (e.g. `young` becomes
  `Die Frau ist glücklich, weil sie ein neues Buch liest.`); modal generation produces nonsense such
  as `Der Student muss ein Brot brauchen.` / `The student must need fresh bread.`; 204/792 default
  pool exercises have more than 9 tiles, so keyboard number shortcuts cannot reach tile 10+;
  curated answer sets reject valid orders such as `Mit dem Hund gehen wir heute spazieren.`
  despite comments claiming exhaustiveness; fixed-seed pools repeat cards against the previous
  6-card round with 36–59% probability.
- **Speech recognition:** pinned WASM is byte-identical to upstream commit `c2e03f26`; all 8 packs /
  13 language mappings match the pinned HF revision bytes and SHA-256. A Bun host probe on the
  11 s JFK sample achieved exact transcription at `beam=1` (RTF 0.085, ~11.8× realtime) and
  `beam=4` (RTF 0.099), 146 ms load, 232 MB RSS — host-only, not browser/mobile. Upstream TinyASR
  relicensed GPL-3.0 → Apache-2.0 on 2026-12-29; pinned artifacts and all in-repo notices are now
  Apache-2.0. Open risks remain (browser/mic E2E, error-message UX, first-use Wi-Fi download
  progress, crash/timeout stale state, queued-utterance cancellation, runtime SHA verification,
  whole-cache deletion, Bark non-English fallback).

These addenda are reflected in the three findings files under
`research/Content and speech review/findings/`; the core recommendations in §5 remain the priority.

---

## Implementation update (2026-12-30, after the review)

Three implementation subagents worked on disjoint files; the main agent integrated, reviewed and
verified the result. Full suite and static checks after integration: `bun --smol run check:fast`
(0 errors, 553 files), `bun --smol run lint` (0 problems, 535 files), `bun --smol run fmt:check`
(all 929 files), `bun --smol run qa:content` (0 errors, 13 pre-existing vocabulary warnings),
`bun --smol run tinyasr:check` (OK), `bun --smol run test` (**11,209 pass, 0 fail** across 195
files), and `bun --smol scripts/content-stats.ts` (0 duplicate de/en titles, 0 language leaks, 29
legacy short base stories). Full `bun run check`/`bun run build` were not run locally because host
memory stayed around 1.4 GiB available; CI remains the build validation.

### Story corpus (P0/P1 closed or guarded)

- Fixed concrete errors from the audit: `Hinter der garage` -> `Garage` (`b1-german-garten-nachbarn`),
  `Was macht die Fischerboote?` -> `machen` (`c2-german-letzte-faehre`), the `müde und wacher`
  sentence (`b2-german-schule-glocken`), the learner meta-narration (`a1-english-library-card`),
  Ali's third-person self-reference (`b2-english-night-market`), the theatre umbrella motif
  (`a1-german-regenschirm`), plus further logic/grammar fixes in `germanStories.ts` and
  `englishStories.ts` (affordable/cheap parts, old/expensive power plant, "an drei Häusern",
  camera-sticker/address-book logic, Aufführung/Vorhang consistency, windowsill, seed question,
  egg count, foreign-country non-sequitur, "some eggs").
- Renamed one story in each duplicate German title pair: `a1-buerostart` (`Toms erster Tag im
Büro`), `a1-doctor` (`Tom ist krank`), `b2-german-theaterprobe` (`Theater in der Bäckerei`),
  `c1-delay` (`Neunzig Minuten`), `c2-lohnen` (`Der Stand des Projekts`, translated into all
  languages). Real English titles added for the three German-only base stories (`In the beer
garden`, `Ninety minutes late`, `People on the tracks`).
- Added `legacyShortBaseStoryIds` (the exact 29 legacy base stories) and a new corpus-wide
  `tests/story-corpus.test.ts` enforcing the 10-beat minimum outside that allowlist, unique
  German/English titles across all offered stories, cast/reply/option/prompt invariants,
  filler-pattern rejection outside the allowlist, and no learner meta-narration. Extended
  `scripts/content-qa.ts` with the same corpus-wide errors (plus per-language beat text and option
  checks); `scripts/content-stats.ts` now reports `base` instead of misleading `multilingual`,
  split base availability, legacy-short counts/ids, and duplicate titles per language.
- **Still open:** the 29 legacy short base stories are classified/guarded but not rewritten; the
  three de-only base stories only had `title.en` corrected (they stay hidden from English by
  `languages: ['de']`); English parity (105 vs 217), missing scenes/casts, level-fit progression,
  template repetition (5 MCQs + 1 reply) and six playable languages without stories remain content-
  wave work.

### Sentence builder (P0 fixed, P1 partially closed)

- `weil` frames now keep the full subject noun phrase (adjective included) in German and English.
- Semantic compatibility tightened: `need`/`find` exclude modal, `lose` (`unwelcome`) is excluded
  from modal and `weil`, `weil` only admits plausible `happyCause` verbs, and dative requires a
  recipient. Tests ban the audited nonsense combinations across every default pool.
- Removed German negation-with-time and end-position dative-with-time generated orders; added
  valid fronted orders to curated answer sets (including `Mit dem Hund gehen wir heute
spazieren.`, `Eine Suppe kocht mein Vater am Sonntag.`, `Einen Brief habe ich gestern meiner
Großmutter geschrieben.`, `Einen Schneemann haben die Kinder im Garten gebaut.`, `Meinen
Schlüssel habe ich in der Tasche gefunden.`, `Unsere Freunde haben wir am Wochenende besucht.`,
  `Nach Italien möchte er im Sommer fahren.` and English counterparts).
- Generated pools stop at C1/C2 (curated only there), are capped at B1 (16) and B2 (12), and use
  balanced per-structure quotas instead of skewed random sampling; curated spillover was removed so
  pools contain only the current level's curated sentences (default pool sizes de 46/51/40/42/29/29,
  en 47/45/32/27/15/15). A new `tests/sentence-pools.test.ts` checks size/IDs, quotas, stability,
  token multiplicity, comma placement, semantic bans, awkward orders and curated completeness.
- Keyboard access: multi-digit tile numbers with timeout/Enter commit in `orderKeyboardStep`/
  `orderKeyboardCommit` and the grammar page, plus a pending-number hint; tests cover tiles up to 17. Added a small extra fix from the audit: `pickRandomSection` avoids the previous fresh
  round's keys when enough other keys exist (new test in `tests/grammar-round.test.ts`).
- **Still open:** generated pools still use only the A1/A2 lexicon (no B1-C2 lexemes added); some
  grammatically valid lexical combinations may still benefit from native-speaker review; the
  multi-digit/Enter hint wording is not localized in all languages; English high-level curated sets
  were not expanded.

### Speech recognition (P1 lifecycle/UX/integrity fixed)

- `LocalRecognizer`: `fail()` now cancels the session and drops queued utterances, suppresses late
  results/errors/end events and fires error/end once; `abort()` ignores in-flight success/failure.
  Covered by new tests in `tests/bark-recognizer.test.ts`.
- Worker reliability: `tinyAsr.ts` resets `loadedFile`/`loads` on every worker restart via
  `onRestart` (crash, timeout, unload, idle release), adds load (180 s) and transcribe (60 s)
  timeouts, probes SIMD128, transfers an owned PCM copy to the worker, and forwards progress.
  Tested with fake timers/fake port in `tests/tinyasr.test.ts`.
- Runtime integrity: the worker verifies pinned SHA-256 for fetched WASM, VAD and model packs,
  forgets damaged cache entries, validates pack metadata and the requested language against the
  loaded pack; `tinyAsrCore.ts` checks allocation failures, bounds the NUL scan and frees buffers in
  `finally`. Helpers and allocation failure have tests.
- Consent/UX: first use in speaking modes asks for confirmation even on Wi-Fi (`{ always: true }`)
  using the actual missing bytes (cached VAD not counted twice); settings uses missing bytes and
  passes `{ confirm: false }` after its own confirmation. `recognitionErrorMessage()` maps
  download-declined and timeout errors to localized messages; Speaking, Shadowing, Pronunciation,
  Conversation and the mock speaking test display the message (`messages/de.json`/`en.json` add
  keys). `tests/download-consent.test.ts` covers Wi-Fi confirmation.
- **Still open:** no real browser/microphone E2E or mobile performance/RAM/accuracy run; speaking
  modes do not render an inline download progress bar (API progress is forwarded, settings shows
  progress); no automatic fallback to browser recognition if TinyASR init fails; per-language
  storage deletion is still whole-cache (`tinyasr` group); Bark chosen for non-English still falls
  back to browser rather than TinyASR; CJK/Arabic/Japanese variants and pack choice remain static.

Docs updated alongside: `docs/voice-engines.md` now describes confirmation, integrity checks,
timeouts/restart reset, error display and whole-cache deletion accurately; `CHANGELOG.md`
Unreleased has the user-visible entries.

---

## Follow-up implementation (2026-12-30, after the first implementation pass)

The follow-up plan is in [`reports/2026-12-30-followup-implementation-plan.md`](2026-12-30-followup-implementation-plan.md).
It closed the remaining concrete findings the first pass left open:

- **Sentence builder:** fixed all five flagged curated copy errors and the resumptive `er` in
  `Wer auch immer ...`; aligned lexicon levels with the vocabulary packs (`teacher` b1, `student`
  a1, `cat` a2, `juice` a1, `ball` a2, `present` a1) and added `Regenschirm` to `de.a2`/catalog;
  enabled English `want to` / `would like to` modals and English dative + time phrases; added 36
  English curated sentences (A2/B1/B2/C1/C2) bringing curated counts to 19/21/24/24/26/27; extended
  `scripts/content-qa.ts` to audit generated pools (unique IDs across levels, token equality,
  answer matching, semantic bans, structure balance, curated completeness) and corrected the
  "every correct order" comments.
- **Stories and curriculum:** removed `{name}` placeholders from all 20 Kumar stories and moved
  question lines off Kumar where needed, with a corpus test against reinroduction; made
  `languageLeak.ts` case-insensitive and broader; expanded `de.c2.json` from 3 to 79 entries and
  updated `catalog.de.json`; added six original English reading texts (A1–C2, varied genres,
  questions and key words); added level-fit word/question statistics, reading-text counts and
  duplicate-prompt reporting to `content-stats` and duplicate-prompt warnings to `content-qa`;
  wrapped consecutive banker lines in `b1-banker` with narration. The 29 legacy short base stories
  remain documented allowlist/editorial debt.
- **Speech residuals:** fixed the `Zapformer` typo, asserted the attribution phrases in
  `tinyasr:check`, made `confirmDownload({ always: true })` ask per new pack download, made Bark
  chosen for non-English prefer on-device TinyASR over the browser, added per-language TinyASR
  cache helpers with tests and a current-language delete action in the AI settings card (shared
  packs cover their language group; the storage group delete still removes all packs + VAD).
- **Research process artifacts:** populated the project ledger, manual TODO, retrospective and
  README delivery status; added a resolution status section to the plan.

Still open after this pass: real browser/microphone E2E and mobile accuracy/performance; native-
speaker editorial pass over legacy base stories, generated lexical combinations and remaining
curated B2–C2 sentences; B1–C2 generated lexicon/structures; English parity (105 vs 217 stories);
rewriting or retiring the 29 legacy short base stories; inline download progress UI in speaking
modes; automatic fallback to browser recognition if TinyASR initialisation fails; full `bun run
check`/`bun run build` locally (host memory ~1.4 GiB available; CI validates the build).

---

## Final cleanup pass (2026-12-30)

- Retired the 29 legacy short base filler stories; corpus is now 260 stories (188 German-offered,
  82 English-offered) and every story has at least 10 beats with corpus-wide duplicate-title,
  cast/reply/option, filler, language-leak and meta-narration guards.
- Added six English-only stories (one per level) with varied genres and question counts, plus the
  six English reading texts from the previous pass; added plausible replacements for the flagged
  absurd reply options in German and English stories.
- Fixed all 13 vocabulary definition warnings and all remaining duplicate question prompts, so
  `qa:content` reports **0 errors, 0 warnings**.
- Added live TinyASR download progress in all speaking modes and a per-language cached-pack list
  with individual delete actions in the AI settings TinyASR card. TinyASR init errors remain
  visible and do not silently switch to the cloud-capable browser recognizer; this is now a
  documented decision in `docs/voice-engines.md`.
- Final checks: `check:fast` 0 errors (554 files), `lint` 0 problems (536 files), `fmt:check` 932
  files, `qa:content` 0/0, `tinyasr:check` OK, full `test` 11,293 pass / 0 fail across 195 files.
- Remaining external/editorial items: browser/microphone E2E and mobile profiling, native-speaker
  review, B1–C2 generated lexicon/structures, English volume parity (82 vs 188), and local full
  `check`/`build` (host RAM below the ~4 GiB rule; CI validates).
