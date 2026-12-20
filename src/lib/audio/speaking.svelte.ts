/*
 * The "audio is playing" flag behind a listen button's animation. One flag per button, safe
 * against overlapping playbacks: starting a new sound retires the old one, so a clip that ends
 * late never stops the bars of the clip that replaced it.
 */
export function createSpeaking() {
  let run = 0;
  let playing = $state(false);
  return {
    get playing() {
      return playing;
    },
    /** Marks audio as playing until `until` settles. */
    play(until: Promise<unknown>) {
      const mine = ++run;
      playing = true;
      void until
        .finally(() => {
          if (mine === run) playing = false;
        })
        .catch(() => undefined);
    },
    /** Stops the animation at once (the audio was cancelled, or the mode moved on). */
    stop() {
      run += 1;
      playing = false;
    },
  };
}
