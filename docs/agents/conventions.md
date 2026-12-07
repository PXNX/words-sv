# Conventions

## Modules

- **Pure logic** in `.ts`, with a Vitest test in `tests/` (registered in
  `tests/vitest.server.config.ts`). No `$state`, no DOM: take inputs and a `random: () => number`
  when randomness matters, so tests stay deterministic.
- **Reactive state** in `.svelte.ts`: a small module with `$state` plus exported functions, or a
  singleton class (`settings.svelte.ts`). Components read it; they do not own global state.
- **Heavy work** in a `*.worker.ts` behind a small client module. Everything that can wait goes
  through `audio/priorityQueue.ts` as `'background'`.
- One feature per folder under `src/lib/<feature>/`; a route file only mounts the feature's main
  component.

## Components

- Svelte 5 runes: `$props()`, `$state`, `$derived`, `$effect`. Destructure props with defaults:
  `let { mix, mixDone, celebrated = false }: {...} = $props();`
- Big route files get split: a panel becomes its own component in the feature folder when the
  route passes a few hundred lines (`HomeCast`, `HomeMix`, `ProgressStreak`, `ProgressProfile`,
  `ProgressAchievements`).
- Accessibility: real `<button>`/`<a>` elements, `aria-label` on icon-only controls,
  `aria-expanded` on toggles, `aria-live` for changing status text.

## Text and i18n

- German is the base locale. `messages/de.json` and `messages/en.json` both get the key; other
  locales fall back to German.
- Keys are **snake_case** (`mode_grammar_topics`). Paraglide renames camelCase keys
  (`mode_grammarTopics` → `mode_grammartopics1`) and reserved words, and the lazy lookup in
  `src/lib/i18n/messages.js` then renders an empty string. `tests/locales.test.ts` enforces this.
- Placeholders must match across locales.

## CSS and layout

- The app is bilingual in direction. Use logical properties: `margin-inline-start`,
  `padding-inline`, `border-inline-start`, `inset-inline-end`, `text-align: start`.
  `tests/rtl-css.test.ts` scans the components for physical ones.
- Colors come from the tokens in `src/app.css` (`--ink`, `--paper`, `--sun`, `--clay`, `--go`, …),
  with `html.dark` overrides next to the light rule.
- Shared classes: `panel-play`, `card-play`, `btn-play` (+ `-ink`, `-sun`, `-go`, `-soft`, `-sm`,
  `-round`), `pop-in`.

## Animation

- Animate individual properties (`rotate`, `translate`, `scale`) or a child element, never two
  animations that both set `transform` on the same element.
- Entry animations with `fill-mode: both` override later hover transforms; give the hover to a
  wrapper if both are needed.
- Every animation and hover transform has a `@media (prefers-reduced-motion: reduce)` fallback.
- `will-change` only where something really animates.

## Commits

`feat(<scope>)`, `fix(<scope>)`, `chore(<scope>)`, `docs(<scope>)`, `refactor(<scope>)`: one
coherent slice per commit. Stage explicit files (other sessions may share the checkout), never
`git add -A`. Push only when asked or when shipping a version.
