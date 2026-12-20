/*
 * Pre-recorded character voices: MP3 clips rendered offline by TTS models the browser cannot run
 * (Kartoffel-TinyVoca for German, Kokoro for English, see scripts/recorded-voices/), shipped in
 * static/voices/<set>/ with a manifest.json that maps each speaker and line to its clip. An engine
 * may draw from several sets (the "Recorded" choice mixes the languages' story banks and the word
 * bank); a line that is in none of them is synthesized on the device instead, so a missing
 * recording never breaks a story, it just sounds less natural.
 */
import { settings } from '#lib/state/settings.svelte.js';
import type { Language } from '#lib/data/vocabulary.js';
import type { VoiceEngineId } from '#lib/voice/engines.js';
import { armAudioUnlock, audioSupported, createAudioContext } from '#lib/audio/audioContext.js';

type Clip = { speaker: string; text: string; file: string };
type Manifest = { model?: string; clips: Clip[] };
// speaker -> normalized text -> clip
type ClipSet = Map<string, Map<string, Clip>>;

let context: AudioContext | null = null;
const sets = new Map<string, Promise<ClipSet | null>>();
const buffers = new Map<string, AudioBuffer>();

function audio() {
  context ??= createAudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}
// Opened on the first gesture, like the story voices: iOS webviews start audio only there.
armAudioUnlock(audio);

/**
 * The clip sets an engine plays, as folders under static/voices/, best first; empty for engines
 * without any. The word bank of a language is only read for lines in that language.
 */
export function recordedSets(engine: VoiceEngineId = settings.voiceQuality, language?: Language): string[] {
  const german = `kartoffel-${settings.kartoffelModel}`;
  const words = language === 'de' || language === 'en' ? [`words-${language}`] : [];
  // Kartoffel speaks German only (engines.ts); the Recorded choice has a bank for each language.
  if (engine === 'kartoffel') return language && language !== 'de' ? [] : [german, ...words];
  if (engine === 'recorded') return ['english', ...words, german];
  return [];
}

/** True when pre-recorded character clips can be played on this device. */
export function recordedVoicesSupported() {
  return typeof window !== 'undefined' && audioSupported();
}

function sameText(text: string) {
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

async function loadSet(set: string): Promise<ClipSet | null> {
  const running = sets.get(set);
  if (running) return running;
  const task = (async () => {
    try {
      const response = await fetch(`/voices/${set}/manifest.json`, { cache: 'no-store' });
      if (!response.ok) return null;
      const manifest = (await response.json()) as Manifest;
      const index: ClipSet = new Map();
      for (const clip of manifest.clips) {
        let lines = index.get(clip.speaker);
        if (!lines) index.set(clip.speaker, (lines = new Map()));
        lines.set(sameText(clip.text), clip);
      }
      return index;
    } catch {
      return null;
    }
  })();
  sets.set(set, task);
  return task;
}

/** Whether a bank has a clip for a character's line, without downloading it. */
export async function hasRecordedVoice(character: string, text: string, language?: Language): Promise<boolean> {
  if (!recordedVoicesSupported()) return false;
  const wanted = sameText(text);
  for (const set of recordedSets(settings.voiceQuality, language)) {
    if ((await loadSet(set))?.get(character)?.get(wanted)) return true;
  }
  return false;
}

/** Loads the clip for a character's line into an AudioBuffer (cached). Null if no bank has one. */
export async function loadRecordedVoice(
  character: string,
  text: string,
  language?: Language,
): Promise<AudioBuffer | null> {
  if (!recordedVoicesSupported()) return null;
  const wanted = sameText(text);
  for (const set of recordedSets(settings.voiceQuality, language)) {
    const clip = (await loadSet(set))?.get(character)?.get(wanted);
    if (!clip) continue;
    const key = `${set}|${clip.file}`;
    const cached = buffers.get(key);
    if (cached) return cached;
    try {
      const response = await fetch(`/voices/${set}/${clip.file}`, { cache: 'force-cache' });
      if (!response.ok) return null;
      const buffer = await audio().decodeAudioData(await response.arrayBuffer());
      buffers.set(key, buffer);
      return buffer;
    } catch {
      return null;
    }
  }
  return null;
}

export type RecordedClip = { buffer: AudioBuffer; playbackRate: number; volume: number };

/** Plays a recorded clip; `done` resolves when it finishes or is stopped. */
export function playRecorded(clip: RecordedClip, volume = 1) {
  const output = audio();
  const source = output.createBufferSource();
  const gain = output.createGain();
  source.buffer = clip.buffer;
  source.playbackRate.value = clip.playbackRate;
  gain.gain.value = clip.volume * volume;
  source.connect(gain).connect(output.destination);
  const done = new Promise<void>((resolve) => source.addEventListener('ended', () => resolve()));
  const seconds = clip.buffer.duration / clip.playbackRate;
  const startedAt = output.currentTime;
  source.start();
  return {
    done,
    seconds,
    position: () => Math.max(0, Math.min(seconds, output.currentTime - startedAt)),
    stop: () => {
      try {
        source.stop();
      } catch {
        /* already over */
      }
    },
  };
}

/** Whether the story should use pre-recorded clips instead of synthesizing on the fly. */
export function useRecordedVoices() {
  return recordedSets().length > 0 && recordedVoicesSupported();
}

/**
 * Whether stories in `language` play from recordings. They then play one fixed variant (see
 * pinnedPlaythrough): the recordings hold exactly one draw of the random details.
 */
export function recordedStories(language: Language) {
  if (!useRecordedVoices()) return false;
  return recordedSets(settings.voiceQuality, language).some((set) => !set.startsWith('words-'));
}
