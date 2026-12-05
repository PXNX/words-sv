<script lang="ts">
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { spokenWord, wordDefinitions, wordMetadata, type Language } from '#lib/data/vocabulary.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { anagramCandidates, isAnagramSolved, nextAnagramWord, scrambleWord } from './anagram';
  import Companion from '#lib/story/Companion.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import { untrack } from 'svelte';

  let { words, language, level }: { words: string[]; language: string; level: string } = $props();

  type Tile = { id: number; letter: string };

  let target = $state('');
  let pool = $state<Tile[]>([]);
  let answer = $state<Tile[]>([]);
  let recent = $state<string[]>([]);
  let won = $state(false);
  let shaking = $state(false);
  let recorded = '';
  let nextId = 0;
  let winCombo = $state(0);

  const locale = $derived(settings.interfaceLocale);
  const learn = $derived({ locale: settings.lang });
  const layout = $derived(keyboardLayoutFor(language));
  const candidates = $derived(anagramCandidates(words, layout));
  const definition = $derived(won ? wordDefinitions[language as Language]?.[target] ?? null : null);
  const spelling = $derived(won ? spokenWord(language as Language, target) : '');
  const revealHref = $derived(won ? wiktionaryUrl(language as Language, wordMetadata[language as Language]?.[target]?.spelling ?? target) : '#');
  const lilithMood = $derived<Mood>(won ? 'happy' : shaking ? 'surprised' : 'curious');
  const lilithLine = $derived(won ? m.anagram_lilith_win({}, learn) : '');

  function makeTiles(word: string): Tile[] {
    return Array.from(word).map((letter) => ({ id: nextId++, letter }));
  }

  function start() {
    if (candidates.length === 0) return;
    const next = nextAnagramWord(candidates, recent);
    recent = [...recent, next].slice(-10);
    target = next;
    pool = makeTiles(scrambleWord(next));
    answer = [];
    won = false;
    shaking = false;
    recorded = '';
  }

  function pick(tile: Tile) {
    if (won || shaking) return;
    const index = pool.findIndex((entry) => entry.id === tile.id);
    if (index < 0) return;
    pool = [...pool.slice(0, index), ...pool.slice(index + 1)];
    answer = [...answer, tile];
    haptic('tap');
    if (answer.length === target.length) check();
  }

  function unpick(tile: Tile) {
    if (won || shaking) return;
    const index = answer.findIndex((entry) => entry.id === tile.id);
    if (index < 0) return;
    answer = [...answer.slice(0, index), ...answer.slice(index + 1)];
    pool = [...pool, tile];
    haptic('tap');
  }

  function check() {
    if (isAnagramSolved(target, answer.map((tile) => tile.letter))) {
      won = true;
      winCombo += 1;
      playSuccessSound(settings.sound, 'wordle');
      haptic('win');
      if (recorded !== target) {
        recorded = target;
        logAnswer(language, 'anagram', `ANAGRAM:${target}`, true);
        void settings.recordStreak('anagram_completed');
      }
      return;
    }
    playErrorSound(settings.sound, 'vocab');
    haptic('error');
    shaking = true;
    setTimeout(() => {
      shaking = false;
    }, 450);
  }

  function clearAnswer() {
    if (won || answer.length === 0) return;
    pool = [...pool, ...answer];
    answer = [];
    haptic('tap');
  }

  function skip() {
    if (won || !target) return;
    recordMissedWord(language, target);
    haptic('tap');
    start();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const element = event.target as HTMLElement | null;
    if (element?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'Enter') {
      if (won) { event.preventDefault(); start(); }
      return;
    }
    if (event.key === 'Backspace') {
      if (answer.length > 0 && !won && !shaking) {
        event.preventDefault();
        unpick(answer[answer.length - 1]!);
      }
      return;
    }
    const letter = event.key.normalize('NFC').toLocaleUpperCase();
    if (Array.from(letter).length !== 1) return;
    const tile = pool.find((entry) => entry.letter === letter);
    if (!tile) return;
    event.preventDefault();
    pick(tile);
  }

  $effect(() => {
    language;
    level;
    candidates;
    untrack(start);
  });


</script>

<svelte:window onkeydown={onKeydown} />

<section class="flex-1 min-h-0 grid grid-rows-[1fr_auto] content-stretch gap-[clamp(.75rem,2.8vw,1.2rem)] pt-[clamp(1.25rem,7svh,4rem)] px-[clamp(.8rem,3vw,1.25rem)] pb-[clamp(1rem,3vw,1.5rem)] overflow-x-hidden overflow-y-auto bg-[linear-gradient(180deg,rgba(237,228,213,.8),rgba(255,253,247,.65))] dark:bg-[linear-gradient(180deg,#213a5d,#172a45)]" aria-label={m.mode_anagram({}, { locale })}>
  <h1 class="sr-only">{m.mode_anagram({}, { locale })}</h1>

  {#if candidates.length === 0}
    <div class="note-play p-[1.25rem] text-accent text-[.9rem] font-extrabold text-center">{m.anagram_empty({}, { locale })}</div>
  {:else}
    <div class="panel-play w-[min(100%,30rem)] justify-self-center grid content-center justify-items-center gap-[1rem] px-[clamp(1rem,5vw,1.6rem)] py-[clamp(1rem,4vw,1.4rem)]">
      {#if winCombo >= 2}
        {#key winCombo}
          <p class="anagram-combo" aria-live="polite"><IconFire class="anagram-combo-icon" aria-hidden="true" /> {m.game_combo({ count: String(winCombo) }, { locale: settings.interfaceLocale })}</p>
        {/key}
      {/if}
      <div class="flex items-end justify-center gap-[.6rem]">
        <Companion id="lilith" mood={lilithMood} line={lilithLine} />
        {#if !won && definition === null}
          <p class="m-0 max-w-[16rem] text-base-content/75 text-[.84rem] font-bold leading-[1.4]">{wordDefinitions[language as Language]?.[target] ?? m.anagram_hint({}, { locale })}</p>
        {/if}
      </div>

      <div class="grid justify-items-center gap-[.35rem] w-full">
        <p class="m-0 text-accent text-[.78rem] font-extrabold tracking-[.08em] uppercase">{m.anagram_build({}, { locale })}</p>
        <div class="anagram-slots flex flex-wrap justify-center gap-[.4rem]" class:anagram-shake={shaking} role="group" aria-label={m.anagram_answer({}, { locale })}>
          {#each Array.from(target) as _, index (index)}
            {@const tile = answer[index]}
            {#if tile}
              <button type="button" class="anagram-tile anagram-tile-answer" onclick={() => unpick(tile)} aria-label={tile.letter}>
                <span>{tile.letter}</span>
              </button>
            {:else}
              <span class="anagram-slot" aria-hidden="true"></span>
            {/if}
          {/each}
        </div>
      </div>

      <div class="grid justify-items-center gap-[.35rem] w-full">
        <p class="m-0 text-base-content/55 text-[.78rem] font-extrabold tracking-[.08em] uppercase">{m.anagram_letters({}, { locale })}</p>
        <div class="flex flex-wrap justify-center gap-[.4rem]" role="group" aria-label={m.anagram_pool({}, { locale })}>
          {#each pool as tile (tile.id)}
            <button type="button" class="anagram-tile anagram-tile-pool" onclick={() => pick(tile)} aria-label={tile.letter}>
              <span>{tile.letter}</span>
            </button>
          {/each}
          {#if pool.length === 0 && !won}
            <span class="text-base-content/45 text-[.82rem] font-bold">{m.anagram_full({}, { locale })}</span>
          {/if}
        </div>
      </div>

      {#if !won}
        <div class="flex flex-wrap justify-center gap-[.5rem]">
          <button type="button" class="btn-play btn-play-soft" onclick={clearAnswer} disabled={answer.length === 0}>{m.anagram_clear({}, { locale })}</button>
          <button type="button" class="btn-play btn-play-soft" onclick={skip}>{m.anagram_skip({}, { locale })}</button>
        </div>
      {/if}

      {#if won}
        <div class="anagram-reveal relative overflow-visible grid justify-items-center gap-[.35rem] text-center" role="status">
          <ConfettiBurst active={won} />
          <p class="m-0 text-success text-[.9rem] font-extrabold">{m.anagram_win({}, learn)}</p>
          <p class="m-0 text-base-content font-['DM_Serif_Display'] text-[1.4rem] leading-tight" lang={language}>{spelling}</p>
          {#if definition}<p class="m-0 max-w-[22rem] text-base-content/70 text-[.875rem] font-bold leading-[1.4]">{definition}</p>{/if}
          <a class="text-accent text-[.84rem] font-extrabold underline underline-offset-2" href={revealHref} target="_blank" rel="noreferrer">Wiktionary</a>
          <button class="btn-play btn-play-go mt-[.2rem]" onclick={start}>{m.anagram_next({}, { locale })}</button>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .anagram-tile {
    display: grid;
    place-items: center;
    width: clamp(2.6rem, 11vw, 3.2rem);
    height: clamp(2.8rem, 12vw, 3.4rem);
    border: 2px solid var(--ink, rgba(23,42,69,.7));
    border-radius: 12px 8px 11px 9px;
    background: var(--paper, #fffdf7);
    color: var(--ink, #172a45);
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.2rem, 5.5vw, 1.55rem);
    font-weight: 400;
    line-height: 1;
    box-shadow: 2px 3px 0 rgba(23,42,69,.22);
    cursor: pointer;
    transition: translate .14s ease, box-shadow .14s ease, transform .14s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .anagram-tile:hover { transform: translateY(-2px); }
  .anagram-tile:active { translate: 1px 2px; box-shadow: 1px 1px 0 rgba(23,42,69,.22); transform: none; }
  .anagram-tile:focus-visible { outline: 3px dashed var(--sun, #e6a527); outline-offset: 2px; }
  .anagram-tile-pool { background: color-mix(in oklch, var(--sun, #e6a527) 18%, var(--paper, #fffdf7)); }
  .anagram-tile-answer { background: color-mix(in oklch, var(--go, #3f8a5a) 16%, var(--paper, #fffdf7)); }
  .anagram-slot {
    width: clamp(2.6rem, 11vw, 3.2rem);
    height: clamp(2.8rem, 12vw, 3.4rem);
    border: 2px dashed rgba(23,42,69,.28);
    border-radius: 12px 8px 11px 9px;
    background: rgba(23,42,69,.03);
  }
  .anagram-shake { animation: anagram-shake .42s cubic-bezier(.36,.07,.19,.97); }
  @keyframes anagram-shake { 15%,55% { translate:-5px 0; } 35%,75% { translate:5px 0; } 0%,100% { translate:0 0; } }
  .anagram-reveal { animation: anagram-rise .32s cubic-bezier(.34,1.3,.64,1) both; }
  @keyframes anagram-rise { from { opacity:0; translate:0 .45rem; } }

  :global(html.dark) .anagram-tile { border-color: rgba(255,253,247,.45); background: #172a45; color: #fffdf7; box-shadow: 2px 3px 0 rgba(0,0,0,.35); }
  :global(html.dark) .anagram-tile-pool { background: color-mix(in oklch, var(--sun, #e6a527) 22%, #172a45); }
  :global(html.dark) .anagram-tile-answer { background: color-mix(in oklch, var(--go, #3f8a5a) 28%, #172a45); }
  :global(html.dark) .anagram-slot { border-color: rgba(255,253,247,.22); background: rgba(255,253,247,.04); }
  @media (prefers-reduced-motion: reduce) { .anagram-shake, .anagram-reveal { animation: none; } .anagram-tile { transition: none; } }
  .anagram-combo { margin:0; display:inline-flex; align-items:center; gap:.35rem; justify-self:center; padding:.28rem .75rem; border:2px solid #d97706; border-radius:999px; background:rgba(251,191,36,.18); color:#92400e; font-size:.8rem; font-weight:900; letter-spacing:.02em; box-shadow:2px 2px 0 rgba(146,64,14,.18); animation:anagram-combo-pop .38s cubic-bezier(.34,1.56,.64,1) both; }
  .anagram-combo :global(.anagram-combo-icon) { width:1rem; height:1rem; flex:none; }
  :global(html.dark) .anagram-combo { background:rgba(251,191,36,.14); color:#fcd34d; border-color:#f59e0b; }
  @keyframes anagram-combo-pop { 0% { opacity:0; transform:scale(.7) translateY(.3rem); } 60% { transform:scale(1.08) translateY(-.05rem); } 100% { opacity:1; transform:scale(1) translateY(0); } }
  @media (prefers-reduced-motion: reduce) { .anagram-combo { animation:none; } }
</style>
