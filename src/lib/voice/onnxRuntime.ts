/*
 * Which ONNX runtime build the voice workers load.
 *
 * The shaken runtime in /ort/ (scripts/shake-ai-wasm.ts) keeps only the WebAssembly the voice
 * models actually run - about 60 % less code for the worker to download and compile before its
 * first line. The trace behind it was recorded on the WebAssembly backend only, so a WebGPU
 * session (which runs code the trace never covered) keeps the full runtime from the CDN. If the
 * shaken build fails anyway - a model the trace missed, a newer onnxruntime-web - the voice
 * clients restart their worker once with the full runtime (supertonic.ts, styleTts.ts).
 */
import * as ort from 'onnxruntime-web/webgpu';

export type OnnxRuntime = 'shaken' | 'full';

/** The runtime a load uses: WebGPU, or a retry after a failure, means the full one. */
export function onnxRuntimeFor(webgpu: boolean, onnx: OnnxRuntime | undefined): OnnxRuntime {
  return webgpu || onnx === 'full' ? 'full' : 'shaken';
}

const cdn = (file: string) => `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ort.env.versions.web}/dist/${file}`;

/** Points onnxruntime-web at one build; call before the worker creates its first session. */
export function configureOnnxRuntime(runtime: OnnxRuntime): void {
  ort.env.wasm.wasmPaths =
    runtime === 'shaken'
      ? { mjs: '/ort/ort-wasm-simd-threaded.asyncify.mjs', wasm: '/ort/ort-wasm-simd-threaded.asyncify.wasm' }
      : { mjs: cdn('ort-wasm-simd-threaded.asyncify.mjs'), wasm: cdn('ort-wasm-simd-threaded.asyncify.wasm') };
}
