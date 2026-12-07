# Gotchas

Things that cost time before. Check the list when a failure looks unrelated to your change.

## Generated code

- `src/lib/paraglide/` is generated from `messages/*.json` and git-ignored. After editing messages
  it can be stale: "Property x does not exist on ..." in svelte-check usually means "regenerate
  paraglide", not "your type is wrong".
- Camel-case message keys are renamed by paraglide (`mode_grammarTopics` → `mode_grammartopics1`)
  and the lazy lookup cannot find them, so the UI shows an empty string. Keep keys snake_case.

## Routes

- A new route without an entry in `src/lib/seo.ts` and a rewrite in `vercel.json` passes
  svelte-check but fails `tests/seo.test.ts` and 404s in production.
- The changelog sheet shows the whole history; the `/changelog` route is only a redirect-style page.

## CSS and animation

- Two animations on one element that both set `transform` fight; the last one wins and the other
  silently stops. Use a child element or the individual `rotate`/`translate`/`scale` properties.
- A hover `transform` next to an entry animation with `fill-mode: both` may never show.
- Svelte removes CSS selectors it cannot see in the markup ("Unused CSS selector"). That is often
  a real bug: a class that no longer exists, or a `:global` that is missing.
- Physical `margin-left` / `text-align: left` fail the RTL test.

## Data and storage

- `localStorage` can be blocked (private mode, quota): every read/write is wrapped and falls back.
- Progress is keyed by language and level fingerprints; a changed fingerprint quietly resets what
  the learner sees as "in progress".
- The event log lives in IndexedDB and is read asynchronously; the first render has no data yet.

## The dev server

- It is pinned to port 5317 with `strictPort`: if it fails to start, something else holds the port
  - do not remove the pin, find the process.
- `pkill -f "vite dev"` can return exit code 143 (the signal it sent to itself matches); that is
  not a failure of the app.
- The preview browser has its own `localStorage`. Pages that need a name redirect to `/` until
  `wordcircle-first-name-v1` is set.

## The browser preview

- `/conversation` can take the whole preview tab down (the target closes - reproduced in dev,
  in a production build, in the default and an incognito profile, while every other route stays
  up): its module graph plus the model runtime is the heaviest page in the app and a
  memory-limited headless browser may not survive it. That is an environment limit, not proof of
  a render error - verify conversation changes with `bun run check`, the unit tests and a real
  browser instead of concluding the page is broken.
- The preview browser has its own `localStorage`; pages that redirect without a name need
  `wordcircle-first-name-v1` (and often `wordcircle-root-onboarding-v1=complete`) set first.
- The dev server is pinned to port 5317; the production preview (`bun run preview`) is on 4173.

## Budgets

- Every locale chunk carries the German fallback, so one new German message grows *all* of them.
  The largest (`fa`) sits at ~59 of its 60 KB budget: a handful more messages may need a budget
  decision (`scripts/bundle-budget.ts`) rather than a silent failure in CI.
- The shell budget is the other tight one; heavy registries (voice engines, models) belong behind a
  dynamic import in the root layout, not in a static one.

## Git

- Several sessions may share the checkout. Never `git add -A`, never stash/reset files you did not
  touch.
- `git push` is only for what was asked; commit features locally otherwise.

## Tests

- A test can depend on generated files (`CHANGELOG.md`, `vercel.json`, `messages/`): fix the source,
  not the test, unless the test encodes an old rule.
- `bun run test` runs with one worker per file; memory spikes come from many files at once, not
  from one slow test.
