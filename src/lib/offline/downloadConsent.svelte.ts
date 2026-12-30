/*
 * Asks before a large download on mobile data. Callers await `confirmDownload(size, name)`; on
 * Wi-Fi (or when the browser cannot tell) it resolves to true at once, otherwise
 * MobileDataDialog.svelte asks. Saying yes once covers the rest of the session.
 *
 * Callers that want an explicit confirmation on any connection (TinyASR's first-use model
 * download) pass `{ always: true }`; the dialog then asks without the mobile-data framing and
 * ignores a session-wide approval, because each new pack is another 30–40 MB download.
 */
import { currentConnection, meteredReason, type MeteredReason } from './meteredConnection.js';

export type DownloadConsentReason = MeteredReason | 'confirm';

type Pending = {
  megabytes: number;
  name: string;
  reason: DownloadConsentReason;
  resolve: (allowed: boolean) => void;
};

export type DownloadConsentOptions = {
  /** Ask even when the connection is not metered (Wi-Fi or unknown). */
  always?: boolean;
};

export const downloadConsent = $state<{ pending: Pending | null }>({ pending: null });
let allowedThisSession = false;

export function confirmDownload(
  megabytes: number,
  name: string,
  options: DownloadConsentOptions = {},
): Promise<boolean> {
  const metered = meteredReason(currentConnection());
  const reason: DownloadConsentReason | null = metered ?? (options.always ? 'confirm' : null);
  if (!reason || (allowedThisSession && !options.always)) return Promise.resolve(true);
  downloadConsent.pending?.resolve(false);
  return new Promise((resolve) => {
    downloadConsent.pending = { megabytes, name, reason, resolve };
  });
}

export function answerDownload(allowed: boolean) {
  const pending = downloadConsent.pending;
  if (!pending) return;
  if (allowed) allowedThisSession = true;
  downloadConsent.pending = null;
  pending.resolve(allowed);
}
