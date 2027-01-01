<!--
  One topic before its round: the rule as a page from the exercise book under the topic's sign, and the
  examples as slips below it, each with the reason noted at its end.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { topicSign } from './round.js';
  import { exampleMeaning, exampleSentence, type GrammarTopic } from './topics.js';
  import IconArrowBack from '~icons/material-symbols/arrow-back-rounded';

  let { topic, onback, onstart }: { topic: GrammarTopic; onback: () => void; onstart: () => void } = $props();

  const locale = $derived({ locale: settings.interfaceLocale });
  const text = (value: { de: string; en: string }) => (settings.interfaceLocale === 'de' ? value.de : value.en);
  const direction = $derived(scriptDirection(topic.lang));
</script>

<div class="lesson">
  <article class="page">
    <header>
      <span class="sign" lang={topic.lang} dir="auto" aria-hidden="true">{topicSign(topic.id)}</span>
      <div>
        <p class="level">{topic.level}</p>
        <h1>{text(topic.title)}</h1>
      </div>
    </header>
    <p class="rule">{text(topic.rule)}</p>
  </article>

  <h2>{m.grammar_topics_examples({}, locale)}</h2>
  <ul>
    {#each topic.examples as example, index (index)}
      {@const meaning = exampleMeaning(example, topic.lang, settings.interfaceLocale)}
      <li style:--i={index}>
        <p class="sentence" lang={topic.lang} dir={direction}>{exampleSentence(example, topic.lang)}</p>
        {#if meaning !== exampleSentence(example, topic.lang)}<p class="meaning">{meaning}</p>{/if}
        {#if example.note}<span class="note">{text(example.note)}</span>{/if}
      </li>
    {/each}
  </ul>

  <div class="go">
    <button type="button" class="btn-play btn-play-soft btn-play-round" onclick={onback}
      ><IconArrowBack aria-label={m.grammar_topics_back({}, locale)} /></button
    >
    <button type="button" class="btn-play btn-play-go start" onclick={onstart}
      >{m.grammar_topics_practice({}, locale)}</button
    >
  </div>
</div>

<style>
  .lesson {
    display: flex;
    flex-direction: column;
    gap: var(--mode-gap);
    width: min(100%, var(--grammar-max, 36rem));
    flex: 1 0 auto;
    margin-inline: auto;
    padding: 0;
  }
  .page {
    display: grid;
    gap: 0.8rem;
    padding: 1.1rem 1.1rem 1.2rem;
    border: 2px solid var(--play-line);
    border-radius: 18px 12px 17px 13px / 13px 17px 12px 18px;
    background:
      repeating-linear-gradient(
        0deg,
        transparent 0 1.6rem,
        color-mix(in srgb, var(--color-base-content) 6%, transparent) 1.6rem calc(1.6rem + 1px)
      ),
      var(--surface);
    box-shadow: 4px 4px 0 var(--play-line);
    animation: page-in 0.4s var(--ease-spring);
  }
  header {
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }
  .sign {
    flex: none;
    display: grid;
    place-items: center;
    min-width: 4.6rem;
    height: 4.1rem;
    padding-inline: 0.5rem;
    border: 2.5px solid var(--play-line);
    border-radius: 52% 48% 50% 50% / 56% 54% 46% 44%;
    background: var(--sun);
    box-shadow: 0 5px 0 var(--play-line);
    color: #172a45;
    font-family: var(--font-display);
    font-size: 1.5rem;
    white-space: nowrap;
  }
  .level {
    margin: 0;
    color: color-mix(in srgb, var(--skill-grammar) 75%, var(--color-base-content));
    font-size: 0.82rem;
    font-weight: 900;
    letter-spacing: 0.08em;
  }
  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.3rem, 5.5vw, 1.8rem);
    font-weight: 400;
    line-height: 1.12;
    text-wrap: balance;
  }
  .rule {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.6;
  }
  h2 {
    margin: 0.2rem 0 -0.2rem;
    font-size: 0.82rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-soft);
  }
  ul {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.15rem 0.6rem;
    padding: 0.6rem 0.9rem;
    border: 2px solid var(--play-line);
    border-radius: 9px 5px 8px 6px / 6px 8px 5px 9px;
    background: var(--surface);
    box-shadow: 2px 3px 0 var(--play-line);
    animation: slip-in 0.35s calc(120ms + var(--i) * 70ms) var(--ease-spring) backwards;
  }
  .sentence,
  .meaning {
    margin: 0;
  }
  .sentence {
    font-family: var(--font-display);
    font-size: 1.2rem;
    line-height: 1.25;
  }
  .meaning {
    color: var(--text-soft);
    font-size: 0.88rem;
    font-weight: 600;
  }
  .note {
    margin-inline-start: auto;
    padding: 0.1rem 0.55rem;
    border-radius: 6px 4px 7px 5px;
    background: color-mix(in srgb, var(--sun) 32%, transparent);
    font-size: 0.78rem;
    font-weight: 800;
    line-height: 1.35;
  }
  /* The way on is always in reach, however long the rule is. */
  .go {
    position: sticky;
    inset-block-end: 0;
    z-index: 2;
    display: flex;
    gap: 0.6rem;
    margin-block-start: auto;
    padding-block: 1rem max(0.5rem, env(safe-area-inset-bottom, 0px));
    background: linear-gradient(transparent, var(--lesson-wall, #ede4d5) 45%);
  }
  :global(html.dark) .go {
    --lesson-wall: #213a5d;
  }
  .start {
    flex: 1;
    min-height: 3.2rem;
    font-size: 1rem;
  }
  @keyframes page-in {
    from {
      opacity: 0;
      translate: 0 1rem;
      rotate: -1deg;
    }
  }
  @keyframes slip-in {
    from {
      opacity: 0;
      translate: 0 0.8rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .page,
    li {
      animation: none;
    }
  }
</style>
