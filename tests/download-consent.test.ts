import { afterEach, describe, expect, it, vi } from 'vitest';

// A fresh module per test: the "allowed for this session" flag lives at module level.
async function fresh() {
  vi.resetModules();
  return await import('../src/lib/offline/downloadConsent.svelte');
}
const setConnection = (connection: Record<string, unknown> | null) =>
  vi.stubGlobal('navigator', connection ? { connection } : {});

afterEach(() => vi.unstubAllGlobals());

describe('download consent', () => {
  it('allows at once when the connection is not metered', async () => {
    const consent = await fresh();
    setConnection({ type: 'wifi' });
    await expect(consent.confirmDownload(100, 'Voice')).resolves.toBe(true);
    setConnection(null);
    await expect(consent.confirmDownload(100, 'Voice')).resolves.toBe(true);
    expect(consent.downloadConsent.pending).toBeNull();
  });

  it('asks on mobile data, and a no asks again next time', async () => {
    const consent = await fresh();
    setConnection({ type: 'cellular' });
    const first = consent.confirmDownload(120, 'Supertonic');
    expect(consent.downloadConsent.pending).toMatchObject({ megabytes: 120, name: 'Supertonic', reason: 'cellular' });
    consent.answerDownload(false);
    await expect(first).resolves.toBe(false);
    const second = consent.confirmDownload(80, 'Kokoro');
    expect(consent.downloadConsent.pending?.name).toBe('Kokoro');
    consent.answerDownload(false);
    await expect(second).resolves.toBe(false);
  });

  it('treats save-data as metered too', async () => {
    const consent = await fresh();
    setConnection({ saveData: true });
    const ask = consent.confirmDownload(50, 'Model');
    expect(consent.downloadConsent.pending?.reason).toBe('save-data');
    consent.answerDownload(false);
    await expect(ask).resolves.toBe(false);
  });

  it('one yes covers the rest of the session', async () => {
    const consent = await fresh();
    setConnection({ type: 'cellular' });
    const ask = consent.confirmDownload(120, 'Supertonic');
    consent.answerDownload(true);
    await expect(ask).resolves.toBe(true);
    await expect(consent.confirmDownload(300, 'Another')).resolves.toBe(true);
    expect(consent.downloadConsent.pending).toBeNull();
  });

  it('asks on every Wi-Fi pack download when the caller requires confirmation', async () => {
    const consent = await fresh();
    setConnection({ type: 'wifi' });
    const first = consent.confirmDownload(35, 'TinyASR', { always: true });
    expect(consent.downloadConsent.pending).toMatchObject({ megabytes: 35, name: 'TinyASR', reason: 'confirm' });
    consent.answerDownload(false);
    await expect(first).resolves.toBe(false);
    const second = consent.confirmDownload(35, 'TinyASR', { always: true });
    expect(consent.downloadConsent.pending?.reason).toBe('confirm');
    consent.answerDownload(true);
    await expect(second).resolves.toBe(true);
    const third = consent.confirmDownload(38, 'TinyASR', { always: true });
    expect(consent.downloadConsent.pending).toMatchObject({ megabytes: 38, reason: 'confirm' });
    consent.answerDownload(true);
    await expect(third).resolves.toBe(true);
    expect(consent.downloadConsent.pending).toBeNull();
  });

  it('answers an older open ask with no when a new download is asked about', async () => {
    const consent = await fresh();
    setConnection({ type: 'cellular' });
    const older = consent.confirmDownload(10, 'First');
    const newer = consent.confirmDownload(20, 'Second');
    await expect(older).resolves.toBe(false);
    expect(consent.downloadConsent.pending?.name).toBe('Second');
    consent.answerDownload(false);
    await expect(newer).resolves.toBe(false);
  });
});
