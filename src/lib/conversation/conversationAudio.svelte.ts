/*
 * How a conversation reaches the learner's ears and takes their words (kept per device):
 *
 * - `text`:   typed only; the partner's replies are not spoken.
 * - `voice`:  spoken replies, the mic on demand or hands-free after each reply (the old default).
 * - `duplex`: audio to audio - spoken replies, the mic continuously open, and speaking while the
 *             partner talks interrupts it (barge-in), so a turn feels like a real phone call.
 *
 * The mic itself is the browser's speech recognition and the voice is the app's speech engine
 * (on-device where the browser offers it), so `duplex` is an audio-in/audio-out loop around the
 * same on-device model.
 */
export const CONVERSATION_AUDIO_MODES = ['text', 'voice', 'duplex'] as const;
export type ConversationAudio = (typeof CONVERSATION_AUDIO_MODES)[number];

const KEY = 'wordcircle-conversation-audio-v1';

function load(): ConversationAudio {
  try {
    const value = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
    return CONVERSATION_AUDIO_MODES.find((mode) => mode === value) ?? 'voice';
  } catch {
    return 'voice';
  }
}

let audio = $state<ConversationAudio>(load());

/** The chosen way a conversation speaks and listens. */
export function conversationAudio(): ConversationAudio {
  return audio;
}

export function setConversationAudio(next: ConversationAudio): void {
  audio = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Blocked storage: the choice lasts for this visit only.
  }
}
