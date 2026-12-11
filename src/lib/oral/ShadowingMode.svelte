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
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import IconSkipNext from '~icons/material-symbols/skip-next-rounded';

  type RecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
  type Recognition = {
    lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
    start: () => void; abort: () => void; stop: () => void;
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
  const supported = $derived(typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window));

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
  const speechLocale = $derived(({ de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES', pt: 'pt-PT', uk: 'uk-UA', ru: 'ru-RU', el: 'el-GR', ar: 'ar-SA', fa: 'fa-IR', ja: 'ja-JP', zh: 'zh-CN' } as Record<string, string>)[lang] ?? lang);

  onMount(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    recognitionCtor = w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
    return () => { recognition?.abort(); window.speechSynthesis?.cancel(); };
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
    rec.onerror = () => { listening = false; };
    rec.onend = () => { listening = false; if (interim && !heard) { heard = interim.trim(); interim = ''; if (heard) evaluate(heard); } };
    try { rec.start(); listening = true; haptic('tap'); } catch { listening = false; }
  }

  function wordOverlap(said: string, sentence: string): number {
    const words = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
    const remaining = new Map<string, number>();
    for (const word of words(sentence)) remaining.set(word, (remaining.get(word) ?? 0) + 1);
    const total = [...remaining.values()].reduce((sum, count) => sum + count, 0);
    let hit = 0;
    for (const word of words(said)) {
      const left = remaining.get(word) ?? 0;
      if (left > 0) { remaining.set(word, left - 1); hit += 1; }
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
    if (s >= 60) { playSuccessSound(settings.sound, 'pronunciation'); haptic('success'); void settings.recordStreak('pronunciation_practised'); }
    else { playErrorSound(settings.sound, 'vocab'); haptic('error'); }
  }

  // On a desktop: L or Space hears the sentence, M toggles the mic, N is the next sentence.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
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

<section class="shadowing panel-play" aria-label={m.shadowing_title({}, { locale })}>
  <h1 class="sr-only">{m.shadowing_title({}, { locale })}</h1>
  <p class="kicker">{m.shadowing_kicker({}, { locale })}</p>
  <h2 class="title">{m.shadowing_title({}, { locale })}</h2>
  <p class="lead">{m.shadowing_lead({}, { locale })}</p>

  {#if !pool.length}
    <div class="note-play p-4 text-center">{m.shadowing_empty({}, { locale })}</div>
  {:else if current}
    <div class="card pop-in">
      <p class="prompt-label">{m.shadowing_prompt({}, { locale })}</p>
      <p class="target">{target}</p>
      <div class="actions">
        <button class="btn-play" onclick={speak}><IconVolume /> {m.shadowing_listen({}, { locale })}</button>
        {#if supported}
          {#if listening}
            <button class="btn-play btn-play-go listening" onclick={stopListening}><IconStop /> {m.shadowing_stop({}, { locale })}</button>
          {:else}
            <button class="btn-play btn-play-go" onclick={startListening}><IconMic /> {m.shadowing_speak({}, { locale })}</button>
          {/if}
        {/if}
        <button class="btn-play" onclick={next}><IconSkipNext /> {m.shadowing_next({}, { locale })}</button>
      </div>
      <p class="shadowing-keys" aria-hidden="true">{m.speaking_keys({}, { locale })}</p>

      {#if !supported}
        <p class="note-play p-3 text-sm">{m.shadowing_no_mic({}, { locale })}</p>
      {/if}

      {#if interim || heard}
        <div class="heard pop-in">
          <p class="heard-label">{m.shadowing_heard({}, { locale })}</p>
          <p class="heard-text">{heard || interim}</p>
        </div>
      {/if}

      {#if verdict !== 'idle' && score !== null}
        <div class="verdict pop-in" class:good={verdict === 'good'} class:close={verdict === 'close'} class:retry={verdict === 'retry'} role="status">
          <p class="verdict-score">{score}%</p>
          <p>{verdict === 'good' ? m.shadowing_good({}, { locale }) : verdict === 'close' ? m.shadowing_close({}, { locale }) : m.shadowing_retry({}, { locale })}</p>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .shadowing { width: min(100%, 46rem); margin: 0 auto; padding: clamp(1rem, 3vw, 1.5rem); display: grid; gap: .75rem; }
  .kicker { margin: 0; font-size: .72rem; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; color: var(--clay, #8e4322); }
  .title { margin: 0; font-family: 'DM Serif Display', serif; font-size: clamp(1.5rem, 4vw, 2.2rem); color: var(--ink, #172a45); }
  .lead, .prompt-label, .heard-label { margin: 0; color: color-mix(in oklch, var(--ink, #172a45) 72%, white); }
  .card { display: grid; gap: .85rem; padding: 1rem; border: 2px solid rgba(23,42,69,.12); border-radius: 16px; background: color-mix(in oklch, #fffdf7 92%, var(--sun, #e6a527)); }
  .target { margin: 0; font-size: clamp(1.2rem, 3.5vw, 1.8rem); font-weight: 800; color: var(--ink, #172a45); line-height: 1.3; }
  .actions { display: flex; flex-wrap: wrap; gap: .5rem; }
  .shadowing-keys { margin:.1rem 0 0;text-align:center;color:var(--text-soft);font-size:.75rem;font-weight:800;letter-spacing:.04em; }
  @media (pointer: coarse) { .shadowing-keys { display:none; } }
  .actions :global(svg) { margin-inline-end: .25rem; }
  .listening { animation: pulse 1.2s ease-in-out infinite; }
  @keyframes pulse { 50% { box-shadow: 0 0 0 6px color-mix(in oklch, var(--clay, #8e4322) 20%, transparent); } }
  .heard { padding: .75rem; border-radius: 10px; background: rgba(23,42,69,.04); }
  .heard-text { margin: .2rem 0 0; font-weight: 700; color: var(--ink, #172a45); }
  .verdict { padding: .75rem 1rem; border-radius: 12px; font-weight: 700; }
  .verdict p { margin: 0; }
  .verdict-score { font-size: 1.4rem; font-family: 'DM Serif Display', serif; }
  .verdict.good { background: color-mix(in oklch, var(--color-success, #3f8a5a) 14%, #fffdf7); color: #1f5a35; }
  .verdict.close { background: color-mix(in oklch, var(--sun, #e6a527) 18%, #fffdf7); color: #7a4a00; }
  .verdict.retry { background: color-mix(in oklch, #b54a4a 10%, #fffdf7); color: #7a2e2e; }
  :global(html.dark) .title, :global(html.dark) .target, :global(html.dark) .heard-text { color: #fffdf7; }
  :global(html.dark) .lead, :global(html.dark) .prompt-label, :global(html.dark) .heard-label { color: rgba(255,253,247,.72); }
  :global(html.dark) .card { background: #213a5d; border-color: rgba(255,253,247,.18); }
  :global(html.dark) .heard { background: rgba(255,253,247,.06); }
  :global(html.dark) .verdict.good { background: color-mix(in oklch, var(--color-success, #3f8a5a) 22%, #213a5d); color: #b7e4c2; }
  :global(html.dark) .verdict.close { background: color-mix(in oklch, var(--sun, #e6a527) 22%, #213a5d); color: #f3d48b; }
  :global(html.dark) .verdict.retry { background: color-mix(in oklch, #b54a4a 20%, #213a5d); color: #f2b8b8; }
  @media (prefers-reduced-motion: reduce) { .listening { animation: none; } }
</style>
