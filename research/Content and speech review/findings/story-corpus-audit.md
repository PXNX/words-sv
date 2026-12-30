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
