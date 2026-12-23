<!--
  Where nothing can hear the learner (no speech recognition, no microphone), they say how it went:
  once more, hard, or got it. The same three words the vocabulary cards use.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';

  let { onrate }: { onrate: (grade: 'again' | 'hard' | 'good') => void } = $props();
  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<div class="self-rating" role="group" aria-label={m.learning_rate_hint({}, locale)}>
  <button type="button" class="btn-play btn-play-soft" onclick={() => onrate('again')}
    >{m.learning_again({}, locale)}</button
  >
  <button type="button" class="btn-play btn-play-sun" onclick={() => onrate('hard')}
    >{m.learning_hard({}, locale)}</button
  >
  <button type="button" class="btn-play btn-play-go" onclick={() => onrate('good')}
    >{m.learning_known({}, locale)}</button
  >
</div>

<style>
  .self-rating {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
    width: min(100%, 26rem);
  }
  .self-rating .btn-play {
    padding-inline: 0.4rem;
  }
</style>
