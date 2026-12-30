# Pain points — adding TinyASR as a speech-to-text model

Scope of this report: the work in this thread that adds Telegram's
[TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) as a third speech-to-text engine
(`tinyasr`) next to Browser and Bark in `words-sv`, plus this write-up pass.

- Repository: `words-sv` (branch `main`, base commit `dbe6adb7`)
- Integration work: 2026-12-27; write-up: 2026-12-30
- Session: `ses_d49006110ffesxSl5fwqsDxWUL` (single agent; see §5 about subagents)
- Working tree at write-up time: 20 modified files, 4 new TS files and `static/tinyasr/`
  untracked; nothing committed
- Checks at write-up time: `check:fast`, `lint`, `fmt:check`, `tests/speech-recognition.test.ts`,
  `tests/locales.test.ts` and the full `bun --smol test` suite all green; full `check`, `build`
  and browser/device verification not run (see §6)

---

## 1. Top pain points (for reviewers in a hurry)

| #   | Pain point                                                                                                                                                                                  | Severity      | Current state                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------- |
| 1   | TinyASR has no browser/JS API docs; the only integration reference is a 55 KB HTML page with inline script templates, reverse-engineered over curl                                          | High          | `tinyAsr.worker.ts` is a hand-port of the demo's worker; unverified at runtime          |
| 2   | No end-to-end browser test: WASM load, model download, microphone capture and actual transcription were never exercised                                                                     | High          | Only static checks and pure-function tests pass                                         |
| 3   | Multi-language load races: the client's `loading` promise is not keyed by language, and the worker can start/free model loads while another is in flight                                    | High (latent) | Code review finding; likely only hit when switching learning language during a download |
| 4   | `tinyasr_file_next` pieces emitted during `push` are discarded; long utterances can lose their early text                                                                                   | High (latent) | Code review finding; utterances are up to 20 s, pushed in 5 s chunks                    |
| 5   | `join` spacing for CJK/other scripts is copied from the demo without verifying the file-API JSON shape (`{"text","start","end"}` in the header vs `join` used in code)                      | Medium-high   | Could insert spaces into Chinese/Japanese or mis-join Khmer                             |
| 6   | Single-threaded WASM forced by missing COOP/COEP headers (`vercel.json` has none), while the demo uses a 4-thread `crossOriginIsolated` build                                               | Medium        | Correctness should be fine; speed is unmeasured, likely slower than benchmark numbers   |
| 7   | Upstream is unpinned: WASM was taken from GitHub `main`, model packs/VAD are fetched at runtime from HF `main`; no checksums or version pin                                                 | Medium        | `tinyasr_load` checks model/library versions, so upstream drift can break loading later |
| 8   | Licence/attribution incomplete: TinyASR and its models are GPL-3.0-or-later; no notice/licence file was added for the bundled WASM                                                          | Medium        | Comment in `tinyAsrModels.ts` mentions GPL-3.0 only                                     |
| 9   | Settings/storage UI treats any cached TinyASR pack as "downloaded/in use", cannot show which language packs exist, and silently downloads a 30–38 MB pack on first use from a speaking mode | Medium        | `stored.tinyasr` is a single Cache API bucket                                           |
| 10  | `docs/voice-engines.md`, changelog, `todo.md` and attribution were not updated to mention TinyASR                                                                                           | Medium        | Documentation gap                                                                       |
| 11  | Harness/tool churn: repeated server restarts and Code Mode namespace changes, two failed `edit` calls, no subagent/delegate or browser tools, memory rules blocked full check/build         | Low-medium    | Cost re-reading and re-running commands; left verification gaps                         |
| 12  | `spannercg_explore` returned 45 symbols across 4 files, none of the actual STT files, for a detailed STT query                                                                              | Low-medium    | Fell back to `grep`                                                                     |

---

## 2. Discovery and architecture pain points

### 2.1 `spannercg_explore` missed the speech-recognition code

Query used (natural language, "speech to text STT transcription audio microphone model whisper
recognition TinyASR how is speech recognition implemented what models are supported") returned:

- "Found 45 symbols across 4 files"
- Files shown: `src/lib/story/naturalVoices.svelte.ts`, `src/lib/voice/recordedVoices.ts`,
  `src/lib/vocab/PronunciationMode.svelte`, `src/lib/audio/audioContext.ts`
- Blast radius/relations: mostly TTS voices, `ChatModelSize`, `CloudModelSettings`,
  `AudioContextConstructor`, `browserRecognitionCtor`
- Output was truncated to the output budget

What was missing: the actual STT implementation — `src/lib/voice/speechRecognition.ts`,
`bark.ts`, `bark.worker.ts`, `barkRecognizer.ts`, `barkFeatures.ts`, `barkTransducer.ts` — plus
`AiSettings.svelte`, `settings.svelte.ts` and `storage.ts`. The query matched the TTS/story-voice
side of `voice/` instead because those files contain the words "voice", "audio", "model" and
"speech".

Workaround: a manual `grep -rn "#speech\|transcribe\|whisper\|speech-to-text\|TinyASR\|speechRecognition" src/lib`
gave the right files immediately.

Why it hurt: the explore call was the first tool step and returned a confident-looking but
off-target map. It also burned context on 45 unrelated symbols. Next time, query with exact known
file/symbol names (`speechRecognition recognitionEngine createRecognizer bark`) or grep when the
index returns a different feature.

### 2.2 The recognition architecture is implicit and spread across many files

There is a clean adapter interface in `src/lib/voice/speechRecognition.ts` (`Recognition` mirrors
the browser's `SpeechRecognition`, `createRecognizer()`, `recognitionSupported()`,
`recognitionOwnsMic()`), but adding an engine touched:

- `src/lib/state/settings.svelte.ts`: `RecognitionEngine` union, `recognitionEngines` list,
  localStorage key `wordcircle-recognition-engine-v1`, setter and comment
- `src/lib/voice/speechRecognition.ts`: engine choice logic, availability probing, factory
- new `src/lib/voice/tinyAsrModels.ts`, `tinyAsr.ts`, `tinyAsr.worker.ts`,
  `tinyAsrRecognizer.ts`
- `src/lib/settings/AiSettings.svelte`: import, `groupNames`, card markup, download/delete
  handlers, `unloadTinyAsr` in `remove()`
- `src/lib/offline/storage.ts`: `StoredGroup` union and `storedGroups` cache entry
- `messages/*.json` (15 locale files)
- `tests/speech-recognition.test.ts`

Other friction:

- `PronunciationMode.svelte` declares its own duplicate `SpeechRecognitionLike` types but
  actually calls `createRecognizer`; easy to misread at first as an engine bypass.
- Recognizer classes (`BarkRecognizer`) mix three concerns: mic capture with
  `ScriptProcessorNode`, energy endpointing (`SpeechSegmenter`), and transcription. For TinyASR
  I copied this and imported `SpeechSegmenter` from `barkRecognizer.ts`, creating an awkward
  dependency and a near-duplicate class. A shared base recognizer/segmenter module would be
  cleaner.
- `docs/voice-engines.md` has a "Speech recognition" section, but it still lists only Browser and
  Bark. It was found only during this write-up pass. There is no checklist for adding a speech
  engine, so docs, changelog, `todo.md` and licence notes were missed.

### 2.3 Locale catalogs are incomplete and insertion is brittle

- Only `messages/de.json` and `messages/en.json` had `ai_recognition_bark` /
  `ai_recognition_bark_hint`; the other 13 locale files do not contain the Bark keys at all (they
  fall back to German per `tests/locales.test.ts`/repo convention).
- The insertion script anchored on `ai_recognition_bark_hint`. Result: keys inserted next to
  Bark in `de` and `en`, appended at end-of-file in the other 13 files.
- I wrote Turkish/other-language-free translations myself for all 13 non-base locales rather than
  only adding German/English; those translations have not been reviewed by native speakers or a
  translator.
- `tests/locales.test.ts` enforces that Persian and Arabic write the cast names in their own
  script but the brand **Telegram in Latin**. My first Persian/Arabic hints used local script
  (`تلگرام`, `تيليجرام`) and failed two tests. Only the full suite run surfaced it; the targeted
  `speech-recognition` test did not.

---

## 3. Upstream TinyASR integration pain points

### 3.1 No JS/browser documentation on the model card

The Hugging Face card describes:

- a Rust library / C API (`dkaraush/tinyasr`)
- `models/*.tzf.gz` INT4 packs (75 languages, ~30–38 MiB) and `checkpoints/float32/*.safetensors`
- "Quick Start" only with `cargo build` and `hf download`

The actual browser integration lives in
`https://github.com/dkaraush/tinyasr/blob/main/web/index.html` — a 55,024-byte HTML file with
four inline `<script type="text/plain">` templates (`threads-src`, `worker-src`, `helper-src`,
`lid-src`), not a reusable JS package. There is no npm package, no browser API reference, no
TypeScript definitions.

What had to be reverse-engineered by fetching raw files with `curl` and `sed`/`grep` slices:

- `include/tinyasr.h`: C API, version 10, memory ownership rules (returned strings are UTF-8 JSON
  owned by the object until the next call; audio must be 16 kHz mono float in [-1, 1]; one
  language per recognition, no list)
- `web/build.sh`: WASM target builds (`tinyasr.wasm`, `tinyasr-relaxed.wasm`,
  `tinyasr-mt.wasm`, `tinyasr-mt-relaxed.wasm`), memory limits, exported TLS/stack symbols
- `web/index.html` worker script: `tinyasr_alloc` / `tinyasr_dealloc`, passing byte pointers and
  lengths, `tinyasr_load(asr, asrLen, vad, vadLen, err, errLen)`, creating `tinyasr_file` vs
  session, draining `tinyasr_file_next`, JSON event format, gzip handling
- The demo's `fetchModelFile` appends `.gz` to a name and retries without it; `gunzip` peeks at
  the 1f 8b magic bytes and handles servers that already decoded gzip.

Missing/ambiguous in docs: whether `tinyasr_free` is in the minimal WASM exports (the header
lists it; the demo never frees models; my worker calls it only if present via optional typing);
exact JSON schema of `tinyasr_file_next` results (`{"text","start","end"}` in the header, but the
demo's renderer reads `w.join` and `\n` / `\n\n` items); thread/memory lifetime rules when
reusing one WASM instance across multiple model packs.

### 3.2 Mapping 13 app languages to 38 model packs

The `Language` type has 13 values; TinyASR ships 38 language-group packs. Table used in
`src/lib/voice/tinyAsrModels.ts`:

| App language | Pack file            | Lang code passed to TinyASR | Pack bytes (HF API) | `mb` shown |
| ------------ | -------------------- | --------------------------- | ------------------- | ---------- |
| `en`         | `en-ru-uk.tzf.gz`    | `en`                        | 33,400,935          | 33         |
| `ru`         | `en-ru-uk.tzf.gz`    | `ru`                        | 33,400,935          | 33         |
| `uk`         | `en-ru-uk.tzf.gz`    | `uk`                        | 33,400,935          | 33         |
| `de`         | `fr-de.tzf.gz`       | `de`                        | 32,274,593          | 32         |
| `fr`         | `fr-de.tzf.gz`       | `fr`                        | 32,274,593          | 32         |
| `es`         | `en-es-it-pt.tzf.gz` | `es`                        | 32,201,841          | 32         |
| `it`         | `en-es-it-pt.tzf.gz` | `it`                        | 32,201,841          | 32         |
| `pt`         | `en-es-it-pt.tzf.gz` | `pt`                        | 32,201,841          | 32         |
| `el`         | `el.tzf.gz`          | `el`                        | 35,845,004          | 36         |
| `ar`         | `ar.tzf.gz`          | `ar`                        | 31,288,180          | 31         |
| `fa`         | `fa.tzf.gz`          | `fa`                        | 35,815,690          | 36         |
| `ja`         | `ja.tzf.gz`          | `ja`                        | 38,764,152          | 39         |
| `zh`         | `zh.tzf.gz`          | `zh-Hans`                   | 37,248,428          | 37         |

Ambiguities and decisions not validated:

- **English is in multiple packs**: the repo has `en-ru-uk`, `en-es-it-pt`, `en-fa` and `en-km`.
  I followed the demo's `MODEL_OF` (index 0 → `en-ru-uk`). No accuracy comparison between the
  English variants was done.
- **Chinese variants**: pack languages are `zh-Hans` and `zh-Hant`; I picked `zh-Hans`. The app
  has no Simplified/Traditional setting, so Traditional learners get Simplified output.
- **Japanese variants**: `ja`, `ja-Hira`, `ja-Kana`; I picked `ja` (standard).
- **Arabic variants**: `ar` plus 11 dialect codes; I picked `ar` (standard). App dialect
  setting does not influence speech recognition.
- The demo's `MODEL_OF` maps raw codes through a `code(file, lang)` helper and has rules for
  variants; my mapping is a static table and not derived from `tinyasr_lang()` at runtime.
- `mb` constants were rounded by hand from HF byte sizes; VAD (~1.9 MB) and WASM (~1.7 MB) are
  excluded from the shown size on the card, despite being part of the first download. The comment
  says so, but the download-consent dialog shows the smaller number.
- The model card's benchmark table uses MiB (~31.9 MiB English etc.) while the UI passes `mb` as
  decimal megabytes to `formatBytes(mb * 1_000_000)` (`AiSettings.svelte`), so values differ
  slightly between card, consent dialog and progress bar (progress switches to actual byte totals
  reported by `resumableDownload`).

### 3.3 Compression, memory and load path

- HF serves `.tzf.gz` and `silero_vad.onnx.gz`. `resumableDownload` caches the gzip bytes.
  `tinyasr_load` needs the uncompressed `.tzf` and VAD, so the worker calls
  `DecompressionStream('gzip')` on the full model bytes before copying them into WASM memory.
- Peak memory during load is large and unmeasured: gzip bytes from cache + decompressed
  `Uint8Array` + `put()` copy into WASM linear memory, while the VAD is also kept as an
  uncompressed `Uint8Array` permanently in JS. On low-memory phones / Telegram Mini App webviews
  this could cause a worker crash; no memory measurement was done.
- `tinyAsrSupported()` only checks `'Worker' in window && 'WebAssembly' in window`. It does not
  check `DecompressionStream`, yet the worker needs `DecompressionStream('gzip')` for the
  downloaded `.gz` files. Older Safari/iOS webviews or older Android WebViews could pass
  `tinyAsrSupported()` and then fail at load time; `TinyAsrRecognizer` swallows transcription
  errors, so the user would just see no result. (Exact minimum browser versions were not checked.)
- The bundled WASM files are served from absolute paths `/tinyasr/tinyasr-relaxed.wasm` and
  `/tinyasr/tinyasr.wasm`; if the app is ever deployed under a non-root base path, these fetches
  break. The worker comment says the WASM is "cached alongside the models", but `fetchWasm` uses
  `fetch(url, { cache: 'force-cache' })` (HTTP cache), not the Cache API `tinyasr-models-v1`, so
  `storage.ts` does not count or delete those ~1.7 MB.

### 3.4 Threading and performance

- The demo selects a multithreaded WASM build only when
  `self.crossOriginIsolated && typeof SharedArrayBuffer === 'function'`, creating helper Workers
  and a shared `WebAssembly.Memory`.
- `vercel.json` has no COOP/COEP headers (`grep "Cross-Origin\|coep\|coop" vercel.json` is
  empty), so `SharedArrayBuffer` / cross-origin isolation is unavailable. I bundled and load the
  single-threaded builds only.
- Consequences: the model card's speed figures (~60× realtime Chrome, 4 threads) do not apply;
  single-threaded WASM throughput and latency on mid-range phones are unmeasured. Beam is set to
  `1` (greedy) in `tinyasr_file_new`, copied from the demo's `BEAM = 1` comment that greedy is
  faster in WASM (beam 4 ~20% slower), trading accuracy for speed.
- The relaxed-SIMD build is tried first, falling back to the plain build if
  `WebAssembly.validate` rejects it. The fallback path was not run in a browser either.

### 3.5 Upstream pinning and licence

- The WASM binaries were downloaded on 2026-12-27 from `raw.githubusercontent.com/dkaraush/tinyasr/main/web/`
  (`tinyasr-relaxed.wasm` 861 KB, `tinyasr.wasm` 866 KB, `ls -lh`) with no commit SHA pinned or
  recorded in the repo. Runtime model packs and `silero_vad.onnx.gz` are fetched from
  `https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/...` — also an
  unpinned `main`.
- TinyASR validates model/library compatibility in `tinyasr_load` and rejects mismatched files,
  so a future upstream change to model format or library version can break the app with a load
  error even though nothing in this repo changed. Recording a commit SHA and model revision (or
  checksums) would make builds reproducible.
- Licence: TinyASR's model card states the library, quantized models and checkpoints are
  GPL-3.0-or-later. No `LICENSE`/`NOTICE`/attribution file was added to the repo for the bundled
  WASM binaries, and `docs/voice-engines.md` (which records engine licences for other voices) was
  not updated.
- A quick header check during the write-up pass showed HF's `resolve` endpoint answers with a 302
  to its CDN, `access-control-allow-origin` for the origin and `accept-ranges: bytes`, so the
  CORS/Range assumptions of `resumableDownload` look plausible — but that was `curl`, not a
  browser test.

---

## 4. Implementation pain points and latent bugs

These were the issues in the code as written on 2026-12-27. The fixes landed in the follow-up
pass of 2026-12-30 and are listed in §9; the original findings stay here for the record.

### 4.1 Loading state is not keyed by language/pack (race)

`src/lib/voice/tinyAsr.ts:38-55`:

```ts
if (loadedFile === file) return Promise.resolve();
if (loading) return loading;
loading = engine.request('load', { file }, ...).then(() => { loadedFile = file; })...
```

If `prepareTinyAsr('de')` is in flight and `prepareTinyAsr('en')` is called, the second call
returns the German load promise and resolves after the German pack loaded; then
`transcribeTinyAsr` requests transcription with the English `file` and `lang` while the client
believes `loadedFile = 'fr-de.tzf.gz'`. The worker's `ensureModel` also only shares a load when
`modelLoading?.file === file` (`tinyAsr.worker.ts:128-182`); a second file starts a parallel
load that can call `tinyasr_free` on the model handle of the first (`lines 158-162`), and if a
transcription session is using it concurrently the worker could crash. The demo avoids this by
keeping a `models` map per file and never freeing.

At normal UI speed only one recognizer/mode runs at a time and learning-language switches mid
download are unlikely, but the pattern is unsafe.

### 4.2 `tinyasr_file_next` results during push are discarded

`src/lib/voice/tinyAsr.worker.ts:215-221`:

```ts
withPcm(chunk, (ptr) => w.tinyasr_file_push(session, ptr, chunk.length));
while (w.tinyasr_file_next(session)) {
  /* drain */
}
```

Per `include/tinyasr.h`, `tinyasr_file_push` processes chunks and `tinyasr_file_next` returns
ready pieces "when more audio is needed ... drain ready pieces with tinyasr_file_next". Audio is
pushed in 80,000-sample (5 s at 16 kHz) chunks; utterances can be up to 20 s
(`barkRecognizer.ts` `MAX_UTTERANCE_SECONDS`). If the sliding window emits ready pieces before
`tinyasr_file_finish`, those transcript pieces are thrown away and only pieces returned after
`finish` are collected. For long utterances this could truncate the beginning of the transcript.
The correct approach is to accumulate every piece returned by all `tinyasr_file_next` calls (or
use the session API / feed all audio in one push). This was not tested against real audio.

### 4.3 Result JSON fields and script spacing unverified

The header says `tinyasr_file_next` returns an array of `{"text","start","end"}` objects (JSON
comments in the header only mention `join=true` for paragraphing). The worker parses
`Array<{ text?: string; join?: boolean }>` and inserts a space before every item unless
`item.join` is true or the previous text ends with a space, and treats `"\n"` / `"\n\n"` as
spaces (`tinyAsr.worker.ts:232-241`). This spacing logic was copied from the demo's word renderer
(`spans(ws)` reads `.join`), but I never confirmed that file-result items actually carry `join`.
If they do not:

- Chinese/Japanese output may get spaces inserted between every token;
- Khmer or other scripts that rely on `join` may be spaced wrongly;
- paragraph/line breaks would be flattened to spaces instead of newlines (we do not load
  `tinypar`).

### 4.4 Audio pipeline differs from the reference demo

The demo's `openMic` comment says the model was trained on raw audio and asks for
`getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })`
(demo `index.html` ~line 762). It resamples in an `AudioWorklet` with a 3-tap average before
linear interpolation (`r >= 2 ? (a+b+d)/3 : b`). My implementation inherited `BarkRecognizer`'s
`getUserMedia({ audio: true })` (browser echo cancellation/noise suppression/AGC on) and uses a
plain linear interpolation resampler in `tinyAsr.worker.ts:185-197` without the 3-tap average or
any anti-aliasing low-pass. It also uses `ScriptProcessorNode` on the main thread rather than
`AudioWorklet`. This may reduce recognition accuracy; no audio comparison was done.

The demo also notes a 16 kHz `AudioContext` can yield silence on some 48 kHz setups; we use
`new AudioContext()` and resample after capture, which avoids that specific issue but differs
from the tested pipeline.

### 4.5 Errors are swallowed

`TinyAsrRecognizer.enqueue` does `transcribeTinyAsr(...).catch(() => '')` and returns silently
when the text is empty (copied from Bark). For TinyASR, a missing/failed model download,
missing `DecompressionStream`, WASM instantiation error or memory crash all become "no result"
with no `onerror`, no visible message, and no hint that a 30–38 MB pack may still need
downloading. A failed first-use download looks like the microphone is broken.

### 4.6 Idle release leaves `loadedFile` stale

`releaseWhenIdle` (`src/lib/workers/idleRelease.ts`) restarts the worker 5 minutes after the last
call (`client.restart('idle')`). `tinyAsr.ts` wraps the client without an `onRelease` callback,
so its module-level `loadedFile` still equals the previous pack after the worker restarts.
`prepareTinyAsr` then resolves immediately as "already loaded"; the next `transcribe` request
goes to a fresh worker whose `model` is null, so `ensureModel` silently reloads the pack from
cache with no progress UI. Bark has the same pattern (`loaded` flag never reset on idle).
Also, after a worker crash or timeout the client state is stale too.

### 4.7 Settings/storage UI is per cache bucket, not per language

`src/lib/settings/AiSettings.svelte` and `src/lib/offline/storage.ts`:

- `stored.tinyasr` reflects whether _any_ entry exists in the single `tinyasr-models-v1` cache.
  After downloading German, switching the learning language to English still shows the TinyASR
  card as downloaded/in use while the English pack is absent.
- Because `resumableDownload` writes 8 MB chunks and a size entry to the Cache API as it goes,
  an interrupted download leaves entries in the cache; after reload `stored.tinyasr` becomes
  true although no complete pack exists.
- `remove('tinyasr')` deletes the whole cache: every language pack at once. There is no
  per-language delete or size breakdown; the storage summary only shows one total.
- `tinyAsrReady(language)` in `src/lib/voice/tinyAsr.ts:28-31` is exported but unused anywhere.
- Selecting tinyasr in settings does not download; later speaking modes call
  `transcribeTinyAsr` → `prepareTinyAsr`, which downloads the current language's 30–38 MB pack
  on demand without the consent dialog that `downloadTinyAsr` shows (`confirmDownload` only
  exists in the settings button). This is inherited behaviour from Bark (`transcribeBark` →
  `prepareBark`), but TinyASR's per-language pack makes surprise downloads more likely.
- `tinyAsrDownload` progress is a single global UI state; switching language or deleting while
  a download runs can show mismatched progress; the initial `total` uses the rounded `mb`
  constant and then jumps to actual bytes reported by `resumableDownload`.
- The card's `model-facts` shows `mb(tinyAsrModel.mb)` for the currently selected learning
  language, but the "downloaded" state is global as above.

### 4.8 Fallback precedence and test coverage

`recognitionEngine` in `src/lib/voice/speechRecognition.ts`:

- If browser recognizer is missing, language is `en`, Bark is available, and TinyASR is also
  available: Bark wins (`bark` check is evaluated first), even if the learner would prefer
  TinyASR as the general local fallback. If TinyASR was explicitly chosen it wins immediately.
  This may be intended (preserve previous Bark fallback), but it is undocumented.
- Tests only cover the pure decision function (`tests/speech-recognition.test.ts`: 9 cases,
  browser/bark/tinyasr choices, fallbacks, null). There are no tests for the language→pack
  mapping, `resampleTo16k`, `gunzip`, `prepareTinyAsr` concurrency, worker protocol or recognizer.

### 4.9 Duplication and minor code-quality issues

- `TinyAsrRecognizer` is a near copy of `BarkRecognizer` (~170 lines duplicated: capture,
  segmenter wiring, enqueue, stop/abort, release), and imports `SpeechSegmenter` from
  `barkRecognizer.ts`, although that file's comments say "Bark".
- `resultOf` is duplicated in both recognizer files.
- `TinyAsrRecognizer` uses `new AudioContext()` directly rather than the app's
  `createAudioContext()` wrapper from `audioContext.ts`; copied from Bark.
- `Wasm` typing marks `tinyasr_free` optional because the demo never calls it and export
  presence was not verified; if absent, switching packs leaks old model handles in WASM memory.
- Worker code duplicates cache name string `'tinyasr-models-v1'` in `tinyAsr.worker.ts` and
  `storage.ts`; they can drift independently (same pattern as Bark).
- `messages/*.json` other locales now contain two English/German-ish machine translations at
  EOF, while their Bark strings are missing and fall back to German; inconsistent catalogs.
- Missing docs/changelog/todo updates (see §1 item 10).

---

## 5. Subagent involvement — factual record

**No subagents were spawned in this session.** The session record has zero child sessions
(`session_v2.parent_id` = this session returns none), and the 103 tool calls were only:
`shell` ×87, `edit` ×14, `execute` ×1 (`spannercg_explore`), `webfetch` ×1. There was no
`delegate_task`, `subagent`, `Agent`/`Task` call, nor any background child worktree. So there is
no observed "what subagents struggled with" to report from this task; anything claiming
otherwise would be invented. If subagent records were expected from another thread, host or
worktree, they are not attached to this session.

What did act as a proxy for an explore subagent, and struggled:

- **`spannercg_explore`** (single call): returned the wrong feature area (TTS/story voices) for
  a natural-language STT query, missed every speech-recognition file, listed unrelated blast
  radius (`ChatModelSize`, `CloudModelSettings`, etc.), and had its output truncated. See §2.1.
  Manual `grep` was faster and correct.

What a subagent would likely have struggled with if this task had been delegated (handoff
hazards, not observed failures):

- The only working browser reference was upstream raw HTML fetched with `curl`; it is not in the
  repo and not in the HF model card. A subagent without that context would likely try to use the
  HF `safetensors` checkpoints or native API instead of the WASM ABI.
- The working tree has 20 modified + untracked files from this session; any reviewer subagent
  given only a commit or branch would see none of it because nothing was committed.
- The language→pack table (which pack covers which app language, variant codes `zh-Hans`, `ar`,
  `ja`) had to be derived from the demo's `MODEL_OF`/`MODELS` arrays and HF API listings.
- The repo's locale test rule (Persian/Arabic brand in Latin) is easy to miss; the targeted STT
  test passes while the full suite fails on it.
- The environment forbids heavy parallel builds per `AGENTS.md`; a subagent running full
  `check`/`build` alongside this session could have exhausted the host's 12 GiB RAM.
- Browser/mic/WASM runtime verification was unavailable (no browser tool enabled and no
  microphone), so even a subagent could only have done static verification.

---

## 6. Harness, tooling and process pain points

- **Server restarts / Code Mode catalog churn**: multiple system updates during the session
  announced "The server restarted while you were working. Continue from where you left off
  without repeating completed work." and tool-catalog edits adding/removing namespaces
  (`t3-code-a61d8c856b618723`, `t3u-a61d8c85-factory-board`,
  `t3u-a61d8c85-slate-layout`; later `browser` became unavailable / denied by session
  permissions). One turn boundary was interrupted mid-work, requiring re-reading state. No
  work was lost, but it cost context and confidence about which tools existed.
- **Failed `edit` calls**: two edits failed with "Could not find oldString ... It must match
  exactly, including whitespace and indentation" (one on `tinyAsr.worker.ts` where the
  replacement was already applied, one attempting to rewrite `tests/speech-recognition.test.ts`).
  Workaround was writing whole files via `cat <<'TS'` shell heredocs; later `bun fmt` fixed
  indentation/format issues in the heredoc-written files.
- **Memory budget**: repo rules say check free memory and avoid full builds; I used
  `bun run check:fast` instead of full `bun run check`, skipped `bun run build` and bundle
  budget, and used `timeout` on every heavy command. As a result, worker bundling (Vite module
  worker + `new URL(..., import.meta.url)` + aliases inside worker), static asset copying and
  PWA precache of `static/tinyasr/` were never verified.
- **No browser/device tool**: session permissions deny `browser` and this host/thread has no
  preview/device tool enabled for this model; there is no way to open the app, click through
  settings, record audio, or download the model. All runtime verification gaps in §6 follow from
  this.
- **Test output truncation**: `bun --smol test | tail -15` hid which two tests failed; I had to
  rerun piping through `grep -B5 -A30 "^(fail)"` (or read the full output) to see
  `tests/locales.test.ts:60`. The full suite is fast (~3.4 s), so full rerun after fixes was
  cheap; it subsequently passed 11,147 tests across 190 files.
- **`fmt` vs `fmt:check` confusion**: `bun fmt` (with space) is the script name (`bun run fmt`)
  and also invokes the built-in formatter twice-looking output (`$ bun --smol fmt --check`
  printed twice); `fmt:check` initially failed on the new files until formatted.
- **Shell DB inspection during this write-up**: `sqlite3` CLI is not installed; I used Python's
  `sqlite3` module against the ~2.1 GB `~/.local/share/opencode/opencode.db` to verify the
  subagent count and reconstruct tool history. One broad query ran long enough to be treated as
  a background/running process; the useful queries used `substr(data, ...)`/filters. Not part of
  the product code, but it is why the factual subagent statement in §5 is trustworthy.
- **Output/tool budget**: the HF page and upstream raw HTML are large; `spannercg_explore`
  output was truncated by budget; I fetched the demo in several `sed`/`grep` slices.

---

## 7. Verification log and gaps

Commands actually run for the integration (2026-12-27 / 2026-12-30):

| Check                          | Command                                                        | Result                                                                                                        |
| ------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Fast types/Svelte              | `timeout 180 bun run check:fast`                               | ✓ No type errors in 538 files (after fixing `BlobPart` typing and test availability fixture)                  |
| Engine-choice tests            | `timeout 120 bun --smol test tests/speech-recognition.test.ts` | 9 pass, 0 fail                                                                                                |
| Full suite (before locale fix) | `timeout 180 bun --smol test`                                  | 11145 pass, **2 fail** — `tests/locales.test.ts:60` fa/ar Telegram-in-Latin for `ai_recognition_tinyasr_hint` |
| Locale tests after fix         | `timeout 120 bun --smol test tests/locales.test.ts`            | 19 pass, 0 fail                                                                                               |
| Full suite after fixes         | `timeout 180 bun --smol test`                                  | **11147 pass, 0 fail**, 1 snapshot, 106,832 expects, 190 files                                                |
| Lint                           | `timeout 120 bun --smol run lint`                              | ✓ No problems in 520 files                                                                                    |
| Format check                   | `timeout 120 bun --smol run fmt:check`                         | Initially failed on `tinyAsr.ts`, `tinyAsr.worker.ts`; after `bun --smol run fmt`: all 898 files formatted    |

Not verified:

- No full `bun run check` (only `check:fast`; full `svelte-check` skipped under host memory rules)
- No `bun run build` / `bun run budget` / PWA service-worker precache check
- No browser run: no WASM instantiation, model download, Cache API behavior, CORS/Range
  download from the app origin, Worker bundling, UI rendering, microphone permission or actual
  transcription/accuracy test
- No Safari/iOS/Telegram Mini App compatibility check for `DecompressionStream`, worker module
  support, WASM relaxed SIMD fallback
- No measurement of memory, single-thread speed, or comparison of beam=1 vs beam=4/CJK spacing
- No commit/push; changes remain uncommitted in the working tree

---

## 8. Suggested follow-ups (prioritized)

**P0 — before trusting the feature**

1. Browser smoke test in a real browser: open settings, download one pack, select TinyASR, record
   German/English/Chinese/Japanese utterances, verify final text, spacing and punctuation;
   check console for worker errors and Cache API contents.
2. Fix `tinyAsr.worker.ts` result draining: collect all `tinyasr_file_next` outputs during push
   and finish, and confirm the JSON field names (`text`, `join?`, `start`, `end`) against the
   actual WASM build.
3. Fix the concurrency paths: key `loading`/`modelLoading` by file, serialize model loads, never
   free a model while a session may use it (or mirror the demo's `models` map).
4. Exercise language switching and `DecompressionStream` availability; add capability check to
   `tinyAsrSupported()` or make failure visible via `onerror` instead of `.catch(() => '')`.

**P1 — product quality**

5. Align the audio pipeline with the reference demo: raw mic constraints, anti-aliased/3-tap
   16 kHz resampling or AudioWorklet, or measure accuracy impact before deciding.
6. Make downloads/consent/storage per language: show which pack is cached for the current
   language, expose `tinyAsrReady`, require confirmation for on-demand downloads in speaking
   modes (and show download progress/errors there), count WASM bytes in the tinyasr storage
   group, and decide whether deleting removes one or all packs.
7. Pin upstream: record the TinyASR commit SHA for the WASM binaries and a model revision or
   checksum; add a GPL-3.0-or-later notice/attribution file and update `docs/voice-engines.md`,
   the changelog (`src/lib/app/changelog.ts` / `CHANGELOG.md`) and `todo.md`.
8. Add tests for `tinyAsrModels` coverage (all 13 `Language` keys), resampler, gzip handling and
   the engine-choice fallback precedence; update translations only in base locales or have the
   13 extra hints reviewed.

**P2 — refactors/performance**

9. Extract shared mic-capture/endpointing recognizer base from `BarkRecognizer` /
   `TinyAsrRecognizer`; remove `resultOf` duplication and `barkRecognizer` coupling.
10. Decide whether to enable COOP/COEP + multithreaded WASM (if hosting allows) or document the
    single-thread performance trade-off; measure latency/CPU.
11. Run full `bun run check` and `bun run build` once host memory is available, and verify PWA
    offline caching of `static/tinyasr/` and model caches.
12. Consider using TinyASR's language identification (`tinylid`) or adjusting fallback order so
    TinyASR can be the general no-browser fallback for every language (including English) when
    that is what the learner expects.

---

## 9. Implemented painpoint fixes (2026-12-30)

The 2026-12-27 snapshot was committed as `ad21e134` and `3e4bbeee`. The follow-up pass then
addressed the P0/P1 items above, with deterministic checks instead of manual steps where possible.

### 9.1 Engine correctness

- **Early `tinyasr_file_next` pieces are no longer discarded.** A Bun probe against the real
  pinned WASM build and the `en-ru-uk.tzf.gz` + `silero_vad.onnx.gz` files showed the engine emits
  `And so my fellow Americans.` during the first 5 s push and the rest after `finish`. The worker
  now drains every piece during push and after finish into one word list via
  `voice/tinyAsrCore.ts` (`transcribeTinyAsrPcm` / `transcribeTinyAsrText`). This recovered the
  full JFK sentence the old code would have truncated.
- **JSON shape and spacing verified.** The upstream C source (`src/ffi.rs`, `src/text.rs`) confirms
  words are `{text, start, end}` plus `join: true` for Chinese characters / Khmer syllables and
  other units after the first in a word. `voice/tinyAsrText.ts` parses and joins them; tests cover
  Latin spacing, Chinese `join` (no spaces), paragraph breaks and malformed JSON.
- **Concurrency fixed.** `tinyAsr.worker.ts` serializes `load` and `transcribe` calls through an
  exclusive queue so loading another pack cannot free a model handle in use; `tinyAsr.ts` tracks
  loads per pack file (not one global promise), making concurrent language requests safe; idle
  release now resets `loadedFile` via `releaseWhenIdle(..., { onRelease })`.
- **Errors are no longer swallowed.** `LocalRecognizer` catches engine errors and emits
  `{ error: 'recognition-failed', message }` followed by `onend`; `RecognitionError` carries the
  optional message. Capability detection (`tinyAsrSupported`) now also requires
  `DecompressionStream` and `caches`, so unsupported webviews fall back to the browser instead of
  failing at load time.
- **Fallback precedence documented and changed.** Browserless fallback now prefers TinyASR (all
  app languages, 30–39 MB packs) over Bark's ~685 MB English model unless Bark was explicitly
  chosen; tests cover both cases.

### 9.2 Audio pipeline

- `TinyAsrRecognizer` asks `getUserMedia` for raw audio (`echoCancellation`, `noiseSuppression`,
  `autoGainControl` false), matching the upstream web demo's note that TinyASR was trained on raw
  audio.
- `voice/tinyAsrAudio.ts` resamples with the demo's 3-tap average (when downsampling by ≥2x) plus
  linear interpolation; tests check lengths, identity at 16 kHz and the 3-tap impulse response.
- The microphone plumbing and `SpeechSegmenter` were extracted into `voice/localRecognizer.ts` and
  `voice/speechSegmenter.ts`; `BarkRecognizer` and `TinyAsrRecognizer` are thin subclasses with no
  duplicated capture/error/stop code. (Still uses `ScriptProcessorNode`; an AudioWorklet port is a
  remaining P2 refactor.)

### 9.3 Per-language downloads, UI and storage

- `offline/resumableDownload.ts` gained `isCached(url, cacheName)`: cache-only completeness check
  without HEAD requests/network. The TinyASR settings refresh uses it per language pack + VAD
  (`tinyAsrPackCached`), so the card shows whether the current learning language's pack is
  downloaded rather than whether any pack exists.
- The card shows the learning language, the real download size including the shared VAD
  (`tinyAsrDownloadBytes`), per-language progress/error state, and correct fallback text when
  another language is cached/being downloaded.
- On-demand speaking-mode loads now go through `confirmDownload` on metered connections, using the
  same `TinyASR (Telegram)` message as the settings button; a declined consent fails cleanly with
  `recognition-failed`. Models are fetched from a pinned Hugging Face revision
  (`0b8ad96c…`), not `main`.
- `storage.ts` imports the shared `TINYASR_CACHE` constant; the service worker leaves the TinyASR
  WASM and worker out of precache (`ON_DEMAND`: `/tinyasr/` and `tinyAsr.worker-*.js`) and caches
  them when first used.

### 9.4 Pinning, notices, docs and translations

- `voice/tinyAsrFiles.ts` pins upstream commit `c2e03f26…` (API version 10, checked-in WASM
  hashes), Hugging Face revision `0b8ad96c…`, VAD hash, and lists the two WASM builds with their
  SHA-256. `voice/tinyAsrModels.ts` now carries exact pack `bytes` and `sha256` for all 8 packs /
  13 languages.
- New deterministic script `scripts/tinyasr.ts`:
  - `bun scripts/tinyasr.ts check` (or `bun run tinyasr:check`) verifies WASM hashes + validation +
    instantiation/version, mapping completeness/consistency, VAD metadata, and
    `static/tinyasr/{LICENSE.txt,README.md}` offline. Added to `package.json`'s `ci` script and a
    `tinyasr` job in `.github/workflows/ci.yml`.
  - `bun scripts/tinyasr.ts transcribe --wav FILE --language en --expect TEXT` downloads/verifies
    the pinned pack and VAD into a cache and runs the same WASM core + resampler as the worker.
    Verified on 2026-12-30 with the 11 s `jfk.wav` sample (16 kHz mono, English): exact transcript
    `And so my fellow Americans. Ask not what your country can do for you. Ask what you can do for your country.`
    (`TinyASR 10, en (en), en-ru-uk.tzf.gz`).
- Added `static/tinyasr/LICENSE.txt` (GPL-3.0-or-later from upstream) and
  `static/tinyasr/README.md` (source commit, HF revision, hashes, commands), a credits entry
  ("Spracherkennung") linking to TinyASR, docs updates to `docs/voice-engines.md` and
  `docs/offline.md`, a `CHANGELOG.md` entry under Unreleased → New → voice, and a `todo.md` item.
  The unreviewed TinyASR strings in 13 non-base locales were removed so those locales fall back to
  German like Bark does; only `de.json` and `en.json` keep the keys.
- New tests `tests/tinyasr.test.ts` (mapping, text join, resampler, both WASM builds) and
  `tests/resumable-download.test.ts` (`isCached` offline check); `tests/speech-recognition.test.ts`
  expanded to 10 cases.

### 9.5 Verification after the fixes (2026-12-30)

| Check                                                                                                                                   | Result                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `bun run tinyasr:check`                                                                                                                 | ✓ 2 WASM builds, 13 app languages, 8 packs                                                                         |
| `bun scripts/tinyasr.ts transcribe --wav jfk.wav --language en --expect …`                                                              | ✓ exact JFK transcript (first phrase included)                                                                     |
| `bun run check:fast`                                                                                                                    | ✓ No type errors in 546 files                                                                                      |
| `bun --smol test tests/tinyasr.test.ts tests/speech-recognition.test.ts tests/bark-recognizer.test.ts tests/resumable-download.test.ts` | 29 pass                                                                                                            |
| `bun --smol test` (full suite)                                                                                                          | 11,157 pass, 0 fail, 191 files                                                                                     |
| `bun --smol run lint`                                                                                                                   | ✓ No problems in 528 files                                                                                         |
| `bun --smol run fmt:check`                                                                                                              | ✓ all files formatted                                                                                              |
| `bun run build`                                                                                                                         | ✓ exit 0; built `tinyAsr.worker-*.js`, copied `static/tinyasr/`; service-worker manifest excludes it from precache |

Still open (reported honestly): no real browser/microphone UI test was possible (no browser tool
in this session); AudioWorklet migration, optional COOP/COEP + multithreaded WASM, actual browser
memory/perf measurements, and accuracy evaluation across the 13 app languages were not done. The
`stored.tinyasr` storage summary still reports one total cache group and deleting it removes all
downloaded TinyASR language packs at once; UI only distinguishes the current learning language.

---

## 10. Content-variety waves (2026-12-30): pain points

Scope: the three follow-up content waves in commits `5cf55ca2`, `f39540ba` and `d62c0b61`
(plus the CI fix `5457832c`), adding 66 English-only stories, 42 German-only stories, 158
hand-checked word-order sentences and raising the generated sentence pool from 18 to 28. The
corpus is now `germanStories.ts` (21,973 lines, 175 entries), `englishStories.ts` (8,359 lines,
66 entries), `stories.ts` (6,752 lines) and `sentenceBuilder.ts` (1,976 lines); counts at the end
of the third wave were 105 English stories (16–19 per level) and 217 German stories (25–44 per
level).

### 10.1 Hand-authoring giant TypeScript corpus files is error-prone

Writing 30–60 story objects and dozens of curated sentences as one large TypeScript edit each
repeatedly produced defects that only showed up on a later read, grep, test or build:

- `germanStories.ts` `b1-german-fahrradspur` was committed into the working file with invalid calls
  `englishErrorHack()` and `englishQuestionHack()` left in from drafting; caught by inspection and
  replaced manually.
- `germanStories.ts` `b1-german-altstadt` had `englishHack()` as a question option and
  `'Sie schließen die Altstadt bürgend?'`; caught by grep and fixed.
- `germanStories.ts` `a1-german-teich` was initially written with an incomplete beat and malformed
  `german('Kann ich helfen?']`; repaired only after printing the tail of the file.
- `germanStories.ts` `c1-german-denkmal` had `german('Einen Zug']` (missing `)`); fixed after a
  grep/test pass.
- `englishStories.ts` `a2-english-storm-market` was given `languages: ['de']` by mistake; noticed
  while reviewing the edit and fixed before tests.
- Smaller correctness/idiom/logic defects found during self-review: `Die Kuchen dose` (split word),
  `Lemonade` instead of `Limonade` in a German story, `Gebärden Sprache` instead of
  `Gebärdensprache`, `fur fair` instead of `funfair`, `big wave jumps over the beach` (a wave
  rolls onto the beach), `The room becomes quiet` in a park story, `Hallo` in two English stories,
  a postcard story whose "wrong town" logic did not match the address (rewritten to
  Newquay Road vs Newquay Lane), a class-trip beat where the teacher asked for a suitcase that was
  already present, `Frau Yilmaz' Küche` / `Herr Hansen` register slips, and a German story naming
  the cat `Müşteri` ("customer") which was changed to `Pamuk`.

There is no pre-write content linter. `svelte-check` catches syntax/type errors only after the
whole edit is written, and tests catch only the invariants they encode. A deterministic snippet
generator or a smaller content AST/JSON authoring format would avoid a class of these slips.

### 10.2 German vocabulary leaked into English-only stories (open defect)

The story-corpus subagent found that `englishStories.ts` contains **79 lines with `\bOma\b`** in
English prose, questions and reply options, even though `characterNames.oma.en` is `"Grandma"`.
Examples:

- `a1-english-pancakes` line 38: `I can borrow two eggs from Oma next door.` and an answer option
  `From Oma next door`.
- `a1-english-library-card` line 124 onward: `Kim and Oma walk into the city library... Oma wants a
big book... Oma, do you have a library card?`
- Many of the other 77 occurrences are in the same pattern (narration, dialogue, prompts, options
  and questions).

This is a real user-visible flaw: English learners read a German kinship term, and it contradicts
the localised character name used elsewhere in the app. A grep of `stories.ts` found no
`en: ... Oma` in the base multilingual translations (`grep -c` = 0), so the immediate problem is
in the new English-only corpus. Related risks in the same design: both `german()` and `english()`
fill **every** `playableLanguages` slot with the same text, so a language leak in one helper
automatically propagates to all language slots; the German helper's `Story.languages: ['de']`
filter only protects learners if it is set correctly. The current tests do not check
language-leakage, which is why this passed three commits and the full suite.

### 10.3 Localisation, CEFR level and semantic checks remain manual

- `tests/german-stories.test.ts` only validated German-only stories; `tests/english-stories.test.ts`
  was added during this work for English-only stories. Neither checks that the language of the
  prose matches `story.languages`.
- `scripts/content-qa.ts` originally iterated only `germanStories`; it now iterates all `stories`,
  but still checks only empty text, doubled spaces, option uniqueness, end punctuation and duplicate
  ids, not CEFR vocabulary ranges, grammar, translation parity, or content facts.
- The corpus tests enforce structural invariants (unique titles/ids/openings, replies addressed
  to the previous speaker, cast membership, at least 10 beats, level prefix) but not that texts are
  about their title, that questions have exactly one right answer, or that English translations are
  not identical to German for a nontrivial string (the subagent's translation scan flagged many
  base-story values equal to German — some are intentional names/placeholders such as "Tom", but a
  real review still has to separate those from mistakes).
- Curated word-order sentence tests check that all alternative answers use exactly the same token
  multiset and follow mechanical German/English invariants. They do not prove that every listed
  order is idiomatic or that the sentence is semantically natural at its level. The 158 new
  hand-checked sentences therefore rely on author proofreading; examples that deserve a native
  reviewer pass include the fronted-object alternatives and the ambiguous relative-clause
  alternative considered and deliberately left as a single answer.
- The generated pool has deterministic seeded output; raising its target from 18 to 24 to 28
  preserves the earlier generated sequence but only while the lexicon and generator loop stay
  unchanged. Any future lexicon edits will reshape review keys, so changes need a migration check.

### 10.4 Adding a new story corpus file has hidden integration requirements

`englishStories.ts` had to be wired into:

- `src/lib/story/stories.ts` (import and spread)
- `vite.config.ts` `levelSlicePlugin([...])` file list — otherwise `?level=` build-time slicing
  silently ignores the new corpus
- `tests/level-slice.test.ts` corpus list and filter (`stories.filter(... !englishStories.includes)`)
- `scripts/content-qa.ts` import/loop
- `tests/english-stories.test.ts` and the changelog

Forgetting any one of these can pass unit tests locally while shipping a wrong bundle or missing
level slices. A registry or helper that derives the corpus list from one source would remove this
repetition.

### 10.5 Build/test/CI friction uncovered by the content waves

- **CI failed on fresh checkouts** for `check` and `test` because `src/lib/paraglide` is gitignored
  and only generated by the Vite plugin during dev/build. Local working trees had it because
  `paraglide-js compile` had been run manually, masking the failure (CI logs showed 14 TS2307
  errors plus test import errors: `Cannot find module '../paraglide/runtime.js'`, including from
  `src/lib/voice/tinyAsr.ts` and `src/lib/i18n/messages.ts`). Fixed in `5457832c` by adding
  `messages:compile` and prepending it to `check`, `check:fast` and `test`, plus a `tinyasr` CI
  job; local checks then run the compile every time.
- **Host memory pressure**: available RAM dropped to ~2.2–3.2 GiB during the later work while
  unrelated host services (Spanner, OpenCode, headless Chrome, MCP nodes) were active. A full
  `bun run check` was terminated by SIGTERM (the first part reported no type errors; the
  `svelte-check` step was killed); `bun run build` was not run at all in the last two turns.
  Verification relied on `check:fast` (type-only svelte-check), `lint`, `fmt:check`, `qa:content`
  and the full `bun run test` (11,165 pass). Production build/level-slice integration with the
  new English corpus file is therefore only proven by the `level-slice` unit test and CI, not by a
  local `vite build` in these turns. AGENTS.md's "do not start another heavy job under ~4 GiB
  available" rule was the deciding constraint.
- **Lint catches only lint rules**: a `no-useless-escape` warning for `\"Anna M.\"` inside a
  single-quoted TypeScript string in `englishStories.ts` appeared only when running `lint`, not
  from the formatter/type check; fixed by using plain quotes.
- **Concurrent repo activity**: while these commits were made, another session committed
  `8644be9a docs(painpoints): Remove local checkout path from the TinyASR report` on `main` between
  our commits. Always fetch/check status before committing; local `main` was clean and push
  fast-forwarded after the other commit.
- **Changelog drift**: each wave updated the same "stories" bullets ("at least ten" -> "fourteen"
  -> "sixteen", "18" -> "30" -> "42" new German stories) because counts kept changing; a final
  pass must reconcile the numbers or the changelog becomes inaccurate.

### 10.6 Process pain: repeated "more variety" waves with no spec or measurement script

The user asked "give a whole lot more variety in German and English stories and formable
sentences" repeatedly, with no target counts, themes or acceptance criteria beyond
"super creative, correct and indepth". Each wave repeated corpus counting, file reading, manual
authoring, proofreading, formatting, testing and changelog edits. We had no committed script
that answers "which themes/scenes/levels/cast are underrepresented, which new sentences repeat
old patterns, and how many unique stories exist per level" before writing; the counts were
computed ad hoc with one-off `bun -e` commands. A deterministic `scripts/content-stats.ts` and a
pre-authoring checklist would make the next content wave faster and safer.

---

## 11. Deep research subagents: what they struggled with (observed 2026-12-30, 07:47–07:56 UTC)

### 11.1 Setup and delivery failure

Three general-purpose subagents were spawned in parallel for the deep-research project
`research/Content and speech review/`:

| Batch                     | Session                          | Observed activity at write-up time (07:53–07:56 UTC)                                                 |
| ------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Story corpus audit        | `ses_d3a14a788ffeU54Dlj3R4bz32N` | 41 tool calls, still reasoning/reviewing at 07:55, **no findings file written**                      |
| Sentence builder audit    | `ses_d3a14a787ffeE6WPfHwCF5ym6N` | 28 tool calls, still reading `vocabulary.ts`/grammar metadata at 07:53, **no findings file written** |
| Speech recognition review | `ses_d3a14a781ffeflmrfuwR6ClRT2` | 62 tool calls, still reviewing mode error handlers/upstream at 07:54, **no findings file written**   |

`research/Content and speech review/findings/` contained only `.gitkeep` throughout. Every prompt
explicitly said "Write the file early and update as you go so partial work survives", yet all
three subagents deferred writing their output markdown until late exploration was complete. If a
child had been cancelled or the parent context compacted, none of the research would have
survived in files. The parent received no completed `<background-result>` before the user asked
for this painpoints document, so this section records only mid-flight, directly observed
behaviour, not their final conclusions.

### 11.2 Story-corpus subagent struggles

- The corpus is huge (21,973 + 8,359 + 6,752 lines) and spread across three files with helpers;
  the subagent spent dozens of calls reading tests, README, files, grepping `CHANGELOG.md` and
  language metadata, and running `qa:content`.
- It wrote temporary analysis scripts under `/tmp/opencode`; one failed with
  `error: Module not found "/tmp/opencode/dump-stories.ts"` because the script file had not
  survived or was written at another path, forcing a retry. It also produced a 4,831-line dump to
  `/tmp/opencode/recent-en.txt` to make the recent stories readable.
- It wrote and ran translation-consistency scanners over the base 7-language stories and got very
  noisy output: identical-to-German values are everywhere because names/placeholders such as
  `Tom` are identical by design. Distinguishing real translation gaps from intentional
  same-name values required extra filter logic.
- It did find the concrete `Oma` leakage in `englishStories.ts` (79 lines), and was still checking
  whether base multilingual English uses `Oma` (a grep found 0 `en: .*Oma` in `stories.ts`), plus
  whether "Grandpa"/"Grandma" vs "Oma"/"Opa" was consistent with `characterNames`.

### 11.3 Sentence-builder subagent struggles

- `spannercg_explore` returned only one file (`sentenceBuilder.ts`, 41 symbols); the subagent
  still had to read the 1,976-line file in 700-line chunks plus `cases.ts`, `round.ts`,
  `content-qa.ts`, `package.json`, `vocabulary.ts`, tests and `src/routes/grammar/+page.svelte`.
- Its first test run was healthy (`47 pass, 0 fail, 6402 expect()`), but that did not answer the
  real question (whether generated and curated sentences are grammatical/idiomatic at every
  level), so it continued investigating `wordMetadata`/`warmLanguage` loading and the generated
  metadata proxy. That is slow reasoning-heavy work with little automated support.
- No findings file was written by 07:53; the batch had not yet moved from exploration to
  synthesis.

### 11.4 Speech-recognition subagent struggles

- It read ~60 tool calls worth of local files (`painpoints.md`, `docs/voice-engines.md`,
  `tinyAsr*.ts`, `localRecognizer`, `speechRecognition`, `bark`, `scripts/tinyasr.ts`, tests, CI,
  settings, storage, service worker, `vite.config.ts`) and reused cached upstream copies in
  `/tmp/opencode/tinyasr` (`include_tinyasr.h`, `src_ffi.rs`, `web/build.sh`, `web/index.html`).
- A search for downloaded model caches (`find ~/.cache/words-sv ... /tmp ...`) returned exit code
  2 with no output; the subagent had to rely on source inspection and the pinned script instead
  of reproducing a browser/local model load.
- It kept finding open concerns beyond the already-fixed painpoints (e.g. first-use download
  surprise on Wi-Fi, mode error handling, whether all fixes were genuinely verified in a browser)
  and was still reasoning at 07:54, with no findings file.

### 11.5 Shared subagent/tooling friction

- **No synchronous wait for native subagents**: `subagent` returns immediately and results arrive
  only when a child goes idle. While the children were working, the user asked for a painpoints
  document; the parent could not wait for or retrieve their findings synchronously. The parent
  had to inspect the OpenCode SQLite DB read-only (`sqlite3` CLI is not installed; Python
  `sqlite3` had to be used against the ~2.1 GB `opencode.db`; a first query re-used one cursor for
  nested queries and only printed one of three children, then had to be fixed with fetchall).
- **Subagents start with zero shared context**: each needed a long prompt restating repo paths,
  goals and rules; all three still re-read the same README/profile/config and repo files,
  duplicating work and burning 28–62 tool calls each. None had produced a durable artifact after
  7–8 minutes.
- **The deep-research kit's default scaffold fights a software audit**: `research_kit.py init`
  created a candidate-review schema (`verdicts: match|partial|excluded|no`, `required_fields:
name, verdict, verdict_note, criteria, sources`) and an empty entities/places/records pipeline.
  A code/content audit is not a batch of candidate records, so the subagents were told to write
  Markdown notes; those do not feed `research_kit.py merge/check` without conversion. It also
  left a `manual-todo.md.lock` file and placed the project under `research/` instead of the
  skill's documented `research_notes/<title>/` layout; the final report still has to be written
  manually into `reports/`.
- **Scope ambiguity**: the earlier user answer "All of these" referred to four research scopes
  (on-device STT options, TinyASR audit, expanding `painpoints.md`, subagent history), but the
  thread then pivoted to three content-variety waves. When "research deeply using subagents"
  came again, the parent bundled content + speech review into one project without a clarifying
  question. If the user expected only the earlier four scopes or only content pedagogy, some
  batch work is misallocated.
- **Resource contention**: subagents launched while available host RAM was only ~2.3 GiB (Spanner,
  OpenCode, headless Chrome, MCP nodes running). They were told to be read-only, but read/test
  commands compete for the same constrained 9–13 GiB host; a full build was already off limits.

### 11.6 Suggestions for the next research pass

1. Make the findings file path the **first tool action** for every subagent and require an
   initial stub with the methodology/stats headings before reading code.
2. Give each subagent a bounded slice: e.g. one level or one corpus file per batch, with the count
   script/output handed to it; don't assign "whole corpus + pedagogy + web comparison" in one
   batch.
3. Provide a simple Markdown/JSON template and a single output folder; skip the candidate-registry
   `research_kit.py` config for code/content reviews or add a software-review schema.
4. Prefer synchronous delegation (`delegate_task mode: wait` within its 45 s limit or wait for
   background-result delivery) when the parent will need to synthesize immediately; otherwise tell
   the user the research is running and do not ask for a synthesis doc until results arrive.
5. For content validation, add a real language-leak test (no German kinship/common words in
   English-only prose unless allowlisted, and vice versa), a translation-parity report that
   distinguishes intentional names, a CEFR vocabulary check, and a semantic/native review sample
   for curated sentences.

---

## 12. Open items from this pass (not fixed while documenting)

| Priority | Item                                                                                                                                                                                                                  | Evidence / location                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| P0       | Replace `Oma` with English equivalent (`Grandma` or a renamed character) in `englishStories.ts` (79 lines) and add a language-leak regression test                                                                    | `src/lib/story/englishStories.ts` lines e.g. 38, 100, 124, 127, 188; `tests/english-stories.test.ts` has no leak check |
| P1       | Collect the three subagent findings files (currently missing at write-up time), synthesize `reports/2026-12-30-content-and-speech-review.md`, fill `data/research-ledger.jsonl` and reconcile project `painpoints.md` | `research/Content and speech review/findings/` only `.gitkeep`; child sessions listed in §11.1                         |
| P1       | Run full `bun run check` and `bun run build` when host memory allows; validate level slicing of `englishStories.ts` in production build and confirm CI green after `messages:compile` fix                             | available RAM was ~2.2–3.2 GiB; `check` was SIGTERM-killed; build skipped                                              |
| P1       | Add deterministic `scripts/content-stats.ts` (per-level story/sentence counts, themes/scenes/cast, leak candidates) and language-leak checks to `qa:content`/tests                                                    | §10.2–10.3, §10.6                                                                                                      |
| P2       | Reconcile the root content files' size by splitting per level/corpus or adding a data-driven generator; remove `research/Content and speech review/manual-todo.md.lock` and align research folder layout              | `germanStories.ts` 21,973 lines; `englishStories.ts` 8,359 lines; kit scaffold under `research/`                       |

---

## 13. Implemented painpoint fixes (content and subagents follow-up, 2026-12-30)

### 13.1 Language leak fixed and made deterministic

- Replaced all 83 occurrences of `Oma` in `src/lib/story/englishStories.ts` with `Grandma`; also
  replaced the animal sounds `Miau` -> `Meow` and `Muh` -> `Moo` in English-only stories. Base
  multilingual stories were already clean.
- Added `src/lib/story/languageLeak.ts` (`findLanguageLeaks(stories)`). It scans only the language
  slots a story is actually offered in (so `german()`/`english()` copies of other slots do not
  produce false positives) for German leak words in English texts and English leak words in
  German texts.
- Hooked the check into `scripts/content-qa.ts` as an error (`story:<id>:<field>: wrong-language
word ...`), so `bun run qa:content` and CI fail if a leak returns.
- Added `tests/content-language.test.ts`: full corpus has zero leaks, a synthetic `Oma` leak is
  caught with story/field/term, language-limited stories do not scan irrelevant slots, and every
  English-only story has `languages: ['en']`.

### 13.2 Deterministic content statistics script

- Added `scripts/content-stats.ts` and package script `bun run content:stats` (`--json` for
  machines). It reports, deterministically:
  - story totals by language and level, split between multilingual, German-only and English-only;
  - story beat-count min/max/total, scene and cast distributions, question/reply counts;
  - curated vs pool sentence counts by language/level;
  - duplicate titles per language;
  - full language-leak listing.
- First run exposed further open data quality issues (documented, not silently fixed): some base
  multilingual stories have only 3–5 beats (the existing tests only enforce ≥10 beats for the
  new German/English-only corpora); pre-existing duplicate titles across the corpus are
  `Verspätung` ×2, `Der erste Arbeitstag` ×2, `Beim Arzt` ×2, `Es lohnt sich` ×2. These are now
  measurable in one command before the next content wave.

### 13.3 Verification and remaining work

- Checks after the fixes: `bun run check:fast` (0 errors), `bun run lint` (0 problems),
  `bun run fmt:check` (all formatted), `bun run qa:content` (0 errors, 13 pre-existing vocabulary
  warnings), `bun run content:stats` (leaks 0), full `bun run test` **11,169 pass, 0 fail across
  193 files**.
- Still open from §12: the three subagent findings files had still not been written at last
  inspection (`research/Content and speech review/findings/` only `.gitkeep`); the final research
  report and ledger stay pending until they deliver. Full `bun run check`/`bun run build` remain
  unrun locally because available host RAM stayed below the ~4 GiB threshold (~2.8 GiB), so CI's
  fresh-checkout `check`, `test`, `tinyasr` and `build` jobs are the remaining validation of the
  CI fix and `englishStories` level-slice bundling. Corpus files remain large (`germanStories.ts`
  ~22k lines, `englishStories.ts` ~8.4k lines); a split per level/corpus or generator remains a
  P2 refactor. The `research/` scaffold is still untracked and its lock file can be removed once
  research completes.

---

## 14. Deep-research results and corrections (2026-12-30)

Three retried subagents completed their research batches and wrote findings under
`research/Content and speech review/findings/`. The synthesis is in
`reports/2026-12-30-content-and-speech-review.md`.

### 14.1 Erratum: TinyASR licence is Apache-2.0

Earlier entries in this file (§1 item 8, §3.1, §3.5, §9.4, §12) claimed TinyASR and its model
packs were GPL-3.0-or-later. Upstream TinyASR relicensed to **Apache-2.0** on 2026-12-29; the
pinned commit `c2e03f26` and HF revision `0b8ad96c` are Apache-2.0, and `static/tinyasr/LICENSE.txt`
is the Apache License 2.0 text. The GPL claims were corrected in `src/lib/voice/tinyAsrFiles.ts`,
`src/lib/voice/tinyAsrModels.ts`, `docs/voice-engines.md`, `static/tinyasr/README.md`,
`src/routes/credits/+page.svelte` and `todo.md`; attribution notes for Silero VAD (MIT) and YODAS
v3 training data (CC BY 3.0) were added, and `scripts/tinyasr.ts check` now verifies the Apache
header and rejects contradictory GPL-3.0-or-later claims in the TinyASR notice files. The
historical text above is kept as a record of what was believed at the time.

### 14.2 Other verified findings and corrections

- **Sentence builder (P0):** the English C1 curated sentence
  `Not only citizens but also the administration demand more transparency.` was ungrammatical
  (nearest subject singular); corrected to `demands`. The paired German sentence was corrected
  from `fordern` to `fordert`; regression assertions were added in
  `tests/content-language.test.ts`.
- **Sentence builder (P1):** generated pools use only an A1/A2 lexicon (34 nouns, 19 verbs, 24
  adjectives, 4 modals; zero B1+ items), so C1/C2 generated items are elementary; mechanical
  `weil` frames produce implausible "happy because" sentences and structure sampling is skewed;
  curated spillover yields 124 German / 82 English cross-level duplicate IDs. Tests only validate
  conjugation/agreement on the A2 pool and `qa:content` does not inspect generated pools.
- **Story corpus (P0/P1):** 29 of 42 base stories have 3–5 beats and escape the existing length
  and filler tests (which only cover `germanStories`/`englishStories`); four duplicate German
  titles cross base/file boundaries; three base stories marked `languages: ["de"]` are labeled
  multilingual by `content-stats` and still carry German `title.en`; English is 105 stories vs 217
  German and lacks 12 scenes and 17 cast ids. These are open for the next content wave.
- **Speech recognition (P0/P1):** all functional §9 fixes are present and pass targeted checks,
  but no real browser/microphone E2E test exists; single-thread `beam=1` performance/memory is
  unmeasured; first-use speaking-mode download lacks progress/explicit consent on Wi-Fi; worker
  crash/timeout can leave `loadedFile` stale; `LocalRecognizer.fail()` does not cancel queued
  utterances and `abort()` does not cancel in-flight transcription; mode UIs discard
  `RecognitionError.message`; language variant choices remain static; runtime downloads are not
  SHA-verified.
- **Alternatives:** TinyASR remains the best fit for all 13 app languages at 30–39 MB per pack;
  Whisper via existing transformers.js and sherpa-onnx are the best benchmark candidates;
  Moonshine verified models are English-only (legacy multilingual models have a non-commercial
  licence carve-out); Parakeet TDT 0.6B is much larger and misses Arabic/Farsi/Japanese/Chinese;
  Vosk is older with per-model licences. No switch is justified before a measured benchmark.

---

## 15. Implemented fixes after the deep review (2026-12-30)

Three implementation subagents worked on disjoint files (story corpus, sentence builder, speech
recognition); the main agent integrated and reviewed their changes, added the previous-round
avoidance tweak, updated docs/changelog and ran the checks below.

### 15.1 Story corpus

- Fixed the audit's concrete errors: `Hinter der Garage` (`b1-german-garten-nachbarn`), `Was machen
die Fischerboote?` (`c2-german-letzte-faehre`), the `müde und wacher` sentence
  (`b2-german-schule-glocken`), the learner meta-narration in `a1-english-library-card`, Ali's
  third-person self-reference in `b2-english-night-market`, the theatre-umbrella motif in
  `a1-german-regenschirm`, and additional logic/grammar issues in `germanStories.ts` /
  `englishStories.ts`.
- Renamed duplicate German titles: `a1-buerostart` (`Toms erster Tag im Büro`), `a1-doctor` (`Tom
ist krank`), `b2-german-theaterprobe` (`Theater in der Bäckerei`), `c1-delay` (`Neunzig
Minuten`), `c2-lohnen` (`Der Stand des Projekts`, translated). De-only base stories got real
  English titles (`In the beer garden`, `Ninety minutes late`, `People on the tracks`).
- Added `legacyShortBaseStoryIds` (exact 29 legacy short base stories) and corpus-wide guards:
  new `tests/story-corpus.test.ts` enforces the 10-beat minimum outside the allowlist, unique
  de/en titles, cast/reply/option/prompt invariants, filler rejection outside the allowlist and no
  learner meta-narration; `scripts/content-qa.ts` gained the same corpus-wide errors plus
  per-language beat text/option checks; `scripts/content-stats.ts` now labels base stories
  correctly, splits base availability, reports legacy-short counts/ids and duplicate titles per
  language.
- Still open: the 29 legacy short base stories are guarded but not rewritten; the three de-only
  base stories keep German in non-English slots (hidden by `languages: ['de']`); English parity,
  missing scenes/casts, level-fit progression, template repetition and six languages without
  stories remain content-wave work.

### 15.2 Sentence builder

- `weil` frames keep the full subject noun phrase (adjective included) in German and English.
- Semantic fixes: `need`/`find` exclude modal, `lose` (`unwelcome`) is excluded from modal and
  `weil`, `weil` uses a `happyCause` allowlist, dative requires a recipient. Tests ban the audited
  nonsense combinations across every default pool.
- Removed German negation-with-time and end-position dative-with-time generated orders; added
  valid fronted alternatives to curated answers (including `Mit dem Hund gehen wir heute
spazieren.` and the other audited orders).
- Pools stop generating at C1/C2 (curated only) and cap generation at B1 (16) / B2 (12), with
  balanced structure quotas and current-level curated only (no spillover duplicate IDs). Default
  pool sizes are now de 46/51/40/42/29/29, en 47/45/32/27/15/15. New `tests/sentence-pools.test.ts`
  covers size/IDs, quotas, stability, token multiplicity, comma placement, semantic bans, awkward
  orders and curated completeness.
- Multi-digit keyboard tile numbers work with timeout/Enter commit (`orderKeyboardStep`/
  `orderKeyboardCommit`, grammar page, pending hint); tests cover up to 17 tiles. Additionally
  `pickRandomSection` now avoids the previous fresh round's keys when enough alternatives exist
  (test in `tests/grammar-round.test.ts`).
- Still open: generated pools remain A1/A2-only (no B1-C2 lexicon); some valid lexical combinations
  may need native-speaker review; multi-digit/Enter hint localization is not added; English
  high-level curated sets were not expanded.

### 15.3 Speech recognition

- `LocalRecognizer.fail()` cancels the session, drops queued utterances, suppresses late
  results/errors/end and reports error/end once; `abort()` ignores in-flight success/failure
  (`tests/bark-recognizer.test.ts`).
- Worker restarts (crash, timeout, unload, idle release) reset `loadedFile`/`loads` via
  `onRestart`; load (180 s) and transcribe (60 s) timeouts; SIMD128 probe; PCM copy transferred to
  worker; progress forwarded (`tests/tinyasr.test.ts` fake-timer/fake-port tests).
- Runtime downloads (WASM, VAD, model packs) are SHA-256 verified against pinned values; damaged
  cache entries are forgotten; packs are validated by file metadata and language list before use;
  `tinyAsrCore.ts` checks zero allocations, bounds NUL scans and frees buffers in `finally`.
- First use in speaking modes asks for confirmation even on Wi-Fi (`{ always: true }`) with
  cached-aware missing bytes; settings uses missing bytes and avoids double prompting. Error
  messages (download declined, timeout, other engine errors) surface in Speaking, Shadowing,
  Pronunciation, Conversation and the mock speaking test; new de/en message keys added.
- Still open: no real browser/microphone E2E or mobile performance/memory/accuracy measurements;
  speaking modes do not render an inline download progress bar (settings does); no automatic
  fallback to browser recognition if TinyASR init fails; per-language storage deletion remains
  whole-cache; Bark chosen for non-English still falls back to browser; language variants/pack
  choice remain static. `docs/voice-engines.md` was updated to match the new behavior.

### 15.4 Verification

- `bun --smol run check:fast`: 0 errors (553 files).
- `bun --smol run lint`: 0 problems (535 files).
- `bun --smol run fmt:check`: all 929 files formatted.
- `bun --smol run qa:content`: 0 errors, 13 pre-existing vocabulary warnings.
- `bun --smol run tinyasr:check`: OK (2 WASM builds, 13 app languages, 8 packs).
- `bun --smol run test`: **11,209 pass, 0 fail** across 195 files.
- `bun --smol scripts/content-stats.ts`: 0 duplicate titles (de/en), 0 language leaks, 29 legacy
  short base stories; updated pool sizes above.
- Full `bun run check` / `bun run build` were not run locally because available host RAM stayed
  around 1.4 GiB (below the ~4 GiB rule); CI remains the build check.

---

## 16. Follow-up investigation and fixes after the review (2026-12-30)

The user asked where the earlier subagents stopped finding results and to fix the remaining pain
points. Investigation found both process and code gaps, planned in
`reports/2026-12-30-followup-implementation-plan.md` and closed as follows:

- **Process artifacts:** the project scaffold's `data/research-ledger.jsonl` was empty,
  `manual-todo.md` said "none" everywhere, and its `painpoints.md` was a blank template. All three
  are now populated with the actual audit/probe ledger, open validation targets and subagent
  pain points; the project README records delivery status.
- **Sentence builder:** fixed the five flagged curated copy errors plus the `Wer auch immer ... er
irrt sich` construction; aligned lexicon levels with the vocabulary packs and added
  `Regenschirm` to `de.a2`/catalog; enabled English `want to`/`would like to` modals and English
  dative+time sentences; added 4 A2, 8 B1, 9 B2, 11 C1 and 12 C2 English curated sentences
  (English curated counts now 19/21/24/24/26/27); extended `content-qa` to audit generated pools
  (unique IDs across levels, token equality, answer matching, semantic bans, quotas, curated
  completeness) and corrected the "every correct order" comments.
- **Story content and curriculum:** resolved the Kumar/`{name}` collision by removing `{name}`
  placeholders from the 20 Kumar stories and moving question lines away from Kumar where needed
  (corpus test added); hardened `languageLeak.ts` to case-insensitive matching with broader terms;
  expanded `de.c2.json` from 3 to 79 entries (76 new nouns/verbs/adjectives/adverbs, catalog
  updated); added six original English reading texts (A1-C2, varied genres/questions/key words);
  added word/question/reading-text statistics and duplicate-prompt reporting to `content-stats`
  and duplicate-prompt warnings to `content-qa`; wrapped the consecutive banker lines in
  `b1-banker` with narration. In the final cleanup pass, **retired the 29 legacy short base filler
  stories** from the catalog (allowlist removed; every remaining story has >=10 beats), added six
  English-only stories with varied genres and question counts, fixed all 13 vocabulary definitions
  and 22 duplicate prompts, and replaced the flagged absurd reply options with plausible wrong
  answers, so `qa:content` is 0 errors / 0 warnings. Corpus: 260 stories (188 German, 82 English).
- **Speech residuals:** corrected `Zapformer` -> `Zipformer`; extended `tinyasr:check` to assert
  the Apache-2.0 + Silero VAD MIT + YODAS v3 CC BY 3.0 attribution phrases in README/credits/docs;
  `confirmDownload({ always: true })` now asks for each new TinyASR pack instead of reusing the
  session-wide approval; choosing Bark for a non-English language now prefers on-device TinyASR
  before the browser; added per-language TinyASR storage helpers (`tinyAsrLanguageBytes`,
  `deleteTinyAsrLanguage`) with tests and a settings card list that deletes each cached pack
  separately; added live TinyASR download progress in all five speaking modes via
  `tinyAsrProgress.svelte.ts` / `SpeechModelProgress.svelte`. TinyASR init failure stays visible
  and does not silently switch to the cloud-capable browser recognizer (documented decision).
- **Verification:** `check:fast` 0 errors (554 files), `lint` 0 problems (536 files), `fmt:check`
  all 932 files, `qa:content` **0 errors, 0 warnings**, `tinyasr:check` OK, full `bun --smol run test`
  **11,293 pass / 0 fail across 195 files**, and `content-stats` shows 0 duplicate titles, 0 language
  leaks, 0 duplicate prompts, 1 reading text per language and level, 260 stories (188 German, 82
  English). Full `bun run check`/`bun run build` and real browser/microphone tests remain blocked by
  host memory (~1.8 GiB available, below the ~4 GiB rule) and the lack of a live microphone/device
  session.
