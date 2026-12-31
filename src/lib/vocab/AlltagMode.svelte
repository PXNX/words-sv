<!--
  Alltag: a ride through town, ten stops long. Every stop is a postcard with something from daily
  life - a clock to read, a price to say, a preposition acted out, an animal or a colour to find.
  The tram moves on with every card and the round ends at the last stop.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { recordAnswer } from '#lib/profile/cosmetics.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconTram from '~icons/fluent-emoji-flat/tram-car';
  import { ALLTAG_WORDS, alltagRound, type AlltagCard } from './alltag.js';
  import AlltagPicture from './AlltagPicture.svelte';
  import AlltagScene from './AlltagScene.svelte';

  const run = new PlayRun();
  let cards = $state.raw<AlltagCard[]>([]);
  let step = $state(0);
  let answer = $state<string | null>(null);
  let results = $state.raw<boolean[]>([]);
  let done = $state(false);

  const locale = $derived({ locale: settings.interfaceLocale });
  // In German and English every other card is an everyday drill: a time, date, number or price.
  const spoken = $derived(settings.lang === 'de' || settings.lang === 'en' ? settings.lang : null);
  const card = $derived(cards[step]);
  /** The word cards are German whatever the learning language is; the drills speak the learning language. */
  const cardLang = $derived(card?.kind === 'drill' ? (spoken ?? 'de') : 'de');
  const pictures = $derived(card?.kind === 'word' && card.pictures);
  const verdict = $derived(answer === null || !card ? null : answer === card.answer ? 'right' : 'wrong');
  // Short answers sit two by two, the long spoken numbers keep a line each.
  const pairs = $derived(card?.options.every((option) => option.length <= 16) ?? false);
  const missed = $derived(cards.filter((_, at) => results[at] === false));
  const question = $derived.by(() => {
    if (!card) return '';
    if (card.kind === 'drill')
      return { time: m.alltag_time, date: m.alltag_date, number: m.alltag_number, price: m.alltag_price }[card.drill](
        {},
        locale,
      );
    if (card.category !== 'Zahlen') return m.alltag_choose_meaning({}, locale);
    return card.reverse ? m.alltag_which_number({}, locale) : m.alltag_spell_number({}, locale);
  });
  /** The German word a picture stands for, shown under every picture once the card is answered. */
  const wordFor = (meaning: string) =>
    card?.kind === 'word'
      ? ALLTAG_WORDS.find((item) => item.category === card.category && item.meaning === meaning)?.word
      : undefined;

  function start() {
    run.restart();
    cards = alltagRound(spoken, Math.random);
    step = 0;
    answer = null;
    results = [];
    done = false;
  }
  $effect(() => {
    settings.lang;
    untrack(start);
  });

  function choose(value: string) {
    if (answer !== null || !card) return;
    answer = value;
    const right = value === card.answer;
    results = [...results, right];
    recordAnswer('alltag', right);
    const combo = run.answer(right);
    if (right) playComboSound(settings.sound, combo);
    else playErrorSound(settings.sound, 'vocab');
    if (card.kind === 'drill') logAnswer(settings.lang, 'alltag', `EVERYDAY:${card.drill}:${card.prompt}`, right);
    if (right) void settings.recordStreak('alltag_correct');
  }
  function next() {
    if (step + 1 >= cards.length) {
      run.finish(`alltag:${settings.lang}`);
      done = true;
      return;
    }
    answer = null;
    step += 1;
  }
  // On a desktop: 1-4 answer, Enter moves on (and starts the next round from the result).
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    if (done) {
      const onControl = event.target instanceof Element && event.target.closest('button, a');
      if (event.key === 'Enter' && !onControl) start();
      return;
    }
    const action = quizKeyAction(event.key, {
      choices: card?.options.length ?? 0,
      answer: verdict === null ? null : verdict === 'right' ? 'correct' : 'wrong',
    });
    if (!action) return;
    event.preventDefault();
    if (action.type === 'choose') {
      const value = card?.options[action.index];
      if (value !== undefined) choose(value);
    } else {
      next();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="alltag" aria-label={m.alltag_page_title({}, locale)}>
  <div class="scroll">
    <h1>{m.alltag_page_title({}, locale)}</h1>
    {#if done}
      <RunResult {run} character="oma">
        {#if missed.length}
          <ul class="missed">
            {#each missed as item (item.prompt)}
              <li lang={item.kind === 'drill' ? (spoken ?? 'de') : 'de'} dir="ltr">
                <b>{item.prompt}</b>
                {item.answer}
              </li>
            {/each}
          </ul>
        {/if}
        {#snippet actions()}
          <button type="button" class="btn-play btn-play-go" onclick={start}>{m.run_again({}, locale)}</button>
        {/snippet}
      </RunResult>
    {:else if card}
      <div class="line" role="img" aria-label="{num(step + 1)} / {num(cards.length)}">
        <span class="rail"></span>
        {#each cards as _, at (at)}
          <span
            class="stop"
            class:right={results[at] === true}
            class:missed-stop={results[at] === false}
            style:--at={at / (cards.length - 1)}
          ></span>
        {/each}
        <span class="tram" class:ride={verdict === null} style:--at={step / (cards.length - 1)}><IconTram /></span>
      </div>
      <RunHud {run} />

      {#key step}
        <article class="postcard {verdict ?? ''}" class:big-word={pictures}>
          <span class="tag">{question}</span>
          <span class="stamp" aria-hidden="true">
            {#if verdict === 'right'}<IconCheck />{:else if verdict === 'wrong'}<IconClose />{:else}<svg
                viewBox="0 0 24 24"
                ><path d="M12 3.2 14.2 9l6.2.5-4.7 4 1.4 6-5.1-3.2L6.9 19.5l1.4-6-4.7-4L9.8 9Z" /></svg
              >{/if}
          </span>
          {#if !pictures}<AlltagScene {card} />{/if}
          <div class="says" lang={cardLang} dir="ltr">
            <p
              class="prompt"
              class:sr-only={card.kind === 'drill'
                ? card.drill === 'price' || card.drill === 'number'
                : card.prompt === '7'}
            >
              {card.prompt}
            </p>
            <!-- Always in place, so nothing moves when the answer lands here. -->
            <p class="answer" aria-live="polite">
              {#if verdict}<span>{card.answer}</span>{/if}
            </p>
          </div>
        </article>

        <div class="options" class:pictures class:pairs lang={cardLang} dir="ltr">
          {#each card.options as option, at (option)}
            {@const isRight = verdict !== null && option === card.answer}
            {@const isWrong = answer === option && !isRight}
            <button
              type="button"
              class="option"
              class:right={isRight}
              class:wrong={isWrong}
              class:muted={verdict !== null && !isRight && !isWrong}
              style:--at={at}
              value={option}
              aria-label={pictures ? option : undefined}
              disabled={verdict !== null}
              onclick={() => choose(option)}
            >
              <span class="key" aria-hidden="true">{at + 1}</span>
              {#if pictures}
                <span class="picture"><AlltagPicture meaning={option} /></span>
                <span class="word" aria-hidden="true">{verdict ? wordFor(option) : ''}</span>
              {:else}
                <span class="text">{option}</span>
              {/if}
              {#if isRight || isWrong}<span class="flag" aria-hidden="true"
                  >{#if isRight}<IconCheck />{:else}<IconClose />{/if}</span
                >{/if}
            </button>
          {/each}
        </div>
      {/key}

      <!-- Always in place, so the choices do not move when it appears. -->
      <div class="foot">
        <p class="keys" class:invisible={verdict !== null} aria-hidden="true">
          {m.quiz_keys({ count: card.options.length }, locale)}
        </p>
        <button
          type="button"
          class="btn-play btn-play-ink"
          class:invisible={verdict === null}
          tabindex={verdict ? 0 : -1}
          aria-hidden={!verdict}
          onclick={next}>{m.alltag_continue({}, locale)}</button
        >
      </div>
    {/if}
  </div>
</section>

<style>
  .alltag {
    --card: #fffdf7;
    --right: #276b3e;
    --wrong: #a33734;
    position: relative;
    display: flex;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    color: var(--text);
  }
  :global(html.dark) .alltag {
    --card: #213a5d;
    --right: #9ad9aa;
    --wrong: #f7aba3;
  }
  .scroll {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--mode-gap);
    width: 100%;
    min-height: 0;
    padding: var(--mode-pad-top) var(--layout-gutter) var(--mode-pad-bottom);
    overflow: hidden auto;
  }
  .scroll > * {
    flex: none;
    width: min(100%, 34rem);
  }
  h1 {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: clamp(1.45rem, 5.5vw, 2rem);
    font-weight: 400;
    line-height: 1.05;
    text-align: center;
  }
  /* The postcard floats in the space between the HUD and the answers; the empty state sits
     in the same middle position. */
  .postcard,
  .scroll > :global(.run-result) {
    margin-block: auto;
  }
  .scroll > :global(.run-result) {
    width: min(100%, 34rem);
  }

  /* ---- the tram line: ten stops, green or amber once they are behind you ---- */
  .line {
    position: relative;
    width: min(calc(100% - 2.2rem), 31.8rem);
    height: 2.1rem;
    margin-inline: 0;
    container-type: inline-size;
  }
  .rail {
    position: absolute;
    inset: auto 0 0.42rem;
    height: 3px;
    border-radius: 2px;
    background: var(--play-line);
    opacity: 0.55;
  }
  :global(html.dark) .rail {
    background: #fffdf7;
  }
  .stop,
  .tram {
    --way: calc(var(--at) * 100cqw);
    position: absolute;
    inset-inline-start: 0;
    translate: calc(var(--way) - 50%) 0;
  }
  .stop:dir(rtl),
  .tram:dir(rtl) {
    translate: calc(50% - var(--way)) 0;
  }
  .stop {
    bottom: 0.12rem;
    width: 0.75rem;
    height: 0.75rem;
    border: 2px solid var(--play-line);
    border-radius: 50%;
    background: var(--card);
    transition:
      background-color 0.3s,
      scale 0.3s var(--ease-spring);
  }
  .stop.right {
    background: var(--go);
    scale: 1.2;
  }
  .stop.missed-stop {
    background: var(--sun);
    scale: 1.2;
  }
  .tram {
    bottom: 0.3rem;
    width: 1.9rem;
    height: 1.9rem;
    transition: translate 0.7s var(--ease-spring);
  }
  .tram :global(svg) {
    width: 100%;
    height: 100%;
    transform-origin: 50% 100%;
  }
  .tram.ride :global(svg) {
    animation: tram-rock 0.35s ease-in-out 2;
  }
  @keyframes tram-rock {
    25% {
      rotate: -5deg;
    }
    75% {
      rotate: 5deg;
    }
  }

  /* ---- the postcard ---- */
  .postcard {
    position: relative;
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    justify-items: center;
    gap: 0.4rem;
    height: clamp(12.5rem, 38vh, 21rem);
    padding: 1.5rem 1rem 0.7rem;
    border: 2px solid var(--play-line);
    border-radius: 8px 14px 7px 12px / 12px 8px 14px 7px;
    background:
      repeating-linear-gradient(0deg, transparent 0 1.6rem, rgba(23, 42, 69, 0.05) 1.6rem calc(1.6rem + 1px)),
      var(--card);
    box-shadow: 4px 4px 0 var(--play-line);
    animation: card-arrive 0.45s var(--ease-spring) backwards;
  }
  .postcard.big-word {
    height: clamp(8.5rem, 24vh, 13rem);
    grid-template-rows: 1fr;
    align-items: center;
  }
  .postcard.right {
    border-color: var(--go);
    box-shadow: 4px 4px 0 var(--go);
    animation: card-land 0.5s var(--ease-spring);
  }
  .postcard.wrong {
    border-color: var(--no);
    box-shadow: 4px 4px 0 var(--no);
    animation: card-shake 0.45s ease;
  }
  @keyframes card-arrive {
    from {
      opacity: 0;
      translate: 3rem 0;
      rotate: 3deg;
    }
  }
  @keyframes card-land {
    40% {
      scale: 1.03;
      translate: 0 -4px;
    }
  }
  @keyframes card-shake {
    20%,
    60% {
      translate: -6px 0;
    }
    40%,
    80% {
      translate: 5px 0;
    }
  }
  .tag {
    position: absolute;
    inset-block-start: -0.75rem;
    inset-inline-start: 0.8rem;
    max-width: calc(100% - 5rem);
    padding: 0.2rem 0.7rem;
    border: 2px solid var(--play-line);
    border-radius: 4px 10px 10px 4px;
    background: var(--sun);
    color: #172a45;
    font-size: var(--text-xs);
    font-weight: 900;
    line-height: 1.25;
    rotate: -1.5deg;
  }
  .stamp {
    position: absolute;
    inset-block-start: 0.6rem;
    inset-inline-end: 0.7rem;
    display: grid;
    place-items: center;
    width: 2.4rem;
    height: 2.8rem;
    border: 2px dashed color-mix(in srgb, var(--sun) 65%, var(--text));
    border-radius: 3px;
    background: color-mix(in srgb, var(--sun) 24%, var(--card));
    color: color-mix(in srgb, var(--sun) 45%, var(--text));
    rotate: 3deg;
  }
  .stamp :global(svg) {
    width: 1.4rem;
    height: 1.4rem;
    fill: currentColor;
  }
  /* The verdict lands on the stamp like a postmark. */
  .right .stamp,
  .wrong .stamp {
    border-style: solid;
    border-color: currentColor;
    animation: stamp-in 0.42s var(--ease-spring);
  }
  .right .stamp {
    background: var(--go);
    color: #fffdf7;
  }
  .wrong .stamp {
    background: var(--no);
    color: #fffdf7;
  }
  @keyframes stamp-in {
    from {
      opacity: 0;
      scale: 2.2;
      rotate: -25deg;
    }
  }
  .says {
    text-align: center;
  }
  .prompt {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(1.7rem, 8vw, 2.4rem);
    line-height: 1.1;
    overflow-wrap: anywhere;
  }
  .big-word .prompt {
    font-size: clamp(2.6rem, 13vw, 3.8rem);
  }
  .answer {
    min-height: 1.5rem;
    margin: 0;
    font-size: 1.05rem;
    font-weight: 900;
    line-height: 1.4;
  }
  .answer span {
    display: inline-block;
    color: var(--right);
    animation: answer-in 0.4s var(--ease-spring);
  }
  @keyframes answer-in {
    from {
      opacity: 0;
      translate: 0 0.6rem;
      scale: 0.8;
    }
  }

  /* ---- the answers ---- */
  .options {
    display: grid;
    gap: 0.55rem;
    margin-block-start: 0.3rem;
  }
  .options.pairs,
  .options.pictures {
    grid-template-columns: 1fr 1fr;
  }
  .option {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: clamp(2.9rem, 6.6vh, 3.7rem);
    padding: 0.5rem 2.1rem;
    border: 2px solid var(--play-line);
    border-radius: 12px 8px 11px 9px / 9px 11px 8px 12px;
    background: var(--card);
    box-shadow: 2px 3px 0 var(--play-line);
    color: inherit;
    font-size: 0.98rem;
    font-weight: 800;
    line-height: 1.2;
    cursor: pointer;
    transition:
      translate 0.18s var(--ease-spring),
      box-shadow 0.18s,
      background-color 0.2s,
      opacity 0.2s;
    animation: option-in 0.4s calc(120ms + var(--at) * 55ms) var(--ease-spring) backwards;
  }
  .pairs .option {
    min-height: clamp(3.4rem, 9vh, 5rem);
  }
  .pictures .option {
    flex-direction: column;
    gap: 0.2rem;
    min-height: 0;
    padding: 0.7rem 0.5rem 0.35rem;
  }
  .picture {
    display: block;
    width: clamp(3.8rem, 11vh, 6rem);
    aspect-ratio: 1;
    transition: scale 0.2s var(--ease-spring);
  }
  .picture :global(svg) {
    width: 100%;
    height: 100%;
  }
  .word {
    min-height: 1.3rem;
  }
  @media (hover: hover) {
    .option:not(:disabled):hover {
      translate: -1px -2px;
      box-shadow: 3px 5px 0 var(--play-line);
    }
    .option:not(:disabled):hover .picture {
      scale: 1.08;
    }
  }
  .option:not(:disabled):active {
    translate: 1px 2px;
    box-shadow: 1px 1px 0 var(--play-line);
  }
  .option:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 3px;
  }
  .option:disabled {
    cursor: default;
  }
  .key,
  .flag {
    position: absolute;
    inset-inline-start: 0.5rem;
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    font-size: 0.75rem;
    font-weight: 900;
    opacity: 0.5;
  }
  .flag {
    inset-inline: auto 0.45rem;
    border: 0;
    opacity: 1;
  }
  .flag :global(svg) {
    width: 1.35rem;
    height: 1.35rem;
  }
  .pictures .key,
  .pictures .flag {
    inset-block-start: 0.4rem;
  }
  .option.muted {
    opacity: 0.55;
  }
  .option.right {
    border-color: var(--go);
    background: color-mix(in srgb, var(--go) 20%, var(--card));
    box-shadow: 2px 3px 0 var(--go);
    color: var(--right);
    animation: card-land 0.5s var(--ease-spring);
  }
  .option.right .picture {
    animation: picture-hop 0.5s ease-in-out 2;
  }
  .option.wrong {
    border-color: var(--no);
    background: color-mix(in srgb, var(--no) 14%, var(--card));
    box-shadow: 2px 3px 0 var(--no);
    color: var(--wrong);
    animation: card-shake 0.45s ease;
  }
  @keyframes option-in {
    from {
      opacity: 0;
      translate: 0 0.8rem;
    }
  }
  @keyframes picture-hop {
    50% {
      translate: 0 -0.6rem;
    }
  }
  .foot {
    display: grid;
    align-items: center;
    justify-items: center;
    margin-block-start: 0.2rem;
  }
  .foot > * {
    grid-area: 1 / 1;
  }
  .foot .btn-play {
    width: min(100%, 18rem);
  }
  .keys {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 800;
  }
  @media (pointer: coarse) {
    .keys,
    .key {
      display: none;
    }
    .option {
      padding-inline: 1.7rem;
    }
  }

  .missed {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .missed li {
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--sun) 26%, transparent);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .missed b {
    margin-inline-end: 0.35rem;
    font-weight: 900;
  }

  @media (min-width: 700px) {
    .scroll > * {
      width: min(100%, 36rem);
    }
    .scroll > :global(.run-result) {
      width: min(100%, 36rem);
    }
    .scroll > .line {
      width: min(calc(100% - 2.2rem), 33.8rem);
    }
    .options.pictures {
      grid-template-columns: repeat(4, 1fr);
    }
    .postcard.big-word {
      height: clamp(12.5rem, 36vh, 20rem);
    }
  }
  @media (max-height: 680px) {
    .scroll {
      gap: 0.45rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .postcard,
    .option,
    .option.right,
    .option.wrong,
    .option.right .picture,
    .right .stamp,
    .wrong .stamp,
    .answer span,
    .tram.ride :global(svg) {
      animation: none;
    }
    .option,
    .stop,
    .tram,
    .picture {
      transition: none;
    }
    .option:not(:disabled):hover {
      translate: none;
    }
    .option:not(:disabled):hover .picture {
      scale: none;
    }
  }
</style>
