/*
 * Keyboard shortcuts for the listening lab on a desktop: Space (or P) plays, S plays slowly,
 * N moves on, R shows the answer and Enter checks what was typed. Pure, so it is tested without
 * a DOM.
 */
export type LabKeyAction = 'play' | 'slow' | 'next' | 'check' | 'reveal' | null;

export function labKeyAction(
  key: string,
  state: { playing: boolean; hasText: boolean; revealed: boolean },
): LabKeyAction {
  if (key === ' ') return state.playing ? null : 'play';
  switch (key.toLowerCase()) {
    case 'p':
      return state.playing ? null : 'play';
    case 's':
      return state.playing ? null : 'slow';
    case 'n':
      return 'next';
    case 'r':
      return state.revealed ? null : 'reveal';
    case 'enter':
      return state.hasText ? 'check' : null;
    default:
      return null;
  }
}
