// Frees a worker that holds a large model (WebLLM, ONNX sessions) once it has sat unused for a
// while. Otherwise the model stays in memory until the tab closes, long after the learner left the
// page that used it. The next request starts a fresh worker, which loads the model again from the
// browser's cache.
import type { Protocol, WorkerClient } from './protocol.js';

/** Five minutes after the last call finished: long enough not to reload between turns of one session. */
export const IDLE_RELEASE_MS = 5 * 60 * 1000;

/**
 * Wraps `client` so that its worker is restarted (with reason `idle`) `idleMs` after the last call
 * settled. Every call resets the timer, and it never fires while a call is still running.
 * `onRelease` runs right after such an idle restart.
 */
export function releaseWhenIdle<P extends Protocol>(
  client: WorkerClient<P>,
  { idleMs = IDLE_RELEASE_MS, onRelease }: { idleMs?: number; onRelease?: () => void } = {},
): WorkerClient<P> {
  let inFlight = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function release() {
    timer = undefined;
    if (inFlight > 0 || !client.running) return;
    client.restart('idle');
    onRelease?.();
  }

  const wrapped: WorkerClient<P> = {
    request(type, params, options) {
      clearTimeout(timer);
      timer = undefined;
      inFlight += 1;
      const settled = () => {
        inFlight -= 1;
        if (inFlight === 0) timer = setTimeout(release, idleMs);
      };
      const reply = client.request(type, params, options);
      reply.then(settled, settled);
      return reply;
    },
    restart(reason) {
      clearTimeout(timer);
      timer = undefined;
      client.restart(reason);
    },
    get running() {
      return client.running;
    },
  };
  return wrapped;
}
