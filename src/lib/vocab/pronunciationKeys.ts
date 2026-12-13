/*
 * Keyboard shortcuts for pronunciation practice on a desktop: L (or Space) hears the sample,
 * M starts or stops the microphone (only where it can be used), N moves to the next word and
 * D shows or hides the meaning. Pure, so it is tested without a DOM.
 */
export type PronunciationKeyAction = 'play' | 'mic' | 'next' | 'definition' | null;

export function pronunciationKeyAction(
  key: string,
  state: { speaking: boolean; micSupported: boolean },
): PronunciationKeyAction {
  if (key === ' ') return state.speaking ? null : 'play';
  switch (key.toLowerCase()) {
    case 'l':
      return state.speaking ? null : 'play';
    case 'm':
      return state.micSupported ? 'mic' : null;
    case 'n':
      return 'next';
    case 'd':
      return 'definition';
    default:
      return null;
  }
}
