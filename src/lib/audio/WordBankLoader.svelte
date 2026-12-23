<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import WalkingLilith from '#lib/story/WalkingLilith.svelte';
  import DownloadProgress from '#lib/offline/DownloadProgress.svelte';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import type { VocabularyLevel } from '#lib/data/vocabulary.js';

  let {
    level,
    label,
    progress,
    done,
    total,
    voice,
    eta = 0,
    oncontinue,
  }: {
    level: VocabularyLevel;
    label: string;
    progress: number;
    done: number;
    total: number;
    voice: string;
    eta?: number;
    oncontinue?: () => void;
  } = $props();
  const progressLabel = $derived(
    total > 0 ? m.word_bank_progress({ done: num(done), total: num(total) }, { locale: settings.interfaceLocale }) : '',
  );
  const voiceLabel = $derived(voice ? m.story_loader_voice({ voice }, { locale: settings.interfaceLocale }) : '');
  const etaLabel = $derived(
    eta > 0 ? m.story_loader_eta({ seconds: num(Math.ceil(eta)) }, { locale: settings.interfaceLocale }) : '',
  );
  const continueLabel = $derived(m.word_bank_continue({}, { locale: settings.interfaceLocale }));
  const BARS = [0.35, 0.6, 0.45, 0.8, 0.55, 1, 0.65, 0.85, 0.5, 0.95, 0.6, 0.75, 0.4, 0.55];
</script>

<section class="word-bank-loader" aria-label={label} aria-busy="true">
  <div class="word-bank-card panel-play">
    <!-- Lilith walks over the hills while the voice bars behind her show that something is being recorded. -->
    <div class="word-bank-scene">
      <span class="word-bank-sun" aria-hidden="true"></span>
      <span class="word-bank-wave" aria-hidden="true"
        >{#each BARS as height, bar (bar)}<i style:--h={height} style:--bar={bar}></i>{/each}</span
      >
      <span class="word-bank-walk"
        ><WalkingLilith
          from="left"
          label={m.pet_lilith({}, { locale: settings.interfaceLocale })}
          onpet={() => playSoundEffect(settings.sound, 'purr')}
        /></span
      >
    </div>
    <div class="word-bank-content">
      <p class="word-bank-level">{m.vocabulary({}, { locale: settings.interfaceLocale })} {level.toUpperCase()}</p>
      <p class="word-bank-status" dir="auto">{label}</p>
      <div class="word-bank-progress">
        <DownloadProgress {progress} phase="load" label={progressLabel || '\u00a0'} />
      </div>
      <p class="word-bank-hint" dir="auto">{m.word_bank_hint({}, { locale: settings.interfaceLocale })}</p>
      <p class="word-bank-voice" dir="auto">{voiceLabel || '\u00a0'}</p>
      <p class="word-bank-voice" dir="auto" aria-live="polite">{etaLabel || '\u00a0'}</p>
      {#if oncontinue}
        <!-- Always in place (hidden until there is something to skip), so nothing moves when it appears. -->
        <button
          type="button"
          class="btn-play btn-play-sun word-bank-continue"
          class:waiting={!(total > 0 && done < total)}
          tabindex={total > 0 && done < total ? 0 : -1}
          aria-hidden={!(total > 0 && done < total)}
          onclick={oncontinue}>{continueLabel}</button
        >
      {/if}
    </div>
  </div>
</section>

<style>
  .word-bank-loader {
    flex: 1 1 auto;
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 0;
    padding: clamp(0.7rem, 3.4vw, 1.2rem);
    overflow-y: auto;
  }
  .word-bank-card {
    width: min(100%, 26rem);
    overflow: hidden;
    text-align: center;
    animation: word-bank-in 0.45s var(--ease-spring);
  }
  .word-bank-scene {
    position: relative;
    height: clamp(8rem, 26dvh, 12rem);
    overflow: hidden;
    border-block-end: 3px solid var(--play-line);
    background:
      radial-gradient(ellipse 62% 46% at 22% 104%, #5c9a6b 99%, transparent),
      radial-gradient(ellipse 70% 38% at 84% 106%, #7fb27f 99%, transparent), linear-gradient(#bfe0ee, #f8e5b8);
  }
  .word-bank-sun {
    position: absolute;
    inset-block-start: 14%;
    inset-inline-end: 14%;
    width: 2.8rem;
    height: 2.8rem;
    border-radius: 50%;
    background: var(--sun);
    box-shadow: 0 0 0 0.5rem color-mix(in srgb, var(--sun) 28%, transparent);
    animation: word-bank-sun 3s ease-in-out infinite alternate;
  }
  .word-bank-wave {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    height: 62%;
    padding-inline: 1rem;
    opacity: 0.35;
  }
  .word-bank-wave i {
    width: 3%;
    height: calc(var(--h) * 100%);
    border-radius: 0.4rem 0.4rem 0 0;
    background: #172a45;
    transform-origin: 50% 100%;
    animation: word-bank-bar calc(0.5s + var(--h) * 0.5s) calc(var(--bar) * -110ms) ease-in-out infinite alternate;
  }
  .word-bank-walk {
    position: absolute;
    inset: auto 0.6rem 0.2rem;
    height: 5.2rem;
  }
  .word-bank-content {
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 1rem clamp(1rem, 5vw, 1.6rem) 1.3rem;
  }
  .word-bank-content p {
    margin: 0;
    text-wrap: balance;
  }
  .word-bank-level {
    color: var(--skill-read);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .word-bank-status {
    font-family: var(--font-display);
    font-size: clamp(1.25rem, 5.4vw, 1.55rem);
    line-height: 1.2;
  }
  .word-bank-progress {
    width: min(100%, 18rem);
    margin-block: 0.2rem;
  }
  .word-bank-hint,
  .word-bank-voice {
    color: var(--text-soft);
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.35;
  }
  .word-bank-continue.waiting {
    visibility: hidden;
  }
  @keyframes word-bank-bar {
    from {
      scale: 1 0.25;
    }
    to {
      scale: 1 1;
    }
  }
  @keyframes word-bank-sun {
    to {
      scale: 1.1;
    }
  }
  @keyframes word-bank-in {
    from {
      opacity: 0;
      translate: 0 0.8rem;
      scale: 0.97;
    }
  }
  @media (max-height: 520px) {
    .word-bank-scene {
      height: 5.4rem;
    }
    .word-bank-content {
      gap: 0.3rem;
      padding-block: 0.6rem 0.8rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .word-bank-card,
    .word-bank-sun,
    .word-bank-wave i {
      animation: none;
    }
    .word-bank-wave i {
      scale: 1 0.6;
    }
  }
  :global(html.dark) .word-bank-scene {
    background:
      radial-gradient(ellipse 62% 46% at 22% 104%, #24503a 99%, transparent),
      radial-gradient(ellipse 70% 38% at 84% 106%, #2f6145 99%, transparent), linear-gradient(#0f1e32, #2c4a72);
  }
  :global(html.dark) .word-bank-sun {
    background: #fff3cf;
    box-shadow: 0 0 0 0.5rem rgba(255, 243, 207, 0.14);
  }
  :global(html.dark) .word-bank-wave i {
    background: #cfe6f2;
  }
</style>
