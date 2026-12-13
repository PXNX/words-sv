import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadRecordedVoice, recordedVoicesSupported, useRecordedVoices } from '../src/lib/voice/recordedVoices';
import { settings } from '../src/lib/state/settings.svelte';
import { withStorage } from './support/storage';

const meta = {
  lilith: { model: 'piper', speaker: 0, rate: 1, text: 'Hallo Welt!', bytes: 10 },
  mia: { model: 'piper', speaker: 1, rate: 1, text: 'Guten Morgen.', bytes: 10 },
};

function stubBrowser({ withAudio = true, fetchOk = true } = {}) {
  class FakeAudioContext {
    state = 'running';
    destination = {};
    currentTime = 0;
    resume() {
      return Promise.resolve();
    }
    decodeAudioData() {
      return Promise.resolve({ duration: 1 } as AudioBuffer);
    }
  }
  vi.stubGlobal('window', withAudio ? { AudioContext: FakeAudioContext } : {});
  if (withAudio) vi.stubGlobal('AudioContext', FakeAudioContext);
  const fetched: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    fetched.push(url);
    if (url.endsWith('voices-meta.json')) return new Response(JSON.stringify(meta), { status: 200 });
    return new Response(fetchOk ? new Uint8Array([1, 2, 3]) : null, { status: fetchOk ? 200 : 404 });
  });
  return fetched;
}

afterEach(() => vi.unstubAllGlobals());

describe('recorded character voices', () => {
  it('needs an audio context', () => {
    vi.stubGlobal('window', {});
    expect(recordedVoicesSupported()).toBe(false);
    stubBrowser();
    expect(recordedVoicesSupported()).toBe(true);
  });

  it('only uses the clips for the recorded voice setting', async () => {
    stubBrowser();
    await withStorage({}, () => {
      settings.setVoiceQuality('recorded');
      expect(useRecordedVoices()).toBe(true);
      settings.setVoiceQuality('standard');
      expect(useRecordedVoices()).toBe(false);
    });
  });

  it('loads a clip when the text matches, ignoring punctuation and case', async () => {
    const fetched = stubBrowser();
    const buffer = await loadRecordedVoice('mia', 'guten morgen');
    expect(buffer).not.toBeNull();
    expect(fetched).toContain('/voices/mia.mp3');
    // Cached: a second ask does not fetch the mp3 again.
    const count = fetched.filter((url) => url === '/voices/mia.mp3').length;
    await loadRecordedVoice('mia', 'Guten Morgen.');
    expect(fetched.filter((url) => url === '/voices/mia.mp3')).toHaveLength(count);
  });

  it('gives nothing for another text, an unknown character or a failed download', async () => {
    stubBrowser();
    expect(await loadRecordedVoice('lilith', 'etwas anderes')).toBeNull();
    expect(await loadRecordedVoice('niemand', 'Hallo Welt')).toBeNull();
    vi.unstubAllGlobals();
    stubBrowser({ fetchOk: false });
    expect(await loadRecordedVoice('lilith', 'Hallo Welt')).toBeNull();
  });
});
