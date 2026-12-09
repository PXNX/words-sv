<!--
  "Voices and AI models": the technical settings that used to crowd the main settings page. The
  story voices with their quality and a test sample, what the device can run, the downloads for the
  conversation partner's language model (or a cloud model with the learner's own key) and the space
  everything takes up. The main settings link here in one row.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { onMount } from 'svelte';
  import ModelManager from './ModelManager.svelte';
  import WebGpuStatus from './WebGpuStatus.svelte';
  import SettingRow from './ui/SettingRow.svelte';
  import Segmented from './ui/Segmented.svelte';
  import { naturalReady, naturalState, naturalSupported, playNatural, prepareNatural, synthesizeNatural } from '#lib/story/naturalVoices.svelte.js';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconChevronLeft from '~icons/material-symbols/chevron-left-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const voiceStatus = $derived(naturalState.status[settings.lang] ?? 'idle');
  // Whether the chosen voice runs on Piper, which has a model choice and a download to show.
  const piperVoices = $derived(settings.voiceQuality === 'natural' || settings.voiceQuality === 'recorded');
  const voiceModelOptions = $derived([{ value: 'standard' as const, label: m.voice_model_standard({}, locale) }, { value: 'high' as const, label: m.voice_model_high({}, locale) }]);
  let voicesSupported = $state(false);

  // A short sample in the chosen voice, so the voices can be compared without opening a story.
  const voiceSamples: Record<typeof settings.lang, string> = {
    de: 'Guten Morgen! Heute gehen wir zusammen auf den Markt und kaufen frisches Brot.',
    en: 'Good morning! Today we are going to the market together to buy fresh bread.',
    fr: "Bonjour ! Aujourd'hui, nous allons ensemble au marché pour acheter du pain frais.",
    it: 'Buongiorno! Oggi andiamo insieme al mercato a comprare il pane fresco.',
    es: '¡Buenos días! Hoy vamos juntos al mercado a comprar pan fresco.',
    pt: 'Bom dia! Hoje vamos juntos ao mercado comprar pão fresco.',
    uk: 'Доброго ранку! Сьогодні ми разом підемо на ринок по свіжий хліб.'
  };
  let voiceTesting = $state(false);
  let voiceTestFailed = $state(false);
  let voiceTestToken = 0;
  let stopVoiceSample: () => void = () => {};
  function stopVoiceTest() {
    voiceTestToken += 1;
    stopVoiceSample();
    stopVoiceSample = () => {};
    voiceTesting = false;
  }
  $effect(() => () => stopVoiceTest());
  function selectNaturalModel(next: typeof settings.naturalModel) {
    stopVoiceTest();
    settings.setNaturalModel(next);
    if (piperVoices) void prepareNatural(settings.lang);
  }
  async function testVoice() {
    stopVoiceTest();
    const token = voiceTestToken;
    const language = settings.lang;
    const sample = voiceSamples[language];
    voiceTesting = true;
    voiceTestFailed = false;
    try {
      if (!settings.clipVoices) {
        const utterance = new SpeechSynthesisUtterance(sample);
        utterance.lang = language;
        stopVoiceSample = () => window.speechSynthesis.cancel();
        await new Promise<void>((resolve, reject) => {
          utterance.onend = () => resolve();
          utterance.onerror = (event) => (event.error === 'canceled' || event.error === 'interrupted' ? resolve() : reject(new Error(event.error)));
          window.speechSynthesis.speak(utterance);
        });
      } else {
        await prepareNatural(language);
        if (token !== voiceTestToken) return;
        if (!naturalReady(language)) throw new Error('voices not ready');
        const clip = await synthesizeNatural(sample, 'narrator', 'neutral', ['narrator'], language, 1);
        if (token !== voiceTestToken) return;
        const playing = playNatural(clip);
        stopVoiceSample = playing.stop;
        await Promise.race([playing.done, new Promise((resolve) => setTimeout(resolve, playing.seconds * 1000 + 250))]);
      }
    } catch {
      if (token === voiceTestToken) voiceTestFailed = true;
    } finally {
      if (token === voiceTestToken) voiceTesting = false;
    }
  }

  onMount(() => {
    voicesSupported = naturalSupported();
  });
</script>

<section class="voices-view" dir={interfaceDirection} lang={settings.interfaceLocale} aria-labelledby="voices-title">
  <a class="voices-back" href="/settings"><IconChevronLeft aria-hidden="true" class="rtl:rotate-180" />{m.settings({}, locale)}</a>
  <header class="voices-head">
    <h1 id="voices-title">{m.settings_voices_link({}, locale)}</h1>
    <p class="voices-lead">{m.ai_page_lead({}, locale)}</p>
  </header>

  <div class="voices-columns">
    <div class="panel-play voices-card">
      <ModelManager onvoicechange={stopVoiceTest}>
        {#snippet voiceOptions()}
          {#if voicesSupported}
            {#if piperVoices}
              <SettingRow label={m.voice_model({}, locale)} hint={m.voice_model_hint({}, locale)}><Segmented value={settings.naturalModel} options={voiceModelOptions} label={m.voice_model({}, locale)} onchange={selectNaturalModel} /></SettingRow>
            {/if}
            <div class="voices-test">
              <button type="button" class="btn-play btn-play-sm" disabled={piperVoices && voiceStatus === 'loading'} onclick={() => (voiceTesting ? stopVoiceTest() : testVoice())}><IconVolume aria-hidden="true" />{voiceTesting ? m.voice_testing({}, locale) : m.voice_test({}, locale)}</button>
              {#if voiceTestFailed}<small aria-live="polite">{m.voice_test_failed({}, locale)}</small>{/if}
            </div>
          {/if}
        {/snippet}
      </ModelManager>
    </div>
    <div class="panel-play voices-card"><WebGpuStatus /></div>
  </div>
</section>

<style>
  .voices-view { flex:1;min-height:0;display:grid;grid-auto-rows:max-content;gap:.85rem;overflow-y:auto;margin:0;padding:clamp(2.9rem,10vw,3.6rem) clamp(1rem,5vw,2rem) clamp(1.2rem,5vw,2rem);color:var(--color-base-content,#172a45);font-family:'DM Sans',sans-serif; }
  .voices-back { display:inline-flex;align-items:center;gap:.15rem;justify-self:start;color:#a45e38;font-size:.875rem;font-weight:900;text-decoration:none; }
  :global(html.dark) .voices-back { color:#e6a527; }
  .voices-back :global(svg) { width:1.1rem;height:1.1rem; }
  .voices-head { display:grid;gap:.35rem; }
  .voices-view h1 { margin:0;font-family:'DM Serif Display',serif;font-size:clamp(1.6rem,7vw,2.2rem);font-weight:400;letter-spacing:-.03em;line-height:1; }
  .voices-lead { margin:0;max-width:38rem;color:color-mix(in srgb,currentColor 68%,transparent);font-size:.95rem;font-weight:700;line-height:1.45; }
  .voices-columns { display:grid;gap:.85rem;align-items:start; }
  @media (min-width:900px) { .voices-columns { grid-template-columns:minmax(0,1.6fr) minmax(16rem,1fr); } }
  .voices-card { padding:.8rem .9rem .9rem; }
  .voices-test { display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin-top:.55rem; }
  .voices-test :global(svg) { width:.85rem;height:.85rem; }
  .voices-test small { font-size:.8125rem;font-weight:700;opacity:.65; }
</style>
