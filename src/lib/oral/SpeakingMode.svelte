<script lang="ts">
  import { onMount } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playSuccessSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { promptsForLang } from './speakingPrompts';
  import { speakingKeyAction } from './speakingKeys.js';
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
    onresult: ((e: { results: ArrayLike<RecognitionResult> }) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
  };
  type RecognitionCtor = new () => Recognition;

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const pool = $derived(promptsForLang(lang));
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
  const supported = $derived(
    typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window),
  );

  let index = $state(0);
  let heard = $state('');
  let interim = $state('');
  let listening = $state(false);
  let matched = $state<string[]>([]);
  let recognition: Recognition | null = null;
  let recognitionCtor: RecognitionCtor | null = null;

  const current = $derived(pool[index % Math.max(pool.length, 1)] ?? null);
  // The prompt is read out in the learned language, so it is shown in that language too; the
  // interface-language version is only a gloss underneath.
  const promptLang = $derived<'de' | 'en'>(current?.lang === 'en' ? 'en' : 'de');
  const promptText = $derived(current ? current.prompt[promptLang] : '');
  const promptGloss = $derived(
    current && locale !== promptLang ? current.prompt[promptLang === 'de' ? 'en' : 'de'] : '',
  );
  const hintText = $derived(current ? current.hint[promptLang] : '');

  // Read-only numbers for the HUD and the feedback meter; the exercise keeps its own state.
  const roundNumber = $derived((index % Math.max(pool.length, 1)) + 1);
  const totalPrompts = $derived(pool.length);
  const streakDays = $derived(settings.streak.streakCount);
  const keywordTotal = $derived(current?.keywords.length ?? 0);
  const hitShare = $derived(keywordTotal ? Math.round((matched.length / keywordTotal) * 100) : 0);
  const waveTone = $derived<'idle' | 'live' | 'good' | 'retry'>(
    listening ? 'live' : heard ? (matched.length > 0 ? 'good' : 'retry') : 'idle',
  );

  onMount(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    recognitionCtor = w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
    return () => {
      const active = recognition;
      recognition = null;
      active?.abort();
      window.speechSynthesis?.cancel();
    };
  });

  function speakPrompt() {
    if (!promptText || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(promptText);
    u.lang = speechLocale;
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  // `stop()` lets the pending speech arrive as a final result and then fires `onend`, which scores it.
  function stopListening() {
    recognition?.stop();
    listening = false;
  }

  function startListening() {
    if (!recognitionCtor || !current) return;
    const previous = recognition;
    recognition = null;
    previous?.abort();
    heard = '';
    interim = '';
    matched = [];
    const rec = new recognitionCtor();
    recognition = rec;
    rec.lang = speechLocale;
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
    rec.onerror = () => {
      listening = false;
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
    // Whole words only: "ich" must not match inside "nicht".
    const words = new Set(
      text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter(Boolean),
    );
    matched = current.keywords.filter((k) => words.has(k.toLowerCase()));
    if (matched.length > 0) {
      playSuccessSound(settings.sound, 'pronunciation');
      haptic('success');
      void settings.recordStreak('pronunciation_practised');
    }
    logAnswer(lang, 'speak', `PROMPT:${current.id}`, matched.length > 0);
  }

  function next() {
    recognition?.abort();
    recognition = null;
    listening = false;
    index = (index + 1) % Math.max(pool.length, 1);
    heard = '';
    interim = '';
    matched = [];
  }

  // On a desktop: L hears the prompt, M starts or stops the mic, N moves on.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    const action = speakingKeyAction(event.key, { supported });
    if (!action) return;
    event.preventDefault();
    if (action === 'listen') speakPrompt();
    else if (action === 'next') next();
    else if (listening) stopListening();
    else startListening();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<section
  class="oral-page speaking relative z-0 flex-1 min-h-0 grid content-start w-full p-[clamp(.9rem,3vw,1.5rem)] overflow-x-hidden overflow-y-auto"
  aria-label={m.speaking_prompts_title({}, { locale })}
>
  <h1 class="sr-only">{m.speaking_prompts_title({}, { locale })}</h1>

  <div class="oral-stage">
    <VoiceStudio accent="speak" active={listening} />

    <!-- Left wing: the stack of prompt cards by the studio door. Set dressing only. -->
    <aside class="oral-wing oral-wing-left hidden relative z-[1]" aria-hidden="true">
      <div class="studio-stack relative w-32 h-36">
        <span
          class="studio-stack-card studio-stack-back absolute inset-0 grid justify-items-center content-center gap-[0.45rem] m-0 px-[0.7rem] py-[0.8rem]"
        ></span>
        <span
          class="studio-stack-card studio-stack-mid absolute inset-0 grid justify-items-center content-center gap-[0.45rem] m-0 px-[0.7rem] py-[0.8rem]"
        ></span>
        <figure
          class="studio-stack-card studio-stack-top absolute inset-0 grid justify-items-center content-center gap-[0.45rem] m-0 px-[0.7rem] py-[0.8rem]"
        >
          <svg class="studio-bubble-art w-[4.6rem] h-auto" viewBox="0 0 80 80" focusable="false">
            <path d="M12 18h56v38H38L24 68V56H12Z" class="bubble-shape" />
            <path d="M22 30h36M22 38h28M22 46h18" class="bubble-line" />
            <path d="M58 8l3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" class="bubble-spark" />
          </svg>
          <figcaption class="studio-stack-title text-[1rem] leading-[1.1] text-center">
            {m.speaking_prompts_title({}, { locale })}
          </figcaption>
        </figure>
      </div>
    </aside>

    <div
      class="oral-panel panel-play relative z-[2] grid gap-[0.8rem] w-[min(100%,30rem)] p-[clamp(.9rem,3.5vw,1.25rem)] justify-self-center"
    >
      <header class="oral-head grid gap-[0.25rem]">
        <p class="kicker m-0 text-[0.72rem] font-extrabold uppercase tracking-[0.08em]">
          {m.speaking_prompts_kicker({}, { locale })}
        </p>
        <h2 class="title m-0 text-[clamp(1.5rem,4vw,2.2rem)] leading-[1.1]">
          {m.speaking_prompts_title({}, { locale })}
        </h2>
        <p class="lead m-0">{m.speaking_prompts_lead({}, { locale })}</p>
      </header>

      {#if !current}
        <div class="oral-empty grid justify-items-center gap-3 py-2 pop-in">
          <svg
            class="oral-empty-art w-[min(9rem,46vw)] h-auto"
            viewBox="0 0 160 120"
            aria-hidden="true"
            focusable="false"
          >
            <ellipse cx="80" cy="104" rx="46" ry="6" class="empty-shadow" />
            <path d="M32 30h96v52H74L56 98V82H32Z" class="empty-bubble" />
            <path d="M50 48h60M50 58h44M50 68h28" class="empty-line" />
            <path d="M112 40q8 6 0 14M120 34q13 11 0 26" class="empty-wave" />
          </svg>
          <p class="note-play oral-note px-3 py-[0.6rem] text-[0.85rem]">{m.speaking_prompts_empty({}, { locale })}</p>
        </div>
      {:else}
        <!-- The HUD reads only what the round already knows: streak, prompt number, level, words. -->
        <div
          class="oral-hud flex flex-wrap justify-center gap-[0.35rem]"
          role="group"
          aria-label={m.speaking_prompts_title({}, { locale })}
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
            aria-label={`${m.speaking_prompts_title({}, { locale })}: ${roundNumber} / ${totalPrompts}`}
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
              >{roundNumber}<span class="oral-chip-sep mx-[0.08em] opacity-[0.45]">/</span>{totalPrompts}</b
            >
          </span>
          <span
            class="oral-chip oral-chip-level inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.74rem] font-black leading-[1.2] whitespace-nowrap"
            role="img"
            aria-label={`${m.mock_level_label({}, { locale })}: ${current.level}`}
          >
            <span class="oral-chip-dot w-2 h-2 rounded-[50%]" aria-hidden="true"></span>
            <b class="text-[0.8rem] tabular-nums" aria-hidden="true">{current.level}</b>
          </span>
          <span
            class="oral-chip inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.74rem] font-black leading-[1.2] whitespace-nowrap"
            role="img"
            aria-label={`${m.speaking_prompts_keywords({}, { locale })}: ${matched.length} / ${keywordTotal}`}
          >
            <svg
              class="oral-chip-icon w-[0.95rem] h-[0.95rem] flex-none"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h10M4 18h13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
            <b class="text-[0.8rem] tabular-nums" aria-hidden="true"
              >{matched.length}<span class="oral-chip-sep mx-[0.08em] opacity-[0.45]">/</span>{keywordTotal}</b
            >
          </span>
        </div>

        <div class="oral-card grid gap-[0.7rem] p-[clamp(.75rem,3vw,1rem)] pop-in">
          <div class="oral-card-top flex items-center justify-between gap-2">
            <p class="prompt-label m-0">{m.speaking_prompts_prompt({}, { locale })}</p>
            <span
              class="oral-card-tag flex-none px-[0.45rem] py-[0.12rem] rounded-[999px] text-[0.68rem] font-black"
              aria-hidden="true">{current.level}</span
            >
          </div>

          <!-- The prompt sits in a speech bubble with a hand-drawn tail. -->
          <div class="oral-bubble relative px-[0.8rem] pt-[0.55rem] pb-[0.65rem]">
            <p class="prompt m-0 text-[clamp(1.2rem,3.6vw,1.7rem)] leading-[1.25]" lang={promptLang}>{promptText}</p>
            {#if promptGloss}<p class="gloss text-[0.84rem] font-bold">{promptGloss}</p>{/if}
            <span
              class="oral-bubble-tail absolute -bottom-[0.6rem] left-[0.4rem] w-4 h-4 rotate-[8deg]"
              aria-hidden="true"
            ></span>
          </div>

          <p class="oral-hint flex items-baseline gap-[0.35rem] m-0 px-[0.6rem] py-[0.45rem] text-[0.84rem]">
            <span class="oral-hint-mark flex-none text-[0.95rem]" aria-hidden="true">✎</span>
            <b>{m.speaking_prompts_hint({}, { locale })}:</b>
            {hintText}
          </p>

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
              ></span>{m.shadowing_speak({}, { locale })}{:else}{m.speaking_prompts_prompt({}, { locale })}{/if}
          </p>

          <div class="actions flex flex-wrap gap-2 justify-center">
            <button class="btn-play" onclick={speakPrompt}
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
          <p class="speaking-keys text-center text-[0.75rem] font-extrabold tracking-[0.04em]" aria-hidden="true">
            {m.speaking_keys({}, { locale })}
          </p>

          {#if !supported}
            <p class="note-play oral-note px-3 py-[0.6rem] text-[0.85rem]">{m.shadowing_no_mic({}, { locale })}</p>
          {/if}

          {#if heard || interim}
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

          {#if heard}
            <div
              class="oral-feedback grid gap-[0.45rem] px-[0.8rem] py-[0.7rem] pop-in"
              class:hit={matched.length > 0}
              role="status"
            >
              <div class="oral-feedback-head flex items-center justify-between gap-2">
                <p
                  class="heard-label m-0 flex items-center gap-[0.4rem] text-[0.78rem] font-extrabold uppercase tracking-[0.05em]"
                >
                  {m.speaking_prompts_keywords({}, { locale })}
                </p>
                <span class="oral-feedback-count text-[0.82rem] font-black tabular-nums" aria-hidden="true"
                  >{matched.length}<span class="oral-chip-sep mx-[0.08em] opacity-[0.45]">/</span>{current.keywords
                    .length}</span
                >
              </div>
              <div class="chips flex flex-wrap gap-[0.35rem]">
                {#each current.keywords as k, i}
                  <span
                    class="chip px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.78rem] font-bold"
                    class:hit={matched.includes(k)}
                    style="--i: {i}">{k}</span
                  >
                {/each}
              </div>
              <div
                class="oral-feedback-meter h-2 overflow-hidden rounded-[999px]"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax={current.keywords.length}
                aria-valuenow={matched.length}
                aria-label={m.speaking_prompts_keywords({}, { locale })}
              >
                <span class="oral-feedback-fill block h-full w-0" style="width: {hitShare}%"></span>
              </div>
              <p class="feedback-text m-0 font-bold">
                {matched.length > 0
                  ? m.speaking_prompts_good({ count: String(matched.length) }, { locale })
                  : m.speaking_prompts_try({}, { locale })}
              </p>
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Right wing: a record sleeve labelled with the keyword theme. Set dressing only. -->
    <aside class="oral-wing oral-wing-right hidden relative z-[1]" aria-hidden="true">
      <figure class="studio-vinyl grid justify-items-center gap-2 w-32 m-0 px-[0.7rem] py-4 rotate-[2deg]">
        <svg class="studio-vinyl-art w-[5.2rem] h-auto" viewBox="0 0 120 120" focusable="false">
          <circle cx="60" cy="60" r="44" class="vinyl-disc" />
          <circle cx="60" cy="60" r="31" class="vinyl-groove" />
          <circle cx="60" cy="60" r="13" class="vinyl-label" />
          <circle cx="60" cy="60" r="3" class="vinyl-hole" />
        </svg>
        <figcaption class="studio-tag text-[0.68rem] font-extrabold text-center leading-[1.3]">
          {m.speaking_prompts_keywords({}, { locale })}
        </figcaption>
      </figure>
    </aside>
  </div>
</section>

<style>
  /* ---- the page and its stage ----------------------------------------------------------------
     Same paper studio as shadowing, but the accent is the speaking colour, and the prompt is the
     hero of the card. Dark mode repaints the shapes instead of inverting them. */
  .oral-page {
    --oral-accent: var(--skill-speak);
    --oral-accent-soft: color-mix(in oklch, var(--oral-accent) 14%, #fffdf7);
    background:
      radial-gradient(120% 80% at 50% 0%, color-mix(in oklch, var(--oral-accent) 8%, transparent), transparent 60%),
      linear-gradient(180deg, rgba(237, 228, 213, 0.82), rgba(255, 253, 247, 0.66));
  }
  :global(html.dark) .oral-page {
    background: linear-gradient(180deg, #213a5d, #172a45);
  }

  .oral-wing-left {
    justify-items: end;
  }
  .oral-wing-right {
    justify-items: start;
  }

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
      linear-gradient(180deg, #fffdf7, color-mix(in oklch, var(--oral-accent) 5%, #fffdf7));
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

  .oral-bubble {
    border: 2px solid color-mix(in oklch, var(--oral-accent) 45%, var(--ink));
    border-radius: 14px 14px 14px 3px;
    background: #fffdf7;
    box-shadow: 2px 2px 0 color-mix(in oklch, var(--oral-accent) 18%, transparent);
  }
  :global(html.dark) .oral-bubble {
    background: #172a45;
    border-color: color-mix(in oklch, var(--oral-accent) 55%, rgba(255, 253, 247, 0.4));
  }
  .oral-bubble-tail {
    border-inline-start: 2px solid color-mix(in oklch, var(--oral-accent) 45%, var(--ink));
    border-bottom: 2px solid color-mix(in oklch, var(--oral-accent) 45%, var(--ink));
    background: inherit;
    clip-path: polygon(0 0, 100% 0, 0 100%);
  }
  .prompt {
    font-family: 'DM Serif Display', serif;
    color: var(--ink, #172a45);
  }
  .gloss {
    margin: 0.2rem 0 0;
    color: var(--text-soft);
  }

  .oral-hint {
    border: 1.5px dashed color-mix(in oklch, var(--sun) 55%, transparent);
    border-radius: 9px 6px 8px 7px;
    background: color-mix(in oklch, var(--sun) 10%, #fffdf7);
    color: color-mix(in oklch, var(--ink) 78%, white);
  }
  :global(html.dark) .oral-hint {
    background: rgba(230, 165, 39, 0.1);
    color: rgba(255, 253, 247, 0.78);
  }
  .oral-hint-mark {
    color: var(--clay);
  }
  .oral-hint b {
    color: var(--ink);
  }
  :global(html.dark) .oral-hint b {
    color: #fffdf7;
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

  /* ---- actions and feedback ----------------------------------------------------------------- */
  .actions :global(svg) {
    margin-inline-end: 0.25rem;
  }
  .speaking-keys {
    margin: 0.1rem 0 0;
    color: var(--text-soft);
  }
  @media (pointer: coarse) {
    .speaking-keys {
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

  .oral-feedback {
    border: 2px solid color-mix(in oklch, var(--oral-accent) 30%, transparent);
    border-radius: 12px 8px 11px 9px / 8px 11px 9px 12px;
    background: color-mix(in oklch, var(--oral-accent) 6%, #fffdf7);
    animation: feedback-in 0.42s var(--ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)) both;
  }
  .oral-feedback.hit {
    border-color: color-mix(in oklch, var(--color-success, #34824d) 50%, transparent);
    background: color-mix(in oklch, var(--color-success, #34824d) 8%, #fffdf7);
  }
  @keyframes feedback-in {
    from {
      opacity: 0;
      translate: 0 0.35rem;
      scale: 0.97;
    }
  }
  .oral-feedback-count {
    color: var(--oral-accent);
  }
  .oral-feedback.hit .oral-feedback-count {
    color: var(--color-success, #34824d);
  }

  .chip {
    border: 1.5px solid color-mix(in oklch, var(--ink) 18%, transparent);
    background: rgba(23, 42, 69, 0.06);
    color: var(--ink, #172a45);
    transition:
      transform 0.15s ease,
      background-color 0.2s ease,
      color 0.2s ease,
      border-color 0.2s ease;
  }
  .chip.hit {
    border-color: color-mix(in oklch, var(--color-success, #34824d) 50%, transparent);
    background: color-mix(in oklch, var(--color-success, #34824d) 20%, #fffdf7);
    color: #1f5a35;
    transform: scale(1.04);
    animation: chip-hit 0.4s var(--ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)) both;
  }
  @keyframes chip-hit {
    0% {
      scale: 0.8;
    }
    60% {
      scale: 1.12;
    }
    100% {
      scale: 1.04;
    }
  }
  :global(html.dark) .chip {
    background: rgba(255, 253, 247, 0.1);
    color: #fffdf7;
  }
  :global(html.dark) .chip.hit {
    background: color-mix(in oklch, var(--color-success, #34824d) 28%, #213a5d);
    color: #b7e4c2;
  }

  .oral-feedback-meter {
    border: 1.5px solid color-mix(in oklch, var(--ink) 22%, transparent);
    background: rgba(23, 42, 69, 0.06);
  }
  .oral-feedback-fill {
    border-radius: inherit;
    background: linear-gradient(90deg, var(--oral-accent), color-mix(in oklch, var(--oral-accent) 60%, var(--sun)));
    transition: width 0.5s var(--ease-out, ease);
  }
  .oral-feedback.hit .oral-feedback-fill {
    background: linear-gradient(
      90deg,
      var(--color-success, #34824d),
      color-mix(in oklch, var(--color-success, #34824d) 60%, var(--sun))
    );
  }
  .feedback-text {
    color: var(--ink, #172a45);
  }

  :global(html.dark) .title,
  :global(html.dark) .prompt,
  :global(html.dark) .heard-text,
  :global(html.dark) .feedback-text {
    color: #fffdf7;
  }
  :global(html.dark) .lead,
  :global(html.dark) .prompt-label,
  :global(html.dark) .heard-label,
  :global(html.dark) .gloss {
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
  :global(html.dark) .oral-feedback {
    background: rgba(255, 253, 247, 0.05);
  }
  :global(html.dark) .oral-feedback.hit {
    background: color-mix(in oklch, var(--color-success, #34824d) 16%, #213a5d);
  }
  :global(html.dark) .oral-feedback-meter {
    background: rgba(255, 253, 247, 0.08);
    border-color: rgba(255, 253, 247, 0.22);
  }

  /* ---- the empty studio --------------------------------------------------------------------- */
  .empty-shadow {
    fill: color-mix(in oklch, var(--ink) 12%, transparent);
  }
  .empty-bubble {
    fill: #fffdf7;
    stroke: color-mix(in oklch, var(--ink) 40%, transparent);
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .empty-line {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 30%, transparent);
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
  :global(html.dark) .empty-bubble {
    fill: #213a5d;
    stroke: rgba(255, 253, 247, 0.45);
  }
  :global(html.dark) .empty-line {
    stroke: rgba(255, 253, 247, 0.35);
  }
  :global(html.dark) .empty-shadow {
    fill: rgba(0, 0, 0, 0.3);
  }

  /* ---- wings: set dressing only, hidden until the paper is wide enough ---------------------- */
  .studio-stack-card {
    border: 2px solid var(--play-line, #172a45);
    border-radius: 10px 7px 9px 8px;
    background: #fffdf7;
    box-shadow: 3px 4px 0 rgba(23, 42, 69, 0.13);
  }
  :global(html.dark) .studio-stack-card {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.4);
    box-shadow: 3px 4px 0 rgba(0, 0, 0, 0.3);
  }
  .studio-stack-back {
    rotate: -7deg;
    translate: -6px 6px;
    background: color-mix(in oklch, var(--sun) 12%, #fffdf7);
  }
  .studio-stack-mid {
    rotate: 4deg;
    translate: 6px 3px;
    background: color-mix(in oklch, var(--oral-accent) 8%, #fffdf7);
  }
  :global(html.dark) .studio-stack-back {
    background: #1b3050;
  }
  :global(html.dark) .studio-stack-mid {
    background: #1b3050;
  }
  .studio-stack-top {
    rotate: -1.5deg;
  }
  .bubble-shape {
    fill: color-mix(in oklch, var(--oral-accent) 10%, #fffdf7);
    stroke: color-mix(in oklch, var(--ink) 50%, transparent);
    stroke-width: 2.2;
    stroke-linejoin: round;
  }
  .bubble-line {
    fill: none;
    stroke: color-mix(in oklch, var(--ink) 45%, transparent);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .bubble-spark {
    fill: none;
    stroke: var(--sun);
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  :global(html.dark) .bubble-shape {
    fill: #172a45;
    stroke: rgba(255, 253, 247, 0.5);
  }
  :global(html.dark) .bubble-line {
    stroke: rgba(255, 253, 247, 0.5);
  }
  .studio-stack-title {
    font-family: 'DM Serif Display', serif;
    color: var(--ink, #172a45);
  }
  :global(html.dark) .studio-stack-title {
    color: #fffdf7;
  }

  .studio-vinyl {
    border: 2px dashed color-mix(in oklch, var(--ink) 30%, transparent);
    border-radius: 8px;
    background: color-mix(in oklch, var(--oral-accent) 6%, #fffdf7);
  }
  :global(html.dark) .studio-vinyl {
    background: rgba(255, 253, 247, 0.05);
    border-color: rgba(255, 253, 247, 0.25);
  }
  .vinyl-disc {
    fill: color-mix(in oklch, var(--ink) 88%, #172a45);
  }
  .vinyl-groove {
    fill: none;
    stroke: rgba(255, 253, 247, 0.22);
    stroke-width: 1.4;
    stroke-dasharray: 2 3;
  }
  .vinyl-label {
    fill: var(--oral-accent);
  }
  .vinyl-hole {
    fill: #fffdf7;
  }
  :global(html.dark) .vinyl-disc {
    fill: #0b1626;
  }
  :global(html.dark) .vinyl-hole {
    fill: #213a5d;
  }
  .studio-tag {
    color: var(--text-soft);
  }

  /* From a wide desktop the wings appear and the panel keeps its reading width. */
  @media (min-width: 1280px) {
    .oral-stage {
      grid-template-columns: minmax(0, 1fr) minmax(0, 30rem) minmax(0, 1fr);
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
    .oral-feedback,
    .chip.hit {
      animation: none;
    }
    .oral-feedback-fill,
    .oral-mic,
    .chip {
      transition: none;
    }
  }
</style>
