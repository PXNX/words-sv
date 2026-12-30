# Voice engines

All speech goes through `src/lib/story/naturalVoices.svelte.ts` (`synthesizeNatural`, `playNatural`).
The settings' "Story voices" choice (`settings.voiceQuality`) picks an engine from
`src/lib/voice/engines.ts`; `engineFor()` falls back to Piper where the chosen engine cannot speak
the language, the device lacks WebGPU, or the browser has no voices of its own (`standard`, see
`src/lib/voice/browserVoices.ts` — Telegram's Mini App webviews list none). Every heavy engine runs in its own worker, behind a
foreground-first queue (`src/lib/audio/priorityQueue.ts`), so a line the open mode needs is never
stuck behind background rendering (word bank, listening stories).

| Engine        | Where it runs                                                  | Languages          | Download (WebGPU / WASM)      | Voices                                                      |
| ------------- | -------------------------------------------------------------- | ------------------ | ----------------------------- | ----------------------------------------------------------- |
| `standard`    | browser `speechSynthesis`                                      | all                | none                          | the device's (Piper speaks where the browser has no voices) |
| `natural`     | Piper, `static/voices/piper-worker.js`                         | all                | ~30–120 MB per language       | several per language                                        |
| `recorded`    | pre-recorded MP3s (`english`, `words-*`, Kartoffel) + Piper    | all                | ~90 MB once                   | the banks'                                                  |
| `supertonic`  | Supertonic 2, `voice/supertonic.worker.ts`                     | en, es, pt, fr     | ~260 MB                       | 5 female, 5 male                                            |
| `supertonic3` | Supertonic 3, the same worker                                  | all (31 languages) | ~205 / ~210 MB                | 5 female, 5 male                                            |
| `kokoro`      | Kokoro-82M, `voice/styleTts.worker.ts`                         | en                 | ~330 / ~95 MB                 | 15 female, 13 male (American and British)                   |
| `kitten`      | Kitten TTS nano 0.1, the same worker                           | en                 | ~25 MB (WASM only)            | 4 female, 4 male                                            |
| `woof`        | Underdog Woof, `voice/woof.worker.ts`                          | en                 | ~232 MB                       | 2 (Juno, Mira)                                              |
| `kartoffel`   | pre-recorded MP3s, `static/voices/kartoffel-<version>/`        | de                 | ~60 MB once (version + words) | 73 German voices (the bank casts one per character)         |
| `edge`        | Microsoft Azure Speech (network, learner's own key and region) | all                | none                          | the service's                                               |

The model engines all run on the transformers.js already in the app (4.3.2), on WebGPU where the
browser hands out an adapter and on WebAssembly otherwise; none of them needs WebGPU, so none falls
back for lack of it. The ONNX runtime under them is shaken at build time
(`scripts/shake-ai-wasm.ts`): only the WebAssembly the recorded voice models executed is kept,
about 60 % less to download and compile, served from `/ort/`. A WebGPU session - which runs code
the recording never covered - or a model the recording missed loads the full runtime instead, and
the voice clients restart their worker once with it if the shaken one fails
(`voice/onnxRuntime.ts`). Each engine was checked end to end with that transformers.js and the
same calls as its worker (on the CPU backend), with Whisper transcribing the output:

- **Supertonic 3** (`open-world-group/Supertonic-3-ONNX`, OpenRAIL-M like Supertonic 2): a
  repackaging of Supertone's archived release into the three-graph layout transformers.js expects,
  weights unchanged. float16 on WebGPU, a q8 denoiser with float32 encoder and vocoder on WASM (the
  card's recommendation; a q8 vocoder is unintelligible). German, Italian, Ukrainian and English
  lines came out right, about 1 s per line on a CPU.
- **Kokoro-82M** (`onnx-community/Kokoro-82M-v1.0-ONNX`, Apache 2.0): the model behind the official
  kokoro-js and the Kokoro WebGPU demo. float32 on WebGPU (as the demo), q8 on WASM. English only:
  its Spanish, French, Italian and Portuguese voices need a phonemizer for those languages, and the
  browser build of eSpeak (`phonemizer`) has only English.
- **Kitten TTS nano 0.1** (`onnx-community/kitten-tts-nano-0.1-ONNX`, Apache 2.0): the model of the
  official KittenTTS-web demo. Its int8 ops have no WebGPU kernels, so it always runs on WASM.

Kokoro and Kitten read phonemes: `voice/phonemes.ts` turns English into them with eSpeak NG
(`phonemizer`, 2.6 MB in the worker; eSpeak NG itself is GPL-3.0, as in Piper's phonemizer) and
keeps the punctuation that eSpeak drops. British voices use eSpeak's `en` voice, since
phonemizer's `en-gb` reads American English.

### Underdog Woof

`woof` is Conway Research's Underdog Woof (Underdog Non-Commercial 1.0, English, two voices),
run from the community ONNX export `masterofaudio2077/underdog-woof-onnx` on the same
onnxruntime-web as the rest: a speech transformer writes 32-value latent frames at 25 frames a
second (a prefill graph, then a step graph with its own cache) and an audio decoder turns them
into 24 kHz audio. `voice/woofText.ts` is the text side (the character vocabulary, numbers, times,
money and common symbols as words, sentence and clause splitting), `voice/woofRandom.ts` the noise
(the reference runtime's MT19937 and torch-style normal draws, so a seed reproduces a take), and
`voice/woofVoices.ts` reads the two voice vectors out of `voices.npz`. The port was checked
against the Python reference of the same ONNX graphs: same text and seed give the same take,
sample for sample within float32 rounding of the two runtimes. The licence asks apps to show
"Voice by Underdog Woof" with a link to underdog.ai (the credits page does).

## Speech recognition

The speaking modes (pronunciation, speaking, shadowing, the mock test's speaking part and the
conversation's audio mode) hear the learner through `voice/speechRecognition.ts`, which offers the
same properties and events whichever engine runs underneath:

- **Browser** (default, `SpeechRecognition` / `webkitSpeechRecognition`): the browser's own
  service, available in Chrome, Edge and Safari. It may send the audio to its provider.
- **Bark** (`settings.recognitionEngine`, English only): Conway Research's Underdog Bark 3.0,
  CC-BY-4.0, a NeMo FastConformer encoder with an LSTM prediction network and a TDT joiner,
  converted to ONNX for sherpa-onnx (`velddev/Underdog-Bark-3.0-sherpa-onnx`, ~685 MB int8). It
  runs on the app's own ONNX runtime in `voice/bark.worker.ts`, entirely on the device. Other
  languages always use the browser's recognizer or TinyASR.
- **TinyASR** (`settings.recognitionEngine`, all app languages): Telegram's TinyASR (library by
  `dkaraush/tinyasr`, Apache-2.0; model packs `TelegramMessenger/TinyASR`, Apache-2.0),
  a quantized INT4 Zipformer running in WebAssembly in `voice/tinyAsr.worker.ts`. One pack covers
  a language group (30-39 MB per pack plus the shared 1.9 MB Silero VAD; see
  `voice/tinyAsrModels.ts`: `en/ru/uk`, `fr/de`, `es/it/pt`, and one each for `el`, `ar`, `fa`,
  `ja`, `zh`). The engine binary is the single-threaded, SIMD128 build in `static/tinyasr/`
  (relaxed SIMD first, plain fallback); the upstream multithreaded build needs COOP/COEP headers,
  which the static deployment does not send. The WASM binaries are pinned to upstream commit
  `c2e03f26442ab2e4b9e14c3919a85eede2f86d84` (API version 10) and the models to Hugging Face
  revision `0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239` in `voice/tinyAsrFiles.ts`. The
  `tinyasr` cache group counts and deletes the downloaded packs and VAD; `bun run tinyasr:check`
  verifies their pinned hashes, and `bun scripts/tinyasr.ts transcribe --wav FILE` runs a
  deterministic transcription check against a pinned model. Recognition uses one utterance at a
  time (energy endpointing in `voice/speechSegmenter.ts`, up to 20 s; the optional `tinypar`
  paragraph model is not loaded). The microphone asks for raw audio (no browser echo
  cancellation/AGC) and the worker resamples to 16 kHz with the demo's 3-tap average plus linear
  interpolation (`voice/tinyAsrAudio.ts`). Chinese/Japanese word pieces use TinyASR's `join` flag,
  so characters are not space-separated. `static/tinyasr/LICENSE.txt` carries the Apache-2.0 licence;
  attribution for Silero VAD (MIT) and the YODAS v3 training data (CC BY 3.0) lives in
  `static/tinyasr/README.md` and on the credits page, which also names the engine.

The fallback order in `voice/speechRecognition.ts` is: the chosen engine where it can hear the
language; then the browser's recognizer; then TinyASR for any language; then Bark for English
(only when TinyASR cannot run). Explicitly choosing Bark still wins for English; for any other
language it prefers the on-device TinyASR when available before falling back to the browser.
Choosing TinyASR or needing it as a fallback downloads the current language's pack through the same
`offline/resumableDownload.ts` cache. When a pack or the shared VAD is not cached yet, a speaking
mode asks for confirmation before downloading it, even on Wi-Fi (the settings page's download
button is already explicit). The speaking modes show the download percentage while the pack
loads; progress is shared through `voice/tinyAsrProgress.svelte.ts`. The worker checks the pinned
SHA-256 of the fetched WASM, VAD and model pack before use, forgets a damaged cache entry so the
next retry can succeed, rejects a pack that lacks the requested language, and gives up on a stalled
load or transcription by restarting the worker and resetting the loaded-pack state. Recognition
failures carry a message that the speaking modes show to the learner. If TinyASR cannot
initialize, the error is shown and the app does not silently switch to the browser recognizer,
because that may send audio to a provider; choose Browser in the settings to use it.

The front end (`voice/barkFeatures.ts`) is NeMo's log-mel: 128 mel bins, a 25 ms Povey window
every 10 ms, pre-emphasis, the log guard `2^-24` and per-feature normalization. It is
bit-identical to kaldi-native-fbank's NeMo configuration, the front end sherpa-onnx runs this
model family with, checked against a compiled kaldi-native-fbank during the port. The decoder
(`voice/barkTransducer.ts`) is sherpa-onnx's greedy TDT loop: best token and best duration per
frame, the decoder advancing on non-blank tokens, with its guards against a frame that never ends.
`voice/barkRecognizer.ts` and `voice/tinyAsrRecognizer.ts` share the microphone capture and
endpointing base in `voice/localRecognizer.ts` and `voice/speechSegmenter.ts`; results arrive per
utterance, not live.

Bark's four model files and TinyASR's pack + VAD download through
`offline/resumableDownload.ts` into the Cache API (a broken connection resumes where it stopped)
and the settings' storage section counts them with the other models. The TinyASR card lists the
cached language packs and deletes each one separately (a shared pack covers its whole language
group); deleting the `tinyasr` group in the storage list removes all packs and the shared VAD at
once.

## Pre-recorded engines

A model that cannot run in a browser but is wanted anyway can still be heard: its lines are
rendered once on a development machine and shipped as MP3s. These engines have
`runtime: 'recorded'`; `voice/recordedVoices.ts` fetches `static/voices/<set>/manifest.json`,
which maps every speaker and line to its clip, and plays the matching clip instead of
synthesizing. An engine draws from several sets (`recordedSets`): the `recorded` choice mixes
the English story bank, the word bank of the current language and the German story bank of the
chosen Kartoffel version; `kartoffel` plays German stories and words. Lines that are in no bank
(and every other language) go to the engine's `fallback` (Piper), so a recorded engine never
breaks a story. The clips are fetched on demand, not precached (see `ON_DEMAND` in
`src/service-worker.ts`).

Stories with recorded audio play one fixed variant: `storyKit.pinnedPlaythrough` draws every
detail as its first variant and adds no weather line, and the banks are rendered from that same
draw, so text and audio always match - but a recorded story never varies, which the settings'
hint says. The settings' voice test sample is in every bank.

- **Kartoffel-TinyVoca** (`SebastianBodza/Kartoffel-TinyVoca-v0.4`, `-v0.5`, `-v0.6`,
  CC-BY-4.0, German only): a Conformer-RoPE stack (text encoder, duration, prosody and acoustic
  decoders) with a rectified-flow mel generator and an NSF-iSTFTNet vocoder, 73 German voices.
  v0.4 is the 31.5M teacher with two flow steps; v0.5 is its pruned, 1-step MeanFlow student
  (12.96M); v0.6 (13.06M) adds emotion conditioning. Only the vocoder is ONNX; the rest is
  PyTorch with Python inference code, and the G2P is the Python `dizione` package, so none of
  them can run in the browser. Each version has its own bank (`kartoffel-0.4`, `-0.5`, `-0.6`,
  chosen by `settings.kartoffelModel`) with the German story lines and words, rendered by
  `scripts/recorded-voices/` (see their header for setup). Voices are cast by gender and pitch,
  preferring the ones Whisper transcribes most cleanly.
- **Kokoro-82M** (`onnx-community/Kokoro-82M-v1.0-ONNX`, Apache-2.0) records the English story
  lines (`english`, 143 clips) and the English words (`words-en`, 5545 clips). It is the app's
  own English engine, so the bank uses its voice list and casting.
- **Words** (`words-<language>`) hold every vocabulary word spoken by the narrator (`words-de`
  has 3884 clips from Kartoffel, `words-en` 5545 from Kokoro), so the word bank of a language
  never has to synthesize a word the recordings already have.

## The registry

`voiceEngines` in `engines.ts` is the single source of truth for the settings' model list. Each
entry has:

| Field                   | Meaning                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`, `name`            | the setting's value; the product name, shown as is                                                                                                                 |
| `runtime`               | `browser` (speaks live), `piper` (downloads per language), `model` (one model, own worker), `recorded` (pre-rendered clips shipped with the app), `network`        |
| `onDevice`, `clips`     | generated locally; rendered into audio clips                                                                                                                       |
| `languages`, `fallback` | what it speaks (`'all'` or a list); the engine that speaks the rest                                                                                                |
| `tier`                  | download size class like the conversation models': `small` < 100 MB, `medium` < 500 MB, `large` above                                                              |
| `megabytes`, `memoryMB` | download and rough memory with WebGPU where the engine uses it                                                                                                     |
| `wasm`                  | `{ megabytes, memoryMB }` on WebAssembly, where they differ; `engineFootprint(id)` picks for this device                                                           |
| `webgpu`                | needs WebGPU (no engine does at the moment); without it the fallback speaks                                                                                        |
| `model`, `licence`      | the Hugging Face repository and its licence                                                                                                                        |
| `voices`                | named voices `{ id, name, gender, accent? }`, best first; `castEngineVoices` gives the narrator and main characters the front ones, one each, before any is shared |

`storedVoiceEngine()` reads the stored setting: removed engines map to a replacement through
`retiredVoiceEngines` (`voxcpm` → `natural`), and `offline/storage.ts` frees what they left in the
cache (`deleteRetiredStorage`, run from the layout once the app is idle).

## Removed: VoxCPM2

`danyalmalik/VoxCPM2-ONNX-WebGPU` still exists and our generation loop was correct: run with ONNX
Runtime's native CPU backend, it produced clean English and German that Whisper transcribed word
for word. It does not run in a stock browser runtime, though. The graphs were made for Quick
Inference, which ships its own patched ONNX Runtime Web build and rewrites every model at load time
so ONNX Runtime never holds a whole file in its 32-bit WebAssembly memory. Stock ONNX Runtime Web
copies each inline model into that memory and parses it into further copies (Quick Inference's own
notes: a 1.1 GB model needed 4+ GB to load). Here that is seven inline graphs, 1.55 GB in all, the
largest 860 MB in one file: creating its session in stock onnxruntime-web did not finish in five
minutes, where the native backend took two seconds. Quick Inference's loader is under a
non-commercial licence, so it cannot be reused. Stored `voxcpm` settings now use Piper.

## Not wired in

- **Audio8-TTS-Realistic-Air** (`Edge0/Audio8-TTS-Realistic-Air`, Apache 2.0, 0.6B, 23 languages):
  PyTorch only (1.2 GB safetensors + 1.35 GB codec, custom Transformers code, CUDA recommended). The
  ONNX builds of its siblings (`Edge0/Audio8-TTS-Preview-0.6B-ONNX-INT4`, `…-0.1B-ONNX-INT8`) target
  ONNX Runtime on the CPU with a Python runtime, have no browser example, and are voice cloning with
  one packaged reference voice, so no named voices.
- **Breeze-TTS-2** (`BreezeBlue/Breeze-TTS-2`): a research and non-commercial licence, English and
  Chinese only, 7.7 GB of PyTorch weights for CUDA; its community builds are GGUF and MLX, none for
  the browser.
- **Chatterbox** (`onnx-community/chatterbox-ONNX`, MIT): transformers.js supports it, but there is
  no official browser demo, it needs about 1.4 GB, and voices are cloned from reference audio, of
  which it ships one; the multilingual build has no transformers.js config.
- **MMS-TTS** (`facebook/mms-tts-*`, ONNX builds such as `Xenova/mms-tts-deu` and
  `Xenova/mms-tts-eng`, VITS, ~83M): the one Transformers.js-compatible family with German _and_
  English models besides the wired ones. Not wired in: its quality is not clearly above what is
  already there (Supertonic 3 speaks every app language, Kokoro is English), the licence of the MMS
  base models has to be checked before commercial use, and it has not been compared by ear with the
  wired engines. Unblocked by: a licence review and a listening comparison.
- **Fluid Speech Pro** (`FluidVoice-Labs/fluid-speech-pro`, CC BY 4.0, 0.63B, 25 European languages):
  speech-to-text, and the app has no feature that transcribes speech. The Transformers weights need
  Transformers 5.22 or newer (the app runs transformers.js 4.3.2); the ONNX build
  (`FluidVoice-Labs/fluid-speech-pro-onnx`, 801 MB int8) targets onnx-asr and sherpa-onnx, Python and
  C++ runtimes with their own graph layout, not onnxruntime-web, and there is no browser example.
- **Haru-4B** (`higurashi-ai/Haru-4B`, Apache 2.0, 5B in bfloat16): not a voice engine but a
  full-duplex spoken-dialogue model that listens and speaks in 133 ms frames over a Qwen3.5-4B
  backbone with a VibeVoice codec and a MeanFlow audio head. PyTorch or MLX on a 12 GB GPU, a
  character card and a reference clip; no WebLLM build for the conversation models, no browser
  runtime, and as a research base model it does not answer like an assistant.
- **IndexTTS-2.5** (`IndexTeam/IndexTTS-2.5`, bilibili-model-license, ~0.8B GPT backbone, 5.5 GB of
  PyTorch weights, zh/en/ja/es/ar): zero-shot voice cloning, so no named voices for the cast to pick,
  and of the app's languages only English and Spanish overlap. Inference needs the `index-tts` Python
  package, an NVIDIA GPU and four auxiliary models fetched outside the repo; there is no ONNX export
  and no browser example. The bilibili licence is a click-through agreement under Chinese law that
  also forbids using the model to improve other AI models.
- **Qwen3-TTS, Orpheus, CosyVoice and other large models** with WebGPU builds under
  `danyalmalik/*-ONNX-WebGPU`: made for Quick Inference's patched runtime, as VoxCPM was.
- **OmniVoice** (`Gigsu/vocoloco-onnx`): the browser weights are licensed CC-BY-NC (non-commercial),
  and running them needs VocoLoco's own WebGPU engine (`github.com/Magkino/vocoloco_tts`).
- **NeuTTS Air** (`neuphonic/neutts-air`): published as GGUF/safetensors only, with no browser
  runtime for the backbone or a browser build of the NeuCodec decoder.

## Adding an engine

1. Add its id and every registry field (above) to `voiceEngines` in `engines.ts`, with its voices.
2. Put the model in a worker (`voice/<name>.worker.ts`) and a small client (`voice/<name>.ts`) with
   `prepare…(onProgress)` and `speak…(text, …, priority)` that returns mono PCM, using
   `createPriorityQueue()` for requests and the typed protocol in `workers/protocol.ts`. Check for a
   WebGPU adapter in the worker (`requestAdapter`), not just `navigator.gpu`.
3. Add it to `modelEngines` in `naturalVoices.svelte.ts` (casting, speed and pitch are shared), its
   storage group to `offline/storage.ts`, and its worker to the `ON_DEMAND` list in
   `src/service-worker.ts`.
4. Only add a model with good evidence it runs in a stock browser runtime (an official
   transformers.js / onnx-community example or demo), and check its output before wiring it in.
   A model that cannot run in the browser can still be recorded instead: render its lines on a
   development machine (`scripts/recorded-voices/`), give the engine `runtime: 'recorded'` and a
   `fallback`, and ship the clips with a manifest under `static/voices/<set>/`.
5. Large files: download them with `offline/resumableDownload.ts` so bad connections resume.
