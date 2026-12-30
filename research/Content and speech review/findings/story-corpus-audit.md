# Story Corpus Audit — German/English Variety & Quality

Audit date: 2026-12-30  
Scope: `/home/nyx/words-sv` story corpus (no app code modified). Read-only statistical and source/test audit, bounded to shell inspection and two ad-hoc Bun scripts in `/tmp/opencode/`.

## Methodology

1. Ran `bun scripts/content-stats.ts --json`, saving the deterministic JSON report to `/tmp/opencode/story-stats.json`.
2. Read the relevant tests/QA code (`tests/english-stories.test.ts`, `tests/german-stories.test.ts`, `scripts/content-qa.ts`, `scripts/content-stats.ts`, `src/lib/story/languageLeak.ts`) and the `stories` assembly in `src/lib/story/stories.ts`.
3. Ran two ad-hoc Bun analysis scripts (`/tmp/opencode/story-audit.ts`, `/tmp/opencode/story-audit2.ts`) that imported the real corpus and computed:
   - source split (`base` multilingual stories vs `germanStories.ts` vs `englishStories.ts`),
   - per-source beat/word/question distributions by level,
   - cross-source duplicate titles with story ids and beat counts,
   - base stories not offered in English (`languages:['de']`),
   - word-count/sentence-length proxy metrics for level fit,
   - a broader English-offered text scan for umlauts/ß and common German function words.
4. Did **not** run the full test suite or modify application code; findings rely on the corpus source, existing tests, and the two read-only audit scripts.

### Important caveat on the stats script's source labels

`content-stats.ts` defines `multilingual` as stories that are in neither `germanStories.ts` nor `englishStories.ts` (the 42 base stories in `stories.ts`). This is a **source label, not proof of English availability**: 3 of those 42 base stories set `languages: ["de"]` and are not offered in English (`b2-beergarden`, `c1-delay`, `b2-platform`). Their `title.en` slot still contains the German title. Therefore the stats table's "multilingual 8 / 7" for German B2/C1 overstates English parity by 2 and 1 respectively.

## Exact Stats from `scripts/content-stats.ts --json`

### Totals

| Metric                                          | Value |
| ----------------------------------------------- | ----: |
| Stories in corpus                               |   283 |
| `germanStories.ts` (German-only file entries)   |   175 |
| `englishStories.ts` (English-only file entries) |    66 |
| Base multilingual stories in `stories.ts`       |    42 |
| Story language leaks reported                   |     0 |

### Story counts, source split, and beats by language/level

| Lang | Level | Total | Multilingual (base) | German-only | English-only | Beats min | Beats max | Beats total |
| ---- | ----- | ----: | ------------------: | ----------: | -----------: | --------: | --------: | ----------: |
| de   | a1    |    37 |                   8 |          29 |            0 |         5 |        20 |         571 |
| de   | a2    |    43 |                   8 |          35 |            0 |         4 |        33 |         714 |
| de   | b1    |    44 |                   6 |          38 |            0 |         3 |        31 |         781 |
| de   | b2    |    36 |                   8 |          28 |            0 |         4 |        29 |         602 |
| de   | c1    |    30 |                   7 |          23 |            0 |         3 |        25 |         478 |
| de   | c2    |    27 |                   5 |          22 |            0 |         4 |        26 |         449 |
| en   | a1    |    19 |                   8 |           0 |           11 |         5 |        21 |         265 |
| en   | a2    |    19 |                   8 |           0 |           11 |         4 |        21 |         275 |
| en   | b1    |    17 |                   6 |           0 |           11 |         3 |        22 |         246 |
| en   | b2    |    17 |                   6 |           0 |           11 |         4 |        23 |         252 |
| en   | c1    |    17 |                   6 |           0 |           11 |         3 |        22 |         248 |
| en   | c2    |    16 |                   5 |           0 |           11 |         4 |        24 |         255 |

### Questions and sentence-builder exercises

| Lang | Total stories | Total question/reply beats | Curated sentence exercises per level (a1/a2/b1/b2/c1/c2) | Pool per level (a1/a2/b1/b2/c1/c2) |
| ---- | ------------: | -------------------------: | -------------------------------------------------------- | ---------------------------------- |
| de   |           217 |                      1,247 | 18 / 23 / 24 / 30 / 29 / 29                              | 46 / 69 / 75 / 82 / 87 / 86        |
| en   |           105 |                        489 | 19 / 17 / 16 / 15 / 15 / 15                              | 47 / 64 / 61 / 59 / 58 / 58        |

### Scenes (all German vs English offered)

German scene counts (35 scene ids, total 217):
`office=36, home=26, park=23, library=14, square=14, town=14, station=12, flat=11, cafe=10, market=7, shop=6, workshop=5, airport=4, attic=4, beach=3, cliffs=3, forest=3, alps=2, bakery=2, beergarden=2, school=2, berlin=1, boutique=1, butcher=1, castle=1, cologne=1, factory=1, farm=1, frankfurt=1, hamburg=1, lindau=1, mainau=1, munich=1, perfumery=1, zoo=1`

English scene counts (23 scene ids, total 105):
`office=15, home=14, library=14, park=7, station=7, town=7, beach=5, square=5, cafe=4, flat=4, market=4, workshop=4, attic=2, cliffs=2, farm=2, school=2, airport=1, alps=1, bakery=1, cologne=1, forest=1, hamburg=1, shop=1`

Scenes present in German corpus but **absent from English corpus (12)**:
`beergarden, berlin, boutique, butcher, castle, factory, frankfurt, lindau, mainau, munich, perfumery, zoo`

### Casts

German cast counts (34 character ids):
`mia=120, tom=63, kim=51, leo=50, oma=38, jana=34, simon=21, becker=16, sabine=15, kumar=13, albert=10, lilith=10, hans=9, selma=8, robert=7, paul=6, ali=5, fritz=5, bello=4, banker=2, bird=2, cow=2, enzo=2, wirt=2, crow=1, deer=1, elephant=1, fox=1, giraffe=1, horse=1, ludwig=1, seagull=1, snake=1, tobias=2`

English cast counts (17 character ids):
`mia=54, oma=28, leo=25, kim=22, tom=15, jana=14, sabine=14, paul=11, kumar=8, simon=8, becker=5, lilith=5, fritz=4, hans=4, ali=3, robert=3, bello=1`

Character ids present in German corpus but **absent from English corpus (17)**:
`albert, banker, bird, cow, crow, deer, elephant, enzo, fox, giraffe, horse, ludwig, seagull, selma, snake, tobias, wirt`

Note: the internal character id `oma` appears in 28 English-offered stories, but `content-stats` reports 0 language leaks and the English text scan did not find `Oma`/`oma`; the id is not itself rendered text.

### Duplicate titles

| Lang | Title                | Count | Stories (id, source, level, beats)                                                     |
| ---- | -------------------- | ----: | -------------------------------------------------------------------------------------- |
| de   | Verspätung           |     2 | `a2-station` (base, a2, 13 beats); `c1-delay` (base, c1, 18 beats, `languages:["de"]`) |
| de   | Der erste Arbeitstag |     2 | `b1-office` (base, b1, 12 beats); `a1-buerostart` (germanStories, a1, 18 beats)        |
| de   | Beim Arzt            |     2 | `a1-arzt` (base, a1, 5 beats); `a1-doctor` (germanStories, a1, 15 beats)               |
| de   | Es lohnt sich        |     2 | `c2-lohnen` (base, c2, 4 beats); `c2-lohnen2` (base, c2, 4 beats)                      |
| en   | —                    |     0 | None reported                                                                          |

### Language leaks

`content-stats` / `findLanguageLeaks(stories)` returns `[]`. The previously reported German `Oma` leakage in English stories is **not reproduced**: 0 hits in the official checker. An additional ad-hoc scan of every English-offered title/beat/option for umlauts/ß (`äöüÄÖÜß`) and a broader German function-word/common-word list found no German text; the only regex matches were English homographs (`am`, `hat`, `war`). The official leak checker is narrow (12 hard-coded terms, case-sensitive with `g`/`u` but no `i`), so "0 leaks" is not exhaustive proof against every possible German word, but the specific `Oma` regression is currently clear.

## Verification details and own quick checks

### Base-story beat distribution (why the stats minima are 3–5)

- Base stories: **42** total in `stories.ts` (a1=8, a2=8, b1=6, b2=8, c1=7, c2=5).
- **29 of 42 base stories (69%) have fewer than 10 beats**; all have only 3–5 beats:
  - a1 (5): `a1-abfahrt:5, a1-alone:5, a1-antwort:5, a1-arzt:5, a1-abflug:5`
  - a2 (5): `a2-abschlus:4, a2-angst:4, a2-app:4, a2-anzug:4, a2-ampel:4`
  - b1 (5): `b1-abitur:4, b1-abfall:4, b1-architektur:3, b1-adventure:4, b1-abbildung:3`
  - b2 (5): `b2-abschlus:4, b2-abhangen:4, b2-absatz:4, b2-analyse:4, b2-abschlus-final:4`
  - c1 (5): `c1-anwalt:4, c1-dativ:4, c1-autonom:4, c1-kasus:4, c1-jura:3`
  - c2 (4): `c2-lohnen:4, c2-stand:4, c2-wertlos:4, c2-lohnen2:4`
- By contrast, **all 175 `germanStories` entries have >=10 beats**, and **all 66 `englishStories` entries have >=10 beats**. The low minima in `content-stats` come entirely from the 29 short base stories.
- The remaining 13 base stories are longer: `a1-cafe, a1-lilith, a1-park, a2-station, a2-loud-morning, a2-birthday, b1-office, b2-flat, c1-square, c2-attic, b2-beergarden, c1-delay, b2-platform`.

### Level/model fit proxies (word counts in line/narration beats)

| Source               | a1 avg words (range) |              a2 |              b1 |              b2 |              c1 |              c2 |
| -------------------- | -------------------: | --------------: | --------------: | --------------: | --------------: | --------------: |
| Base (de texts)      |         43.5 (33–54) |      51 (33–75) |    43.3 (23–90) |   92.1 (35–284) |   71.6 (26–217) |   50.8 (32–114) |
| `germanStories.ts`   |       130.3 (45–181) |  166.3 (63–334) |  220.3 (79–429) |  255.1 (93–515) | 273.1 (101–375) |  302.9 (98–406) |
| Base English-offered |         45.3 (35–56) |    52.5 (32–83) |    44.8 (24–96) |   50.5 (34–108) |   48.7 (28–105) |   49.8 (31–112) |
| `englishStories.ts`  |      162.2 (141–203) | 200.7 (181–237) | 234.8 (198–271) | 274.4 (210–325) | 287.7 (221–360) | 298.8 (220–383) |

Question/reply beats per story:

- Base: a1 avg 3.4 (1–7), a2 2.9 (1–6), b1 1.8 (1–6), b2 3.1 (1–7), c1 2.6 (1–7), c2 2.0 (1–6).
- `germanStories.ts`: a1 6 (5–9), a2 6.7 (5–11), b1 6.8 (5–10), b2 6.5 (5–11), c1 6.3 (5–7), c2 6.4 (5–7).
- `englishStories.ts`: 6 per story at every level (range 6–6).

### Translation/availability parity

Base stories are written for seven languages (`de, en, fr, it, es, pt, uk`), and all 42 have a `title.de` and `title.en` slot filled. However:

- 39 base stories have `languages: undefined` (offered in de/en per stats logic); 3 have `languages: ["de"]` and are **not offered in English**:
  - `b2-beergarden` (b2, title.en is still German `"Im Biergarten"`)
  - `c1-delay` (c1, title.en is still German `"Verspätung"`)
  - `b2-platform` (b2, title.en is still German `"Personen im Gleis"`)
- Available corpus counts are therefore **de 217 vs en 105**; English offers per level are 19/19/17/17/17/16 versus German 37/43/44/36/30/27.
- File-level imbalance is large: German-only source additions are 29/35/38/28/23/22 across a1..c2 (175 total), English-only additions are exactly 11 at every level (66 total).
- Base English and German beat counts mostly match for the 39 shared stories, but the 3 de-only base stories remove the longer B2/C1 base stories from English, leaving English base B2/C1 dominated by 4-beat vocabulary stories.

## Verified findings

### P0 — Base multilingual stories are a test-visible loophole and contain word-list filler

1. **29/42 base stories have only 3–5 beats** and look like forced vocabulary-letter fillers, not narratives. Concrete verified examples:
   - `a1-abfahrt` (a1, 5 beats, 33–54-word range): station/brief vocabulary forces `"Ich bin der Absender des Briefes"` and then asks `"Was ist die Abfahrt?"` / `"Wer holt Mia ab?"`. It uses vocabulary words (Abfahrt, Absender, Adresse, Achtung) but the letter-sender line is disconnected from the station scene.
   - `b1-architektur` (b1, 3 beats, 23 words): `"Mia arbeitet in einem Architekturbüro. Sie zeigt Kim eine Abbildung des neuen Hauses."` followed by Kim: `"Wunderschön! Das Argument für das Design ist klar. Ich werde den Abfall abnehmen."` — “remove the waste” is unrelated to the architecture scene, chained only to hit vocabulary words `Architektur/Abbildung/Argument/Abfall`.
   - `c2-lohnen` / `c2-lohnen2` (c2, 4 beats each): both share title `"Es lohnt sich"` and stitch together `Stand/wertlos/autonom/aktiv/ändern` into short filler-like assertions (`"Der Stand des Projekts zeigt, dass es sich lohnt, aktiv zu bleiben."`, etc.).

2. **The "real length / story not word list" tests do not see these base stories.**
   - `tests/german-stories.test.ts` checks `beats.length < 10` and filler pattern only over `germanStories`; it ignores the 42 base stories in `stories.ts`.
   - `tests/english-stories.test.ts` checks `beats.length < 10` only over `englishStories`; it ignores all 29 short base stories that are offered in English.
   - `scripts/content-qa.ts` checks non-empty text, duplicate options, option counts, and leak terms for all `stories`, but has no minimum beat/length check. That is why the corpus passes QA while `content-stats` reports 3-beat minimums.

### P0 — Duplicate German titles cross the base/file boundary and escape uniqueness tests

3. Four duplicate titles exist in the German-offered corpus (8 stories), all involving base stories:
   - `Verspätung`: `a2-station` vs `c1-delay`
   - `Der erste Arbeitstag`: `b1-office` vs `a1-buerostart`
   - `Beim Arzt`: `a1-arzt` vs `a1-doctor`
   - `Es lohnt sich`: `c2-lohnen` vs `c2-lohnen2` (both short 4-beat base stories)

   `tests/german-stories.test.ts` only checks titles within `germanStories`, so all four escape. `tests/english-stories.test.ts`'s unique-title assertion only loops over the A1 selection (not all English levels) and does not catch duplicates at A2+; current stats reports 0 English duplicates, but the guard is incomplete.

### P1 — English corpus is much smaller and narrower than German

4. **105 English-offered stories vs 217 German-offered** (roughly 48% of German volume). English-only source additions are uniformly 11 per level vs German-only additions of 22–38 per level (a1 29, a2 35, b1 38, b2 28, c1 23, c2 22). English C2 has only 16 stories total, while German has 27; English B1/B2/C1 each have 17 vs German 44/36/30.

5. **English lacks 12 of 35 scenes and 17 of 34 cast ids** (listed above). In particular, entire place/object scenes like `beergarden, castle, factory, zoo, perfumery, butcher, bakery, boutique` and named/animal characters like `albert, selma, tobias, ludwig, fox, deer, elephant, giraffe, cow, horse, snake, crow, seagull, bird, banker, wirt, enzo` never appear in English-offered stories. (Whether this is intentional scope or a content gap is an editorial decision; measured gap is verified.)

6. **Level-fit proxy anomaly in base stories.** Base stories do not grow with level: German base averages 43.5 words at A1, 43.3 at B1, 50.8 at C2, versus `germanStories.ts` growing from 130.3 to 302.9 words. English base averages stay around 45–53 words across all levels and only ~1.8–3.4 questions. The shortest examples (`b1-architektur`, `b1-abbildung`, `c1-jura`: 3 beats / 23–26 words) are especially under-developed for B1/C1/C2 expectations and look like vocabulary checks rather than stories. This is a proxy finding (word/question counts), not a human readability/CEFR validation.

### P2 — German corpus concentration and naming hygiene

7. **German content is concentrated in a few characters and scenes.** Top German cast ids: `mia=120` (55% of 217 German stories), `tom=63`, `kim=51`, `leo=50`, `oma=38`; top scenes: `office=36`, `home=26`, `park=23`, `library=14`, `square=14`, `town=14`. English is similarly `mia=54/105`, `oma=28`, `leo=25`, `kim=22`, `tom=15`. This is not a correctness bug, but limits variety and makes dialogue voice/character reuse obvious.

8. **Internal id vs display text caveat:** `oma` appears as a character id in 38 German/28 English stories; the leak test reports 0 because the rendered English text is not leaking `Oma`. The base stories' `title.en` for the 3 de-only base stories is still German, which is harmless while `languages:['de']` hides them from English selection, but it is a trap for future translators/scripts that read `title.en` without checking `languages`.

## Gaps and Prioritized Recommendations

### P0 (fix before next content wave / claim of corpus-wide story quality)

- **P0.1 — Close the base-story test/QA loophole.** Either add a corpus-wide minimum beat rule (e.g. >=10 beats or an explicit allowlist of intentionally short vocabulary micro-stories) and apply it to all `stories`, or mark the 29 short base stories as a different content type and exclude them from story-quality claims. At minimum extend `german-stories.test.ts` / `english-stories.test.ts` (or a new corpus test) to cover base stories, including filler-pattern checks.
- **P0.2 — Rewrite or retire the 29 short base stories.** Start with the worst level-fit offenders (`b1-architektur`, `b1-abbildung`, `c1-jura`, `c2-lohnen`/`c2-lohnen2`, `a1-abfahrt`, `b1-adventure`). Either expand them to narrative length (matching the 10+ beat standard) or remove their story entries and keep the target vocabulary in the existing sentence/word packs. The words appear forced because each story is chained to one initial letter/lexeme; rewrite around a coherent scene.
- **P0.3 — Resolve all 4 duplicate German titles.** Rename one story in each pair (especially `c2-lohnen` vs `c2-lohnen2`, which are near-identical short base stories) and add a **corpus-wide** unique-title test for de and en, not just `germanStories` or English A1.

### P1 (parity and reach)

- **P1.1 — Decide and document English parity target.** Current English 105 vs German 217 (roughly half), with only 11 English-only stories per level and 16 total at C2. If English is meant to be a full learning track, prioritize English-only additions at B1/B2/C1/C2 and translate the 3 de-only base stories (`b2-beergarden`, `c1-delay`, `b2-platform`) by providing real English text and setting `languages` to include `en` (or explicitly declare them German-only and stop carrying misleading `title.en` German strings).
- **P1.2 — Fill English scene/cast gaps selectively.** The 12 missing scenes and 17 missing cast ids are a clear variety deficit; add English stories for high-value everyday scenes (`bakery`, `castle`, `factory`, `zoo`, `beergarden`, `butcher`, `boutique`, `perfumery`, and German city scenes) and bring a few non-`mia/tom/kim/leo/oma` characters into English.
- **P1.3 — Add level-fit checks to QA/stats.** Track minimum/median words, beats, and question counts by level; flag stories under e.g. 60% of level target. At least flag base stories with <10 beats and word count far below same-level peers.

### P2 (quality polish and hardening)

- **P2.1 — Reduce top-heavy character/scene reuse in German.** `mia` appears in 120/217 German stories and `office` in 36; diversify casts/scenes in new German-only stories and revisit repetitive openers. (No duplicate opening texts were reported by existing tests for `germanStories`/`englishStories`, but base stories were not checked for duplicate openings in those tests.)
- **P2.2 — Broaden `languageLeak.ts` coverage.** The checker only matches 12 terms and lacks case-insensitive matching (e.g. lowercase `oma`/`opa` would slip). Add case-insensitive matching and expand to common German/English intrusion terms, plus a test fixture that verifies the prior `Oma` failure would be caught. Keep in mind this is hardening, not a current confirmed leak: current corpus reports 0 leaks and the ad-hoc scan found no umlauts/ß or German function words in English-offered text.
- **P2.3 — Clarify the `multilingual` stat label.** Rename or split "base/multilingual" vs "offered in English" in `content-stats.ts`, because 3 base stories are German-only (`languages:['de']`). This will make future parity reports accurate.

## Unverified / speculative items (explicitly labeled)

- **CEFR readability/grammar level fit:** Word-count and beat-count proxies suggest base B1/C1/C2 stories are short and formulaic, but no human CEFR review or lexical-frequency analysis was run. Do not treat word-count proxies alone as proof of level mismatch.
- **Naturalness beyond sampled stories:** Three short base stories were inspected in detail; the full 29 were not human-read for awkwardness. The filler pattern and test loophole are verified structurally; exact naturalness severity per story needs editorial review.
- **Editorial intent:** It is unknown whether base stories are intentionally short micro-stories; the audit flags them because existing “real length” tests and content claims exclude them and because they dominate the low-beat minima.
- **Leak-checker completeness:** The official checker is narrow; the ad-hoc scan covered umlauts/ß and common German words, not an exhaustive German lexicon. No current `Oma` leak was found, but other rarer German terms cannot be ruled out without a broader dictionary check.

## Appendix — Commands / Queries Ledger

| #   | Command / query                                                                                                                                                                                                                                                                                                          | Purpose / output location                                                                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `bun scripts/content-stats.ts --json > /tmp/opencode/story-stats.json`                                                                                                                                                                                                                                                   | Official deterministic corpus stats (counts, source split, beats, scenes/casts, questions, duplicate titles, leaks).                                                                                          |
| 2   | `wc -l src/lib/story/{germanStories,englishStories,stories,languageLeak}.ts tests/{english-stories,german-stories}.test.ts scripts/{content-qa,content-stats}.ts` + `rg -n "minimum\|minBeats\|beats.length\|under\|too few\|duplicate\|parity\|multilingual\|base\|English\|German\|Oma\|leak\|level\|scene\|cast" ...` | Located beat-length, duplicate-title, cast/reply, leak, and level tests/checks.                                                                                                                               |
| 3   | `cat tests/english-stories.test.ts tests/german-stories.test.ts scripts/content-stats.ts src/lib/story/languageLeak.ts`                                                                                                                                                                                                  | Read exact test/QA logic and leak term list.                                                                                                                                                                  |
| 4   | `bun /tmp/opencode/story-audit.ts`                                                                                                                                                                                                                                                                                       | Source split (42 base / 175 German file / 66 English file), base availability by level, all 29 short base stories, full duplicate-title id mapping, 3 de-only base stories, scenes/casts, parity counts.      |
| 5   | `bun /tmp/opencode/story-audit2.ts`                                                                                                                                                                                                                                                                                      | Per-source word/question distributions by level, English-offered umlaut/common-word scan, printed full samples `a1-abfahrt`, `b1-architektur`, `c2-lohnen`.                                                   |
| 6   | `sed -n '45,90p' scripts/content-qa.ts`; `sed -n '1,80p' src/lib/story/stories.ts`; `rg -n "export const stories\|baseStories\|multilingual\|germanStories\|englishStories\|\.\.\." src/lib/story/stories.ts`                                                                                                            | Confirmed QA checks all stories but has no minimum-length check; confirmed `stories` array spreads `...germanStories` and `...englishStories` over base entries; confirmed story language list and scene ids. |

No application files were edited. Only this findings markdown, the two temporary audit scripts, and `/tmp/opencode/story-stats.json` were written.

---

# Addendum — second audit pass (deep quality, level fit and pedagogy)

Date: 2026-12-30 (later pass). This pass read all 42 newest German `*-german-*` stories and 25 of 66 `englishStories.ts` stories in full, script-scanned the rest, and compared the corpus with extensive-reading/CEFR research. `bun test tests/english-stories.test.ts tests/german-stories.test.ts tests/level-slice.test.ts tests/story-packs.test.ts`: **26 pass, 0 fail (2,740 assertions)**. `bun run qa:content`: **0 errors, 13 warnings** (all 13 are vocabulary-definition "the definition contains the word"; zero story warnings). The existing file above already covers the 29 legacy base fillers, the four duplicate titles, source parity and scene/cast gaps; this section adds what it missed.

## A. Important correction on the `Oma` finding

In committed HEAD `d62c0b61`, `englishStories.ts` contained **83 `Oma` tokens across 20 of 66 English-only stories and 0 `Grandma`** (e.g. `a1-english-pancakes`, `a1-english-library-card`, `b1-english-night-train`, `b2-english-bookshop-corner`), while `characterNames.oma.en = "Grandma"` and the base multilingual stories already used `Grandma`. That was a real bilingual naming inconsistency (speaker label "Grandma" over text saying "Oma"), not a false positive. While this audit ran, a parallel session applied an uncommitted fix in the working tree (`Oma`→`Grandma`, `Miau`→`Meow`, `Muh`→`Moo`, etc., 82 lines) and added `src/lib/story/languageLeak.ts` + `tests/content-language.test.ts` + `scripts/content-stats.ts` QA wiring; current stats now report 0 leaks. Re-run the leak check after that work commits. The narrow 12-term checker still would not catch a meta-line like "asks the learner a question".

## B. Corpus composition (exact, deterministic)

Total **283** stories = `stories.ts` own **42** (39 multilingual = 29 legacy short + 10 rich; 3 German-only rich `b2-beergarden`, `c1-delay`, `b2-platform`) + `germanStories.ts` **175** (133 older + 42 newest `*-german-*`) + `englishStories.ts` **66** (30 + 24 + 12 across the three 2026-12-30 waves). Effective availability (`selectStories`, exact level): **de 217** (37/43/44/36/30/27 across a1..c2), **en 105** (19/19/17/17/17/16), **fr/it/es/pt/uk 39 each** (the 39 multilingual base), **ru/el/ar/fa/ja/zh 0** despite being playable languages with vocabulary packs. The task brief's 39/166/65 counts are stale: current files are 42 own (39 multi + 3 de-only), 175 German-only, 66 English-only.

## C. Deterministic quality stats

Story-only words = narration + line text, excluding questions/options/title. Body words = all beat text + prompts + options. Narration % = narration words / (narration + dialogue words).

### German-only (`germanStories.ts`, de)

| Level |   n | beats min/med/max | story words med (total) | body words med | Q med (min–max) | replies med (min–max) | stories with `{name}` | narration % | avg sentence words | TTR / hapax  |
| ----- | --: | ----------------- | ----------------------: | -------------: | --------------- | --------------------: | --------------------: | ----------: | -----------------: | ------------ |
| a1    |  29 | 11/18/20          |             147 (3,780) |            234 | 5 (4–8)         |               1 (0–1) |                 27/29 |       46.4% |                5.4 | .175 / 405   |
| a2    |  35 | 12/19/33          |             174 (5,822) |            277 | 5 (4–9)         |               1 (0–2) |                 32/35 |       39.3% |                6.4 | .182 / 701   |
| b1    |  38 | 13/19/31          |             226 (8,370) |          347.5 | 6 (4–8)         |               1 (0–2) |                 35/38 |       30.2% |                7.4 | .200 / 1,227 |
| b2    |  28 | 12/18/29          |             251 (7,143) |          394.5 | 5 (4–8)         |               1 (1–4) |                 27/28 |       23.3% |                8.9 | .240 / 1,383 |
| c1    |  23 | 12/18/25          |             285 (6,282) |            450 | 5 (4–6)         |               1 (1–1) |                 23/23 |       18.5% |                9.8 | .267 / 1,415 |
| c2    |  22 | 12/18.5/26        |           317.5 (6,664) |            485 | 5 (4–6)         |               1 (1–1) |                 22/22 |       18.8% |               10.1 | .266 / 1,560 |
| ALL   | 175 | 11/18/33          |            217 (38,061) |            344 | 5 (4–9)         |               1 (0–4) |               166/175 |       28.0% |                7.9 | .124 / 3,275 |

Newest 42 German (`*-german-*`): **every story has exactly 5 questions and 1 reply, 18–23 beats, `{name}` in 42/42, 100% ending in the identical "line with `{name}` question → reply → 5 MCQs" scaffold**; 155–246 story words; narration share 51.9% a1 → 32.2% c2. Older 133 German are more varied (Q 4–9, replies 0–4); the newest 42 are _more_ formulaic than the older corpus.

### English-only (`englishStories.ts`, en)

| Level |   n | beats min/med/max | story words med (total) | body words med | Q          |    replies | `{name}` | narration % | avg sentence words | TTR / hapax  |
| ----- | --: | ----------------- | ----------------------: | -------------: | ---------- | ---------: | -------: | ----------: | -----------------: | ------------ |
| a1    |  11 | 17/17/21          |             161 (1,784) |            269 | 5 (always) | 1 (always) |    11/11 |       52.7% |                6.5 | .206 / 243   |
| a2    |  11 | 18/19/21          |             201 (2,208) |            328 | 5          |          1 |    11/11 |       52.1% |                7.6 | .226 / 355   |
| b1    |  11 | 18/19/22          |             222 (2,583) |            368 | 5          |          1 |    11/11 |       46.7% |                9.3 | .254 / 487   |
| b2    |  11 | 18/19/23          |             274 (3,018) |            412 | 5          |          1 |    11/11 |       39.7% |               10.4 | .255 / 574   |
| c1    |  11 | 18/19/22          |             263 (3,165) |            426 | 5          |          1 |    11/11 |       34.2% |               10.9 | .262 / 652   |
| c2    |  11 | 18/20/24          |             286 (3,287) |            460 | 5          |          1 |    11/11 |       30.7% |               10.8 | .263 / 696   |
| ALL   |  66 | 17/19/24          |            238 (16,045) |            376 | 5 (5–5)    |    1 (1–1) |    66/66 |       41.1% |                9.3 | .122 / 1,170 |

**Formula finding:** all 66 English-only stories have exactly 5 MCQs + 1 reply, all 330 MCQs have exactly 3 options (0 with 2 or 4+), and all 66 end with the same `{name}` question → reply scaffold. All 957 questions in `germanStories` also have exactly 3 options.

### Question depth and reply distractors

- All **330 English-only questions** are 3-option retrieval: starters `what` 212 (64%), `why` 57, `how` 31, `where` 20, `who/whose` 8, `when` 1, `which` 1. **0** scored questions ask what the learner thinks/would do/should happen (opinion/inference appears only in the unscored final reply prompt).
- All **957 German-only questions** are likewise retrieval (starts `was` 353, `wie` 168, `warum` 129, `wo` 55, `welche` 49, `wann` 39...); **0** scored opinion/inference questions; even most "warum" answers sit verbatim in the preceding line. 13 duplicate prompts across German corpus (e.g. "Wo sind Mia und Tom?" reused in 5 A1 stories: `a1-restaurant`, `a1-supermarket`, `a1-hotel`, `a1-einkaufen`, `a1-markt-fruehstueck`; "Wozu dient die Fiktionsbescheinigung?" and "Wie hoch ist die Gebühr?" both in `b2-immigration-office` + `b2-aufenthaltserlaubnis`).
- **Reply distractors:** reading all 42 newest German replies and all 66 English replies, nearly every newest German reply (≈40/42) contains a deliberately absurd/flippant option: "Mein Regenschirm ist ein Brötchen", "Ich habe keine Schuhe, nur Suppe", "Ich backe nur aus Steinen", "Die Kanalisation explodiert", "Nur über Brücken aus Zucker", "Ich esse nur Brotbilder". In English about **50/66** replies contain a clearly non-credible option (10/12 in the newest wave): "I am a frying pan", "I ate the kitchen table", "I only write my shoe", "I travel everywhere by submarine", "I sold my bicycle to a talking goat", "I would use a toaster as a phone instead". At B1–C2 these are mostly attention-gags, not plausible misconceptions; they make the reply answerable by elimination and reduce the interpersonal task to a joke.
- MCQs' distractors are usually more plausible than the replies, but many are still throwaway ("the park has air conditioning", "the market square is closer to the sun", "the plinth should be sold").

### Lexical recycling and level-vocabulary alignment

Using the app's own `de.*.json` / `en.*.json` packs as headword reference, fraction of each level's pack that appears in that level's stories (lowercase exact / light suffix-stemmed; function words and inflections in story text that are absent from packs remain unmatched, so this is a conservative alignment proxy, not lexical coverage):

| Level | German pack→stories exact / stemmed | English pack→stories exact / stemmed |
| ----- | ----------------------------------- | ------------------------------------ |
| a1    | 46.0% / 50.6% (pack 802)            | 35.2% / 36.2% (pack 781)             |
| a2    | 27.2% / 30.9% (716)                 | 12.3% / 13.6% (927)                  |
| b1    | 19.4% / 22.2% (1,502)               | 7.0% / 7.6% (2,081)                  |
| b2    | 17.0% / 18.5% (687)                 | 5.1% / 6.1% (1,580)                  |
| c1    | 33.7% / 35.4% (178)                 | 1.8% / 2.2% (501)                    |
| c2    | 100% (pack only 3)                  | 1.0% / 1.0% (398)                    |

English C1/C2 stories barely use the app's C1/C2 vocabulary packs (6 and 4 pack words respectively). This aligns with the model finding in §B: English stories are **not coupled to the vocabulary curriculum** at B1–C2. Repeating level words within a story is also thin: German B1 stories use only 14 of 1,502 B1 pack words ≥5 times; English B2 14/1,580; English C1/C2 0. Hapax share is 50–57% of word types at B1–C2. With Uchihara et al. (2019) finding a medium repetition–learning correlation (r = .34) and typical encounters needed ranging 6–20+, this means incidental vocabulary gain from the stories is likely small unless backed by the separate word exercises.

### Level fit: A1 over-labelled vocabulary, C1/C2 under-levelled syntax/length

- **A1 vocabulary inflation:** A1 stories use many words outside the A2/B1 lists, e.g. English `a1-english-sunflower-race` / `a1-english-pancakes`: sunflower, seed, soil, herbs, windowsill, flour, pancakes, raincoat, conversation, dough, yeast, tray; German `a1-german-regenschirm`/`a1-german-erster-schnee`: Regenschirm, Griff, Zettel, Theater, Sonnenblumen (few in A1/A2 packs; some in no pack). The app's own `en.a1.json` has none of sunflower/seed/soil/herbs/windowsill/flour/pancakes/conversation/dough/yeast/tray. This conflicts with Day & Bamford's "reading material is easy" / fewer than 1–2 unknown words per page for beginners.
- **C1/C2 do not grow in complexity as CEFR implies.** English story words med 263 (C1) → 286 (C2), sentence length 10.9 → 10.8, TTR .262→.263, modal-perfect per 1000 words 0.0→0.2, subordinators 7.4→8.1. German story words 285→317.5, sentence length 9.8→10.1, TTR .267→.266, Konjunktiv II per 1000 words **9.3 at C1 → 5.6 at C2**, passive ~1.1/1000. German narration share is only 18.5% at C1 and 18.8% at C2 (English 34.2% / 30.7%): higher levels get _more_ dialogue ping-pong, not more literary prose, description, subordination or ambiguity.
- CEFR Companion Volume (2020, p. 54) expects C1 "lengthy, complex texts" and C2 "virtually all types of texts including abstract, structurally complex, or highly colloquial literary and non-literary writings" with "subtle distinctions of style and implicit as well as explicit meaning". The corpus delivers adult _topics_ (AI hiring, care economy, constitutional court, data retention, dying trades) in A2/B1-length prose (~265–320 words) and neat consensus endings. This is "B1+ topic with A2/B1 syntax", not C1/C2 reading.
- **Length vs established graded readers:** Penguin Readers Handbook (2019): Pre-A1 400–600 words, A1 1,000–1,600, A2 7,000–14,000, B1 15,000–22,000, B2 22,000–26,000. Oxford Bookworms (OUP figures as summarized by Reading Companion, checked 2026-10): Starter ~1,375, Stage 1 ~5,200, Stage 2 ~6,500, Stage 3 ~10,000, Stage 4 ~16,000, Stage 5 ~23,000, Stage 6 ~30,000. The entire English level corpus is **1.8k–3.3k story words** (11 stories at C2 total 3,287 words — less than one A2 graded reader and ~1/9 of a B1 Penguin reader). German totals are 3.8k–8.4k per level. If stories are meant to support extensive reading, volume is one to two orders of magnitude short; if they are meant as intensive micro-lessons, claiming C1/C2 or "extensive reading" is misleading. Caveat: the app has a separate `readingTexts` corpus, but it adds only one ~250–400-word German text per level and **0 English reading texts**; it does not change the order of magnitude.
- **No non-fiction or genre breadth:** all 175 German + 66 English-only titles are contemporary slice-of-life/community problem stories or issue debates; a keyword/topic scan and title review found no science fiction, fantasy, horror, crime/thriller, romance, historical fiction, fairy tale/legend, adventure/expedition, sports story, biography, memoir, expository non-fiction, poetry/rhyme, satire/parody, or visual/comic format. Even "mystery" entries are gentle lost-item stories (`a2-english-old-map`, `a2-english-cable-car-camera`). Animals at A1–A2 are the only non-realist element. This violates Day & Bamford's "variety of material on a wide range of topics" and reduces learner self-selection.
- **Topics repeat via `-extra` variants:** 50/175 German ids contain `extra` (30 generic `a1-extra1..c2-extra5` plus 20 topic-sequels like `b1-job-interview-extra`, `b1-car-repair-extra`, `b1-music-extra`, `b1-pets-extra`, `b1-tagesschau-extra`, `b2-environment-extra`, `c2-court-extra`...), and English repeats same subjects (library 14/105; office 15; home 14). 50/66 English titles start with "The" (76%); 71/175 German titles start with der/die/das (41%). That is a visible template signature.

## D. Concrete errors in the newest content (verified quotes)

Grammar/typo/semantic errors (file line numbers are current working-tree lines):

- `b1-german-garten-nachbarn` (`germanStories.ts:20904`): "Hinter der **garage** wäre mehr Schatten und Platz." Lowercase noun; only confirmed lowercase noun among German stories.
- `c2-german-letzte-faehre` (`germanStories.ts:18768`): question "Was **macht** die Fischerboote?" (plural subject, should be "Was machen die Fischerboote?").
- `b2-german-schule-glocken` (`germanStories.ts:19645`): "Jugendliche sind am Morgen biologisch später **müde und wacher** als Erwachsene." Contradictory/ungrammatical (should be "später wach" / "schläfriger").
- `a1-german-regenschirm` (`germanStories.ts:16610`, `:16642`): "Oben steht ein kleines Theater." / "einen roten Regenschirm mit Theater" — unclear/wrong German for a theatre motif ("mit einem Theater-Motiv").
- `b2-german-toaster-reparatur` (`germanStories.ts:17620`): "auf billige Teile hin gebaut" — anglicised/awkward; better "mit billigen Teilen gebaut".
- `b2-german-inselstrom` (`germanStories.ts:17727`): "Das alte Dieselkraftwerk ist alt und teuer." redundant "alt ... alt".
- `b2-german-baum-bleibt` (`germanStories.ts:21300`): "Dann würde sie an drei Häusern mehr vorbeiführen." awkward/ambiguous ("an drei Häusern zusätzlich").
- `b1-german-fahrradspur`: narrative logic gap — Leo says they must not take the lost bag to police or lost property, then opens it; he also magically finds an unknown photographer "Mila" in his phone address book. Contrived.
- `b2-german-theaterprobe`: "Generalprobe ist für Samstag geplant" then "Am Samstag sitzen achtzig Menschen" and "der Vorhang fällt" in a bakery — unclear whether rehearsal/premiere and where a curtain comes from.
- `c2-english-climate-trial` / `c2-english-invisible-economy`: factual attributions worth checking but plausible; "The economist Diane Coyle calls this the value of things we do not price" is an unverified paraphrase/quote (label as such).
- `a1-english-library-card` (`englishStories.ts:159`): "**Then Grandma asks the learner a question.**" — meta-narration leaking the app scaffold into the fiction ("asks the learner" / "learner" are not story-world words). This is the clearest template artifact; grep finds exactly 1 occurrence.
- `b2-english-night-market` (`englishStories.ts:7588`): Ali says "**Ali and his neighbours** can sweep the square together at midnight." — third-person self-reference; should be "My neighbours and I".
- `a1-english-sunflower-race` (`englishStories.ts:6926`, `:6939`): "put two flower pots **on the kitchen window**" (should be windowsill / on the kitchen windowsill); "Why **does my seed not grow**?" (stilted; "Why isn't my seed growing?").
- `a1-english-pancakes`: Mia borrows "two eggs" and returns "with four eggs" — small logical wobble.
- `b1-english-ferry-timetable`: "The mainland is not a foreign country." — odd non-sequitur; `b2-english-night-market` "Our shop closes too early" (Ali's shop; fine).
- Other untranslated/German naming issues were fixed concurrently (see §A). `a1-german-teich`/`a2-german-nachbarin-katze` etc. are clean.
- `b1-banker` has two consecutive `banker` lines with no narration between (minor staging issue); `b2-aufenthaltserlaubnis`/`b2-immigration-office` repeat exact prompts and fee explanation (duplicate topic/prompt).

Factual claims spot-checked good: DGS recognized in Germany since 2002 (`c2-german-zeichensprache`); Australia under-16 social-media ban (`c1-social-media`); EU right-to-repair and Deutschlandticket 58 € (`b2-german-toaster-reparatur`, `b1-banker`); RKI heat deaths "several thousand" plausible (`c1-extra5`). Unverified but plausible: DAK "one quarter risky use" (`c1-social-media`), "every fourth municipality has no newsroom" (`c1-german-lokalzeitung`), Ebbinghaus "more than half forgotten after one day" (simplified; original curve for nonsense syllables, not words), Diane Coyle attribution (`c2-english-invisible-economy`). Don't treat these as errors without a source check.

## E. Test/QA blind spots beyond the base-story loophole

- `tests/german-stories.test.ts` only reads `germanStories`; `tests/english-stories.test.ts` only reads `englishStories` (plus an A1 slice of `stories` for unique titles). Neither covers the 39 multilingual base entries' quality; that is why the 29 legacy fillers and 4 duplicate titles pass.
- `tests/english-stories.test.ts` checks "unique opening 160 chars" and ">=10 beats" only for `englishStories`, and unique titles only for `selectStories(...,'en','a1',true)`. It has no check that English text contains no German words (the new `languageLeak` fills part of this), no check on 3-option rigidity, no check that a fact/question answer is supported by the text, no level-vocabulary check, no check for meta-narration like "asks the learner".
- `scripts/content-qa.ts` checks `stories` but only the `.de` slot (for English-only stories `english()` duplicates the same string into `.de`, so it passes without checking English grammar/casing). It has no minimum beats/word count, no duplicate title check across corpus, no lowercase-noun/capitalisation check, no subject-verb check, no level check. Result: 0 errors despite the concrete errors in §D.
- `tests/level-slice.test.ts` checks slicing counts/ids only; `tests/story-packs.test.ts` checks catalog uniqueness/loading. No pedagogical assertions.

## F. What to add/fix next (prioritised, concrete)

**P0 — correctness/trust in what is already shipped**

1. Rewrite or remove the **29 legacy base fillers** (list in earlier section) or at minimum quarantine them out of the story catalog; they are currently served in all 7 languages and contain broken logic (`a1-arzt`: "Es ist ein alter Tag"; `a1-abfahrt`: "Ich bin der Absender des Briefes"; `b2-abschlus`/`c2-lohnen`: "Die Analyse war aktiv und ähnlich perfekt"; wrong gender "Der Abitur"). Extend the real-story test and duplicate-title test to the whole `stories` corpus.
2. Fix the concrete errors in §D (at minimum the 7 German/English grammar/clarity/consistency items: garage, Fischerboote, müde/wacher, Theater, "auf billige Teile hin", alt/alt, "an drei Häusern mehr", meta learner line, "Ali and his neighbours", kitchen window). Add corpus lint for lowercase nouns, subject-verb, meta-narration, duplicate prompts/titles.
3. Keep the in-progress language-leak fix (`Oma`→`Grandma` etc.) and commit/integrate it; add a test that scans all rendered en/de slots (including options/titles), and add "asks the learner"/"learner" to banned template phrases. Resolve the `Kumar` stand-in collision: **20 stories contain both a character named Kumar and `{name}`**; with an avatar set, `playKumar` rewrites Kumar to the learner name while `{name}` also becomes the learner, producing self-address (e.g. `a2-kumar` "Kumar: {name}, du lernst doch auch Deutsch"; `c2-language-app`).
4. Re-run curation: fix `de.c2.json` having only **3 entries** (C2 vocabulary coverage in the app is effectively empty) and acknowledge English C1/C2 story vocabulary is nearly disjoint from the English C1/C2 packs.

**P1 — pedagogical depth/level validity** 5. Break the rigid template: currently 66/66 English-only and 42/42 newest German are 5 MCQs + 1 reply + 18–24 beats + `{name}` in every story. Vary question count (3–7), add at least 2 inference/evaluation/sequencing/vocabulary-in-context items per B1+ story, add some scored open/personal-response or prediction items, vary reply placement/size, and stop using `{name}` in every story (use it ~30–50% and not always in the final line). 6. Replace absurd reply distractors at B1–C2 with plausible but wrong positions/interpretations; keep the playful absurdity for A1/A2 only and sparingly. Examples to rewrite: "Die Kanalisation explodiert", "Ich backe nur aus Steinen", "Nur über Brücken aus Zucker", "I sold my bicycle to a talking goat", "I would use a toaster as a phone". This directly improves the only "production/opinion" beat each story has. 7. Make C1/C2 genuinely C1/C2: target at least **2–3× current length** per story (600–900 words minimum, or serialise stories into 4–6 part arcs/books to reach graded-reader-like volume of 5k–15k+ words per level sequence), reduce dialogue share at B1+ (currently 70–82% dialogue at German C1/C2), and add complex syntax/stylistic variety (German: more Konjunktiv II, passive, nominalisation, participle attributes, varied register; English: modal perfects, inversion, embedded clauses, irony/ambiguity, unreliable or multi-perspective narration). Give C2 more demanding lexis and implicit meaning, not just a C1-like topic. 8. Align A1/A2 wording with the level packs: replace above-level lexis (soil, herbs, windowsill, seed, pancakes, raincoat, yeast, tray; Regenschirm, Griff, Zettel, Theater, Sonnenblumen...) or move stories up; add a lemma-aware coverage calculator (target ≥95% known vocabulary for A1/A2, ≥98% for independent reading per Hu & Nation / Laufer & Ravenhorst-Kalovski) and test that each story is graded to its level. 9. Broaden genres/topics beyond slice-of-life and social-debate: at least a few per level of funny/satirical story, mystery/crime, adventure/journey, historical fiction, fairy tale/legend, science fiction/fantasy (simple at A1–A2), romance/friendship, sports, biography/memoir, and expository non-fiction (how things work, animals, cities, money) — plus verse/rhyming and comic/dialogue-only formats. Add English `readingTexts` (currently zero English prose reading texts vs one short German per level) and sequences/series with recurring characters to support narrow reading. Add theme tags in metadata and make titles non-repetitive (no "The ..." on 76% of English stories; rename/retire the four duplicate German titles and the 50 `extra` ids). 10. Reduce cast/scene concentration: `mia` is in 120/217 German stories and 54/105 English; `office` + `home` + `park` dominate German; English has 14/105 library stories and only 17 characters vs 34 German. Add non-German names/ages/disabilities/queer/regional voices beyond the current Kumar/Ali/Frau Yilmaz/Frau Schulz; note the base characters are otherwise mostly German/European. Keep the strongest existing models: `b2-police` (4 replies, interactive investigation), `b2-aufenthaltserlaubnis`/`b1-fuse` (multi-reply), `c2-court`/`c1-social-media` (genuinely substantive debate); make more stories like these and fewer like the 5-Q clones.

**P2 — polish** 11. Audit factual claims in stories against sources and add a fact-sidecar/notes for authors (the unverified items in §D); check `b1-banker` consecutive speaker lines and `b2-police` interrogation ethics/procedure representation. 12. Add English lexical/story metadata to `readingCatalog` (`keyWords: []` for stories today, so stories show no target words while reading texts do); story vocab highlighting/focus could connect stories to the SRS weak-word loop. 13. Consolidate `stories.ts` German-only entries and naming: move `b2-beergarden`, `c1-delay`, `b2-platform` to `germanStories.ts` (or into a German-only module), remove misleading German `title.en` strings; relabel `content-stats` "multilingual" vs "offered in English".

## G. External pedagogy sources (accessed 2026-12-30)

| Source                                                                                                                                                                       | URL / date                                                                                                                                                                                                                                                                                            | Use in this audit                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Day & Bamford (2002), "Top Ten Principles for Teaching Extensive Reading", Reading in a Foreign Language 14(2)                                                               | https://www2.hawaii.edu/~readfl/rfl/October2002/day/day.html (2002)                                                                                                                                                                                                                                   | Principle 1 easy material (1–2 unknown words/page beginners, ~5 intermediate), Principle 2 variety, Principle 3 choice; used for level/variety/length argument. Also ERF booklet https://erfoundation.org/wordpress/wp-content/uploads/2021/03/Extensive_reading_booklet.pdf (2013) |
| Council of Europe (2020), CEFR Companion Volume, Chapter 3, p. 54 (Overall reading comprehension descriptors)                                                                | https://rm.coe.int/chapter-3-communicative-language-activities-and-strategies/1680a084b4 (2020-04-29)                                                                                                                                                                                                 | C1 "lengthy, complex texts", C2 "virtually all types of texts including abstract, structurally complex, or highly colloquial literary and non-literary writings", B2/B1/A2 descriptors; basis for C1/C2 level-fit verdict                                                           |
| Hu & Nation (2000); Laufer & Ravenhorst-Kalovski (2010); Nation (2006); Kremmel (2023) replication caveat, via Applied Linguistics 2024 and Language Teaching 2017 summaries | https://academic.oup.com/applij/article/45/6/953/7841943 (2024-10-25); https://www.cambridge.org/core/journals/language-teaching/article/how-much-vocabulary-is-needed-to-use-english-replication-of-van-zeeland-schmitt-2012-nation-2006-and-cobb-2007/1D217A56A2E0056E67802A6A8360FDDE (2017-04-01) | 95% minimal / 98% optimal lexical coverage consensus; note Kremmel (2023) replication questions a hard 98% threshold; used as target, not absolute                                                                                                                                  |
| Uchihara, Webb & Yanagisawa (2019), "The Effects of Repetition on Incidental Vocabulary Learning: A Meta-Analysis", Language Learning 69(3)                                  | https://onlinelibrary.wiley.com/doi/full/10.1111/lang.12343 (2019-09-01)                                                                                                                                                                                                                              | Medium repetition–learning correlation r = .34; encounters needed range 6 to >20; supports lexical-recycling critique                                                                                                                                                               |
| Penguin Readers Handbook (2019) word counts by CEFR                                                                                                                          | https://www.penguinreaders.co.uk/wp-content/uploads/2019/09/PR_ReadersHandbook_Main-1.pdf (2019-09-17)                                                                                                                                                                                                | Graded reader length bands: Pre-A1 400–600, A1 1,000–1,600, A2 7,000–14,000, B1 15,000–22,000, B2 22,000–26,000                                                                                                                                                                     |
| Oxford Bookworms stage averages and headwords (OUP figures summarized by Reading Companion, checked 2026-10-07)                                                              | https://readingcompanion.org/graded-readers-vs-original-books (2026-09-28); https://readingcompanion.org/graded-readers (2026-10-07)                                                                                                                                                                  | Secondary summary of OUP average lengths (Starter 1,375 … Stage 6 30,000) and headwords; flag as secondary source                                                                                                                                                                   |

No web query failed or was blocked. Queries run: Day & Bamford ten principles; lexicon coverage threshold Nation/Hu & Nation; graded reader word counts CEFR; Uchihara 2019 meta-analysis; CEFR Companion Volume reading descriptors; extensive reading text length by level. All returned usable hits; no paywalled page was needed beyond abstracts/summaries.

## H. Open questions / limitations

- True lexical coverage (share of words known to an A1/B1 learner reading each story) was **not** computed because the app's vocabulary packs are headword lists (no inflections/function words) and no frequency baseline is bundled. The pack-usage table is an alignment proxy only. Build a lemma-aware coverage script before claiming 95–98% coverage.
- The full 66 English stories and older 133 German stories were not all human-line-edited; all 42 newest German and 25 English stories (including all 12 newest) were read closely, the rest script-scanned and spot-read. Error list for older content is therefore non-exhaustive; the legacy-base errors are structural and verified.
- No native-speaker copy editor signed off; grammar judgments are mine. The "unverified but plausible" facts in §D need source checks before being labelled errors.
- The working tree was being modified concurrently by another session during this audit (Oma→Grandma/Meow/Moo fix, `languageLeak.ts`, `content-stats.ts`, `tests/content-language.test.ts`, `painpoints.md` commit 52303421). Stats above use the current corpus structure (string-only Oma fixes do not change counts/beats/word totals materially); re-run `bun scripts/content-stats.ts --json` after parallel work lands.
- `scripts/content-stats.ts` labels the 42 base entries "multilingual", which includes 3 German-only entries; the corrected effective counts are used in §B. English `readingTexts` has 0 entries and German 1 per level (~250–400 words); if reading texts are part of the intended extensive-reading volume, that is a separate gap worth its own audit.

## Follow-up resolution status (2026-12-30)

- Concrete errors in §D fixed (garage, Fischerboote, müde/wacher, theatre umbrella, cheap parts,
  old/old, an drei Häusern, learner meta-line, Ali self-reference, windowsill, seed question, eggs,
  foreign-country non-sequitur, fahrradspur/theaterprobe logic); `b1-banker` narration added.
- Duplicate titles fixed; 29 legacy short base stories allowlisted with corpus guards; three
  de-only base stories got real English titles.
- Kumar/`{name}` collision resolved by removing placeholders from the 20 Kumar stories; corpus
  test added. Language-leak checker now case-insensitive and broader.
- English reading texts added for all six levels; `de.c2.json` expanded from 3 to 79 entries;
  level-fit word/question stats and duplicate-prompt reporting added.
- Final cleanup: the 29 legacy base fillers were retired from the catalog (allowlist removed,
  every story >=10 beats); six English genre stories (fable, mystery, adventure, non-fiction,
  historical, speculative) added; flagged absurd reply distractors replaced; all 13 vocabulary
  definitions and 22 duplicate prompts fixed (`qa:content` 0 errors / 0 warnings). Corpus: 260
  stories, 188 German / 82 English.
- Open editorial debt: English volume parity (82 vs 188), template/repetition and A1 vocabulary
  simplification across older stories, C1/C2 length and syntax depth, cast/scene expansion, story
  `keyWords` metadata.
