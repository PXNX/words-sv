/**
 * Reloads the page without pulling it out from under the learner. Right after the start, before
 * the first tap, the reload goes ahead at once: the page shows the boot screen (app.html) until the
 * app is back. Once the learner is using the page, it waits until the app goes to the background
 * and reloads there, out of sight.
 */
const START_WINDOW_MS = 4_000;

let interacted = false;
let pending = false;

if (typeof window !== 'undefined') {
  const mark = () => {
    interacted = true;
  };
  window.addEventListener('pointerdown', mark, { once: true, capture: true });
  window.addEventListener('keydown', mark, { once: true, capture: true });
}

/** Whether a reload now would interrupt the learner. */
export function wouldInterrupt(now = performance.now()) {
  return document.visibilityState === 'visible' && (interacted || now > START_WINDOW_MS);
}

/** `prepare` runs right before the reload (a new service worker taking over, say). */
export function quietReload(prepare?: () => Promise<unknown>) {
  const reload = async () => {
    await prepare?.().catch(() => undefined);
    location.reload();
  };
  if (!wouldInterrupt()) {
    void reload();
    return;
  }
  if (pending) return;
  pending = true;
  const onHidden = () => {
    if (document.visibilityState !== 'hidden') return;
    document.removeEventListener('visibilitychange', onHidden);
    void reload();
  };
  document.addEventListener('visibilitychange', onHidden);
}
