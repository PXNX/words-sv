<script lang="ts">
  import { onMount } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordMetadata } from '#lib/data/vocabulary.js';
  import { isSentenceLanguage, orderExercisePool } from '#lib/grammar/sentenceBuilder.js';
  import { labKeyAction } from './labKeys.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import {
    NOISE_ENVS,
    accentsForLang,
    envById,
    pickVoice,
    startNoise,
    type AccentProfile,
    type NoiseKind,
  } from './listeningLab';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconSkipNext from '~icons/material-symbols/skip-next-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const level = $derived(settings.vocabularyLevel);
  const metadata = $derived(wordMetadata[lang]);
  const pool = $derived(isSentenceLanguage(lang) ? orderExercisePool(lang, level, { metadata }) : []);
  const accents = $derived(accentsForLang(lang));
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

  let index = $state(0);
  let envId = $state<NoiseKind>('cafe');
  let noiseLevel = $state(70);
  let accentId = $state<string>('');
  let heard = $state('');
  let verdict = $state<'idle' | 'good' | 'close' | 'bad'>('idle');
  let score = $state<number | null>(null);
  let showAnswer = $state(false);
  let voices = $state<SpeechSynthesisVoice[]>([]);
  let audioCtx: AudioContext | null = null;
  let stopNoiseFn: (() => void) | null = null;
  let playing = $state(false);

  const current = $derived(pool[index % Math.max(pool.length, 1)] ?? null);
  const target = $derived(current?.answers[0] ?? '');
  const env = $derived(envById(envId));
  const accent = $derived<AccentProfile | undefined>(accents.find((a) => a.id === accentId) ?? accents[0]);

  $effect(() => {
    if (accents.length && !accents.some((a) => a.id === accentId)) accentId = accents[0]!.id;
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

  function stopPlayback() {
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
      u.lang = speechLocale;
    }
    u.rate = rateOverride ?? accent?.rate ?? 0.95;
    u.pitch = accent?.pitch ?? 1;
    u.onend = () => {
      stopNoiseFn?.();
      stopNoiseFn = null;
      playing = false;
    };
    u.onerror = () => {
      stopNoiseFn?.();
      stopNoiseFn = null;
      playing = false;
    };
    window.speechSynthesis.speak(u);
  }

  function normalize(s: string): string {
    return s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function check() {
    // One verdict per sentence: a second Enter or click must not log or count the streak again.
    if (!target || verdict !== 'idle') return;
    const a = normalize(heard);
    const b = normalize(target);
    if (!a) return;
    // Word overlap where every word of the sentence can be matched once, so repeating one word
    // cannot reach (or pass) 100%.
    const remaining = new Map<string, number>();
    for (const word of b.split(' ').filter(Boolean)) remaining.set(word, (remaining.get(word) ?? 0) + 1);
    const total = [...remaining.values()].reduce((sum, count) => sum + count, 0);
    let hit = 0;
    for (const word of a.split(' ').filter(Boolean)) {
      const left = remaining.get(word) ?? 0;
      if (left > 0) {
        remaining.set(word, left - 1);
        hit += 1;
      }
    }
    const s = Math.min(100, Math.round((hit / Math.max(total, 1)) * 100));
    // Typing after the answer was shown is fine for practice, but it earns no credit.
    const revealedFirst = showAnswer;
    score = s;
    verdict = s >= 85 ? 'good' : s >= 55 ? 'close' : 'bad';
    showAnswer = true;
    if (revealedFirst) return;
    logAnswer(lang, 'listen', `LAB:${target.slice(0, 40)}`, s >= 55);
    if (s >= 55) {
      playSuccessSound(settings.sound, 'pronunciation');
      haptic('success');
      void settings.recordStreak('listen_completed');
    } else {
      playErrorSound(settings.sound, 'vocab');
      haptic('error');
    }
  }

  function next() {
    stopPlayback();
    index = (index + 1) % Math.max(pool.length, 1);
    heard = '';
    verdict = 'idle';
    score = null;
    showAnswer = false;
  }

  // On a desktop: Space plays, S slowly, N next, R shows the answer, Enter checks the typed text.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // The answer box handles its own Enter; letting it through here would check twice.
    if (isTypingTarget(event.target)) return;
    const action = labKeyAction(event.key, { playing, hasText: Boolean(heard.trim()), revealed: showAnswer });
    if (!action) return;
    event.preventDefault();
    if (action === 'play') void play();
    else if (action === 'slow') void play(0.7);
    else if (action === 'next') next();
    else if (action === 'reveal') showAnswer = true;
    else if (action === 'check') check();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="lab panel-play" aria-label={m.listening_lab_title({}, { locale })}>
  <h1 class="sr-only">{m.listening_lab_title({}, { locale })}</h1>
  <p class="kicker">{m.listening_lab_kicker({}, { locale })}</p>
  <h2 class="title">{m.listening_lab_title({}, { locale })}</h2>
  <p class="lead">{m.listening_lab_lead({}, { locale })}</p>

  {#if !pool.length}
    <div class="note-play p-4 text-center">{m.listening_lab_empty({}, { locale })}</div>
  {:else}
    <div class="controls">
      <label class="ctrl">
        <span>{m.listening_lab_noise({}, { locale })}</span>
        <select bind:value={envId}>
          {#each NOISE_ENVS as e}
            <option value={e.id}>{text(e.label)}</option>
          {/each}
        </select>
      </label>
      {#if accents.length}
        <label class="ctrl">
          <span>{m.listening_lab_accent({}, { locale })}</span>
          <select bind:value={accentId}>
            {#each accents as a}
              <option value={a.id}>{text(a.label)}</option>
            {/each}
          </select>
        </label>
      {/if}
      <label class="ctrl">
        <span>{m.listening_lab_volume({}, { locale })}</span>
        <input type="range" min="0" max="100" bind:value={noiseLevel} />
      </label>
    </div>

    <div class="info-grid">
      <div class="info-card pop-in">
        <p class="info-label">{m.listening_lab_environment({}, { locale })}</p>
        <p>{text(env.description)}</p>
      </div>
      {#if accent}<div class="info-card pop-in">
          <p class="info-label">{m.listening_lab_tip({}, { locale })}</p>
          <p>{text(accent.tip)}</p>
        </div>{/if}
    </div>

    <div class="card pop-in">
      <div class="actions">
        <button class="btn-play btn-play-go" onclick={() => play()} disabled={playing}
          ><IconVolume />
          {playing ? m.listening_lab_playing({}, { locale }) : m.listening_lab_play({}, { locale })}</button
        >
        <button class="btn-play" onclick={() => play(0.7)} disabled={playing}
          >{m.listening_lab_slow({}, { locale })}</button
        >
        <button class="btn-play" onclick={next}><IconSkipNext /> {m.shadowing_next({}, { locale })}</button>
        {#if playing}
          <span class="eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
        {/if}
      </div>

      <label class="answer-label" for="lab-heard">{m.listening_lab_type({}, { locale })}</label>
      <textarea
        id="lab-heard"
        class="answer"
        bind:value={heard}
        rows="3"
        placeholder={m.listening_lab_placeholder({}, { locale })}
        onkeydown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            if (heard.trim()) check();
          }
        }}></textarea>
      <div class="actions">
        <button class="btn-play btn-play-go" onclick={check} disabled={!heard.trim()}
          ><IconCheck /> {m.listening_lab_check({}, { locale })}</button
        >
        <button class="btn-play" onclick={() => (showAnswer = true)}>{m.listening_lab_reveal({}, { locale })}</button>
      </div>

      {#if showAnswer}
        <div class="reveal pop-in">
          <p class="info-label">{m.listening_lab_answer({}, { locale })}</p>
          <p class="target">{target}</p>
        </div>
      {/if}

      {#if verdict !== 'idle' && score !== null}
        <div
          class="verdict pop-in"
          class:good={verdict === 'good'}
          class:close={verdict === 'close'}
          class:bad={verdict === 'bad'}
          role="status"
        >
          <p class="verdict-score">{score}%</p>
          <p>
            {verdict === 'good'
              ? m.listening_lab_good({}, { locale })
              : verdict === 'close'
                ? m.listening_lab_close({}, { locale })
                : m.listening_lab_bad({}, { locale })}
          </p>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  /* The paper around it is overflow:hidden with a fixed viewport height, so the lab scrolls itself. */
  .lab {
    width: min(100%, 52rem);
    margin: 0 auto;
    padding: clamp(1rem, 3vw, 1.5rem);
    display: grid;
    gap: 0.75rem;
    min-height: 0;
    overflow-y: auto;
  }
  .kicker {
    margin: 0;
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--clay, #8e4322);
  }
  .title {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.5rem, 4vw, 2.2rem);
    color: var(--ink, #172a45);
  }
  .lead {
    margin: 0;
    color: color-mix(in oklch, var(--ink, #172a45) 72%, white);
  }
  .controls {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem;
  }
  .ctrl {
    display: grid;
    gap: 0.25rem;
    font-weight: 700;
    color: var(--ink, #172a45);
    font-size: 0.85rem;
  }
  .ctrl select {
    padding: 0.6rem 0.7rem;
    border-radius: 10px;
    border: 2px solid rgba(23, 42, 69, 0.2);
    background: #fffdf7;
    font: inherit;
  }
  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.75rem;
  }
  .info-card,
  .card {
    padding: 1rem;
    border: 2px solid rgba(23, 42, 69, 0.12);
    border-radius: 14px;
    background: color-mix(in oklch, #fffdf7 94%, var(--sun, #e6a527));
    display: grid;
    gap: 0.5rem;
  }
  .info-label {
    margin: 0;
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clay, #8e4322);
  }
  .info-card p {
    margin: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }
  .eq {
    display: inline-flex;
    gap: 3px;
    align-items: end;
    height: 1.2rem;
    margin-inline-start: 0.25rem;
  }
  .eq span {
    width: 4px;
    height: 40%;
    border-radius: 2px;
    background: var(--clay, #8e4322);
    animation: eq 0.8s ease-in-out infinite;
  }
  @supports (animation-delay: calc(sibling-index() * 0.1s)) {
    .eq span {
      animation-delay: calc((sibling-index() - 1) * 0.1s);
    }
  }
  @supports not (animation-delay: calc(sibling-index() * 0.1s)) {
    .eq span:nth-child(2) {
      animation-delay: 0.1s;
    }
    .eq span:nth-child(3) {
      animation-delay: 0.2s;
    }
    .eq span:nth-child(4) {
      animation-delay: 0.3s;
    }
  }
  @keyframes eq {
    0%,
    100% {
      height: 30%;
      opacity: 0.5;
    }
    50% {
      height: 100%;
      opacity: 1;
    }
  }
  .answer-label {
    font-weight: 700;
    font-size: 0.85rem;
    color: var(--ink, #172a45);
  }
  .answer {
    width: 100%;
    padding: 0.75rem;
    border-radius: 10px;
    border: 2px solid rgba(23, 42, 69, 0.2);
    background: #fffdf7;
    font: inherit;
    resize: vertical;
  }
  .reveal {
    padding: 0.75rem;
    border-radius: 10px;
    background: rgba(23, 42, 69, 0.04);
  }
  .target {
    margin: 0.2rem 0 0;
    font-weight: 800;
    color: var(--ink, #172a45);
  }
  .verdict {
    padding: 0.75rem 1rem;
    border-radius: 12px;
    font-weight: 700;
  }
  .verdict p {
    margin: 0;
  }
  .verdict-score {
    font-size: 1.4rem;
    font-family: 'DM Serif Display', serif;
  }
  .verdict.good {
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 14%, #fffdf7);
    color: #1f5a35;
  }
  .verdict.close {
    background: color-mix(in oklch, var(--sun, #e6a527) 18%, #fffdf7);
    color: #7a4a00;
  }
  .verdict.bad {
    background: color-mix(in oklch, #b54a4a 10%, #fffdf7);
    color: #7a2e2e;
  }
  :global(html.dark) .title,
  :global(html.dark) .ctrl,
  :global(html.dark) .answer-label,
  :global(html.dark) .target {
    color: #fffdf7;
  }
  :global(html.dark) .lead {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .card,
  :global(html.dark) .info-card,
  :global(html.dark) .ctrl select,
  :global(html.dark) .answer {
    background: #213a5d;
    border-color: rgba(255, 253, 247, 0.2);
    color: #fffdf7;
  }
  :global(html.dark) .reveal {
    background: rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .verdict.good {
    background: color-mix(in oklch, var(--color-success, #3f8a5a) 22%, #213a5d);
    color: #b7e4c2;
  }
  :global(html.dark) .verdict.close {
    background: color-mix(in oklch, var(--sun, #e6a527) 22%, #213a5d);
    color: #f3d48b;
  }
  :global(html.dark) .verdict.bad {
    background: color-mix(in oklch, #b54a4a 20%, #213a5d);
    color: #f2b8b8;
  }
</style>
