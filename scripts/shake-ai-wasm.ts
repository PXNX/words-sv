/*
 * Shakes the ONNX runtime the voice workers load (see src/lib/voice/onnxRuntime.ts).
 *
 * The voice engines run text-to-speech models through onnxruntime-web, a WebAssembly build in
 * which only a fraction of the code is ever executed by the models the app speaks with. The
 * committed trace in scripts/onnx/voice.trace.json lists the functions a recorded run executed
 * (scripts/train-onnx-voice.ts records it); wasmshake keeps those and turns everything else into
 * trap stubs, about 60 % smaller, so the worker downloads and compiles far less before its first
 * line. A trap can never produce a wrong answer: `verify-shake` proves every kept function is
 * instruction-identical to the original, and the voice clients restart their worker on the full
 * runtime when the shaken one fails (voice/supertonic.ts, voice/styleTts.ts).
 *
 * The trace belongs to one exact onnxruntime-web build, keyed by the wasm's SHA-256. When a
 * dependency update changes the build, this script skips the shake (voices use the full runtime)
 * until `bun scripts/train-onnx-voice.ts` records a new trace.
 *
 *   bun scripts/shake-ai-wasm.ts   -> static/ort/ (generated, git-ignored)
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shakeWasmInProcess, verifyShakeInProcess } from 'wasmshake';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(root, 'static/ort');
const TRACE = join(root, 'scripts/onnx/voice.trace.json');
// The build transformers.js loads on the WebAssembly backend (its web build picks the
// asyncify wasm unless wasmPaths says otherwise).
const NAME = 'ort-wasm-simd-threaded.asyncify';

type Trace = { wasmSha256: string; definedFuncs: number; executed_funcs: number[] };
type Manifest = { wasmSha256: string; originalBytes: number; shakenBytes: number };

/** The onnxruntime-web files the voice workers' transformers.js build loads. */
function onnxRuntimeFiles(): { wasm: string; mjs: string } {
  // transformers.js depends on its own onnxruntime-web; the top-level one is only a fallback.
  const dirs = [
    join(root, 'node_modules/@huggingface/transformers/node_modules/onnxruntime-web/dist'),
    join(root, 'node_modules/onnxruntime-web/dist'),
  ];
  for (const dir of dirs) {
    const wasm = join(dir, `${NAME}.wasm`);
    if (existsSync(wasm)) return { wasm, mjs: join(dir, `${NAME}.mjs`) };
  }
  throw new Error(`shake-ai-wasm: ${NAME}.wasm not found in ${dirs.join(' or ')} (run bun install)`);
}

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

function shakeOnnxRuntime(): void {
  const { wasm, mjs } = onnxRuntimeFiles();
  const original = readFileSync(wasm);
  const trace = JSON.parse(readFileSync(TRACE, 'utf8')) as Trace;
  const hash = sha256(original);
  if (trace.wasmSha256 !== hash) {
    console.warn(
      `shake-ai-wasm: onnxruntime-web changed since the voice trace was recorded (${trace.wasmSha256.slice(0, 12)} -> ${hash.slice(0, 12)}); ` +
        'voices keep the full runtime until `bun scripts/train-onnx-voice.ts` records a new trace',
    );
    return;
  }
  const manifestPath = join(OUT_DIR, 'manifest.json');
  const manifest: Manifest | null = existsSync(manifestPath)
    ? (JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest)
    : null;
  if (manifest?.wasmSha256 === hash && existsSync(join(OUT_DIR, `${NAME}.wasm`))) return;
  const shaken = shakeWasmInProcess(original, {
    profile: trace,
    pruneIndirectBySig: true,
    trimDataZeros: true,
    stripCustom: true,
  });
  // The JS glue calls table entries but never inspects them (Emscripten); a call into a shaken
  // slot traps, which the voice clients recover from.
  const verified = verifyShakeInProcess(original, shaken.bytes, { hostTableCalls: true });
  if (!verified.ok) throw new Error(`shake-ai-wasm: verify-shake failed: ${verified.reason}`);
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, `${NAME}.wasm`), shaken.bytes);
  copyFileSync(mjs, join(OUT_DIR, `${NAME}.mjs`));
  writeFileSync(
    manifestPath,
    `${JSON.stringify({ wasmSha256: hash, originalBytes: original.length, shakenBytes: shaken.bytes.length }, null, 2)}\n`,
  );
  const saved = (100 - (100 * shaken.bytes.length) / original.length).toFixed(1);
  console.log(`shake-ai-wasm: ${NAME}.wasm ${original.length} -> ${shaken.bytes.length} bytes (-${saved}%), verified`);
}

shakeOnnxRuntime();
