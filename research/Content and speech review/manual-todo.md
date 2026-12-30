# Manual TODO / queries

<!-- research-kit:ledger:start -->

## Open manual targets

- Real browser + microphone E2E for TinyASR: worker/WASM load, Cache API resumable download,
  consent accept/decline, settings download/delete, English + one non-English + one CJK transcript,
  error/crash recovery, and mobile memory/latency/accuracy.
- Native-speaker editorial review of the remaining curated B2-C2 sentences and generated lexical
  combinations (the 29 legacy short base stories were retired in the final cleanup pass).
- Decide English content volume parity (currently 82 English vs 188 German stories) and
  level-fit/length targets for C1/C2 stories.
- Decide whether to add a B1-C2 generated sentence lexicon/structures beyond curated sentences.

## Blocked / inaccessible sources

- TinyASR has no official browser/JS API reference; the hand-port follows the upstream web demo
  and C header at the pinned commit. No official JS package was available.
- Real microphone input and mobile performance profiling are unavailable in this host session.

## Checked / negative evidence

- TinyASR pinned artifacts: WASM binaries byte-identical to upstream commit `c2e03f26`; all 8 model
  packs and 13 language mappings match HF revision `0b8ad96c` bytes and SHA-256.
- Licence: upstream TinyASR is Apache-2.0 (relicensed 2026-12-29); Silero VAD MIT; YODAS v3
  CC BY 3.0. Earlier GPL-3.0 claims were stale and corrected.
- Bun host probe on JFK sample: exact transcript at beam=1 and beam=4 (not a browser/mobile claim).
- Sentence builder: no article/gender/case defect found in sampled canonical generated output;
  agreement errors fixed in `db6fe0af`; curated copy defects listed in the audit were fixed in the
  follow-up pass.
- Story corpus: zero language leaks after the `Oma`/animal-sound fix and case-insensitive checker
  hardening; duplicate titles zero; 29 legacy short base stories remain explicit allowlist debt.

<!-- research-kit:ledger:end -->
