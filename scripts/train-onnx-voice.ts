/*
 * Records the execution trace behind static/ort/ (used by scripts/shake-ai-wasm.ts).
 *
 * Runs every text-to-speech pipeline the voice workers run (voice/supertonic.worker.ts with
 * Supertonic 2 and 3, voice/styleTts.worker.ts with Kokoro and Kitten TTS) once per line against
 * an instrumented ONNX runtime, and writes the union of the executed functions to
 * scripts/onnx/voice.trace.json, keyed by the wasm's SHA-256. Only needed when onnxruntime-web
 * changes or a voice engine is added: it downloads the models from Hugging Face.
 *
 *   bun scripts/train-onnx-voice.ts
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { instrumentWasmInProcess } from 'wasmshake';
import { extractTraceFromInstance } from 'wasmshake/split';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TRACE = join(root, 'scripts/onnx/voice.trace.json');
const NAME = 'ort-wasm-simd-threaded.asyncify';

// One instance of each engine's model call, as its worker makes it (see the two worker files).
const TEXTS = [
  'Hello there. How are you today?',
  'The quick brown fox jumps over the lazy dog.',
  'Where is the train station, please?',
  'I would like a coffee and a piece of cake.',
  'Learning a new language takes a little practice every day.',
];

type Tensor = { data: Float32Array; dims: number[] };
type WasmExports = { __wasmshake_num_funcs?: unknown };
type TransformersWeb = {
  env: {
    backends: {
      onnx: {
        wasm: { wasmPaths?: { mjs?: string; wasm?: string }; numThreads?: number; proxy?: boolean };
      };
    };
  };
  Tensor: new (type: string, data: Float32Array, dims: number[]) => unknown;
  AutoTokenizer: {
    from_pretrained(repo: string): Promise<(text: string, options: { truncation: boolean }) => { input_ids: Tensor }>;
  };
  StyleTextToSpeech2Model: {
    from_pretrained(
      repo: string,
      options: { device: string; dtype: string },
    ): Promise<(inputs: Record<string, unknown>) => Promise<{ waveform: Tensor }>>;
  };
  pipeline(
    task: 'text-to-speech',
    repo: string,
    options: { device: string; dtype?: unknown },
  ): Promise<(text: string, options: Record<string, unknown>) => Promise<{ audio: Float32Array }>>;
};
type Trace = { wasmSha256: string; definedFuncs: number; executed_funcs: number[] };

const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

function onnxRuntimeFiles(): { wasm: string; mjs: string } {
  const dirs = [
    join(root, 'node_modules/@huggingface/transformers/node_modules/onnxruntime-web/dist'),
    join(root, 'node_modules/onnxruntime-web/dist'),
  ];
  for (const dir of dirs) {
    const wasm = join(dir, `${NAME}.wasm`);
    if (existsSync(wasm)) return { wasm, mjs: join(dir, `${NAME}.mjs`) };
  }
  throw new Error(`train-onnx-voice: ${NAME}.wasm not found (run bun install)`);
}

// The instrumented instance is what carries the coverage counters; ORT creates it deep inside
// its Emscripten loader, so every WebAssembly entry point that could build it is wrapped.
function captureInstances(): () => WebAssembly.Instance | null {
  let captured: WebAssembly.Instance | null = null;
  const grab = (value: unknown) => {
    const instance = value instanceof WebAssembly.Instance ? value : (value as { instance?: unknown })?.instance;
    if (instance instanceof WebAssembly.Instance && (instance.exports as WasmExports).__wasmshake_num_funcs) {
      captured = instance;
    }
    return value;
  };
  const instance = WebAssembly.Instance;
  WebAssembly.Instance = class extends instance {
    constructor(module: WebAssembly.Module, imports: WebAssembly.Imports) {
      super(module, imports);
      grab(this);
    }
  } as typeof WebAssembly.Instance;
  for (const name of ['instantiate', 'instantiateStreaming'] as const) {
    const original = WebAssembly[name].bind(WebAssembly) as (...args: unknown[]) => unknown;
    const wrapper = (...args: unknown[]) => {
      const result = original(...args);
      return result instanceof Promise ? result.then(grab) : grab(result);
    };
    Object.assign(WebAssembly, { [name]: wrapper });
  }
  return () => captured;
}

async function main(): Promise<void> {
  const { wasm, mjs } = onnxRuntimeFiles();
  const original = readFileSync(wasm);
  const instrumented = instrumentWasmInProcess(original).bytes;
  const dir = mkdtempSync(join(tmpdir(), 'onnx-voice-'));
  const instrumentedPath = join(dir, `${NAME}.wasm`);
  writeFileSync(instrumentedPath, instrumented);

  const capturedInstance = captureInstances();
  // Bun reports process.release.name === 'node', and transformers.js would then pick the native
  // onnxruntime-node binding; as any other runtime it takes its web build, which runs on
  // onnxruntime-web - the wasm this trace is for. The web build's dist file has no types.
  const releaseName = process.release.name;
  Object.defineProperty(process.release, 'name', { value: 'bun', configurable: true });
  // @ts-expect-error - the web build's dist file has no type declarations.
  const tf = (await import('../node_modules/@huggingface/transformers/dist/transformers.web.js')) as TransformersWeb;
  Object.defineProperty(process.release, 'name', { value: releaseName, configurable: true });

  tf.env.backends.onnx.wasm.wasmPaths = { mjs: `file://${mjs}`, wasm: `file://${instrumentedPath}` };
  tf.env.backends.onnx.wasm.numThreads = 1;
  tf.env.backends.onnx.wasm.proxy = false;

  const { phonemize } = await import('phonemizer');
  const { englishPhonemes } = await import('../src/lib/voice/phonemes.ts');

  // StyleTTS 2 engines: Kokoro and Kitten TTS (styleTts.worker.ts).
  for (const cfg of [
    { repo: 'onnx-community/Kokoro-82M-v1.0-ONNX', voice: 'af_alloy', perLength: true },
    { repo: 'onnx-community/kitten-tts-nano-0.1-ONNX', voice: 'expr-voice-2-f', perLength: false },
  ]) {
    const model = await tf.StyleTextToSpeech2Model.from_pretrained(cfg.repo, { device: 'wasm', dtype: 'q8' });
    const tokenizer = await tf.AutoTokenizer.from_pretrained(cfg.repo);
    const url = `https://huggingface.co/${cfg.repo}/resolve/main/voices/${cfg.voice}.bin`;
    const styles = new Float32Array(await (await fetch(url)).arrayBuffer());
    for (const text of TEXTS) {
      const phonemes = await englishPhonemes(text, 'en-us', phonemize);
      const { input_ids } = tokenizer(phonemes, { truncation: true });
      const tokens = Math.min(Math.max((input_ids.dims.at(-1) ?? 2) - 2, 0), 509);
      const offset = cfg.perLength ? tokens * 256 : 0;
      await model({
        input_ids,
        style: new tf.Tensor('float32', styles.slice(offset, offset + 256), [1, 256]),
        speed: new tf.Tensor('float32', new Float32Array([1]), [1]),
      });
    }
    console.log(`trained ${cfg.repo}`);
  }

  // Supertonic 2 and 3 (supertonic.worker.ts), each on the dtypes its worker uses on WebAssembly.
  for (const cfg of [
    { repo: 'onnx-community/Supertonic-TTS-2-ONNX', dtype: undefined },
    {
      repo: 'open-world-group/Supertonic-3-ONNX',
      dtype: { text_encoder: 'fp32', latent_denoiser: 'q8', voice_decoder: 'fp32' },
    },
  ]) {
    const tts = await tf.pipeline('text-to-speech', cfg.repo, {
      device: 'wasm',
      ...(cfg.dtype ? { dtype: cfg.dtype } : {}),
    });
    for (const text of TEXTS) {
      await tts(`<en>${text}</en>`, {
        speaker_embeddings: `https://huggingface.co/${cfg.repo}/resolve/main/voices/F1.bin`,
        num_inference_steps: 5,
        speed: 1,
      });
    }
    console.log(`trained ${cfg.repo}`);
  }

  const instance = capturedInstance();
  if (!instance) throw new Error('train-onnx-voice: the instrumented runtime was never instantiated');
  const recorded = extractTraceFromInstance(instance);
  const executed = [...new Set(recorded.executed_funcs)].sort((a, b) => a - b);
  const trace: Trace = { wasmSha256: sha256(original), definedFuncs: recorded.definedFuncs, executed_funcs: executed };
  writeFileSync(TRACE, `${JSON.stringify(trace)}\n`);
  console.log(`train-onnx-voice: ${executed.length}/${trace.definedFuncs} functions -> ${TRACE}`);
}

await main();
