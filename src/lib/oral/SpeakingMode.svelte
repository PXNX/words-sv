<!--
  Speaking prompts: somebody asks an open question, the learner answers freely. The keywords hang in
  the studio as balloons and fill with colour the moment they are said. All prompts of the language
  make one round; without speech recognition the learner says how it went.
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { createSpeaking } from '#lib/audio/speaking.svelte.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import type { CharacterId } from '#lib/story/stories.js';
  import { promptsForLang } from './speakingPrompts';
  import { speakingKeyAction } from './speakingKeys.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import {
    createRecognizer,
    recognitionErrorMessage,
    recognitionSupported,
    type Recognition,
  } from '#lib/voice/speechRecognition.js';
  import MicDeck from './MicDeck.svelte';
  import SpeechModelProgress from '#lib/voice/SpeechModelProgress.svelte';
  import OralStage from './OralStage.svelte';
  import SelfRating from './SelfRating.svelte';
  import { keywordShare, usedKeywords } from './round.js';
  import { speechLocale } from './speechLocale.js';
  import IconCheck from '~icons/material-symbols/check-rounded';

  const ASKERS: readonly CharacterId[] = ['leo', 'oma', 'jana', 'ali', 'mia', 'tom'];
  const BALLOONS = [
    'var(--sun)',
    'var(--skill-hear)',
    'var(--skill-speak)',
    'var(--skill-grammar)',
    'var(--skill-write)',
  ];

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const pool = $derived(promptsForLang(lang));
  const supported = $derived(typeof window !== 'undefined' && recognitionSupported(lang));

  let index = $state(0);
  let finished = $state(false);
  let heard = $state('');
  let interim = $state('');
  let listening = $state(false);
  // An answer was scored; the balloons keep showing it until the next prompt.
  let scored = $state(false);
  let booked = $state(false);
  let cheer = $state(0);
  // The microphone or the recogniser refused: the learner rates themselves from then on.
  let deaf = $state(false);
  let recognitionError = $state('');
  let recognition: Recognition | null = null;
  const run = new PlayRun();
  const speaking = createSpeaking();

  const current = $derived(pool[index] ?? null);
  const who = $derived(ASKERS[index % ASKERS.length]!);
  // The prompt is read out in the learned language, so it is shown in that language too; the
  // interface-language version is only a gloss underneath.
  const promptLang = $derived<'de' | 'en'>(current?.lang === 'en' ? 'en' : 'de');
  const promptText = $derived(current ? current.prompt[promptLang] : '');
  const promptGloss = $derived(
    current && locale !== promptLang ? current.prompt[promptLang === 'de' ? 'en' : 'de'] : '',
  );
  const hintText = $derived(current ? current.hint[promptLang] : '');
  // While the learner still talks, the balloons already follow.
  const used = $derived(current ? usedKeywords(`${heard} ${interim}`, current.keywords) : []);
  const tone = $derived<'idle' | 'live' | 'good' | 'retry'>(
    listening ? 'live' : scored ? (used.length > 0 ? 'good' : 'retry') : 'idle',
  );
  const canHear = typeof window !== 'undefined' && 'speechSynthesis' in window;

  function startRound() {
    dropRecognition();
    index = 0;
    finished = false;
    run.restart();
    clearAttempt();
  }
  $effect(() => {
    pool;
    untrack(startRound);
  });
  // A light tap for every balloon that fills while the learner is talking.
  let filled = 0;
  $effect(() => {
    const now = used.length;
    if (now > filled && listening) haptic('select');
    filled = now;
  });

  onMount(() => () => {
    dropRecognition();
    window.speechSynthesis?.cancel();
  });

  function dropRecognition() {
    const active = recognition;
    recognition = null;
    active?.abort();
    listening = false;
  }

  function clearAttempt() {
    heard = '';
    interim = '';
    scored = false;
    booked = false;
    recognitionError = '';
  }

  function speakPrompt() {
    if (!promptText || !canHear) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(promptText);
    u.lang = speechLocale(lang);
    u.rate = 0.9;
    speaking.play(
      new Promise<void>((resolve) => {
        u.onend = () => resolve();
        u.onerror = () => resolve();
      }),
    );
    window.speechSynthesis.speak(u);
  }

  // `stop()` lets the pending speech arrive as a final result and then fires `onend`, which scores it.
  function stopListening() {
    recognition?.stop();
    listening = false;
  }

  function startListening() {
    if (!current) return;
    dropRecognition();
    // The prompt must not be heard as the learner's own answer.
    window.speechSynthesis?.cancel();
    speaking.stop();
    heard = '';
    interim = '';
    scored = false;
    recognitionError = '';
    const rec = createRecognizer({ language: lang, lang: speechLocale(lang) });
    if (!rec) return;
    recognition = rec;
    rec.lang = speechLocale(lang);
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 2;
    // With `continuous`, every event carries all results of the session so far, so the transcript
    // is rebuilt from them rather than appended to (which repeated earlier phrases).
    rec.onresult = (event) => {
      let final = '';
      let live = '';
      for (let i = 0; i < event.results.length; i++) {
        const r = event.results[i]!;
        const t = r[0]?.transcript ?? '';
        if (r.isFinal) final += ' ' + t;
        else live += t;
      }
      heard = final.trim();
      interim = live;
    };
    rec.onerror = (event) => {
      listening = false;
      // Silence is no failure; a refused microphone or an unreachable recogniser is.
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        deaf = true;
        recognitionError = recognitionErrorMessage(event) ?? '';
      }
    };
    // One verdict per attempt, once the learner stopped talking.
    rec.onend = () => {
      listening = false;
      // An aborted attempt (next prompt, new attempt, leaving the page) is not scored.
      if (recognition !== rec) return;
      recognition = null;
      if (!heard && interim) heard = interim.trim();
      interim = '';
      evaluate(heard);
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
    if (!current || !text.trim()) return;
    const matched = usedKeywords(text, current.keywords);
    scored = true;
    if (matched.length > 0) succeed(keywordShare(matched.length, current.keywords.length));
    logAnswer(lang, 'speak', `PROMPT:${current.id}`, matched.length > 0);
  }

  // A prompt gives its points once, with the first answer that used a keyword.
  function succeed(share: number) {
    cheer += 1;
    if (!booked) {
      booked = true;
      run.answer(share);
    }
    playComboSound(settings.sound, run.combo);
    haptic('success');
    void settings.recordStreak('pronunciation_practised');
  }

  // A learner's own word for it earns points, but it is no evidence: the answer log stays out of it.
  function rate(grade: 'again' | 'hard' | 'good') {
    if (grade === 'again') {
      speakPrompt();
      return;
    }
    succeed(grade === 'good' ? 1 : 0.6);
    next();
  }

  function next() {
    dropRecognition();
    window.speechSynthesis?.cancel();
    speaking.stop();
    if (!booked) run.answer(false);
    clearAttempt();
    if (index < pool.length - 1) {
      index += 1;
      if (settings.sound) speakPrompt();
      return;
    }
    run.finish(`speaking:${lang}`);
    finished = true;
  }

  // On a desktop: L hears the prompt, M starts or stops the mic, N moves on.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    const action = speakingKeyAction(event.key, { supported });
    if (!action) return;
    event.preventDefault();
    if (finished) {
      if (action === 'next') startRound();
    } else if (action === 'listen') speakPrompt();
    else if (action === 'next') next();
    else if (listening) stopListening();
    else startListening();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet ending()}
  <RunResult {run} character={who}>
    {#snippet actions()}
      <button type="button" class="btn-play btn-play-go" onclick={startRound}>{m.run_again({}, { locale })}</button>
    {/snippet}
  </RunResult>
{/snippet}

<OralStage
  label={m.speaking_prompts_title({}, { locale })}
  level={current?.level ?? ''}
  accent="speak"
  {run}
  done={index + (booked ? 1 : 0)}
  total={pool.length}
  {who}
  mood={scored ? (used.length > 0 ? 'happy' : 'worried') : 'curious'}
  talking={speaking.playing}
  live={listening}
  {cheer}
  result={finished ? ending : undefined}
>
  {#snippet bubble()}
    {#if current}
      {#key current.id}
        <p class="prompt" lang={promptLang}>{promptText}</p>
      {/key}
      {#if promptGloss}<p class="gloss">{promptGloss}</p>{/if}
      <p class="hint" lang={promptLang}>
        <span class="sr-only">{m.speaking_prompts_hint({}, { locale })}: </span>{hintText}
      </p>
    {:else}
      <p class="prompt">{m.speaking_prompts_empty({}, { locale })}</p>
    {/if}
  {/snippet}

  {#snippet beside()}
    {#if current}
      {#key current.id}
        <ul class="balloons" aria-label={m.speaking_prompts_keywords({}, { locale })} {lang}>
          {#each current.keywords as keyword, at (keyword)}
            {@const hit = used.includes(keyword)}
            <li class:hit style:--at={at} style:--balloon={BALLOONS[at % BALLOONS.length]}>
              <span
                >{keyword}{#if hit}<IconCheck aria-hidden="true" />{/if}</span
              >
            </li>
          {/each}
        </ul>
      {/key}
    {/if}
  {/snippet}

  {#snippet deck()}
    {#if current}
      <p class="said" role="status">
        {#if interim || heard}<span aria-hidden={listening} {lang}
            >{(interim ? `${heard} ${interim}` : heard).trim()}</span
          >{/if}
        {#if scored}
          <b class:good={used.length > 0}
            >{used.length > 0
              ? m.speaking_prompts_good({ count: String(used.length) }, { locale })
              : m.speaking_prompts_try({}, { locale })}</b
          >
        {:else if !supported}{m.shadowing_no_mic({}, { locale })}{:else if recognitionError}<b>{recognitionError}</b
          >{:else if deaf}{m.pronunciation_mic_blocked({}, { locale })}{/if}
      </p>
      <SpeechModelProgress language={lang} />
      <MicDeck
        {supported}
        {listening}
        {tone}
        {canHear}
        ready={booked}
        onlisten={speakPrompt}
        onmic={listening ? stopListening : startListening}
        onnext={next}
      />
      {#if !supported || deaf}<SelfRating onrate={rate} />{/if}
      <p class="keys" aria-hidden="true">{m.speaking_keys({}, { locale })}</p>
    {/if}
  {/snippet}
</OralStage>

<style>
  .prompt {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.4rem, 6.2vw, 2rem);
    line-height: 1.18;
    text-wrap: balance;
    animation: prompt-in 0.35s var(--ease-spring);
  }
  .gloss,
  .hint {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.35;
    text-wrap: balance;
  }
  .hint {
    color: var(--text);
    font-weight: 800;
  }
  /* The balloons hang left and right of the person; the middle of the first row stays free. */
  .balloons {
    position: absolute;
    z-index: 1;
    inset: 1.2rem 0 0;
    margin: 0;
    padding: 0;
    list-style: none;
    pointer-events: none;
  }
  .balloons li {
    --x: 4%;
    --y: 0%;
    position: absolute;
    inset-block-start: var(--y);
    inset-inline-start: var(--x);
    animation: balloon-bob 3.6s calc(var(--at) * -0.9s) ease-in-out infinite alternate;
  }
  .balloons li:nth-child(2) {
    --x: 72%;
    --y: 34%;
  }
  .balloons li:nth-child(3) {
    --x: 9%;
    --y: 42%;
  }
  .balloons li:nth-child(4) {
    --x: 60%;
    --y: 0%;
  }
  .balloons li:nth-child(5) {
    --x: 2%;
    --y: 72%;
  }
  .balloons li::after {
    content: '';
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 50%;
    width: 2px;
    height: 1.7rem;
    background: color-mix(in srgb, var(--text) 40%, transparent);
  }
  .balloons span {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.55rem 0.85rem 0.65rem;
    border: 2px dashed color-mix(in srgb, var(--balloon) 80%, var(--text));
    border-radius: 50% 50% 50% 50% / 56% 56% 44% 44%;
    background: color-mix(in srgb, var(--surface) 82%, transparent);
    color: var(--text);
    font-size: 0.95rem;
    font-weight: 900;
    line-height: 1.1;
    transition: background 0.2s ease;
  }
  .balloons .hit span {
    border: 2px solid var(--play-line);
    background: var(--balloon);
    color: #172a45;
    animation: balloon-fill 0.45s var(--ease-spring);
  }
  .balloons :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .said {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.15rem 0.5rem;
    min-height: 1.6rem;
    max-height: 4.2rem;
    margin: 0;
    overflow-y: auto;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.35;
    text-align: center;
  }
  .said span {
    color: var(--text);
  }
  .said b {
    color: var(--text);
    font-weight: 900;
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
  @keyframes prompt-in {
    from {
      opacity: 0;
      scale: 0.92;
    }
  }
  @keyframes balloon-bob {
    from {
      translate: 0 -0.2rem;
    }
    to {
      translate: 0.15rem 0.35rem;
    }
  }
  @keyframes balloon-fill {
    0% {
      scale: 0.8;
    }
    55% {
      scale: 1.22;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .prompt,
    .balloons li,
    .balloons .hit span {
      animation: none;
    }
  }
</style>
