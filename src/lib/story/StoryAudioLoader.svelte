<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { formatNumber } from '#lib/format/format.js';
  import WalkingLilith from './WalkingLilith.svelte';
  import DownloadProgress from '#lib/offline/DownloadProgress.svelte';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import type { Language } from '#lib/data/vocabulary.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { characterNames } from './storyKit';
  import type { Story } from './stories';
  import { textIn } from './storyText';
  import type { VocabularyLevel } from '#lib/data/vocabulary.js';
  import StoryCharacter from './StoryCharacter.svelte';
  import StoryScene from './StoryScene.svelte';
  import { splitWait } from './waitTime';
  import BackgroundOffer from '#lib/audio/BackgroundOffer.svelte';

  let {
    story,
    title,
    level,
    label,
    lang,
    progress,
    part,
    total,
    voice,
    eta = 0,
    jobKey = '',
  }: {
    story: Story;
    title: string;
    level: VocabularyLevel;
    label: string;
    lang: Language;
    progress: number;
    part: number;
    total: number;
    voice: string;
    eta?: number;
    /** The background job preparing the audio; offers to do something else meanwhile. */
    jobKey?: string;
  } = $props();
  const questions = $derived(story.beats.filter((beat) => beat.kind === 'question' || beat.kind === 'reply').length);
  const castNames = $derived.by(() => {
    const names = story.cast.map((member) => textIn(characterNames[member], lang));
    try {
      return new Intl.ListFormat(settings.interfaceLocale, { style: 'long', type: 'conjunction' }).format(names);
    } catch {
      return names.join(', ');
    }
  });
  const partLabel = $derived(
    part > 0 && total > 0
      ? m.story_loader_parts({ done: num(part), total: num(total) }, { locale: settings.interfaceLocale })
      : '',
  );
  const questionLabel = $derived(
    // The message knows no singular, so a single question goes unmentioned.
    questions > 1 ? m.story_loader_questions({ count: num(questions) }, { locale: settings.interfaceLocale }) : '',
  );
  const castLabel = $derived(
    castNames ? m.story_loader_cast({ names: castNames }, { locale: settings.interfaceLocale }) : '',
  );
  const voiceLabel = $derived(voice ? m.story_loader_voice({ voice }, { locale: settings.interfaceLocale }) : '');
  // Under a minute in seconds, longer waits as minutes and seconds.
  const etaLabel = $derived.by(() => {
    if (eta <= 0) return '';
    const locale = { locale: settings.interfaceLocale };
    const wait = splitWait(eta);
    if (!wait.minutes) return m.story_loader_eta({ seconds: num(wait.seconds) }, locale);
    const seconds = formatNumber(settings.formatContext, wait.seconds, { minimumIntegerDigits: 2 });
    return m.voice_quality_remaining({ time: `${num(wait.minutes)}:${seconds}` }, locale);
  });
  const cast = $derived(story.cast.filter((member) => member !== 'lilith').slice(0, 3));
</script>

<section class="story-audio-loader" aria-label={label} aria-busy="true">
  <div class="story-loader-card">
    <!-- The stage while it is being set up: everybody waits in place, and Lilith strolls past. -->
    <div class="story-loader-picture">
      <StoryScene scene={story.scene} weather={story.weather} />
      <div class="story-loader-cast" aria-hidden="true">
        {#each cast as member, at (member)}<span style:--at={at}><StoryCharacter id={member} mood="happy" /></span
          >{/each}
      </div>
      <span class="story-loader-walk"
        ><WalkingLilith
          from="left"
          label={m.pet_lilith({}, { locale: settings.interfaceLocale })}
          onpet={() => playSoundEffect(settings.sound, 'purr')}
        /></span
      >
    </div>
    <div class="story-loader-content">
      <p class="story-loader-level">Level {level.toUpperCase()}</p>
      <p class="story-loader-title" dir="auto">{title}</p>
      <!-- Lines that fill in while loading keep their place, so the card never jumps. -->
      <ul class="story-loader-facts" dir="auto">
        {#if questionLabel}<li>{questionLabel}</li>{/if}
        {#if castLabel}<li>{castLabel}</li>{/if}
      </ul>
      <p class="story-loader-status" dir="auto">{label}</p>
      <div class="story-loader-progress">
        <DownloadProgress
          {progress}
          phase="load"
          label={m.progress_prepare({}, { locale: settings.interfaceLocale })}
          compact
        />
      </div>
      <p class="story-loader-meta" dir="auto" aria-live="polite">
        <strong>{etaLabel || '\u00a0'}</strong>{#if partLabel}<span>{partLabel}</span>{/if}{#if voiceLabel}<span
            >{voiceLabel}</span
          >{/if}
      </p>
      {#if jobKey}<BackgroundOffer {jobKey} label={title} />{/if}
    </div>
  </div>
</section>

<style>
  .story-audio-loader {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    display: grid;
    place-items: center;
    padding: 3.4rem 0.9rem 0.9rem;
    overflow-y: auto;
  }
  .story-loader-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    width: min(100%, 30rem);
    height: 100%;
    max-height: 42rem;
    border: 2px solid var(--play-line);
    border-radius: 1.4rem;
    background: var(--surface);
    box-shadow: 4px 5px 0 var(--play-line);
    text-align: center;
    animation: story-loader-in 0.35s var(--ease-out);
  }
  .story-loader-picture {
    position: relative;
    flex: 1 1 0;
    min-height: 7rem;
    overflow: hidden;
    border-block-end: 2px solid var(--play-line);
  }
  .story-loader-picture > :global(.story-scene) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .story-loader-cast {
    position: absolute;
    inset: auto 0 -0.4rem;
    display: flex;
    justify-content: center;
    gap: 0.4rem;
    height: min(66%, 13rem);
    padding-inline: 1rem;
  }
  .story-loader-cast span {
    flex: 0 1 auto;
    min-width: 0;
    height: 100%;
    aspect-ratio: 120 / 150;
    transform-origin: 50% 100%;
    animation: story-loader-wait 2.6s calc(var(--at) * -0.8s) ease-in-out infinite alternate;
  }
  .story-loader-walk {
    position: absolute;
    inset: auto 0 0;
    height: 4.2rem;
    overflow: hidden;
  }
  .story-loader-content {
    display: grid;
    flex: none;
    justify-items: center;
    gap: 0.5rem;
    padding: 1.1rem 1.2rem 1.2rem;
  }
  .story-loader-content p {
    margin: 0;
  }
  .story-loader-level {
    color: var(--clay);
    font-size: var(--text-xs);
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .story-loader-title {
    font-family: var(--font-display);
    font-size: clamp(1.5rem, 6.6vw, 2rem);
    line-height: 1.1;
    text-wrap: balance;
  }
  .story-loader-facts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);
    font-weight: 800;
    line-height: 1.3;
  }
  .story-loader-facts li {
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--sun) 24%, var(--surface));
  }
  .story-loader-status {
    margin-block-start: 0.4rem;
    font-size: var(--text-sm);
    font-weight: 800;
    line-height: 1.35;
  }
  .story-loader-progress {
    width: min(100%, 18rem);
    color: var(--clay);
  }
  .story-loader-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.1rem 0.8rem;
    color: var(--text-soft);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1.35;
  }
  .story-loader-meta strong {
    flex-basis: 100%;
    color: var(--text);
  }

  @keyframes story-loader-wait {
    from {
      rotate: -1.6deg;
    }
    to {
      rotate: 1.6deg;
      translate: 0 -2%;
    }
  }
  @keyframes story-loader-in {
    from {
      opacity: 0;
      translate: 0 8px;
      scale: 0.97;
    }
  }
  @media (max-height: 700px) {
    .story-loader-content {
      gap: 0.35rem;
      padding-block: 0.8rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .story-loader-card,
    .story-loader-cast span {
      animation: none;
    }
  }
</style>
