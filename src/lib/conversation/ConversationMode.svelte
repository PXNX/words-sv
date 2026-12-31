<!--
  The conversation mode: the learner talks out loud with a member of the story cast, met in one of
  their stories, while an on-device model (localModel.svelte.ts) plays the character. Without the
  model (no WebGPU, not downloaded, still downloading, failed) or when the learner picks "without
  AI", the character follows a scripted dialogue instead (scripted.ts), with reply suggestions to
  tap. Every round brings someone new and five words of the learner's level (from the settings) to
  use. Speech in is the browser's recogniser (on the device where it can), speech out the voices
  chosen in the settings (naturalVoices.svelte.ts), and every line can be heard again from the
  transcript.
-->
<script lang="ts">
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { num } from '#lib/format/num.svelte.js';
  import { onMount, tick } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { articleFor, loadLevel, wordMetadata } from '#lib/data/vocabulary.js';
  import { pronounceable } from '#lib/story/speech.js';
  import {
    naturalReady,
    naturalSupported,
    playNatural,
    prepareNatural,
    synthesizeNatural,
  } from '#lib/story/naturalVoices.svelte.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { CharacterId, Mood } from '#lib/story/stories.js';
  import { characterNames } from '#lib/story/storyKit.js';
  import { unlockCosmetic } from '#lib/profile/cosmetics.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import DownloadProgress from '#lib/offline/DownloadProgress.svelte';
  import ModelStatus from '#lib/offline/ModelStatus.svelte';
  import { confirmDownload } from '#lib/offline/downloadConsent.svelte.js';
  import { loadingPhase } from '#lib/offline/progressPhase.js';
  import { voiceEngines } from '#lib/voice/engines.js';
  import {
    chatMessages,
    cleanReply,
    LEVEL_WORD_SAMPLE,
    pickTargetWords,
    usedWords,
    type Turn,
  } from './conversation.js';
  import { partnerFor, pickPartner, talkableCast, type Partner } from './partners.js';
  import SpeechModelProgress from '#lib/voice/SpeechModelProgress.svelte';
  import {
    createRecognizer,
    recognitionErrorMessage,
    recognitionSupported as canRecognize,
    type Recognition,
  } from '#lib/voice/speechRecognition.js';
  import { storiesFor } from '#lib/story/storyPacks.svelte.js';
  import {
    activeModelLabel,
    checkLocalModel,
    chosenModel,
    generateReply,
    interruptReply,
    loadLocalModel,
    localModel,
    modelGpuMB,
  } from './localModel.svelte.js';
  import { cloud, setCloudMode } from './cloudModel.svelte.js';
  import { isUsageLimitError } from './openRouter.js';
  import { aiAvailable, usesAi } from './aiChoice.svelte.js';
  import {
    conversationAudio,
    setConversationAudio,
    CONVERSATION_AUDIO_MODES,
    type ConversationAudio,
  } from './conversationAudio.svelte.js';
  import AiSwitch from './AiSwitch.svelte';
  import {
    choicesOpen,
    replyChoices,
    respond,
    startScript,
    type ScriptState,
    type ScriptTurn,
    type ScriptWord,
    type Verdict,
  } from './scripted.js';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import IconSend from '~icons/material-symbols/send-rounded';
  import IconCasino from '~icons/material-symbols/casino-rounded';
  import IconKeyboard from '~icons/material-symbols/keyboard-rounded';
  import IconHandsFree from '~icons/material-symbols/all-inclusive-rounded';
  import IconStar from '~icons/material-symbols/star-rounded';
  import IconLock from '~icons/material-symbols/lock-rounded';

  type Availability = 'available' | 'downloadable' | 'downloading' | 'unavailable';
  type RecognitionCtor = (new () => Recognition) & {
    available?: (options: { langs: string[]; processLocally: boolean }) => Promise<Availability>;
    install?: (options: { langs: string[]; processLocally: boolean }) => Promise<boolean>;
  };

  type Phase = 'setup' | 'thinking' | 'speaking' | 'listening' | 'waiting';

  const locale = $derived(settings.interfaceLocale);
  const labels = $derived({
    title: m.conversation_title({}, { locale }),
    intro: m.conversation_intro({}, { locale }),
    privacy: m.conversation_privacy({}, { locale }),
    meet: m.conversation_meet({}, { locale }),
    fromStory: (title: string) => m.conversation_from_story({ title }, { locale }),
    download: m.conversation_download({ mb: String(chosenModel().downloadMB) }, { locale }),
    model: (name: string) => m.conversation_model({ name }, { locale }),
    changeModel: m.conversation_change_model({}, { locale }),
    start: m.conversation_start({}, { locale }),
    loading: m.conversation_loading({}, { locale }),
    unsupported: m.conversation_unsupported({}, { locale }),
    failed: m.conversation_failed({}, { locale }),
    replyCloud: m.conversation_reply_cloud({}, { locale }),
    replyDevice: m.conversation_reply_device({}, { locale }),
    retry: m.conversation_retry({}, { locale }),
    useDevice: m.conversation_use_device({}, { locale }),
    words: m.conversation_words({}, { locale }),
    wordsUsed: (count: number, total: number) =>
      m.conversation_words_used({ count: num(count), total: num(total) }, { locale }),
    listening: m.conversation_listening({}, { locale }),
    thinking: (name: string) => m.conversation_thinking({ name }, { locale }),
    speaking: (name: string) => m.conversation_speaking({ name }, { locale }),
    tapToTalk: m.conversation_tap_to_talk({}, { locale }),
    stop: m.conversation_stop({}, { locale }),
    typePlaceholder: m.conversation_type_placeholder({}, { locale }),
    type: m.conversation_type({}, { locale }),
    send: m.conversation_send({}, { locale }),
    replay: m.conversation_replay({}, { locale }),
    newPartner: m.conversation_new_partner({}, { locale }),
    handsFree: m.conversation_hands_free({}, { locale }),
    audioMode: m.conversation_audio_mode({}, { locale }),
    audioText: m.conversation_audio_text({}, { locale }),
    audioVoice: m.conversation_audio_voice({}, { locale }),
    audioDuplex: m.conversation_audio_duplex({}, { locale }),
    bargeIn: m.conversation_barge_in({}, { locale }),
    choosePartner: m.conversation_choose_partner({}, { locale }),
    you: m.conversation_you({}, { locale }),
    noRecognition: m.conversation_no_recognition({}, { locale }),
    cloudRecognition: m.conversation_cloud_recognition({}, { locale }),
    scriptedNote: m.conversation_scripted_note({}, { locale }),
    scriptedLoading: m.conversation_scripted_loading({}, { locale }),
    choices: m.conversation_choices({}, { locale }),
    showChoices: m.conversation_show_choices({}, { locale }),
    next: m.conversation_next({}, { locale }),
    withoutAi: m.engine_without_ai({}, { locale }),
  });

  let partner = $state<Partner | null>(null);
  let targetWords = $state<string[]>([]);
  let levelWords: string[] = [];
  let turns = $state<Turn[]>([]);
  let phase = $state<Phase>('setup');
  let draftReply = $state('');
  let liveHeard = $state('');
  let typed = $state('');
  let typing = $state(false);
  // How this conversation speaks and listens: text, voice, or audio to audio (the duplex loop).
  let audioMode = $state<ConversationAudio>(conversationAudio());
  // The hands-free mic follows the audio mode: text never opens it on its own.
  let handsFree = $state(conversationAudio() !== 'text');
  let playingTurn = $state<number | null>(null);
  // A short burst of joy on the partner's face when the learner uses one of the words.
  let cheer = $state(false);
  let recognitionCtor: RecognitionCtor | null = null;
  let recognitionSupported = $state(false);
  let recognitionError = $state('');
  // Chrome can recognise speech on the device; elsewhere the browser's recogniser may use a server.
  // null until asked: the probe binds the browser's speech service, so it waits for real use.
  let recognitionLocal = $state<boolean | null>(null);
  let recognition: Recognition | null = null;
  let voices: SpeechSynthesisVoice[] = [];
  let transcriptEnd = $state<HTMLElement | null>(null);
  // Bumped whenever audio is stopped, so a clip that finishes loading late does not start playing.
  let audioToken = 0;
  let stopClip: () => void = () => {};
  let roundToken = 0;
  // Without AI: the round's scripted dialogue (scripted.ts), and how the last answer went.
  let scripted = $state(false);
  // Why the partner's last reply failed; the note offers what can fix it.
  let replyError = $state<'' | 'limit' | 'cloud' | 'device'>('');
  let script = $state<ScriptState | null>(null);
  let lastVerdict = $state<Verdict | null>(null);
  let showChoices = $state(false);

  const lang = $derived(settings.lang);
  // Always the level from the settings: the conversation practises what the learner is learning.
  const level = $derived(settings.vocabularyLevel);
  const used = $derived(usedWords(turns, targetWords, spellingOf, lang));
  // Each target word the learner used in the conversation is a correct answer in the learning log.
  const logged = new Set<string>();
  $effect(() => {
    for (const word of used) {
      if (logged.has(word)) continue;
      logged.add(word);
      logAnswer(lang, 'conversation', word, true, { level });
    }
  });
  const partnerMood = $derived<Mood>(
    cheer
      ? 'laughing'
      : phase === 'speaking'
        ? lastVerdict === 'retry'
          ? 'curious'
          : 'happy'
        : phase === 'listening'
          ? 'curious'
          : phase === 'thinking'
            ? 'sleepy'
            : 'neutral',
  );
  // Whether the next round runs with the model: it is there and not switched off.
  const withAi = $derived(usesAi('conversation'));
  const scriptDone = $derived(scripted && Boolean(script?.done));
  const choices = $derived(scripted && script ? replyChoices(script) : []);
  const choicesShown = $derived(script ? choicesOpen(script) || showChoices : false);

  // Every word the learner uses gets a cheer; all of them earn the conversation reward.
  let cheeredFor = 0;
  $effect(() => {
    const count = used.length;
    if (count <= cheeredFor) {
      cheeredFor = count;
      return;
    }
    cheeredFor = count;
    cheer = true;
    haptic('success');
    const timer = window.setTimeout(() => (cheer = false), 1400);
    if (targetWords.length > 0 && count === targetWords.length) unlockCosmetic('conversation');
    return () => window.clearTimeout(timer);
  });

  function spellingOf(word: string) {
    return wordMetadata[lang][word]?.spelling ?? word;
  }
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
      )[lang] ?? lang
    );
  }
  // Only voices rendered on the device: the Edge setting uses Microsoft's service (see voice/engines.ts).
  function naturalVoiceUsable() {
    return settings.clipVoices && voiceEngines[settings.voiceQuality].onDevice && naturalSupported();
  }

  async function scrollToEnd() {
    await tick();
    transcriptEnd?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function stopAudio() {
    audioToken += 1;
    stopClip();
    stopClip = () => {};
    playingTurn = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  /** Speaks `text` in the partner's voice; resolves when it is over (or was stopped). */
  async function speak(text: string, turnIndex: number | null, rate = 1): Promise<void> {
    stopAudio();
    const token = audioToken;
    playingTurn = turnIndex;
    const voice = partner?.id ?? 'lilith';
    if (naturalVoiceUsable()) {
      await prepareNatural(lang);
      if (token !== audioToken) return;
      if (naturalReady(lang)) {
        const clip = await synthesizeNatural(
          pronounceable(text, lang).text,
          voice,
          'neutral',
          [voice],
          lang,
          rate,
        ).catch(() => null);
        if (token !== audioToken) return;
        if (clip) {
          const playing = playNatural(clip);
          stopClip = playing.stop;
          await Promise.race([
            playing.done,
            new Promise<void>((resolve) => window.setTimeout(resolve, playing.seconds * 1000 + 800)),
          ]);
          if (token === audioToken) playingTurn = null;
          return;
        }
      }
    }
    if (!('speechSynthesis' in window)) {
      playingTurn = null;
      return;
    }
    await new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLocale();
      utterance.rate = rate * 0.95;
      utterance.voice =
        voices.find((entry) => entry.lang.toLowerCase().startsWith(lang) && entry.localService) ??
        voices.find((entry) => entry.lang.toLowerCase().startsWith(lang)) ??
        null;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
    if (token === audioToken) playingTurn = null;
  }

  function chooseAudioMode(next: ConversationAudio) {
    audioMode = next;
    setConversationAudio(next);
    handsFree = next !== 'text';
    if (next === 'text') stopListening();
  }

  function replay(index: number) {
    stopListening();
    const turn = turns[index];
    if (!turn) return;
    // Replaying while the partner still speaks takes over: the pending reply must not reopen the mic.
    if (phase === 'speaking') phase = 'waiting';
    // The learner's own line is read back by the voice, so they hear how it should sound.
    void speak(turn.text, index, turn.speaker === 'learner' ? 0.85 : 1).then(() => {
      if (phase === 'waiting' && handsFree && playingTurn === null) startListening();
    });
  }

  function stopListening() {
    const instance = recognition;
    recognition = null;
    liveHeard = '';
    try {
      instance?.abort();
    } catch {
      /* already stopped */
    }
    if (phase === 'listening') phase = 'waiting';
  }

  // Audio to audio keeps the mic open while the partner talks, so speaking interrupts them.
  const bargeIn = $derived(audioMode === 'duplex');
  // What the partner is saying right now, to tell the learner's voice from the speaker's echo.
  let speakingText = '';
  // Letters and digits only, so "Hallo, wie geht's?" and the transcript "hallo wie gehts" compare equal.
  const echoKey = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  function startListening() {
    if (!recognitionSupported || phase === 'thinking') return;
    const interrupting = bargeIn && phase === 'speaking';
    if (phase === 'speaking' && !interrupting) return;
    if (!interrupting) stopAudio();
    stopListening();
    recognitionError = '';
    const instance = createRecognizer({ language: lang, lang: speechLocale() });
    if (!instance) return;
    recognition = instance;
    instance.lang = speechLocale();
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 1;
    if (recognitionLocal) instance.processLocally = true;
    let finalText = '';
    instance.onresult = (event) => {
      if (recognition !== instance) return;
      const result = event.results[event.results.length - 1];
      const text = result?.[0]?.transcript?.trim() ?? '';
      if (!interrupting) liveHeard = text;
      if (result?.isFinal && text) {
        // The partner's own voice through the speakers is not the learner speaking.
        const heardKey = echoKey(text);
        if (interrupting && heardKey && echoKey(speakingText).includes(heardKey)) return;
        finalText = text;
        if (interrupting) {
          stopAudio();
          phase = 'listening';
        }
      }
    };
    instance.onerror = (event) => {
      if (recognition !== instance) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') recognitionSupported = false;
      recognitionError = recognitionErrorMessage(event) ?? '';
    };
    instance.onend = () => {
      if (recognition !== instance) return;
      recognition = null;
      liveHeard = '';
      // Without words the interrupt was only noise (or the echo): the reply keeps going, and the
      // learner can still cut in for the rest of it.
      if (interrupting && !finalText) {
        if (phase === 'speaking' && recognitionSupported) startListening();
        return;
      }
      phase = 'waiting';
      if (finalText) void submit(finalText);
    };
    if (!interrupting) phase = 'listening';
    try {
      instance.start();
    } catch {
      if (!interrupting) phase = 'waiting';
    }
  }

  async function partnerTurn() {
    const token = roundToken;
    phase = 'thinking';
    draftReply = '';
    void scrollToEnd();
    let reply = '';
    const setup = {
      language: lang,
      level,
      targetWords: targetWords.map(spellingOf),
      levelWords,
      learnerName: settings.firstName,
      partner,
    };
    try {
      reply = cleanReply(
        await generateReply(chatMessages(setup, turns), (text) => {
          if (token === roundToken) {
            draftReply = cleanReply(text);
            void scrollToEnd();
          }
        }),
      );
    } catch (error) {
      console.error('Conversation reply failed', error);
      // A failure from a round the learner already left must not put its note into the new one.
      if (token === roundToken) replyError = classifyReplyError(error);
    }
    if (token !== roundToken) return;
    draftReply = '';
    await deliver(reply, token);
  }

  /** Adds the partner's line to the transcript, speaks it and, hands-free, listens again. */
  async function deliver(reply: string, token: number) {
    if (!reply) {
      phase = 'waiting';
      return;
    }
    turns = [...turns, { speaker: 'partner', text: reply }];
    void scrollToEnd();
    phase = 'speaking';
    speakingText = reply;
    // Audio to audio: the mic opens while the partner still talks, ready to interrupt.
    if (audioMode !== 'text' && bargeIn && handsFree && recognitionSupported && !typing && !scriptDone)
      startListening();
    if (audioMode !== 'text') await speak(reply, turns.length - 1);
    speakingText = '';
    // The learner may have interrupted the reply by tapping the mic: then they are already talking.
    if (token !== roundToken || phase !== 'speaking') return;
    phase = 'waiting';
    if (handsFree && recognitionSupported && !typing && !scriptDone) startListening();
  }

  /** The scripted partner's turn: a short pause to "think", then the line. */
  async function scriptedTurn(next: () => ScriptTurn) {
    const token = roundToken;
    phase = 'thinking';
    void scrollToEnd();
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    if (token !== roundToken) return;
    const turn = next();
    script = turn.state;
    lastVerdict = turn.verdict;
    showChoices = false;
    if (turn.verdict === 'retry') haptic('tap');
    await deliver(turn.line, token);
  }

  /** What went wrong with a cloud reply, so the note can offer the action that fixes it. */
  function classifyReplyError(error: unknown): 'limit' | 'cloud' | 'device' {
    if (isUsageLimitError(error)) return 'limit';
    const text = error instanceof Error ? error.message : String(error);
    return text.startsWith('openrouter_') ? 'cloud' : 'device';
  }

  /** The note beside the failed reply, and the actions that can fix it. */
  const errorNote = $derived(
    replyError === 'limit'
      ? m.cloud_limit({}, { locale })
      : replyError === 'cloud'
        ? labels.replyCloud
        : labels.replyDevice,
  );

  // Read through a function: the status changes while a load is awaited, which TypeScript's
  // narrowing of the property does not see.
  const modelReady = () => localModel.status === 'ready';

  /** Tries the failed reply once more. */
  async function retryReply() {
    // The mic may still be open: its end would otherwise start a second reply next to this one.
    stopListening();
    stopAudio();
    if (phase !== 'waiting') return;
    const failed = replyError;
    replyError = '';
    // A device model that fell out of memory has to load again before it can answer.
    if (localModel.provider === 'local' && !modelReady()) {
      const token = roundToken;
      phase = 'thinking';
      draftReply = '';
      await loadLocalModel();
      if (token !== roundToken) return;
      if (!modelReady()) {
        phase = 'waiting';
        replyError = failed || 'device';
        return;
      }
    }
    await partnerTurn();
  }

  /** Answers from now on with the model on this device instead of OpenRouter. */
  async function useDeviceModel() {
    stopListening();
    stopAudio();
    if (phase !== 'waiting') return;
    const token = roundToken;
    const failed = replyError;
    const previousMode = cloud.mode;
    // OpenRouter stays the learner's choice until the device model really answers: declining the
    // download or a failed load puts the setting back instead of leaving the chat without any model.
    const giveUp = async () => {
      setCloudMode(previousMode);
      await checkLocalModel(true);
      if (token !== roundToken) return;
      phase = 'waiting';
      replyError = failed || 'cloud';
    };
    replyError = '';
    setCloudMode('off');
    await checkLocalModel(true);
    if (token !== roundToken) return;
    if (localModel.status === 'unsupported') return giveUp();
    if (!localModel.cached && !(await confirmDownload(chosenModel().downloadMB, chosenModel().label))) return giveUp();
    if (token !== roundToken) return;
    phase = 'thinking';
    draftReply = '';
    await loadLocalModel();
    if (token !== roundToken) return;
    if (!modelReady()) return giveUp();
    await partnerTurn();
  }

  async function submit(text: string) {
    const clean = text.trim();
    if (!clean || phase === 'thinking' || phase === 'speaking' || scriptDone) return;
    replyError = '';
    stopListening();
    stopAudio();
    typed = '';
    turns = [...turns, { speaker: 'learner', text: clean }];
    const current = script;
    if (scripted && current) await scriptedTurn(() => respond(current, clean));
    else await partnerTurn();
  }

  // The next partner is drawn ahead of time, so the start screen can introduce them.
  function drawPartner() {
    partner =
      pickPartner(
        storiesFor(lang, level, settings.includeLowerVocabulary),
        lang,
        settings.firstName,
        partner?.id ?? null,
      ) ?? partner;
  }
  // Everyone you could talk to, so the partner is a choice and not only a draw.
  const castOptions = $derived(talkableCast(storiesFor(lang, level, settings.includeLowerVocabulary), lang));
  function choosePartner(id: CharacterId) {
    partner =
      partnerFor(id, storiesFor(lang, level, settings.includeLowerVocabulary), lang, settings.firstName) ?? partner;
  }

  // On a desktop: Enter starts the conversation from the setup, Escape stops the voice or the mic.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
    if (event.key === 'Escape') {
      if (phase === 'speaking') {
        event.preventDefault();
        stopAudio();
        phase = 'waiting';
      } else if (phase === 'listening') {
        event.preventDefault();
        stopListening();
      }
      return;
    }
    if (event.key !== 'Enter' || target?.closest('button, a')) return;
    if (phase === 'setup') {
      event.preventDefault();
      void startRound();
    }
  }

  async function startRound() {
    roundToken += 1;
    stopListening();
    stopAudio();
    interruptReply();
    replyError = '';
    if (!partner) drawPartner();
    const token = roundToken;
    // With AI only when the model is downloaded and not switched off; if it then fails to load,
    // the round goes on without it.
    let ai = withAi;
    if (ai) {
      await loadLocalModel();
      if (token !== roundToken) return;
      ai = localModel.status === 'ready';
    }
    scripted = !ai;
    script = null;
    lastVerdict = null;
    const entries = await loadLevel(lang, level);
    if (token !== roundToken) return;
    const pool = Object.keys(entries)
      .map((word) => word.toLocaleUpperCase())
      .filter((word) => /\p{L}{3,}/u.test(word));
    targetWords = pickTargetWords(pool);
    // A sample of the level's own word list, which the model is asked to prefer in general.
    levelWords = pickTargetWords(
      pool.filter((word) => !targetWords.includes(word)),
      LEVEL_WORD_SAMPLE,
    ).map(spellingOf);
    turns = [];
    cheeredFor = 0;
    if (!scripted) {
      await partnerTurn();
      return;
    }
    const words: ScriptWord[] = targetWords.map((word) => {
      const spelling = spellingOf(word);
      const entry = entries[spelling];
      return {
        word: spelling,
        type: entry?.type,
        article: articleFor(lang, word) || undefined,
        definition: entry?.definition,
      };
    });
    const setup = {
      language: lang,
      level,
      partnerId: partner?.id ?? '',
      partnerName: partner?.name ?? '',
      learnerName: settings.firstName,
      storyTitle: partner?.storyTitle ?? '',
      words,
    };
    await scriptedTurn(() => startScript(setup));
  }

  // Downloads the model from the start screen; the next round then runs with it.
  async function downloadModel() {
    if (await confirmDownload(chosenModel().downloadMB, chosenModel().label)) await loadLocalModel();
  }

  // Someone new, with new words: straight into the next conversation.
  function newPartner() {
    roundToken += 1;
    interruptReply();
    stopListening();
    stopAudio();
    draftReply = '';
    replyError = '';
    drawPartner();
    void startRound();
  }

  function speakWord(word: string) {
    stopListening();
    void speak(spellingOf(word), null, 0.85);
  }

  async function toggleMic() {
    if (phase === 'listening') stopListening();
    else if (phase === 'speaking') {
      stopAudio();
      phase = 'waiting';
      await localRecognition();
      startListening();
    } else {
      await localRecognition();
      startListening();
    }
  }

  function detectRecognition() {
    const globalWindow = window as unknown as {
      SpeechRecognition?: RecognitionCtor;
      webkitSpeechRecognition?: RecognitionCtor;
    };
    recognitionCtor = globalWindow.SpeechRecognition ?? globalWindow.webkitSpeechRecognition ?? null;
    recognitionSupported = canRecognize(lang);
    typing = !recognitionSupported;
  }

  // Asking for on-device recognition binds the browser's speech service. Some Chromium builds
  // advertise the API without having the service and terminate the page on that call, so it is
  // asked only when the learner actually speaks - never on page load.
  let recognitionProbe: Promise<boolean> | null = null;
  function localRecognition(): Promise<boolean> {
    if (recognitionLocal !== null) return Promise.resolve(recognitionLocal);
    recognitionProbe ??= (async () => {
      if (!recognitionCtor?.available) return false;
      const options = { langs: [speechLocale()], processLocally: true };
      try {
        let availability = await recognitionCtor.available(options);
        if (availability === 'downloadable' && recognitionCtor.install)
          availability = (await recognitionCtor.install(options)) ? 'available' : availability;
        return availability === 'available';
      } catch {
        return false;
      }
    })().then((local) => (recognitionLocal = local));
    return recognitionProbe;
  }

  onMount(() => {
    drawPartner();
    void checkLocalModel();
    detectRecognition();
    const refreshVoices = () => (voices = window.speechSynthesis.getVoices());
    if ('speechSynthesis' in window) {
      refreshVoices();
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
    return () => {
      roundToken += 1;
      interruptReply();
      stopListening();
      stopAudio();
      if ('speechSynthesis' in window) window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
    };
  });
  // The voice model is prepared when the partner first speaks (speak() below), not on opening
  // the page: merely looking at the setup screen must not download or allocate a voice.
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="talk mode-page" aria-label={labels.title}>
  {#if phase === 'setup'}
    <article class="talk-intro">
      {#if partner}
        <div class="talk-stage" aria-hidden="true">
          <span class="talk-stage-character bob"><StoryCharacter id={partner.id} mood="happy" /></span>
        </div>
        <p class="talk-kicker">{labels.meet}</p>
        <h1>{partner.name}</h1>
        <p class="talk-story">{labels.fromStory(partner.storyTitle)}</p>
      {:else}
        <h1>{labels.title}</h1>
      {/if}
      <p class="talk-text">{labels.intro}</p>
      <span class="talk-level">Level {level.toUpperCase()}</span>
      {#if castOptions.length}
        <div class="talk-cast" role="group" aria-label={labels.choosePartner}>
          {#each castOptions as id (id)}
            <button
              type="button"
              class="talk-cast-chip"
              class:active={partner?.id === id}
              aria-pressed={partner?.id === id}
              onclick={() => choosePartner(id)}>{characterNames[id]?.[lang] ?? id}</button
            >
          {/each}
        </div>
      {/if}
      <!-- How the conversation reaches the ear: typed, spoken, or the full audio loop. -->
      <div class="talk-audio-mode" role="group" aria-label={labels.audioMode}>
        {#each CONVERSATION_AUDIO_MODES as mode (mode)}
          <button
            type="button"
            class="talk-audio-option"
            class:active={audioMode === mode}
            aria-pressed={audioMode === mode}
            onclick={() => chooseAudioMode(mode)}
            >{mode === 'text' ? labels.audioText : mode === 'voice' ? labels.audioVoice : labels.audioDuplex}</button
          >
        {/each}
      </div>
      {#if audioMode === 'duplex'}<p class="talk-hint">{labels.bargeIn}</p>{/if}
      {#if aiAvailable()}<AiSwitch mode="conversation" />{/if}
      {#if withAi}
        <p class="talk-model">{labels.model(activeModelLabel())} · <a href="/settings">{labels.changeModel}</a></p>
        {#if localModel.provider === 'local'}<ModelStatus
            downloaded={localModel.cached}
            inMemory={localModel.status === 'ready'}
            downloadMB={chosenModel().downloadMB}
            memoryMB={modelGpuMB(chosenModel())}
          />{/if}
      {:else}
        <p class="talk-model">{labels.scriptedNote}</p>
      {/if}
      {#if localModel.status === 'unsupported'}
        <p class="talk-hint">{labels.unsupported}</p>
      {:else if localModel.status === 'loading'}
        <DownloadProgress
          progress={localModel.progress}
          phase={loadingPhase(localModel.text, Boolean(localModel.downloads[chosenModel().id]))}
          bytesPerSecond={localModel.downloads[chosenModel().id] ? localModel.bytesPerSecond : 0}
          detail={chosenModel().label}
        />
        <p class="talk-hint">{labels.scriptedLoading}</p>
      {:else if localModel.status === 'failed'}
        <p class="talk-error">{labels.failed}</p>
      {/if}
      <div class="talk-intro-actions">
        <button
          type="button"
          class="btn-play btn-play-soft btn-play-round"
          onclick={drawPartner}
          aria-label={labels.newPartner}
          title={labels.newPartner}><IconCasino aria-hidden="true" /></button
        >
        <button type="button" class="btn-play btn-play-go" onclick={startRound}>{labels.start}</button>
      </div>
      {#if !aiAvailable() && localModel.status !== 'unsupported' && localModel.status !== 'loading' && localModel.status !== 'checking'}
        <button type="button" class="btn-play btn-play-soft talk-download" onclick={() => void downloadModel()}
          >{labels.download}</button
        >
      {/if}
      <p class="talk-privacy"><IconLock aria-hidden="true" /> {labels.privacy}</p>
      {#if !recognitionSupported}<p class="talk-hint">{labels.noRecognition}</p>{/if}
      {#if recognitionError}<p class="talk-hint" role="status">{recognitionError}</p>{/if}
    </article>
  {:else}
    <header class="talk-header">
      {#if partner}
        <span class="talk-header-character" class:cheer aria-hidden="true"
          ><StoryCharacter id={partner.id} mood={partnerMood} /></span
        >
        <div class="talk-header-text">
          <strong>{partner.name}</strong>
          <span
            >{phase === 'thinking'
              ? labels.thinking(partner.name)
              : phase === 'speaking'
                ? labels.speaking(partner.name)
                : phase === 'listening'
                  ? labels.listening
                  : labels.tapToTalk}</span
          >
          {#if scripted}<span class="talk-speed">{labels.withoutAi}</span>{:else if localModel.tokensPerSecond}<span
              class="talk-speed"
              title={activeModelLabel()}>{Math.round(localModel.tokensPerSecond)} tok/s</span
            >{/if}
        </div>
      {/if}
      <button
        type="button"
        class="btn-play btn-play-round talk-new"
        onclick={newPartner}
        aria-label={labels.newPartner}
        title={labels.newPartner}><IconCasino aria-hidden="true" /></button
      >
    </header>

    <section class="talk-words" aria-label={labels.words}>
      <div class="talk-words-head">
        <span>{labels.words} · {level.toUpperCase()}</span>
        <span class="talk-words-count">{labels.wordsUsed(used.length, targetWords.length)}</span>
      </div>
      <ul>
        {#each targetWords as word (word)}
          <li>
            <button
              type="button"
              class="talk-word"
              class:used={used.includes(word)}
              onclick={() => speakWord(word)}
              {lang}
              dir="auto"
              >{#if used.includes(word)}<IconStar aria-hidden="true" />{/if}{spellingOf(word)}</button
            >
          </li>
        {/each}
      </ul>
    </section>

    <ol class="talk-transcript" aria-live="polite">
      {#each turns as turn, index (index)}
        <li class="talk-turn" class:mine={turn.speaker === 'learner'}>
          {#if turn.speaker === 'partner' && partner}<span class="talk-face" aria-hidden="true"
              ><StoryCharacter id={partner.id} mood="happy" still /></span
            >{/if}
          {#if turn.speaker === 'learner'}<button
              type="button"
              class="talk-replay"
              class:playing={playingTurn === index}
              onclick={() => (playingTurn === index ? stopAudio() : replay(index))}
              aria-label={labels.replay}><IconVolume aria-hidden="true" /></button
            >{/if}
          <div class="talk-bubble" class:playing={playingTurn === index}>
            <span class="talk-who">{turn.speaker === 'learner' ? labels.you : partner?.name}</span>
            <p {lang} dir="auto">{turn.text}</p>
          </div>
          {#if turn.speaker !== 'learner'}<button
              type="button"
              class="talk-replay"
              class:playing={playingTurn === index}
              onclick={() => (playingTurn === index ? stopAudio() : replay(index))}
              aria-label={labels.replay}><IconVolume aria-hidden="true" /></button
            >{/if}
        </li>
      {/each}
      {#if phase === 'thinking'}
        <li class="talk-turn">
          {#if partner}<span class="talk-face" aria-hidden="true"
              ><StoryCharacter id={partner.id} mood="curious" still /></span
            >{/if}
          <div class="talk-bubble">
            <span class="talk-who">{partner?.name}</span>{#if draftReply}<p {lang} dir="auto">{draftReply}</p>{:else}<p
                class="talk-dots"
                aria-hidden="true"
              >
                <span></span><span></span><span></span>
              </p>{/if}
          </div>
        </li>
      {/if}
      {#if replyError}
        <li class="talk-turn">
          {#if partner}<span class="talk-face" aria-hidden="true"
              ><StoryCharacter id={partner.id} mood="curious" still /></span
            >{/if}
          <div class="talk-bubble talk-error-bubble">
            <span class="talk-who">{partner?.name}</span>
            <p class="talk-error-text" {lang} dir="auto">{errorNote}</p>
            <div class="talk-error-actions">
              <button type="button" class="talk-error-btn" onclick={() => void retryReply()}>{labels.retry}</button>
              {#if localModel.provider === 'cloud' && localModel.device}<button
                  type="button"
                  class="talk-error-btn"
                  onclick={() => void useDeviceModel()}>{labels.useDevice}</button
                >{/if}
              <a class="talk-error-btn" href="/settings">{labels.changeModel}</a>
            </div>
          </div>
        </li>
      {/if}
      {#if liveHeard}
        <li class="talk-turn mine">
          <div class="talk-bubble live">
            <span class="talk-who">{labels.you}</span>
            <p {lang} dir="auto">{liveHeard}</p>
          </div>
        </li>
      {/if}
      <li class="talk-end" bind:this={transcriptEnd} aria-hidden="true"></li>
    </ol>

    <footer class="talk-controls">
      {#if scriptDone}
        <button type="button" class="btn-play btn-play-go" onclick={newPartner}>{labels.next}</button>
      {:else if scripted && choices.length && phase !== 'thinking'}
        {#if choicesShown}
          <ul class="talk-choices" aria-label={labels.choices}>
            {#each choices as choice (choice)}
              <li>
                <button
                  type="button"
                  class="talk-choice"
                  {lang}
                  dir="auto"
                  disabled={phase === 'speaking'}
                  onclick={() => void submit(choice)}>{choice}</button
                >
              </li>
            {/each}
          </ul>
        {:else}
          <button type="button" class="talk-show-choices" onclick={() => (showChoices = true)}
            >{labels.showChoices}</button
          >
        {/if}
      {/if}
      <SpeechModelProgress language={lang} />
      {#if recognitionError}<p class="talk-hint" role="status">{recognitionError}</p>{/if}
      {#if recognitionSupported && !recognitionLocal}<p class="talk-hint">{labels.cloudRecognition}</p>{/if}
      {#if typing}
        <form
          class="talk-type"
          onsubmit={(event) => {
            event.preventDefault();
            void submit(typed);
          }}
        >
          <input
            type="text"
            bind:value={typed}
            placeholder={labels.typePlaceholder}
            {lang}
            dir="auto"
            autocomplete="off"
            disabled={phase === 'thinking'}
          />
          <button
            type="submit"
            class="btn-play btn-play-round btn-play-go"
            disabled={!typed.trim() || phase === 'thinking'}
            aria-label={labels.send}><IconSend aria-hidden="true" /></button
          >
        </form>
      {/if}
      <div class="talk-buttons">
        <button
          type="button"
          class="talk-toggle"
          class:on={handsFree}
          aria-pressed={handsFree}
          onclick={() => (handsFree = !handsFree)}
          title={labels.handsFree}><IconHandsFree aria-hidden="true" /><span>{labels.handsFree}</span></button
        >
        {#if recognitionSupported}
          <button
            type="button"
            class="talk-mic"
            class:listening={phase === 'listening'}
            disabled={phase === 'thinking'}
            onclick={toggleMic}
            aria-label={phase === 'listening' ? labels.stop : labels.tapToTalk}
            >{#if phase === 'listening'}<IconStop aria-hidden="true" />{:else}<IconMic
                aria-hidden="true"
              />{/if}</button
          >
        {/if}
        <button
          type="button"
          class="talk-toggle"
          class:on={typing}
          aria-pressed={typing}
          onclick={() => {
            typing = !typing;
            if (typing) stopListening();
          }}
          title={labels.type}><IconKeyboard aria-hidden="true" /><span>{labels.type}</span></button
        >
      </div>
    </footer>
  {/if}
</section>

<style>
  .talk {
    flex: 1 1 auto;
    min-height: 0;
    --talk-max: 38rem;
    display: flex;
    flex-direction: column;
    gap: var(--mode-gap);
    overflow-y: auto;
    color: #172a45;
  }
  @media (min-width: 1024px) {
    .talk {
      --talk-max: 44rem;
    }
  }
  :global(html.dark) .talk {
    color: #fffdf7;
  }

  /* Start screen: meet today's partner. */
  .talk-intro {
    width: min(100%, 32rem);
    margin: auto;
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 1rem 1.2rem 1.1rem;
    border: 2px solid #172a45;
    border-radius: 22px 16px 20px 17px / 17px 20px 16px 22px;
    background: #fffdf7;
    box-shadow: 4px 4px 0 #172a45;
    text-align: center;
  }
  :global(html.dark) .talk-intro {
    background: #2b4a70;
    border-color: #0b1626;
    box-shadow: 4px 4px 0 #0b1626;
  }
  .talk-stage {
    position: relative;
    width: 100%;
    height: 7.4rem;
  }
  .talk-stage-character {
    position: absolute;
    left: 50%;
    bottom: -0.4rem;
    width: 6.4rem;
    height: 8rem;
    translate: -50% 0;
  }
  .talk-stage-character :global(.story-character),
  .talk-header-character :global(.story-character),
  .talk-face :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .bob {
    animation: talk-bob 2.4s ease-in-out infinite;
  }
  .talk-kicker {
    margin: 0;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--skill-read);
  }
  .talk-intro h1 {
    margin: 0;
    font-family: 'DM Serif Display', serif;
    font-weight: 400;
    font-size: clamp(1.9rem, 8vw, 2.5rem);
    line-height: 1;
  }
  .talk-story {
    margin: 0;
    font-size: 0.95rem;
    font-style: italic;
    opacity: 0.75;
  }
  .talk-text {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.45;
  }
  .talk-level {
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    background: #172a45;
    color: #fffdf7;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.1em;
  }
  .talk-cast {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.35rem;
    max-height: 7.5rem;
    overflow-y: auto;
  }
  .talk-cast-chip {
    padding: 0.25rem 0.6rem;
    border: 1.5px solid rgba(23, 42, 69, 0.22);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.84rem;
    font-weight: 800;
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      color 0.2s ease,
      transform 0.2s var(--ease-spring);
  }
  .talk-cast-chip:hover {
    transform: translateY(-1px);
  }
  .talk-cast-chip.active {
    background: #172a45;
    border-color: #172a45;
    color: #fffdf7;
  }
  :global(html.dark) .talk-cast-chip {
    border-color: rgba(255, 253, 247, 0.28);
  }
  :global(html.dark) .talk-cast-chip.active {
    background: #e6a527;
    border-color: #e6a527;
    color: #172a45;
  }
  @media (prefers-reduced-motion: reduce) {
    .talk-cast-chip {
      transition: none;
    }
    .talk-cast-chip:hover {
      transform: none;
    }
  }

  .talk-audio-mode {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    padding: 0.2rem;
    border: 1.5px solid rgba(23, 42, 69, 0.2);
    border-radius: 999px;
    background: #fffdf7;
  }
  .talk-audio-option {
    padding: 0.28rem 0.7rem;
    border: 0;
    border-radius: 999px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 900;
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }
  .talk-audio-option.active {
    background: #172a45;
    color: #fffdf7;
  }
  .talk-audio-option:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  :global(html.dark) .talk-audio-mode {
    border-color: rgba(255, 253, 247, 0.25);
    background: #213a5d;
  }
  :global(html.dark) .talk-audio-option.active {
    background: #e6a527;
    color: #172a45;
  }
  :global(html.dark) .talk-level {
    background: #e6a527;
    color: #172a45;
  }
  .talk-model {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 800;
    opacity: 0.7;
  }
  .talk-model a {
    color: var(--clay-text);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .talk-speed {
    font-size: 0.8125rem !important;
    font-weight: 900;
    letter-spacing: 0.04em;
    opacity: 0.45 !important;
    font-variant-numeric: tabular-nums;
  }
  .talk-intro-actions {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .talk-privacy {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    margin: 0;
    font-size: 0.875rem;
    font-weight: 800;
    opacity: 0.65;
  }
  .talk-privacy :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .talk-error {
    margin: 0;
    color: #b54442;
    font-size: 0.95rem;
    font-weight: 800;
  }
  .talk-hint {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 700;
    opacity: 0.7;
    text-align: center;
  }

  /* In conversation: the partner on stage, the words to use, the transcript. */
  .talk-header {
    position: relative;
    width: min(100%, var(--talk-max));
    margin: 0 auto;
    display: flex;
    align-items: flex-end;
    gap: 0.7rem;
    min-height: 6.2rem;
    padding: 0.6rem 0.7rem 0;
    overflow: hidden;
    border: 2px solid #172a45;
    border-radius: 18px;
    background: #fffdf7;
    box-shadow: 3px 3px 0 #172a45;
  }
  :global(html.dark) .talk-header {
    border-color: #0b1626;
    background: #2b4a70;
    box-shadow: 3px 3px 0 #0b1626;
  }
  .talk-header-character {
    position: relative;
    flex: none;
    width: 4.6rem;
    height: 5.8rem;
    transition: scale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .talk-header-character.cheer {
    scale: 1.12;
    animation: talk-hop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .talk-header-text {
    position: relative;
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 0.1rem;
    align-self: center;
    padding-block: 0.4rem;
  }
  .talk-header-text strong {
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    font-weight: 400;
  }
  .talk-header-text span {
    font-size: 0.9rem;
    font-weight: 800;
    opacity: 0.75;
  }
  .talk-new {
    position: relative;
    align-self: center;
  }

  .talk-words {
    width: min(100%, var(--talk-max));
    margin: 0 auto;
    display: grid;
    gap: 0.4rem;
  }
  .talk-words-head {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.75;
  }
  .talk-words-count {
    color: #34824d;
  }
  :global(html.dark) .talk-words-count {
    color: #8fd3a5;
  }
  .talk-words ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .talk-word {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.3rem 0.7rem;
    border: 2px dashed rgba(23, 42, 69, 0.35);
    border-radius: 999px;
    background: #fffdf7;
    color: #172a45;
    font-size: 0.95rem;
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .talk-word:active {
    transform: scale(0.94);
  }
  .talk-word.used {
    border: 2px solid #34824d;
    background: #e3f3e7;
    color: #23663a;
    animation: talk-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .talk-word :global(svg) {
    width: 0.95rem;
    height: 0.95rem;
    color: #e6a527;
  }

  .talk-transcript {
    width: min(100%, var(--talk-max));
    margin: 0 auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0;
    list-style: none;
  }
  .talk-turn {
    display: flex;
    align-items: flex-end;
    gap: 0.4rem;
    max-width: 88%;
    animation: talk-in 0.3s ease-out;
  }
  .talk-turn.mine {
    align-self: flex-end;
  }
  .talk-face {
    flex: none;
    width: 2.2rem;
    height: 2.6rem;
    overflow: hidden;
  }
  .talk-bubble {
    display: grid;
    gap: 0.15rem;
    padding: 0.55rem 0.8rem;
    border: 2px solid #172a45;
    border-radius: 16px;
    border-end-start-radius: 4px;
    background: #fffdf7;
    color: #172a45;
    box-shadow: 2px 2px 0 #172a45;
    transition: background 0.2s ease;
  }
  .mine .talk-bubble {
    border-end-start-radius: 16px;
    border-end-end-radius: 4px;
    background: #fbe6b5;
  }
  .talk-bubble.playing {
    background: #e3f3e7;
  }
  .talk-bubble.live {
    opacity: 0.7;
    border-style: dashed;
    box-shadow: none;
  }
  .talk-who {
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    opacity: 0.55;
  }
  .talk-bubble p {
    margin: 0;
    font-size: 1rem;
    line-height: 1.45;
  }
  /* A failed cloud reply, with the actions that can fix it instead of a dead end. */
  .talk-error-bubble {
    background: #fbe6b5;
    border-color: #b54442;
    box-shadow: 2px 2px 0 #b54442;
  }
  .talk-error-text {
    color: #b54442;
    font-weight: 800;
  }
  .talk-error-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.35rem;
  }
  .talk-error-btn {
    padding: 0.3rem 0.7rem;
    border: 2px solid #172a45;
    border-radius: 0.7rem;
    background: #fffdf7;
    color: #172a45;
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 900;
    text-decoration: none;
    cursor: pointer;
  }
  .talk-error-btn:hover {
    background: #fbe6b5;
  }
  .talk-error-btn:focus-visible {
    outline: 3px dashed #172a45;
    outline-offset: 2px;
  }
  .talk-replay {
    flex: none;
    display: grid;
    place-items: center;
    width: 2.4rem;
    height: 2.4rem;
    padding: 0;
    border: 2px solid #172a45;
    border-radius: 50%;
    background: #fffdf7;
    color: #172a45;
    cursor: pointer;
    transition: transform 0.15s ease;
  }
  .talk-replay:active {
    transform: scale(0.9);
  }
  .talk-replay.playing {
    background: #e6a527;
  }
  .talk-replay :global(svg) {
    width: 1.05rem;
    height: 1.05rem;
  }
  .talk-dots {
    display: flex;
    gap: 0.25rem;
    padding: 0.3rem 0;
  }
  .talk-dots span {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 50%;
    background: #172a45;
    opacity: 0.4;
    animation: talk-dot 1s ease-in-out infinite;
  }
  .talk-dots span:nth-child(2) {
    animation-delay: 0.15s;
  }
  .talk-dots span:nth-child(3) {
    animation-delay: 0.3s;
  }
  .talk-end {
    height: 1px;
  }

  /* A solid colour matching the foot of the page gradient, so the sticky bar doesn't repaint it. */
  .talk-controls {
    position: sticky;
    inset-block-end: 0;
    width: min(100%, var(--talk-max));
    margin: 0 auto;
    display: grid;
    gap: 0.55rem;
    justify-items: center;
    padding: 1rem 0 max(0.5rem, env(safe-area-inset-bottom, 0px));
    /* The paper's own colour, so the talk fades out behind the controls. */
    --wall: #ede4d5;
    background: linear-gradient(transparent, var(--wall) 1rem);
  }
  :global(html.dark) .talk-controls {
    --wall: #213a5d;
  }
  .talk-buttons {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
  }
  .talk-mic {
    position: relative;
    display: grid;
    place-items: center;
    width: 4.4rem;
    height: 4.4rem;
    padding: 0;
    border: 3px solid #172a45;
    border-radius: 50%;
    background: #e6a527;
    color: #172a45;
    box-shadow: 3px 3px 0 #172a45;
    cursor: pointer;
    transition:
      transform 0.15s ease,
      background 0.2s ease;
  }
  .talk-mic :global(svg) {
    width: 2rem;
    height: 2rem;
  }
  .talk-mic:active {
    transform: scale(0.93);
  }
  .talk-mic:disabled {
    opacity: 0.5;
    cursor: wait;
  }
  .talk-mic.listening {
    background: #d64b45;
    color: #fffdf7;
  }
  .talk-mic.listening::after {
    content: '';
    position: absolute;
    inset: -9px;
    border: 3px solid #d64b45;
    border-radius: 50%;
    animation: talk-ring 1.2s ease-out infinite;
  }
  .talk-toggle {
    display: grid;
    justify-items: center;
    gap: 0.1rem;
    width: 4rem;
    padding: 0.35rem 0;
    border: 2px solid transparent;
    border-radius: 14px;
    background: transparent;
    color: inherit;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    opacity: 0.55;
    cursor: pointer;
  }
  .talk-toggle :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
  }
  .talk-toggle.on {
    opacity: 1;
    border-color: #172a45;
    background: #fffdf7;
    color: #172a45;
  }
  .talk-type {
    width: 100%;
    display: flex;
    gap: 0.5rem;
  }
  .talk-download {
    font-size: 0.9rem;
  }
  .talk-choices {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .talk-choice {
    padding: 0.4rem 0.8rem;
    border: 2px solid #172a45;
    border-radius: 14px;
    background: #fffdf7;
    color: #172a45;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.3;
    text-align: start;
    cursor: pointer;
    box-shadow: 2px 2px 0 #172a45;
    transition: transform 0.15s ease;
  }
  .talk-choice:active {
    transform: scale(0.96);
  }
  .talk-choice:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .talk-show-choices {
    padding: 0.3rem 0.8rem;
    border: 2px dashed rgba(23, 42, 69, 0.4);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font-size: 0.9rem;
    font-weight: 800;
    cursor: pointer;
  }
  .talk-type input {
    flex: 1;
    min-width: 0;
    padding: 0.6rem 0.9rem;
    border: 2px solid #172a45;
    border-radius: 999px;
    background: #fffdf7;
    color: #172a45;
    font-size: 1rem;
  }

  :global(html.dark) .talk-word,
  :global(html.dark) .talk-choice,
  :global(html.dark) .talk-bubble,
  :global(html.dark) .talk-replay,
  :global(html.dark) .talk-type input,
  :global(html.dark) .talk-toggle.on {
    border-color: #0b1626;
  }

  @keyframes talk-bob {
    0%,
    100% {
      translate: -50% 0;
    }
    50% {
      translate: -50% -0.35rem;
    }
  }
  @keyframes talk-hop {
    0% {
      translate: 0 0;
    }
    40% {
      translate: 0 -0.6rem;
    }
    100% {
      translate: 0 0;
    }
  }
  @keyframes talk-pop {
    0% {
      scale: 1;
    }
    45% {
      scale: 1.18;
    }
    100% {
      scale: 1;
    }
  }
  @keyframes talk-in {
    from {
      opacity: 0;
      translate: 0 0.4rem;
    }
    to {
      opacity: 1;
      translate: 0 0;
    }
  }
  @keyframes talk-dot {
    0%,
    100% {
      translate: 0 0;
      opacity: 0.35;
    }
    50% {
      translate: 0 -0.25rem;
      opacity: 0.9;
    }
  }
  @keyframes talk-ring {
    from {
      opacity: 0.8;
      scale: 0.9;
    }
    to {
      opacity: 0;
      scale: 1.35;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bob,
    .talk-header-character.cheer,
    .talk-word.used,
    .talk-turn,
    .talk-dots span,
    .talk-mic.listening::after {
      animation: none;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .talk-cast-chip,
    .talk-audio-option,
    .talk-word,
    .talk-choice,
    .talk-show-choices,
    .talk-error-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 2.75rem;
    }
    .talk-cast-chip,
    .talk-audio-option,
    .talk-choice,
    .talk-show-choices,
    .talk-error-btn {
      padding-inline: 0.85rem;
    }
    .talk-replay {
      width: 2.75rem;
      height: 2.75rem;
    }
    .talk-type input {
      min-height: 2.75rem;
    }
  }
</style>
