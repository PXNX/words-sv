/*
 * Where the TinyASR engine, the model packs and the Silero VAD file come from, and the pinned
 * upstream revisions they belong to. Both the WASM binaries (checked into static/tinyasr/) and
 * the Hugging Face model files are pinned so a rebuild or a later release uses the exact same
 * model files the code and tests were written against.
 *
 * Upstream:
 * - library and WASM demo: https://github.com/dkaraush/tinyasr (Apache-2.0)
 * - quantized model packs: https://huggingface.co/TelegramMessenger/TinyASR (Apache-2.0)
 * - Silero VAD (bundled into the VAD file): https://github.com/snakers4/silero-vad (MIT)
 *
 * Model packs and the VAD live in the Cache API bucket TINYASR_CACHE (see offline/storage.ts).
 * The WASM binaries are served from static/tinyasr/ and kept in the service worker's on-demand
 * cache (see src/service-worker.ts); they are not part of TINYASR_CACHE or the storage summary.
 * The worker verifies every downloaded pack, the VAD and the fetched WASM against the pinned
 * SHA-256 values below before using them.
 *
 * Run `bun scripts/tinyasr.ts check` after changing any of these constants; it verifies the
 * checked-in WASM hashes and the mapping metadata without touching the network.
 */
import { forgetDownload, isCached } from '#lib/offline/resumableDownload.js';
import type { Language } from '#lib/data/vocabulary.js';
import { TINYASR_MODELS, tinyAsrModelFor } from './tinyAsrModels.js';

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

export type TinyAsrCacheState = {
  packCached: boolean;
  vadCached: boolean;
};

/** Bytes still missing for a model pack; a cached shared VAD is not counted again. */
export function tinyAsrMissingBytes(model: { bytes: number }, state: TinyAsrCacheState): number {
  return (state.packCached ? 0 : model.bytes) + (state.vadCached ? 0 : TINYASR_VAD_BYTES);
}

/** Bytes downloaded the first time a language is used: the pack plus the shared Silero VAD. */
export function tinyAsrDownloadBytes(model: { bytes: number }, options: { vadCached?: boolean } = {}): number {
  return tinyAsrMissingBytes(model, { packCached: false, vadCached: options.vadCached ?? false });
}

async function cached(url: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    return await isCached(url, TINYASR_CACHE);
  } catch {
    return false;
  }
}

/** Whether the gzip model pack for `file` is complete in the Cache API. */
export function tinyAsrModelCached(file: string): Promise<boolean> {
  return cached(tinyAsrModelUrl(file));
}

/** Whether the shared Silero VAD file is complete in the Cache API. */
export function tinyAsrVadCached(): Promise<boolean> {
  return cached(tinyAsrVadUrl());
}

/** Whether this language's model pack and the shared VAD are complete in the Cache API. */
export async function tinyAsrPackCached(file: string): Promise<boolean> {
  return (await tinyAsrModelCached(file)) && (await tinyAsrVadCached());
}

/** The bytes a load still has to download, using the Cache API state where available. */
export async function tinyAsrMissingBytesCached(model: { file: string; bytes: number }): Promise<number> {
  const [packCached, vadCached] = await Promise.all([tinyAsrModelCached(model.file), tinyAsrVadCached()]);
  return tinyAsrMissingBytes(model, { packCached, vadCached });
}

/**
 * Bytes of one language's model pack currently cached (the shared VAD is counted separately).
 * Shared packs such as `fr-de.tzf.gz` report the same pack for each language they cover.
 */
export async function tinyAsrLanguageBytes(language: Language): Promise<number> {
  const model = tinyAsrModelFor(language);
  try {
    return (await tinyAsrModelCached(model.file)) ? model.bytes : 0;
  } catch {
    return 0;
  }
}

/**
 * Deletes one language's model pack from the Cache API. Other languages that share that pack are
 * removed with it; the shared VAD is only deleted once no model pack remains cached.
 */
export async function deleteTinyAsrLanguage(language: Language): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const model = tinyAsrModelFor(language);
    await forgetDownload(tinyAsrModelUrl(model.file), TINYASR_CACHE);
    const remaining = await Promise.all(
      [...new Set(Object.values(TINYASR_MODELS).map((entry) => entry.file))].map((file) => tinyAsrModelCached(file)),
    );
    if (!remaining.some(Boolean)) await forgetDownload(tinyAsrVadUrl(), TINYASR_CACHE);
  } catch {
    /* storage can be unavailable (private mode); nothing to delete then */
  }
}

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as unknown as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Verifies a downloaded or fetched file against its pinned SHA-256; throws a clear error on mismatch. */
export async function verifyTinyAsrSha256(bytes: Uint8Array, expected: string, label: string): Promise<void> {
  const actual = await sha256Hex(bytes);
  if (actual !== expected)
    throw new Error(`TinyASR ${label} failed its SHA-256 check (expected ${expected}, got ${actual})`);
}
