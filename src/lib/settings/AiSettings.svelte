<!--
  "AI and voices" in the settings, as a stack of plain cards: the device check first, then the story
  and listening voices (with the `voiceOptions` controls the page passes in), the conversation
  partner's language model, the optional cloud model and what is stored on the device. Downloads run
  as background jobs, so the learner can leave the settings while they continue.
-->
<script lang="ts">
  import CloudModelSettings from './CloudModelSettings.svelte';
  import WebGpuStatus from './WebGpuStatus.svelte';
  import { webgpu } from '#lib/app/webgpuCheck.svelte.js';
  import { prefersWithoutAi, setWithoutAi } from '#lib/conversation/aiChoice.svelte.js';
  import { onMount, type Snippet } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings, type RecognitionEngine } from '#lib/state/settings.svelte.js';
  import type { Language } from '#lib/data/vocabulary.js';
  import { barkSupported, prepareBark, unloadBark } from '#lib/voice/bark.js';
  import { prepareTinyAsr, tinyAsrSupported, unloadTinyAsr } from '#lib/voice/tinyAsr.js';
  import {
    deleteTinyAsrLanguage,
    tinyAsrDownloadBytes,
    tinyAsrMissingBytesCached,
    tinyAsrPackCached,
  } from '#lib/voice/tinyAsrFiles.js';
  import { TINYASR_MODELS, TINYASR_LANGUAGES, tinyAsrModelFor } from '#lib/voice/tinyAsrModels.js';
  import { unloadWoof } from '#lib/voice/woof.js';
  import { runJob } from '#lib/audio/backgroundJobs.svelte.js';
  import { forgetWordAudio } from '#lib/audio/wordBank.svelte.js';
  import {
    activeEngine,
    downloadVoiceEngine,
    naturalReady,
    naturalState,
    naturalSupported,
    piperMegabytes,
    prepareNatural,
    unloadNaturalVoices,
    voiceDownloads,
  } from '#lib/story/naturalVoices.svelte.js';
  import {
    cancelModelDownload,
    checkLocalModel,
    chooseModel,
    deleteModel,
    downloadModelFiles,
    localModel,
    unloadLocalModel,
  } from '#lib/conversation/localModel.svelte.js';
  import { chatModels, isRecommended, likelyFits, type ChatModel } from '#lib/conversation/models.js';
  import { unloadSupertonic } from '#lib/voice/supertonic.js';
  import { unloadStyleTts } from '#lib/voice/styleTts.js';
  import {
    deviceAbilities,
    engineFootprint,
    speaksLanguage,
    voiceEngineIds,
    voiceEngines,
    type VoiceEngineId,
  } from '#lib/voice/engines.js';
  import DownloadProgress from '#lib/offline/DownloadProgress.svelte';
  import { confirmDownload } from '#lib/offline/downloadConsent.svelte.js';
  import { loadingPhase } from '#lib/offline/progressPhase.js';
  import {
    deleteGroup,
    formatBytes,
    groupBytes,
    groupStored,
    keepStoragePersistent,
    storageSummary,
    storedGroupIds,
    type StoredGroup,
  } from '#lib/offline/storage.js';
  import IconDownload from '~icons/material-symbols/download-rounded';
  import IconDelete from '~icons/material-symbols/delete-rounded';
  import IconCheck from '~icons/material-symbols/check-circle-rounded';
  import IconShield from '~icons/material-symbols/shield-rounded';
  import IconStar from '~icons/material-symbols/star-rounded';
  import IconWarning from '~icons/material-symbols/warning-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import { radioStep } from '#lib/learn/choiceNav.js';

  // `voiceOptions`: the settings that belong to the chosen voice (Piper quality, test, dialects),
  // shown under the voice cards; `onvoicechange` lets the panel stop a voice test that is playing.
  let { voiceOptions, onvoicechange }: { voiceOptions?: Snippet; onvoicechange?: () => void } = $props();

  const locale = $derived(settings.interfaceLocale);
  const engineNames: Record<VoiceEngineId, () => string> = {
    standard: () => m.voice_quality_standard({}, { locale }),
    natural: () => m.voice_quality_natural({}, { locale }),
    recorded: () => m.voice_quality_recorded({}, { locale }),
    supertonic: () => m.voice_quality_supertonic({}, { locale }),
    supertonic3: () => voiceEngines.supertonic3.name,
    kokoro: () => voiceEngines.kokoro.name,
    kitten: () => voiceEngines.kitten.name,
    woof: () => voiceEngines.woof.name,
    kartoffel: () => voiceEngines.kartoffel.name,
    edge: () => m.voice_quality_edge({}, { locale }),
  };
  const groupNames: Record<StoredGroup, () => string> = {
    piper: () => m.models_group_piper({}, { locale }),
    supertonic: () => m.voice_quality_supertonic({}, { locale }),
    supertonic3: () => voiceEngines.supertonic3.name,
    kokoro: () => voiceEngines.kokoro.name,
    kitten: () => voiceEngines.kitten.name,
    woof: () => voiceEngines.woof.name,
    bark: () => m.ai_recognition_bark({}, { locale }),
    tinyasr: () => m.ai_recognition_tinyasr({}, { locale }),
    conversation: () => m.models_conversation({}, { locale }),
    wordAudio: () => m.models_group_word_audio({}, { locale }),
    listening: () => m.models_group_listening({}, { locale }),
  };
  const sizeNames = $derived({
    small: m.models_tier_small({}, { locale }),
    medium: m.models_tier_medium({}, { locale }),
    large: m.models_tier_large({}, { locale }),
  });
  const languageLabel = (language: Language) =>
    new Intl.DisplayNames([locale], { type: 'language' }).of(language) ?? language;
  const languageName = $derived(languageLabel(settings.lang));
  const mb = (value: number) => formatBytes(value * 1_000_000, settings.formatContext);

  // --- story voices ---------------------------------------------------------------------------
  // Every voice engine is a card like the conversation models. Picking one chooses it; its download
  // button only downloads, so several engines can download side by side without switching voice.
  const lang = $derived(settings.lang);
  const engine = $derived(activeEngine(lang));
  const voiceStatus = $derived(naturalReady(lang) ? 'ready' : (naturalState.status[lang] ?? 'idle'));
  const voicesSupported = $derived(typeof window !== 'undefined' && naturalSupported());
  const voiceGroups: Partial<Record<VoiceEngineId, StoredGroup>> = {
    natural: 'piper',
    recorded: 'piper',
    supertonic: 'supertonic',
    supertonic3: 'supertonic3',
    kokoro: 'kokoro',
    kitten: 'kitten',
    woof: 'woof',
  };
  // Engines that can speak the learning language on this device, plus the chosen one in any case.
  const voiceChoices = $derived.by(() => {
    // Re-run when the device check finishes, so engines that need WebGPU appear or disappear.
    void webgpu.result;
    return voiceEngineIds.filter(
      (id) =>
        id === settings.voiceQuality ||
        (speaksLanguage(id, lang) && (!voiceEngines[id].webgpu || deviceAbilities().webgpu)),
    );
  });
  // The easy choices stay in front; the extra styles sit folded under "More voices".
  const BASIC_VOICES: readonly VoiceEngineId[] = ['standard', 'natural', 'recorded'];
  const mainVoices = $derived(voiceChoices.filter((id) => BASIC_VOICES.includes(id)));
  const moreVoices = $derived(voiceChoices.filter((id) => !BASIC_VOICES.includes(id)));
  const chosenInMain = $derived(mainVoices.includes(settings.voiceQuality));
  const chosenInMore = $derived(moreVoices.includes(settings.voiceQuality));
  let moreVoicesOpen = $state(!BASIC_VOICES.includes(settings.voiceQuality));
  // Sizes for this device: an engine that runs on WebAssembly without WebGPU downloads its WASM build.
  const voiceDownloadMB = (id: VoiceEngineId) =>
    engineFootprint(id)?.megabytes ?? (voiceGroups[id] === 'piper' ? piperMegabytes(lang) : 0);
  function voiceHint(id: VoiceEngineId): string {
    const size = String(voiceDownloadMB(id));
    if (id === 'standard') return m.voice_quality_standard_hint({}, { locale });
    if (id === 'recorded') return m.voice_quality_recorded_hint({}, { locale });
    if (id === 'supertonic') return m.voice_quality_supertonic_hint({ size }, { locale });
    if (id === 'supertonic3') return m.voice_quality_supertonic3_hint({ size }, { locale });
    if (id === 'kokoro') return m.voice_quality_kokoro_hint({ size }, { locale });
    if (id === 'kitten') return m.voice_quality_kitten_hint({ size }, { locale });
    if (id === 'woof') return m.voice_quality_woof_hint({}, { locale });
    if (id === 'kartoffel') return m.voice_quality_kartoffel_hint({ size }, { locale });
    if (id === 'edge') return m.voice_quality_edge_hint({}, { locale });
    return m.voice_quality_natural_hint({ size }, { locale });
  }
  function voiceState(id: VoiceEngineId): 'downloading' | 'failed' | 'downloaded' | 'none' | 'builtin' {
    const group = voiceGroups[id];
    if (!group) return 'builtin';
    const download = voiceDownloads[id];
    if (download) return download.error ? 'failed' : 'downloading';
    const chosen = settings.voiceQuality === id && engine === id;
    if (chosen && voiceStatus === 'loading') return 'downloading';
    if (chosen && voiceStatus === 'failed') return 'failed';
    if ((chosen && voiceStatus === 'ready') || stored[group]) return 'downloaded';
    return 'none';
  }

  // Downloads one engine's voices for the learning language without choosing it.
  async function downloadVoice(id: VoiceEngineId) {
    const language = lang;
    if (!(await confirmDownload(voiceDownloadMB(id), engineNames[id]()))) return;
    const progress = () =>
      (id === activeEngine(language) ? naturalState.progress[language] : voiceDownloads[id]?.progress) ?? 0;
    void runJob(`voices|${id}|${language}`, engineNames[id](), '/settings', async (control) => {
      const report = window.setInterval(
        () => control.progress({ done: Math.round(progress() * 100), total: 100 }),
        500,
      );
      try {
        await downloadVoiceEngine(id, language);
      } finally {
        window.clearInterval(report);
      }
    }).finally(refresh);
  }
  // Choosing a voice only chooses it. A voice that is not on the device yet says so on its card
  // and offers its download there; until then the browser's voice reads.
  function chooseVoice(id: VoiceEngineId) {
    onvoicechange?.();
    settings.setVoiceQuality(id);
    // Already downloaded: load it now, so the first story does not wait.
    if (voiceGroups[id] && stored[voiceGroups[id]!]) void prepareNatural(lang).catch(() => undefined);
  }

  // --- conversation model -----------------------------------------------------------------------
  const device = $derived(localModel.device);
  // "No language model" is chosen when the learner turned both AI modes off. A chosen model that
  // is not downloaded yet stays chosen and says on its card that it still needs its download.
  const noLlm = $derived(prefersWithoutAi('conversation') && prefersWithoutAi('writing'));
  function chooseNoLlm(value: boolean) {
    setWithoutAi('conversation', value);
    setWithoutAi('writing', value);
  }
  const f16 = $derived(device?.f16 ?? true);
  function fits(model: ChatModel) {
    return likelyFits(model, f16, device?.deviceMemoryGB ?? null, device?.maxBufferMB ?? null);
  }
  function modelState(model: ChatModel): 'downloading' | 'failed' | 'loading' | 'loaded' | 'downloaded' | 'none' {
    const download = localModel.downloads[model.id];
    if (download) return download.failed ? 'failed' : 'downloading';
    if (localModel.status === 'loading' && settings.chatModel === model.id) return 'loading';
    if (localModel.loaded === model.id && localModel.status === 'ready') return 'loaded';
    return localModel.downloaded.includes(model.id) ? 'downloaded' : 'none';
  }
  const conversationChoices = $derived(
    chatModels.filter((model) => isRecommended(model, settings.lang) || settings.chatModel === model.id),
  );
  const chosenConversation = $derived(!noLlm && conversationChoices.some((model) => model.id === settings.chatModel));
  function pickModel(model: ChatModel) {
    chooseModel(model.id);
    chooseNoLlm(false);
  }
  // Downloads only (no GPU), so several can run side by side; the conversation loads the chosen one.
  // Downloading never chooses the model: picking its card does.
  async function downloadModel(model: ChatModel) {
    if (!(await confirmDownload(model.downloadMB, sizeNames[model.size]))) return;
    void downloadModelFiles(model.id).finally(refresh);
  }
  let confirmingModel = $state<string | null>(null);
  async function removeModel(model: ChatModel) {
    if (confirmingModel !== model.id) {
      confirmingModel = model.id;
      return;
    }
    confirmingModel = null;
    await deleteModel(model.id);
    await refresh();
  }

  // --- speech recognition ---------------------------------------------------------------------
  // The download size of the Bark model (encoder, decoder, joiner and tokens).
  const BARK_MB = 685;
  const barkAvailable = $derived(typeof window !== 'undefined' && barkSupported());
  let barkDownload = $state<{ progress: number; loaded: number; total: number; error?: string } | null>(null);
  function chooseRecognition(engine: RecognitionEngine) {
    settings.setRecognitionEngine(engine);
  }
  async function downloadBark() {
    if (!(await confirmDownload(BARK_MB, m.ai_recognition_bark({}, { locale })))) return;
    barkDownload = { progress: 0, loaded: 0, total: BARK_MB * 1e6 };
    try {
      await prepareBark((loaded, total) => {
        barkDownload = { progress: total ? loaded / total : 0, loaded, total };
      });
      barkDownload = null;
    } catch (error) {
      barkDownload = {
        progress: 0,
        loaded: 0,
        total: BARK_MB * 1e6,
        error: error instanceof Error ? error.message : String(error),
      };
    }
    await refresh();
  }

  // TinyASR covers every app language with one model pack per language group (~30-39 MB + VAD).
  const tinyAsrAvailable = $derived(typeof window !== 'undefined' && tinyAsrSupported());
  const tinyAsrModel = $derived(tinyAsrModelFor(lang));
  const tinyAsrBytes = $derived(tinyAsrDownloadBytes(tinyAsrModel));
  let tinyAsrDownload = $state<{
    language: Language;
    progress: number;
    loaded: number;
    total: number;
    error?: string;
  } | null>(null);
  let tinyAsrCached = $state<Partial<Record<Language, boolean>>>({});
  const tinyAsrCurrentCached = $derived(Boolean(tinyAsrCached[lang]));
  const cachedTinyAsrLanguages = $derived(TINYASR_LANGUAGES.filter((language) => Boolean(tinyAsrCached[language])));
  const tinyAsrStatus = $derived(tinyAsrDownload?.language === lang ? tinyAsrDownload : null);
  async function downloadTinyAsr() {
    const language = lang;
    const model = tinyAsrModelFor(language);
    const bytes = await tinyAsrMissingBytesCached(model).catch(() => tinyAsrDownloadBytes(model));
    if (bytes > 0 && !(await confirmDownload(bytes / 1_000_000, m.ai_recognition_tinyasr({}, { locale })))) return;
    tinyAsrDownload = { language, progress: 0, loaded: 0, total: bytes };
    try {
      await prepareTinyAsr(
        language,
        (loaded, total) => {
          if (tinyAsrDownload?.language === language)
            tinyAsrDownload = { language, progress: total ? loaded / total : 0, loaded, total };
        },
        { confirm: false },
      );
      if (tinyAsrDownload?.language === language) tinyAsrDownload = null;
    } catch (error) {
      if (tinyAsrDownload?.language === language) {
        tinyAsrDownload = {
          language,
          progress: 0,
          loaded: 0,
          total: bytes,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
    await refresh();
  }

  // --- stored data ------------------------------------------------------------------------------
  let sizes = $state<Partial<Record<StoredGroup, number>>>({});
  let stored = $state<Partial<Record<StoredGroup, boolean>>>({});
  let confirming = $state<StoredGroup | `tinyasr-lang:${Language}` | null>(null);
  let summary = $state({ usage: 0, quota: 0, persisted: false });

  async function refresh() {
    const entries = await Promise.all(
      storedGroupIds.map(
        async (group) =>
          [group, await groupStored(group).catch(() => false), await groupBytes(group).catch(() => 0)] as const,
      ),
    );
    stored = Object.fromEntries(entries.map(([group, has]) => [group, has]));
    sizes = Object.fromEntries(entries.map(([group, , bytes]) => [group, bytes]));
    const tinyAsrEntries = await Promise.all(
      TINYASR_LANGUAGES.map(
        async (language) =>
          [language, await tinyAsrPackCached(TINYASR_MODELS[language].file).catch(() => false)] as const,
      ),
    );
    tinyAsrCached = Object.fromEntries(tinyAsrEntries);
    summary = await storageSummary();
  }

  async function removeTinyAsrLanguage(language: Language) {
    const key = `tinyasr-lang:${language}` as const;
    if (confirming !== key) {
      confirming = key;
      return;
    }
    confirming = null;
    unloadTinyAsr();
    await deleteTinyAsrLanguage(language);
    await refresh();
  }

  async function remove(group: StoredGroup) {
    if (confirming !== group) {
      confirming = group;
      return;
    }
    confirming = null;
    // Stop whatever uses the files before they go, so nothing reads half-deleted data.
    if (
      group === 'piper' ||
      group === 'supertonic' ||
      group === 'supertonic3' ||
      group === 'kokoro' ||
      group === 'kitten'
    )
      unloadNaturalVoices();
    if (group === 'kokoro' || group === 'kitten') unloadStyleTts();
    if (group === 'bark') unloadBark();
    if (group === 'tinyasr') unloadTinyAsr();
    if (group === 'woof') unloadWoof();
    if (group === 'supertonic' || group === 'supertonic3') unloadSupertonic();
    if (group === 'conversation') unloadLocalModel();
    if (group === 'wordAudio') forgetWordAudio();
    await deleteGroup(group);
    await refresh();
  }

  async function keep() {
    await keepStoragePersistent();
    summary = await storageSummary();
  }

  onMount(() => {
    void checkLocalModel(true);
    void refresh();
  });

  // The model lists are radio groups: arrows walk them, Enter or Space picks (a pick may load a voice).
  function onModelRowKeydown(event: KeyboardEvent) {
    const row = (event.currentTarget as HTMLElement).closest('[role="radiogroup"]');
    if (!row) return;
    const radios = [...row.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    const next = radioStep(
      radios.indexOf(event.currentTarget as HTMLButtonElement),
      event.key,
      radios.length,
      document.documentElement.dir === 'rtl',
    );
    if (next === null) return;
    event.preventDefault();
    radios[next]?.focus();
  }
</script>

<div class="ai-stack">
  {#snippet voiceCard(id: VoiceEngineId, tabbable: boolean)}
    {@const state = voiceState(id)}
    {@const chosen = settings.voiceQuality === id}
    {@const group = voiceGroups[id]}
    <li class="model-card" class:chosen>
      <button
        type="button"
        class="model-pick"
        role="radio"
        aria-checked={chosen}
        tabindex={tabbable ? 0 : -1}
        onclick={() => chooseVoice(id)}
        onkeydown={onModelRowKeydown}
      >
        <span class="model-radio" aria-hidden="true"></span>
        <span class="model-text">
          <span class="model-name"
            >{engineNames[id]()}{#if id === 'edge'}<span class="model-online">{m.ai_online({}, { locale })}</span
              >{#if !settings.edgeKey.trim()}<span class="model-needs-key"
                  >{m.edge_key_missing_short({}, { locale })}</span
                >{/if}{/if}{#if id === 'standard'}<span class="model-default">{m.models_default({}, { locale })}</span
              >{/if}</span
          >
          <span class="model-about">{voiceHint(id)}</span>
        </span>
      </button>
      {#if group}
        <div class="model-foot">
          {#if state === 'downloading' && voiceDownloads[id]}
            {@const download = voiceDownloads[id]!}
            <DownloadProgress
              progress={download.progress}
              phase="download"
              bytesPerSecond={download.bytesPerSecond}
              detail={`${mb(download.downloaded)} / ${mb(download.total)}`}
            />
          {:else if state === 'downloading'}
            <DownloadProgress
              progress={naturalState.progress[lang] ?? 0}
              phase="download"
              bytesPerSecond={naturalState.bytesPerSecond[lang] ?? 0}
              detail={`${mb(naturalState.downloaded[lang] ?? 0)} / ${mb(naturalState.total[lang] ?? voiceDownloadMB(id))}`}
            />
          {:else if state === 'downloaded'}
            <span class="model-ok"
              ><IconCheck aria-hidden="true" />
              {chosen ? m.models_in_use({}, { locale }) : m.models_downloaded({}, { locale })}</span
            >
            <button
              type="button"
              class="btn-play btn-play-sm btn-play-soft"
              class:confirm={confirming === group}
              onclick={() => remove(group)}
              onblur={() => {
                if (confirming === group) confirming = null;
              }}
              ><IconDelete aria-hidden="true" />{confirming === group
                ? m.models_confirm({}, { locale })
                : m.models_delete({}, { locale })}</button
            >
          {:else}
            <span class="model-note" class:failed={state === 'failed'}>
              {#if state === 'failed'}<IconWarning aria-hidden="true" />
                {m.models_download_failed({}, { locale })}{@const error =
                  voiceDownloads[id]?.error ?? naturalState.error[lang]}{#if error}<span class="model-error"
                    >{error}</span
                  >{/if}
              {:else if chosen}{m.models_voice_fallback({}, { locale })}{:else}{m.models_voice_not_downloaded(
                  {},
                  { locale },
                )}{/if}
            </span>
            <button type="button" class="btn-play btn-play-sm btn-play-go" onclick={() => downloadVoice(id)}
              ><IconDownload aria-hidden="true" />{state === 'failed'
                ? m.models_retry({}, { locale })
                : m.models_voice_download({ size: mb(voiceDownloadMB(id)) }, { locale })}</button
            >
          {/if}
        </div>
      {/if}
    </li>
  {/snippet}

  <section class="panel-play ai-card ai-device">
    <WebGpuStatus />
  </section>

  <section class="panel-play ai-card" aria-labelledby="models-voices-heading">
    <h2 id="models-voices-heading" class="ai-heading">{m.ai_voices_title({}, { locale })}</h2>
    <p class="model-hint">{m.ai_voices_lead({}, { locale })}</p>
    <p class="model-hint model-download-note">{m.ai_voices_download_note({}, { locale })}</p>

    {#if voicesSupported}
      <ul class="model-list" role="radiogroup" aria-labelledby="models-voices-heading">
        {#each mainVoices as id, index (id)}
          {@const chosen = settings.voiceQuality === id}
          {@render voiceCard(id, chosen || (!chosenInMain && index === 0))}
        {/each}
      </ul>
      {#if moreVoices.length > 0}
        <details class="voice-more" bind:open={moreVoicesOpen}>
          <summary>{m.ai_voices_more({}, { locale })}</summary>
          <p class="model-hint">{m.ai_voices_more_hint({}, { locale })}</p>
          <ul class="model-list" role="radiogroup" aria-label={m.ai_voices_more({}, { locale })}>
            {#each moreVoices as id, index (id)}
              {@const chosen = settings.voiceQuality === id}
              {@render voiceCard(id, chosen || (!chosenInMore && index === 0))}
            {/each}
          </ul>
        </details>
      {/if}
      {@render voiceOptions?.()}
    {:else}
      {@render voiceOptions?.()}
    {/if}
  </section>

  <section class="panel-play ai-card" aria-labelledby="models-recognition-heading">
    <h2 id="models-recognition-heading" class="ai-heading">{m.ai_recognition_title({}, { locale })}</h2>
    <p class="model-hint">{m.ai_recognition_lead({}, { locale })}</p>
    <ul class="model-list" role="radiogroup" aria-labelledby="models-recognition-heading">
      <li class="model-card" class:chosen={settings.recognitionEngine === 'browser'}>
        <button
          type="button"
          class="model-pick"
          role="radio"
          aria-checked={settings.recognitionEngine === 'browser'}
          tabindex={settings.recognitionEngine === 'browser' ? 0 : -1}
          onclick={() => chooseRecognition('browser')}
          onkeydown={onModelRowKeydown}
        >
          <span class="model-radio" aria-hidden="true"></span>
          <span class="model-text">
            <span class="model-name"
              >{m.ai_recognition_browser({}, { locale })}<span class="model-default"
                >{m.models_default({}, { locale })}</span
              ></span
            >
            <span class="model-about">{m.ai_recognition_browser_hint({}, { locale })}</span>
          </span>
        </button>
      </li>
      {#if barkAvailable}
        <li class="model-card" class:chosen={settings.recognitionEngine === 'bark'}>
          <button
            type="button"
            class="model-pick"
            role="radio"
            aria-checked={settings.recognitionEngine === 'bark'}
            tabindex={settings.recognitionEngine === 'bark' ? 0 : -1}
            onclick={() => chooseRecognition('bark')}
            onkeydown={onModelRowKeydown}
          >
            <span class="model-radio" aria-hidden="true"></span>
            <span class="model-text">
              <span class="model-name">{m.ai_recognition_bark({}, { locale })}</span>
              <span class="model-facts">{[mb(BARK_MB), m.ai_on_device({}, { locale })].join(' · ')}</span>
              <span class="model-about">{m.ai_recognition_bark_hint({}, { locale })}</span>
            </span>
          </button>
          <div class="model-foot">
            {#if barkDownload && !barkDownload.error}
              <DownloadProgress
                progress={barkDownload.progress}
                phase="download"
                detail={`${mb(barkDownload.loaded / 1e6)} / ${mb(barkDownload.total / 1e6)}`}
              />
            {:else if stored.bark}
              <span class="model-ok"
                ><IconCheck aria-hidden="true" />
                {settings.recognitionEngine === 'bark'
                  ? m.models_in_use({}, { locale })
                  : m.models_downloaded({}, { locale })}</span
              >
              <button
                type="button"
                class="btn-play btn-play-sm btn-play-soft"
                class:confirm={confirming === 'bark'}
                onclick={() => remove('bark')}
                onblur={() => {
                  if (confirming === 'bark') confirming = null;
                }}
                ><IconDelete aria-hidden="true" />{confirming === 'bark'
                  ? m.models_confirm({}, { locale })
                  : m.models_delete({}, { locale })}</button
              >
            {:else}
              <span class="model-note" class:failed={Boolean(barkDownload?.error)}>
                {#if barkDownload?.error}<IconWarning aria-hidden="true" />
                  {m.models_download_failed({}, { locale })}<span class="model-error">{barkDownload.error}</span>
                {:else}{m.models_not_downloaded({}, { locale })}{/if}
              </span>
              <button type="button" class="btn-play btn-play-sm btn-play-go" onclick={downloadBark}
                ><IconDownload aria-hidden="true" />{barkDownload?.error
                  ? m.models_retry({}, { locale })
                  : m.models_download({}, { locale })}</button
              >
            {/if}
          </div>
        </li>
      {/if}
      {#if tinyAsrAvailable}
        <li class="model-card" class:chosen={settings.recognitionEngine === 'tinyasr'}>
          <button
            type="button"
            class="model-pick"
            role="radio"
            aria-checked={settings.recognitionEngine === 'tinyasr'}
            tabindex={settings.recognitionEngine === 'tinyasr' ? 0 : -1}
            onclick={() => chooseRecognition('tinyasr')}
            onkeydown={onModelRowKeydown}
          >
            <span class="model-radio" aria-hidden="true"></span>
            <span class="model-text">
              <span class="model-name">{m.ai_recognition_tinyasr({}, { locale })}</span>
              <span class="model-facts"
                >{[
                  languageName,
                  formatBytes(tinyAsrBytes, settings.formatContext),
                  m.ai_on_device({}, { locale }),
                ].join(' · ')}</span
              >
              <span class="model-about">{m.ai_recognition_tinyasr_hint({}, { locale })}</span>
            </span>
          </button>
          <div class="model-foot">
            {#if tinyAsrStatus && !tinyAsrStatus.error}
              <DownloadProgress
                progress={tinyAsrStatus.progress}
                phase="download"
                detail={`${formatBytes(tinyAsrStatus.loaded, settings.formatContext)} / ${formatBytes(tinyAsrStatus.total, settings.formatContext)}`}
              />
            {:else if tinyAsrCurrentCached}
              <span class="model-ok"
                ><IconCheck aria-hidden="true" />
                {settings.recognitionEngine === 'tinyasr'
                  ? m.models_in_use({}, { locale })
                  : m.models_downloaded({}, { locale })}</span
              >
              <button
                type="button"
                class="btn-play btn-play-sm btn-play-soft"
                class:confirm={confirming === `tinyasr-lang:${lang}`}
                onclick={() => removeTinyAsrLanguage(lang)}
                onblur={() => {
                  if (confirming === `tinyasr-lang:${lang}`) confirming = null;
                }}
                ><IconDelete aria-hidden="true" />{confirming === `tinyasr-lang:${lang}`
                  ? m.models_confirm({}, { locale })
                  : m.models_delete_language({}, { locale })}</button
              >
            {:else}
              <span class="model-note" class:failed={Boolean(tinyAsrStatus?.error)}>
                {#if tinyAsrStatus?.error}<IconWarning aria-hidden="true" />
                  {m.models_download_failed({}, { locale })}<span class="model-error">{tinyAsrStatus.error}</span>
                {:else}{m.models_not_downloaded({}, { locale })}{/if}
              </span>
              <button type="button" class="btn-play btn-play-sm btn-play-go" onclick={downloadTinyAsr}
                ><IconDownload aria-hidden="true" />{tinyAsrStatus?.error
                  ? m.models_retry({}, { locale })
                  : m.models_download({}, { locale })}</button
              >
            {/if}
          </div>
          {#if cachedTinyAsrLanguages.some((language) => language !== lang)}
            <ul class="tinyasr-pack-list" aria-label={m.models_downloads({}, { locale })}>
              {#each cachedTinyAsrLanguages.filter((language) => language !== lang) as language (language)}
                <li class="tinyasr-pack">
                  <span>{languageLabel(language)}</span>
                  <button
                    type="button"
                    class="btn-play btn-play-sm btn-play-soft"
                    class:confirm={confirming === `tinyasr-lang:${language}`}
                    onclick={() => removeTinyAsrLanguage(language)}
                    onblur={() => {
                      if (confirming === `tinyasr-lang:${language}`) confirming = null;
                    }}
                    ><IconDelete aria-hidden="true" />{confirming === `tinyasr-lang:${language}`
                      ? m.models_confirm({}, { locale })
                      : m.models_delete_language({}, { locale })}</button
                  >
                </li>
              {/each}
            </ul>
          {/if}
        </li>
      {/if}
    </ul>
  </section>

  <section class="panel-play ai-card" aria-labelledby="models-conversation-heading">
    <h2 id="models-conversation-heading" class="ai-heading">
      {m.ai_chat_title({}, { locale })}<span class="ai-badge">{m.ai_on_device({}, { locale })}</span>
    </h2>
    <p class="model-hint">{m.ai_chat_lead({}, { locale })}</p>
    {#if localModel.status === 'unsupported' || (localModel.provider === 'cloud' && !localModel.device)}
      <p class="model-empty">{m.models_unsupported({}, { locale })}</p>
    {:else}
      <ul class="model-list" role="radiogroup" aria-labelledby="models-conversation-heading">
        <!-- The default: conversation and writing feedback without a language model (scripted, rule-based). -->
        <li class="model-card" class:chosen={noLlm}>
          <button
            type="button"
            class="model-pick"
            role="radio"
            aria-checked={noLlm}
            tabindex={noLlm ? 0 : -1}
            onclick={() => chooseNoLlm(true)}
            onkeydown={onModelRowKeydown}
          >
            <span class="model-radio" aria-hidden="true"></span>
            <span class="model-text">
              <span class="model-name"
                >{m.models_no_llm({}, { locale })}<span class="model-default">{m.models_default({}, { locale })}</span
                ></span
              >
              <span class="model-about">{m.models_no_llm_hint({}, { locale })}</span>
            </span>
          </button>
        </li>
        {#each conversationChoices as model (model.id)}
          {@const state = modelState(model)}
          {@const chosen = !noLlm && settings.chatModel === model.id}
          <li class="model-card" class:chosen>
            <button
              type="button"
              class="model-pick"
              role="radio"
              aria-checked={chosen}
              tabindex={chosen ? 0 : !chosenConversation && model.id === conversationChoices[0]?.id ? 0 : -1}
              onclick={() => pickModel(model)}
              onkeydown={onModelRowKeydown}
            >
              <span class="model-radio" aria-hidden="true"></span>
              <span class="model-text">
                <span class="model-name"
                  >{sizeNames[model.size]}{#if isRecommended(model, settings.lang)}<span
                      class="model-best"
                      title={m.models_best_for({ language: languageName }, { locale })}
                      ><IconStar aria-hidden="true" /> {m.models_best_for({ language: languageName }, { locale })}</span
                    >{/if}</span
                >
                <span class="model-facts">{mb(model.downloadMB)}</span>
                {#if !fits(model)}<span class="model-warn"
                    ><IconWarning aria-hidden="true" /> {m.models_may_not_fit({}, { locale })}</span
                  >{/if}
              </span>
            </button>
            <div class="model-foot">
              {#if state === 'downloading'}
                {@const download = localModel.downloads[model.id]!}
                <DownloadProgress
                  progress={download.progress}
                  phase="download"
                  bytesPerSecond={download.bytesPerSecond}
                  detail={download.downloadedMB !== undefined
                    ? `${mb(download.downloadedMB)} / ${mb(download.totalMB ?? model.downloadMB)}`
                    : mb(model.downloadMB)}
                />
                <button
                  type="button"
                  class="btn-play btn-play-sm btn-play-soft"
                  onclick={() => cancelModelDownload(model.id)}
                  ><IconClose aria-hidden="true" />{m.models_cancel({}, { locale })}</button
                >
              {:else if state === 'loading'}
                {@const download = localModel.downloads[model.id]}
                <DownloadProgress
                  progress={localModel.progress}
                  phase={loadingPhase(localModel.text, Boolean(download))}
                  bytesPerSecond={download ? localModel.bytesPerSecond : 0}
                  detail={download?.downloadedMB !== undefined
                    ? `${mb(download.downloadedMB)} / ${mb(download.totalMB ?? model.downloadMB)}`
                    : ''}
                />
              {:else if state === 'loaded' || state === 'downloaded'}
                <span class="model-ok"
                  ><IconCheck aria-hidden="true" />{state === 'loaded'
                    ? m.models_in_use({}, { locale })
                    : m.models_downloaded({}, { locale })}</span
                >
                <button
                  type="button"
                  class="btn-play btn-play-sm btn-play-soft"
                  class:confirm={confirmingModel === model.id}
                  onclick={() => removeModel(model)}
                  onblur={() => {
                    if (confirmingModel === model.id) confirmingModel = null;
                  }}
                  ><IconDelete aria-hidden="true" />{confirmingModel === model.id
                    ? m.models_confirm({}, { locale })
                    : m.models_delete({}, { locale })}</button
                >
              {:else}
                <span class="model-note" class:failed={state === 'failed'}>
                  {#if state === 'failed'}<IconWarning aria-hidden="true" /> {m.models_download_failed({}, { locale })}
                  {:else if chosen}{m.models_llm_fallback({}, { locale })}{:else}{m.models_not_downloaded(
                      {},
                      { locale },
                    )}{/if}
                </span>
                <button type="button" class="btn-play btn-play-sm btn-play-go" onclick={() => downloadModel(model)}
                  ><IconDownload aria-hidden="true" />{state === 'failed'
                    ? m.models_retry({}, { locale })
                    : m.models_download_size({ size: mb(model.downloadMB) }, { locale })}</button
                >
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <section class="panel-play ai-card" aria-labelledby="ai-cloud-heading">
    <h2 id="ai-cloud-heading" class="ai-heading">
      {m.ai_cloud_title({}, { locale })}<span class="ai-badge cloud">{m.ai_cloud({}, { locale })}</span>
    </h2>
    <p class="model-hint">{m.ai_cloud_lead({}, { locale })}</p>
    <details class="advanced-details">
      <summary>{m.ai_cloud_open({}, { locale })}</summary>
      <div class="advanced-body"><CloudModelSettings /></div>
    </details>
  </section>

  <section class="panel-play ai-card" aria-labelledby="ai-space-heading">
    <h2 id="ai-space-heading" class="ai-heading">{m.ai_space_title({}, { locale })}</h2>
    {#if storedGroupIds.some((group) => stored[group])}
      <ul class="model-stored">
        {#each storedGroupIds.filter((group) => stored[group]) as group (group)}
          <li>
            <span>{groupNames[group]()}</span>
            <span class="model-size">{sizes[group] ? formatBytes(sizes[group]!, settings.formatContext) : ''}</span>
            <button
              type="button"
              class="btn-play btn-play-sm btn-play-soft"
              class:confirm={confirming === group}
              onclick={() => remove(group)}
              onblur={() => {
                if (confirming === group) confirming = null;
              }}
            >
              <IconDelete aria-hidden="true" />{confirming === group
                ? m.models_confirm({}, { locale })
                : m.models_delete({}, { locale })}
            </button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="model-empty">{m.models_empty({}, { locale })}</p>
    {/if}

    <div class="model-summary">
      <span>
        {#if summary.quota}{m.models_usage(
            {
              used: formatBytes(summary.usage, settings.formatContext),
              quota: formatBytes(summary.quota, settings.formatContext),
            },
            { locale },
          )}{/if}
      </span>
      {#if summary.persisted}
        <span class="model-ok"><IconShield aria-hidden="true" /> {m.models_persisted({}, { locale })}</span>
      {:else}
        <button type="button" class="btn-play btn-play-sm btn-play-soft" onclick={keep}
          ><IconShield aria-hidden="true" />{m.models_persist({}, { locale })}</button
        >
      {/if}
    </div>

    <p class="model-hint">{m.models_parallel_hint({}, { locale })}</p>
  </section>
</div>

<style>
  .ai-stack {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.85rem;
    align-items: start;
  }
  @media (min-width: 1100px) {
    .ai-stack {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .ai-device {
      grid-column: 1 / -1;
    }
  }
  .ai-card {
    padding: 0.8rem 0.9rem 0.9rem;
  }
  .ai-card h2.ai-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    margin: 0.2rem 0 0.35rem;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    opacity: 0.65;
  }
  .ai-card h2.ai-heading:first-child {
    margin-top: 0;
  }
  .ai-badge {
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: rgba(52, 130, 77, 0.15);
    color: #2f6f45;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0;
    text-transform: none;
    opacity: 1;
  }
  .ai-badge.cloud {
    background: rgba(75, 120, 194, 0.16);
    color: #33557f;
  }
  :global(html.dark) .ai-badge {
    background: rgba(52, 130, 77, 0.3);
    color: #b6e3c4;
  }
  :global(html.dark) .ai-badge.cloud {
    background: rgba(120, 165, 230, 0.22);
    color: #cfe2ff;
  }
  .model-error {
    flex-basis: 100%;
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.35;
    opacity: 0.75;
    overflow-wrap: anywhere;
  }
  /* One line of description per card; the chosen card shows all of it. */
  .model-about {
    font-size: 0.84rem;
    font-weight: 600;
    line-height: 1.4;
    opacity: 0.7;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    line-clamp: 1;
    overflow: hidden;
  }
  .chosen .model-about {
    -webkit-line-clamp: unset;
    line-clamp: unset;
  }
  .model-hint {
    margin: 0 0 0.2rem;
    font-size: 0.875rem;
    font-weight: 700;
    opacity: 0.65;
    line-height: 1.35;
  }
  .model-download-note {
    margin: 0.15rem 0 0.35rem;
    padding: 0.35rem 0.55rem;
    border-radius: 0.55rem;
    background: color-mix(in srgb, currentColor 5%, transparent);
  }
  .voice-more,
  .advanced-details {
    margin-top: 0.55rem;
    padding-top: 0.45rem;
    border-top: 1px dashed color-mix(in srgb, currentColor 16%, transparent);
  }
  .voice-more summary,
  .advanced-details summary {
    display: inline-flex;
    align-items: center;
    min-height: 2.5rem;
    padding-inline: 0.15rem;
    color: color-mix(in srgb, currentColor 82%, transparent);
    font-size: 0.9rem;
    font-weight: 900;
    cursor: pointer;
  }
  .voice-more summary:focus-visible,
  .advanced-details summary:focus-visible {
    outline: 2px dashed #e6a527;
    outline-offset: 2px;
    border-radius: 0.4rem;
  }
  .voice-more .model-hint {
    margin-bottom: 0.4rem;
  }
  .advanced-body {
    margin-top: 0.35rem;
  }
  .model-facts {
    font-size: 0.875rem;
    font-weight: 700;
    opacity: 0.7;
    font-variant-numeric: tabular-nums;
  }
  .model-ok {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: #34824d;
    opacity: 1 !important;
    font-size: 0.875rem;
    font-weight: 800;
  }
  .model-ok :global(svg),
  .model-warn :global(svg),
  .model-best :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
    flex: none;
  }
  .model-warn {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: #b5762a;
    font-size: 0.875rem;
    font-weight: 800;
  }
  .model-list {
    display: grid;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* A card is two parts: the choice (a radio with name, facts and what it is) and, for anything that
     downloads, a foot with its state on one side and the one action that fits it on the other. */
  .model-card {
    display: grid;
    border: 2px solid color-mix(in srgb, currentColor 18%, transparent);
    border-radius: 14px;
    overflow: hidden;
    transition:
      border-color 0.2s ease,
      background 0.2s ease;
  }
  .model-card.chosen {
    border-color: #34824d;
    background: color-mix(in srgb, #34824d 8%, transparent);
  }
  .model-pick {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    min-width: 0;
    padding: 0.6rem 0.7rem;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .model-pick:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: -3px;
  }
  .model-pick:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .model-text {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 0.2rem;
  }
  .model-radio {
    flex: none;
    width: 1.15rem;
    height: 1.15rem;
    margin-top: 0.1rem;
    border: 2px solid color-mix(in srgb, currentColor 45%, transparent);
    border-radius: 50%;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }
  .chosen .model-radio {
    border-color: #34824d;
    box-shadow:
      inset 0 0 0 3px var(--surface, #fffdf7),
      inset 0 0 0 1rem #34824d;
  }
  .model-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem 0.7rem;
    padding: 0.45rem 0.7rem 0.55rem;
    border-top: 1.5px dashed color-mix(in srgb, currentColor 16%, transparent);
  }
  .model-foot > :global(:first-child) {
    flex: 1 1 9rem;
    min-width: 0;
  }
  .model-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.35;
    opacity: 0.75;
  }
  .model-note.failed {
    color: #b5762a;
    opacity: 1;
  }
  .model-note :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
    flex: none;
  }
  .model-state {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem 0.6rem;
  }
  .model-name {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.95rem;
    font-weight: 900;
  }
  .model-default {
    display: inline-flex;
    align-items: center;
    margin-inline-start: 0.35rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: rgba(52, 130, 77, 0.15);
    color: #2f6f45;
    font-size: 0.8125rem;
    font-weight: 900;
    vertical-align: middle;
  }
  .model-online {
    display: inline-flex;
    align-items: center;
    margin-inline-start: 0.35rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: rgba(75, 120, 194, 0.16);
    color: #33557f;
    font-size: 0.8125rem;
    font-weight: 900;
    vertical-align: middle;
  }
  .model-needs-key {
    display: inline-flex;
    align-items: center;
    margin-inline-start: 0.35rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: rgba(181, 68, 66, 0.14);
    color: #9b3d3b;
    font-size: 0.8125rem;
    font-weight: 900;
    vertical-align: middle;
  }
  :global(html.dark) .model-needs-key {
    background: rgba(240, 120, 120, 0.2);
    color: #ffc9c9;
  }
  :global(html.dark) .model-online {
    background: rgba(120, 165, 230, 0.22);
    color: #cfe2ff;
  }
  :global(html.dark) .model-default {
    background: rgba(52, 130, 77, 0.3);
    color: #b6e3c4;
  }
  .model-best {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: #fbe6b5;
    color: #7a4a12;
    font-size: 0.8125rem;
    font-weight: 900;
  }
  .model-stored {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .model-stored li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.6rem;
    font-size: 0.9rem;
    font-weight: 800;
  }
  .model-stored li > span:first-child {
    flex: 1 1 8rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .model-size {
    opacity: 0.6;
    font-variant-numeric: tabular-nums;
  }
  .ai-card .confirm {
    border-color: #b54442;
    color: #b54442;
  }
  .model-empty {
    margin: 0;
    font-size: 0.9rem;
    opacity: 0.65;
  }
  .model-summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 0.9rem;
    font-size: 0.875rem;
    font-weight: 700;
    opacity: 0.85;
  }
  .ai-card :global(.btn-play svg) {
    width: 0.95rem;
    height: 0.95rem;
  }
  :global(html.dark) .model-best {
    background: #e6a527;
    color: #172a45;
  }
  :global(html.dark) .model-ok {
    color: #86efac;
  }
  :global(html.dark) .model-warn {
    color: #fcd34d;
  }

  .tinyasr-pack-list {
    display: grid;
    gap: 0.4rem;
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
  }
  .tinyasr-pack {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
</style>
