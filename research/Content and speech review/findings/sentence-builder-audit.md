# Sentence Builder Audit

Scope: German/English word-order exercise system in `src/lib/grammar/sentenceBuilder.ts` (plus `round.ts`, `verbs.ts`, `cases.ts`, `scripts/content-qa.ts`, `tests/sentence-builder.test.ts`). No app code was changed.

## 1. Exact stats

### Pool sizes and structure distribution

`orderExercisePool(lang, level)` returns **28 generated** exercises plus the current level's curated sentences **plus the previous level's curated sentences** (for `a2` and above). So "curatedInPool" = own curated + spillover from the previous level.

| Lang/Level | Own curated | Generated | Pool total | Curated in pool | Generated structure distribution                                                    | Avg tokens (pool) | Max tokens |
| ---------- | ----------: | --------: | ---------: | --------------: | ----------------------------------------------------------------------------------- | ----------------: | ---------: |
| de a1      |          18 |        28 |         46 |              18 | negation 7, question 11, inversion 3, statement 7                                   |               6.1 |          8 |
| de a2      |          23 |        28 |         69 |              41 | question 5, inversion 3, negation 3, statement 5, dative 5, wquestion 3, modal 4    |               6.7 |          9 |
| de b1      |          24 |        28 |         75 |              47 | negation 7, wquestion 5, question 2, dass 5, dative 4, modal 3, weil 1, inversion 1 |               7.6 |         12 |
| de b2      |          30 |        28 |         82 |              54 | weil 9, dass 3, wquestion 6, modal 4, dative 3, inversion 3                         |               8.4 |         12 |
| de c1      |          29 |        28 |         87 |              59 | dass 3, modal 9, dative 7, weil 4, inversion 5                                      |               8.6 |         12 |
| de c2      |          29 |        28 |         86 |              58 | dative 8, modal 7, weil 5, dass 5, inversion 3                                      |               9.2 |         13 |
| en a1      |          19 |        28 |         47 |              19 | question 11, negation 3, statement 10, inversion 4                                  |               7.1 |         11 |
| en a2      |          17 |        28 |         64 |              36 | wquestion 7, modal 3, dative 3, question 3, negation 3, inversion 2, statement 7    |               7.3 |         14 |
| en b1      |          16 |        28 |         61 |              33 | modal 4, wquestion 3, dass 3, question 6, inversion 5, dative 3, negation 1, weil 3 |               8.3 |         14 |
| en b2      |          15 |        28 |         59 |              31 | modal 5, weil 4, dative 4, dass 6, inversion 6, wquestion 3                         |               9.3 |         17 |
| en c1      |          15 |        28 |         58 |              30 | weil 7, inversion 3, modal 6, dative 6, dass 6                                      |               9.8 |         17 |
| en c2      |          15 |        28 |         58 |              30 | modal 7, dass 6, dative 9, weil 3, inversion 3                                      |               9.7 |         16 |

Totals: curated `de` 153, curated `en` 97; generated pools are always 28 per language/level (168 per language). Highest curated counts are `de b2/c1/c2` (29-30 each); lowest are `en b2/c1/c2` (15 each). `STRUCTURES_BY_LEVEL` is much smaller at B2/C1/C2 (`de c1/c2`: only inversion, modal, dative, dass, weil; `en c1/c2` same five) than at A1/A2.

### Lexicon coverage

- Lexicon constants (from source extraction): **34 nouns** (27 A1, 7 A2), **19 verbs** (13 A1, 6 A2), **24 adjectives** (20 A1, 4 A2), **4 modals** (all A2), **7 time expressions** (English has only 4 because `today`, `tomorrow`, `now` have empty English forms), **3 dass-frames** (`think`, `know`, `hope`).
- **There are zero B1, B2, C1 or C2 lexemes** in NOUNS/VERBS/ADJECTIVES/MODALS.
- Vocabulary pack sizes (entries): `de`: a1 802, a2 716, b1 1502, b2 687, c1 178, c2 3 (total 3,888); `en`: a1 781, a2 927, b1 2081, b2 1580, c1 501, c2 398 (total 6,268).
- Lexicon entries are almost all present in the vocabulary packs (`de` nouns 33/34, `de` verbs 19/19, `de` adjectives 24/24; `en` verbs 18/19, `en` adjectives 22/24), but they represent a tiny fraction of the packs (~77 content lemmas) and none of their higher-level vocabulary. B1-C2 generated pools therefore keep recycling the same A1/A2 nouns, verbs and adjectives.
- `orderExercisePool` accepts vocabulary `metadata` to drop German nouns whose pack gender conflicts with the lexicon; app callers (`grammar/+page.svelte`, `ListeningLabMode.svelte`, `ShadowingMode.svelte`) pass it. The default test pool (no metadata) can therefore differ.

### Duplicate and spillover patterns

- Because each level's pool appends the previous level's curated exercises, duplicate IDs across successive pools are large and systematic: **124 duplicate IDs in `de`** and **82 in `en`** across the six level pools. Example: every A1 curated sentence (`Ich lerne jeden Tag Deutsch.`, `Heute geht sie ins Kino.`, `Der Hund schläft im Garten.`, ...) is also in the A2 pool; all 18 de A1 curated appear in de A2. The same applies to A2->B1, B1->B2, etc.
- Within a single pool IDs are unique (the generator keeps a `Map` by exercise `id` and filters curated against generated IDs), and the deterministic seed keeps IDs stable between visits.
- The spillover means pool size and difficulty are unevenly inflated by easy previous-level curated sentences: de A2 has 41 curated in its 69-item pool, de C1 has 59 curated in 87; en C1/C2 have 30 curated in 58.
- No duplicate curated IDs within a language (QA script verifies this).

## 2. Verified defects and level mismatches

### Verified (objective grammar / semantics / data)

1. **English C1 curated subject-verb agreement error**
   - File: `src/lib/grammar/sentenceBuilder.ts`, `CURATED.en` C1 entry.
   - Sentence: `Not only citizens but also the administration demand more transparency.`
   - Nearest subject `the administration` is singular; standard agreement is `demands` (or recast as "Not only citizens, but also the administration, are demanding..."). `demand` is ungrammatical/at best highly questionable here.
   - The German counterpart `Nicht nur die Bürger, sondern auch die Verwaltung fordern mehr Transparenz.` has the same agreement concern; see speculative section.

2. **Semantically absurd generated modal sentences from unrestricted verb/noun compatibility**
   - `de a2` generated: `Wir wollen den blauen Ball verlieren.` (`lose` is marked `unwelcome`, but that flag is only checked for `weil`, not `modal`).
   - `de c1` generated: `Wir wollen ein großes Geschenk haben.` (childlike/awkward "want to have"), `Die Lehrerin kann einen großen Regenschirm finden.` (odd), `Die junge Frau kann heute ein Geschenk tragen.` (odd), `Die alte Oma muss jeden Morgen die Katze suchen.` (odd).
   - `de a2`: `Der Mann kann einen kleinen Hund haben.`, `Der Hund kann eine schwarze Katze sehen.` — grammatical but low-naturalness combinations.
   - `en b2`: `The man can have the small key.`; `en c1`: `The old grandmother can wash the ball on Sundays.`, `The grandmother is happy because she washes an old bike.`; `en a2`: `The girl does not wash a car every day.`, `The teacher brings the girl the apple.` — grammatical, but several are semantically odd or less idiomatic (double-object `brings the girl the apple` is more natural as `brings the girl an apple` / `brings the apple to the girl`).
   - Root cause is visible in `isCompatible`/`VERBS`: only `objects`, `subjects`, `only`, `except`, `definiteOnly`, `noModal`, `noWh`, `unwelcome` guard combinations; modal subjects/objects and `weil` emotion frames are not filtered for plausibility, and `unwelcome` is not applied to `modal`.

3. **`weil` frame produces nonsensical "happy because" sentences at high volume**
   - Every generated German/English `weil` sentence uses the frame `X ist glücklich / is happy, weil/because ...`, including for arbitrary actions: `Der Mann ist glücklich, weil er eine Tasche wäscht.` (de c1), `Der Junge ist glücklich, weil er heute schwarzen Kaffee kocht.` (de b2), `The woman is happy because she washes an old bike.` (en c1), `The woman is happy because she carries the red bag on Sundays.` (en b2), `The man is happy because he eats bread in the evening.` (en c2).
   - Only `verb.unwelcome` (`lose`) is excluded from `weil`; washing/taking/carrying/passing actions are not. Counts of generated `weil` sentences: de b2 9, de c1 4, de c2 5; en b1 3, en b2 4, en c1 7, en c2 3.

4. **Level mismatch: C1/C2 generated exercises are written with A1/A2 vocabulary and present tense**
   - `de c2` generated: `Der Nachbar ist glücklich, weil er ein altes Auto hat.`, `Heute schreibt der Student ein Buch.`, `Das Mädchen muss jeden Tag ein frisches Ei nehmen.`
   - `en c2`: `I can read a new book.`, `We hope that the grandmother buys an umbrella.`, `You bring the girl the cake.`
   - Lexicon has no B1+ items at all; C1/C2 generation uses the same 34 nouns/19 verbs/24 adjectives as A1/A2, and adds no new structures beyond B1's `dass`/`weil`/`modal`/`dative`/`inversion` repertoire. The curated sentences supply genuine C1/C2 structures (passive, Konjunktiv, extended participles, connectors), but ~28 generated items per high level still look elementary.
   - Mild lower-level mismatches: `de a1` curated includes dative adjective endings (`Die Katze schläft auf dem warmen Sofa.`, `Meine Schwester wohnt in einer kleinen Stadt.`) and separable verbs (`Der Zug fährt um acht Uhr ab.`, `Wir gehen heute mit dem Hund spazieren.`); `en a1` includes present continuous (`The cat is sleeping on the warm sofa.`); `en b2` includes the formulaic subjunctive (`It is essential that every employee be informed...`), arguably C1.

5. **Awkward negation + time phrases in generated German A2**
   - `de a2`: `Der Student isst jeden Tag keinen frischen Apfel.` and `Der freundliche Junge trinkt jeden Tag den Saft nicht.` Both are grammatical in a narrow scope reading but unnatural/ambiguous as exercises; 2 of 28 de a2 generated are negation-with-time. More idiomatic would avoid `täglich`/`jeden Tag` with `kein`/`nicht` or use `nicht jeden Tag`/`an keinem Tag`.

6. **Questionable accepted answer order in German dative with time**
   - `de c1` generated (`Der Student zeigt am Abend der Lehrerin den Regenschirm.`, 10 accepted orders) includes `Der Student zeigt der Lehrerin den Regenschirm am Abend.` and the analogous `Die Oma bringt dem Nachbarn die Jacke heute.` (`de c1`). These are grammatically possible with contrastive stress but markedly unnatural in neutral German; `germanMiddleFields` only forbids time after an **indefinite** noun phrase, not after a definite one, so it admits marginal orders.

### Speculative / judgment calls (not verified as errors)

- `de c1` curated `Nicht nur die Bürger, sondern auch die Verwaltung fordern mehr Transparenz.`: with `nicht nur ... sondern auch`, agreement with the nearer singular `die Verwaltung` (`fordert`) is the safer standard form; plural `fordern` may be defensible semantically but is at least questionable. The English pair above is the clear error.
- `de c2` curated `Wer auch immer das behauptet hat, er irrt sich.`: resumptive `er` after a free relative is awkward/colloquial; more standard `..., der irrt sich` or no resumptive pronoun (`..., irrt sich`). Not ungrammatical in speech.
- `en c2` curated `Whatever the motives of the offender were, the act remains inexcusable.` is wordy; `Whatever the offender's motives were` is more idiomatic. Not an error.
- `de B1` curated `Die Ergebnisse, auf die wir so lange gewartet haben, liegen endlich vor.` is borderline B1/B2 (relative clause with preposition), and `de c1` curated `Anders als erwartet, verlief die Abstimmung friedlich.` has an optional/nonstandard comma after the comparison phrase.
- English dative is excluded from time phrases (`isCompatible`: `if (language === 'en' && spec.structure === 'dative') return false`) even though English allows `The teacher brings the girl an apple every day.` This is a missed pattern rather than a wrong sentence.
- English `weil` is limited to nouns that have an explicit English pronoun; nouns such as `teacher`, `neighbour`, `student`, `child` have no `pronoun` property and are filtered out of English `weil` generation.
- Listening/shadowing modes (`ListeningLabMode.svelte:55`, `ShadowingMode.svelte:41`) speak only `answers[0]`; alternate accepted orders are not surfaced in audio.

## 3. Pedagogical gaps and prioritized recommendations

### P0 (fix content defects / safety before learners see them)

1. **Fix the English C1 agreement sentence** (`Not only citizens but also the administration demands...` or rewrite both language versions) and review the paired German sentence for agreement.
2. **Tighten semantic compatibility for generated sentences**: restrict `modal` to verbs/nouns that make sense with wanting/being able to, apply `unwelcome`/plausibility filters to `modal` as well, and exclude absurd combinations such as `einen Ball verlieren`, `eine Tasche waschen`, `einen Regenschirm finden`, `ein Geschenk tragen`, `ein Geschenk haben`.
3. **Rework the `weil` frame**: use varied, plausible cause clauses (or a frame bank with verb-specific reasons) instead of mechanically `X is happy because [arbitrary action]`; exclude washing/seeking/arbitrary actions, or make `weil` a lower-frequency structure with curated causal sentences.
4. **Remove or gate awkward negation+time and marginal dative+time orderings** in generated answer sets; either test naturalness of every accepted order or restrict time placement rules for definite objects/negation.

### P1 (level alignment and coverage)

5. **Build a B1-C2 lexicon** (or level-gated vocabulary pools) with CEFR-appropriate verbs/nouns/adjectives for generated exercises; do not generate C1/C2 items from A1/A2 words. At minimum, add B1/B2 nouns/verbs/adjectives and structures (Perfekt/Präteritum, passive, relative clauses, connectors, Konjunktiv II) to `NOUNS`/`VERBS`/`STRUCTURES_BY_LEVEL`; otherwise keep generated pools for lower levels and rely on curated sentences only at C1/C2 (or generate fewer high-level items and clearly label them as review).
6. **Add structure quotas** so each generated pool has balanced representation (e.g. at least 2-3 per structure) instead of random skew (`de b2` has 9/28 `weil`, `de c1` 9/28 `modal`, `en c2` 9/28 `dative`, `de b1` only 1 `weil`/1 `inversion`, `en b1` only 1 `negation`).
7. **Richer English lexicon/paradigms**: add English modals beyond `can`/`must` (and fill `want`/`wouldLike` English equivalents such as `want to`/`would like to`), allow English dative with time phrases, and add more English time expressions and nouns with pronouns for `weil`.
8. **Address curated spillover**: either mark previous-level curated items explicitly and keep level pools scoped for review keys/difficulty, or document the intentional spiral; the current 124/82 duplicate IDs across levels inflate pools and blur level difficulty.

### P2 (quality, testing, tooling)

9. **Extend generated-pool tests beyond A2**: the German conjugation-table test and English agreement test currently only run on `orderExercisePool(..., 'a2')`; run them on all levels and assert answer-set token multiplicity, comma placement, and that every generated sentence uses level-appropriate vocabulary. Add tests for semantic compatibility rules and `weil`/modal frames.
10. **Extend `scripts/content-qa.ts`** to inspect generated pools (not just curated): check duplicate IDs across levels, structure distribution/minimums, lexicon-level vs exercise-level mismatches, forbidden combinations, and awkward pattern heuristics. Currently QA reports `0 errors, 13 warnings` (all vocabulary-definition warnings, unrelated to sentence builder), and only checks curated duplicate/end-punctuation/length.
11. **Curated balance**: English curated sets at B2/C1/C2 are 15 each vs German 29-30; expand English high-level curated (and B1) sentences or accept that English generated pools carry more weight despite their A1/A2 lexicon.
12. **Naturalness review** of the 13 warnings from content QA is outside this audit, but they do not affect the sentence builder.

## 4. Queries / commands ledger appendix

All commands run in `/home/nyx/words-sv`:

- `ls .spannercg; wc -l ...; cat src/lib/grammar/sentenceBuilder.ts ...` — inspected key files (`sentenceBuilder.ts` 1976 lines, `round.ts` 159, `verbs.ts` 281, `cases.ts` 374, `scripts/content-qa.ts` 127, `tests/sentence-builder.test.ts` 668).
- `bun -e '... orderExercisePool / curatedExercises ...'` — computed pool counts, generated structure distributions, avg/max tokens, duplicate IDs across levels, curated totals.
- `bun -e` lexicon extraction from source + reading `src/lib/data/{de,en}.{a1..c2}.json` — counted 34 nouns / 19 verbs / 24 adjectives / 4 modals / 7 times / 3 frame entries, level breakdowns, vocabulary pack sizes and lexical coverage.
- `bun -e` sample generator — printed concrete generated sentences per level and alternative answer sets; counted `weil` / negation-with-time / dative-with-time / modal frequencies.
- `timeout 90 bun --smol test tests/sentence-builder.test.ts` — **47 pass, 0 fail** (6402 expect calls).
- `timeout 60 bun scripts/content-qa.ts` — **0 errors, 13 warnings** (all "the definition contains the word").
- `grep -rn "orderExercisePool|curatedExercises|sentenceBuilder" src --include='*.ts' --include='*.svelte'` — callers: `ListeningLabMode.svelte:55`, `ShadowingMode.svelte:41`, `routes/grammar/+page.svelte:137` (all pass `metadata`).
- `cat src/lib/grammar/verbs.ts; sed -n '1,180p' src/lib/grammar/cases.ts` — checked conjugation table, weak masculine declension (`Junge`, `Nachbar`, `Student`) and article tables; no regression found in those tables.
