# Content and speech review

Deep research project for `words-sv`, as of 2026-12-30.

## Questions

1. How varied, correct and pedagogically deep are the German and English story corpora after the recent content waves?
2. How varied, correct and pedagogically deep is the "formable sentences" / word-order exercise system (generated and hand-checked, German and English)?
3. Does the on-device speech-recognition stack (TinyASR, shared recognizer, Bark fallback, model pinning, accessibility and licence handling) hold up under a deep audit, and what alternatives exist for the app's 13 languages?

## Scope

- Repository: `/home/nyx/words-sv`, commit `d62c0b61` (content wave 3) and surrounding history.
- Languages for content audit: German (de) and English (en).
- Languages for speech review: all 13 app languages, with emphasis on TinyASR's eight model packs and browser/WASM feasibility.
- External evidence: upstream TinyASR/dkaraush sources, Hugging Face model card, and official sources for speech-model alternatives where reachable; all external claims carry URL + access status/date.
- Out of scope: actually recording microphone input in a real browser (not available in this host session), rewriting app code.

## Deliverables

- `findings/story-corpus-audit.md` - story corpus statistics, quality review and recommendations.
- `findings/sentence-builder-audit.md` - word-order exercise statistics, correctness audit and pedagogical analysis.
- `findings/speech-recognition-review.md` - TinyASR audit, remaining risks, alternatives comparison.
- Final synthesis report: `reports/2026-12-30-content-and-speech-review.md` (plus a copy under `reports/` at repository root).
- Ledger in `data/research-ledger.jsonl`; retrospective in `painpoints.md`.

## Method

Research is split across three parallel subagent batches that write their own finding files (per the deep-research skill), with deterministic scripts for corpus counts and code/file citations. The main agent verifies key claims against the repository and upstream sources, writes the synthesis, and records limitations and negatives explicitly. No unverified claim is promoted to fact.

## Delivery status (2026-12-30)

- All three findings files are delivered under `findings/` (with resumed-pass addenda).
- Final synthesis: `reports/2026-12-30-content-and-speech-review.md`.
- Implementation follow-up plan and resolution status: `reports/2026-12-30-followup-implementation-plan.md`.
- Ledger: `data/research-ledger.jsonl`; manual targets/negative evidence: `manual-todo.md`;
  retrospective: `painpoints.md`.
- Known limits remain recorded in those files (real browser/mobile testing, native-speaker review,
  legacy short base stories, B1-C2 generated lexicon).
