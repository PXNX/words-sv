<script lang="ts">
  import { recordAnswer } from '#lib/profile/cosmetics.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { pronunciationKeyAction } from './pronunciationKeys.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { onMount, untrack } from 'svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordDefinitions, wordMetadata } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { transcribeToIpa } from '#lib/vocab/ipa.js';
  import { evaluateAttempt, ipaDiff, type CorrectionSegment } from '#lib/vocab/speechMatch.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import { recordReview } from '#lib/review/ledger.js';
  import { recordActivity } from '#lib/progress/activity.js';
  import { recordMissedWord } from '#lib/story/missedWords.js';
  import { playComboSound } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import type { CharacterId } from '#lib/story/stories.js';
  import MicDeck from '#lib/oral/MicDeck.svelte';
  import SpeechModelProgress from '#lib/voice/SpeechModelProgress.svelte';
  import MissedLines from '#lib/oral/MissedLines.svelte';
  import OralStage from '#lib/oral/OralStage.svelte';
  import SelfRating from '#lib/oral/SelfRating.svelte';
  import { attemptShare, drawRound, ORAL_ROUND } from '#lib/oral/round.js';
  import { pronounceable } from '#lib/story/speech.js';
  import {
    naturalReady,
    naturalSupported,
    playNatural,
    prepareNatural,
    synthesizeNatural,
  } from '#lib/story/naturalVoices.svelte.js';
  import {
    createRecognizer,
    recognitionErrorMessage,
    recognitionOwnsMic,
    recognitionSupported as canRecognize,
  } from '#lib/voice/speechRecognition.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconMicOff from '~icons/material-symbols/mic-off-rounded';
  import IconHelp from '~icons/material-symbols/question-mark-rounded';

  type SpeechRecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
  type SpeechRecognitionEventLike = { resultIndex: number; results: ArrayLike<SpeechRecognitionResult> };
  type SpeechRecognitionLike = {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: ((event: SpeechRecognitionEventLike) => void) | null;
    onerror: ((event: { error: string }) => void) | null;
    onend: (() => void) | null;
    onsoundstart: (() => void) | null;
    onsoundend: (() => void) | null;
  };
  type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

  const BAR_COUNT = 20;
  const IDLE_LEVEL = 0.14;
  const PRONUNCIATION_PROGRESS_KEY = 'wordcircle-pronunciation-progress-v1';
  type SavedPronunciation = { fingerprint: string; word: string; heard: string; matched: boolean };

  let { words }: { words: string[] } = $props();
  // Eight words make a round; somebody else says each of them.
  const SPEAKERS: readonly CharacterId[] = ['paul', 'mia', 'oma', 'tobias', 'kim', 'leo', 'jana', 'tom'];
  let round = $state.raw<string[]>([]);
  let position = $state(0);
  let roundId = $state(0);
  let finished = $state(false);
  // How often this word went wrong, and whether it has given its points already.
  let misses = $state(0);
  let booked = $state(false);
  let cheer = $state(0);
  let tricky = $state.raw<string[]>([]);
  const run = new PlayRun();
  const currentWord = $derived(round[position] ?? '');
  let speechSupported = $state(false);
  let naturalAvailable = $state(false);
  let micSupported = $state(false);
  let micDenied = $state(false);
  let recognitionSupported = $state(false);
  let voices = $state<SpeechSynthesisVoice[]>([]);
  let showDefinition = $state(false);
  let speaking = $state(false);
  let listening = $state(false);
  // `liveHeard` follows interim results while the learner is talking; `heard`, `heardIpa` and
  // `correction` only change on a final result, so the verdict on screen stays consistent.
  let liveHeard = $state('');
  let heard = $state('');
  let heardIpa = $state('');
  let matchState = $state<'idle' | 'correct' | 'incorrect'>('idle');
  let correction = $state<CorrectionSegment[] | null>(null);
  let recognitionStalled = $state(false);
  let recognitionError = $state('');
  // The browser refused to start the recogniser without a tap (iOS Safari outside a user gesture).
  let recognitionNeedsTap = $state(false);
  // Mobile browsers (Android Chrome, iOS Safari) can't share the microphone between getUserMedia and
  // SpeechRecognition: while the waveform stream holds it, the recogniser hears nothing. There the
  // recogniser gets the mic to itself and the waveform animates from its sound events instead.
  let exclusiveMic = $state(false);
  let hearingSound = $state(false);
  let waveform = $state<number[]>(Array(BAR_COUNT).fill(IDLE_LEVEL));
  let mediaStream: MediaStream | null = null;
  let audioContext: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let animationFrame: number | null = null;
  let recognition: SpeechRecognitionLike | null = null;
  let restartTimer: number | null = null;
  // Bumped on every start/stop so an in-flight getUserMedia from a previous word can tell it's stale.
  let listenSession = 0;
  let consecutiveErrors = 0;
  const MAX_CONSECUTIVE_ERRORS = 3;
  let startedByTap = false;
  // A word restored together with its verdict should not start listening on its own.
  let restoring = false;
  // Invalidates an in-flight natural clip when the word changes or another sample starts.
  let speechToken = 0;
  let stopNatural: () => void = () => {};

  const canPlay = $derived(speechSupported || (settings.clipVoices && naturalAvailable));
  const candidates = $derived([
    ...new Set(
      words.map((word) => word.toLocaleUpperCase()).filter((word) => Boolean(wordMetadata[settings.lang][word])),
    ),
  ]);
  const spelling = $derived(currentWord ? (wordMetadata[settings.lang][currentWord]?.spelling ?? currentWord) : '');
  const definition = $derived(currentWord ? (wordDefinitions[settings.lang][currentWord] ?? null) : null);
  const ipa = $derived(spelling ? transcribeToIpa(spelling, settings.lang) : '');
  const who = $derived(SPEAKERS[position % SPEAKERS.length]!);
  // Nothing can check the word: no recogniser, no microphone, or no permission for it.
  const deaf = $derived(!recognitionSupported || !micSupported || micDenied);
  const waveState = $derived(
    matchState === 'correct'
      ? 'correct'
      : matchState === 'incorrect'
        ? 'incorrect'
        : speaking
          ? 'speaking'
          : listening
            ? 'listening'
            : 'idle',
  );

  function speechLocale() {
    return (
      (
        {
          de: 'de-DE',
          en: 'en-US',
          fr: 'fr-FR',
          it: 'it-IT',
          es: 'es-ES',
          pt: 'pt-PT',
          uk: 'uk-UA',
          ru: 'ru-RU',
          el: 'el-GR',
          ar: 'ar-SA',
          fa: 'fa-IR',
          ja: 'ja-JP',
          zh: 'zh-CN',
        } as Record<string, string>
      )[settings.lang] ?? settings.lang
    );
  }
  function getRecognitionCtor(): SpeechRecognitionCtor | null {
    const globalWindow = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return globalWindow.SpeechRecognition ?? globalWindow.webkitSpeechRecognition ?? null;
  }
  function stopAudio() {
    speechToken += 1;
    stopNatural();
    stopNatural = () => {};
    speaking = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }
  async function speak() {
    if (!canPlay || !currentWord) return;
    stopAudio();
    const token = speechToken;
    speaking = true;
    // The recogniser would otherwise transcribe the sample itself and grade it as the learner's
    // attempt, so pause it while the sample plays and resume once it's finished.
    stopRecognition();
    const resume = () => {
      if (token !== speechToken) return;
      speaking = false;
      if (listening && matchState !== 'correct' && !recognition) startRecognition();
    };
    if (settings.clipVoices && naturalAvailable) {
      await prepareNatural(settings.lang);
      if (token !== speechToken) return;
      if (naturalReady(settings.lang)) {
        const clip = await synthesizeNatural(
          pronounceable(spelling, settings.lang).text,
          'narrator',
          'neutral',
          [],
          settings.lang,
          0.9,
        ).catch(() => null);
        if (token !== speechToken) return;
        if (clip) {
          const playing = playNatural(clip);
          stopNatural = playing.stop;
          // `done` stays pending when a clip is stopped, so a timer also releases the microphone.
          await Promise.race([
            playing.done,
            new Promise<void>((resolve) => window.setTimeout(resolve, playing.seconds * 1000 + 1200)),
          ]);
          if (token !== speechToken) return;
          stopNatural = () => {};
          resume();
          return;
        }
      }
    }
    if (!speechSupported) {
      resume();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(spelling);
    utterance.lang = speechLocale();
    utterance.rate = 0.72;
    utterance.voice =
      voices.find((voice) => voice.lang.toLowerCase().startsWith(settings.lang)) ??
      voices.find((voice) => voice.default) ??
      null;
    utterance.onstart = () => (speaking = true);
    utterance.onend = resume;
    utterance.onerror = resume;
    window.speechSynthesis.speak(utterance);
  }
  function pronunciationFingerprint() {
    return `${settings.lang}|${settings.vocabularyLevel}|${settings.includeLowerVocabulary}`;
  }
  function readPronunciationProgress(): SavedPronunciation | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const parsed = JSON.parse(
        localStorage.getItem(PRONUNCIATION_PROGRESS_KEY) ?? 'null',
      ) as Partial<SavedPronunciation> | null;
      if (!parsed || parsed.fingerprint !== pronunciationFingerprint() || typeof parsed.word !== 'string') return null;
      return {
        fingerprint: parsed.fingerprint,
        word: parsed.word,
        heard: typeof parsed.heard === 'string' ? parsed.heard : '',
        matched: Boolean(parsed.matched),
      };
    } catch {
      return null;
    }
  }
  function savePronunciationProgress() {
    if (typeof localStorage === 'undefined' || !currentWord) return;
    try {
      localStorage.setItem(
        PRONUNCIATION_PROGRESS_KEY,
        JSON.stringify({
          fingerprint: pronunciationFingerprint(),
          word: currentWord,
          heard,
          matched: matchState === 'correct',
        } satisfies SavedPronunciation),
      );
    } catch {
      // A full quota must not interrupt practising.
    }
  }
  // Returns to the word and verdict the learner left, so navigating away does not throw away a try.
  function restorePronunciationProgress(): boolean {
    const saved = readPronunciationProgress();
    if (!saved || !candidates.includes(saved.word)) return false;
    restoring = true;
    startRound([saved.word]);
    heard = saved.heard;
    heardIpa = heard ? transcribeToIpa(heard, settings.lang) : '';
    matchState = saved.matched ? 'correct' : saved.heard ? 'incorrect' : 'idle';
    correction = matchState === 'incorrect' ? ipaDiff(heardIpa, ipa) : null;
    if (saved.matched) {
      booked = true;
      run.answer(true);
    }
    return true;
  }
  /** A new round; `first` are words it has to begin with (the one the learner left the page at). */
  function startRound(first: string[] = []) {
    const others = candidates.filter((word) => !first.includes(word));
    round = [...first, ...drawRound(others, ORAL_ROUND - first.length, Math.random, round)];
    position = 0;
    roundId += 1;
    finished = false;
    tricky = [];
    run.restart();
    clearAttempt();
  }
  function nextWord() {
    if (finished) {
      startRound();
      savePronunciationProgress();
      return;
    }
    if (!booked) {
      run.answer(false);
      tricky = [...tricky, spelling];
    }
    if (position < round.length - 1) {
      position += 1;
      clearAttempt();
      savePronunciationProgress();
      return;
    }
    stopAudio();
    stopListening();
    run.finish(round.length === ORAL_ROUND ? `pronunciation:${settings.lang}:${settings.vocabularyLevel}` : undefined);
    finished = true;
  }
  // A word gives its points once, with the first attempt that worked.
  function succeed(share: number) {
    cheer += 1;
    if (!booked) {
      booked = true;
      run.answer(share);
    }
    playComboSound(settings.sound, run.combo);
    haptic('success');
  }
  // Where nothing can hear the learner, their own word earns points and the day, but no review.
  function rate(grade: 'again' | 'hard' | 'good') {
    if (grade === 'again') {
      void speak();
      return;
    }
    succeed(grade === 'good' ? 1 : 0.6);
    void settings.recordStreak('pronunciation_practised');
    nextWord();
  }
  function clearAttempt() {
    misses = 0;
    booked = false;
    showDefinition = false;
    matchState = 'idle';
    liveHeard = '';
    heard = '';
    heardIpa = '';
    correction = null;
    recognitionStalled = false;
    recognitionError = '';
    consecutiveErrors = 0;
  }
  function clearRestartTimer() {
    if (restartTimer !== null) window.clearTimeout(restartTimer);
    restartTimer = null;
  }
  function stopRecognition() {
    clearRestartTimer();
    const instance = recognition;
    recognition = null;
    // abort() rather than stop(): stop() still delivers a final result for the audio captured so
    // far, which would then be graded against whatever word is current by the time it arrives.
    try {
      instance?.abort();
    } catch {
      /* already stopped */
    }
  }
  function releaseMicStream() {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    analyser?.disconnect();
    void audioContext?.close().catch(() => {});
    audioContext = null;
    analyser = null;
    mediaStream?.getTracks().forEach((track) => track.stop());
    mediaStream = null;
    waveform = Array(BAR_COUNT).fill(IDLE_LEVEL);
  }
  function stopListening() {
    listenSession += 1;
    listening = false;
    hearingSound = false;
    stopRecognition();
    releaseMicStream();
  }
  function handleResult(event: SpeechRecognitionEventLike) {
    consecutiveErrors = 0;
    recognitionStalled = false;
    recognitionError = '';
    const result = event.results[event.results.length - 1];
    if (!result) return;
    const transcripts = Array.from(result, (alternative) => alternative.transcript).filter((transcript) =>
      transcript.trim(),
    );
    if (transcripts.length === 0) return;
    const attempt = evaluateAttempt(transcripts, spelling, settings.lang);
    liveHeard = attempt.heard;
    if (!result.isFinal) return;
    heard = attempt.heard;
    heardIpa = heard ? transcribeToIpa(heard, settings.lang) : '';
    matchState = attempt.matched ? 'correct' : 'incorrect';
    correction = attempt.matched || !heardIpa ? null : ipaDiff(heardIpa, ipa);
    if (heard) void settings.recordStreak('pronunciation_practised');
    if (heard) recordAnswer('pronunciation', attempt.matched);
    savePronunciationProgress();
    // A heard attempt lands in the shared ledger; a miss also joins the hard-words list that
    // stories and the Repeat hub draw from.
    if (heard && currentWord) {
      recordReview(settings.lang, currentWord, attempt.matched, 'pronunciation');
      recordActivity('pronunciation', { perfect: attempt.matched });
      if (!attempt.matched) recordMissedWord(settings.lang, currentWord);
    }
    if (attempt.matched) {
      succeed(attemptShare('good', misses));
      stopListening();
    } else {
      misses += 1;
      // Say the word back the right way; speak() pauses the recogniser so it won't grade the sample.
      void speak();
    }
  }
  function startRecognition() {
    if (!recognitionSupported) return;
    const instance = createRecognizer({ language: settings.lang, lang: speechLocale() });
    if (!instance) return;
    recognition = instance;
    instance.lang = speechLocale();
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 5;
    // Every handler checks it still belongs to the active recogniser: events from one that was
    // aborted (next word, sample playback) must not leak into the current attempt.
    instance.onresult = (event) => {
      if (recognition === instance && !speaking) handleResult(event);
    };
    instance.onerror = (event) => {
      if (recognition !== instance) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        // Without a tap this may just be iOS insisting on a user gesture; after one it's a real block.
        if (startedByTap) {
          recognitionSupported = false;
          stopRecognition();
        } else {
          stopListening();
          recognitionNeedsTap = true;
        }
        return;
      }
      // The waveform stream is holding the mic, so the recogniser can't get at it: hand it over.
      if (event.error === 'audio-capture' && mediaStream) {
        exclusiveMic = true;
        releaseMicStream();
        return;
      }
      // "no-speech" just means the mic heard silence — that's normal while waiting for the learner to talk, not a failure.
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      const detail = recognitionErrorMessage(event);
      if (detail) {
        recognitionError = detail;
        recognitionStalled = true;
        return;
      }
      consecutiveErrors += 1;
      if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) recognitionStalled = true;
    };
    instance.onsoundstart = () => {
      if (recognition === instance) hearingSound = true;
    };
    instance.onsoundend = () => {
      if (recognition === instance) hearingSound = false;
    };
    instance.onend = () => {
      if (recognition === instance) hearingSound = false;
      if (recognition !== instance || !listening || matchState === 'correct') return;
      clearRestartTimer();
      liveHeard = '';
      // Keep retrying even once "stalled" (transient network/service errors happen on their own and
      // shouldn't require the learner to notice and tap "Try again"), just back off so a persistently
      // failing recognizer doesn't hammer in a tight loop.
      const delay = Math.min(350 * 2 ** consecutiveErrors, 5000);
      restartTimer = window.setTimeout(() => {
        if (recognition !== instance) return;
        try {
          instance.start();
        } catch {
          /* a start() call may already be pending */
        }
      }, delay);
    };
    try {
      instance.start();
    } catch {
      /* ignore duplicate start */
    }
  }
  function retryAfterStall() {
    recognitionStalled = false;
    recognitionError = '';
    consecutiveErrors = 0;
    stopListening();
    void startListening(true);
  }
  async function startListening(fromTap = false) {
    if (!micSupported || !currentWord) return;
    const session = ++listenSession;
    startedByTap = fromTap;
    recognitionNeedsTap = false;
    recognitionError = '';
    if (exclusiveMic && recognitionSupported) {
      listening = true;
      // Started synchronously (no await before it) so a tap still counts as the gesture iOS requires.
      if (!speaking) startRecognition();
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micDenied = false;
    } catch {
      if (session === listenSession) {
        listening = false;
        micDenied = true;
      }
      return;
    }
    // The word changed (or listening was paused) while the permission prompt was open.
    if (session !== listenSession) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    mediaStream = stream;
    listening = true;
    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 64;
    audioContext.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const updateWaveform = () => {
      if (!analyser || !listening) return;
      analyser.getByteTimeDomainData(samples);
      waveform = Array.from({ length: BAR_COUNT }, (_, index) => {
        const start = Math.floor((index * samples.length) / BAR_COUNT);
        const end = Math.max(start + 1, Math.floor(((index + 1) * samples.length) / BAR_COUNT));
        const level = samples.slice(start, end).reduce((sum, value) => sum + Math.abs(value - 128), 0) / (end - start);
        const target = Math.max(IDLE_LEVEL, Math.min(1.4, IDLE_LEVEL + level / 42));
        return waveform[index]! + (target - waveform[index]!) * 0.45;
      });
      animationFrame = requestAnimationFrame(updateWaveform);
    };
    updateWaveform();
    if (!speaking) startRecognition();
  }
  function toggleListening() {
    if (listening) stopListening();
    else void startListening(true);
  }
  onMount(() => {
    speechSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    naturalAvailable = naturalSupported();
    micSupported = Boolean(navigator.mediaDevices?.getUserMedia);
    recognitionSupported = canRecognize(settings.lang);
    exclusiveMic =
      recognitionOwnsMic(settings.lang) ||
      (Boolean(getRecognitionCtor()) &&
        (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
          (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)));
    // The recogniser asks for the mic itself, so getUserMedia isn't required when it owns the mic.
    micSupported = micSupported || exclusiveMic;
    const refreshVoices = () => (voices = window.speechSynthesis.getVoices());
    if (speechSupported) {
      refreshVoices();
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
    if (!restorePronunciationProgress()) {
      startRound();
      savePronunciationProgress();
    }
    return () => {
      stopAudio();
      stopListening();
      window.speechSynthesis?.removeEventListener('voiceschanged', refreshVoices);
    };
  });
  $effect(() => {
    // A new language needs its natural voice model, if that quality is selected.
    if (settings.clipVoices) void prepareNatural(settings.lang);
  });
  $effect(() => {
    // Restart listening for every new word so the learner never has to press a button.
    currentWord;
    roundId;
    untrack(() => {
      stopAudio();
      stopListening();
      if (restoring) {
        restoring = false;
        return;
      }
      if (currentWord) void startListening();
    });
  });

  // On a desktop: L or Space hears the sample, M toggles the mic, N is the next word, D the meaning.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    // A focused button or link already handles Space itself; the shortcut must not swallow that.
    if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, a, [role="button"]'))
      return;
    const action = pronunciationKeyAction(event.key, { speaking, micSupported });
    if (!action || (finished && action !== 'next')) return;
    event.preventDefault();
    if (action === 'play') void speak();
    else if (action === 'next') nextWord();
    else if (action === 'definition') showDefinition = !showDefinition;
    else if (listening) stopListening();
    else void startListening(true);
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet ending()}
  <RunResult {run} character={who}>
    <MissedLines lines={tricky} words most={8} />
    {#snippet actions()}
      <button type="button" class="btn-play btn-play-go" onclick={nextWord}
        >{m.run_again({}, { locale: settings.interfaceLocale })}</button
      >
    {/snippet}
  </RunResult>
{/snippet}

{#if currentWord}
  <OralStage
    label={m.pronunciation_practice({}, { locale: settings.interfaceLocale })}
    title={m.pronunciation_title({}, { locale: settings.interfaceLocale })}
    level={settings.vocabularyLevel.toUpperCase()}
    accent="speak"
    {run}
    done={position + (booked ? 1 : 0)}
    total={round.length}
    {who}
    mood={matchState === 'correct' ? 'happy' : matchState === 'incorrect' ? 'worried' : 'neutral'}
    talking={speaking}
    live={listening && !speaking}
    {cheer}
    result={finished ? ending : undefined}
  >
    {#snippet bubble()}
      <div class="word-line">
        {#key currentWord}
          <p
            class="word"
            class:right={matchState === 'correct'}
            lang={settings.lang}
            dir={scriptDirection(settings.lang)}
          >
            {spelling}
          </p>
        {/key}
        <button
          type="button"
          class="btn-play btn-play-soft btn-play-round btn-play-sm flex-none"
          onclick={() => (showDefinition = !showDefinition)}
          aria-expanded={showDefinition}
          aria-label={showDefinition
            ? m.pronunciation_hide_meaning({}, { locale: settings.interfaceLocale })
            : m.pronunciation_show_meaning({}, { locale: settings.interfaceLocale })}
          ><IconHelp aria-hidden="true" /></button
        >
      </div>
      {#if matchState === 'incorrect' && correction}
        <p
          class="ipa"
          lang={settings.lang}
          title={m.pronunciation_legend({}, { locale: settings.interfaceLocale })}
          aria-label={m.pronunciation_correct_ipa({ ipa }, { locale: settings.interfaceLocale })}
        >
          /{#each correction as segment, index (index)}<span
              class={segment.status === 'match'
                ? ''
                : segment.status === 'sub'
                  ? 'px-[.05em] rounded-sm bg-error/15 text-error font-bold underline decoration-2 underline-offset-[3px]'
                  : segment.status === 'extra'
                    ? 'text-error/60 text-[.6em] align-super'
                    : 'px-[.05em] rounded-sm bg-error/15 text-error/60 line-through'}
              >{segment.status === 'extra' ? `+${segment.char}` : segment.char}</span
            >{/each}/
        </p>
      {:else if ipa}<p
          class="ipa"
          lang={settings.lang}
          aria-label={m.pronunciation_ipa({ ipa }, { locale: settings.interfaceLocale })}
        >
          /{ipa}/
        </p>{/if}
      {#if showDefinition}<p class="definition" lang={settings.lang} dir={scriptDirection(settings.lang)}>
          {definition ?? m.pronunciation_no_definition({}, { locale: settings.interfaceLocale })}
          <a
            class="text-accent font-extrabold underline underline-offset-2"
            href={wiktionaryUrl(settings.lang, spelling)}
            target="_blank"
            rel="noreferrer">Wiktionary</a
          >
        </p>{/if}
    {/snippet}

    {#snippet deck()}
      <div class={`wave-panel wave-state-${waveState}`} aria-hidden="true">
        {#each waveform as level, index (index)}
          <span
            class="wave-bar"
            class:wave-active={speaking || (exclusiveMic && listening && hearingSound)}
            style={`--wave-delay:${index * 40}ms;--wave-height:${level}rem;`}
          ></span>
        {/each}
      </div>
      <SpeechModelProgress language={settings.lang} />
      <div class="state" role="status" aria-live="polite">
        {#if recognitionNeedsTap}
          <button type="button" class="btn-play btn-play-sm" onclick={() => startListening(true)}
            ><IconMic aria-hidden="true" />{m.pronunciation_tap_start({}, { locale: settings.interfaceLocale })}</button
          >
        {:else if recognitionStalled}
          <p class="flex items-center gap-[.35rem] m-0 text-error">
            <IconMicOff class="flex-none w-[1rem] h-[1rem]" aria-hidden="true" />{recognitionError ||
              m.pronunciation_recognizing({}, { locale: settings.interfaceLocale })}
          </p>
          <button type="button" class="btn-play btn-play-sm" onclick={retryAfterStall}
            >{m.pronunciation_retry({}, { locale: settings.interfaceLocale })}</button
          >
        {:else if matchState === 'correct'}
          <p class="flex items-center gap-[.35rem] m-0 text-success">
            <IconCheck class="flex-none w-[1.1rem] h-[1.1rem]" aria-hidden="true" />{m.pronunciation_great(
              {},
              { locale: settings.interfaceLocale },
            )}
          </p>
        {:else if matchState === 'incorrect'}
          <p class="flex items-center gap-[.35rem] m-0 text-error">
            <IconClose class="flex-none w-[1.1rem] h-[1.1rem]" aria-hidden="true" />{m.pronunciation_not_quite(
              {},
              { locale: settings.interfaceLocale },
            )}{#if heard}
              — {m.pronunciation_heard({ heard }, { locale: settings.interfaceLocale })}{/if}.
          </p>
          <p class="hint">
            {speaking
              ? m.pronunciation_listen_correct({}, { locale: settings.interfaceLocale })
              : correction
                ? m.pronunciation_marked_off({}, { locale: settings.interfaceLocale })
                : m.pronunciation_try_again({}, { locale: settings.interfaceLocale })}
          </p>
        {:else if listening && !recognitionSupported}
          <p class="hint">
            {m.pronunciation_cannot_check({}, { locale: settings.interfaceLocale })}
          </p>
        {:else if listening}
          <p class="flex items-center gap-[.35rem] m-0 text-accent">
            <span class="listening-dot" aria-hidden="true"></span>{liveHeard
              ? `"${liveHeard}"`
              : m.pronunciation_say_word({}, { locale: settings.interfaceLocale })}
          </p>
        {:else if micDenied}
          <p class="flex items-center gap-[.35rem] m-0 text-error">
            <IconMicOff class="flex-none w-[1rem] h-[1rem]" aria-hidden="true" />{m.pronunciation_mic_blocked(
              {},
              { locale: settings.interfaceLocale },
            )}
          </p>
          <button type="button" class="btn-play btn-play-sm" onclick={() => startListening(true)}
            >{m.pronunciation_retry({}, { locale: settings.interfaceLocale })}</button
          >
        {:else if !micSupported}
          <p class="hint">
            {m.pronunciation_no_mic({}, { locale: settings.interfaceLocale })}
          </p>
        {:else}
          <p class="hint">
            {m.pronunciation_tap_mic({}, { locale: settings.interfaceLocale })}
          </p>
        {/if}
      </div>
      <MicDeck
        supported={micSupported}
        {listening}
        tone={listening ? 'live' : matchState === 'correct' ? 'good' : matchState === 'incorrect' ? 'retry' : 'idle'}
        canHear={canPlay}
        ready={booked}
        onlisten={() => void speak()}
        onmic={toggleListening}
        onnext={nextWord}
        names={{
          listen: speaking
            ? m.pronunciation_playing({}, { locale: settings.interfaceLocale })
            : m.pronunciation_play({}, { locale: settings.interfaceLocale }),
          mic: listening
            ? m.pronunciation_pause_listening({}, { locale: settings.interfaceLocale })
            : m.pronunciation_resume_listening({}, { locale: settings.interfaceLocale }),
          next: m.pronunciation_next({}, { locale: settings.interfaceLocale }),
        }}
      />
      {#if deaf && !booked}<SelfRating onrate={rate} />{/if}
      <p class="pronunciation-keys" aria-hidden="true">
        {m.pronunciation_keys({}, { locale: settings.interfaceLocale })}
      </p>
    {/snippet}
  </OralStage>
{:else}
  <section
    class="flex-1 grid place-content-center p-6"
    aria-label={m.pronunciation_practice({}, { locale: settings.interfaceLocale })}
  >
    <p class="text-accent font-bold">{m.pronunciation_none({}, { locale: settings.interfaceLocale })}</p>
  </section>
{/if}

<style>
  .word-line {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    max-width: 100%;
  }
  .word {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
    font-family: var(--font-display);
    font-size: clamp(2.1rem, 11vw, 3.6rem);
    line-height: 1.1;
    animation: word-in 0.35s var(--ease-spring);
  }
  .word.right {
    text-decoration: underline;
    text-decoration-color: var(--go);
    text-decoration-thickness: 0.1em;
    text-underline-offset: 0.14em;
  }
  .ipa {
    margin: 0;
    color: var(--text-soft);
    font-family: ui-monospace, monospace;
    font-size: 1.05rem;
    letter-spacing: 0.03em;
  }
  .definition {
    max-width: 24rem;
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .state {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.35rem;
    min-height: 2.4rem;
    font-size: 0.9rem;
    font-weight: 800;
    line-height: 1.35;
    text-align: center;
    text-wrap: balance;
  }
  .hint {
    margin: 0;
    color: var(--text-soft);
  }
  @keyframes word-in {
    from {
      opacity: 0;
      scale: 0.9;
    }
  }
  .wave-panel {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.16rem;
    width: min(100%, 16.5rem);
    height: 2.3rem;
    padding: 0 0.8rem;
    border-radius: 999px;
    border: 1px solid rgba(23, 42, 69, 0.16);
    background: rgba(23, 42, 69, 0.04);
    transition:
      background 0.25s ease,
      border-color 0.25s ease,
      box-shadow 0.25s ease;
  }
  .wave-panel.wave-state-listening {
    border-color: rgba(23, 42, 69, 0.24);
    background: rgba(94, 151, 255, 0.08);
    box-shadow: 0 0 0 3px rgba(94, 151, 255, 0.09);
  }
  .wave-panel.wave-state-speaking {
    border-color: rgba(230, 165, 39, 0.45);
    background: rgba(230, 165, 39, 0.1);
  }
  .wave-panel.wave-state-correct {
    border-color: rgba(52, 130, 77, 0.5);
    background: rgba(52, 130, 77, 0.12);
  }
  .wave-panel.wave-state-incorrect {
    border-color: rgba(181, 68, 66, 0.45);
    background: rgba(181, 68, 66, 0.1);
  }
  .wave-bar {
    width: 0.16rem;
    height: var(--wave-height);
    min-height: 0.14rem;
    border-radius: 999px;
    background: linear-gradient(180deg, #e6a527, #a45e38);
    transform-origin: center;
    transition: height 0.06s linear;
  }
  .wave-state-listening .wave-bar {
    background: linear-gradient(180deg, #7fb0ff, #4a72c9);
  }
  .wave-state-correct .wave-bar {
    background: linear-gradient(180deg, #6fcf8e, #34824d);
  }
  .wave-state-incorrect .wave-bar {
    background: linear-gradient(180deg, #e08a87, #b54442);
  }
  .wave-bar.wave-active {
    animation: pronunciation-wave 0.62s ease-in-out var(--wave-delay) infinite alternate;
    transition: none;
  }
  @keyframes pronunciation-wave {
    from {
      transform: scaleY(0.4);
    }
    to {
      transform: scaleY(1.6);
    }
  }
  .listening-dot {
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 50%;
    background: currentColor;
    animation: listening-pulse 1.1s ease-in-out infinite;
  }
  @keyframes listening-pulse {
    0%,
    100% {
      opacity: 0.35;
      transform: scale(0.85);
    }
    50% {
      opacity: 1;
      transform: scale(1.15);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .word {
      animation: none;
    }
    .wave-bar.wave-active {
      animation: none;
      transform: scaleY(0.8);
    }
    .listening-dot {
      animation: none;
    }
  }
  :global(html.dark) .wave-panel {
    border-color: rgba(255, 253, 247, 0.2);
    background: rgba(255, 253, 247, 0.06);
  }
  .pronunciation-keys {
    margin: 0;
    text-align: center;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .pronunciation-keys {
      display: none;
    }
  }
</style>
