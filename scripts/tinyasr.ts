// Deterministic checks for the on-device TinyASR engine.
//
//   bun scripts/tinyasr.ts check
//   bun scripts/tinyasr.ts transcribe --wav samples/jfk.wav --language en [--expect "And so my fellow..."]
//
// `check` runs offline: it verifies the checked-in WASM hashes, that both WASM builds instantiate
// and report the pinned API version, that the language-to-pack mapping is complete and internally
// consistent (shared packs have the same bytes and SHA-256), and that the licence/notice files are
// present. `transcribe` downloads the pinned model pack and Silero VAD into a cache (default
// ~/.cache/words-sv/tinyasr/<hf-revision>/), checks their SHA-256, resamples a 16 kHz WAV with the
// same pure helper the worker uses, runs the same WASM core and prints the transcript. With
// --expect it exits non-zero unless the normalized transcript matches.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import {
  TINYASR_API_VERSION,
  TINYASR_CACHE,
  TINYASR_HF_REVISION,
  TINYASR_UPSTREAM_COMMIT,
  TINYASR_VAD_BYTES,
  TINYASR_VAD_FILE,
  TINYASR_VAD_SHA256,
  TINYASR_WASM_FILES,
  tinyAsrModelUrl,
  tinyAsrVadUrl,
} from '../src/lib/voice/tinyAsrFiles';
import { TINYASR_LANGUAGES, TINYASR_MODELS, tinyAsrModelFor } from '../src/lib/voice/tinyAsrModels';
import {
  instantiateTinyAsr,
  loadTinyAsrModel,
  transcribeTinyAsrText,
  freeTinyAsrModel,
  type TinyAsrWasm,
} from '../src/lib/voice/tinyAsrCore';
import { resampleTo16k } from '../src/lib/voice/tinyAsrAudio';
import type { Language } from '../src/lib/data/vocabulary';

const ROOT = join(import.meta.dir, '..');
const STATIC_DIR = join(ROOT, 'static', 'tinyasr');

function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function check(): void {
  const problems: string[] = [];
  for (const build of TINYASR_WASM_FILES) {
    const path = join(STATIC_DIR, build.name);
    if (!existsSync(path)) {
      problems.push(`${build.name}: missing at ${path}`);
      continue;
    }
    const bytes = readFileSync(path);
    const got = sha256(bytes);
    if (got !== build.sha256) problems.push(`${build.name}: sha256 ${got} != pinned ${build.sha256}`);
    if (!WebAssembly.validate(bytes)) {
      problems.push(`${build.name}: WebAssembly.validate failed`);
      continue;
    }
    try {
      const wasm = instantiateTinyAsr(bytes);
      const version = wasm.tinyasr_version();
      if (version !== TINYASR_API_VERSION)
        problems.push(`${build.name}: tinyasr_version ${version} != ${TINYASR_API_VERSION}`);
    } catch (error) {
      problems.push(`${build.name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const packs = new Map<string, { bytes: number; sha256: string }>();
  for (const language of TINYASR_LANGUAGES) {
    const model = TINYASR_MODELS[language];
    if (!model) {
      problems.push(`${language}: no model mapping`);
      continue;
    }
    if (!model.file.endsWith('.tzf.gz') || !model.lang.trim()) problems.push(`${language}: invalid mapping`);
    if (!Number.isSafeInteger(model.bytes) || model.bytes <= 0) problems.push(`${language}: invalid pack size`);
    if (!/^[0-9a-f]{64}$/u.test(model.sha256)) problems.push(`${language}: invalid pack sha256`);
    const seen = packs.get(model.file);
    if (seen && (seen.bytes !== model.bytes || seen.sha256 !== model.sha256))
      problems.push(`${language}: shared pack ${model.file} has inconsistent size/sha256`);
    else if (!seen) packs.set(model.file, { bytes: model.bytes, sha256: model.sha256 });
  }
  if (TINYASR_VAD_BYTES <= 0 || !/^[0-9a-f]{64}$/u.test(TINYASR_VAD_SHA256)) problems.push('invalid VAD metadata');
  for (const file of ['LICENSE.txt', 'README.md']) {
    if (!existsSync(join(STATIC_DIR, file))) problems.push(`static/tinyasr/${file}: missing`);
  }
  const licensePath = join(STATIC_DIR, 'LICENSE.txt');
  if (existsSync(licensePath) && !/Apache License\s+Version 2\.0/u.test(readFileSync(licensePath, 'utf8')))
    problems.push('static/tinyasr/LICENSE.txt: expected Apache License 2.0');
  const noticeFiles = [
    'static/tinyasr/README.md',
    'src/lib/voice/tinyAsrFiles.ts',
    'src/lib/voice/tinyAsrModels.ts',
    'docs/voice-engines.md',
    'src/routes/credits/+page.svelte',
  ];
  const attributionChecks: Record<string, string[]> = {
    'static/tinyasr/README.md': ['Apache-2.0', 'Silero VAD', 'MIT', 'YODAS v3', 'CC BY 3.0'],
    'src/routes/credits/+page.svelte': ['Apache-2.0', 'Silero VAD', 'MIT', 'YODAS', 'CC BY 3.0'],
    'docs/voice-engines.md': ['Apache-2.0', 'Silero VAD', 'MIT', 'YODAS v3', 'CC BY 3.0'],
  };
  for (const file of new Set([...noticeFiles, ...Object.keys(attributionChecks)])) {
    const path = join(ROOT, file);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, 'utf8');
    if (/GPL-3\.0-or-later/u.test(text))
      problems.push(`${file}: contradicts Apache-2.0 TinyASR licence (found GPL-3.0-or-later)`);
    for (const phrase of attributionChecks[file] ?? []) {
      if (!text.includes(phrase)) problems.push(`${file}: missing attribution phrase "${phrase}"`);
    }
  }

  if (problems.length) {
    console.error(`TinyASR check failed (${problems.length}):`);
    for (const problem of problems) console.error(`- ${problem}`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `TinyASR check OK: ${TINYASR_WASM_FILES.length} WASM builds, ${TINYASR_LANGUAGES.length} app languages, ` +
      `${packs.size} packs; upstream ${TINYASR_UPSTREAM_COMMIT.slice(0, 12)}, HF ${TINYASR_HF_REVISION.slice(0, 12)}, ` +
      `cache ${TINYASR_CACHE}`,
  );
}

function flags(args: string[]): Map<string, string> {
  const result = new Map<string, string>();
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]!;
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument: ${arg}`);
    const value = args[index + 1];
    if (!value || value.startsWith('--')) throw new Error(`${arg} needs a value`);
    result.set(arg.slice(2), value);
    index += 1;
  }
  return result;
}

function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function parseWav(bytes: Buffer): { pcm: Float32Array; sampleRate: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WAVE')
    throw new Error('Not a RIFF/WAVE file');
  let offset = 12;
  let format: { code: number; channels: number; sampleRate: number; bits: number } | null = null;
  let data: Buffer | null = null;
  while (offset + 8 <= bytes.length) {
    const id = bytes.toString('ascii', offset, offset + 4);
    const size = view.getUint32(offset + 4, true);
    if (id === 'fmt ') {
      format = {
        code: view.getUint16(offset + 8, true),
        channels: view.getUint16(offset + 10, true),
        sampleRate: view.getUint32(offset + 12, true),
        bits: view.getUint16(offset + 22, true),
      };
    } else if (id === 'data') {
      data = bytes.subarray(offset + 8, Math.min(bytes.length, offset + 8 + size));
    }
    offset += 8 + size + (size % 2);
  }
  if (!format || !data) throw new Error('WAV is missing fmt or data');
  const { code, channels, sampleRate, bits } = format;
  if (channels < 1) throw new Error('WAV has no channels');
  const frames = Math.floor(data.length / (channels * (bits / 8)));
  const pcm = new Float32Array(frames);
  for (let frame = 0; frame < frames; frame += 1) {
    let sum = 0;
    for (let channel = 0; channel < channels; channel += 1) {
      const at = data.byteOffset + (frame * channels + channel) * (bits / 8);
      if (code === 1 && bits === 16) sum += view.getInt16(at, true) / 32768;
      else if (code === 1 && bits === 8) sum += (view.getUint8(at) - 128) / 128;
      else if (code === 3 && bits === 32) sum += view.getFloat32(at, true);
      else throw new Error(`Unsupported WAV format code=${code} bits=${bits}`);
    }
    pcm[frame] = sum / channels;
  }
  return { pcm, sampleRate };
}

async function download(url: string, path: string, expectedBytes: number, expectedSha: string): Promise<Buffer> {
  if (!existsSync(path)) {
    console.log(`Downloading ${url}`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    mkdirSync(dirname(path), { recursive: true });
    const temporary = `${path}.part`;
    writeFileSync(temporary, new Uint8Array(await response.arrayBuffer()));
    renameSync(temporary, path);
  }
  const bytes = readFileSync(path);
  if (bytes.length !== expectedBytes) throw new Error(`${path}: ${bytes.length} bytes, expected ${expectedBytes}`);
  const got = sha256(bytes);
  if (got !== expectedSha) throw new Error(`${path}: sha256 ${got}, expected ${expectedSha}`);
  return bytes;
}

async function transcribe(args: string[]): Promise<void> {
  const options = flags(args);
  const wavPath = options.get('wav');
  if (!wavPath) throw new Error('--wav <file.wav> is required');
  const language = (options.get('language') ?? 'en') as Language;
  if (!(language in TINYASR_MODELS)) throw new Error(`Unknown app language: ${language}`);
  const model = tinyAsrModelFor(language);
  const cacheDir = options.get('cache') ?? join(homedir(), '.cache', 'words-sv', 'tinyasr', TINYASR_HF_REVISION);
  const wasmName = options.get('wasm') ?? 'tinyasr.wasm';
  const wasmFile = TINYASR_WASM_FILES.find((build) => build.name === wasmName);
  if (!wasmFile) throw new Error(`Unknown WASM build: ${wasmName}`);

  const wasmBytes = readFileSync(join(STATIC_DIR, wasmName));
  if (sha256(wasmBytes) !== wasmFile.sha256) throw new Error(`${wasmName}: sha256 does not match the pinned build`);
  const wasm: TinyAsrWasm = instantiateTinyAsr(wasmBytes);

  const modelGz = await download(tinyAsrModelUrl(model.file), join(cacheDir, model.file), model.bytes, model.sha256);
  const vadGz = await download(
    tinyAsrVadUrl(),
    join(cacheDir, TINYASR_VAD_FILE),
    TINYASR_VAD_BYTES,
    TINYASR_VAD_SHA256,
  );
  const loaded = loadTinyAsrModel(wasm, new Uint8Array(gunzipSync(modelGz)), new Uint8Array(gunzipSync(vadGz)));
  try {
    if (!loaded.languages.includes(model.lang))
      throw new Error(`${model.file} has no language ${model.lang} (has ${loaded.languages.join(', ')})`);
    const wav = parseWav(readFileSync(wavPath));
    const pcm = resampleTo16k(wav.pcm, wav.sampleRate);
    const text = transcribeTinyAsrText(wasm, loaded.handle, model.lang, pcm);
    console.log(`TinyASR ${wasm.tinyasr_version()} (${wasmName}) · ${language} (${model.lang}) · ${model.file}`);
    console.log(text);
    const expected = options.get('expect');
    if (expected !== undefined && normalize(text) !== normalize(expected)) {
      console.error(`Expected: ${expected}`);
      process.exitCode = 1;
    }
  } finally {
    freeTinyAsrModel(wasm, loaded.handle);
  }
}

const [command, ...rest] = process.argv.slice(2);
try {
  if (command === 'check') check();
  else if (command === 'transcribe') await transcribe(rest);
  else {
    console.error(
      'Usage: bun scripts/tinyasr.ts <check | transcribe --wav FILE [--language en] [--expect TEXT] [--cache DIR] [--wasm NAME]>',
    );
    process.exitCode = 2;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
