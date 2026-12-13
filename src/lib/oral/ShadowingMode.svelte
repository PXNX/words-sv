<script lang="ts">
  import { onMount } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordMetadata } from '#lib/data/vocabulary.js';
  import { isSentenceLanguage, orderExercisePool } from '#lib/grammar/sentenceBuilder.js';
  import { evaluateAttempt } from '#lib/vocab/speechMatch.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { shadowingKeyAction } from './shadowingKeys.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import VoiceStudio from './VoiceStudio.svelte';
  import WaveMeter from './WaveMeter.svelte';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import IconSkipNext from '~icons/material-symbols/skip-next-rounded';
  import IconFire from '~icons/fluent-emoji-flat/fire';

  type RecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
  type Recognition = {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    start: () => void;
    abort: () => void;
    stop: () => void;
    onresult: ((event: { results: ArrayLike<RecognitionResult> }) => void) | null;
    onerror: ((event: { error: string }) => void) | null;
    onend: (() => void) | null;
  };
  type RecognitionCtor = new () => Recognition;

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const level = $derived(settings.vocabularyLevel);
  const metadata = $derived(wordMetadata[lang]);
  const pool = $derived(isSentenceLanguage(lang) ? orderExercisePool(lang, level, { metadata }) : []);
  const supported = $derived(
    typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window),
  );

  let index = $state(0);
  let heard = $state('');
  let interim = $state('');
  let listening = $state(false);
  let verdict = $state<'idle' | 'good' | 'close' | 'retry'>('idle');
  let score = $state<number | null>(null);
  let recognition: Recognition | null = null;
  let recognitionCtor: RecognitionCtor | null = null;

  const current = $derived(pool[index % Math.max(pool.length, 1)] ?? null);
  const target = $derived(current?.answers[0] ?? '');
  const speechLocale = $derived(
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
    )[lang] ?? lang,
  );

  // Read-only numbers for the HUD; the exercise itself keeps using `index` and `pool`.
  const roundNumber = $derived((index % Math.max(pool.length, 1)) + 1);
  const totalPhrases = $derived(pool.length);
  const streakDays = $derived(settings.streak.streakCount);
  const levelLabel = $derived(settings.vocabularyLevel.toUpperCase());
  const waveTone = $derived<'idle' | 'live' | 'good' | 'close' | 'retry'>(listening ? 'live' : verdict);

  onMount(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    recognitionCtor = w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
    return () => {
      recognition?.abort();
      window.speechSynthesis?.cancel();
    };
  });

  function speak() {
    if (!target || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(target);
    u.lang = speechLocale;
    u.rate = 0.85;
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
    if (!recognitionCtor || !target) return;
    stopListening();
    heard = '';
    interim = '';
    verdict = 'idle';
    score = null;
    const rec = new recognitionCtor();
    recognition = rec;
    rec.lang = speechLocale;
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
    rec.onerror = () => {
      listening = false;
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

  function wordOverlap(said: string, sentence: string): number {
    const words = (value: string) =>
      value
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter(Boolean);
    const remaining = new Map<string, number>();
    for (const word of words(sentence)) remaining.set(word, (remaining.get(word) ?? 0) + 1);
    const total = [...remaining.values()].reduce((sum, count) => sum + count, 0);
    let hit = 0;
    for (const word of words(said)) {
      const left = remaining.get(word) ?? 0;
      if (left > 0) {
        remaining.set(word, left - 1);
        hit += 1;
      }
    }
    return Math.round((hit / Math.max(total, 1)) * 100);
  }

  function evaluate(text: string) {
    const result = evaluateAttempt([text], target, lang);
    // A full match is 100; otherwise the share of the sentence's words that were heard (each word
    // counted once), capped below "good", so a nearly right attempt gets "close" instead of "retry".
    const s = result.matched ? 100 : result.heard ? Math.min(84, wordOverlap(text, target)) : 0;
    score = s;
    verdict = s >= 85 ? 'good' : s >= 60 ? 'close' : 'retry';
    logAnswer(lang, 'speak', `SHADOW:${target.slice(0, 40)}`, s >= 60);
    if (s >= 60) {
      playSuccessSound(settings.sound, 'pronunciation');
      haptic('success');
      void settings.recordStreak('pronunciation_practised');
    } else {
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
    }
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
    if (action === 'listen') speak();
    else if (action === 'next') next();
    else if (listening) stopListening();
    else startListening();
  }

  function next() {
    stopListening();
    index = (index + 1) % Math.max(pool.length, 1);
    heard = '';
    interim = '';
    verdict = 'idle';
    score = null;
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<section
  class="oral-page shadowing relative z-0 flex-1 min-h-0 grid content-start w-full p-[clamp(.9rem,3vw,1.5rem)] overflow-x-hidden overflow-y-auto"
  aria-label={m.shadowing_title({}, { locale })}
>
  <h1 class="sr-only">{m.shadowing_title({}, { locale })}</h1>

  <div class="oral-stage">
    <VoiceStudio accent="hear" active={listening} />

    <!-- Left wing: the mouth poster pinned to the studio wall. Set dressing only. -->
    <aside class="oral-wing oral-wing-left hidden relative z-[1]" aria-hidden="true">
      <figure
        class="studio-poster relative grid justify-items-center gap-[0.4rem] w-32 m-0 px-[0.6rem] pt-4 pb-[1.1rem] rotate-[-2deg]"
      >
        <span class="studio-tape studio-tape-a absolute w-[3.2rem] h-4 opacity-75 -top-2 -left-[0.8rem] rotate-[-8deg]"
        ></span>
        <span
          class="studio-tape studio-tape-b absolute w-[3.2rem] h-4 opacity-75 -bottom-[0.45rem] -right-[0.7rem] rotate-[6deg]"
        ></span>
        <p class="studio-poster-title m-0 text-[1.05rem] leading-[1.1] text-center">
          {m.shadowing_title({}, { locale })}
        </p>
        <svg class="studio-poster-art w-full h-auto" viewBox="0 0 120 92" focusable="false">
          <path d="M28 42q16-22 38-16 16 4 24 16" class="poster-line poster-lips" />
          <path d="M30 46q18 18 42 10 14-5 20-12" class="poster-line poster-jaw" />
          <path d="M46 48q12 14 26 4" class="poster-line poster-tongue" />
          <path d="M52 36q10 2 16 8" class="poster-line poster-palate" />
          <circle cx="76" cy="34" r="2.6" class="poster-dot" />
          <path d="M22 26v44M18 64h8" class="poster-guide" />
          <path d="M98 30l10-6M100 40h12M98 50l10 6" class="poster-guide" />
        </svg>
        <p class="studio-poster-caption m-0 text-[0.68rem] font-extrabold text-center leading-[1.25] opacity-80">
          {m.shadowing_prompt({}, { locale })}
        </p>
        <span class="studio-poster-rule w-[76%] h-[1.5px] opacity-[0.18]"></span>
        <span class="studio-poster-rule short w-[76%] h-[1.5px] opacity-[0.18]"></span>
      </figure>
    </aside>

    <div
      class="oral-panel panel-play relative z-[2] grid gap-[0.8rem] w-[min(100%,30rem)] p-[clamp(.9rem,3.5vw,1.25rem)] justify-self-center"
    >
      <header class="oral-head grid gap-[0.25rem]">
        <p class="kicker m-0 text-[0.72rem] font-extrabold uppercase tracking-[0.08em]">
          {m.shadowing_kicker({}, { locale })}
        </p>
        <h2 class="title m-0 text-[clamp(1.5rem,4vw,2.2rem)] leading-[1.1]">{m.shadowing_title({}, { locale })}</h2>
        <p class="lead m-0">{m.shadowing_lead({}, { locale })}</p>
      </header>

      {#if !pool.length}
        <div class="oral-empty grid justify-items-center gap-3 py-2 pop-in">
          <svg
            class="oral-empty-art w-[min(9rem,46vw)] h-auto"
            viewBox="0 0 160 120"
            aria-hidden="true"
            focusable="false"
          >
            <ellipse cx="80" cy="104" rx="46" ry="6" class="empty-shadow" />
            <rect x="66" y="34" width="28" height="46" rx="14" class="empty-mic" />
            <path d="M60 58v6a20 20 0 0 0 40 0v-6" class="empty-cradle" />
            <path d="M80 84v12M68 100h24" class="empty-stand" />
            <path d="M112 36q8 6 0 14M120 30q13 11 0 26" class="empty-wave" />
            <path d="M46 40l4-6M40 52h-7M46 64l4 6" class="empty-spark" />
          </svg>
          <p class="note-play oral-note px-3 py-[0.6rem] text-[0.85rem]">{m.shadowing_empty({}, { locale })}</p>
        </div>
      {:else if current}
        <!-- The HUD reads only what the round already knows: streak, phrase number and level. -->
        <div
          class="oral-hud flex flex-wrap justify-center gap-[0.35rem]"
          role="group"
          aria-label={m.shadowing_title({}, { locale })}
        >
          {#if streakDays > 0}
            <span
              class="oral-chip oral-chip-streak inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.74rem] font-black leading-[1.2] whitespace-nowrap"
              role="img"
              aria-label={`${m.streak({}, { locale })}: ${streakDays}`}
            >
              <IconFire class="oral-chip-icon w-[0.95rem] h-[0.95rem] flex-none" aria-hidden="true" />
              <b class="text-[0.8rem] tabular-nums" aria-hidden="true">{streakDays}</b>
            </span>
          {/if}
          <span
            class="oral-chip inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.74rem] font-black leading-[1.2] whitespace-nowrap"
            role="img"
            aria-label={`${m.shadowing_title({}, { locale })}: ${roundNumber} / ${totalPhrases}`}
          >
            <svg
              class="oral-chip-icon w-[0.95rem] h-[0.95rem] flex-none"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <rect x="4" y="5" width="16" height="15" rx="2.4" stroke="currentColor" stroke-width="1.8" />
              <path d="M4 9h16M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
            <b class="text-[0.8rem] tabular-nums" aria-hidden="true"
              >{roundNumber}<span class="oral-chip-sep mx-[0.08em] opacity-[0.45]">/</span>{totalPhrases}</b
            >
          </span>
          <span
            class="oral-chip oral-chip-level inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.74rem] font-black leading-[1.2] whitespace-nowrap"
            role="img"
            aria-label={`${m.mock_level_label({}, { locale })}: ${levelLabel}`}
          >
            <span class="oral-chip-dot w-2 h-2 rounded-[50%]" aria-hidden="true"></span>
            <b class="text-[0.8rem] tabular-nums" aria-hidden="true">{levelLabel}</b>
          </span>
        </div>

        <div class="oral-card grid gap-[0.7rem] p-[clamp(.75rem,3vw,1rem)] pop-in">
          <div class="oral-card-top flex items-center justify-between gap-2">
            <p class="prompt-label m-0">{m.shadowing_prompt({}, { locale })}</p>
            <span
              class="oral-card-tag flex-none px-[0.45rem] py-[0.12rem] rounded-[999px] text-[0.68rem] font-black tabular-nums"
              aria-hidden="true">{roundNumber}/{totalPhrases}</span
            >
          </div>

          <p class="target m-0 text-[clamp(1.25rem,3.8vw,1.85rem)] leading-[1.28] text-balance" {lang}>
            <span class="target-quote opacity-[0.55]" aria-hidden="true">“</span>{target}<span
              class="target-quote opacity-[0.55]"
              aria-hidden="true">”</span
            >
          </p>

          <!-- The mic is the one big control; the waveform around it is decoration only. -->
          <div
            class="oral-mic-stage grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 py-[0.2rem]"
            class:is-live={listening}
          >
            <span class="oral-wave oral-wave-a flex min-w-0 justify-end"
              ><WaveMeter active={listening} tone={waveTone} bars={6} /></span
            >
            {#if supported}
              <button
                type="button"
                class="oral-mic relative grid place-items-center w-[clamp(4.4rem,14vw,5.4rem)] h-[clamp(4.4rem,14vw,5.4rem)] p-0 cursor-pointer"
                class:is-live={listening}
                onclick={listening ? stopListening : startListening}
                aria-pressed={listening}
                aria-label={listening ? m.shadowing_stop({}, { locale }) : m.shadowing_speak({}, { locale })}
              >
                <span class="oral-mic-halo absolute rounded-[50%] pointer-events-none" aria-hidden="true"></span>
                <span class="oral-mic-ring absolute rounded-[50%] pointer-events-none" aria-hidden="true"></span>
                {#if listening}<IconStop aria-hidden="true" />{:else}<IconMic aria-hidden="true" />{/if}
              </button>
            {:else}
              <span
                class="oral-mic is-off relative grid place-items-center w-[clamp(4.4rem,14vw,5.4rem)] h-[clamp(4.4rem,14vw,5.4rem)] p-0 cursor-pointer"
                aria-hidden="true"><IconMic /></span
              >
            {/if}
            <span class="oral-wave oral-wave-b flex min-w-0 justify-start"
              ><WaveMeter active={listening} tone={waveTone} bars={6} /></span
            >
          </div>

          <p
            class="oral-mic-caption flex items-center justify-center gap-[0.4rem] m-0 min-h-[1.1rem] text-center text-[0.74rem] font-extrabold tracking-[0.05em] uppercase"
            class:is-live={listening}
          >
            {#if listening}<span class="oral-live-dot w-2 h-2 flex-none rounded-[50%]" aria-hidden="true"
              ></span>{m.shadowing_speak({}, { locale })}{:else}{m.shadowing_prompt({}, { locale })}{/if}
          </p>

          <div class="actions flex flex-wrap gap-2 justify-center">
            <button class="btn-play" onclick={speak}
              ><IconVolume aria-hidden="true" /> {m.shadowing_listen({}, { locale })}</button
            >
            {#if supported && listening}
              <button class="btn-play btn-play-go listening" onclick={stopListening}
                ><IconStop aria-hidden="true" /> {m.shadowing_stop({}, { locale })}</button
              >
            {/if}
            <button class="btn-play" onclick={next}
              ><IconSkipNext aria-hidden="true" /> {m.shadowing_next({}, { locale })}</button
            >
          </div>
          <p class="shadowing-keys text-center text-[0.75rem] font-extrabold tracking-[0.04em]" aria-hidden="true">
            {m.speaking_keys({}, { locale })}
          </p>

          {#if !supported}
            <p class="note-play oral-note px-3 py-[0.6rem] text-[0.85rem]">{m.shadowing_no_mic({}, { locale })}</p>
          {/if}

          {#if interim || heard}
            <div
              class="oral-heard grid gap-[0.2rem] pt-[0.6rem] pe-3 pb-[0.7rem] ps-4 rounded-[4px_10px_10px_4px] pop-in"
              class:is-final={!!heard}
              aria-live={heard ? 'polite' : 'off'}
            >
              <p
                class="heard-label m-0 flex items-center gap-[0.4rem] text-[0.78rem] font-extrabold uppercase tracking-[0.05em]"
              >
                <span class="oral-live-dot w-2 h-2 flex-none rounded-[50%]" aria-hidden="true"
                ></span>{m.shadowing_heard({}, { locale })}
              </p>
              <p class="heard-text m-0 font-bold">{heard || interim}</p>
            </div>
          {/if}

          {#if verdict !== 'idle' && score !== null}
            <div
              class="oral-verdict flex items-center gap-[0.8rem] px-[0.85rem] py-[0.7rem] font-bold pop-in"
              class:good={verdict === 'good'}
              class:close={verdict === 'close'}
              class:retry={verdict === 'retry'}
              role="status"
            >
              <span
                class="oral-verdict-badge relative grid place-items-center w-[3.3rem] h-[3.3rem] flex-none"
                aria-hidden="true"
              >
                <svg class="oral-score-ring" viewBox="0 0 48 48">
                  <circle class="oral-score-track" cx="24" cy="24" r="19" />
                  <circle
                    class="oral-score-fill"
                    cx="24"
                    cy="24"
                    r="19"
                    pathLength="100"
                    stroke-dasharray="100"
                    stroke-dashoffset={100 - (score ?? 0)}
                  />
                </svg>
                <b class="oral-score-num relative text-[1rem] leading-none">{score}%</b>
              </span>
              <p class="oral-verdict-text m-0 text-[0.92rem] leading-[1.3]">
                {verdict === 'good'
                  ? m.shadowing_good({}, { locale })
                  : verdict === 'close'
                    ? m.shadowing_close({}, { locale })
                    : m.shadowing_retry({}, { locale })}
              </p>
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Right wing: headphones on a hook with the shortcut tag. Set dressing only. -->
    <aside class="oral-wing oral-wing-right hidden relative z-[1]" aria-hidden="true">
      <figure class="studio-headphones grid justify-items-center gap-2 w-32 m-0 px-[0.7rem] py-4 rotate-[2deg]">
        <svg class="studio-headphones-art w-[4.4rem] h-auto" viewBox="0 0 120 120" focusable="false">
          <path d="M30 70V52a30 30 0 0 1 60 0v18" class="hp-band" />
          <rect x="22" y="66" width="14" height="28" rx="7" class="hp-ear" />
          <rect x="84" y="66" width="14" height="28" rx="7" class="hp-ear" />
          <path d="M36 78q-12 12-3 24" class="hp-cord" />
        </svg>
        <figcaption class="studio-tag text-[0.68rem] font-extrabold text-center leading-[1.3]">
          {m.speaking_keys({}, { locale })}
        </figcaption>
      </figure>
    </aside>
  </div>
</section>

<style>
  /* ---- the page and its stage ----------------------------------------------------------------
     The panel keeps its paper-and-ink look; the skill colour is the small accent in the scenery,
     the mic and the meter. Dark mode repaints the same shapes instead of inverting them. */
  .oral-page {
    --oral-accent: var(--skill-hear);
    --oral-accent-soft: color-mix(in oklch, var(--oral-accent) 14%, #fffdf7);
    background:
      radial-gradient(120% 80% at 50% 0%, color-mix(in oklch, var(--oral-accent) 8%, transparent), transparent 60%),
      linear-gradient(180deg, rgba(237, 228, 213, 0.82), rgba(255, 253, 247, 0.66));
  }
  :global(html.dark) .oral-page {
    background: linear-gradient(180deg, #213a5d, #172a45);
  }

  /* Below a wide desktop the wings have no room and the panel takes the whole width. */
  .oral-wing-left {
    justify-items: end;
  }
  .oral-wing-right {
    justify-items: start;
  }

  /* A dashed inlay, like the other play panels: it makes the card read as a printed sheet. */
  .oral-panel::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed color-mix(in oklch, var(--ink) 13%, transparent);
    border-radius: 15px 9px 14px 10px;
    pointer-events: none;
  }
  :global(html.dark) .oral-panel::before {
    border-color: rgba(255, 253, 247, 0.14);
  }

  .kicker {
    color: var(--clay, #8e4322);
  }
  .title {
    font-family: 'DM Serif Display', serif;
    color: var(--ink, #172a45);
  }
  .lead,
  .prompt-label,
  .heard-label {
    color: color-mix(in oklch, var(--ink, #172a45) 72%, white);
  }

  /* ---- HUD chips --------------------------------------------------------------------------- */
  .oral-chip {
    border: 1.5px solid color-mix(in oklch, var(--ink) 30%, transparent);
    background: #fffdf7;
    color: #172a45;
    box-shadow: 1.5px 1.5px 0 color-mix(in oklch, var(--ink) 16%, transparent);
  }
  .oral-chip-icon {
    color: var(--oral-accent);
  }
  .oral-chip-streak {
    border-color: color-mix(in oklch, #e8622c 45%, transparent);
  }
  .oral-chip-level {
    padding-inline-start: 0.42rem;
  }
  .oral-chip-dot {
    background: var(--oral-accent);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--oral-accent) 20%, transparent);
  }

  /* ---- the prompt card ---------------------------------------------------------------------- */
  .oral-card {
    border: 2px dashed color-mix(in oklch, var(--ink) 22%, transparent);
    border-radius: 14px 9px 13px 10px / 10px 13px 9px 14px;
    background:
      repeating-linear-gradient(
        0deg,
        transparent 0 1.65rem,
        color-mix(in oklch, var(--ink) 4%, transparent) 1.65rem calc(1.65rem + 1px)
      ),
      linear-gradient(180deg, #fffdf7, color-mix(in oklch, var(--sun) 6%, #fffdf7));
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
  }
  :global(html.dark) .oral-card {
    background:
      repeating-linear-gradient(0deg, transparent 0 1.65rem, rgba(255, 253, 247, 0.035) 1.65rem calc(1.65rem + 1px)),
      linear-gradient(180deg, #213a5d, #1b3050);
    border-color: rgba(255, 253, 247, 0.2);
    box-shadow: none;
  }
  .oral-card-tag {
    border: 1.5px solid color-mix(in oklch, var(--oral-accent) 45%, transparent);
    background: var(--oral-accent-soft);
    color: color-mix(in oklch, var(--oral-accent) 70%, var(--ink));
  }
  :global(html.dark) .oral-card-tag {
    background: color-mix(in oklch, var(--oral-accent) 24%, #213a5d);
    color: #fffdf7;
  }
  .target {
    font-family: 'DM Serif Display', serif;
    color: var(--ink, #172a45);
  }
  .target-quote {
    color: var(--oral-accent);
  }
  .target-quote:first-child {
    margin-inline-end: 0.06em;
  }
  .target-quote:last-child {
    margin-inline-start: 0.06em;
  }

  /* ---- the mic stage ------------------------------------------------------------------------ */
  .oral-wave :global(.wave-meter) {
    --wave-accent: var(--oral-accent);
  }

  .oral-mic {
    border: 2px solid var(--play-line, #172a45);
    border-radius: 48% 52% 50% 50% / 52% 48% 50% 50%;
    background: radial-gradient(circle at 34% 28%, #fffdf7, color-mix(in oklch, var(--sun) 24%, #fffdf7));
    color: #172a45;
    box-shadow: 3px 3px 0 var(--play-line, #172a45);
    transition:
      scale 0.18s var(--play-ease, ease),
      box-shadow 0.18s ease,
      background 0.25s ease,
      color 0.25s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .oral-mic :global(svg) {
    width: 2rem;
    height: 2rem;
  }
  @media (hover: hover) {
    .oral-mic:hover {
      scale: 1.03;
    }
  }
  .oral-mic:active {
    scale: 0.96;
    box-shadow: 1px 1px 0 var(--play-line, #172a45);
  }
  .oral-mic:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 5px;
  }
  .oral-mic.is-off {
    cursor: default;
    opacity: 0.55;
    box-shadow: none;
  }
  .oral-mic.is-live {
    background: radial-gradient(
      circle at 34% 28%,
      color-mix(in oklch, var(--oral-accent) 40%, #fffdf7),
      color-mix(in oklch, var(--oral-accent) 85%, #fffdf7)
    );
    color: #fffdf7;
  }
  :global(html.dark) .oral-mic {
    background: radial-gradient(circle at 34% 28%, #2b4a73, #213a5d);
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.45);
    box-shadow: 3px 3px 0 #0b1626;
  }
  :global(html.dark) .oral-mic.is-live {
    background: radial-gradient(
      circle at 34% 28%,
      color-mix(in oklch, var(--oral-accent) 55%, #213a5d),
      color-mix(in oklch, var(--oral-accent) 85%, #213a5d)
    );
  }

  .oral-mic-halo {
    inset: -1.1rem;
    background: radial-gradient(
      closest-side,
      color-mix(in oklch, var(--oral-accent) 24%, transparent),
      transparent 72%
    );
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .oral-mic-ring {
    inset: -0.55rem;
    border: 2px solid color-mix(in oklch, var(--oral-accent) 55%, transparent);
    opacity: 0;
  }
  .oral-mic.is-live .oral-mic-halo {
    opacity: 1;
    animation: halo-breathe 1.8s ease-in-out infinite;
  }
  .oral-mic.is-live .oral-mic-ring {
    animation: mic-ring 1.7s ease-out infinite;
  }

  @keyframes halo-breathe {
    50% {
      opacity: 0.55;
      scale: 1.08;
    }
  }
  @keyframes mic-ring {
    0% {
      opacity: 0.8;
      scale: 0.85;
    }
    100% {
      opacity: 0;
      scale: 1.35;
    }
  }

  .oral-mic-caption {
    color: var(--text-soft);
  }
  .oral-mic-caption.is-live {
    color: color-mix(in oklch, var(--oral-accent) 75%, var(--ink));
  }
  .oral-live-dot {
    background: var(--oral-accent);
    box-shadow: 0 0 0 0 color-mix(in oklch, var(--oral-accent) 45%, transparent);
    animation: live-blink 1.4s ease-out infinite;
  }
  @keyframes live-blink {
    0% {
      box-shadow: 0 0 0 0 color-mix(in oklch, var(--oral-accent) 45%, transparent);
    }
    70%,
    100% {
      box-shadow: 0 0 0 0.5rem transparent;
    }
  }

  /* ---- actions and the rest of the card ----------------------------------------------------- */
  .actions :global(svg) {
    margin-inline-end: 0.25rem;
  }
  .shadowing-keys {
    margin: 0.1rem 0 0;
    color: var(--text-soft);
  }
  @media (pointer: coarse) {
    .shadowing-keys {
      display: none;
    }
  }
  .listening {
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      box-shadow: 0 0 0 6px color-mix(in oklch, var(--oral-accent) 22%, transparent);
    }
  }

  .oral-heard {
    border-inline-start: 4px solid var(--oral-accent);
    background: color-mix(in oklch, var(--oral-accent) 8%, #fffdf7);
  }
  .oral-heard.is-final {
    background: color-mix(in oklch, var(--oral-accent) 12%, #fffdf7);
  }
  .heard-text {
    color: var(--ink, #172a45);
  }

  /* ---- the result card ---------------------------------------------------------------------- */
  .oral-verdict {
    border: 2px solid;
    border-radius: 12px 8px 11px 9px / 8px 11px 9px 12px;
    animation: verdict-stamp 0.5s var(--ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)) both;
  }
  .oral-verdict.good {
    border-color: color-mix(in oklch, var(--color-success, #34824d) 55%, transparent);
    background: color-mix(in oklch, var(--color-success, #34824d) 12%, #fffdf7);
    color: #1f5a35;
  }
  .oral-verdict.close {
    border-color: color-mix(in oklch, var(--sun, #e6a527) 65%, transparent);
    background: color-mix(in oklch, var(--sun, #e6a527) 16%, #fffdf7);
    color: #7a4a00;
  }
  .oral-verdict.retry {
    border-color: color-mix(in oklch, #b54a4a 55%, transparent);
    background: color-mix(in oklch, #b54a4a 10%, #fffdf7);
    color: #7a2e2e;
  }
  @keyframes verdict-stamp {
    0% {
      opacity: 0;
      translate: 0 0.4rem;
      scale: 0.94;
      rotate: -1.5deg;
    }
    60% {
      scale: 1.02;
    }
    100% {
      opacity: 1;
      translate: 0;
      scale: 1;
      rotate: 0deg;
    }
  }

  .oral-score-ring {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    rotate: -90deg;
  }
  .oral-score-track {
    fill: none;
    stroke: currentColor;
    stroke-width: 4;
    opacity: 0.18;
  }
  .oral-score-fill {
    fill: none;
    stroke: currentColor;
    stroke-width: 4;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.7s var(--ease-out, ease);
  }
  .oral-score-num {
    font-family: 'DM Serif Display', serif;
  }

  :global(html.dark) .title,
  :global(html.dark) .target,
  :global(html.dark) .heard-text {
    color: #fffdf7;
  }
  :global(html.dark) .lead,
  :global(html.dark) .prompt-label,
  :global(html.dark) .heard-label {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .oral-chip {
    background: #172a45;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.3);
    box-shadow: 1.5px 1.5px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .oral-heard {
    background: rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .oral-verdict.good {
    background: color-mix(in oklch, var(--color-success, #34824d) 22%, #213a5d);
    color: #b7e4c2;
  }
  :global(html.dark) .oral-verdict.close {
    background: color-mix(in oklch, var(--sun, #e6a527) 22%, #213a5d);
    color: #f3d48b;
  }
  :global(html.dark) .oral-verdict.retry {
    background: color-mix(in oklch, #b54a4a 20%, #213a5d);
    color: #f2b8b8;
  }

  /* ---- the empty studio --------------------------------------------------------------------- */
  .empty-shadow {
    fill: color-mix(in oklch, var(--ink) 12%, transparent);
  }
  .empty-mic {
    fill: #fffdf7;
    stroke: color-mix(in oklch, var(--ink) 40%, transparent);
    stroke-width: 2;
  }
  .empty-cradle,
  .empty-stand {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 40%, transparent);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .empty-wave {
    fill: none;
    stroke: var(--oral-accent);
    stroke-width: 2.4;
    stroke-linecap: round;
    opacity: 0.6;
  }
  .empty-spark {
    fill: none;
    stroke: var(--sun);
    stroke-width: 2.4;
    stroke-linecap: round;
    opacity: 0.8;
  }
  :global(html.dark) .empty-mic {
    fill: #213a5d;
    stroke: rgba(255, 253, 247, 0.45);
  }
  :global(html.dark) .empty-cradle,
  :global(html.dark) .empty-stand {
    stroke: rgba(255, 253, 247, 0.45);
  }
  :global(html.dark) .empty-shadow {
    fill: rgba(0, 0, 0, 0.3);
  }

  /* ---- wings: set dressing only, hidden until the paper is wide enough ---------------------- */
  .studio-poster {
    border: 2px solid var(--play-line, #172a45);
    border-radius: 5px;
    background: #fffdf7;
    box-shadow: 4px 5px 0 rgba(23, 42, 69, 0.14);
    color: #172a45;
  }
  :global(html.dark) .studio-poster {
    background: #213a5d;
    color: #fffdf7;
    border-color: rgba(255, 253, 247, 0.4);
    box-shadow: 4px 5px 0 rgba(0, 0, 0, 0.3);
  }
  .studio-tape {
    background: color-mix(in oklch, var(--sun) 55%, transparent);
  }
  .studio-poster-title {
    font-family: 'DM Serif Display', serif;
  }
  .poster-line {
    fill: none;
    stroke: var(--oral-accent);
    stroke-width: 2.2;
    stroke-linecap: round;
  }
  .poster-jaw {
    stroke: color-mix(in oklch, var(--ink) 55%, transparent);
    stroke-width: 1.8;
  }
  .poster-tongue {
    stroke: color-mix(in oklch, var(--skill-speak) 70%, var(--ink));
    stroke-width: 3;
  }
  .poster-palate {
    stroke: color-mix(in oklch, var(--ink) 40%, transparent);
    stroke-width: 1.4;
    stroke-dasharray: 2 3;
  }
  .poster-dot {
    fill: var(--oral-accent);
  }
  .poster-guide {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 25%, transparent);
    stroke-width: 1.2;
    stroke-linecap: round;
  }
  :global(html.dark) .poster-jaw,
  :global(html.dark) .poster-palate,
  :global(html.dark) .poster-guide {
    stroke: rgba(255, 253, 247, 0.4);
  }
  .studio-poster-rule {
    background: currentColor;
  }
  .studio-poster-rule.short {
    width: 52%;
  }

  .studio-headphones {
    border: 2px dashed color-mix(in oklch, var(--ink) 30%, transparent);
    border-radius: 12px 8px 11px 9px;
    background: color-mix(in oklch, var(--oral-accent) 6%, #fffdf7);
  }
  :global(html.dark) .studio-headphones {
    background: rgba(255, 253, 247, 0.05);
    border-color: rgba(255, 253, 247, 0.25);
  }
  .hp-band {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 55%, transparent);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .hp-ear {
    fill: var(--oral-accent);
    stroke: color-mix(in oklch, var(--ink) 55%, transparent);
    stroke-width: 2;
  }
  .hp-cord {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 45%, transparent);
    stroke-width: 2;
    stroke-linecap: round;
  }
  :global(html.dark) .hp-band,
  :global(html.dark) .hp-cord {
    stroke: rgba(255, 253, 247, 0.5);
  }
  :global(html.dark) .hp-ear {
    stroke: rgba(255, 253, 247, 0.5);
  }
  .studio-tag {
    color: var(--text-soft);
  }

  /* From a desktop the play panel widens; the wings only join once there is room for them. */
  @media (min-width: 1024px) {
    .oral-panel {
      width: min(100%, 40rem);
    }
  }
  @media (min-width: 1280px) {
    .oral-stage {
      grid-template-columns: minmax(0, 1fr) minmax(0, 40rem) minmax(0, 1fr);
      gap: 1rem;
    }
    .oral-wing {
      display: grid;
      align-items: center;
    }
  }

  @media (max-width: 480px) {
    .oral-page {
      padding: 0.7rem;
    }
    .oral-panel {
      padding: 0.8rem 0.7rem 0.9rem;
    }
    .oral-mic {
      width: 4rem;
      height: 4rem;
    }
    .oral-mic :global(svg) {
      width: 1.7rem;
      height: 1.7rem;
    }
    .oral-chip {
      font-size: 0.7rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .listening,
    .oral-mic.is-live .oral-mic-halo,
    .oral-mic.is-live .oral-mic-ring,
    .oral-live-dot,
    .oral-verdict {
      animation: none;
    }
    .oral-score-fill {
      transition: none;
    }
    .oral-mic {
      transition: none;
    }
  }
</style>
