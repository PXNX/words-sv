/*
 * phonemizer for scripts: its Emscripten glue checks for a Node environment and then expects
 * Node's fs functions as globals, which only Bun's eval mode provides. Importing it from a file
 * therefore needs the globals first, which is all this wrapper does - the app loads it in a
 * worker, where the glue takes its browser path.
 */
import { readFileSync } from 'node:fs';

(globalThis as { readFileSync?: typeof readFileSync }).readFileSync ??= readFileSync;

export const { phonemize } = await import('phonemizer');
