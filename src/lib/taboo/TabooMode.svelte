<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordDefinitions, type Language } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { isModalOpen } from '#lib/app/modal.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import RoundWords from '#lib/games/RoundWords.svelte';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import SessionDots, { type DotState } from '#lib/learn/SessionDots.svelte';
  import IconHint from '~icons/material-symbols/lightbulb-rounded';
  import {
    definitionKeywords,
    nextTabooWord,
    rateDescription,
    relatedForms,
    settledText,
    tabooCandidates,
    tabooHits,
    tabooShare,
    type TabooRating,
  } from './taboo';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  // Definitions are indexed by the uppercased word, just like the pool.
  const definitions = $derived(wordDefinitions[language as Language] ?? {});
  // The card, the chips and the meaning are all in the learning language.
  const direction = $derived(scriptDirection(language as Language));
  const candidates = $derived(tabooCandidates(words, definitions));

  let target = $state('');
  let draft = $state('');
  let rating = $state<TabooRating | null>(null);
  let revealed = $state(false);
  let recent = $state<string[]>([]);
  let recorded = '';
  let input = $state<HTMLTextAreaElement>();

  // Five words make a round, with points, a combo and stars at its end.
  const ROUND = 5;
  const run = new PlayRun();
  let played = $state<{ word: string; clean: boolean }[]>([]);
  let over = $state(false);
  // Key words given away by a hint.
  let helped = $state<string[]>([]);

  const locale = $derived({ locale: settings.interfaceLocale });
  const related = $derived(target ? relatedForms(target, words) : []);
  const forbiddenForms = $derived(target ? [target, ...related] : []);
  const definition = $derived(target ? (definitions[target] ?? '') : '');
  const spelling = $derived(target ? spokenWord(language as Language, target) : '');
  const done = $derived(rating !== null || revealed);

  // While the learner types, every key word of the meaning they reach lights up, and a forbidden
  // word rings the buzzer at once, so it can still be taken out before the check.
  const ideas = $derived(target ? definitionKeywords(target, definition).map((keyword) => keyword.word) : []);
  const settled = $derived(settledText(draft, ideas));
  const live = $derived(rateDescription(target, definition, settled));
  const found = $derived(ideas.filter((idea) => live.matched.includes(idea)));
  const buzzed = $derived(done ? [] : tabooHits(target, settled));
  const ready = $derived(!done && live.verdict === 'pass');
  const lilithMood = $derived<Mood>(
    rating
      ? rating.verdict === 'pass'
        ? 'happy'
        : 'sad'
      : buzzed.length > 0
        ? 'surprised'
        : found.length > 0
          ? 'happy'
          : 'curious',
  );
  const isBuzzed = (word: string) => buzzed.some((hit) => tabooHits(word, hit).length > 0);

  const dots = $derived(
    Array.from({ length: ROUND }, (_, at): DotState => {
      const word = played[at];
      if (word) return word.clean ? 'right' : 'missed';
      return at === played.length ? 'current' : 'pending';
    }),
  );
  const stampMark = $derived(rating?.verdict === 'pass' ? '✓' : rating?.verdict === 'close' ? '≈' : '✗');

  const verdictText = $derived(
    !rating
      ? ''
      : rating.verdict === 'pass'
        ? m.taboo_result_pass({ score: num(rating.score) }, locale)
        : rating.verdict === 'close'
          ? m.taboo_result_close({ score: num(rating.score) }, locale)
          : m.taboo_result_fail({ score: num(rating.score) }, locale),
  );

  // A new key word plays the next higher note; a forbidden one buzzes.
  let heardFound = 0;
  let heardBuzz = 0;
  $effect(() => {
    const ideasFound = found.length;
    const buzzes = buzzed.length;
    untrack(() => {
      if (!done && ideasFound > heardFound) playComboSound(settings.sound, ideasFound);
      if (buzzes > heardBuzz) playErrorSound(settings.sound, 'vocab');
      heardFound = ideasFound;
      heardBuzz = buzzes;
    });
  });

  function startRound() {
    run.restart();
    played = [];
    over = false;
    start();
  }

  function next() {
    if (played.length < ROUND) return start();
    run.finish(`taboo:${language}:${level}`);
    over = true;
  }

  // One key word of the meaning is shown; using it in the explanation still is the learner's job.
  function hint() {
    const idea = ideas.find((word) => !found.includes(word) && !helped.includes(word));
    if (!idea || done) return;
    helped = [...helped, idea];
    haptic('tap');
    input?.focus();
  }

  function start() {
    // `candidates` is only non-empty when the mode is rendered.
    target = nextTabooWord(candidates, recent);
    recent = [...recent, target].slice(-8);
    draft = '';
    rating = null;
    revealed = false;
    helped = [];
    recorded = '';
    void tick().then(() => input?.focus());
  }

  function check() {
    if (!target || !draft.trim() || done) return;
    const result = rateDescription(target, definition, draft);
    rating = result;
    if (recorded !== target) {
      recorded = target;
      const passed = result.verdict === 'pass';
      logAnswer(language, 'taboo', `TABOO:${target}`, passed, { level, score: result.score / 100 });
      const combo = run.answer(tabooShare(result.score, helped.length));
      played = [...played, { word: target, clean: passed }];
      if (passed) {
        playComboSound(settings.sound, combo + 2);
        haptic('win');
        void settings.recordStreak('taboo_completed');
      } else {
        playErrorSound(settings.sound, 'vocab');
        haptic('error');
        recordMissedWord(language, target);
      }
    }
  }

  // Skipping reveals the word's own description, then moves on.
  function skip() {
    if (!target || done) return;
    run.answer(0);
    played = [...played, { word: target, clean: false }];
    revealed = true;
    recordMissedWord(language, target);
    haptic('tap');
  }

  function onkeydown(event: KeyboardEvent) {
    if (isModalOpen()) return;
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      check();
    }
  }

  // A new language or level starts over with a word from it.
  $effect(() => {
    language;
    level;
    candidates;
    untrack(startRound);
  });

  // The next step takes the focus from the sheet, without scrolling the page.
  const takeFocus = (node: HTMLElement) => node.focus({ preventScroll: true });
</script>

<svelte:window
  onkeydown={(event) => {
    if (isModalOpen()) return;
    if (event.key === 'Escape' && done && !over) next();
  }}
/>

<section
  class="taboo-page relative flex-1 min-h-0 grid overflow-x-hidden overflow-y-auto"
  aria-label={m.mode_taboo({}, locale)}
>
  <h1 class="sr-only">{m.mode_taboo({}, locale)}</h1>

  {#if candidates.length === 0}
    <div
      class="taboo-empty note-play p-[1.25rem] text-accent text-[.9rem] font-extrabold text-center justify-self-center"
    >
      {m.taboo_empty({}, locale)}
    </div>
  {:else if over}
    <div class="taboo-over">
      <RunResult {run} character="lilith">
        <RoundWords entries={played} {language} />
        {#snippet actions()}
          <button type="button" class="btn-play btn-play-go" onclick={startRound} {@attach takeFocus}
            >{m.run_again({}, locale)}</button
          >
        {/snippet}
      </RunResult>
    </div>
  {:else}
    <header class="taboo-top">
      <SessionDots {dots} label="{num(Math.min(played.length + 1, ROUND))} / {num(ROUND)}" />
      <RunHud {run} />
    </header>
    <div class="taboo-set">
      <!-- Wings: a lit marquee on the left, the buzzer on its stand on the right. Both repeat
           what the panel already says, so they are hidden from screen readers. -->
      <aside class="taboo-wing taboo-wing-left" aria-hidden="true">
        <div class="taboo-marquee">
          <span class="taboo-marquee-bulbs"></span>
          <p class="taboo-marquee-title">{m.mode_taboo({}, locale)}</p>
          <span class="taboo-marquee-rule"></span>
          <p class="taboo-marquee-kicker">{m.taboo_kicker({}, locale)}</p>
          <span class="taboo-marquee-bulbs"></span>
        </div>
      </aside>

      <div class="taboo-panel panel-play" class:taboo-panel-done={done}>
        <p class="taboo-kicker m-0 text-center uppercase text-[.8125rem] font-black tracking-[.14em]">
          {m.taboo_kicker({}, locale)}
        </p>

        <!-- The little stage: spotlight, curtains, the word card on its stand and a buzzer. -->
        <div
          class="taboo-showcase relative isolate grid justify-items-center items-end min-h-[8.5rem] pt-[1.35rem] px-8 pb-[2.1rem] overflow-hidden"
          class:taboo-showcase-done={done}
          class:taboo-showcase-pass={rating?.verdict === 'pass'}
          class:taboo-buzz={rating?.verdict === 'fail' || buzzed.length > 0}
        >
          <span class="taboo-spot" aria-hidden="true"></span>
          <span class="taboo-side-curtain taboo-side-curtain-l" aria-hidden="true"></span>
          <span class="taboo-side-curtain taboo-side-curtain-r" aria-hidden="true"></span>
          {#key target}
            <div class="taboo-card">
              <span class="taboo-card-tape" aria-hidden="true"></span>
              <p class="taboo-word" lang={language} dir={direction} style:--letters={[...target].length}>{target}</p>
            </div>
          {/key}
          <span class="taboo-card-stand" aria-hidden="true"></span>
          <div class="taboo-lilith"><Companion id="lilith" mood={lilithMood} /></div>
          <span
            class="taboo-buzzer"
            class:taboo-buzzer-live={rating?.verdict === 'fail' || buzzed.length > 0}
            aria-hidden="true"
          >
            <svg viewBox="0 0 64 64" fill="none">
              <ellipse class="buzzer-shadow" cx="32" cy="57" rx="20" ry="4.5" />
              <path class="buzzer-base" d="M15 50h34l-4 9H19Z" stroke-width="2" />
              <ellipse class="buzzer-rim" cx="32" cy="50" rx="17" ry="6" stroke-width="2" />
              <path class="buzzer-dome" d="M16 50a16 16 0 0 1 32 0Z" stroke-width="2" />
              <circle class="buzzer-shine" cx="26" cy="42" r="3" />
            </svg>
          </span>
        </div>

        {#if !done}
          <div class="taboo-forbidden grid justify-items-center gap-[.38rem] text-center">
            <span class="taboo-forbidden-label">{m.taboo_forbidden_label({}, locale)}</span>
            <span class="taboo-chip-row flex flex-wrap justify-center gap-[.35rem]">
              {#each forbiddenForms as word (word)}
                <span class="taboo-chip taboo-chip-forbidden" class:taboo-chip-buzzed={isBuzzed(word)}>
                  <span class="taboo-chip-text" lang={language} dir={direction}>{word}</span>
                  <span class="taboo-redact" aria-hidden="true"></span>
                </span>
              {/each}
            </span>
            <p class="taboo-warning" aria-live="assertive">
              {#if buzzed.length > 0}{m.taboo_forbidden_used({ words: buzzed.join(', ') }, locale)}{/if}
            </p>
          </div>
        {/if}

        {#if done}
          <!-- Round end: the verdict as a rubber stamp, the notes, the word's meaning and a replay. -->
          <div
            class="taboo-final"
            class:taboo-final-pass={rating?.verdict === 'pass'}
            class:taboo-final-close={rating?.verdict === 'close'}
            class:taboo-final-fail={rating?.verdict === 'fail'}
            class:taboo-final-skip={revealed && !rating}
          >
            {#if rating}
              <ConfettiBurst active={rating.verdict === 'pass'} />
              <div
                class="taboo-stamp"
                class:taboo-stamp-pass={rating.verdict === 'pass'}
                class:taboo-stamp-close={rating.verdict === 'close'}
                class:taboo-stamp-fail={rating.verdict === 'fail'}
                aria-hidden="true"
              >
                <span class="taboo-stamp-stars">★ ★ ★</span>
                <span class="taboo-stamp-mark">{stampMark}</span>
                <span class="taboo-stamp-score">{rating.score}</span>
              </div>
              <p
                class="taboo-verdict"
                class:taboo-pass={rating.verdict === 'pass'}
                class:taboo-close={rating.verdict === 'close'}
                class:taboo-fail={rating.verdict === 'fail'}
                aria-live="polite"
              >
                {verdictText}
              </p>
              {#if rating.forbidden.length > 0}
                <p class="taboo-note taboo-note-error">
                  {m.taboo_forbidden_used({ words: rating.forbidden.join(', ') }, locale)}
                </p>
              {/if}
              {#if rating.matched.length > 0}
                <p class="taboo-note">{m.taboo_matched({}, locale)}</p>
                <span class="taboo-chip-row flex flex-wrap justify-center gap-[.35rem]"
                  >{#each rating.matched as word (word)}<span
                      class="taboo-chip taboo-chip-hit"
                      lang={language}
                      dir={direction}>{word}</span
                    >{/each}</span
                >
              {/if}
              {#if rating.missed.length > 0}
                <p class="taboo-note">{m.taboo_missed({}, locale)}</p>
                <span class="taboo-chip-row flex flex-wrap justify-center gap-[.35rem]"
                  >{#each rating.missed as word (word)}<span class="taboo-chip" lang={language} dir={direction}
                      >{word}</span
                    >{/each}</span
                >
              {/if}
            {:else if revealed}
              <p class="taboo-skipped" aria-live="polite">{m.taboo_skipped({}, locale)}</p>
            {/if}

            {#if definition}
              <div class="taboo-definition grid gap-[.28rem] px-[.8rem] py-[.65rem] rounded-[.7rem]">
                <p class="taboo-definition-label">{m.taboo_meaning({}, locale)}</p>
                <p class="taboo-spelling" lang={language} dir={direction}>{spelling}</p>
                <p class="taboo-definition-text" lang={language} dir={direction}>{definition}</p>
              </div>
            {/if}

            <button class="btn-play btn-play-go" onclick={next} {@attach takeFocus}
              >{played.length < ROUND ? m.taboo_next({}, locale) : m.tutorial_next({}, locale)}</button
            >
          </div>
        {:else}
          <!-- The answer sheet: ruled note paper with a margin line and a pad of holes. -->
          <div class="taboo-pad grid gap-[.45rem] grid-rows-[auto_1fr]">
            <div class="taboo-pad-head flex items-baseline justify-between gap-[.5rem]">
              <label class="taboo-label" for="taboo-input">{m.taboo_input_label({}, locale)}</label>
              {#if helped.length + found.length < ideas.length}
                <button type="button" class="btn-play btn-play-sun btn-play-sm taboo-help" onclick={hint}
                  ><IconHint aria-hidden="true" />{m.idle_hint({}, locale)}</button
                >
              {/if}
            </div>
            <div class="taboo-pad-sheet">
              <span class="taboo-pad-holes" aria-hidden="true"></span>
              <!-- svelte-ignore a11y_autofocus -->
              <textarea
                id="taboo-input"
                bind:this={input}
                bind:value={draft}
                class="taboo-input"
                rows="4"
                maxlength="500"
                lang={language}
                dir={direction}
                placeholder={m.taboo_placeholder({}, locale)}
                {onkeydown}
                autofocus></textarea>
            </div>
            <!-- One blank for every key word of the meaning; it turns green once the text reaches it. -->
            <ul
              class="taboo-ideas"
              role="img"
              aria-label="{m.taboo_matched({}, locale)} {num(found.length)}/{num(ideas.length)}"
            >
              {#each ideas as idea (idea)}
                {@const hit = found.includes(idea)}
                <li
                  class="taboo-idea"
                  class:hit
                  class:helped={!hit && helped.includes(idea)}
                  lang={language}
                  dir={direction}
                >
                  {#if hit || helped.includes(idea)}{idea}{/if}
                </li>
              {/each}
            </ul>
            <div class="taboo-actions flex flex-wrap gap-[.55rem]">
              <button class="btn-play btn-play-go" class:taboo-ready={ready} onclick={check} disabled={!draft.trim()}
                >{m.taboo_check({}, locale)}</button
              >
              <button class="btn-play btn-play-soft" onclick={skip}>{m.taboo_skip({}, locale)}</button>
            </div>
            <p class="taboo-hint flex items-center gap-[.45rem] m-0 text-[.8125rem] font-bold leading-[1.4]">
              <span class="taboo-hint-bulb" aria-hidden="true"></span>{m.taboo_hint({}, locale)}
            </p>
          </div>
        {/if}
      </div>

      <aside class="taboo-wing taboo-wing-right" aria-hidden="true">
        <svg class="taboo-prize" viewBox="0 0 200 260" fill="none">
          <ellipse class="prize-shadow" cx="100" cy="242" rx="62" ry="8" />
          <path class="prize-line" d="M70 236v-64M130 236v-64" stroke-width="5" stroke-linecap="round" />
          <path class="prize-line" d="M56 176h88" stroke-width="4" stroke-linecap="round" />
          <rect class="prize-base" x="44" y="146" width="112" height="30" rx="12" stroke-width="3" />
          <ellipse class="prize-rim" cx="100" cy="146" rx="56" ry="13" stroke-width="3" />
          <path class="prize-dome" d="M48 146a52 44 0 0 1 104 0Z" stroke-width="3" />
          <circle class="prize-shine" cx="82" cy="118" r="7" />
          <path class="prize-line" d="M100 102V70" stroke-width="2" stroke-dasharray="3 6" />
          <path
            class="prize-star"
            d="M100 30l6 15 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1Z"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
          <circle class="prize-spark" cx="64" cy="56" r="3" />
          <circle class="prize-spark" cx="140" cy="46" r="2.2" />
          <circle class="prize-spark" cx="130" cy="76" r="1.8" />
        </svg>
      </aside>
    </div>
  {/if}
</section>

<style>
  /* ---- page and set ----------------------------------------------------------------------- */
  .taboo-page {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(min-content, 1fr);
    gap: var(--mode-gap);
    padding-block: var(--mode-pad-top) var(--mode-pad-bottom);
    padding-inline: var(--layout-gutter);
  }

  .taboo-empty {
    grid-row: 1 / -1;
    place-self: center;
    width: min(100%, 28rem);
  }
  .taboo-set {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    align-items: center;
    width: 100%;
    max-width: 64rem;
    min-width: 0;
    justify-self: center;
    gap: clamp(1rem, 3vw, 2rem);
  }
  .taboo-top {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: 0.55rem;
  }
  .taboo-over {
    position: relative;
    z-index: 1;
    grid-row: 1 / -1;
    display: grid;
    align-content: center;
    padding-block: 0.5rem;
  }
  /* Below a wide desktop there is no room for the wings; the panel takes the whole width. */
  .taboo-wing {
    display: none;
  }

  .taboo-panel {
    position: relative;
    width: min(100%, 30rem);
    /* The word's stage takes whatever height the writing sheet leaves. */
    height: 100%;
    max-height: 46rem;
    display: grid;
    grid-template-rows: auto minmax(8.5rem, 1.4fr) auto minmax(min-content, 1fr);
    gap: clamp(0.6rem, 2.6vw, 0.9rem);
    padding: clamp(0.95rem, 4.2vw, 1.35rem) clamp(0.85rem, 4.2vw, 1.4rem) clamp(1rem, 4vw, 1.25rem);
  }
  .taboo-panel-done {
    height: auto;
    max-height: none;
    grid-template-rows: auto;
  }
  .taboo-panel::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed color-mix(in oklch, var(--ink) 14%, transparent);
    border-radius: 15px 9px 14px 10px;
    pointer-events: none;
  }
  :global(html.dark) .taboo-panel::before {
    border-color: rgba(255, 253, 247, 0.14);
  }

  /* ---- kicker and the mini stage ------------------------------------------------------------ */
  .taboo-kicker {
    color: #a45e38;
  }
  :global(html.dark) .taboo-kicker {
    color: #e6a527;
  }

  .taboo-showcase {
    container-type: size;
    align-content: center;
    border: 2px solid rgba(23, 42, 69, 0.5);
    border-radius: 18px 11px 16px 12px / 12px 16px 11px 18px;
    background:
      radial-gradient(70% 80% at 50% 0%, rgba(255, 236, 176, 0.5), transparent 65%),
      linear-gradient(180deg, #fff8ea, #f3e8d2);
    box-shadow:
      inset 0 0 0 3px rgba(255, 253, 247, 0.5),
      inset 0 -12px 22px rgba(23, 42, 69, 0.1);
    transition:
      background 0.3s ease,
      box-shadow 0.3s ease;
  }
  :global(html.dark) .taboo-showcase {
    border-color: #0b1626;
    background:
      radial-gradient(70% 80% at 50% 0%, rgba(230, 165, 39, 0.16), transparent 65%),
      linear-gradient(180deg, #24466d, #1b3354);
    box-shadow:
      inset 0 0 0 3px rgba(255, 253, 247, 0.08),
      inset 0 -12px 22px rgba(0, 0, 0, 0.3);
  }
  /* Lilith watches from the foot of the stage once it is high enough for her. */
  .taboo-lilith {
    position: absolute;
    inset-block-end: 0.3rem;
    inset-inline-start: 1.9rem;
    display: none;
  }
  .taboo-lilith :global(.companion-character) {
    width: 3.6rem;
    height: 4.4rem;
  }
  @container (min-height: 13rem) {
    .taboo-lilith {
      display: block;
    }
  }
  .taboo-showcase-pass {
    box-shadow:
      inset 0 0 0 3px rgba(52, 130, 77, 0.35),
      inset 0 -12px 22px rgba(52, 130, 77, 0.12);
  }
  .taboo-showcase-done {
    filter: saturate(0.92);
  }

  /* The cone of light from the flies. */
  .taboo-spot {
    position: absolute;
    inset: -4% -10% auto;
    z-index: -1;
    height: 85%;
    background: radial-gradient(
      50% 70% at 50% 0%,
      rgba(255, 232, 160, 0.65),
      rgba(255, 232, 160, 0.14) 55%,
      transparent 75%
    );
    clip-path: polygon(44% 0, 56% 0, 84% 100%, 16% 100%);
    mix-blend-mode: screen;
    pointer-events: none;
  }
  :global(html.dark) .taboo-spot {
    background: radial-gradient(
      50% 70% at 50% 0%,
      rgba(255, 232, 160, 0.3),
      rgba(255, 232, 160, 0.06) 55%,
      transparent 75%
    );
  }

  /* Two curtain edges inside the little stage. */
  .taboo-side-curtain {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1.5rem;
    background: repeating-linear-gradient(90deg, #b5643c 0 5px, #8a4527 5px 7px, #c1754f 7px 12px);
    opacity: 0.85;
    pointer-events: none;
  }
  .taboo-side-curtain-l {
    inset-inline-start: 0;
    clip-path: polygon(0 0, 100% 0, 68% 12%, 100% 30%, 64% 50%, 100% 72%, 72% 88%, 100% 100%, 0 100%);
  }
  .taboo-side-curtain-r {
    inset-inline-end: 0;
    clip-path: polygon(100% 0, 0 0, 32% 12%, 0 30%, 36% 50%, 0 72%, 28% 88%, 0 100%, 100% 100%);
  }
  :global(html.dark) .taboo-side-curtain {
    background: repeating-linear-gradient(90deg, #8a4527 0 5px, #5f2f1b 5px 7px, #a0552f 7px 12px);
  }

  /* The word card: inked paper, taped on, tilted a hair. */
  .taboo-card {
    position: relative;
    display: grid;
    place-items: center;
    min-width: min(80%, 18rem);
    max-width: 100%;
    padding: 0.95rem 1.5rem 1.05rem;
    border: 2px solid #172a45;
    border-radius: 12px 8px 11px 9px;
    background: #fffdf7;
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.55),
      inset 0 0 0 3px #fffdf7,
      inset 0 0 0 4px rgba(23, 42, 69, 0.16);
    rotate: -1.2deg;
    animation: taboo-card-in 0.45s var(--ease-spring) both;
  }
  :global(html.dark) .taboo-card {
    border-color: #0b1626;
    background: #2b4a73;
    box-shadow:
      3px 4px 0 #0b1626,
      inset 0 0 0 3px #2b4a73,
      inset 0 0 0 4px rgba(255, 253, 247, 0.16);
  }
  .taboo-card-tape {
    position: absolute;
    top: -0.6rem;
    inset-inline: 0;
    width: 4.2rem;
    height: 1.1rem;
    margin-inline: auto;
    rotate: -3deg;
    border-radius: 2px;
    background: color-mix(in oklch, var(--sun) 55%, transparent);
    opacity: 0.7;
    box-shadow: inset 0 0 0 1px rgba(23, 42, 69, 0.12);
  }
  .taboo-word {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    /* A long word gets smaller letters rather than a break in the middle. */
    font-size: clamp(1.2rem, calc((100cqi - 6.6rem) / var(--letters) / 0.74), 3rem);
    line-height: 1.05;
    text-align: center;
    overflow-wrap: anywhere;
  }
  :global(html.dark) .taboo-word {
    color: #fffdf7;
  }

  /* The shelf the card rests on, plus the shadow under it. */
  .taboo-card-stand {
    width: min(84%, 15rem);
    height: 0.5rem;
    margin-top: -0.25rem;
    border-top: 3px solid #172a45;
    border-radius: 50%;
    background: linear-gradient(180deg, rgba(23, 42, 69, 0.18), transparent);
  }
  :global(html.dark) .taboo-card-stand {
    border-color: #fffdf7;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.35), transparent);
  }

  /* The buzzer in the corner of the stage: idle grey-red, then flashing on a fail. */
  .taboo-buzzer {
    position: absolute;
    inset-inline-end: 0.7rem;
    inset-block-end: 0.55rem;
    width: 2.5rem;
    height: 2.5rem;
    filter: drop-shadow(1px 2px 0 rgba(23, 42, 69, 0.25));
  }
  .taboo-buzzer svg {
    width: 100%;
    height: 100%;
  }
  .buzzer-shadow {
    fill: rgba(23, 42, 69, 0.16);
  }
  .buzzer-base {
    fill: #e6d9c2;
    stroke: #172a45;
  }
  .buzzer-rim {
    fill: #fffdf7;
    stroke: #172a45;
  }
  .buzzer-dome {
    fill: #c0392b;
    stroke: #172a45;
  }
  .buzzer-shine {
    fill: rgba(255, 255, 255, 0.55);
  }
  :global(html.dark) .buzzer-base {
    fill: #2b3d57;
    stroke: #fffdf7;
  }
  :global(html.dark) .buzzer-rim {
    fill: #213a5d;
    stroke: #fffdf7;
  }
  :global(html.dark) .buzzer-dome {
    stroke: #0b1626;
  }
  .taboo-buzzer-live {
    animation: taboo-buzzer 0.5s ease;
  }
  .taboo-buzzer-live .buzzer-dome {
    animation: taboo-buzzer-dome 0.5s ease;
  }
  @keyframes taboo-buzzer {
    20%,
    60% {
      transform: translate(-2px, 0) rotate(-4deg);
    }
    40%,
    80% {
      transform: translate(2px, 0) rotate(4deg);
    }
  }
  @keyframes taboo-buzzer-dome {
    30%,
    70% {
      fill: #ffd34d;
    }
  }

  /* A failed round shakes the whole little stage once. */
  .taboo-buzz {
    animation: taboo-shake 0.45s ease;
  }
  @keyframes taboo-shake {
    15%,
    65% {
      translate: -4px 0;
    }
    35%,
    85% {
      translate: 4px 0;
    }
    50% {
      translate: -2px 0;
    }
  }

  @keyframes taboo-card-in {
    from {
      opacity: 0;
      scale: 0.82;
      rotate: -5deg;
    }
  }

  .taboo-chip-forbidden.taboo-chip-buzzed,
  :global(html.dark) .taboo-chip-forbidden.taboo-chip-buzzed {
    border-color: #b4362c;
    background: #b4362c;
    color: #fffdf7;
  }

  /* ---- forbidden words: stamped "do not say" chips ----------------------------------------- */
  .taboo-forbidden-label {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.08rem 0.55rem;
    border: 1.5px dashed rgba(180, 54, 44, 0.6);
    border-radius: 0.35rem;
    color: #a33027;
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    rotate: -1deg;
  }
  :global(html.dark) .taboo-forbidden-label {
    color: #f08a80;
    border-color: rgba(240, 138, 128, 0.55);
  }
  .taboo-chip {
    position: relative;
    display: inline-block;
    padding: 0.18rem 0.5rem;
    border: 1px solid rgba(23, 42, 69, 0.22);
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.04);
    color: #172a45;
    font-size: 0.84rem;
    font-weight: 800;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  .taboo-chip-forbidden {
    padding: 0.2rem 0.55rem 0.28rem;
    border: 2px solid rgba(180, 54, 44, 0.55);
    border-radius: 0.4rem 0.3rem 0.45rem 0.35rem;
    background: repeating-linear-gradient(-45deg, rgba(180, 54, 44, 0.06) 0 4px, transparent 4px 8px), #fffdf7;
    color: #a33027;
    font-size: 0.82rem;
    font-weight: 900;
    rotate: -1deg;
    box-shadow: 1.5px 2px 0 rgba(180, 54, 44, 0.18);
    animation: taboo-chip-in 0.3s var(--ease-spring) both;
  }
  .taboo-chip-forbidden:nth-child(2n) {
    rotate: 1.2deg;
  }
  .taboo-chip-forbidden:nth-child(3n) {
    rotate: -0.6deg;
  }
  .taboo-chip-text {
    position: relative;
  }
  /* A marker scrawl under the word instead of a full blackout: the word stays readable. */
  .taboo-redact {
    position: absolute;
    inset-inline: 0.4rem;
    bottom: 0.24rem;
    height: 2px;
    border-radius: 2px;
    background: #b4362c;
    opacity: 0.55;
    transform: rotate(-0.6deg);
  }
  @keyframes taboo-chip-in {
    from {
      opacity: 0;
      scale: 0.7;
    }
  }

  .taboo-chip-hit {
    border-color: rgba(52, 130, 77, 0.45);
    background: rgba(52, 130, 77, 0.12);
    color: #256b3c;
  }
  :global(html.dark) .taboo-chip {
    border-color: rgba(255, 253, 247, 0.28);
    background: rgba(255, 253, 247, 0.06);
    color: #fffdf7;
  }
  :global(html.dark) .taboo-chip-forbidden {
    border-color: rgba(240, 138, 128, 0.5);
    background: repeating-linear-gradient(-45deg, rgba(240, 138, 128, 0.08) 0 4px, transparent 4px 8px), #172a45;
    color: #f08a80;
  }
  :global(html.dark) .taboo-chip-hit {
    border-color: rgba(127, 192, 143, 0.5);
    background: rgba(127, 192, 143, 0.13);
    color: #7fc08f;
  }

  /* ---- answer pad -------------------------------------------------------------------------- */
  .taboo-label {
    color: #172a45;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  :global(html.dark) .taboo-label {
    color: #fffdf7;
  }

  .taboo-pad-sheet {
    position: relative;
    isolation: isolate;
    border: 2px solid rgba(23, 42, 69, 0.5);
    border-radius: 10px 7px 11px 8px;
    background:
      repeating-linear-gradient(
        180deg,
        transparent 0 calc(1.65rem - 1px),
        rgba(23, 42, 69, 0.14) calc(1.65rem - 1px) 1.65rem
      ),
      #fffdf7;
    box-shadow: 2px 3px 0 rgba(23, 42, 69, 0.14);
    overflow: hidden;
  }
  .taboo-pad-sheet::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline-start: 2.1rem;
    z-index: 0;
    width: 1.5px;
    background: rgba(192, 57, 43, 0.32);
    pointer-events: none;
  }
  :global(html.dark) .taboo-pad-sheet {
    border-color: rgba(255, 253, 247, 0.3);
    background:
      repeating-linear-gradient(
        180deg,
        transparent 0 calc(1.65rem - 1px),
        rgba(255, 253, 247, 0.12) calc(1.65rem - 1px) 1.65rem
      ),
      #172a45;
    box-shadow: 2px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .taboo-pad-sheet::before {
    background: rgba(240, 138, 128, 0.3);
  }
  .taboo-pad-holes {
    position: absolute;
    inset-block: 0.6rem;
    inset-inline-start: 0.55rem;
    z-index: 2;
    width: 0.5rem;
    background: radial-gradient(circle, rgba(23, 42, 69, 0.28) 0 0.16rem, transparent 0.17rem) 0 0 / 0.5rem 1.1rem
      repeat-y;
    pointer-events: none;
  }
  :global(html.dark) .taboo-pad-holes {
    background: radial-gradient(circle, rgba(255, 253, 247, 0.3) 0 0.16rem, transparent 0.17rem) 0 0 / 0.5rem 1.1rem
      repeat-y;
  }

  .taboo-input {
    position: relative;
    z-index: 1;
    display: block;
    width: 100%;
    height: 100%;
    min-height: 6.6rem;
    padding-block: 0.55rem;
    padding-inline: 2.6rem 0.8rem;
    border: 0;
    background: transparent;
    color: #172a45;
    caret-color: var(--skill-play);
    font-family: 'DM Sans', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.65rem;
    resize: none;
  }
  .taboo-input::placeholder {
    color: rgba(23, 42, 69, 0.4);
    font-weight: 600;
  }
  .taboo-input:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: -4px;
    border-radius: 8px;
  }
  :global(html.dark) .taboo-input {
    color: #fffdf7;
  }
  :global(html.dark) .taboo-input::placeholder {
    color: rgba(255, 253, 247, 0.42);
  }

  /* The key words of the meaning: blanks that turn into green word tiles while the learner types. */
  .taboo-ideas {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .taboo-idea {
    display: grid;
    place-items: center;
    min-width: 2.4rem;
    min-height: 1.75rem;
    padding: 0.1rem 0.6rem;
    border: 2px dashed color-mix(in srgb, var(--text) 32%, transparent);
    border-radius: 0.6rem 0.45rem 0.65rem 0.5rem;
    font-size: 0.875rem;
    font-weight: 800;
    line-height: 1.2;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease;
  }
  .taboo-idea.helped {
    border-color: var(--sun);
    background: color-mix(in srgb, var(--sun) 16%, transparent);
  }
  .taboo-idea.hit {
    border-style: solid;
    border-color: var(--go);
    background: color-mix(in srgb, var(--go) 20%, var(--surface));
    animation: play-pop 0.35s var(--ease-spring);
  }
  /* Enough key words for a pass: the check button calls for the tap. */
  .taboo-ready {
    animation: taboo-ready 1.4s ease-in-out infinite;
  }
  @keyframes taboo-ready {
    50% {
      scale: 1.03;
      filter: brightness(1.08);
    }
  }
  .taboo-warning {
    min-height: 1.2rem;
    margin: 0;
    color: #a33027;
    font-size: 0.875rem;
    font-weight: 900;
    line-height: 1.2;
  }
  :global(html.dark) .taboo-warning {
    color: #f08a80;
  }

  .taboo-actions .btn-play {
    flex: 1 1 8rem;
    justify-content: center;
  }

  .taboo-help {
    margin-block: -0.2rem;
  }
  .taboo-hint {
    color: rgba(23, 42, 69, 0.65);
  }
  :global(html.dark) .taboo-hint {
    color: rgba(255, 253, 247, 0.62);
  }
  .taboo-hint-bulb {
    flex: none;
    width: 0.85rem;
    height: 0.85rem;
    border: 1.5px solid rgba(23, 42, 69, 0.5);
    border-radius: 50% 50% 45% 45%;
    background: radial-gradient(circle at 40% 35%, #ffe9a8, #e6a527);
    box-shadow: 0 0 0 2px rgba(230, 165, 39, 0.18);
  }
  :global(html.dark) .taboo-hint-bulb {
    border-color: rgba(255, 253, 247, 0.5);
  }

  /* ---- round end --------------------------------------------------------------------------- */
  .taboo-final {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 1.2rem 0.85rem 1rem;
    border: 2px dashed rgba(23, 42, 69, 0.3);
    border-radius: 16px 10px 15px 11px / 11px 15px 10px 16px;
    background: linear-gradient(180deg, rgba(230, 165, 39, 0.1), rgba(255, 253, 247, 0.6));
    text-align: center;
    animation: taboo-final-in 0.5s var(--ease-spring) both;
  }
  :global(html.dark) .taboo-final {
    border-color: rgba(255, 253, 247, 0.22);
    background: linear-gradient(180deg, rgba(230, 165, 39, 0.12), rgba(23, 42, 69, 0.35));
  }
  .taboo-final-pass {
    border-color: color-mix(in oklch, #34824d 45%, transparent);
  }
  .taboo-final-close {
    border-color: color-mix(in oklch, #c9832f 45%, transparent);
  }
  .taboo-final-fail {
    border-color: color-mix(in oklch, #b54442 40%, transparent);
  }
  .taboo-final-skip {
    border-color: color-mix(in oklch, #a45e38 35%, transparent);
  }
  @keyframes taboo-final-in {
    from {
      opacity: 0;
      translate: 0 0.6rem;
      scale: 0.96;
    }
  }

  /* The verdict stamp: double inked border, a mark and the score, landing tilted. */
  .taboo-stamp {
    display: grid;
    justify-items: center;
    gap: 0.02rem;
    min-width: 5.6rem;
    padding: 0.35rem 0.7rem 0.4rem;
    border: 3px double currentColor;
    border-radius: 0.5rem;
    background: rgba(255, 253, 247, 0.65);
    color: var(--clay-text);
    opacity: 0.92;
    rotate: -7deg;
    transform-origin: 50% 60%;
    animation: taboo-stamp 0.45s cubic-bezier(0.2, 1.4, 0.4, 1) both;
  }
  :global(html.dark) .taboo-stamp {
    background: rgba(23, 42, 69, 0.55);
  }
  .taboo-stamp-pass {
    color: #256b3c;
  }
  .taboo-stamp-close {
    color: var(--clay-text);
  }
  .taboo-stamp-fail {
    color: #a33027;
  }
  :global(html.dark) .taboo-stamp-pass {
    color: var(--skill-grammar);
  }
  :global(html.dark) .taboo-stamp-fail {
    color: var(--skill-speak);
  }
  .taboo-stamp-stars {
    font-size: 0.55rem;
    letter-spacing: 0.25em;
    line-height: 1;
  }
  .taboo-stamp-mark {
    font-size: 1.15rem;
    font-weight: 900;
    line-height: 1;
  }
  .taboo-stamp-score {
    font-family: 'DM Serif Display', serif;
    font-size: 1.3rem;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  @keyframes taboo-stamp {
    from {
      opacity: 0;
      scale: 1.7;
    }
    60% {
      opacity: 1;
      scale: 0.95;
    }
    to {
      scale: 1;
    }
  }

  .taboo-verdict {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 900;
    line-height: 1.35;
  }
  .taboo-pass {
    color: #256b3c;
  }
  .taboo-close {
    color: #a45e38;
  }
  .taboo-fail {
    color: #a33027;
  }
  .taboo-note {
    margin: 0;
    color: rgba(23, 42, 69, 0.7);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .taboo-note-error {
    color: #a33027;
    text-transform: none;
    letter-spacing: 0;
    font-size: 0.875rem;
  }
  .taboo-skipped {
    margin: 0;
    color: #a45e38;
    font-size: 0.84rem;
    font-weight: 800;
  }

  .taboo-definition {
    border: 1px solid rgba(23, 42, 69, 0.16);
    background: rgba(23, 42, 69, 0.04);
    text-align: center;
  }
  .taboo-definition-label {
    margin: 0;
    color: rgba(23, 42, 69, 0.55);
    font-size: 0.72rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .taboo-definition-text {
    margin: 0;
    color: rgba(23, 42, 69, 0.82);
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .taboo-spelling {
    margin: 0;
    color: #a45e38;
    font-family: 'DM Serif Display', serif;
    font-size: 1.05rem;
  }
  :global(html.dark) .taboo-definition {
    border-color: rgba(255, 253, 247, 0.18);
    background: rgba(255, 253, 247, 0.05);
  }
  :global(html.dark) .taboo-definition-label {
    color: rgba(255, 253, 247, 0.55);
  }
  :global(html.dark) .taboo-definition-text {
    color: rgba(255, 253, 247, 0.82);
  }
  :global(html.dark) .taboo-spelling {
    color: #e6a527;
  }
  :global(html.dark) .taboo-note {
    color: rgba(255, 253, 247, 0.62);
  }
  :global(html.dark) .taboo-pass {
    color: #7fc08f;
  }
  :global(html.dark) .taboo-close {
    color: #e6a527;
  }
  :global(html.dark) .taboo-fail,
  :global(html.dark) .taboo-note-error {
    color: #f08a80;
  }
  :global(html.dark) .taboo-skipped {
    color: #e6a527;
  }

  /* ---- wings ------------------------------------------------------------------------------- */
  .taboo-marquee {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.55rem;
    /* The paper caps the wing column well below 14rem, so a fixed width would be clipped. */
    width: min(14rem, 100%);
    padding: 1.3rem 1rem 1.5rem;
    border: 2px solid #172a45;
    border-radius: 14px 9px 13px 10px / 10px 13px 9px 14px;
    background: radial-gradient(circle at 50% 0%, rgba(230, 165, 39, 0.18), transparent 65%), #fffdf7;
    box-shadow: 5px 6px 0 rgba(23, 42, 69, 0.16);
    rotate: -2.5deg;
  }
  :global(html.dark) .taboo-marquee {
    background: radial-gradient(circle at 50% 0%, rgba(230, 165, 39, 0.16), transparent 65%), #213a5d;
    border-color: rgba(255, 253, 247, 0.4);
    box-shadow: 5px 6px 0 rgba(0, 0, 0, 0.28);
  }
  .taboo-marquee-bulbs {
    width: 100%;
    height: 0.5rem;
    background: radial-gradient(circle, #e6a527 0 0.16rem, transparent 0.17rem) 0 50% / 0.9rem 0.5rem repeat-x;
    opacity: 0.85;
  }
  .taboo-marquee-title {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: 1.55rem;
    line-height: 1.05;
    text-align: center;
  }
  :global(html.dark) .taboo-marquee-title {
    color: #fffdf7;
  }
  .taboo-marquee-rule {
    width: 80%;
    height: 2px;
    background: currentColor;
    opacity: 0.22;
  }
  .taboo-marquee-kicker {
    margin: 0;
    color: #a45e38;
    font-size: 0.72rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    line-height: 1.3;
    text-align: center;
    text-transform: uppercase;
  }
  :global(html.dark) .taboo-marquee-kicker {
    color: #e6a527;
  }

  .taboo-prize {
    width: min(clamp(9rem, 12vw, 12rem), 100%);
    height: auto;
    rotate: 1.5deg;
    filter: drop-shadow(0 10px 10px rgba(23, 42, 69, 0.12));
  }
  .prize-line {
    fill: none;
    stroke: #172a45;
  }
  .prize-base {
    fill: #e6d9c2;
    stroke: #172a45;
  }
  .prize-rim {
    fill: #fffdf7;
    stroke: #172a45;
  }
  .prize-dome {
    fill: #c0392b;
    stroke: #172a45;
  }
  .prize-shine {
    fill: rgba(255, 255, 255, 0.55);
  }
  .prize-star {
    fill: #e6a527;
    stroke: #172a45;
  }
  .prize-spark {
    fill: #e6a527;
    opacity: 0.7;
  }
  .prize-shadow {
    fill: rgba(23, 42, 69, 0.16);
  }
  :global(html.dark) .prize-line {
    stroke: #fffdf7;
  }
  :global(html.dark) .prize-base {
    fill: #2b3d57;
    stroke: #fffdf7;
  }
  :global(html.dark) .prize-rim {
    fill: #213a5d;
    stroke: #fffdf7;
  }
  :global(html.dark) .prize-dome {
    stroke: #0b1626;
  }
  :global(html.dark) .prize-star {
    stroke: #0b1626;
  }

  /* The wings only earn their space once the paper is at its widest (it tops out at 900px), so
     they appear from 1280px rather than at 900px where the column is barely a sliver. */
  @media (min-width: 1280px) {
    .taboo-set {
      grid-template-columns: minmax(0, 1fr) minmax(0, 30rem) minmax(0, 1fr);
      align-items: center;
    }
    .taboo-wing {
      display: grid;
      justify-items: center;
    }
    .taboo-wing-left {
      justify-items: end;
    }
    .taboo-wing-right {
      justify-items: start;
    }
  }

  /* The key combination in the tip needs a keyboard; the tutorial tells the rest. */
  @media (hover: none), (max-width: 480px) {
    .taboo-hint {
      display: none;
    }
  }

  @media (max-width: 420px) {
    .taboo-panel {
      padding: 0.8rem 0.65rem 1rem;
    }
    .taboo-showcase {
      padding-inline: 1.6rem;
    }
    .taboo-chip-forbidden {
      font-size: 0.76rem;
    }
  }
  @media (max-height: 44rem) {
    .taboo-panel {
      grid-template-rows: auto minmax(7rem, 1.4fr) auto minmax(min-content, 1fr);
      gap: 0.5rem;
      padding-block: 0.7rem 0.8rem;
    }
    .taboo-showcase {
      min-height: 7rem;
      padding-block: 1rem 1.6rem;
    }
    .taboo-pad {
      gap: 0.3rem;
    }
    .taboo-input {
      min-height: 5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .taboo-card,
    .taboo-chip-forbidden,
    .taboo-final,
    .taboo-stamp,
    .taboo-idea,
    .taboo-ready,
    .taboo-buzz,
    .taboo-buzzer-live,
    .taboo-buzzer-live .buzzer-dome {
      animation: none;
    }
    .taboo-idea {
      transition: none;
    }
  }
</style>
