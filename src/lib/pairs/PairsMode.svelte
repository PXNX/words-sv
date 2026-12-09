<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordDefinitions, type Language } from '#lib/data/vocabulary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { buildDeck, isMatch, pairsCandidates, pickPairs, type PairsCard } from './pairs';
  import { moveInGrid, type GridKey } from '#lib/learn/gridNav.js';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { onDestroy, untrack } from 'svelte';
  import IconFire from '~icons/fluent-emoji-flat/fire';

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
  const learn = $derived({ locale: settings.lang });
  const layout = $derived(keyboardLayoutFor(language));
  const definitions = $derived(wordDefinitions[language as Language] ?? {});
  const candidates = $derived(pairsCandidates(words, definitions, layout));
  const lilithMood = $derived<Mood>(won ? 'happy' : flipped.length === 1 ? 'curious' : 'happy');
  const lilithLine = $derived(won ? m.pairs_lilith_win({}, learn) : '');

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

<section class="flex-1 min-h-0 grid grid-rows-[1fr_auto] content-stretch gap-[clamp(.75rem,2.5vw,1rem)] pt-[clamp(1.25rem,7svh,4rem)] px-[clamp(.8rem,3vw,1.25rem)] pb-[clamp(1rem,3vw,1.5rem)] overflow-x-hidden overflow-y-auto bg-[linear-gradient(180deg,rgba(237,228,213,.8),rgba(255,253,247,.65))] dark:bg-[linear-gradient(180deg,#213a5d,#172a45)]" aria-label={m.mode_pairs({}, { locale })}>
  <h1 class="sr-only">{m.mode_pairs({}, { locale })}</h1>

  {#if candidates.length < 2}
    <div class="note-play p-[1.25rem] text-accent text-[.9rem] font-extrabold text-center">{m.pairs_empty({}, { locale })}</div>
  {:else}
    <div class="panel-play w-[min(100%,34rem)] justify-self-center grid content-center justify-items-center gap-[.85rem] px-[clamp(.8rem,4vw,1.2rem)] py-[clamp(.9rem,3vw,1.2rem)]">
      {#if winCombo >= 2}
        {#key winCombo}
          <p class="pairs-combo" aria-live="polite"><IconFire class="pairs-combo-icon" aria-hidden="true" /> {m.game_combo({ count: String(winCombo) }, { locale: settings.interfaceLocale })}</p>
        {/key}
      {/if}
      <div class="flex items-end justify-center gap-[.6rem]">
        <Companion id="lilith" mood={lilithMood} line={lilithLine} />
        <p class="m-0 text-base-content/70 text-[.84rem] font-bold">{m.pairs_moves({ count: String(moves) }, { locale })}</p>
      </div>

      <div class="pairs-grid" role="group" aria-label={m.pairs_grid({}, { locale })}>
        {#each deck as card, i (card.id)}
          {@const faceUp = isFaceUp(card)}
          {@const isMatched = matched.has(card.pairId)}
          <button
            type="button"
            class="pairs-card pop-in"
            style="animation-delay: {i * 35}ms"
            class:face-up={faceUp}
            class:matched={isMatched}
            onclick={() => flip(card)}
            onkeydown={onCardKeydown}
            aria-label={faceUp ? card.text : m.pairs_hidden({}, { locale })}
            aria-pressed={faceUp}
          >
            <span class="pairs-inner">
              <span class="pairs-front" aria-hidden="true">?</span>
              <span class="pairs-back" class:pairs-def={card.kind === 'definition'}>
                <span class="pairs-text">{card.text}</span>
              </span>
            </span>
          </button>
        {/each}
      </div>

      {#if won}
        <div class="relative overflow-visible grid justify-items-center gap-[.35rem] text-center" role="status">
          <ConfettiBurst active={won} />
          <p class="m-0 text-success text-[.9rem] font-extrabold">{m.pairs_win({ count: String(moves) }, learn)}</p>
          <button class="btn-play btn-play-go mt-[.2rem]" onclick={start}>{m.pairs_next({}, { locale })}</button>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .pairs-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: .5rem;
    width: 100%;
  }
  .pairs-card {
    position: relative;
    aspect-ratio: 3 / 4;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    perspective: 800px;
    -webkit-tap-highlight-color: transparent;
  }
  .pairs-card:focus-visible { outline: 3px dashed var(--sun, #e6a527); outline-offset: 2px; border-radius: 12px; }
  .pairs-inner {
    position: absolute;
    inset: 0;
    display: block;
    transform-style: preserve-3d;
    transition: transform .45s cubic-bezier(.4,.2,.2,1);
  }
  .pairs-card.face-up .pairs-inner { transform: rotateY(180deg); }
  .pairs-front, .pairs-back {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: .35rem;
    border: 2px solid rgba(23,42,69,.55);
    border-radius: 12px 8px 11px 9px;
    backface-visibility: hidden;
    box-shadow: 2px 3px 0 rgba(23,42,69,.18);
  }
  .pairs-front {
    background: linear-gradient(160deg, color-mix(in oklch, var(--sun, #e6a527) 28%, #fffdf7), #fffdf7);
    color: var(--clay, #8e4322);
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.4rem, 5vw, 2rem);
  }
  .pairs-back {
    transform: rotateY(180deg);
    background: #fffdf7;
    color: var(--ink, #172a45);
  }
  .pairs-back.pairs-def { background: color-mix(in oklch, #5b9bd5 12%, #fffdf7); }
  .pairs-text {
    font-size: clamp(.62rem, 2.4vw, .82rem);
    font-weight: 800;
    line-height: 1.25;
    text-align: center;
    overflow-wrap: anywhere;
    hyphens: auto;
  }
  .pairs-card.matched .pairs-back {
    border-color: var(--color-success, #3f8a5a);
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 16%, #fffdf7);
    box-shadow: 0 0 0 2px color-mix(in oklch, var(--color-success, #3f8a5a) 25%, transparent);
  }
  .pairs-card.matched { animation: pairs-match .5s cubic-bezier(.34,1.56,.64,1); }
  @keyframes pairs-match { 40% { scale: 1.06; } }

  :global(html.dark) .pairs-front { background: linear-gradient(160deg, #2b4a73, #213a5d); color: #f0c06a; border-color: rgba(255,253,247,.35); }
  :global(html.dark) .pairs-back { background: #172a45; color: #fffdf7; border-color: rgba(255,253,247,.35); }
  :global(html.dark) .pairs-back.pairs-def { background: color-mix(in oklch, #5b9bd5 20%, #172a45); }
  :global(html.dark) .pairs-card.matched .pairs-back { background: color-mix(in oklch, var(--color-success, #3f8a5a) 30%, #172a45); border-color: #7fc08f; }

  @media (max-width: 420px) { .pairs-grid { gap: .35rem; } .pairs-text { font-size: .6rem; } }
  .pairs-combo { margin:0; display:inline-flex; align-items:center; gap:.35rem; justify-self:center; padding:.28rem .75rem; border:2px solid #d97706; border-radius:999px; background:rgba(251,191,36,.18); color:#92400e; font-size:.8rem; font-weight:900; letter-spacing:.02em; box-shadow:2px 2px 0 rgba(146,64,14,.18); animation:pairs-combo-pop .38s cubic-bezier(.34,1.56,.64,1) both; }
  .pairs-combo :global(.pairs-combo-icon) { width:1rem; height:1rem; flex:none; }
  :global(html.dark) .pairs-combo { background:rgba(251,191,36,.14); color:#fcd34d; border-color:#f59e0b; }
  @keyframes pairs-combo-pop { 0% { opacity:0; transform:scale(.7) translateY(.3rem); } 60% { transform:scale(1.08) translateY(-.05rem); } 100% { opacity:1; transform:scale(1) translateY(0); } }

  @media (prefers-reduced-motion: reduce) { .pairs-inner, .pairs-card.matched, .pairs-combo { transition: none; animation: none; } }
</style>
