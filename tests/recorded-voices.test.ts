import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadRecordedVoice, recordedVoicesSupported, useRecordedVoices } from '../src/lib/voice/recordedVoices';
import { settings } from '../src/lib/state/settings.svelte';
import { withStorage } from './support/storage';

const manifest = {
  clips: [
    { speaker: 'lilith', text: 'Hallo Welt!', file: 'lilith-0000.mp3' },
    { speaker: 'mia', text: 'Guten Morgen.', file: 'mia-0001.mp3' },
    { speaker: 'tom', text: 'Bis später!', file: 'tom-0002.mp3' },
  ],
};

// `set` limits the manifest to one bank, so the lookup has to fall through the others.
function stubBrowser({
  withAudio = true,
  fetchOk = true,
  set,
}: { withAudio?: boolean; fetchOk?: boolean; set?: string } = {}) {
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
    if (url.endsWith('manifest.json'))
      return set && !url.startsWith(`/voices/${set}/`)
        ? new Response(null, { status: 404 })
        : new Response(JSON.stringify(manifest), { status: 200 });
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

  it('only uses the clips for engines with a recorded bank', async () => {
    stubBrowser();
    await withStorage({}, () => {
      settings.setVoiceQuality('recorded');
      expect(useRecordedVoices()).toBe(true);
      settings.setVoiceQuality('kartoffel');
      expect(useRecordedVoices()).toBe(true);
      settings.setVoiceQuality('standard');
      expect(useRecordedVoices()).toBe(false);
    });
  });

  it('loads a clip when the text matches, ignoring punctuation and case', async () => {
    const fetched = stubBrowser({ set: 'english' });
    await withStorage({}, async () => {
      settings.setVoiceQuality('recorded');
      const buffer = await loadRecordedVoice('mia', 'guten morgen');
      expect(buffer).not.toBeNull();
      // The other banks have no manifest, so the English one answers.
      expect(fetched).toContain('/voices/english/mia-0001.mp3');
      // Cached: a second ask does not fetch the mp3 again.
      const count = fetched.filter((url) => url === '/voices/english/mia-0001.mp3').length;
      await loadRecordedVoice('mia', 'Guten Morgen.');
      expect(fetched.filter((url) => url === '/voices/english/mia-0001.mp3')).toHaveLength(count);
    });
  });

  it('reads the chosen engine and Kartoffel version their own bank', async () => {
    const fetched = stubBrowser();
    await withStorage({}, async () => {
      settings.setVoiceQuality('kartoffel');
      settings.setKartoffelModel('0.5');
      expect(await loadRecordedVoice('lilith', 'Hallo Welt!')).not.toBeNull();
      expect(fetched).toContain('/voices/kartoffel-0.5/manifest.json');
      expect(fetched).toContain('/voices/kartoffel-0.5/lilith-0000.mp3');
    });
  });

  it('gives nothing for another text, an unknown character or a failed download', async () => {
    stubBrowser();
    await withStorage({}, async () => {
      settings.setVoiceQuality('recorded');
      expect(await loadRecordedVoice('lilith', 'etwas anderes')).toBeNull();
      expect(await loadRecordedVoice('niemand', 'Hallo Welt')).toBeNull();
    });
    vi.unstubAllGlobals();
    stubBrowser({ fetchOk: false });
    await withStorage({}, async () => {
      settings.setVoiceQuality('recorded');
      expect(await loadRecordedVoice('tom', 'Bis später!')).toBeNull();
    });
  });
});
