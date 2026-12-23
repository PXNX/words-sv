/*
 * Whether something is being played right now. Pop-ups that celebrate something else (an unlocked
 * item) wait until the round or the match is over, so they never cover a card that is still open or
 * cost seconds in a race. Whatever shows a running round holds them back while it is on screen
 * (`onMount(holdPopups)`) or while it runs (`$effect(() => { if (running) return holdPopups(); })`).
 */
import { untrack } from 'svelte';

let holds = $state(0);

export const isPlaying = (): boolean => holds > 0;

/** Holds pop-ups back until the returned function is called. */
export function holdPopups(): () => void {
  // An effect that holds must not depend on the count it changes.
  untrack(() => (holds += 1));
  let held = true;
  return () => {
    if (held) untrack(() => (holds -= 1));
    held = false;
  };
}
