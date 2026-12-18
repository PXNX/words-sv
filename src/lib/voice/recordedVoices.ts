/*
 * Pre-recorded character voices: MP3 clips rendered offline by a TTS model the browser cannot run
 * (Kartoffel-TinyVoca for German, see scripts/recorded-voices/), shipped in static/voices/<set>/
 * with a manifest.json that maps each speaker and line to its clip. A line that is not in the bank
 * is synthesized on the device instead, so a missing recording never breaks a story, it just
 * sounds less natural.
 */
import { settings } from '#lib/state/settings.svelte.js';
import type { VoiceEngineId } from '#lib/voice/engines.js';

type Clip = { speaker: string; text: string; file: string };
type Manifest = { model?: string; clips: Clip[] };
// speaker -> normalized text -> clip
type ClipSet = Map<string, Map<string, Clip>>;

let context: AudioContext | null = null;
const sets = new Map<string, Promise<ClipSet | null>>();
const buffers = new Map<string, AudioBuffer>();

function audio() {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** The clip set an engine plays, as the folder under static/voices/; null for engines without one. */
export function recordedSet(engine: VoiceEngineId = settings.voiceQuality): string | null {
  if (engine === 'kartoffel') return `kartoffel-${settings.kartoffelModel}`;
  if (engine === 'recorded') return 'characters';
  return null;
}

/** True when pre-recorded character clips can be played on this device. */
export function recordedVoicesSupported() {
  return typeof window !== 'undefined' && 'AudioContext' in window;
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

/** Loads the clip for a character's line into an AudioBuffer (cached). Null if the bank has none. */
export async function loadRecordedVoice(character: string, text: string): Promise<AudioBuffer | null> {
  if (!recordedVoicesSupported()) return null;
  const set = recordedSet();
  if (!set) return null;
  const clip = (await loadSet(set))?.get(character)?.get(sameText(text));
  if (!clip) return null;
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
  return recordedSet() !== null && recordedVoicesSupported();
}
