/*
 * The app's Web Audio contexts, and the one thing every browser makes hard about them:
 * iOS webviews - Telegram's Mini App among them - start an AudioContext only inside a user
 * gesture. A context made later, while a line is still being rendered, stays suspended and
 * plays nothing, without any error. So every module that plays its own audio registers its
 * context factory here; on the first tap (or key press) the context is opened and a silent
 * buffer is played in it, which unlocks it for the playback that follows the rendering.
 *
 * Old Safari has only the webkit-prefixed constructor, so both names are accepted.
 */

type AudioContextConstructor = typeof AudioContext;

function contextClass(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const legacy = window as typeof window & { webkitAudioContext?: AudioContextConstructor };
  return window.AudioContext ?? legacy.webkitAudioContext ?? null;
}

/** Whether this browser can play Web Audio at all. */
export function audioSupported(): boolean {
  return contextClass() !== null;
}

/** A new AudioContext, on browsers that only have the webkit-prefixed one too. */
export function createAudioContext(): AudioContext {
  const Context = contextClass();
  if (!Context) throw new Error('no Web Audio');
  return new Context();
}

const GESTURES = ['pointerdown', 'touchstart', 'keydown'] as const;
const waiting = new Set<() => AudioContext>();
let listening = false;

function stopListening() {
  if (!listening) return;
  listening = false;
  for (const event of GESTURES) window.removeEventListener(event, unlock, true);
}

// Runs inside the gesture: opening and resuming the contexts here is what iOS allows.
function unlock() {
  for (const open of waiting) {
    try {
      const context = open();
      if (context.state === 'suspended') void context.resume();
      // iOS also wants something played in the gesture once; one empty frame is enough.
      const source = context.createBufferSource();
      source.buffer = context.createBuffer(1, 1, context.sampleRate);
      source.connect(context.destination);
      source.start(0);
    } catch {
      /* a context that cannot be opened stays silent */
    }
  }
  waiting.clear();
  stopListening();
}

/**
 * Registers a context factory to be opened on the next user gesture. The factory should return
 * the module's shared context, so the unlocked context is the one playback uses later.
 */
export function armAudioUnlock(open: () => AudioContext) {
  if (typeof window === 'undefined') return;
  waiting.add(open);
  if (listening) return;
  listening = true;
  for (const event of GESTURES) window.addEventListener(event, unlock, { capture: true, passive: true });
}
