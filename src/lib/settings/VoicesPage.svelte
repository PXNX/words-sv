<!--
  "AI and voices": the AI page the settings link to. Its cards (in AiSettings.svelte) cover the
  device check, story voices with their quality and a test sample, the chat partner's language
  model (or a cloud model with the learner's own key) and the space everything takes up.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { onMount } from 'svelte';
  import AiSettings from './AiSettings.svelte';
  import EdgeVoiceSettings from './EdgeVoiceSettings.svelte';
  import SettingRow from './ui/SettingRow.svelte';
  import Segmented from './ui/Segmented.svelte';
  import {
    naturalReady,
    naturalState,
    naturalSupported,
    playNatural,
    prepareNatural,
    synthesizeNatural,
  } from '#lib/story/naturalVoices.svelte.js';
  import { kartoffelModels } from '#lib/voice/engines.js';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconChevronLeft from '~icons/material-symbols/chevron-left-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const voiceStatus = $derived(naturalState.status[settings.lang] ?? 'idle');
  // Whether the chosen voice runs on Piper, which has a model choice and a download to show.
  const piperVoices = $derived(settings.voiceQuality === 'natural' || settings.voiceQuality === 'recorded');
  const voiceModelOptions = $derived([
    { value: 'standard' as const, label: m.voice_model_standard({}, locale) },
    { value: 'high' as const, label: m.voice_model_high({}, locale) },
  ]);
  const kartoffelModelOptions = kartoffelModels.map((model) => ({ value: model, label: `v${model}` }));
  // Unknown until mount: rendering the "unavailable" note before the check would flash it on
  // browsers that do support natural voices.
  let voicesSupported = $state<boolean | null>(null);

  // A short sample in the chosen voice, so the voices can be compared without opening a story.
  const voiceSamples: Record<typeof settings.lang, string> = {
    de: 'Guten Morgen! Heute gehen wir zusammen auf den Markt und kaufen frisches Brot.',
    en: 'Good morning! Today we are going to the market together to buy fresh bread.',
    fr: "Bonjour ! Aujourd'hui, nous allons ensemble au marché pour acheter du pain frais.",
    it: 'Buongiorno! Oggi andiamo insieme al mercato a comprare il pane fresco.',
    es: '¡Buenos días! Hoy vamos juntos al mercado a comprar pan fresco.',
    pt: 'Bom dia! Hoje vamos juntos ao mercado comprar pão fresco.',
    uk: 'Доброго ранку! Сьогодні ми разом підемо на ринок по свіжий хліб.',
    ru: 'Доброе утро! Сегодня мы вместе пойдём на рынок за свежим хлебом.',
    el: 'Καλημέρα! Σήμερα πάμε μαζί στην αγορά να αγοράσουμε φρέσκο ψωμί.',
    ar: 'صباح الخير! اليوم نذهب معًا إلى السوق لنشتري خبزًا طازجًا.',
    fa: 'صبح بخیر! امروز با هم به بازار می‌رویم تا نان تازه بخریم.',
    ja: 'おはようございます！今日は一緒に市場へ行って、焼きたてのパンを買いましょう。',
    zh: '早上好！今天我们一起去市场买新鲜的面包。',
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
  function selectKartoffelModel(next: typeof settings.kartoffelModel) {
    stopVoiceTest();
    settings.setKartoffelModel(next);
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
          utterance.onerror = (event) =>
            event.error === 'canceled' || event.error === 'interrupted' ? resolve() : reject(new Error(event.error));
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
  <a class="voices-back" href="/settings"
    ><IconChevronLeft aria-hidden="true" class="rtl:rotate-180" />{m.settings({}, locale)}</a
  >
  <header class="voices-head">
    <h1 id="voices-title">{m.settings_voices_link({}, locale)}</h1>
    <p class="voices-lead">{m.ai_page_lead({}, locale)}</p>
  </header>

  <AiSettings onvoicechange={stopVoiceTest}>
    {#snippet voiceOptions()}
      {#if voicesSupported}
        {#if piperVoices}
          <SettingRow label={m.voice_model({}, locale)} hint={m.voice_model_hint({}, locale)}
            ><Segmented
              value={settings.naturalModel}
              options={voiceModelOptions}
              label={m.voice_model({}, locale)}
              onchange={selectNaturalModel}
            /></SettingRow
          >
        {/if}
        {#if settings.voiceQuality === 'kartoffel'}
          <SettingRow label={m.kartoffel_model({}, locale)} hint={m.kartoffel_model_hint({}, locale)}
            ><Segmented
              value={settings.kartoffelModel}
              options={kartoffelModelOptions}
              label={m.kartoffel_model({}, locale)}
              onchange={selectKartoffelModel}
            /></SettingRow
          >
        {/if}
        <div class="voices-test">
          <button
            type="button"
            class="btn-play btn-play-sm"
            disabled={(piperVoices && voiceStatus === 'loading') ||
              (settings.voiceQuality === 'edge' && !settings.edgeKey.trim())}
            onclick={() => (voiceTesting ? stopVoiceTest() : testVoice())}
            ><IconVolume aria-hidden="true" />{voiceTesting
              ? m.voice_testing({}, locale)
              : m.voice_test({}, locale)}</button
          >
          {#if settings.voiceQuality === 'edge' && !settings.edgeKey.trim()}<small
              >{m.edge_key_missing_short({}, locale)}</small
            >{/if}
          {#if voiceTestFailed}<small aria-live="polite">{m.voice_test_failed({}, locale)}</small>{/if}
        </div>
        {#if settings.voiceQuality === 'edge'}<EdgeVoiceSettings />{/if}
      {:else if voicesSupported === false}
        <p class="voices-note">{m.learning_speech_unavailable({}, locale)}</p>
      {/if}
    {/snippet}
  </AiSettings>
</section>

<style>
  .voices-view {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-auto-rows: max-content;
    gap: 0.85rem;
    overflow-y: auto;
    margin: 0;
    padding: clamp(2.9rem, 10vw, 3.6rem) clamp(1rem, 5vw, 2rem) clamp(1.2rem, 5vw, 2rem);
    color: var(--color-base-content, #172a45);
    font-family: 'DM Sans', sans-serif;
  }
  .voices-back {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    justify-self: start;
    color: #a45e38;
    font-size: 0.875rem;
    font-weight: 900;
    text-decoration: none;
  }
  :global(html.dark) .voices-back {
    color: #e6a527;
  }
  .voices-back :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .voices-head {
    display: grid;
    gap: 0.35rem;
  }
  .voices-view h1 {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.6rem, 7vw, 2.2rem);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .voices-lead {
    margin: 0;
    max-width: 38rem;
    color: color-mix(in srgb, currentColor 68%, transparent);
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .voices-test {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    margin-top: 0.55rem;
  }
  .voices-test :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .voices-test small {
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.65;
  }
  .voices-note {
    margin: 0;
    color: color-mix(in srgb, currentColor 68%, transparent);
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.45;
  }
</style>
