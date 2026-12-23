<!--
  The listening lab: somebody says a sentence in a noisy place, and the learner types what they heard.
  Every right word opens its tile in the speech bubble. Eight sentences make a round.
-->
<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordMetadata } from '#lib/data/vocabulary.js';
  import { isSentenceLanguage, orderExercisePool } from '#lib/grammar/sentenceBuilder.js';
  import { labKeyAction } from './labKeys.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import OralStage from '#lib/oral/OralStage.svelte';
  import MissedLines from '#lib/oral/MissedLines.svelte';
  import { drawRound, matchShare, ORAL_ROUND } from '#lib/oral/round.js';
  import { speechLocale } from '#lib/oral/speechLocale.js';
  import { matchWords, typedWords } from '#lib/oral/wordMatch.js';
  import StoryScene from '#lib/story/StoryScene.svelte';
  import type { CharacterId, SceneId } from '#lib/story/stories.js';
  import {
    accentsForLang,
    envById,
    pickVoice,
    startNoise,
    type AccentProfile,
    type NoiseKind,
  } from './listeningLab.js';
  import LabControls from './LabControls.svelte';
  import NoiseBand from './NoiseBand.svelte';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import IconSlow from '~icons/material-symbols/slow-motion-video-rounded';
  import IconSkipNext from '~icons/material-symbols/skip-next-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';

  // From this share of the words on, a sentence counts as understood.
  const PASS = 55;
  // A sentence that has not started by then never will (a browser without a voice for it).
  const SILENT_MS = 6000;
  const SCENES: Record<NoiseKind, SceneId> = {
    clean: 'library',
    cafe: 'cafe',
    airport: 'airport',
    train: 'station',
    construction: 'workshop',
  };
  const SPEAKERS: readonly CharacterId[] = ['mia', 'tom', 'oma', 'leo', 'kim', 'paul', 'jana', 'ali'];
  // The dialects have somebody of their own in the stories; everything else is said by anyone.
  const DIALECT: Record<string, CharacterId> = { 'de-berlin': 'albert', 'de-bavaria': 'hans', 'de-swiss': 'fritz' };

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const level = $derived(settings.vocabularyLevel);
  const metadata = $derived(wordMetadata[lang]);
  const pool = $derived(
    isSentenceLanguage(lang)
      ? orderExercisePool(lang, level, { metadata }).flatMap((exercise) => exercise.answers[0] ?? [])
      : [],
  );
  const accents = $derived(accentsForLang(lang));

  let sentences = $state.raw<string[]>([]);
  let index = $state(0);
  let finished = $state(false);
  let envId = $state<NoiseKind>('cafe');
  let noiseLevel = $state(70);
  let accentId = $state<string>('');
  let heard = $state('');
  let verdict = $state<'idle' | 'good' | 'close' | 'bad'>('idle');
  let score = $state<number | null>(null);
  let showAnswer = $state(false);
  let booked = $state(false);
  let cheer = $state(0);
  let missed = $state.raw<string[]>([]);
  let voices = $state<SpeechSynthesisVoice[]>([]);
  let audioCtx: AudioContext | null = null;
  let stopNoiseFn: (() => void) | null = null;
  let playing = $state(false);
  let silence: number | undefined;
  let answerBox = $state<HTMLTextAreaElement | null>(null);
  const run = new PlayRun();

  const target = $derived(sentences[index] ?? '');
  const env = $derived(envById(envId));
  const accent = $derived<AccentProfile | undefined>(accents.find((a) => a.id === accentId) ?? accents[0]);
  const who = $derived((accent && DIALECT[accent.id]) || SPEAKERS[index % SPEAKERS.length]!);
  // While typing, a word opens as soon as it is finished; the check then looks at all of them.
  const words = $derived(matchWords(verdict === 'idle' ? typedWords(heard) : heard, target).words);

  $effect(() => {
    if (accents.length && !accents.some((a) => a.id === accentId)) accentId = accents[0]!.id;
  });
  // Another language or level is another set of sentences.
  $effect(() => {
    pool;
    untrack(startRound);
  });
  // A sentence that is complete needs no check button.
  $effect(() => {
    if (verdict === 'idle' && !showAnswer && target && matchWords(heard, target).percent === 100) untrack(check);
  });

  onMount(() => {
    const loadVoices = () => {
      voices = window.speechSynthesis?.getVoices?.() ?? [];
    };
    loadVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', loadVoices);
      stopPlayback();
      void audioCtx?.close().catch(() => {});
      audioCtx = null;
    };
  });

  function text(obj: { de: string; en: string }): string {
    return locale === 'de' ? obj.de : obj.en;
  }

  function startRound() {
    stopPlayback();
    sentences = drawRound(pool, ORAL_ROUND, Math.random, sentences);
    index = 0;
    finished = false;
    missed = [];
    run.restart();
    clearAttempt();
  }

  function clearAttempt() {
    heard = '';
    verdict = 'idle';
    score = null;
    showAnswer = false;
    booked = false;
  }

  function stopPlayback() {
    window.clearTimeout(silence);
    window.speechSynthesis?.cancel();
    stopNoiseFn?.();
    stopNoiseFn = null;
    playing = false;
  }

  async function play(rateOverride?: number) {
    if (!target) return;
    stopPlayback();
    playing = true;
    haptic('tap');
    const scaled = { ...env, level: env.level * (noiseLevel / 100) };
    if (scaled.level > 0) {
      audioCtx = audioCtx ?? new AudioContext();
      if (audioCtx.state === 'suspended') await audioCtx.resume().catch(() => {});
      stopNoiseFn = startNoise(audioCtx, scaled).stop;
    }
    const u = new SpeechSynthesisUtterance(target);
    const v = accent ? pickVoice(voices, accent) : null;
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else {
      u.lang = speechLocale(lang);
    }
    u.rate = rateOverride ?? accent?.rate ?? 0.95;
    u.pitch = accent?.pitch ?? 1;
    const done = () => {
      window.clearTimeout(silence);
      stopNoiseFn?.();
      stopNoiseFn = null;
      playing = false;
    };
    u.onstart = () => window.clearTimeout(silence);
    u.onend = done;
    u.onerror = done;
    silence = window.setTimeout(stopPlayback, SILENT_MS);
    window.speechSynthesis.speak(u);
  }

  function check() {
    // One verdict per sentence: a second Enter or click must not log or count the streak again.
    if (!target || verdict !== 'idle' || !heard.trim()) return;
    const s = matchWords(heard, target).percent;
    // Typing after the answer was shown is fine for practice, but it earns no credit.
    const revealedFirst = showAnswer;
    score = s;
    verdict = s >= 85 ? 'good' : s >= PASS ? 'close' : 'bad';
    showAnswer = true;
    if (revealedFirst) return;
    booked = true;
    run.answer(matchShare(s, PASS));
    logAnswer(lang, 'listen', `LAB:${target.slice(0, 40)}`, s >= PASS);
    if (s >= PASS) {
      cheer += 1;
      playComboSound(settings.sound, run.combo);
      haptic('success');
      void settings.recordStreak('listen_completed');
    } else {
      missed = [...missed, target];
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
    }
  }

  async function next() {
    if (finished) {
      startRound();
      return;
    }
    // On a phone the keyboard stays open from sentence to sentence.
    const typing = document.activeElement === answerBox;
    stopPlayback();
    if (!booked) {
      run.answer(false);
      missed = [...missed, target];
    }
    if (index >= sentences.length - 1) {
      run.finish(sentences.length === ORAL_ROUND ? `lab:${lang}:${level}` : undefined);
      finished = true;
      return;
    }
    clearAttempt();
    index += 1;
    if (settings.sound) void play();
    if (!typing) return;
    await tick();
    answerBox?.focus();
  }

  // On a desktop: Space plays, S slowly, N next, R shows the answer, Enter checks the typed text.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // The answer box handles its own Enter; letting it through here would check twice.
    if (isTypingTarget(event.target)) return;
    // A focused button handles Enter and Space itself.
    if (
      [' ', 'Enter'].includes(event.key) &&
      event.target instanceof Element &&
      event.target.closest('button, a, input')
    )
      return;
    const action = labKeyAction(event.key, { playing, hasText: Boolean(heard.trim()), revealed: showAnswer });
    if (!action || (finished && action !== 'next')) return;
    event.preventDefault();
    if (action === 'play') void play();
    else if (action === 'slow') void play(0.7);
    else if (action === 'next') void next();
    else if (action === 'reveal') showAnswer = true;
    else if (action === 'check') check();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet ending()}
  <RunResult {run} character={who}>
    <MissedLines lines={missed} />
    {#snippet actions()}
      <button type="button" class="btn-play btn-play-go" onclick={startRound}>{m.run_again({}, { locale })}</button>
    {/snippet}
  </RunResult>
{/snippet}

<OralStage
  label={m.listening_lab_title({}, { locale })}
  level={level.toUpperCase()}
  accent="hear"
  {run}
  done={index + (booked ? 1 : 0)}
  total={sentences.length}
  {who}
  mood={verdict === 'bad' ? 'worried' : verdict === 'idle' ? 'neutral' : 'happy'}
  talking={playing}
  {cheer}
  result={finished ? ending : undefined}
>
  {#snippet scenery()}
    <!-- Another place slides in like a new backdrop. -->
    {#key envId}<div class="backdrop"><StoryScene scene={SCENES[envId]} /></div>{/key}
    {#if env.level > 0 && !finished}<NoiseBand level={noiseLevel} {playing} />{/if}
  {/snippet}

  {#snippet bubble()}
    {#if target}
      {#key target}
        <p class="tiles" {lang} dir={scriptDirection(lang)}>
          {#each words as word, at (at)}
            {@const open = word.hit || showAnswer}
            <span
              class="tile"
              class:open
              class:hit={word.hit}
              class:missed={showAnswer && !word.hit}
              style:--at={at}
              style:--len={Math.max(2, word.text.length)}
              aria-hidden={!open}>{open ? word.text : ''}</span
            >{' '}
          {/each}
        </p>
      {/key}
      {#if verdict !== 'idle' && score !== null}
        <p class="verdict {verdict}" role="status">
          <b class="pop-in">{score}%</b>
          {verdict === 'good'
            ? m.listening_lab_good({}, { locale })
            : verdict === 'close'
              ? m.listening_lab_close({}, { locale })
              : m.listening_lab_bad({}, { locale })}
        </p>
      {/if}
      {#if showAnswer}
        {#if accent}<p class="tip">{text(accent.tip)}</p>{/if}
      {:else}
        <button type="button" class="reveal" onclick={() => (showAnswer = true)}
          >{m.listening_lab_reveal({}, { locale })}</button
        >
      {/if}
    {:else}
      <p class="empty">{m.listening_lab_empty({}, { locale })}</p>
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if target}
      <LabControls bind:place={envId} bind:noise={noiseLevel} bind:accentId {accents} />
      <div class="player">
        <button type="button" class="side" onclick={() => play(0.7)} disabled={playing}>
          <span class="btn-play btn-play-round"><IconSlow aria-hidden="true" /></span>{m.listening_lab_slow(
            {},
            { locale },
          )}
        </button>
        <button
          type="button"
          class="play"
          class:live={playing}
          class:quiet={verdict !== 'idle'}
          onclick={() => (playing ? stopPlayback() : play())}
          aria-label={playing ? m.listening_lab_playing({}, { locale }) : m.listening_lab_play({}, { locale })}
        >
          {#if playing}<IconStop aria-hidden="true" />{:else}<IconVolume aria-hidden="true" />{/if}
        </button>
        <button type="button" class="side" class:ready={verdict !== 'idle'} onclick={next}>
          <span class="btn-play btn-play-round" class:btn-play-go={verdict !== 'idle'}
            ><IconSkipNext aria-hidden="true" class="rtl:rotate-180" /></span
          >{m.shadowing_next({}, { locale })}
        </button>
      </div>
      <div class="answer">
        <label class="sr-only" for="lab-heard">{m.listening_lab_type({}, { locale })}</label>
        <textarea
          id="lab-heard"
          bind:this={answerBox}
          bind:value={heard}
          rows="1"
          {lang}
          dir={scriptDirection(lang)}
          readonly={verdict !== 'idle'}
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint={verdict === 'idle' ? 'done' : 'next'}
          placeholder={m.listening_lab_placeholder({}, { locale })}
          onkeydown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
            event.preventDefault();
            if (verdict !== 'idle') void next();
            else check();
          }}></textarea>
        <button
          type="button"
          class="btn-play btn-play-go btn-play-round"
          onclick={check}
          disabled={!heard.trim() || verdict !== 'idle'}
          aria-label={m.listening_lab_check({}, { locale })}><IconCheck aria-hidden="true" /></button
        >
      </div>
    {/if}
  {/snippet}
</OralStage>

<style>
  .backdrop {
    position: absolute;
    inset: 0;
    animation: backdrop-in 0.5s var(--ease-out);
  }
  .backdrop :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .tiles {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.3rem, 5.8vw, 2rem);
    line-height: 1.5;
    text-wrap: balance;
  }
  /* A closed tile is as long as its word: a hint, and room for it when it opens. */
  .tile {
    display: inline-block;
    min-width: calc(var(--len) * 0.5em);
    height: 1.32em;
    border-block-end: 3px solid color-mix(in srgb, var(--text) 35%, transparent);
    border-radius: 0.3em 0.3em 0.12em 0.12em;
    background: color-mix(in srgb, var(--oral-accent) 24%, var(--surface));
    line-height: 1.32;
    vertical-align: bottom;
    transition: background 0.2s ease;
  }
  .tile.open {
    min-width: 0;
    background: none;
  }
  .tile.hit {
    border-color: var(--go);
    animation: tile-open 0.4s var(--ease-spring);
  }
  .tile.missed {
    border-color: color-mix(in srgb, var(--no) 65%, transparent);
    border-block-end-style: dashed;
    animation: tile-open 0.4s calc(var(--at) * 50ms) var(--ease-spring) backwards;
  }
  .verdict {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 800;
    line-height: 1.3;
    text-wrap: balance;
  }
  .verdict b {
    flex: none;
    padding: 0.1rem 0.6rem;
    border: 2px solid var(--play-line);
    border-radius: 999px;
    background: var(--sun);
    color: #172a45;
  }
  .verdict.good b {
    background: var(--go);
    color: #fffdf7;
  }
  .verdict.bad b {
    background: var(--no);
    color: #fffdf7;
  }
  .tip {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.8rem;
    font-weight: 700;
    line-height: 1.35;
    text-wrap: balance;
  }
  .reveal {
    min-height: 1.9rem;
    padding: 0 0.6rem;
    border: 0;
    background: none;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    cursor: pointer;
  }
  .empty {
    margin: 0;
    font-weight: 800;
  }
  .player {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 0.4rem;
    width: min(100%, 26rem);
  }
  .side {
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    padding: 0.2rem;
    border: 0;
    background: none;
    color: var(--text);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.15;
    cursor: pointer;
  }
  .side .btn-play {
    width: 3rem;
    height: 3rem;
  }
  .side .btn-play :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }
  .side:disabled {
    cursor: default;
    opacity: 0.5;
  }
  .side.ready .btn-play {
    animation: side-nudge 1.3s ease-in-out infinite;
  }
  .play {
    display: grid;
    place-items: center;
    width: 5rem;
    height: 5rem;
    padding: 0;
    border: 3px solid var(--play-line);
    border-radius: 48% 52% 50% 50% / 52% 48% 50% 50%;
    background: var(--sun);
    box-shadow: 0 5px 0 var(--play-line);
    color: #172a45;
    cursor: pointer;
    transition:
      translate 0.16s var(--ease-spring),
      box-shadow 0.16s ease,
      background 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .play :global(svg) {
    width: 2.4rem;
    height: 2.4rem;
  }
  .play.quiet {
    background: var(--surface-2);
    color: var(--text);
  }
  .play:active {
    translate: 0 4px;
    box-shadow: 0 1px 0 var(--play-line);
  }
  .play:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 5px;
  }
  .play.live {
    background: var(--oral-accent);
    color: #fffdf7;
    animation: play-live 1.2s ease-out infinite;
  }
  .answer {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: min(100%, 30rem);
  }
  .answer textarea {
    flex: 1;
    min-width: 0;
    min-height: 2.9rem;
    max-height: 6rem;
    padding: 0.6rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 1.2rem;
    background: var(--surface-2);
    color: var(--text);
    font: inherit;
    font-weight: 700;
    line-height: 1.4;
    field-sizing: content;
    resize: none;
  }
  .answer textarea::placeholder {
    color: var(--text-soft);
  }
  .answer textarea:focus-visible {
    outline: 3px solid var(--sun);
    outline-offset: 1px;
  }
  .answer .btn-play {
    flex: none;
    width: 2.9rem;
    height: 2.9rem;
  }
  @keyframes backdrop-in {
    from {
      opacity: 0;
      scale: 1.06;
    }
  }
  @keyframes tile-open {
    from {
      opacity: 0.2;
      translate: 0 -0.35rem;
      scale: 1.12;
    }
  }
  @keyframes play-live {
    from {
      outline: 0 solid color-mix(in srgb, var(--oral-accent) 55%, transparent);
    }
    to {
      outline: 1.3rem solid transparent;
    }
  }
  @keyframes side-nudge {
    50% {
      translate: 0.2rem 0;
      scale: 1.08;
    }
  }
  @media (max-height: 700px) {
    .play {
      width: 4.2rem;
      height: 4.2rem;
    }
    .tip {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .backdrop,
    .tile.hit,
    .tile.missed,
    .side.ready .btn-play,
    .play.live {
      animation: none;
    }
    .play,
    .tile {
      transition: none;
    }
  }
</style>
