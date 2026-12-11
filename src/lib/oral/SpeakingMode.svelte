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
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import IconSkipNext from '~icons/material-symbols/skip-next-rounded';

  type RecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
  type Recognition = { lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; start: () => void; abort: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<RecognitionResult> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; };
  type RecognitionCtor = new () => Recognition;

  const locale = $derived(settings.interfaceLocale);
  const lang = $derived(settings.lang);
  const pool = $derived(promptsForLang(lang));
  const speechLocale = $derived(({ de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES', pt: 'pt-PT', uk: 'uk-UA', ru: 'ru-RU', el: 'el-GR', ar: 'ar-SA', fa: 'fa-IR', ja: 'ja-JP', zh: 'zh-CN' } as Record<string, string>)[lang] ?? lang);
  const supported = $derived(typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window));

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
  const promptGloss = $derived(current && locale !== promptLang ? current.prompt[promptLang === 'de' ? 'en' : 'de'] : '');
  const hintText = $derived(current ? current.hint[promptLang] : '');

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
    u.lang = speechLocale; u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  // `stop()` lets the pending speech arrive as a final result and then fires `onend`, which scores it.
  function stopListening() { recognition?.stop(); listening = false; }

  function startListening() {
    if (!recognitionCtor || !current) return;
    const previous = recognition;
    recognition = null;
    previous?.abort(); heard = ''; interim = ''; matched = [];
    const rec = new recognitionCtor();
    recognition = rec;
    rec.lang = speechLocale; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 2;
    // With `continuous`, every event carries all results of the session so far, so the transcript
    // is rebuilt from them rather than appended to (which repeated earlier phrases).
    rec.onresult = (event) => {
      let final = ''; let live = '';
      for (let i = 0; i < event.results.length; i++) {
        const r = event.results[i]!; const t = r[0]?.transcript ?? '';
        if (r.isFinal) final += ' ' + t; else live += t;
      }
      heard = final.trim();
      interim = live;
    };
    rec.onerror = () => { listening = false; };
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
    try { rec.start(); listening = true; haptic('tap'); } catch { listening = false; }
  }

  function evaluate(text: string) {
    if (!current || !text.trim()) return;
    // Whole words only: "ich" must not match inside "nicht".
    const words = new Set(text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean));
    matched = current.keywords.filter((k) => words.has(k.toLowerCase()));
    if (matched.length > 0) { playSuccessSound(settings.sound, 'pronunciation'); haptic('success'); void settings.recordStreak('pronunciation_practised'); }
    logAnswer(lang, 'speak', `PROMPT:${current.id}`, matched.length > 0);
  }

  function next() { recognition?.abort(); recognition = null; listening = false; index = (index + 1) % Math.max(pool.length, 1); heard = ''; interim = ''; matched = []; }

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

<section class="speaking panel-play" aria-label={m.speaking_prompts_title({}, { locale })}>
  <h1 class="sr-only">{m.speaking_prompts_title({}, { locale })}</h1>
  <p class="kicker">{m.speaking_prompts_kicker({}, { locale })}</p>
  <h2 class="title">{m.speaking_prompts_title({}, { locale })}</h2>
  <p class="lead">{m.speaking_prompts_lead({}, { locale })}</p>

  {#if !current}
    <div class="note-play p-4 text-center">{m.speaking_prompts_empty({}, { locale })}</div>
  {:else}
    <div class="card pop-in">
      <p class="prompt-label">{m.speaking_prompts_prompt({}, { locale })}</p>
      <p class="prompt" lang={promptLang}>{promptText}</p>
      {#if promptGloss}<p class="gloss">{promptGloss}</p>{/if}
      <p class="hint">{m.speaking_prompts_hint({}, { locale })}: {hintText}</p>
      <div class="actions">
        <button class="btn-play" onclick={speakPrompt}><IconVolume /> {m.shadowing_listen({}, { locale })}</button>
        {#if supported}
          {#if listening}
            <button class="btn-play btn-play-go listening" onclick={stopListening}><IconStop /> {m.shadowing_stop({}, { locale })}</button>
          {:else}
            <button class="btn-play btn-play-go" onclick={startListening}><IconMic /> {m.shadowing_speak({}, { locale })}</button>
          {/if}
        {/if}
        <button class="btn-play" onclick={next}><IconSkipNext /> {m.shadowing_next({}, { locale })}</button>
      </div>
      <p class="speaking-keys" aria-hidden="true">{m.speaking_keys({}, { locale })}</p>
      {#if !supported}<p class="note-play p-3 text-sm">{m.shadowing_no_mic({}, { locale })}</p>{/if}
      {#if heard || interim}
        <div class="heard pop-in"><p class="heard-label">{m.shadowing_heard({}, { locale })}</p><p class="heard-text">{heard || interim}</p></div>
      {/if}
      {#if heard}
        <div class="feedback pop-in" role="status">
          <p class="heard-label">{m.speaking_prompts_keywords({}, { locale })}</p>
          <div class="chips">
            {#each current.keywords as k}
              <span class="chip" class:hit={matched.includes(k)}>{k}</span>
            {/each}
          </div>
          <p class="feedback-text">{matched.length > 0 ? m.speaking_prompts_good({ count: String(matched.length) }, { locale }) : m.speaking_prompts_try({}, { locale })}</p>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .speaking { width: min(100%, 46rem); margin: 0 auto; padding: clamp(1rem,3vw,1.5rem); display: grid; gap: .75rem; }
  .kicker { margin: 0; font-size: .72rem; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; color: var(--clay, #8e4322); }
  .title { margin: 0; font-family: 'DM Serif Display', serif; font-size: clamp(1.5rem,4vw,2.2rem); color: var(--ink, #172a45); }
  .gloss { margin: -.35rem 0 0; font-size: .84rem; font-weight: 700; color: var(--text-soft); }
  .lead, .prompt-label, .hint, .heard-label { margin: 0; color: color-mix(in oklch, var(--ink,#172a45) 72%, white); }
  .card { display: grid; gap: .85rem; padding: 1rem; border: 2px solid rgba(23,42,69,.12); border-radius: 16px; background: color-mix(in oklch, #fffdf7 92%, var(--sun, #e6a527)); }
  .prompt { margin: 0; font-size: clamp(1.2rem,3.5vw,1.7rem); font-weight: 800; color: var(--ink,#172a45); }
  .hint { font-size: .85rem; }
  .actions { display: flex; flex-wrap: wrap; gap: .5rem; }
  .speaking-keys { margin:.1rem 0 0;text-align:center;color:var(--text-soft);font-size:.75rem;font-weight:800;letter-spacing:.04em; }
  @media (pointer: coarse) { .speaking-keys { display:none; } }
  .listening { animation: pulse 1.2s ease-in-out infinite; }
  @keyframes pulse { 50% { box-shadow: 0 0 0 6px color-mix(in oklch, var(--clay, #8e4322) 20%, transparent); } }
  .heard, .feedback { padding: .75rem; border-radius: 10px; background: rgba(23,42,69,.04); display: grid; gap: .4rem; }
  .heard-text, .feedback-text { margin: 0; font-weight: 700; color: var(--ink,#172a45); }
  .chips { display: flex; flex-wrap: wrap; gap: .35rem; }
  .chip { padding: .2rem .55rem; border-radius: 999px; font-size: .78rem; font-weight: 700; background: rgba(23,42,69,.08); color: var(--ink,#172a45); transition: transform .15s ease, background-color .2s ease, color .2s ease; }
  .chip.hit { background: color-mix(in oklch, var(--color-success,#3f8a5a) 20%, #fffdf7); color: #1f5a35; transform: scale(1.04); }
  :global(html.dark) .title, :global(html.dark) .prompt, :global(html.dark) .heard-text, :global(html.dark) .feedback-text, :global(html.dark) .chip { color: #fffdf7; }
  :global(html.dark) .lead, :global(html.dark) .prompt-label, :global(html.dark) .hint, :global(html.dark) .heard-label { color: rgba(255,253,247,.72); }
  :global(html.dark) .card { background: #213a5d; border-color: rgba(255,253,247,.18); }
  :global(html.dark) .heard, :global(html.dark) .feedback { background: rgba(255,253,247,.06); }
  :global(html.dark) .chip { background: rgba(255,253,247,.12); }
  :global(html.dark) .chip.hit { background: color-mix(in oklch, var(--color-success,#3f8a5a) 28%, #213a5d); color: #b7e4c2; }
  @media (prefers-reduced-motion: reduce) { .listening { animation: none; } }
</style>
