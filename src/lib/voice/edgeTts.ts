/*
 * Microsoft neural voices (the "Edge" engine, e.g. "de-DE-KatjaNeural"), through Azure Speech.
 *
 * The learner brings their own Azure Speech key and region (settings.edgeKey / edgeRegion): the
 * browser calls the regional endpoint directly, the key never leaves this device except to
 * Microsoft. The voice list and the MP3 synthesis both use the same key.
 *
 * A missing or refused key rejects with a readable error; the story then falls back to the
 * browser's own speechSynthesis (see StoryMode.svelte).
 */
import { settings } from '#lib/state/settings.svelte.js';

export type EdgeVoice = { voiceId: string; locale: string; gender: 'female' | 'male' };

const DEFAULT_REGION = 'westeurope';
let generation = 0;
let cachedVoices: { generation: number; region: string; promise: Promise<EdgeVoice[]> } | null = null;

function key() {
  return settings.edgeKey.trim();
}
function region() {
  const value = settings.edgeRegion.trim().toLowerCase();
  return /^[a-z0-9-]+$/.test(value) ? value : DEFAULT_REGION;
}
function speechUrl(path: string) {
  return `https://${region()}.tts.speech.microsoft.com/cognitiveservices/${path}`;
}

/** Whether the learner has saved a Microsoft speech key, so Edge voices can speak. */
export function edgeConfigured(): boolean {
  return Boolean(key());
}

/** Drops the cached voice list after the key or region changed. */
export function forgetEdgeVoices() {
  generation += 1;
  cachedVoices = null;
}

function escapeXml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function percent(factor: number) {
  const value = Math.round((factor - 1) * 100);
  return `${value >= 0 ? '+' : ''}${value}%`;
}

function ssml(text: string, voice: EdgeVoice, rate: number, pitch: number) {
  return `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${voice.locale}'><voice name='${voice.voiceId}'><prosody pitch='${percent(pitch)}' rate='${percent(rate)}' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
}

function reason(status: number) {
  return status === 401 || status === 403 ? 'Microsoft refused the speech key' : `Microsoft speech: ${status}`;
}

/** Fetches Microsoft's voice list once per key/region and caches it. */
export function listEdgeVoices(): Promise<EdgeVoice[]> {
  const speechKey = key();
  if (!speechKey) return Promise.reject(new Error('Add your Microsoft speech key in the settings'));
  if (cachedVoices?.generation === generation && cachedVoices.region === region()) return cachedVoices.promise;
  const promise = fetch(speechUrl('voices/list'), { headers: { 'Ocp-Apim-Subscription-Key': speechKey } })
    .then((response) => {
      if (!response.ok) throw new Error(reason(response.status));
      return response.json() as Promise<{ ShortName: string; Gender: string; Locale: string }[]>;
    })
    .then((voices) =>
      voices.map((voice) => ({
        voiceId: voice.ShortName,
        locale: voice.Locale,
        gender: voice.Gender === 'Male' ? ('male' as const) : ('female' as const),
      })),
    );
  cachedVoices = { generation, region: region(), promise };
  void promise.catch(() => {
    if (cachedVoices?.promise === promise) cachedVoices = null;
  });
  return promise;
}

/** Synthesizes text to MP3 bytes. `rate` and `pitch` are factors around 1. */
export async function speakEdge(text: string, voice: EdgeVoice, rate = 1, pitch = 1): Promise<ArrayBuffer> {
  const speechKey = key();
  if (!speechKey) throw new Error('Add your Microsoft speech key in the settings');
  const response = await fetch(speechUrl('v1'), {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': speechKey,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
    },
    body: ssml(text, voice, rate, pitch),
  });
  if (!response.ok) throw new Error(reason(response.status));
  return response.arrayBuffer();
}
