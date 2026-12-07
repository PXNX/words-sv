/*
 * Keyboard shortcuts for shadowing on a desktop: L (or Space) hears the sentence, M starts or
 * stops the microphone (only where speech can be recognised) and N moves to the next sentence.
 * Pure, so it is tested without a DOM.
 */
export type ShadowingKeyAction = 'listen' | 'mic' | 'next' | null;

export function shadowingKeyAction(key: string, state: { supported: boolean }): ShadowingKeyAction {
  if (key === ' ') return 'listen';
  switch (key.toLowerCase()) {
    case 'l':
      return 'listen';
    case 'm':
      return state.supported ? 'mic' : null;
    case 'n':
      return 'next';
    default:
      return null;
  }
}
