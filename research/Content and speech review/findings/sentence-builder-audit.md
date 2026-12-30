# Sentence Builder Audit

**As of:** 2026-12-30  
**Scope:** German/English word-order ("formable sentences") system in `src/lib/grammar/sentenceBuilder.ts`, plus `round.ts`, `verbs.ts`, `cases.ts`, `adjectives.ts`, `scripts/content-qa.ts`, `tests/sentence-builder.test.ts`, `tests/grammar-round.test.ts`, callers (`routes/grammar/+page.svelte`, `ListeningLabMode.svelte`, `ShadowingMode.svelte`) and `CHANGELOG.md`. No application code was changed; this is read-only research (temp scripts in `/tmp/opencode`).

**Resumed verification note:** The earlier pass on 2026-12-30 found German/English curated agreement errors at `sentenceBuilder.ts:1558` and `:1778`. These were fixed in commit `db6fe0af` ("fix(grammar): Correct curated sentence agreement"), verified in the working tree: `...die Verwaltung fordert...` and `...the administration demands...`; tests in `tests/content-language.test.ts` were added by that commit. They are no longer active defects. Re-ran `bun --smol test tests/sentence-builder.test.ts` (47 pass, 6402 expect calls) and `bun --smol scripts/content-qa.ts` (0 errors, 13 warning definitions) after the fix.

## 1. How the system is built

- `NOUNS` (34), `ADJECTIVES` (24), `VERBS` (19), `MODALS` (4), `TIMES` (7), `DASS_FRAMES` (3), `PRONOUNS` (7) are a hand-written lexicon (`sentenceBuilder.ts:58-549`).
- Every noun has a `level`; **all nouns/verbs/adjectives/modals are A1 or A2** (no B1+ entry exists). Every verb has subject/object/time compatibility flags (`only`, `except`, `definiteLike`, `noModal`, `noWh`, `unwelcome`).
- Generated exercises are built by `orderExercisePool(language, level, { count = 28, random = seededRandom(\`${language}:${level}\`), metadata })` (`:1845-1945`). Up to `count * 40`attempts sample a structure uniformly, then verb/subject/object/etc., call`composeSentence`, and dedupe by sentence `id`.
- Pool = **28 generated** + **current level curated** + **previous level curated** (`:1939-1944`). The seed is fixed per language/level, so the 28 generated sentences are the same on every visit.
- Grammar mode takes 6-card rounds (`+page.svelte:293-305`), shuffles tiles with `shuffleTiles`, accepts any listed answer order via `matchOrder`, and stores review progress under `order:${exercise.id}` per language/level (`+page.svelte:159-178, 270-305, 436-454`).
- Generated structures are present tense only; non-present/advanced syntax comes only from `CURATED` (153 German + 97 English sentences total).

## 2. Deterministic statistics

### 2.1 Pool composition and structure skew

`orderExercisePool(lang, level)` default seed, counted with a Bun script. "Curated in pool" = own level + previous level.

| Lang/Level | Own curated | Generated | Pool total | Curated in pool | Generated structure distribution                                               | Gen avg tokens (min-max) | Curated avg/max tokens |
| ---------- | ----------: | --------: | ---------: | --------------: | ------------------------------------------------------------------------------ | -----------------------: | ---------------------: |
| de a1      |          18 |        28 |         46 |       18 (18+0) | neg 7, question 11, inversion 3, statement 7                                   |               6.25 (4-8) |               5.94 / 7 |
| de a2      |          23 |        28 |         69 |      41 (23+18) | question 5, inversion 3, neg 3, statement 5, dative 5, wquestion 3, modal 4    |               6.61 (4-9) |               7.30 / 9 |
| de b1      |          24 |        28 |         75 |      47 (24+23) | neg 7, wquestion 5, question 2, dass 5, dative 4, modal 3, weil 1, inversion 1 |              6.71 (3-10) |              8.92 / 12 |
| de b2      |          30 |        28 |         82 |      54 (30+24) | weil 9, dass 3, wquestion 6, modal 4, dative 3, inversion 3                    |              7.82 (3-11) |              8.60 / 11 |
| de c1      |          29 |        28 |         87 |      59 (29+30) | dass 3, modal 9, dative 7, weil 4, inversion 5                                 |              7.82 (5-12) |              9.31 / 12 |
| de c2      |          29 |        28 |         86 |      58 (29+29) | dative 8, modal 7, weil 5, dass 5, inversion 3                                 |              8.11 (5-10) |             10.28 / 13 |
| en a1      |          19 |        28 |         47 |       19 (19+0) | question 11, neg 3, statement 10, inversion 4                                  |              7.14 (4-11) |              6.95 / 10 |
| en a2      |          17 |        28 |         64 |      36 (17+19) | wquestion 7, modal 3, dative 3, question 3, neg 3, inversion 2, statement 7    |               6.71 (4-9) |              8.76 / 14 |
| en b1      |          16 |        28 |         61 |      33 (16+17) | modal 4, wquestion 3, dass 3, question 6, inversion 5, dative 3, neg 1, weil 3 |               7.21 (5-9) |              9.88 / 14 |
| en b2      |          15 |        28 |         59 |      31 (15+16) | modal 5, weil 4, dative 4, dass 6, inversion 6, wquestion 3                    |              8.25 (4-12) |             10.73 / 17 |
| en c1      |          15 |        28 |         58 |      30 (15+15) | weil 7, inversion 3, modal 6, dative 6, dass 6                                 |              8.79 (5-12) |             10.80 / 14 |
| en c2      |          15 |        28 |         58 |      30 (15+15) | modal 7, dass 6, dative 9, weil 3, inversion 3                                 |              8.07 (6-12) |             11.47 / 16 |

Totals: curated de 153, curated en 97; generated default always 28 per language/level (168 per language). German generated averages 3.05 accepted orders/sentence vs English 1.35 (German allows multiple clause orders; English mostly one/two). Curated pooled averages 1.64 de / 1.41 en; single-answer curated: de 76/153 (c2 24/29, c1 18/29, b2 15/30), en 60/97 (c2 12/15, c1 12/15, b2 11/15). `STRUCTURES_BY_LEVEL` (`:1804-1811`) gives c1/c2 only 5 generated structures; b2 has 6; a1 only 4.

### 2.2 Lexicon coverage and level mismatches

- Lexicon sizes: **34 nouns** (27 A1, 7 A2: neighbour, student, soup, juice, lamp, umbrella, present), **19 verbs** (13 A1, 6 A2: carry, wash, lose, give, show, bring), **24 adjectives** (20 A1, 4 A2), 4 modals (all A2), 7 times (English uses 4; today/tomorrow/now empty), 3 dass-frames (`:58-549`). **No B1-C2 lexemes at all.**
- Per default 28-item pool, token inference shows roughly 21-27/34 nouns, 10-16/19 verbs, 7-14/24 adjectives, 2-3/4 modals (German) and 2/2 modals English; not every lexicon item appears at every level. Across all six default generated pools, **English `juice` and `sour` never appear**; German generated pools never use adjective **`weiß` (only verb `wissen`), `schwer`, `sauer`, or `interessant`** (their inflected forms absent from tokens).
- Lexicon noun `level` disagrees with the German vocabulary packs for 6/34 words: `Lehrerin` (lexicon a1, pack b1), `Student` (a2, pack a1), `Katze` (a1, pack a2), `Saft` (a2, pack a1), `Ball` (a1, pack a2), `Geschenk` (a2, pack a1). `Regenschirm` (lexicon a2) is **absent from all de vocabulary packs** (metadata filter allows missing words, so it still generates; e.g. de b1 "Kauft die Frau einen Regenschirm?").
- Metadata gender veto is effective: passing actual loaded metadata does not change current pools (all present genders match), but a simulated `APFEL` gender veto changes generated IDs: only 22/28 (a1, a2), 25/28 (b1, b2, c1), 19/28 (c2) IDs survive (see §2.4).
- Curated levels include advanced content: a1 de includes dative adjective endings (`...auf dem warmen Sofa.`, `...in einer kleinen Stadt.`) and separable verbs (`Der Zug fährt um acht Uhr ab.`); en a1 includes present continuous (`The cat is sleeping...`); en b2 includes subjunctive (`It is essential that every employee be informed...`). Borderline level calls, not errors.

### 2.3 Duplicate/near-duplicate and template concentration

- Within a pool IDs are unique; no generated/curated ID collisions in current default pools. Across successive level pools, curated spillover duplicates: **124 duplicate IDs in de, 82 in en** (e.g. all 18 de a1 curated appear again in de a2; a2->b1 23, b1->b2 24, etc.). Same spillover means easy previous-level curated inflate higher pools (de c1: 59 curated/87; en c1/c2: 30/58) while c1/c2 still contain 28 elementary generated items.
- Exact generated IDs across different levels: 0 shared in default pools (different seeds), but coarse role-count templates overlap heavily: **52 shared templates across de level pairs, 75 across en**; many sentences differ only in nouns/adjectives (e.g. same `dative|subject>verb>recipient>object` or `weil|frame>conj>pronoun>object>verb` frames at a2/b1/b2/c1/c2).
- Curated templates repeat within levels: German 6 `je ... desto ...` sentences across levels, multiple `Dem ... zufolge...`, `Mag ... auch...`, `Ohne dass...` pairs in C2; English repeats `Had...`, `Not only...`, negative inversion family. Purposeful pattern practice, but reduces content surprise.

### 2.4 Seeded randomness, pool stability and repetition math

- Default seed is deterministic: repeated calls give identical `orderExercisePool` IDs; changing `count` from 28 to 60 preserves the first 28 generated IDs (prefix stability); a different seed (`other:de:a1`) shares **0** generated IDs (curated stays same). Fixed seed means the learner sees the same 28 generated sentences every visit, forever.
- `count=500` returns **500 unique generated exercises in every language/level** (not saturated), so the generator's reachable variety is far larger than the exposed 28; default `count` is hardcoded 28 at `:1851` and app callers pass no `count`.
- A one-noun metadata veto changes 3-9 of 28 generated IDs because RNG draws shift after filtering (`orderExercisePool:1853-1859`): a/e2 review keys for changed sentences become orphaned. Lexicon reordering/addition/removal has the same effect; only count increases that leave lexicon order untouched preserve earlier IDs.
- Fixed 6-card rounds from fixed pools repeat quickly (chance of at least one repeated card vs previous round = `1 - C(N-6,6)/C(N,6)`):

| Level | Pool N | P(repeat vs prev round) | Expected distinct after 5 rounds/30 slots | after 10 rounds/60 slots |
| ----- | -----: | ----------------------: | ----------------------------------------: | -----------------------: |
| de a1 |     46 |                     59% |                             22.2/46 (48%) |            33.7/46 (73%) |
| de a2 |     69 |                     43% |                             24.5/69 (35%) |            40.3/69 (58%) |
| de c1 |     87 |                     36% |                             25.5/87 (29%) |            43.5/87 (50%) |
| en a1 |     47 |                     58% |                             22.3/47 (48%) |            34.1/47 (72%) |
| en c1 |     58 |                     50% |                             23.6/58 (41%) |            37.6/58 (65%) |
| en c2 |     58 |                     50% |                             23.6/58 (41%) |            37.6/58 (65%) |

Review prioritization can increase repeats further once due items exist. At de b1 the only generated `weil` card is 1/75, giving ~8% chance to appear in a random 6-card round.

### 2.5 Token lengths and keyboard reachability

- 204/792 default pool exercises have >9 tiles (26%); max tokens 17 (en b2), 13 de c2, 14 en a2/b1, 12 de c1/b2. Examples: `I have already finished my homework, but I still need to practise the piano.` (en a2, 14); `The proposal, having been rejected twice...`-style curated and many B1-C2 generated/curated exceed 9.
- `orderKeyAction` (`:1973`) only accepts keys `1-9`; `event.key === '0'` returns null and there is no multi-digit path (`+page.svelte:464-472`). Tiles 10-17 are therefore **unreachable by keyboard number keys** on desktop; only pointer/tap can pick them. This affects 10/75 (de b1), 24/82 (b2), 22/87 (c1), 39/86 (c2), 4/47 (en a1), 7/64 (a2), 15/61 (b1), 25/59 (b2), 30/58 (c1), 28/58 (c2).

## 3. Verified defects (current tree)

### P1 correctness / pedagogy

1. **`weil` silently drops subject adjectives** — `germanExercise` builds the frame with `germanNounPhrase(subjectNoun!, 'nominative', 'definite')` and no adjective (`:891-894`), then uses a pronoun in the clause (`:897-903`); English does the same (`:1025-1032`). The generator still supplies `subject.adjective` with 20% probability (`:1888-1898`). Verified via `composeSentence`:
   - `composeSentence('de', { structure:'weil', subject:{noun:'woman', determiner:'definite', adjective:'young'}, verb:'read', object:{noun:'book', determiner:'indefinite', adjective:'new'} })` -> `Die Frau ist glücklich, weil sie ein neues Buch liest.` (no `junge`).
   - Same spec in English -> `The woman is happy because she reads a new book.` (no `young`).
     Fix: include adjective in the frame (`Die junge Frau ist glücklich...` / `The young woman is happy...`), keep same tokens/answers invariant, add regression test for subject/object adjectives in `weil` (and `determiner` handling).
2. **Semantic nonsense from unrestricted modal + verb/noun combos** — `need` (`:411-418`) has no `noModal`; `lose` (`:474-483`) has `unwelcome` checked only for `weil` (`:807`), not modal; `isCompatible` modal branch only checks `!modal[language] || verb.noModal` (`:797-800`); `orderExercisePool` sets modal at `:1932`. Verified examples:
   - Default de b2 generated: **`Der Student muss ein Brot brauchen.`**
   - `composeSentence` de modal must+need: **`Der Student muss ein frisches Brot brauchen.`**; English counterpart: **`The student must need fresh bread.`**
   - Default de a2: **`Wir wollen den blauen Ball verlieren.`**; de c1: **`Die Oma kann den schwarzen Regenschirm verlieren.`**; de c1 `Die junge Frau kann heute ein Geschenk tragen.`; de c1 `Der Mann ist glücklich, weil er eine Tasche wäscht.`
     Fix: add `noModal` to `need` (or per-modal allowlist), apply `unwelcome`/plausibility restrictions to modal and `weil` frames, and replace the single `"X is happy because ..."` frame with semantically sensible cause clauses (curated or verb-specific). Test negative modes.
3. **Corpus QA cannot catch these / tests miss invariants** — `tests/sentence-builder.test.ts` only checks token multiset/capitalization/end punctuation for all answers, German verb-second roles on **canonical** `parts` (not every alternate answer), German conjugation on a2 only, English agreement on a2 only, German curated count (`:645-651`); no test for `weil` adjectives, modal semantics, >9 tiles, curated answer completeness, or lexicon/vocabulary level alignment. `scripts/content-qa.ts` only inspects curated IDs, min 3 tokens, end punctuation (reports 0 errors/13 irrelevant warnings). `scripts/content-stats.ts` only counts curated/pool sizes. `CHANGELOG.md` "larger generated sentence pool ... new material" is literally 24→28 default count (`:1851`); the visible sample remains fixed per level.
4. **Keyboard cannot pick tiles 10+** — see §2.5; 204/792 pool items affected, including all long C1/C2 sentences. Fix multi-digit entry (e.g. type digits until separator/Enter), or alternate shortcuts, or keep generated sentences ≤9 tiles; add tests with 12+ tiles.

### P2 validated gaps / edge defects

5. **English dative time excluded** — `isCompatible` explicitly returns false for `language === 'en' && structure === 'dative'` when time is present (`:794`), and `orderExercisePool` picks time for dative ~50% before rejection (`:1923`). `The teacher brings the girl an apple every day.` / `Every day, the teacher brings the girl an apple.` would be valid and `englishExercise` default branch already handles time; removing the rejection increases dative variety and avoids wasted attempts. Also time compatibility is coupled to object kind (`verb.time`, `:790-795`): `find` has `time: []`, `see` only animal, `buy` excludes things, so valid `Heute findet der Mann den Schlüssel.` / `Heute kauft die Frau ein Fahrrad.` can never generate.
6. **Curated answer sets are not exhaustive, though comments claim all correct orders** — header `:22-23` and `:1087-1089` ("Alternatives list the other correct orders"). Verified `matchOrder` rejects valid orders of the same tokens:
   - `Wir gehen heute mit dem Hund spazieren.` rejects `Mit dem Hund gehen wir heute spazieren.` (line 1362-1365).
   - `Mein Vater kocht am Sonntag eine Suppe.` rejects `Eine Suppe kocht mein Vater am Sonntag.` (1526-1527).
   - `Ich habe gestern meiner Großmutter einen Brief geschrieben.` rejects `Einen Brief habe ich gestern meiner Großmutter geschrieben.` (1372-1378).
   - `Er möchte im Sommer nach Italien fahren.` rejects `Nach Italien möchte er im Sommer fahren.` (1472-1475).
   - `Wir haben am Wochenende unsere Freunde besucht.` rejects `Unsere Freunde haben wir am Wochenende besucht.` (1464-1467).
   - `Ich habe meinen Schlüssel in der Tasche gefunden.` rejects `Meinen Schlüssel habe ich in der Tasche gefunden.` (1477-1482).
   - English `We get up at seven every morning.` rejects `At seven every morning, we get up.` (1571).
     Generated sets also omit grammatical orders (e.g. German object-before-dative in middle field, object-before-subject in yes/no questions, English fronted-time questions). Fix: enumerate all constituent orders for simple curated sentences (validated by tests, same-token invariant) or replace "all correct orders" claim with explicit accepted-set behavior and add common missing frontings.
7. **Awkward/non-idiomatic curated sentences (not hard grammar errors after agreement fix)**:
   - de c2 `Die Folgen der Entscheidung sind erst in Generationen absehbar.` (`:1518`) — "absehbar" = foreseeable/soon; "in Generationen absehbar" is contradictory/unnatural; prefer `...erst nach Generationen absehbar/sichtbar` or `...erst in Generationen zu ermessen.`
   - de c1 `Er macht schnelle Fortschritte dadurch, dass er täglich übt.` (`:1311`) — marked word order; `Er macht dadurch schnelle Fortschritte, dass er täglich übt.` or `..., weil er täglich übt.`
   - en c1 `As far as I have followed the debate, there is no compromise yet.` (`:1777`) — translationese; `As far as I can tell...` / `As far as I have been able to follow the debate...`
   - en b2 `The higher the rent rises, the more families leave the city centre.` (`:1773`) — redundant comparative; `The higher the rent, ...` / `The higher rents rise, ...`
   - de c1 `Anders als erwartet, verlief die Abstimmung friedlich.` (`:1508`) — comma after `erwartet` is optional/nonstandard (Duden: no comma before/after unexpanded comparison `als erwartet`); remove for strictness.
   - de c2 `Kaum dass er angekommen war, musste er schon wieder aufbrechen.` (`:1347`) — valid but Duden labels `kaum dass` veraltend/archaic; okay at C2 if intentional.
   - de c2 `Wer auch immer das behauptet hat, er irrt sich.` (`:1338`) — resumptive `er` after free relative is colloquial/optional; `..., der irrt sich` or zero pronoun is cleaner. en c2 `Whatever the motives of the offender were...` (`:1745`) is wordy, not wrong.
8. **API/validation and metadata stability** — `isCompatible` does not reject `frame` on non-`dass` structures (it is silently ignored; `:797-801`); `weil` ignores `subject.determiner` as well as adjective (`:891-894, :1026-1027`); metadata veto changes 3-9/28 generated IDs (see §2.4). Unknown subject nouns + adjective return null safely (no throw; checked).
9. **Internal commas are not tiles** — `sentenceTokens` strips punctuation (`:709-714`); curated tokens drop internal commas (`Hause,` → `Hause`), and generated tokens never contain comma tiles; the UI reinserts comma only in the solved solution (`OrderBoard` uses solution string). Learners therefore never place commas or practice comma placement, while `matchOrder` ignores them entirely. Pedagogically acceptable for word-order drill but worth noting; internal commas in generated `dass`/`weil` clause-first answers are hidden from tiles.
10. **Word-order misses lack feature tags / audio modes use canonical only** — `recordReview` for order cards omits `features` (`+page.svelte:453`), so weak-spot/taxonomy analytics cannot target word-order structures; Listening/Shadowing use `answers[0]` only (`ListeningLabMode.svelte:55`, `ShadowingMode.svelte:41`), and review progress is stored per language/level so the same curated sentence revisited via previous-level spillover is not recognized as previously practiced.

## 4. Pedagogy analysis

- **Variety / repetition:** Fixed 28 generated + 15-59 curated per level gives 46-87 pool cards. A 6-card round repeats a previous-round card 36-59% of the time; after 10 rounds only ~50-73% of pool seen. High levels have ~1/3 generated elementary cards in every pool; after ~10 rounds almost everything repeats. The seeded pool is reproducible but provides no ongoing new material.
- **CEFR depth:** Generated builder only does present tense, singular NPs, basic SVO/V2, negation, modals, dative, dass/weil; no past/perfect/future, passive, relative clauses, conditionals/conjunctive, comparatives, separable-prefix syntax (except curated), prepositions, plural subjects, pronoun objects, wh-words other than `was`, or English tense/aspect beyond simple present. A1-A2 okay for generated; B1-C2 generated should be level-gated or removed from high-level pools. Curated supplies depth (passive, Konjunktiv, extended participles, connectors, inversion) but only 15-30 items/level (English 15-19) and single-answer most of the time at B2+.
- **Contexts / vocabulary:** Generated domains are domestic/basic (people, animals, food/drink, household things); repeatedly odd contexts (`The girl looks for the old car in the evening.`, `The child takes an old lamp every morning.`, `Die Oma wäscht einen Ball.`). No work/study/travel/weather/numbers/places/abstract vocabulary; lexicon gaps (`juice`, `sour` never seen, German adjectives `weiß/schwer/sauer/interessant` never generated; `Regenschirm` absent from vocabulary packs). Real-world contexts mostly in curated sentences.
- **Semantics/answer policies:** Overgeneration of marked/unnatural accepted German orders (e.g. `Ein altes Fahrrad sucht jeden Tag die Oma.`; `Das Brot gibt jeden Tag der müde Mann dem Mädchen.`; `Keine Tasche trägt am Sonntag der freundliche Junge.`) can confuse `orderHits` feedback and teaches marginal Vorfeld use; conversely curated sets reject valid orders. Semantic "happy because" and modal+need/lose otherwise produce sentences that are grammatical but absurd. German generated averages 3.05 orders vs English 1.35; English lacks fronting flexibility in questions/dative/time.
- **Semantics of "accepted answer":** `orderHits` compares against answers and highlights "correct" positions; because answers include garden-path orders (e.g. `...die Lehrerin` ambiguous nom/acc), feedback can reward strange partial arrangements. Worth a UX/content review.
- **Punctuation/wording:** comma tiles absent (only solution comma), `KEEP_CAPITAL` handles `I`/proper nouns (`:1787`), but no comma practice. Curated sentences use British English consistently (`practise`, `neighbour`, `criticises`, `centre`, `harbour`) — okay unless US English is target.
- **Accessibility:** 26% of exercises exceed 9 tiles, so keyboard-only users hit a hard wall on tile 10+; mobile touch okay. Audio modes only use canonical answer, so alternate accepted orders aren't modeled aurally.

## 5. Recommendations (preserving invariants)

Invariants to keep: all answers of an exercise have exactly the same token multiset (case/punctuation normalized); German finite verb second in main clauses, last after `dass`/`weil`; English third-person -s / do-support agreement; deterministic IDs for review keys unless migrated.

### P0 (fix before learner exposure)

1. Fix `weil` subject adjective/determiner drop by building frame NP from the actual spec (same tokens; includes `junge/young`), add tests for `weil` with subject adjective in both languages.
2. Add semantic compatibility: mark `need` `noModal` (or restrict modal allowlist), apply plausibility to modals/`weil` (e.g. forbid `lose` with `want/can`, `wash`/`carry`/`need` as happy-cause, `muss ... brauchen`), diversify frames to `X ist froh/erleichtert, weil...` only where plausible or use curated `weil` bank; add generated-pool semantic smoke tests.
3. Fix keyboard handling for >9 tiles (multi-digit sequence or alternative shortcut), or cap generated sentence tokens at 9; add test with 12 tiles.
4. Fix/flag curated copy issues: `Die Folgen ... in Generationen absehbar.` → `...erst nach Generationen absehbar.`; `Er macht schnelle Fortschritte dadurch...` → `Er macht dadurch schnelle Fortschritte, dass...`; `As far as I have followed the debate` → `As far as I can tell from the debate`; `The higher the rent rises` → `The higher the rent`; remove comma in `Anders als erwartet verlief...` (agreement errors already fixed in `db6fe0af`).
5. Add regression tests for every generated answer order (not only canonical `parts`), all-level English agreement/German conjugation, and >9 tiles.

### P1 (depth, level and variety)

6. Level-gate/generate with B1-C2 lexicon and structures, or limit generated items at C1/C2 and clearly mark review sentences; add concrete B1-C2 nouns/verbs/adjectives (with gender/pronoun/objects/time metadata) and structures (Perfekt/Präteritum, passive, relative clauses, connectors, Konjunktiv II; English past/perfect/continuous/conditionals). Examples to add after grammar setup: de `Die Firma stellt neue Mitarbeiter ein.`, `Der Bericht wurde gestern veröffentlicht.`, `Wenn ich Zeit hätte, würde ich...`; en `The report was published yesterday.`, `She has lived here for years.`, `If I had time, I would...` (same-token alternatives must be generated/tested).
7. Replace fixed 28-sample/uniform pick with stratified quotas (e.g. minimum per structure per level), larger deterministic catalog (e.g. 120-200/level) or stable rotating slices; keep IDs stable across visits and migrate review keys on lexicon changes. Add structure label/filter.
8. Expand curated answer sets for simple sentences via systematic constituent-order enumeration (preserve same-token test) or at minimum add fronted time/place/object orders; update `matchOrder`/`orderHits` tests. Keep canonical answer first.
9. Reconcile lexicon levels with vocabulary packs (`Lehrerin`, `Student`, `Katze`, `Saft`, `Ball`, `Geschenk`, missing `Regenschirm`); ensure all lexicon items appear in default pools (add `juice`, `sour`, German `weiß/schwer/sauer/interessant`); add English pronouns for `weil` nouns where safe (`child` → they maybe; teacher/neighbour/student needs policy); fill `want`/`wouldLike` English modals (`want to`, `would like to`) and remove English dative+time rejection; allow more `time`/verb pairs (punctual vs habitual separate flags).
10. Balance English curated counts (15-19 per level vs de 23-30; add at least B2/C1/C2 German parity) and reduce single-answer share where natural alternatives exist; expand curated level test to English.

### P2 (QA, telemetry, UX)

11. Extend `scripts/content-qa.ts` to audit generated pools: token count >9, structure minima, lexicon vocabulary/level mismatches, semantic taboo pairs, curated answer-token equality/completeness, duplicate spillover, metadata-veto ID churn; report warnings per level.
12. Attach grammar features/structure metadata to order review events so weak-spots can recommend word-order structures; consider showing comma tokens or explain hidden punctuation; document accepted-order policy in UI/help.
13. Have listening/shadowing speak/accept natural alternatives or rotate canonical answers; add native-speaker naturalness pass over generated 28×12 pools and curated B2-C2 sentences.

## 6. Open questions / next steps

- Which accepted German orders are pedagogically intended? Decide whether marked Vorfeld/object-before-dative orders should be accepted (`answers`) or only canonical/natural ones; currently tests don't pin completeness.
- Is the fixed seed intentional for review-key stability? If yes, add a versioned migration/salt when lexicon changes; if no, design stable IDs for larger catalog.
- Decide English variant policy (British spellings currently) and whether English dative time / `want to` modals are in scope for generated builder.
- Native-speaker review still needed for semantic naturalness of all `weil`/modal combinations and the flagged curated sentences; automated checks can only flag patterns.
- Verify app-observed metadata behavior after async `warmLanguage` on first grammar visit (unfiltered -> filtered pool could reset a round if any future mismatch exists; no current mismatch observed).

## 7. Ledger appendix

```jsonl
{"date":"2026-12-30","kind":"code-audit","target":"src/lib/grammar/sentenceBuilder.ts","lines":1976,"status":"done","note":"lexicon 34 nouns/19 verbs/24 adjectives/4 modals/7 times/3 frames; all lexicon levels <=a2; default count=28 at :1851; seededRandom per lang:level; pool = gen + current+prev curated"}
{"date":"2026-12-30","kind":"script","command":"bun --smol /tmp/opencode/audit.ts / probe2.ts / union2.ts / curatedprobe.ts / meta.ts","status":"done","note":"pool sizes 46-87; structure skew; coverage omissions; >9 tiles 204/792; curated answer probes rejected; metadata veto preserved 19-25/28"}
{"date":"2026-12-30","kind":"test","command":"timeout 90 bun --smol test tests/sentence-builder.test.ts","status":"pass","result":"47 pass, 0 fail, 6402 expect calls"}
{"date":"2026-12-30","kind":"qa","command":"timeout 60 bun --smol scripts/content-qa.ts","status":"pass","result":"0 errors, 13 warnings (definition contains word)"}
{"date":"2026-12-30","kind":"verification","commit":"db6fe0af","note":"curated agreement fixed: de:1558 'Verwaltung fordert', en:1778 'administration demands'; confirmed in working tree"}
{"date":"2026-12-30","kind":"negative","target":"article/gender/verb-second canonical outputs","status":"no-defect-found","note":"germanNounPhrase/englishNounPhrase/thirdPerson tables checked; canonical generated sentence tokens well-formed; no wrong article/case found in sampled generated canonical sentences"}
{"date":"2026-12-30","kind":"source-check","urls":["https://www.duden.de/sprachwissen/sprachratgeber/%E2%80%9Eund%E2%80%9C,-%E2%80%9Enicht-nur-%E2%80%93-sondern-auch%E2%80%9C,-%E2%80%9Esowohl-%E2%80%93-als-auch%E2%80%9C-%E2%80%93-Verb-bei","https://www.duden.de/sprachwissen/sprachratgeber/Das-Komma-vor-wie-und-als","https://deutschegrammatik20.de/komplexer-satz/ubersicht-satzverbindung/satzverbindung-kaum-dass"],"status":"confirmed","note":"Duden proximity rule for nicht nur/sondern auch and comma with als erwartet; kaum dass valid but veraltend"}
```

## Follow-up resolution status (2026-12-30)

- P0 copy issues (all five flags + `Wer auch immer ... er irrt sich`) fixed in `sentenceBuilder.ts`.
- Lexicon levels aligned with vocabulary packs; `Regenschirm` added to `de.a2` + catalog.
- English `want to` / `would like to` modals and dative + time enabled; curated English cards
  expanded by 36 entries (now 19/21/24/24/26/27 across A1–C2).
- Generated pools audited by `scripts/content-qa.ts`; test coverage expanded.
- Deferred: B1–C2 generated lexicon/structures (C1/C2 remain curated-only; B1/B2 capped), comma
  tiles, feature metadata for word-order misses (taxonomy has no order feature yet), native-speaker
  pass over remaining lexical combinations.
