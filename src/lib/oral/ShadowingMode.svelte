<!--
  Shadowing: somebody in the studio says a sentence, the learner says it after them. Every word that
  arrived lights up in the bubble. Eight sentences make a round; without speech recognition (or
  without a microphone) the learner says how it went.
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordMetadata } from '#lib/data/vocabulary.js';
  import { isSentenceLanguage, orderExercisePool } from '#lib/grammar/sentenceBuilder.js';
  import { evaluateAttempt } from '#lib/vocab/speechMatch.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { createSpeaking } from '#lib/audio/speaking.svelte.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { CharacterId } from '#lib/story/stories.js';
  import { shadowingKeyAction } from './shadowingKeys.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import {
    createRecognizer,
    recognitionErrorMessage,
    recognitionSupported,
    type Recognition,
  } from '#lib/voice/speechRecognition.js';
  import MicDeck from './MicDeck.svelte';
  import SpeechModelProgress from '#lib/voice/SpeechModelProgress.svelte';
  import MissedLines from './MissedLines.svelte';
  import OralStage from './OralStage.svelte';
  import SelfRating from './SelfRating.svelte';
  import { attemptShare, drawRound, ORAL_ROUND } from './round.js';
  import { speechLocale } from './speechLocale.js';
  import { matchWords } from './wordMatch.js';

  // Somebody else is at the microphone for every sentence.
  const SPEAKERS: readonly CharacterId[] = ['mia', 'tom', 'oma', 'leo', 'kim', 'paul', 'jana', 'ali'];

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const level = $derived(settings.vocabularyLevel);
  const metadata = $derived(wordMetadata[lang]);
  const pool = $derived(
    isSentenceLanguage(lang)
      ? orderExercisePool(lang, level, { metadata }).flatMap((exercise) => exercise.answers[0] ?? [])
      : [],
  );
  const supported = $derived(typeof window !== 'undefined' && recognitionSupported(lang));

  let sentences = $state.raw<string[]>([]);
  let index = $state(0);
  let finished = $state(false);
  let heard = $state('');
  let interim = $state('');
  let listening = $state(false);
  let verdict = $state<'idle' | 'good' | 'close' | 'retry'>('idle');
  let score = $state<number | null>(null);
  // How often this sentence went wrong, and whether it has given its points already.
  let misses = $state(0);
  let booked = $state(false);
  let cheer = $state(0);
  // The microphone or the recogniser refused: the learner rates themselves from then on.
  let deaf = $state(false);
  let recognitionError = $state('');
  let missed = $state.raw<string[]>([]);
  let recognition: Recognition | null = null;
  const run = new PlayRun();
  const speaking = createSpeaking();

  const target = $derived(sentences[index] ?? '');
  const who = $derived(SPEAKERS[index % SPEAKERS.length]!);
  const words = $derived(
    verdict === 'good' ? target.split(/\s+/u).map((text) => ({ text, hit: true })) : matchWords(heard, target).words,
  );
  const tone = $derived<'idle' | 'live' | 'good' | 'close' | 'retry'>(listening ? 'live' : verdict);
  const mood = $derived(verdict === 'retry' ? 'worried' : verdict === 'idle' ? 'neutral' : 'happy');
  const canHear = typeof window !== 'undefined' && 'speechSynthesis' in window;

  function startRound() {
    stopListening();
    sentences = drawRound(pool, ORAL_ROUND, Math.random, sentences);
    index = 0;
    finished = false;
    missed = [];
    run.restart();
    clearAttempt();
  }
  // Another language or level is another set of sentences.
  $effect(() => {
    pool;
    untrack(startRound);
  });

  onMount(() => () => {
    recognition?.abort();
    window.speechSynthesis?.cancel();
  });

  function clearAttempt() {
    heard = '';
    interim = '';
    verdict = 'idle';
    score = null;
    misses = 0;
    booked = false;
    recognitionError = '';
  }

  function speak() {
    if (!target || !canHear) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(target);
    u.lang = speechLocale(lang);
    u.rate = 0.85;
    speaking.play(
      new Promise<void>((resolve) => {
        u.onend = () => resolve();
        u.onerror = () => resolve();
      }),
    );
    window.speechSynthesis.speak(u);
    haptic('tap');
  }

  function stopListening() {
    recognition?.stop();
    recognition?.abort();
    recognition = null;
    listening = false;
  }

  function startListening() {
    if (!target) return;
    stopListening();
    // The sample must not be heard as the learner's own attempt.
    window.speechSynthesis?.cancel();
    speaking.stop();
    heard = '';
    interim = '';
    verdict = 'idle';
    score = null;
    recognitionError = '';
    const rec = createRecognizer({ language: lang, lang: speechLocale(lang) });
    if (!rec) return;
    recognition = rec;
    rec.lang = speechLocale(lang);
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.onresult = (event) => {
      let finalText = '';
      let live = '';
      for (let i = 0; i < event.results.length; i++) {
        const r = event.results[i]!;
        const text = r[0]?.transcript ?? '';
        if (r.isFinal) finalText += text;
        else live += text;
      }
      if (live) interim = live;
      if (finalText) {
        heard = finalText.trim();
        interim = '';
        evaluate(finalText.trim());
      }
    };
    rec.onerror = (event) => {
      listening = false;
      // Silence is no failure; a refused microphone or an unreachable recogniser is.
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        deaf = true;
        recognitionError = recognitionErrorMessage(event) ?? '';
      }
    };
    rec.onend = () => {
      listening = false;
      if (interim && !heard) {
        heard = interim.trim();
        interim = '';
        if (heard) evaluate(heard);
      }
    };
    try {
      rec.start();
      listening = true;
      haptic('tap');
    } catch {
      listening = false;
    }
  }

  function evaluate(text: string) {
    const result = evaluateAttempt([text], target, lang);
    // A full match is 100; otherwise the share of the sentence's words that were heard (each word
    // counted once), capped below "good", so a nearly right attempt gets "close" instead of "retry".
    const s = result.matched ? 100 : result.heard ? Math.min(84, matchWords(text, target).percent) : 0;
    score = s;
    verdict = s >= 85 ? 'good' : s >= 60 ? 'close' : 'retry';
    logAnswer(lang, 'speak', `SHADOW:${target.slice(0, 40)}`, s >= 60);
    if (s >= 60) {
      succeed(attemptShare(verdict, misses));
      haptic('success');
    } else {
      misses += 1;
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
    }
  }

  // A sentence gives its points once, with the first attempt that worked.
  function succeed(share: number) {
    cheer += 1;
    if (!booked) {
      booked = true;
      run.answer(share);
    }
    playComboSound(settings.sound, run.combo);
    void settings.recordStreak('pronunciation_practised');
  }

  // A learner's own word for it earns points, but it is no evidence: the answer log stays out of it.
  function rate(grade: 'again' | 'hard' | 'good') {
    if (grade === 'again') {
      speak();
      return;
    }
    succeed(grade === 'good' ? 1 : 0.6);
    haptic('success');
    next();
  }

  // On a desktop: L or Space hears the sentence, M toggles the mic, N is the next sentence.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    // A focused button or link already handles Space itself; the shortcut must not swallow that.
    if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, a, [role="button"]'))
      return;
    const action = shadowingKeyAction(event.key, { supported });
    if (!action) return;
    event.preventDefault();
    if (finished) {
      if (action === 'next') startRound();
    } else if (action === 'listen') speak();
    else if (action === 'next') next();
    else if (listening) stopListening();
    else startListening();
  }

  function next() {
    stopListening();
    window.speechSynthesis?.cancel();
    speaking.stop();
    if (!booked) {
      run.answer(false);
      missed = [...missed, target];
    }
    clearAttempt();
    if (index < sentences.length - 1) {
      index += 1;
      if (settings.sound) speak();
      return;
    }
    run.finish(sentences.length === ORAL_ROUND ? `shadowing:${lang}:${level}` : undefined);
    finished = true;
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
  label={m.shadowing_title({}, { locale })}
  level={level.toUpperCase()}
  accent="hear"
  {run}
  done={index + (booked ? 1 : 0)}
  total={sentences.length}
  {who}
  {mood}
  talking={speaking.playing}
  live={listening}
  {cheer}
  result={finished ? ending : undefined}
>
  {#snippet bubble()}
    {#if target}
      {#key target}
        <p class="sentence" class:settled={verdict !== 'idle'} {lang}>
          {#each words as word, at (at)}<span class="word" class:hit={verdict !== 'idle' && word.hit} style:--at={at}
              >{word.text}</span
            >{' '}{/each}
        </p>
      {/key}
      <p class="heard" class:live={!heard && interim} aria-live={heard ? 'polite' : 'off'}>
        {#if verdict !== 'good' && (heard || interim)}<span>{m.shadowing_heard({}, { locale })}:</span>
          <b {lang}>{heard || interim}</b>{:else}{m.shadowing_prompt({}, { locale })}{/if}
      </p>
    {:else}
      <p class="empty">{m.shadowing_empty({}, { locale })}</p>
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if target}
      <p class="verdict {verdict}" role="status">
        {#if verdict === 'idle'}
          {#if !supported}{m.shadowing_no_mic({}, { locale })}{:else if recognitionError}<b>{recognitionError}</b
            >{:else if deaf}{m.pronunciation_mic_blocked({}, { locale })}{/if}
        {:else}
          <b class="pop-in">{score}%</b>
          {verdict === 'good'
            ? m.shadowing_good({}, { locale })
            : verdict === 'close'
              ? m.shadowing_close({}, { locale })
              : m.shadowing_retry({}, { locale })}
        {/if}
      </p>
      <SpeechModelProgress language={lang} />
      <MicDeck
        {supported}
        {listening}
        {tone}
        {canHear}
        ready={booked}
        onlisten={speak}
        onmic={listening ? stopListening : startListening}
        onnext={next}
      />
      {#if !supported || deaf}<SelfRating onrate={rate} />{/if}
      <p class="keys" aria-hidden="true">{m.speaking_keys({}, { locale })}</p>
    {:else}
      <StoryCharacter id="mia" still />
    {/if}
  {/snippet}
</OralStage>

<style>
  .sentence {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.45rem, 6.6vw, 2.2rem);
    line-height: 1.22;
    text-wrap: balance;
    animation: sentence-in 0.35s var(--ease-spring);
  }
  .word {
    display: inline-block;
    border-block-end: 3px solid transparent;
    transition: color 0.2s ease;
  }
  /* The words light up one after the other, in the order they are said. */
  .settled .word {
    border-color: color-mix(in srgb, var(--no) 65%, transparent);
    border-block-end-style: dashed;
  }
  .settled .word.hit {
    border-color: var(--go);
    border-block-end-style: solid;
    animation: word-hit 0.4s calc(var(--at) * 60ms) var(--ease-spring) backwards;
  }
  .heard {
    min-height: 1.4em;
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.4;
  }
  .heard b {
    color: var(--text);
  }
  .heard.live b {
    opacity: 0.75;
  }
  .empty {
    margin: 0;
    font-weight: 800;
  }
  .verdict {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 1.6rem;
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 800;
    line-height: 1.3;
    text-align: center;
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
  .verdict.good,
  .verdict.close,
  .verdict.retry {
    color: var(--text);
  }
  .verdict.good b {
    background: var(--go);
    color: #fffdf7;
  }
  .verdict.retry b {
    background: var(--no);
    color: #fffdf7;
  }
  .keys {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .keys {
      display: none;
    }
  }
  @keyframes sentence-in {
    from {
      opacity: 0;
      scale: 0.92;
    }
  }
  @keyframes word-hit {
    from {
      color: var(--go);
      translate: 0 -0.4rem;
      scale: 1.12;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .sentence,
    .settled .word.hit {
      animation: none;
    }
  }
</style>
