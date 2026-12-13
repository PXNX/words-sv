<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { learnLocale } from '#lib/i18n/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordDefinitions, type Language } from '#lib/data/vocabulary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { buildDeck, isMatch, pairsCandidates, pickPairs, type PairsCard } from './pairs';
  import { moveInGrid, type GridKey } from '#lib/learn/gridNav.js';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { onDestroy, untrack } from 'svelte';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import PairsScenery from './PairsScenery.svelte';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  const PAIR_COUNT = 6;
  let deck = $state<PairsCard[]>([]);
  let flipped = $state<number[]>([]);
  let matched = $state<Set<string>>(new Set());
  let locked = $state(false);
  let moves = $state(0);
  let recent = $state<string[]>([]);
  let won = $state(false);
  let recorded = '';
  let pairCount = $state(PAIR_COUNT);
  let winCombo = $state(0);

  const locale = $derived(settings.interfaceLocale);
  const learn = $derived({ locale: learnLocale(settings.lang) });
  const layout = $derived(keyboardLayoutFor(language));
  // Words and definitions are shown in the learning language, so they follow its direction.
  const direction = $derived(scriptDirection(language as Language));
  const definitions = $derived(wordDefinitions[language as Language] ?? {});
  const candidates = $derived(pairsCandidates(words, definitions, layout));
  const lilithMood = $derived<Mood>(won ? 'happy' : flipped.length === 1 ? 'curious' : 'happy');
  const lilithLine = $derived(won ? m.pairs_lilith_win({}, learn) : '');

  // Read-only views of the round for the HUD: how many pairs are in, and the daily streak.
  const pairsFound = $derived(matched.size);
  const streakDays = $derived(settings.streak.streakCount);
  // The two cards of a wrong flip stay face up for a moment; they shake while they do.
  const mismatch = $derived(locked && flipped.length === 2);

  // The mismatch flip-back; a new round or leaving the page must not let it fire late.
  let flipBack: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(flipBack));

  function start() {
    if (candidates.length < 2) return;
    clearTimeout(flipBack);
    pairCount = Math.min(PAIR_COUNT, candidates.length);
    const pairs = pickPairs(candidates, pairCount, recent);
    recent = [...recent, ...pairs.map((p) => p.word)].slice(-24);
    deck = buildDeck(pairs);
    flipped = [];
    matched = new Set();
    locked = false;
    moves = 0;
    won = false;
    recorded = '';
  }

  function flip(card: PairsCard) {
    if (locked || won) return;
    if (matched.has(card.pairId)) return;
    if (flipped.includes(card.id)) return;
    if (flipped.length >= 2) return;

    flipped = [...flipped, card.id];
    haptic('tap');

    if (flipped.length === 2) {
      moves += 1;
      const [aId, bId] = flipped;
      const a = deck.find((c) => c.id === aId);
      const b = deck.find((c) => c.id === bId);
      if (a && b && isMatch(a, b)) {
        const next = new Set(matched);
        next.add(a.pairId);
        matched = next;
        flipped = [];
        playSuccessSound(settings.sound, 'vocab');
        haptic('success');
        if (next.size === pairCount && deck.length > 0) {
          won = true;
          winCombo += 1;
          playSuccessSound(settings.sound, 'pronunciation');
          haptic('win');
          if (recorded !== 'win') {
            recorded = 'win';
            logAnswer(language, 'pairs', `PAIRS:${level}`, true);
            void settings.recordStreak('pairs_completed');
          }
        }
      } else {
        locked = true;
        playErrorSound(settings.sound, 'vocab');
        haptic('error');
        flipBack = setTimeout(() => {
          flipped = [];
          locked = false;
        }, 700);
      }
    }
  }

  // A desktop walks the board with the arrow keys; Enter or Space flips the focused card.
  function onCardKeydown(event: KeyboardEvent) {
    const key = event.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    const grid = (event.currentTarget as HTMLElement).closest('.pairs-grid');
    if (!grid) return;
    const cards = [...grid.querySelectorAll<HTMLButtonElement>('.pairs-card')];
    const index = cards.indexOf(document.activeElement as HTMLButtonElement);
    const next = moveInGrid(index, key as GridKey, 4, cards.length, document.documentElement.dir === 'rtl');
    if (next < 0) return;
    event.preventDefault();
    cards[next]?.focus();
  }
  function isFaceUp(card: PairsCard): boolean {
    return flipped.includes(card.id) || matched.has(card.pairId);
  }

  $effect(() => {
    language;
    level;
    candidates;
    untrack(start);
  });
</script>

<section
  class="pairs-page relative flex-1 min-h-0 grid grid-rows-[1fr_auto] content-stretch gap-[clamp(.75rem,2.5vw,1rem)] pt-[clamp(1.25rem,7svh,4rem)] px-[clamp(.8rem,3vw,1.25rem)] pb-[clamp(1rem,3vw,1.5rem)] overflow-x-hidden overflow-y-auto"
  aria-label={m.mode_pairs({}, { locale })}
>
  <h1 class="sr-only">{m.mode_pairs({}, { locale })}</h1>

  {#if candidates.length < 2}
    <div class="note-play relative p-[1.25rem] text-accent text-[.9rem] font-extrabold text-center">
      {m.pairs_empty({}, { locale })}
    </div>
  {:else}
    <div class="pairs-stage relative z-[1] grid place-items-center w-full min-h-full py-[clamp(.5rem,3vw,1.5rem)]">
      <PairsScenery />
      <div class="panel-play pairs-panel">
        {#if winCombo >= 2}
          {#key winCombo}
            <p class="pairs-combo" aria-live="polite">
              <IconFire class="pairs-combo-icon" aria-hidden="true" />
              {m.game_combo({ count: String(winCombo) }, { locale: settings.interfaceLocale })}
            </p>
          {/key}
        {/if}

        <div class="pairs-hud flex flex-wrap items-end justify-center gap-[.4rem_.7rem] w-full">
          <Companion id="lilith" mood={lilithMood} line={lilithLine} />
          <div class="pairs-chips flex flex-wrap items-center justify-center gap-[.35rem]">
            <span class="pairs-chip">
              <svg class="pairs-chip-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20 11a8 8 0 1 0-2.3 5.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <path
                  d="M20 4v7h-7"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              {m.pairs_moves({ count: String(moves) }, { locale })}
            </span>
            <div
              class="pairs-meter pairs-chip"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax={pairCount}
              aria-valuenow={pairsFound}
              aria-label={m.mode_pairs({}, { locale })}
            >
              <span class="pairs-meter-dots flex gap-[.18rem]" aria-hidden="true">
                {#each Array(pairCount) as _, i (i)}
                  <span class="pairs-meter-dot" class:on={i < pairsFound}></span>
                {/each}
              </span>
              <span class="pairs-meter-count" aria-hidden="true"
                >{pairsFound}<span class="pairs-meter-sep">/</span>{pairCount}</span
              >
            </div>
            {#if streakDays > 0}
              <span
                class="pairs-chip pairs-chip-streak"
                role="img"
                aria-label={`${m.streak({}, { locale })}: ${streakDays}`}
              >
                <IconFire class="pairs-chip-icon" aria-hidden="true" />
                <span aria-hidden="true">{streakDays}</span>
              </span>
            {/if}
          </div>
        </div>

        <div class="pairs-grid grid grid-cols-4 gap-2 w-full" role="group" aria-label={m.pairs_grid({}, { locale })}>
          {#each deck as card, i (card.id)}
            {@const faceUp = isFaceUp(card)}
            {@const isMatched = matched.has(card.pairId)}
            <button
              type="button"
              class="pairs-card relative aspect-[3/4] p-0 border-0 rounded-xl cursor-pointer [perspective:900px] touch-manipulation"
              class:face-up={faceUp}
              class:matched={isMatched}
              class:mismatch={mismatch && flipped.includes(card.id)}
              onclick={() => flip(card)}
              onkeydown={onCardKeydown}
              aria-label={faceUp ? card.text : m.pairs_hidden({}, { locale })}
              aria-pressed={faceUp}
            >
              <span class="pairs-inner pop-in absolute inset-0 block" style="animation-delay: {i * 35}ms">
                <span
                  class="pairs-front absolute inset-0 grid place-items-center p-[.35rem] overflow-hidden"
                  aria-hidden="true"
                >
                  <span class="pairs-front-glyph">?</span>
                </span>
                <span
                  class="pairs-back absolute inset-0 grid place-items-center p-[.35rem] overflow-hidden"
                  class:pairs-def={card.kind === 'definition'}
                >
                  <span
                    class="pairs-text relative z-[1] text-[clamp(.62rem,2.4vw,.82rem)] font-extrabold leading-[1.25] text-center [overflow-wrap:anywhere] [hyphens:auto]"
                    lang={language}
                    dir={direction}>{card.text}</span
                  >
                </span>
              </span>
            </button>
          {/each}
        </div>

        {#if won}
          <div class="pairs-win" role="status">
            <ConfettiBurst active={won} />
            <span class="pairs-win-rays" aria-hidden="true"></span>
            <svg class="pairs-win-star" viewBox="0 0 48 48" aria-hidden="true">
              <path
                d="M24 4.5 28.6 17.4 42.5 18.2 31.6 26.8 35.2 40.4 24 32.8 12.8 40.4 16.4 26.8 5.5 18.2 19.4 17.4Z"
              />
            </svg>
            <p class="pairs-win-title">{m.pairs_win({ count: String(moves) }, learn)}</p>
            <div class="pairs-win-stats flex flex-wrap justify-center gap-[.3rem]">
              <span class="pairs-chip">
                <svg class="pairs-chip-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M20 11a8 8 0 1 0-2.3 5.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                  <path
                    d="M20 4v7h-7"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                {m.pairs_moves({ count: String(moves) }, { locale })}
              </span>
              <span class="pairs-chip" aria-hidden="true">
                <svg class="pairs-chip-icon" viewBox="0 0 24 24" fill="none">
                  <path
                    d="m5 12 4.5 4.5L19 7"
                    stroke="currentColor"
                    stroke-width="2.4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                {pairCount}<span class="pairs-meter-sep">/</span>{pairCount}
              </span>
            </div>
            <button class="btn-play btn-play-go mt-[.2rem]" onclick={start}>{m.pairs_next({}, { locale })}</button>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</section>

<style>
  /* The section paints the wall base colour, the scenery adds the pattern on top of it. */
  .pairs-page {
    background-color: #f3ebdb;
  }
  :global(html.dark) .pairs-page {
    background-color: #172a45;
  }

  /* The play panel is the card table: an ink outline, a hard shadow and a dashed inlay. */
  .pairs-panel {
    position: relative;
    display: grid;
    justify-items: center;
    align-content: center;
    gap: 0.8rem;
    width: min(100%, 34rem);
    padding: clamp(0.85rem, 3.5vw, 1.2rem);
  }
  .pairs-panel::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed color-mix(in oklch, var(--ink) 14%, transparent);
    border-radius: 15px 9px 14px 10px;
    pointer-events: none;
  }
  :global(html.dark) .pairs-panel::before {
    border-color: rgba(255, 253, 247, 0.14);
  }

  /* Small paper pills for the HUD numbers. */
  .pairs-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.22rem 0.55rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 999px;
    background: #fffdf7;
    color: #172a45;
    box-shadow: 1.5px 1.5px 0 rgba(23, 42, 69, 0.16);
    font-size: 0.76rem;
    font-weight: 800;
    line-height: 1.2;
    white-space: nowrap;
  }
  :global(html.dark) .pairs-chip {
    background: #172a45;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.3);
    box-shadow: 1.5px 1.5px 0 rgba(0, 0, 0, 0.3);
  }
  .pairs-chip :global(.pairs-chip-icon) {
    width: 0.95rem;
    height: 0.95rem;
    flex: none;
    color: var(--skill-play);
  }
  .pairs-chip-streak {
    border-color: color-mix(in oklch, #e8622c 45%, transparent);
  }

  /* Pairs found: one dot per pair, filled as they are matched, and the count beside them. */
  .pairs-meter {
    padding-inline: 0.55rem 0.6rem;
  }
  .pairs-meter-dot {
    width: 0.46rem;
    height: 0.46rem;
    border: 1.5px solid color-mix(in oklch, var(--skill-play) 55%, #172a45);
    border-radius: 50%;
    background: transparent;
    transition:
      background 0.22s ease,
      scale 0.22s ease,
      box-shadow 0.22s ease;
  }
  .pairs-meter-dot.on {
    background: var(--skill-play);
    border-color: var(--skill-play);
    scale: 1.12;
    box-shadow: 0 0 0 2px color-mix(in oklch, var(--skill-play) 22%, transparent);
  }
  :global(html.dark) .pairs-meter-dot {
    border-color: color-mix(in oklch, var(--skill-play) 55%, #fffdf7);
  }
  .pairs-meter-count {
    font-variant-numeric: tabular-nums;
    font-weight: 900;
    font-size: 0.78rem;
  }
  .pairs-meter-sep {
    margin: 0 0.08em;
    opacity: 0.45;
  }

  .pairs-card {
    background: none;
    -webkit-tap-highlight-color: transparent;
  }
  .pairs-card:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
    border-radius: 12px;
  }

  /* The flip: a shared 3D turn that lifts the card towards the reader. */
  .pairs-inner {
    transform-style: preserve-3d;
    transition:
      transform 0.52s cubic-bezier(0.2, 0.85, 0.3, 1.12),
      translate 0.22s ease;
    will-change: transform;
  }
  .pairs-card.face-up {
    z-index: 3;
  }
  .pairs-card.face-up .pairs-inner {
    transform: translateZ(14px) rotateY(180deg);
  }
  @media (hover: hover) {
    .pairs-card:not(.face-up):hover .pairs-inner {
      translate: 0 -3px;
    }
  }
  .pairs-card:not(.face-up):active .pairs-inner {
    translate: 0 1px;
  }

  .pairs-front,
  .pairs-back {
    border: 2px solid color-mix(in oklch, var(--ink) 65%, transparent);
    border-radius: 13px 9px 12px 10px / 10px 12px 9px 13px;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    box-shadow: 2px 3px 0 color-mix(in oklch, var(--ink) 20%, transparent);
  }

  /* Face-down side: a lattice back with an inked frame, corner pips and a medallion. */
  .pairs-front {
    background:
      radial-gradient(circle at 28% 20%, rgba(255, 255, 255, 0.7), transparent 45%),
      repeating-linear-gradient(45deg, transparent 0 7px, color-mix(in oklch, var(--clay) 8%, transparent) 7px 8px),
      linear-gradient(160deg, color-mix(in oklch, var(--sun) 30%, #fffdf7), #fffdf7 75%);
    color: var(--clay);
  }
  .pairs-front::before {
    content: '';
    position: absolute;
    inset: 5px;
    border: 1.5px solid color-mix(in oklch, var(--clay) 40%, transparent);
    border-radius: 9px 6px 8px 7px;
    opacity: 0.65;
    pointer-events: none;
  }
  .pairs-front::after {
    content: '';
    position: absolute;
    inset: 8px;
    background:
      radial-gradient(circle at 0 0, currentColor 0 2px, transparent 2.6px),
      radial-gradient(circle at 100% 0, currentColor 0 2px, transparent 2.6px),
      radial-gradient(circle at 0 100%, currentColor 0 2px, transparent 2.6px),
      radial-gradient(circle at 100% 100%, currentColor 0 2px, transparent 2.6px);
    opacity: 0.4;
    pointer-events: none;
  }
  .pairs-front-glyph {
    position: relative;
    display: grid;
    place-items: center;
    width: 58%;
    aspect-ratio: 1;
    border: 1.5px solid color-mix(in oklch, var(--clay) 45%, transparent);
    border-radius: 46% 54% 48% 52% / 52% 46% 54% 48%;
    background: radial-gradient(circle at 35% 30%, #fffdf7, color-mix(in oklch, var(--sun) 22%, #fffdf7));
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.3rem, 4.8vw, 1.9rem);
    line-height: 1;
    rotate: -3deg;
    box-shadow:
      inset 0 0 0 3px rgba(255, 255, 255, 0.55),
      0 2px 0 rgba(23, 42, 69, 0.08);
  }

  /* Face-up side: ruled paper with a coloured corner tab that tells words from definitions. */
  .pairs-back {
    transform: rotateY(180deg);
    --card-accent: var(--sun);
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.6), transparent 40%),
      repeating-linear-gradient(0deg, transparent 0 8px, color-mix(in oklch, var(--ink) 4%, transparent) 8px 9px),
      #fffdf7;
    color: var(--ink);
  }
  .pairs-back.pairs-def {
    --card-accent: var(--skill-play);
    background:
      radial-gradient(circle at 100% 0, color-mix(in oklch, var(--skill-play) 12%, transparent), transparent 55%),
      repeating-linear-gradient(90deg, transparent 0 8px, color-mix(in oklch, var(--ink) 3%, transparent) 8px 9px),
      #fffdf7;
  }
  .pairs-back::before {
    content: '';
    position: absolute;
    inset: 4px;
    border: 1px solid color-mix(in oklch, var(--ink) 16%, transparent);
    border-radius: 9px 5px 8px 6px;
    pointer-events: none;
  }
  .pairs-back::after {
    content: '';
    position: absolute;
    top: 0;
    inset-inline-start: 0;
    width: 1.15rem;
    height: 1.15rem;
    background: linear-gradient(135deg, var(--card-accent), color-mix(in oklch, var(--card-accent) 65%, #fffdf7));
    clip-path: polygon(0 0, 100% 0, 0 100%);
    opacity: 0.85;
  }

  /* A word is the headline of its card; a definition is the gloss set smaller. */
  .pairs-back:not(.pairs-def) .pairs-text {
    font-family: 'DM Serif Display', serif;
    font-weight: 400;
    font-size: clamp(0.72rem, 2.8vw, 0.95rem);
    letter-spacing: 0.02em;
  }

  /* A matched pair pops, then keeps a soft green glow and a ring that spreads out once. */
  .pairs-card.matched {
    z-index: 2;
    animation: pairs-match 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .pairs-card.matched .pairs-back {
    border-color: color-mix(in oklch, var(--go, #34824d) 70%, var(--ink));
    box-shadow:
      0 0 0 2px color-mix(in oklch, var(--go, #34824d) 30%, transparent),
      0 6px 16px -6px color-mix(in oklch, var(--go, #34824d) 60%, transparent);
  }
  .pairs-card.matched::after {
    content: '';
    position: absolute;
    inset: -4px;
    border: 2px solid var(--go, #34824d);
    border-radius: 16px 12px 15px 13px;
    pointer-events: none;
    animation: pairs-ring 0.7s ease-out both;
  }
  @keyframes pairs-ring {
    0% {
      opacity: 0;
      scale: 0.9;
    }
    40% {
      opacity: 0.8;
    }
    100% {
      opacity: 0;
      scale: 1.1;
    }
  }
  @keyframes pairs-match {
    0% {
      scale: 1;
    }
    35% {
      scale: 1.08;
      rotate: -1deg;
    }
    70% {
      scale: 0.98;
      rotate: 0.6deg;
    }
    100% {
      scale: 1;
      rotate: 0deg;
    }
  }

  /* A wrong pair shakes and turns red before it flips back. */
  .pairs-card.mismatch {
    animation: pairs-shake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97);
  }
  .pairs-card.mismatch .pairs-back {
    border-color: color-mix(in oklch, var(--no, #b54442) 65%, var(--ink));
    box-shadow: 0 0 0 2px color-mix(in oklch, var(--no, #b54442) 22%, transparent);
  }
  @keyframes pairs-shake {
    12%,
    62% {
      translate: -5px 0;
    }
    32%,
    82% {
      translate: 5px 0;
    }
    47% {
      translate: -2px 0;
    }
    100% {
      translate: 0 0;
    }
  }

  /* Round-end card: a little celebration with the result, the numbers and a replay. */
  .pairs-win {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    width: min(100%, 22rem);
    margin-top: 0.35rem;
    padding: 0.85rem 1rem 1rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 18px 12px 17px 13px / 13px 17px 12px 18px;
    background: linear-gradient(180deg, #fffdf7, color-mix(in oklch, var(--sun) 12%, #fffdf7));
    box-shadow: 3px 3px 0 var(--play-line, #172a45);
    text-align: center;
    animation: pairs-win-in 0.5s cubic-bezier(0.34, 1.4, 0.64, 1) both;
  }
  :global(html.dark) .pairs-win {
    background: linear-gradient(180deg, #213a5d, color-mix(in oklch, var(--sun) 8%, #172a45));
    border-color: #0b1626;
    box-shadow: 3px 3px 0 #0b1626;
  }
  .pairs-win-rays {
    position: absolute;
    inset: -2.5rem;
    z-index: 0;
    background: repeating-conic-gradient(
      from 0deg,
      color-mix(in oklch, var(--sun) 26%, transparent) 0 8deg,
      transparent 8deg 20deg
    );
    -webkit-mask-image: radial-gradient(closest-side, #000 20%, transparent 70%);
    mask-image: radial-gradient(closest-side, #000 20%, transparent 70%);
    opacity: 0.6;
    pointer-events: none;
    animation: pairs-spin 30s linear infinite;
  }
  .pairs-win-star,
  .pairs-win-title,
  .pairs-win-stats,
  .pairs-win .btn-play {
    position: relative;
    z-index: 1;
  }
  .pairs-win-star {
    width: 2.1rem;
    height: 2.1rem;
    fill: var(--sun);
    stroke: var(--ink);
    stroke-width: 2;
    stroke-linejoin: round;
    filter: drop-shadow(1.5px 1.5px 0 rgba(23, 42, 69, 0.18));
    animation: pairs-star-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both 0.1s;
  }
  :global(html.dark) .pairs-win-star {
    stroke: #0b1626;
  }
  .pairs-win-title {
    margin: 0;
    color: var(--color-success, #34824d);
    font-size: 0.95rem;
    font-weight: 900;
    line-height: 1.3;
  }
  :global(html.dark) .pairs-win-title {
    color: #7fc08f;
  }
  @keyframes pairs-spin {
    to {
      rotate: 360deg;
    }
  }
  @keyframes pairs-win-in {
    from {
      opacity: 0;
      translate: 0 0.7rem;
      scale: 0.94;
    }
  }
  @keyframes pairs-star-pop {
    from {
      opacity: 0;
      scale: 0.3;
      rotate: -30deg;
    }
  }

  .pairs-combo {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    justify-self: center;
    padding: 0.28rem 0.75rem;
    border: 2px solid #d97706;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.18);
    color: #92400e;
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.02em;
    box-shadow: 2px 2px 0 rgba(146, 64, 14, 0.18);
    animation: pairs-combo-pop 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .pairs-combo :global(.pairs-combo-icon) {
    width: 1rem;
    height: 1rem;
    flex: none;
  }
  :global(html.dark) .pairs-combo {
    background: rgba(251, 191, 36, 0.14);
    color: #fcd34d;
    border-color: #f59e0b;
  }
  @keyframes pairs-combo-pop {
    0% {
      opacity: 0;
      transform: scale(0.7) translateY(0.3rem);
    }
    60% {
      transform: scale(1.08) translateY(-0.05rem);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  /* Dark mode: the cards become navy paper with warm ink and the same ornaments. */
  :global(html.dark) .pairs-front {
    background:
      radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.12), transparent 45%),
      repeating-linear-gradient(45deg, transparent 0 7px, rgba(255, 253, 247, 0.05) 7px 8px),
      linear-gradient(160deg, #2b4a73, #213a5d);
    color: #f0c06a;
    border-color: rgba(255, 253, 247, 0.35);
  }
  :global(html.dark) .pairs-front::before {
    border-color: rgba(240, 192, 106, 0.4);
  }
  :global(html.dark) .pairs-front-glyph {
    background: radial-gradient(circle at 35% 30%, #2b4a73, #213a5d);
    border-color: rgba(240, 192, 106, 0.4);
    color: #f0c06a;
    box-shadow: inset 0 0 0 3px rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .pairs-back {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.05), transparent 40%),
      repeating-linear-gradient(0deg, transparent 0 8px, rgba(255, 253, 247, 0.035) 8px 9px), #172a45;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.35);
  }
  :global(html.dark) .pairs-back.pairs-def {
    background:
      radial-gradient(circle at 100% 0, rgba(110, 163, 217, 0.18), transparent 55%),
      repeating-linear-gradient(90deg, transparent 0 8px, rgba(255, 253, 247, 0.03) 8px 9px), #172a45;
  }
  :global(html.dark) .pairs-back::before {
    border-color: rgba(255, 253, 247, 0.16);
  }
  :global(html.dark) .pairs-card.matched .pairs-back {
    border-color: #7fc08f;
    box-shadow:
      0 0 0 2px rgba(127, 192, 143, 0.3),
      0 6px 16px -6px rgba(127, 192, 143, 0.5);
  }
  :global(html.dark) .pairs-card.matched::after {
    border-color: #7fc08f;
  }

  @media (max-width: 420px) {
    .pairs-grid {
      gap: 0.35rem;
    }
    .pairs-text {
      font-size: 0.6rem;
    }
    .pairs-chip {
      font-size: 0.72rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pairs-inner {
      transition: none;
    }
    .pairs-card.matched,
    .pairs-card.mismatch,
    .pairs-card.matched::after,
    .pairs-win,
    .pairs-win-rays,
    .pairs-win-star,
    .pairs-combo {
      animation: none;
    }
    .pairs-meter-dot {
      transition: none;
    }
  }
</style>
