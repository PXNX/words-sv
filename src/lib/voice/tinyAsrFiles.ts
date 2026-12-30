/*
 * Where the TinyASR engine, the model packs and the Silero VAD file come from, and the pinned
 * upstream revisions they belong to. Both the WASM binaries (checked into static/tinyasr/) and
 * the Hugging Face model files are pinned so a rebuild or a later release uses the exact same
 * model files the code and tests were written against.
 *
 * Upstream:
 * - library and WASM demo: https://github.com/dkaraush/tinyasr (GPL-3.0-or-later)
 * - quantized model packs: https://huggingface.co/TelegramMessenger/TinyASR (GPL-3.0-or-later)
 * - Silero VAD (bundled into the VAD file): https://github.com/snakers4/silero-vad (MIT)
 *
 * Run `bun scripts/tinyasr.ts check` after changing any of these constants; it verifies the
 * checked-in WASM hashes and the mapping metadata without touching the network.
 */
import { isCached } from '#lib/offline/resumableDownload.js';

/** Upstream TinyASR commit the WASM binaries in static/tinyasr/ were built from. */
export const TINYASR_UPSTREAM_COMMIT = 'c2e03f26442ab2e4b9e14c3919a85eede2f86d84';
/** TinyASR runtime/API version the WASM build reports through tinyasr_version(). */
export const TINYASR_API_VERSION = 10;
/** Hugging Face repository revision the model packs and VAD are downloaded from. */
export const TINYASR_HF_REVISION = '0b8ad96c026b90e3d47e20fa2b3d7b0c87a68239';
export const TINYASR_HF_BASE = `https://huggingface.co/TelegramMessenger/TinyASR/resolve/${TINYASR_HF_REVISION}/models`;

/** Cache API bucket used by voice/tinyAsr.worker.ts (see offline/storage.ts). */
export const TINYASR_CACHE = 'tinyasr-models-v1';
export const TINYASR_VAD_FILE = 'silero_vad.onnx.gz';
export const TINYASR_VAD_BYTES = 1_936_861;
export const TINYASR_VAD_SHA256 = '4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13';

/** The checked-in WASM builds, tried in this order (relaxed SIMD first). */
export const TINYASR_WASM_FILES = [
  {
    name: 'tinyasr-relaxed.wasm',
    path: '/tinyasr/tinyasr-relaxed.wasm',
    sha256: '02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d',
  },
  {
    name: 'tinyasr.wasm',
    path: '/tinyasr/tinyasr.wasm',
    sha256: 'feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7',
  },
] as const;

export const tinyAsrModelUrl = (file: string): string => `${TINYASR_HF_BASE}/${file}`;
export const tinyAsrVadUrl = (): string => `${TINYASR_HF_BASE}/${TINYASR_VAD_FILE}`;

/** Bytes downloaded the first time a language is used: the pack plus the shared Silero VAD. */
export function tinyAsrDownloadBytes(model: { bytes: number }): number {
  return model.bytes + TINYASR_VAD_BYTES;
}

/** Whether this language's model pack and the shared VAD are complete in the Cache API. */
export async function tinyAsrPackCached(file: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    return (await isCached(tinyAsrModelUrl(file), TINYASR_CACHE)) && (await isCached(tinyAsrVadUrl(), TINYASR_CACHE));
  } catch {
    return false;
  }
}
