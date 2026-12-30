# Profile and criteria

## Subject profile

- Who/what: `words-sv` German and English learning content (stories and word-order exercises) and its on-device speech-recognition stack (TinyASR/Bark/browser).
- Hard requirements (must hold):
  - German and English story content is grammatical, level-appropriate, self-consistent and non-duplicative.
  - Word-order exercises have exactly one correct answer set per exercise; every listed answer uses exactly the same tokens; German verb-second/subordinate-clause rules and English agreement articles/verbs remain correct.
  - TinyASR worker/client logic, cache, storage UI, licence/attribution and pinned dependencies match upstream contracts and repo conventions.
- Preferences (ranked, not hard filters): creative range of themes and voices; strong replay variety; robust browser/mobile compatibility; clear failure handling; low download size; offline-first; broad language support.
- Scope boundary: repository state at `d62c0b61`, research date 2026-12-30; no live microphone test; external web sources accessed on 2026-12-30.
- Research depth: three parallel research batches (story corpus, sentence builder, speech recognition), each with file/line evidence and numeric tables.
