import { afterEach, describe, expect, it, vi } from 'vitest';

// A stand-in for the Edge TTS socket: it records what the app sends and lets the test push replies.
class FakeSocket {
  static instances: FakeSocket[] = [];
  url: string;
  sent: string[] = [];
  binaryType = '';
  closed = false;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(url: string) {
    this.url = url;
    FakeSocket.instances.push(this);
  }
  send(message: string) { this.sent.push(message); }
  close() { this.closed = true; }
  open() { this.onopen?.(); }
  text(data: string) { this.onmessage?.({ data }); }
  frame(payload: Uint8Array) {
    const header = new TextEncoder().encode('Path:audio');
    const frame = new Uint8Array(2 + header.length + payload.length);
    frame[0] = header.length >> 8;
    frame[1] = header.length & 0xff;
    frame.set(header, 2);
    frame.set(payload, 2 + header.length);
    this.onmessage?.({ data: frame.buffer });
  }
}

async function fresh() {
  vi.resetModules();
  return await import('../src/lib/voice/edgeTts');
}
const voice = { voiceId: 'de-DE-KatjaNeural', locale: 'de-DE', gender: 'female' as const };

function stubSocket() {
  FakeSocket.instances = [];
  vi.stubGlobal('WebSocket', FakeSocket);
  vi.stubGlobal('window', { setTimeout, clearTimeout });
}

afterEach(() => vi.unstubAllGlobals());

describe('Edge voices', () => {
  it('lists and caches the voices', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify([
      { ShortName: 'de-DE-KatjaNeural', Gender: 'Female', Locale: 'de-DE' },
      { ShortName: 'de-DE-ConradNeural', Gender: 'Male', Locale: 'de-DE' }
    ]), { status: 200 }));
    vi.stubGlobal('fetch', fetcher);
    const { listEdgeVoices } = await fresh();
    await expect(listEdgeVoices()).resolves.toEqual([
      { voiceId: 'de-DE-KatjaNeural', locale: 'de-DE', gender: 'female' },
      { voiceId: 'de-DE-ConradNeural', locale: 'de-DE', gender: 'male' }
    ]);
    await listEdgeVoices();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('reports a failed voice list', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 403 })));
    const { listEdgeVoices } = await fresh();
    await expect(listEdgeVoices()).rejects.toThrow('403');
  });
});

describe('speaking through Edge', () => {
  it('sends the config and the escaped SSML, then joins the audio frames', async () => {
    stubSocket();
    const { speakEdge } = await fresh();
    const promise = speakEdge('Hallo & Welt', voice, 1.2, 0.9);
    // The token hash is awaited first, so the socket opens a tick later.
    await new Promise((r) => setTimeout(r, 10));
    const socket = FakeSocket.instances.at(-1)!;
    expect(socket.url).toContain('wss://speech.platform.bing.com');
    socket.open();
    expect(socket.sent[0]).toContain('Path:speech.config');
    expect(socket.sent[1]).toContain('Hallo &amp; Welt');
    expect(socket.sent[1]).toContain("rate='+20%'");
    expect(socket.sent[1]).toContain("pitch='-10%'");
    expect(socket.sent[1]).toContain('de-DE-KatjaNeural');
    socket.frame(new Uint8Array([1, 2]));
    socket.frame(new Uint8Array([3]));
    socket.text('X-RequestId:1\r\nPath:turn.end');
    await expect(promise).resolves.toEqual(new Uint8Array([1, 2, 3]).buffer);
    expect(socket.closed).toBe(true);
  });

  it('fails when the connection closes early or no audio came', async () => {
    stubSocket();
    const { speakEdge } = await fresh();
    const closed = speakEdge('Hallo', voice);
    await new Promise((r) => setTimeout(r, 10));
    FakeSocket.instances.at(-1)!.open();
    FakeSocket.instances.at(-1)!.onclose?.();
    await expect(closed).rejects.toThrow('closed the connection');

    const empty = speakEdge('Hallo', voice);
    await new Promise((r) => setTimeout(r, 10));
    const socket = FakeSocket.instances.at(-1)!;
    socket.open();
    socket.text('Path:turn.end');
    await expect(empty).rejects.toThrow('no audio');
  });
});
