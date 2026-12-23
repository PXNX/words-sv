<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { unlockCosmetic } from '#lib/profile/cosmetics.svelte.js';
  import { onMount, tick, untrack } from 'svelte';
  import { runJob } from '#lib/audio/backgroundJobs.svelte.js';
  import { flip } from 'svelte/animate';
  import { fly } from 'svelte/transition';
  import { goto } from '$app/navigation';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import type { Language } from '#lib/data/vocabulary.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import { questionShare, solvedShares } from './questionRun';
  import { remainingSeconds } from './waitTime';
  import {
    playBing,
    playComboSound,
    playErrorSound,
    playSoundEffect,
    soundEffectSeconds,
    startCrackle,
    stopSoundEffects,
  } from '#lib/feedback/sounds.js';
  import type { CharacterId, HeldItem, Lights, Mood, Story, StoryBeat } from './stories';
  import { textIn } from './storyText';
  import { characterNames, fillName, moodFor, pinnedPlaythrough, withDetails, withWeather } from './storyKit';
  import { recordedStories } from '#lib/voice/recordedVoices.js';
  import { storiesFor } from './storyPacks.svelte';
  import type { SoundEffect } from '#lib/feedback/sounds.js';
  import StoryAudioLoader from './StoryAudioLoader.svelte';
  import StoryCharacter from './StoryCharacter.svelte';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import StoryScene from './StoryScene.svelte';
  import { generateStory, hasMissedWords } from './generated';
  import { clearMissedWord, recordMissedWord } from './missedWords';
  import { recordActivity } from '#lib/progress/activity.js';
  import { markWordForRepeat } from '#lib/vocab/spacedRepetition.js';
  import { applyVoice, type Speaker } from './voices';
  import { intonationOf, pauseAfter, pronounceable, sentences, splitSounds } from './speech';
  import { LipSync } from './lipSync.svelte';
  import { WordMarks } from './wordMarks.svelte';
  import {
    clearNaturalAudio,
    naturalNarratorVoice,
    naturalReady,
    naturalState,
    naturalSupported,
    playNatural,
    prepareNatural,
    synthesizeNatural,
    type NaturalClip,
  } from './naturalVoices.svelte';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconVolumeOff from '~icons/material-symbols/volume-off-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconQuestion from '~icons/material-symbols/question-mark-rounded';
  import IconAnnouncement from '~icons/material-symbols/campaign-rounded';

  const COMPLETED_KEY = 'wordcircle-story-completed-v1';
  const AUTO_READ_KEY = 'wordcircle-story-auto-read-v1';
  const PROGRESS_KEY = 'wordcircle-story-progress-v2';
  type SavedProgress = {
    fingerprint: string;
    story: Story;
    written: Story | null;
    revealed: number;
    wrong: Record<number, number[]>;
    solved: Record<number, true>;
    orders: number[][];
    audioDone: number;
    savedAt: number;
  };
  function progressFingerprint() {
    return `${settings.lang}|${settings.vocabularyLevel}|${settings.includeLowerVocabulary}`;
  }
  function readProgress(): SavedProgress | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? 'null') as Partial<SavedProgress> | null;
      if (
        !parsed ||
        parsed.fingerprint !== progressFingerprint() ||
        !parsed.story ||
        !Array.isArray(parsed.story.beats)
      )
        return null;
      const story = parsed.story;
      // The answer order is saved, because reshuffling it would move the buttons under the learner's
      // fingers. A story whose shape no longer matches the saved order starts its questions afresh.
      const lengths = story.beats.map((beat) => (isInteractive(beat) ? beat.options.length : 0));
      const saved = Array.isArray(parsed.orders) ? parsed.orders : [];
      const orders = lengths.every((length, index) =>
        length ? Array.isArray(saved[index]) && saved[index].length === length : true,
      )
        ? saved
        : story.beats.map((beat) => (isInteractive(beat) ? shuffledOrder(beat.options.length) : []));
      return {
        fingerprint: parsed.fingerprint,
        story,
        written: parsed.written ?? null,
        revealed: Math.max(1, Math.min(story.beats.length, Number(parsed.revealed) || 1)),
        wrong: parsed.wrong ?? {},
        solved: parsed.solved ?? {},
        orders,
        // Older saves have no audio progress; the story then prepares from the beginning.
        audioDone: Math.max(0, Math.min(story.beats.length, Number(parsed.audioDone) || 0)),
        savedAt: Number(parsed.savedAt) || 0,
      };
    } catch {
      return null;
    }
  }
  // A story that was open when the learner left is restored in place instead of drawing a new one.
  // This is read when the page mounts, not once per module, because a client-side return to the page
  // reuses the module but must still see the progress saved just before leaving.
  let progressTimer = 0;
  function writeProgress() {
    if (typeof localStorage === 'undefined' || !story) return;
    try {
      const snapshot: SavedProgress = {
        fingerprint: progressFingerprint(),
        story,
        written,
        revealed,
        wrong,
        solved,
        orders,
        audioDone,
        savedAt: Date.now(),
      };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(snapshot));
    } catch {
      // A full or blocked storage must not stop the story.
    }
  }
  // Progress is saved as it changes, a little after the fact so a read-aloud beat does not write on
  // every tick.
  function saveProgress() {
    if (typeof window === 'undefined') return;
    clearTimeout(progressTimer);
    progressTimer = window.setTimeout(writeProgress, 250);
  }
  const startlingSounds: SoundEffect[] = ['glass', 'brakes', 'doorbell', 'knock'];
  const speechLocales: Record<string, string> = {
    de: 'de-DE',
    en: 'en-GB',
    fr: 'fr-FR',
    it: 'it-IT',
    es: 'es-ES',
    pt: 'pt-BR',
    uk: 'uk-UA',
    ru: 'ru-RU',
    el: 'el-GR',
    ar: 'ar-SA',
    fa: 'fa-IR',
    ja: 'ja-JP',
    zh: 'zh-CN',
  };
  // Reading pace grows a little with the learner's level: unhurried for beginners, close to natural
  // speed at the top.
  const levelRates: Record<string, number> = { a1: 0.9, a2: 0.95, b1: 1.03, b2: 1.07, c1: 1.11, c2: 1.15 };
  // The neural voices have a livelier base tempo than the system voices; beginners get some of that
  // back, so the natural voice stays clearly slower at A1 and A2.
  const naturalLevelPace: Record<string, number> = { a1: 0.9, a2: 0.95, b1: 1, b2: 1, c1: 1, c2: 1 };
  // The sound a pet makes in place of a spoken "Miau!" or "Wuff!", and while it talks otherwise.
  const petSounds: Partial<Record<CharacterId, { slot: SoundEffect; start: SoundEffect }>> = {
    lilith: { slot: 'meow', start: 'purr' },
    bello: { slot: 'bark', start: 'bark' },
    bird: { slot: 'tweet', start: 'tweet' },
    cow: { slot: 'moo', start: 'moo' },
    horse: { slot: 'neigh', start: 'neigh' },
    giraffe: { slot: 'hum', start: 'hum' },
    elephant: { slot: 'trumpet', start: 'trumpet' },
    snake: { slot: 'hiss', start: 'hiss' },
  };
  // Small animals stand in the smaller slot on stage.
  const smallAnimals: CharacterId[] = ['bello', 'crow', 'seagull', 'fox', 'lilith', 'bird', 'snake'];

  const labels = $derived({
    title: m.story_title({}, { locale: settings.interfaceLocale }),
    reply: m.story_reply({}, { locale: settings.interfaceLocale }),
    finished: m.story_finished({}, { locale: settings.interfaceLocale }),
    next: m.story_next({}, { locale: settings.interfaceLocale }),
    again: m.story_again({}, { locale: settings.interfaceLocale }),
    listen: m.story_listen({}, { locale: settings.interfaceLocale }),
    loadingAudio: m.story_listen_loading({}, { locale: settings.interfaceLocale }),
    continue: m.continue_button({}, { locale: settings.interfaceLocale }),
    tryAgain: m.learning_try_again({}, { locale: settings.interfaceLocale }),
    forYou: m.story_for_you({}, { locale: settings.interfaceLocale }),
    practiceWords: m.story_practice_words({}, { locale: settings.interfaceLocale }),
    petLilith: m.pet_lilith({}, { locale: settings.interfaceLocale }),
    autoRead: m.story_auto_read({}, { locale: settings.interfaceLocale }),
    recapMark: m.story_recap_mark({}, { locale: settings.interfaceLocale }),
  });
  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  // `story` is the playthrough (with its random weather and details); `written` the story as written, for "again".
  // A story left open comes back exactly as it was left: same scene, same answers, same place in the text.
  let story = $state<Story | null>(null);
  let written = $state<Story | null>(null);
  let run = 0;
  let revealed = $state(1);
  let audioReady = $state(true);
  let audioDone = $state(0);
  let audioTotal = $state(0);
  // When audio generation started, so the loading screen can show how long it has taken and how much
  // is left based on the beats already prepared.
  let audioGenerationStart = $state(0);
  let audioGenerationEta = $state(0);
  let orders = $state<number[][]>([]);
  let wrong = $state<Record<number, number[]>>({});
  let solved = $state<Record<number, true>>({});
  // A first finish gets a small celebration; a replay does not.
  let celebrate = $state(false);
  // The questions of a story are its round; the result is the last page of a story read just now,
  // not of one that was already finished when the learner came back.
  const score = new PlayRun();
  let readNow = $state(false);
  let resultOpen = $state(false);
  let transcript = $state<HTMLElement | null>(null);
  let speechSupported = $state(false);
  const lipSync = new LipSync();
  // The word being read aloud lights up in the transcript.
  const marks = new WordMarks();
  // Where a text being read sits in the transcript: its beat, and where it starts in the beat's shown text.
  type Place = { beat: number; at: number } | null;
  // Stops the sentence a natural voice is playing.
  let stopNatural: () => void = () => {};
  // Stories are read aloud unless the learner has switched it off.
  let autoRead = $state(typeof localStorage === 'undefined' || localStorage.getItem(AUTO_READ_KEY) !== 'off');
  let reaction = $state<{ who: CharacterId | 'all'; mood: Mood } | null>(null);
  let petted = $state(false);
  let hearts = $state(0);
  let heartsShown = $state(false);
  let heartsTimer = 0;
  let pettedTimer = 0;
  // Bumped whenever speech is cancelled or replaced, so a running performance knows to stop.
  let performing = 0;
  // Bumped when another story replaces this one, so its audio preparation stops.
  let audioPreparation = 0;
  let effectUntil = 0;
  // Chrome drops utterances that are garbage-collected mid-speech, before their end event fires.
  // Set once the learner leaves the story, so nothing still pending starts speaking or playing sounds.
  let left = false;
  // Without reading aloud, a line's speaker moves their mouth for about as long as the line would
  // take to say, then stops.
  let miming = $state<number | null>(null);
  let mimeTimer = 0;
  // While a question is being read out, its speaker raises an eyebrow.
  let askingAloud = $state(false);
  // Fades out the loudspeaker crackle of an announcement that is being read.
  let crackle: () => void = () => {};
  function silenceCrackle() {
    crackle();
    crackle = () => {};
  }
  let reduceMotion = $state(false);

  const lang = $derived(settings.lang);
  // The story text is in the learning language: it keeps its own direction inside the interface.
  const learningDirection = $derived(scriptDirection(lang));
  // Piper voices need a download first; Edge voices are ready at once.
  const naturalVoices = $derived(settings.clipVoices && naturalReady(settings.lang));
  const name = $derived(settings.firstName);
  const currentIndex = $derived(revealed - 1);
  const current = $derived(story?.beats[currentIndex] ?? null);
  const awaitingAnswer = $derived(isInteractive(current) && !solved[currentIndex]);
  const finished = $derived(Boolean(story) && revealed === story!.beats.length && !awaitingAnswer);
  const lineSpeaker = $derived(
    current?.kind === 'line' ? current.speaker : current?.kind === 'reply' ? current.to : null,
  );
  // Whoever is being read aloud takes the spotlight; otherwise the speaker of the current beat.
  const speaker = $derived(lipSync.speaker ?? lineSpeaker);
  const interactiveIndices = $derived(
    story ? story.beats.flatMap((beat, index) => (isInteractive(beat) ? [index] : [])) : [],
  );
  const firstTry = $derived(interactiveIndices.filter((index) => !wrong[index]?.length).length);
  const answered = $derived(interactiveIndices.filter((index) => solved[index]).length);
  // The last page is still to come: the points of the questions in this story.
  const resultAhead = $derived(finished && readNow && !resultOpen && interactiveIndices.length > 0);
  const ballThrown = $derived(
    Boolean(story?.beats.slice(0, revealed).some((beat) => beat.kind === 'narration' && beat.prop === 'ball')),
  );
  const lilithHappy = $derived(Boolean(story?.cast.includes('lilith')) && castMood('lilith') === 'happy');
  const purring = $derived(current ? [beatSounds(current).start, beatSounds(current).slot].includes('purr') : false);
  const woolRolling = $derived(current?.kind === 'narration' && current.prop === 'wool');
  // Once the eagle has been pointed out, it keeps circling high above the stage.
  const eagleCircling = $derived(
    Boolean(story?.beats.slice(0, revealed).some((beat) => beat.kind === 'narration' && beat.prop === 'eagle')),
  );
  // The announcer only gets a voice cast in stories that have announcements.
  const voiceCast = $derived<Speaker[]>(story ? castFor(story) : []);
  // No countdown here, but the bar follows the work that is actually under way: the voice download
  // first, then the story's clips.
  const audioLoadingProgress = $derived(
    naturalReady(lang) ? (audioTotal ? audioDone / audioTotal : 0) : (naturalState.progress[lang] ?? 0),
  );
  const audioLoadingLabel = $derived(
    naturalReady(lang) ? labels.loadingAudio : m.story_loader_voices({}, { locale: settings.interfaceLocale }),
  );
  // The natural voice download prints its own ETA (seconds left); while it is still running, the
  // loading screen can show how much longer the download will take instead of only a percentage.
  // Once the voices are ready and the story's clips are being generated, the ETA follows the beats
  // already prepared so the learner sees how long the remaining synthesis will take.
  const audioLoadingEta = $derived(
    naturalReady(lang) ? (audioDone < audioTotal ? audioGenerationEta : 0) : (naturalState.remaining[lang] ?? 0),
  );
  // Who is on stage and what they hold so far. Everyone whose first stage cue is an entrance waits
  // in the wings until then; exits send them off, and their own lines bring them back. The room
  // keeps the last `lights` it was given.
  const staging = $derived.by(() => {
    const present = new Set<CharacterId>();
    const holding: Partial<Record<CharacterId, HeldItem>> = {};
    let lights: Lights = 'on';
    if (!story) return { present, holding, lights };
    const cues = (beat: StoryBeat, member: CharacterId) =>
      beat.kind === 'narration' || beat.kind === 'line'
        ? {
            enters: Boolean(beat.enters?.includes(member)),
            other: Boolean(beat.exits?.includes(member)) || (beat.kind === 'line' && beat.speaker === member),
          }
        : { enters: false, other: false };
    for (const member of story.cast) {
      const first = story.beats.find((beat) => cues(beat, member).enters || cues(beat, member).other);
      if (!first || !cues(first, member).enters) present.add(member);
    }
    for (const beat of story.beats.slice(0, revealed)) {
      if (beat.kind !== 'narration' && beat.kind !== 'line') continue;
      lights = beat.lights ?? lights;
      for (const member of beat.enters ?? []) present.add(member);
      if (beat.kind === 'line') present.add(beat.speaker);
      for (const member of beat.exits ?? []) present.delete(member);
      for (const [member, item] of Object.entries(beat.holds ?? {}) as [CharacterId, HeldItem | null][]) {
        if (item) holding[member] = item;
        else delete holding[member];
      }
    }
    return { present, holding, lights };
  });
  const onStage = $derived(story ? story.cast.filter((member) => staging.present.has(member)) : []);

  // Roughly every third longer word is lost in the noise of a `noisy` line.
  function drownedWords(text: string) {
    let count = 0;
    return text.split(/(\s+)/).map((part) => ({ text: part, lost: /\p{L}{4,}/u.test(part) && ++count % 3 === 2 }));
  }
  function isInteractive(beat: StoryBeat | null): beat is Extract<StoryBeat, { kind: 'question' | 'reply' }> {
    return beat?.kind === 'question' || beat?.kind === 'reply';
  }
  function say(text: string) {
    return fillName(text, name);
  }
  function canSpeak() {
    return (
      !left && typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
    );
  }
  function wait(ms: number) {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
  }
  function playCue(effect: SoundEffect | null) {
    if (!effect || !settings.sound) return;
    playSoundEffect(true, effect);
    effectUntil = Math.max(effectUntil, performance.now() + soundEffectSeconds[effect] * 1000);
  }
  async function waitForCue() {
    const remaining = effectUntil - performance.now();
    effectUntil = 0;
    if (remaining > 0) await wait(remaining);
  }
  function shuffledOrder(length: number) {
    const order = Array.from({ length }, (_, index) => index);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [order[index], order[swap]] = [order[swap]!, order[index]!];
    }
    return order;
  }
  function readCompleted(): string[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(COMPLETED_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }
  function markCompleted(id: string) {
    // Every question right on the first try, in any story (replays too), earns the story reward.
    if (interactiveIndices.length > 0 && firstTry === interactiveIndices.length) unlockCosmetic('story');
    const completed = readCompleted();
    if (!completed.includes(id)) {
      celebrate = true;
      try {
        localStorage.setItem(COMPLETED_KEY, JSON.stringify([...completed, id]));
      } catch {
        /* A full storage must not swallow the completion, the streak or the recap. */
      }
      recordActivity('story', { id });
      void settings.recordStreak('story_completed');
    }
  }
  function castFor(next: Story): Speaker[] {
    return [
      ...next.cast,
      ...(next.beats.some((beat) => beat.kind === 'narration' && beat.announcement) ? ['announcer' as const] : []),
    ];
  }
  function start(next: Story) {
    cancelSpeech();
    const preparation = ++audioPreparation;
    clearNaturalAudio();
    run += 1;
    const thisRun = run;
    written = next;
    const playthrough = recordedStories(settings.lang) ? pinnedPlaythrough(next) : withWeather(withDetails(next));
    story = playthrough;
    revealed = 1;
    wrong = {};
    solved = {};
    celebrate = false;
    score.restart();
    readNow = true;
    resultOpen = false;
    orders = playthrough.beats.map((beat) => (isInteractive(beat) ? shuffledOrder(beat.options.length) : []));
    reaction = null;
    audioDone = 0;
    audioTotal = playthrough.beats.length;
    audioGenerationStart = 0;
    audioGenerationEta = 0;
    if (settings.clipVoices && naturalSupported()) {
      audioReady = false;
      void prepareAndPresent(playthrough, castFor(playthrough), settings.lang, preparation, thisRun);
      return;
    }
    audioReady = true;
    presentBeat(playthrough.beats[0], 0);
  }
  // Puts a saved playthrough back on the page without reading a word aloud: the learner came back to
  // the place they left, not to a new performance. If its audio was still loading, the loading screen
  // resumes at the part already prepared.
  function restore(progress: SavedProgress) {
    cancelSpeech();
    const thisRun = ++run;
    written = progress.written;
    story = progress.story;
    revealed = progress.revealed;
    wrong = progress.wrong;
    solved = progress.solved;
    orders = progress.orders;
    reaction = null;
    score.restart();
    for (const share of solvedShares(story.beats.length, solved, wrong)) score.answer(share);
    score.gain = { id: 0, points: 0 };
    readNow = !finished;
    resultOpen = false;
    const total = progress.story.beats.length;
    audioTotal = total;
    audioDone = Math.min(progress.audioDone, total);
    const resume = settings.clipVoices && naturalSupported() && audioDone < total;
    audioReady = !resume;
    if (resume) {
      const preparation = ++audioPreparation;
      void prepareRestored(progress.story, castFor(progress.story), settings.lang, preparation, thisRun, audioDone);
    }
  }
  // A beat's sound: played where the text has onomatopoeia ("klirr!", "Miau!") when read aloud,
  // otherwise as the beat appears. Lilith purrs and Bello barks whenever they talk.
  function beatSounds(beat: StoryBeat): { start: SoundEffect | null; slot: SoundEffect | null } {
    if (beat.kind === 'narration' && beat.announcement) return { start: beat.sfx ?? 'gong', slot: beat.sfx ?? null };
    if (beat.kind === 'narration') return { start: beat.sfx ?? null, slot: beat.sfx ?? null };
    if (beat.kind !== 'line') return { start: null, slot: null };
    const pet = petSounds[beat.speaker];
    return { start: beat.sfx ?? pet?.start ?? null, slot: beat.sfx ?? pet?.slot ?? null };
  }
  function beatSound(beat: StoryBeat): SoundEffect | null {
    if (left || (beat.kind !== 'narration' && beat.kind !== 'line')) return null;
    const sounds = beatSounds(beat);
    return splitSounds(textIn(beat.text, lang), lang).some((part) => part.kind === 'sound')
      ? sounds.slot
      : sounds.start;
  }
  // With auto-read the beat is read aloud (sounds included); without it, its sound plays and a
  // practice word in the line is still pronounced by whoever says it, after the sound has ended.
  function presentBeat(beat: StoryBeat | undefined, index: number) {
    if (!beat) return;
    if (autoRead && canSpeak()) {
      readBeat(beat, index);
      return;
    }
    const sound = beatSound(beat);
    if (beat.kind === 'line' && beat.word && canSpeak()) {
      void perform(beat.word, beat.speaker, index, moodFor(beat), sound);
      return;
    }
    if (sound) playCue(sound);
    if (beat.kind === 'line') mime(index, textIn(beat.text, lang));
  }
  function mime(index: number, text: string) {
    miming = index;
    clearTimeout(mimeTimer);
    mimeTimer = window.setTimeout(() => (miming = null), Math.min(6000, 900 + text.length * 55));
  }
  // `replay` is the learner asking to hear a beat again: then its words light up as they are spoken.
  // The first reading leaves the text alone, so the learner listens before reading along.
  function readBeat(beat: StoryBeat, index: number, replay = false) {
    const sounds = beatSounds(beat);
    if (beat.kind === 'narration' && beat.announcement) void announce(say(textIn(beat.text, lang)), index, replay);
    else if (beat.kind === 'narration')
      void perform(
        say(textIn(beat.text, lang)),
        'narrator',
        index,
        'neutral',
        sounds.start,
        sounds.slot,
        false,
        replay,
      );
    else if (beat.kind === 'line')
      void perform(
        say(textIn(beat.text, lang)),
        beat.speaker,
        index,
        moodFor(beat),
        sounds.start,
        sounds.slot,
        beat.noisy,
        replay,
      );
    else if (beat.kind === 'question')
      void perform(
        say(textIn(beat.prompt, lang)),
        beat.asker ?? 'narrator',
        index,
        'curious',
        null,
        null,
        false,
        replay,
      );
  }
  function toggleAutoRead() {
    autoRead = !autoRead;
    localStorage.setItem(AUTO_READ_KEY, autoRead ? 'on' : 'off');
    if (autoRead && current) readBeat(current, currentIndex);
    else if (!autoRead) cancelSpeech();
  }
  // Faces in the scene: whoever is talking shows the line's mood, a loud sound startles everyone,
  // and answering makes the character you talk to (or the whole cast) react.
  function castMood(member: CharacterId): Mood {
    if (member === 'lilith' && petted) return 'happy';
    if (member === 'lilith' && current?.kind === 'narration' && current.sfx === 'purr') return 'happy';
    if (reaction && (reaction.who === 'all' || reaction.who === member)) return reaction.mood;
    // A question being read out lifts the speaker's eyebrow, whatever the rest of the line's mood.
    if (askingAloud && lipSync.speaker === member) return 'curious';
    const face = current?.kind === 'narration' || current?.kind === 'line' ? current.faces?.[member] : undefined;
    if (face) return face;
    if (current?.kind === 'narration' && current.sfx && startlingSounds.includes(current.sfx)) return 'surprised';
    if (current?.kind === 'line' && current.speaker === member) return moodFor(current);
    if (current?.kind === 'question' && current.asker === member) return 'curious';
    if (current?.kind === 'reply' && current.to === member) return 'curious';
    return 'neutral';
  }
  // Hearts rise above Lilith only when she is happy and purring (being petted, or a purring beat);
  // a burst plays out even if her mood moves on.
  function burstHearts() {
    hearts += 1;
    heartsShown = true;
    clearTimeout(heartsTimer);
    heartsTimer = window.setTimeout(() => (heartsShown = false), 2200);
  }
  function petLilith() {
    if (settings.sound) cancelSpeech();
    playCue('purr');
    petted = true;
    burstHearts();
    clearTimeout(pettedTimer);
    pettedTimer = window.setTimeout(() => (petted = false), 1600);
  }
  function storyForYou() {
    return generateStory(settings.lang, settings.vocabularyLevel, settings.includeLowerVocabulary);
  }
  // Unread stories in level order first, picked at random within the nearest level so the same story
  // does not open every time. After a written story, a story made from the learner's own words
  // follows whenever there are words to practise; once everything is read, written stories and
  // generated ones take turns.
  function pickStory(skip?: string): Story {
    const pool = storiesFor(settings.lang, settings.vocabularyLevel, settings.includeLowerVocabulary);
    const completed = readCompleted();
    const unreadAll = pool.filter((candidate) => !completed.includes(candidate.id) && candidate.id !== skip);
    const nearest = unreadAll.filter((candidate) => candidate.level === unreadAll[0]?.level);
    const unread = nearest.length ? nearest[Math.floor(Math.random() * nearest.length)] : undefined;
    if (story && !story.generated && (!unread || hasMissedWords(settings.lang))) {
      const generated = storyForYou();
      if (generated) return generated;
    }
    if (unread) return unread;
    const others = pool.filter((candidate) => candidate.id !== skip);
    const candidates = others.length ? others : pool;
    // storiesFor() always returns at least one story for a playable language and level.
    return candidates[Math.floor(Math.random() * candidates.length)]!;
  }
  function advance() {
    if (resultAhead) {
      cancelSpeech();
      resultOpen = true;
      return;
    }
    if (!story || awaitingAnswer || revealed >= story.beats.length) return;
    revealed += 1;
    reaction = null;
    const beat = story.beats[revealed - 1]!;
    presentBeat(beat, revealed - 1);
    if (revealed === story.beats.length && !isInteractive(beat) && !story.generated) markCompleted(story.id);
  }
  // On a desktop: Enter continues (or starts the next story), a number answers the open question.
  function handleStoryKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input, textarea, select, [contenteditable="true"], button, a, dialog')) return;
    if (awaitingAnswer && current && isInteractive(current)) {
      if (!/^[1-9]$/u.test(event.key)) return;
      const option = (orders[currentIndex] ?? [])[Number(event.key) - 1];
      if (option === undefined) return;
      event.preventDefault();
      choose(option);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (finished && !resultAhead) start(pickStory(story?.id));
    else advance();
  }

  function choose(option: number, index = currentIndex) {
    if (!story) return;
    const beat = story.beats[index]!;
    if (!isInteractive(beat)) return;
    if (!awaitingAnswer) return;
    const who = beat.kind === 'reply' ? beat.to : 'all';
    reaction = { who, mood: option === 0 ? 'happy' : 'curious' };
    if (option === 0) {
      if (beat.focus && !wrong[index]?.length) clearMissedWord(lang, beat.focus, true);
      solved = { ...solved, [index]: true };
      if (settings.sound) cancelSpeech();
      score.answer(questionShare(wrong[index]?.length ?? 0));
      playComboSound(settings.sound, score.combo);
      haptic('success');
      if (revealed === story.beats.length && !story.generated) markCompleted(story.id);
      void continueAfter(beat);
      return;
    }
    if (beat.focus) {
      recordMissedWord(lang, beat.focus);
      markWordForRepeat(lang, beat.focus, Date.now(), 'story');
    }
    wrong = { ...wrong, [index]: [...(wrong[index] ?? []), option] };
    if (settings.sound) cancelSpeech();
    playErrorSound(settings.sound, 'vocab');
    haptic('error');
  }
  // A right answer carries the story on by itself: after the chime, whoever asked pronounces the
  // practised word, then the next beat follows (unless the learner already moved on).
  async function continueAfter(beat: Extract<StoryBeat, { kind: 'question' | 'reply' }>) {
    const at = { run, revealed };
    const still = () => at.run === run && at.revealed === revealed;
    await wait(450);
    if (!still()) return;
    const asker = beat.kind === 'question' ? beat.asker : beat.to;
    if (beat.word && asker && canSpeak()) await perform(beat.word, asker, null, 'happy');
    else await wait(500);
    if (still()) advance();
  }
  // Reads a text in the speaker's voice: sentence by sentence for intonation, with the beat's sound
  // effect in place of any onomatopoeia. Resolves when done or when something else starts speaking.
  // `shown` says the text is the beat's text as shown, so its words light up as they are spoken.
  async function perform(
    text: string,
    speaker: Speaker,
    beat: number | null,
    mood: Mood,
    startSound: SoundEffect | null = null,
    slotSound: SoundEffect | null = null,
    noisy = false,
    shown = false,
  ) {
    if (!canSpeak()) return;
    const token = ++performing;
    // Only a replay highlights words; a normal read must not inherit an old replay's mark.
    marks.clear();
    silenceVoices();
    silenceCrackle();
    await waitForCue();
    if (token !== performing) return;
    const parts = splitSounds(text, lang);
    if (startSound && !parts.some((part) => part.kind === 'sound')) {
      // The cue gets the stage to itself: the voice starts only once the effect has rung out.
      playCue(startSound);
      await waitForCue();
      if (token !== performing) return;
    }
    if (speaker === 'narrator') lipSync.stop();
    else lipSync.start(speaker, beat);
    let cursor = 0;
    for (const part of parts) {
      if (token !== performing) return;
      if (part.kind === 'say') {
        const at = text.indexOf(part.text, cursor);
        cursor = at + part.text.length;
        await speakSentences(part.text, speaker, mood, token, noisy, shown && beat !== null ? { beat, at } : null);
      } else if (slotSound && settings.sound) {
        playCue(slotSound);
        if (speaker !== 'narrator') lipSync.pulse(Math.min(soundEffectSeconds[slotSound], 0.9));
        await waitForCue();
      } else {
        await wait(250);
      }
    }
    if (token === performing) {
      lipSync.stop();
      marks.clear();
      askingAloud = false;
    }
  }
  // A station announcement: the narrator sets the scene ("Der Lautsprecher knackt:"), then the gong
  // sounds and the quoted part comes over a crackling loudspeaker, still in the narrator's voice.
  async function announce(text: string, beat: number, shown: boolean) {
    if (!canSpeak()) return;
    const quote = text.match(/^(.*?)[„“"«»]([^„“”"«»]+)[“”"«»]\s*$/su);
    if (!quote) {
      await perform(text, 'narrator', beat, 'neutral', 'gong', null, false, shown);
      return;
    }
    const token = ++performing;
    marks.clear();
    silenceVoices();
    silenceCrackle();
    lipSync.stop();
    await waitForCue();
    if (token !== performing) return;
    const intro = quote[1]!.replace(/[\s:,–—-]+$/u, '');
    if (/\p{L}/u.test(intro))
      await speakSentences(intro, 'narrator', 'neutral', token, false, shown ? { beat, at: 0 } : null);
    if (token !== performing) return;
    marks.clear();
    playCue('gong');
    await waitForCue();
    if (token !== performing) return;
    crackle = startCrackle(settings.sound);
    await speakSentences(
      quote[2]!,
      'narrator',
      'neutral',
      token,
      false,
      shown ? { beat, at: text.indexOf(quote[2]!, quote[1]!.length) } : null,
    );
    silenceCrackle();
    if (token === performing) marks.clear();
  }
  function storyNaturalRate() {
    return (levelRates[settings.vocabularyLevel] ?? 1) * (naturalLevelPace[settings.vocabularyLevel] ?? 1);
  }
  // `token` null: the background job (see prepareStoryAudio), which keeps going after the page closed.
  const stale = (token: number | null) => token !== null && token !== audioPreparation;
  async function prepareNaturalText(
    text: string,
    speaker: Speaker,
    mood: Mood,
    cast: Speaker[],
    language: Language,
    token: number | null,
  ) {
    if (stale(token)) return;
    try {
      await synthesizeNatural(pronounceable(text, language).text, speaker, mood, cast, language, storyNaturalRate());
    } catch {
      // Playback falls back to the system voice.
    }
  }
  async function prepareNaturalRead(
    text: string,
    speaker: Speaker,
    mood: Mood,
    cast: Speaker[],
    language: Language,
    token: number | null,
  ) {
    for (const part of splitSounds(text, language)) {
      if (stale(token)) return;
      if (part.kind === 'say') await prepareNaturalText(part.text, speaker, mood, cast, language, token);
    }
  }
  async function prepareBeatAudio(beat: StoryBeat, cast: Speaker[], language: Language, token: number | null) {
    if (beat.kind === 'narration' && beat.announcement) {
      const text = say(textIn(beat.text, language));
      const quote = text.match(/^(.*?)[„“"«»]([^„“”"«»]+)[“”"«»]\s*$/su);
      if (!quote) {
        await prepareNaturalRead(text, 'narrator', 'neutral', cast, language, token);
        return;
      }
      const intro = quote[1]!.replace(/[\s:,–—-]+$/u, '');
      if (/\p{L}/u.test(intro)) await prepareNaturalText(intro, 'narrator', 'neutral', cast, language, token);
      if (stale(token)) return;
      await prepareNaturalText(quote[2]!, 'narrator', 'neutral', cast, language, token);
      return;
    }
    if (beat.kind === 'narration') {
      await prepareNaturalRead(say(textIn(beat.text, language)), 'narrator', 'neutral', cast, language, token);
    } else if (beat.kind === 'line') {
      await prepareNaturalRead(say(textIn(beat.text, language)), beat.speaker, moodFor(beat), cast, language, token);
      if (stale(token)) return;
      if (beat.word) await prepareNaturalText(beat.word, beat.speaker, moodFor(beat), cast, language, token);
    } else if (beat.kind === 'question') {
      await prepareNaturalText(
        say(textIn(beat.prompt, language)),
        beat.asker ?? 'narrator',
        'curious',
        cast,
        language,
        token,
      );
    }
  }
  // A background job per playthrough (its texts, details filled in), so leaving the story does not
  // stop it: the clips land in the voice cache, and coming back joins the job that is still running.
  function storyAudioJobKey(next: Story, language: Language) {
    let hash = 0;
    for (const char of JSON.stringify(next.beats)) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
    return `story-audio|${language}|${settings.clipVoiceKey}|${next.id}|${hash >>> 0}`;
  }
  async function prepareStoryAudio(next: Story, cast: Speaker[], language: Language, token: number, from = 0) {
    if (!audioGenerationStart) audioGenerationStart = performance.now();
    const counted = audioDone;
    await runJob(
      storyAudioJobKey(next, language),
      textIn(next.title, language),
      '/stories',
      async (control) => {
        for (const [index, beat] of next.beats.entries()) {
          if (index < from) continue;
          if (control.cancelled() || !naturalReady(language) || !settings.clipVoices) return;
          await prepareBeatAudio(beat, cast, language, null);
          control.progress({ done: index + 1, total: next.beats.length });
        }
      },
      (progress) => {
        if (token !== audioPreparation || left || !progress.total) return;
        audioDone = Math.max(audioDone, progress.done);
        // Estimate how long the remaining beats will take based on the ones prepared in this visit.
        const elapsed = performance.now() - audioGenerationStart;
        const prepared = Math.max(1, audioDone - counted);
        audioGenerationEta = remainingSeconds(elapsed, prepared, audioTotal - audioDone);
      },
    );
  }
  // Loads the voices and prepares the story's clips up to the last beat. `from` lets a restored
  // playthrough continue where its loading stopped instead of preparing everything again.
  async function prepareAudio(
    next: Story,
    cast: Speaker[],
    language: Language,
    token: number,
    thisRun: number,
    from = 0,
  ) {
    try {
      await prepareNatural(language);
    } catch {}
    if (token !== audioPreparation || thisRun !== run || left) return false;
    if (naturalReady(language) && settings.clipVoices) {
      try {
        await prepareStoryAudio(next, cast, language, token, from);
        // The loader disappears at this point; a small bing says the clips are ready to hear.
        if (from < next.beats.length && token === audioPreparation && thisRun === run && !left)
          playBing(settings.sound);
      } catch {}
    }
    return token === audioPreparation && thisRun === run && !left;
  }
  async function prepareAndPresent(next: Story, cast: Speaker[], language: Language, token: number, thisRun: number) {
    if (!(await prepareAudio(next, cast, language, token, thisRun))) return;
    audioReady = true;
    presentBeat(next.beats[0], 0);
  }
  // A restored story keeps the place it was left at; only the audio still missing is prepared.
  async function prepareRestored(
    next: Story,
    cast: Speaker[],
    language: Language,
    token: number,
    thisRun: number,
    from: number,
  ) {
    if (!(await prepareAudio(next, cast, language, token, thisRun, from))) return;
    audioReady = true;
  }
  // The neural voice reads the passage in one piece: it sees the commas, questions and
  // exclamations together, so the melody carries across the message and its tempo stays even.
  // A spaced dash is split off as a short thinking break (see synthesizeNatural). System voices
  // still read sentence by sentence, each with its own melody and a short breath.
  async function speakSentences(
    text: string,
    speaker: Speaker,
    mood: Mood,
    token: number,
    noisy: boolean,
    place: Place,
  ) {
    if (naturalVoices) {
      const clip = await synthesizeNatural(
        pronounceable(text, lang).text,
        speaker,
        mood,
        voiceCast,
        lang,
        storyNaturalRate(),
      ).catch(() => null);
      if (token !== performing) return;
      if (clip) {
        await playSentence(clip, text, speaker, noisy, place, token);
        return;
      }
    }
    const parts = sentences(text);
    let cursor = 0;
    for (const [index, sentence] of parts.entries()) {
      if (token !== performing) return;
      const at = text.indexOf(sentence, cursor);
      cursor = at + sentence.length;
      const where = place && { beat: place.beat, at: place.at + at };
      await speakSentence(sentence, speaker, mood, noisy, where, token);
      if (index < parts.length - 1 && token === performing) await wait(pauseAfter[intonationOf(sentence)]);
    }
  }
  function speakSentence(sentence: string, speaker: Speaker, mood: Mood, noisy: boolean, place: Place, token: number) {
    return new Promise<void>((resolve) => {
      const locale = speechLocales[lang] ?? lang;
      const baseRate = levelRates[settings.vocabularyLevel] ?? 1;
      let safety = 0;
      const done = () => {
        clearTimeout(safety);
        resolve();
      };
      const { text: spoken, written } = pronounceable(sentence, lang);
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = locale;
      applyVoice(utterance, speaker, lang, locale, voiceCast, baseRate, mood, settings.dialects);
      // Under a roaring plane the voice is barely carrying.
      if (noisy) utterance.volume *= 0.45;
      if (speaker !== 'narrator' && speaker !== 'announcer') lipSync.track(utterance, spoken);
      if (place) {
        // Engines that report word boundaries move the highlight exactly; until one arrives, it is paced.
        let exact = false;
        utterance.addEventListener('start', () => {
          if (token === performing && !exact)
            marks.pace(place.beat, place.at, sentence, (sentence.length * 70) / utterance.rate);
        });
        utterance.addEventListener('boundary', (event) => {
          if (token !== performing || (event.name && event.name !== 'word')) return;
          exact = true;
          marks.mark(place.beat, place.at, sentence, written(event.charIndex));
        });
      }
      askingAloud = intonationOf(sentence) === 'question';
      utterance.addEventListener('end', () => (askingAloud = false));
      utterance.addEventListener('end', done);
      utterance.addEventListener('error', done);
      window.speechSynthesis.speak(utterance);
      // Some engines never fire `end`; the story must not hang on them.
      safety = window.setTimeout(done, 4000 + (sentence.length * 110) / baseRate);
    });
  }
  // A sentence in a natural voice: its length is known, so the mouth and the highlight are paced to it.
  async function playSentence(
    clip: NaturalClip,
    sentence: string,
    speaker: Speaker,
    noisy: boolean,
    place: Place,
    token: number,
  ) {
    const playing = playNatural(clip, noisy ? 0.45 : 1);
    stopNatural = playing.stop;
    const milliseconds = playing.seconds * 1000;
    if (speaker !== 'narrator' && speaker !== 'announcer') lipSync.follow(sentence, milliseconds);
    // The natural clip knows its real position, so the highlight follows the audio clock.
    if (place) marks.follow(place.beat, place.at, sentence, playing.seconds, playing.position);
    askingAloud = /\?/u.test(sentence);
    await Promise.race([playing.done, wait(milliseconds + 1500)]);
    if (token === performing) askingAloud = false;
  }
  // Stops whatever voice is speaking, system or natural.
  function silenceVoices() {
    stopNatural();
    stopNatural = () => {};
    if (canSpeak()) window.speechSynthesis.cancel();
  }
  function cancelSpeech() {
    performing += 1;
    lipSync.stop();
    marks.clear();
    silenceCrackle();
    askingAloud = false;
    miming = null;
    stopNatural();
    stopNatural = () => {};
    if (canSpeak()) window.speechSynthesis.cancel();
  }

  // A new level (or the "include lower levels" toggle) means a different story pool. A saved
  // playthrough keeps its turn; only after it has been put back does a drawn story take over.
  $effect(() => {
    settings.vocabularyLevel;
    settings.includeLowerVocabulary;
    untrack(() => {
      const progress = readProgress();
      if (progress) {
        restore(progress);
        return;
      }
      start(pickStory());
    });
  });
  // The playthrough survives leaving the page, so coming back continues where the learner stopped.
  $effect(() => {
    story;
    written;
    revealed;
    wrong;
    solved;
    orders;
    if (!story) return;
    untrack(saveProgress);
  });
  $effect(() => {
    revealed;
    solved;
    void tick().then(() => transcript?.scrollTo({ top: transcript.scrollHeight, behavior: 'smooth' }));
  });
  $effect(() => {
    if (lilithHappy && purring) untrack(burstHearts);
  });
  // With natural voices chosen, they are downloaded (once) or loaded as the story opens.
  $effect(() => {
    const language = settings.lang;
    if (settings.clipVoices) untrack(() => void prepareNatural(language));
  });

  // Leaving the story (another page, or the tab going away) silences it at once: speech, sound
  // effects still ringing out, and anything queued to follow a right answer.
  function leave() {
    writeProgress();
    left = true;
    run += 1;
    audioPreparation += 1;
    cancelSpeech();
    stopSoundEffects();
  }

  onMount(() => {
    if (!settings.firstName) void goto('/', { replace: true });
    speechSupported = canSpeak();
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onPageHide = () => leave();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) left = false;
    };
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      leave();
      // The clips prepared for this story stay in memory: returning to it resumes loading instead of
      // generating them again. A newly started story still clears the cache.
      clearTimeout(progressTimer);
      clearTimeout(heartsTimer);
      clearTimeout(pettedTimer);
      clearTimeout(mimeTimer);
    };
  });
</script>

<!-- A beat's text with the word being read aloud highlighted -->
{#snippet marked(text: string, beat: number)}
  {@const mark = marks.current?.beat === beat ? marks.current : null}
  {#if mark}{text.slice(0, mark.start)}<mark class="story-word">{text.slice(mark.start, mark.end)}</mark>{text.slice(
      mark.end,
    )}{:else}{text}{/if}
{/snippet}

<svelte:window onkeydown={handleStoryKeydown} />

{#if story && !audioReady}
  <StoryAudioLoader
    {story}
    title={textIn(story.title, lang)}
    level={story.level}
    label={audioLoadingLabel}
    {lang}
    progress={audioLoadingProgress}
    part={audioDone}
    total={audioTotal}
    voice={naturalNarratorVoice(lang)}
    eta={audioLoadingEta}
    jobKey={storyAudioJobKey(story, lang)}
  />
{/if}

{#snippet finishActions()}
  <button type="button" class="btn-play btn-play-ink story-primary" onclick={() => start(pickStory(story?.id))}
    >{labels.next}</button
  >
  <button type="button" class="btn-play story-secondary" onclick={() => written && start(written)}
    >{labels.again}</button
  >
  {#if !story?.generated}<button
      type="button"
      class="btn-play btn-play-sun"
      onclick={() => {
        const generated = storyForYou();
        if (generated) start(generated);
      }}>{labels.practiceWords}</button
    >{/if}
{/snippet}

{#if story && audioReady && resultOpen}
  <!-- The last page: the place of the story, with what the learner understood of it -->
  <section class="story-end" aria-label={labels.title} dir={interfaceDirection} lang={settings.interfaceLocale}>
    <span class="story-end-place" aria-hidden="true"><StoryScene scene={story.scene} weather={story.weather} /></span>
    <header class="story-header">
      <h1 {lang} dir={learningDirection}>{textIn(story.title, lang)}</h1>
    </header>
    <ConfettiBurst active={celebrate && score.stars < 3} />
    <RunResult run={score} character={story.cast[0] ?? 'mia'}>
      <p class="story-end-note">{labels.finished}</p>
      {#snippet actions()}{@render finishActions()}{/snippet}
    </RunResult>
  </section>
{:else if story && audioReady}
  <section class="story-view" aria-label={labels.title}>
    {#if speechSupported}<button
        type="button"
        class="btn-play btn-play-round story-auto-read"
        class:btn-play-ink={autoRead}
        onclick={toggleAutoRead}
        aria-pressed={autoRead}
        aria-label={labels.autoRead}
        title={labels.autoRead}
        >{#if autoRead}<IconVolume aria-hidden="true" />{:else}<IconVolumeOff aria-hidden="true" />{/if}</button
      >{/if}
    <header class="story-header" dir={interfaceDirection} lang={settings.interfaceLocale}>
      <p>{story.generated ? labels.forYou : labels.title} · {story.level.toUpperCase()}</p>
      <h1 {lang} dir={learningDirection}>{textIn(story.title, lang)}</h1>
      {#if interactiveIndices.length}<RunHud run={score} done={answered} total={interactiveIndices.length} />{/if}
    </header>

    <div class="story-stage">
      <StoryScene scene={story.scene} weather={story.weather} />
      <!-- Like on a theatre stage, the house lights go down while someone talks -->
      <div class="story-dark" class:on={speaker !== null} aria-hidden="true"></div>
      <!-- The room's own light: one harsh lamp over a dark table (an interrogation) or a power cut -->
      <div
        class="story-gloom"
        class:on={staging.lights !== 'on'}
        class:off={staging.lights === 'off'}
        aria-hidden="true"
      >
        {#if staging.lights === 'lamp'}<span></span>{/if}
      </div>
      <div class="story-cast" class:blackout={staging.lights === 'off'}>
        <!-- Characters walk on when they enter (a guest after knocking) and dash off when they leave -->
        {#each onStage as member (member)}
          <figure
            class:active={speaker === member}
            class:speaking={lipSync.speaker === member}
            class:dimmed={speaker !== null && speaker !== member}
            class:pet={smallAnimals.includes(member)}
            animate:flip={{ duration: reduceMotion ? 0 : 350 }}
            in:fly={{ x: -140, duration: reduceMotion ? 0 : 520 }}
            out:fly={{ x: 320, duration: reduceMotion ? 0 : 480 }}
          >
            <span class="story-beam" aria-hidden="true"></span>
            <StoryCharacter
              id={member}
              mood={castMood(member)}
              holding={staging.holding[member] ?? null}
              talking={!lipSync.speaker &&
                miming === currentIndex &&
                current?.kind === 'line' &&
                current.speaker === member}
              mouth={lipSync.speaker === member ? lipSync.open : null}
              label={textIn(characterNames[member], lang)}
              purring={member === 'lilith' && purring}
            />
            {#if member === 'lilith'}<button
                type="button"
                class="story-pet"
                onclick={petLilith}
                aria-label={labels.petLilith}
              ></button>{/if}
            {#if member === 'lilith' && heartsShown}
              {#key hearts}<span class="story-hearts" aria-hidden="true"
                  >{#each [0, 1, 2] as heart (heart)}<svg viewBox="0 0 24 22" style:--heart={heart}
                      ><path
                        d="M12 21C5.2 15.4 1 11.6 1 7.1A5.6 5.6 0 0 1 12 5.2 5.6 5.6 0 0 1 23 7.1c0 4.5-4.2 8.3-11 13.9Z"
                      /></svg
                    >{/each}</span
                >{/key}
            {/if}
            {#if member === 'bello' && ballThrown}<span class="story-ball" style:--ball={story.ball} aria-hidden="true"
                ><span></span></span
              >{/if}
            <figcaption>{textIn(characterNames[member], lang)}</figcaption>
          </figure>
        {/each}
      </div>
      {#if woolRolling}
        <!-- A ball of wool rolls across the room, with Lilith hard on its heels -->
        {#key currentIndex}<span class="story-wool" aria-hidden="true"
            ><svg viewBox="0 0 24 24"
              ><circle cx="12" cy="12" r="10" fill="#e0647a" /><path
                d="M4 9q8-4 16 2M3.5 14q9-5 17 1M7 20q4-9 12-14M6 5q2 9 10 16"
                fill="none"
                stroke="#b33a52"
                stroke-width="1.4"
                stroke-linecap="round"
              /></svg
            ></span
          >{/key}
      {/if}
      {#if eagleCircling}
        <!-- A golden eagle glides in and keeps circling above the peaks, slowly beating its wings -->
        <span class="story-eagle" aria-hidden="true"
          ><svg viewBox="0 0 64 30"
            ><path d="M32 13Q22 3 4 5L0 6l4 1.5L.5 9.5l4.5.5-2.5 2.5 5-.5-1 3q8-2 13 1 5 2 12-3Z" fill="#6b4226" /><path
              d="M32 13q10-10 28-8l4 1-4 1.5 3.5 2-4.5.5 2.5 2.5-5-.5 1 3q-8-2-13 1-5 2-12-3Z"
              fill="#6b4226"
            /><ellipse cx="32" cy="16" rx="5" ry="9" fill="#5a361e" /><circle
              cx="32"
              cy="7.5"
              r="3.8"
              fill="#c99a3e"
            /><path d="M30.6 9.5h2.8l-1.4 3Z" fill="#e6b52e" /><path d="M28.5 23l3.5 6 3.5-6Z" fill="#4a2c18" /></svg
          ></span
        >
      {/if}
    </div>

    <ol class="story-transcript" bind:this={transcript} {lang} dir={learningDirection} aria-live="polite">
      {#each story.beats.slice(0, revealed) as beat, index (index)}
        {#if beat.kind === 'narration'}
          <li class="story-narration" class:story-announcement={beat.announcement}>
            {#if beat.announcement}<IconAnnouncement class="story-announcement-icon" aria-hidden="true" />{/if}
            <p>{@render marked(say(textIn(beat.text, lang)), index)}</p>
            {#if speechSupported}<button
                type="button"
                class="btn-play btn-play-round btn-play-sm story-listen"
                onclick={() => readBeat(beat, index, true)}
                aria-label={labels.listen}><IconVolume aria-hidden="true" /></button
              >{/if}
          </li>
        {:else if beat.kind === 'line'}
          <li class="story-line" class:current={index === currentIndex} class:speaking={lipSync.beat === index}>
            <span class="story-avatar" aria-hidden="true"
              ><StoryCharacter id={beat.speaker} mood={moodFor(beat)} still /></span
            >
            <div class="story-bubble">
              <b>{textIn(characterNames[beat.speaker], lang)}</b>
              {#if beat.noisy && index === currentIndex}
                <!-- While the plane roars, some words are lost; they come back once the story moves on -->
                <p>
                  {#each drownedWords(say(textIn(beat.text, lang))) as part, at (at)}{#if part.lost}<span
                        class="story-drowned">{part.text}</span
                      >{:else}{part.text}{/if}{/each}
                </p>
              {:else}
                <p>{@render marked(say(textIn(beat.text, lang)), index)}</p>
              {/if}
            </div>
            {#if speechSupported}<button
                type="button"
                class="btn-play btn-play-round btn-play-sm story-listen"
                onclick={() => readBeat(beat, index, true)}
                aria-label={labels.listen}><IconVolume aria-hidden="true" /></button
              >{/if}
          </li>
        {:else if beat.kind === 'question' && solved[index]}
          <!-- An open question is asked above the answers; once solved it joins the transcript -->
          <li class="story-question solved">
            <span class="story-question-badge" aria-hidden="true"><IconQuestion /></span>
            <div>
              <p>{say(textIn(beat.prompt, lang))}</p>
              <span class="story-answer"><IconCheck aria-hidden="true" />{say(textIn(beat.options[0]!, lang))}</span>
            </div>
          </li>
        {:else if beat.kind === 'reply' && solved[index]}
          <li class="story-line story-line--you">
            <div class="story-bubble">
              <b>{name}</b>
              <p>{say(textIn(beat.options[0]!, lang))}</p>
            </div>
          </li>
        {/if}
      {/each}
    </ol>

    <footer class="story-footer">
      {#if awaitingAnswer && isInteractive(current)}
        <p class="story-prompt" class:story-prompt--question={current.kind === 'question'}>
          {#if current.kind === 'question'}<span class="story-question-badge" aria-hidden="true"><IconQuestion /></span
            ><span class="story-prompt-text" {lang} dir={learningDirection}
              >{@render marked(say(textIn(current.prompt, lang)), currentIndex)}</span
            >{:else}<span dir={interfaceDirection} lang={settings.interfaceLocale}>{labels.reply}</span>{/if}
          {#if wrong[currentIndex]?.length}<span
              class="story-try-again"
              dir={interfaceDirection}
              lang={settings.interfaceLocale}>{labels.tryAgain}</span
            >{/if}
        </p>
        <div class="story-options" {lang} dir={learningDirection}>
          {#each orders[currentIndex] ?? [] as option (option)}
            {@const missed = wrong[currentIndex]?.includes(option)}
            <button
              type="button"
              class="btn-play btn-play-choice"
              class:missed
              class:learn-wrong={missed}
              disabled={missed}
              onclick={() => choose(option)}
              ><span>{say(textIn(current.options[option]!, lang))}</span><span class="story-mark"
                >{#if missed}<IconClose aria-hidden="true" />{/if}</span
              ></button
            >
          {/each}
        </div>
        <p class="story-keys" aria-hidden="true">
          {m.story_keys({ count: current.options.length }, { locale: settings.interfaceLocale })}
        </p>
      {:else if finished && !resultAhead}
        <div class="story-finished" dir={interfaceDirection} lang={settings.interfaceLocale}>
          <ConfettiBurst active={celebrate} />
          <strong>{labels.finished}</strong>
          {#if interactiveIndices.length}<span
              >{m.story_score(
                { correct: num(firstTry), total: num(interactiveIndices.length) },
                { locale: settings.interfaceLocale },
              )}</span
            >{/if}
          <div>{@render finishActions()}</div>
        </div>
      {:else}
        <button
          type="button"
          class="btn-play btn-play-ink story-primary story-continue"
          onclick={advance}
          dir={interfaceDirection}>{labels.continue}</button
        >
      {/if}
    </footer>
  </section>
{/if}

<style>
  .story-view {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    padding: clamp(0.6rem, 3vw, 1rem) clamp(0.7rem, 3.4vw, 1.2rem) clamp(0.7rem, 3vw, 1rem);
  }
  .story-header {
    display: grid;
    gap: 0.2rem;
    padding-top: 0.15rem;
    text-align: center;
  }
  .story-header :global(.run-hud) {
    margin-block-start: 0.3rem;
  }
  .story-end {
    position: relative;
    isolation: isolate;
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    align-content: safe center;
    gap: 0.9rem;
    padding: 3.4rem 0.9rem 1.2rem;
    overflow-y: auto;
  }
  .story-end-place {
    position: absolute;
    z-index: -1;
    inset: 0;
  }
  .story-end-place :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .story-end .story-header {
    justify-self: center;
    padding: 0.5rem 1rem 0.6rem;
    border: 2px solid var(--play-line);
    border-radius: 1rem;
    background: var(--surface);
  }
  .story-end .story-header h1 {
    font-size: clamp(1.2rem, 5vw, 1.6rem);
  }
  .story-end-note {
    margin: 0;
    color: var(--text-soft);
    font-weight: 800;
  }
  /* Mirrors the home button in the top-left corner, kept clear of the settings gear in the toolbar
     (a 2.2rem round button at the same corner) so neither swallows the other's taps. */
  .story-auto-read {
    position: absolute;
    z-index: 105;
    top: 0.62rem;
    inset-inline-end: calc(0.62rem + 2.2rem + 0.45rem);
  }
  .story-auto-read :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  /* As high as the round buttons beside it, so a long title starts below them. */
  .story-header p {
    display: grid;
    place-content: center;
    min-height: 1.9rem;
    margin: 0;
    color: #a45e38;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .story-header h1 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.55rem, 7vw, 2.2rem);
    font-weight: 400;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .story-stage {
    position: relative;
    flex: none;
    height: clamp(9.5rem, 32svh, 18rem);
    overflow: hidden;
    border: 1px solid rgba(23, 42, 69, 0.22);
    border-radius: 1.15rem;
    box-shadow: 0 8px 20px rgba(23, 42, 69, 0.08);
  }
  /* A tall phone has room for a bigger stage above the dialogue. */
  @media (min-height: 780px) and (max-width: 640px) {
    .story-stage {
      height: 37svh;
    }
  }
  .story-cast {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: clamp(0.4rem, 4vw, 1.4rem);
    height: 88%;
    padding: 0 0.6rem;
  }
  .story-cast figure {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    width: clamp(4.6rem, 26%, 7rem);
    margin: 0;
    transition:
      transform 0.25s cubic-bezier(0.23, 1, 0.32, 1),
      opacity 0.25s ease,
      filter 0.25s ease;
  }
  .story-cast figure :global(.story-character) {
    flex: 1 1 auto;
    min-height: 0;
  }
  .story-cast figure.pet {
    height: 72%;
    width: clamp(3.6rem, 20%, 5.4rem);
  }
  .story-pet {
    position: absolute;
    inset: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .story-pet:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 2px;
    border-radius: 1rem;
  }
  .story-cast figure.active {
    transform: translateY(-4px) scale(1.06);
  }
  /* A warm spotlight behind whoever is talking; it breathes while their line is read aloud */
  .story-cast figure::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 8% -14% 6%;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(230, 165, 39, 0.5), rgba(230, 165, 39, 0.16) 60%, transparent);
    opacity: 0;
    transform: scale(0.8);
    transition:
      opacity 0.25s ease,
      transform 0.25s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .story-cast figure.active::before {
    opacity: 1;
    transform: scale(1);
  }
  .story-cast figure.speaking::before {
    animation: story-spotlight 1.1s ease-in-out infinite alternate;
  }
  .story-cast figure {
    isolation: isolate;
  }
  /* Theatre lighting: the stage darkens, a beam falls on the speaker and the others stay in the dark */
  .story-dark {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at 50% 100%, rgba(11, 22, 38, 0.28), rgba(11, 22, 38, 0.5));
    opacity: 0;
    transition: opacity 0.35s ease;
    pointer-events: none;
  }
  .story-dark.on {
    opacity: 1;
  }
  .story-gloom {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      ellipse 46% 78% at 50% 8%,
      rgba(255, 240, 196, 0.16),
      rgba(6, 10, 18, 0.72) 70%,
      rgba(6, 10, 18, 0.86)
    );
    opacity: 0;
    transition: opacity 1.2s ease;
    pointer-events: none;
  }
  .story-gloom.on {
    opacity: 1;
  }
  /* Lights fail at once and plunge everyone into the dark; whoever talks is still faintly lit, as by a phone torch */
  .story-gloom.off {
    background: rgba(4, 7, 13, 0.9);
    transition-duration: 0.08s;
  }
  .story-stage .story-cast.blackout figure {
    filter: brightness(0.3) saturate(0.5);
  }
  .story-stage .story-cast.blackout figure.active {
    filter: brightness(0.62) saturate(0.7);
  }
  .story-gloom span {
    position: absolute;
    top: 0;
    left: 50%;
    width: 2.6rem;
    height: 1.1rem;
    translate: -50% 0;
    border-radius: 0 0 1.3rem 1.3rem;
    background: #2a3140;
    box-shadow: 0 0.5rem 1.6rem 0.4rem rgba(255, 236, 180, 0.55);
  }
  .story-gloom span::before {
    content: '';
    position: absolute;
    bottom: 100%;
    left: 50%;
    width: 2px;
    height: 2rem;
    background: #2a3140;
  }
  .story-beam {
    position: absolute;
    z-index: -2;
    bottom: 4%;
    left: 50%;
    width: 170%;
    height: 180%;
    translate: -50% 0;
    background: linear-gradient(
      to bottom,
      rgba(255, 244, 214, 0.62),
      rgba(255, 244, 214, 0.26) 65%,
      rgba(255, 244, 214, 0.08)
    );
    clip-path: polygon(41% 0, 59% 0, 100% 100%, 0 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }
  .story-cast figure.active .story-beam {
    opacity: 1;
  }
  .story-cast figure.dimmed {
    filter: brightness(0.48) saturate(0.7);
  }
  .story-cast figure.dimmed figcaption {
    opacity: 0.8;
  }
  /* Little hearts float up over Lilith when she is happy */
  .story-hearts {
    position: absolute;
    z-index: 3;
    top: 2%;
    left: 50%;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .story-hearts svg {
    position: absolute;
    left: calc((var(--heart) - 1) * 0.95rem - 0.42rem);
    width: 0.84rem;
    height: 0.78rem;
    fill: #e0475b;
    stroke: #fffdf7;
    stroke-width: 1.6;
    opacity: 0;
    animation: story-heart 1.9s cubic-bezier(0.23, 1, 0.32, 1) calc(var(--heart) * 0.22s) both;
  }
  .story-hearts svg:nth-child(2) {
    top: -0.45rem;
    width: 1rem;
    height: 0.92rem;
  }
  /* Bello's ball (red unless the story drew another colour) sails in from the side, lands and bounces next to him */
  .story-ball {
    position: absolute;
    z-index: 3;
    right: -34%;
    bottom: 4%;
    width: 1.05rem;
    height: 1.05rem;
    animation: story-ball-x 1.15s cubic-bezier(0.25, 0.6, 0.35, 1) both;
    pointer-events: none;
  }
  .story-ball span {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: radial-gradient(
      circle at 34% 30%,
      color-mix(in srgb, var(--ball, #d64b45) 50%, #fff),
      var(--ball, #d64b45) 52%,
      color-mix(in srgb, var(--ball, #d64b45) 72%, #000)
    );
    box-shadow:
      inset -2px -2px 0 rgba(23, 42, 69, 0.18),
      0 0 0 1.5px #172a45;
    animation:
      story-ball-y 1.15s linear both,
      story-ball-spin 1.15s cubic-bezier(0.25, 0.6, 0.35, 1) both;
  }
  .story-cast figcaption {
    position: absolute;
    bottom: 0.3rem;
    padding: 0.08rem 0.45rem;
    border-radius: 999px;
    background: rgba(255, 253, 247, 0.92);
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  .story-cast figure.active figcaption {
    background: #172a45;
    color: #fffdf7;
    box-shadow: 2px 2px 0 #e6a527;
  }

  .story-transcript {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    margin: 0;
    padding: 0.2rem 0.1rem 0.4rem;
    overflow-y: auto;
    list-style: none;
    font-family: 'DM Sans', sans-serif;
  }
  .story-transcript > li {
    animation: story-in 0.28s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .story-narration {
    display: flex;
    align-items: flex-start;
    gap: 0.4rem;
    padding: 0.6rem 0.75rem;
    border-inline-start: 3px solid #e6a527;
    background: rgba(255, 253, 247, 0.6);
  }
  .story-narration p {
    flex: 1;
    margin: 0;
    color: #596477;
    font-size: 0.95rem;
    font-style: italic;
    font-weight: 600;
    line-height: 1.45;
  }
  /* Station announcements carry a loudspeaker and the station's blue */
  .story-narration.story-announcement {
    border-inline-start-color: #4b78c2;
    background: rgba(75, 120, 194, 0.08);
  }
  .story-narration :global(.story-announcement-icon) {
    flex: none;
    width: 1.1rem;
    height: 1.1rem;
    margin-top: 0.05rem;
    color: #4b78c2;
  }
  /* the eagle sails in from the left and circles to and fro high above the stage */
  .story-eagle {
    position: absolute;
    z-index: 1;
    top: 8%;
    left: -14%;
    width: 3.4rem;
    pointer-events: none;
    animation: story-eagle 18s ease-in-out infinite alternate;
  }
  .story-eagle svg {
    display: block;
    width: 100%;
    transform-origin: center 45%;
    animation: story-eagle-flap 2.6s ease-in-out infinite;
  }
  @keyframes story-eagle {
    0% {
      left: -14%;
      top: 14%;
      rotate: -6deg;
    }
    35% {
      left: 40%;
      top: 5%;
      rotate: 4deg;
    }
    70% {
      left: 72%;
      top: 11%;
      rotate: -3deg;
    }
    100% {
      left: 94%;
      top: 4%;
      rotate: 5deg;
    }
  }
  @keyframes story-eagle-flap {
    0%,
    60%,
    100% {
      transform: scaleY(1);
    }
    75% {
      transform: scaleY(0.7);
    }
    88% {
      transform: scaleY(1.08);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .story-eagle {
      animation: none;
      left: 62%;
    }
    .story-eagle svg {
      animation: none;
    }
  }
  /* Lilith's ball of wool bounces across the floor and out of the room */
  .story-wool {
    position: absolute;
    z-index: 3;
    left: 30%;
    bottom: 6%;
    width: 1.3rem;
    height: 1.3rem;
    pointer-events: none;
    animation: story-wool-x 1.4s cubic-bezier(0.3, 0.5, 0.4, 1) both;
  }
  .story-wool svg {
    display: block;
    width: 100%;
    height: 100%;
    animation: story-ball-spin 1.4s linear reverse both;
  }
  .story-line {
    display: flex;
    align-items: flex-end;
    gap: 0.45rem;
    max-width: 92%;
  }
  .story-avatar {
    flex: none;
    width: 2.1rem;
    height: 2.6rem;
    overflow: hidden;
    border: 1px solid rgba(23, 42, 69, 0.2);
    border-radius: 50%;
    background: #fffdf7;
  }
  .story-avatar :global(.story-character) {
    width: 2.1rem;
    height: 2.6rem;
    transform: scale(1.6) translateY(12%);
  }
  .story-bubble {
    min-width: 0;
    padding: 0.5rem 0.75rem;
    border: 1px solid rgba(23, 42, 69, 0.16);
    border-radius: 1rem 1rem 1rem 0.3rem;
    background: #fffdf7;
    box-shadow: 0 4px 12px rgba(23, 42, 69, 0.06);
  }
  .story-bubble b {
    display: block;
    color: #a45e38;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .story-bubble p {
    margin: 0.12rem 0 0;
    color: #172a45;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .story-drowned {
    filter: blur(3.5px);
    opacity: 0.55;
    user-select: none;
  }
  /* The word being read aloud, lit up like a karaoke line */
  .story-word {
    margin: 0 -0.08em;
    padding: 0 0.08em;
    border-radius: 0.25em;
    background: rgba(230, 165, 39, 0.42);
    color: inherit;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }
  .story-line .story-bubble,
  .story-line .story-avatar {
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      translate 0.2s cubic-bezier(0.34, 1.4, 0.64, 1);
  }
  .story-line.current:not(.story-line--you) .story-bubble {
    border-color: rgba(230, 165, 39, 0.7);
  }
  .story-line.speaking .story-bubble {
    border: 2px solid #172a45;
    box-shadow: 3px 3px 0 #e6a527;
  }
  .story-line.speaking .story-avatar {
    border: 2px solid #e6a527;
    translate: 0 -2px;
  }
  .story-line--you {
    align-self: flex-end;
    justify-content: flex-end;
  }
  .story-line--you .story-bubble {
    border-color: #172a45;
    border-radius: 1rem 1rem 0.3rem 1rem;
    background: #172a45;
  }
  .story-line--you .story-bubble b {
    color: #e6a527;
  }
  .story-line--you .story-bubble p {
    color: #fffdf7;
  }
  .story-question {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 0.55rem 0.75rem;
    border: 1px dashed rgba(164, 94, 56, 0.55);
    border-radius: 0.8rem;
    background: rgba(230, 165, 39, 0.08);
  }
  .story-question > div {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }
  .story-question p {
    margin: 0;
    color: #172a45;
    font-size: 0.95rem;
    font-weight: 800;
    line-height: 1.35;
  }
  .story-question.solved {
    border-style: solid;
    border-color: rgba(52, 130, 77, 0.45);
    background: rgba(52, 130, 77, 0.07);
  }
  .story-answer {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: #34824d;
    font-size: 0.9rem;
    font-weight: 800;
  }
  .story-answer :global(svg) {
    width: 1rem;
    height: 1rem;
    flex: none;
  }
  .story-listen {
    flex: none;
    align-self: center;
    box-shadow: 2px 2px 0 #172a45;
    color: #a45e38;
  }

  .story-footer {
    flex: none;
    display: grid;
    gap: 0.45rem;
  }
  .story-prompt {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.3rem;
    margin: 0;
    color: #a45e38;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .story-prompt .story-try-again {
    color: #c0392b;
    letter-spacing: 0.02em;
    text-transform: none;
  }
  /* An open question stands apart from the dialogue: a bold card with a question badge */
  .story-prompt--question {
    flex-wrap: nowrap;
    align-items: center;
    gap: 0.6rem;
    padding: 0.65rem 0.8rem;
    border: 2px solid #172a45;
    border-radius: 0.9rem;
    background: #fff4d6;
    box-shadow: 3px 3px 0 #e6a527;
    color: #172a45;
    font-size: 1rem;
    font-weight: 800;
    letter-spacing: 0;
    line-height: 1.35;
    text-transform: none;
    animation: story-in 0.28s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .story-prompt-text {
    flex: 1;
    min-width: 0;
  }
  .story-question-badge {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    background: #172a45;
    color: #e6a527;
  }
  .story-question-badge :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .story-question .story-question-badge {
    width: 1.35rem;
    height: 1.35rem;
    background: #34824d;
    color: #fffdf7;
  }
  .story-question .story-question-badge :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
  }
  /* On its own line below the question, so it never squeezes the text it is about. */
  .story-prompt--question:has(.story-try-again) {
    flex-wrap: wrap;
    row-gap: 0.2rem;
  }
  .story-prompt--question .story-prompt-text {
    flex-basis: calc(100% - 2.4rem);
  }
  .story-prompt--question .story-try-again {
    flex-basis: 100%;
    font-size: 0.84rem;
    font-weight: 900;
    text-align: center;
  }
  :global(html.dark) .story-prompt .story-try-again {
    color: #ffc2b8;
  }
  .story-options {
    display: grid;
    gap: 0.42rem;
  }
  .story-options button {
    justify-content: space-between;
    line-height: 1.3;
    text-align: start;
  }
  .story-options button.missed {
    border-color: #c0392b;
    background: #fdecea;
    color: #b03224;
    box-shadow: none;
    opacity: 1;
    animation: story-shake 0.3s ease;
  }
  .story-options button :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
    flex: none;
  }
  /* The cross has its place in every option, so a wrong pick never re-wraps the text. */
  .story-mark {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.1rem;
    height: 1.1rem;
  }
  .story-continue {
    justify-self: center;
    min-width: min(100%, 14rem);
  }
  .story-keys {
    margin: 0;
    text-align: center;
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .story-keys {
      display: none;
    }
  }
  /* A short phone needs the room for the dialogue. */
  @media (max-height: 700px) {
    .story-stage {
      height: 25svh;
    }
    .story-view > .story-header p {
      display: none;
    }
    .story-view > .story-header h1 {
      padding-inline: 2.4rem 4.8rem;
      font-size: 1.3rem;
    }
  }
  .story-finished {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    padding: 0.8rem;
    border: 1px solid rgba(52, 130, 77, 0.4);
    border-top: 3px solid #34824d;
    border-radius: 1rem;
    background: #fffdf7;
    text-align: center;
    font-family: 'DM Sans', sans-serif;
  }
  .story-finished strong {
    color: #34824d;
    font-family: 'DM Serif Display', serif;
    font-size: 1.3rem;
    font-weight: 400;
  }
  .story-finished span {
    color: #596477;
    font-size: 0.875rem;
    font-weight: 700;
  }
  .story-finished div {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.25rem;
  }

  @keyframes story-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @keyframes story-spotlight {
    from {
      transform: scale(0.94);
    }
    to {
      transform: scale(1.06);
    }
  }
  @keyframes story-shake {
    0%,
    100% {
      transform: none;
    }
    25% {
      transform: translateX(-4px);
    }
    75% {
      transform: translateX(4px);
    }
  }
  @keyframes story-heart {
    0% {
      opacity: 0;
      transform: translateY(0.5rem) scale(0.4);
    }
    18% {
      opacity: 1;
      transform: translateY(0) scale(1.1);
    }
    30% {
      transform: translateY(-0.3rem) scale(1);
    }
    60% {
      transform: translate(0.2rem, -1.3rem) rotate(8deg);
    }
    100% {
      opacity: 0;
      transform: translate(-0.15rem, -2.6rem) rotate(-6deg) scale(0.85);
    }
  }
  @keyframes story-ball-x {
    0% {
      transform: translateX(13rem);
    }
    72% {
      transform: translateX(0);
    }
    86% {
      transform: translateX(-0.45rem);
    }
    100% {
      transform: translateX(-0.6rem);
    }
  }
  @keyframes story-ball-y {
    0% {
      translate: 0 -3.5rem;
      animation-timing-function: ease-out;
    }
    30% {
      translate: 0 -6.2rem;
      animation-timing-function: ease-in;
    }
    72% {
      translate: 0 0;
      animation-timing-function: ease-out;
    }
    82% {
      translate: 0 -1.1rem;
      animation-timing-function: ease-in;
    }
    91% {
      translate: 0 0;
      animation-timing-function: ease-out;
    }
    96% {
      translate: 0 -0.3rem;
      animation-timing-function: ease-in;
    }
    100% {
      translate: 0 0;
    }
  }
  @keyframes story-ball-spin {
    from {
      rotate: 0deg;
    }
    to {
      rotate: -760deg;
    }
  }
  @keyframes story-wool-x {
    0% {
      transform: translate(0, 0);
    }
    25% {
      transform: translate(4rem, -1rem);
    }
    45% {
      transform: translate(8rem, 0);
    }
    65% {
      transform: translate(11rem, -0.4rem);
    }
    100% {
      transform: translate(20rem, 0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .story-wool {
      display: none;
    }
    .story-transcript > li,
    .story-prompt--question,
    .story-options button.missed,
    .story-cast figure.speaking::before,
    .story-ball,
    .story-ball span {
      animation: none;
    }
    .story-hearts svg {
      animation: none;
      opacity: 1;
    }
    .story-cast figure,
    .story-cast figure::before,
    .story-dark,
    .story-gloom,
    .story-beam {
      transition: none;
    }
  }

  :global(html.dark) .story-header h1 {
    color: #fffdf7;
  }
  :global(html.dark) .story-stage {
    border-color: rgba(255, 253, 247, 0.3);
  }
  :global(html.dark) .story-narration {
    background: rgba(255, 253, 247, 0.08);
  }
  :global(html.dark) .story-narration p {
    color: rgba(255, 253, 247, 0.78);
  }
  :global(html.dark) .story-bubble,
  :global(html.dark) .story-finished {
    border-color: rgba(255, 253, 247, 0.36);
    background: #213a5d;
    color: #fffdf7;
  }
  :global(html.dark) .story-bubble p,
  :global(html.dark) .story-question p,
  :global(html.dark) .story-prompt--question {
    color: #fffdf7;
  }
  :global(html.dark) .story-line.speaking .story-bubble {
    border-color: #e6a527;
    box-shadow: 3px 3px 0 #0b1626;
  }
  :global(html.dark) .story-line--you .story-bubble {
    border-color: #e6a527;
    background: #e6a527;
  }
  :global(html.dark) .story-line--you .story-bubble b,
  :global(html.dark) .story-line--you .story-bubble p {
    color: #172a45;
  }
  :global(html.dark) .story-question {
    border-color: rgba(230, 165, 39, 0.5);
    background: rgba(230, 165, 39, 0.1);
  }
  :global(html.dark) .story-prompt--question {
    border-color: #e6a527;
    background: #2b4a70;
    box-shadow: 3px 3px 0 #0b1626;
  }
  :global(html.dark) .story-prompt--question .story-question-badge {
    background: #e6a527;
    color: #172a45;
  }
  :global(html.dark) .story-answer,
  :global(html.dark) .story-finished strong {
    color: #8ed8a2;
  }
  :global(html.dark) .story-finished span {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .story-options button.missed {
    border-color: #f08a7e;
    background: rgba(192, 57, 43, 0.2);
    color: #ffc2b8;
  }
  :global(html.dark) .story-word {
    background: rgba(230, 165, 39, 0.36);
  }
  :global(html.dark) .story-listen {
    box-shadow: 2px 2px 0 #0b1626;
    color: #e6a527;
  }
  :global(html.dark) .story-header p,
  :global(html.dark) .story-bubble b,
  :global(html.dark) .story-prompt {
    color: #f0b94a;
  }
</style>
