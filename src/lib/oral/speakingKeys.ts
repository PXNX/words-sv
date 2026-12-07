/*
 * Keyboard shortcuts for the speaking prompts on a desktop: L hears the prompt, M starts or
 * stops the microphone (only where speech can be recognised) and N moves to the next prompt.
 * Pure, so it is tested without a DOM.
 */
export type SpeakingKeyAction = 'listen' | 'mic' | 'next' | null;

export function speakingKeyAction(key: string, state: { supported: boolean }): SpeakingKeyAction {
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
