# TinyASR WebAssembly runtime

These are the single-threaded TinyASR speech-recognition builds bundled with WordCircle:

| File                   | SHA-256                                                            |
| ---------------------- | ------------------------------------------------------------------ |
| `tinyasr-relaxed.wasm` | `02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d` |
| `tinyasr.wasm`         | `feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7` |

Both files are byte-identical to `web/tinyasr-relaxed.wasm` and `web/tinyasr.wasm` from
[`dkaraush/tinyasr`](https://github.com/dkaraush/tinyasr) at commit
`c2e03f26442ab2e4b9e14c3919a85eede2f86d84` (tinyasr API version 10). The model packs and
`silero_vad.onnx.gz` are downloaded at runtime from
[`TelegramMessenger/TinyASR`](https://huggingface.co/TelegramMessenger/TinyASR) at the Hugging Face
revision pinned in `src/lib/voice/tinyAsrFiles.ts` (`0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239`).

TinyASR (library and models) is licensed under Apache-2.0; see `LICENSE.txt`. Silero VAD is
MIT-licensed. The model pack training data comes primarily from YODAS v3 (ESPnet, CC BY 3.0);
see the upstream Hugging Face model card for per-source attribution.

Verify the checked-in files and pinned metadata after changing anything:

```bash
bun scripts/tinyasr.ts check
bun scripts/tinyasr.ts transcribe --wav /path/to/16k-mono.wav --language en
```
