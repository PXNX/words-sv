# Verification

## What "green" means

The same four things CI runs (`.github/workflows/ci.yml`), in this order:

```bash
bun run lint        # ESLint
bun run check       # svelte-kit sync + Bun's type checker + svelte-check
bun run test        # Vitest
bun run build       # production build + Open Graph images
```

For a quick inner loop, `bun run check:fast` runs only Bun's built-in TypeScript checker
(incremental, well under a second); it does not check `.svelte` files, so `bun run check` is
still the gate.

CI also runs `bun run qa:content` and `bun run budget` (bundle and pack size limits) and an
advisory Lighthouse pass. Never report a change as clean without having seen at least `lint`,
`check` and `test` pass - a claim without output does not count.

## Running things on this machine

- The dev server is pinned to **port 5317** (`vite.config.ts`, `strictPort: true`). Start it with
  `bun run dev` and stop it when done (`pkill -f "vite dev"`); do not leave it running.
- The machine is shared and memory-tight (12 GiB for everything). Run heavy commands one at a time,
  prefer `bun --smol run <script>`, and bound them: `timeout 180 bun --smol run check`.
- `bun run check` is incremental: a few seconds and about 1 GB with a warm cache, 15 s and up to 2.6 GB
  on the first run in a fresh checkout. That memory is normal; only a run that hits its `timeout` is
  stuck. The cache is in `.svelte-kit`; delete that folder if a result looks wrong.
- `bun test` runs the files in one process by default; do not add `--parallel` on this
  memory-tight machine.

## Test environment

Pure modules run in Vitest's node environment. The shared helpers in `tests/support/` cover what
the app reads from the platform:

- `storage.ts`: `memoryStorage(initial)` is a real `Storage`; `withStorage(initial, fn)` installs it
  as `localStorage` for `fn` and restores the global afterwards (even on a throw); `atTime(iso, fn)`
  fixes the clock. Use them for anything that reads localStorage or dates instead of ad-hoc mocks.
- `api.ts`: `responseCapture()` is the stand-in for a serverless response, with the captured body.

## Checking UI changes

For visual work, use the T3 browser preview (or any browser) against `http://localhost:5317`:

1. `bun run dev` in the background.
2. Open the page in a preview tab and snapshot it (text mode is enough on models without image
   input; `preview_evaluate` reads computed styles and DOM state).
3. Interact (click/hover), re-snapshot, then close the tab and stop the server.

Some pages redirect to the welcome flow without a name. Set it in the preview first:
`localStorage.setItem('wordcircle-first-name-v1', 'Alex')` and reload.

## After editing messages

`messages/*.json` feed the generated `src/lib/paraglide/` (git-ignored). Regenerate before checking:

```bash
./node_modules/.bin/paraglide-js compile --project ./project.inlang --outdir ./src/lib/paraglide \
  --emit-ts-declarations --output-structure locale-modules
```

The dev server and `bun run check` do not always regenerate it for you, and a stale generated file
shows up as "Property x does not exist" in svelte-check.

## Before committing

```bash
git status --short          # only your files
git diff --staged           # every line is yours
```

Other sessions may share this checkout - stage explicit paths, never `git add -A`.
