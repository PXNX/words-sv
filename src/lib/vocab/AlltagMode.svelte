<script lang="ts">
  import { recordAnswer } from '#lib/profile/cosmetics.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { num } from '#lib/format/num.svelte.js';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconFire from '~icons/fluent-emoji-flat/fire';
  import { m } from '#lib/paraglide/messages.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { everydayRound, type EverydayItem } from './everyday.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import AlltagScenery from './AlltagScenery.svelte';

  type Item = { word: string; meaning: string; category: 'Präpositionen' | 'Zahlen' | 'Farben' | 'Tiere' };
  const items: Item[] = [
    { word: 'an', meaning: 'at / on', category: 'Präpositionen' },
    { word: 'auf', meaning: 'on / onto', category: 'Präpositionen' },
    { word: 'aus', meaning: 'from / out of', category: 'Präpositionen' },
    { word: 'bei', meaning: 'at / near', category: 'Präpositionen' },
    { word: 'durch', meaning: 'through', category: 'Präpositionen' },
    { word: 'für', meaning: 'for', category: 'Präpositionen' },
    { word: 'gegen', meaning: 'against / around', category: 'Präpositionen' },
    { word: 'mit', meaning: 'with', category: 'Präpositionen' },
    { word: 'nach', meaning: 'after / to', category: 'Präpositionen' },
    { word: 'ohne', meaning: 'without', category: 'Präpositionen' },
    { word: 'über', meaning: 'over / about', category: 'Präpositionen' },
    { word: 'unter', meaning: 'under', category: 'Präpositionen' },
    { word: '7', meaning: 'sieben', category: 'Zahlen' },
    { word: 'rot', meaning: 'red', category: 'Farben' },
    { word: 'blau', meaning: 'blue', category: 'Farben' },
    { word: 'gelb', meaning: 'yellow', category: 'Farben' },
    { word: 'grün', meaning: 'green', category: 'Farben' },
    { word: 'orange', meaning: 'orange', category: 'Farben' },
    { word: 'violett', meaning: 'purple', category: 'Farben' },
    { word: 'rosa', meaning: 'pink', category: 'Farben' },
    { word: 'braun', meaning: 'brown', category: 'Farben' },
    { word: 'schwarz', meaning: 'black', category: 'Farben' },
    { word: 'weiß', meaning: 'white', category: 'Farben' },
    { word: 'der Hund', meaning: 'dog', category: 'Tiere' },
    { word: 'die Katze', meaning: 'cat', category: 'Tiere' },
    { word: 'die Maus', meaning: 'mouse', category: 'Tiere' },
    { word: 'das Pferd', meaning: 'horse', category: 'Tiere' },
    { word: 'die Kuh', meaning: 'cow', category: 'Tiere' },
    { word: 'das Schwein', meaning: 'pig', category: 'Tiere' },
    { word: 'das Schaf', meaning: 'sheep', category: 'Tiere' },
    { word: 'der Vogel', meaning: 'bird', category: 'Tiere' },
    { word: 'der Fisch', meaning: 'fish', category: 'Tiere' },
    { word: 'der Hase', meaning: 'rabbit', category: 'Tiere' },
    { word: 'der Bär', meaning: 'bear', category: 'Tiere' },
    { word: 'die Ente', meaning: 'duck', category: 'Tiere' },
  ];

  let index = $state(0);
  let choices = $state<string[]>([]);
  let answer = $state<string | null>(null);
  let numberReverse = $state(false);
  // `index` only ever advances with `% items.length`, so it always names a real item.
  const current = $derived(items[index] as Item);
  const colorEmoji: Record<string, string> = {
    rot: '🔴',
    blau: '🔵',
    gelb: '🟡',
    grün: '🟢',
    orange: '🟠',
    violett: '🟣',
    rosa: '🩷',
    braun: '🟤',
    schwarz: '⚫',
    weiß: '⚪',
  };
  const animalEmoji: Record<string, string> = {
    'der Hund': '🐕',
    'die Katze': '🐈',
    'die Maus': '🐁',
    'das Pferd': '🐎',
    'die Kuh': '🐄',
    'das Schwein': '🐖',
    'das Schaf': '🐑',
    'der Vogel': '🐦',
    'der Fisch': '🐟',
    'der Hase': '🐇',
    'der Bär': '🐻',
    'die Ente': '🦆',
  };
  const numberEmoji: Record<string, string> = { '7': '7️⃣' };
  const prepositionEmoji: Record<string, string> = {
    an: '📍',
    auf: '⬆️',
    aus: '🚪',
    bei: '📍',
    durch: '➡️',
    für: '🎁',
    gegen: '⚔️',
    mit: '🤝',
    nach: '🧭',
    ohne: '🚫',
    über: '⬆️',
    unter: '⬇️',
  };
  const currentEmoji = $derived(
    current.category === 'Farben'
      ? colorEmoji[current.word]
      : current.category === 'Tiere'
        ? animalEmoji[current.word]
        : current.category === 'Zahlen'
          ? (numberEmoji[current.word] ?? '🔢')
          : (prepositionEmoji[current.word] ?? '🧩'),
  );

  function shuffle<T>(values: T[]) {
    return [...values].sort(() => Math.random() - 0.5);
  }
  function resetChoices() {
    if (current.category === 'Zahlen') {
      numberReverse = Math.random() < 0.5;
      const expected = numberReverse ? current.word : current.meaning;
      const distractors = numberReverse
        ? ['1', '2', '3', '4', '5', '6', '8', '9', '10']
        : ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'acht', 'neun', 'zehn'];
      choices = shuffle([expected, ...shuffle(distractors).slice(0, 3)]);
      return;
    }
    numberReverse = false;
    const distractors = shuffle(
      items.filter((item) => item.category === current.category && item.word !== current.word),
    ).slice(0, 2);
    choices = shuffle([current.meaning, ...distractors.map((item) => item.meaning)]);
  }
  // In German and English every other card is an everyday drill: a time, date, number or price.
  const spoken = $derived(settings.lang === 'de' || settings.lang === 'en' ? settings.lang : null);
  let drill = $state<EverydayItem | null>(null);
  let step = $state(0);
  let drillsShown = 0;
  const expected = $derived(drill ? drill.correct : numberReverse ? current.word : current.meaning);
  const options = $derived(drill ? drill.options : choices);
  const drillQuestion = $derived(
    drill
      ? { time: m.alltag_time, date: m.alltag_date, number: m.alltag_number, price: m.alltag_price }[drill.kind](
          {},
          { locale: settings.interfaceLocale },
        )
      : '',
  );
  function choose(value: string) {
    if (answer) return;
    answer = value;
    const right = value === expected;
    recordAnswer('alltag', right);
    // The same right and wrong sounds as the word quiz, so an answer sounds alike in every mode.
    if (right) playSuccessSound(settings.sound, 'vocab');
    else playErrorSound(settings.sound, 'vocab');
    if (drill) logAnswer(settings.lang, 'alltag', `EVERYDAY:${drill.kind}:${drill.prompt}`, right);
    if (right) void settings.recordStreak('alltag_correct');
  }
  function next() {
    answer = null;
    step += 1;
    if (spoken && step % 2 === 1) {
      // The four kinds take turns: time, date, number, price.
      drill = everydayRound(spoken, 4, Math.random)[drillsShown++ % 4] ?? null;
      return;
    }
    drill = null;
    index = (index + 1) % items.length;
    resetChoices();
  }
  $effect(() => {
    current;
    resetChoices();
  });
  // On a desktop: 1-4 answer, Enter moves on.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    const action = quizKeyAction(event.key, {
      choices: options.length,
      answer: answer === null ? null : answer === expected ? 'correct' : 'wrong',
    });
    if (!action) return;
    event.preventDefault();
    if (action.type === 'choose') {
      const value = options[action.index];
      if (value) choose(value);
    } else {
      next();
    }
  }

  // Read-only views of the round for the HUD and the feedback pieces: the card number, the daily
  // streak and the learner's level. None of them feeds back into the exercise.
  const locale = $derived(settings.interfaceLocale);
  const roundNumber = $derived(step + 1);
  const streakDays = $derived(settings.streak.streakCount);
  const levelLabel = $derived(settings.vocabularyLevel.toUpperCase());
  const promptText = $derived(drill ? drill.prompt : numberReverse ? current.meaning : current.word);
  const verdict = $derived(answer === null ? null : answer === expected ? 'right' : 'wrong');
  const tagText = $derived(drill ? drillQuestion : `Emoji · ${current.category}`);
  const roundLabel = $derived(m.scribble_rounds({ count: num(roundNumber) }, { locale }));
  const streakDayLabel = $derived(
    streakDays === 1 ? m.streak_day_label_one({}, { locale }) : m.streak_day_label({}, { locale }),
  );
  const streakLabel = $derived(`${m.streak({}, { locale })}: ${num(streakDays)} ${streakDayLabel}`);
</script>

<svelte:window onkeydown={handleKeydown} />

<section
  class="alltag-page quiz-stage flex-1 min-h-0 grid justify-items-center p-[clamp(1rem,4vw,2rem)] overflow-y-auto"
  aria-label={m.alltag_page_title({}, { locale: settings.interfaceLocale })}
>
  <div
    class="alltag-stage relative z-[1] grid justify-items-center content-start gap-[clamp(0.8rem,2.6vw,1.15rem)] w-full min-h-full pt-[clamp(0.4rem,2vw,0.8rem)] pb-[clamp(1.2rem,5vw,2.4rem)]"
  >
    <AlltagScenery />

    <header class="alltag-head z-[1] grid justify-items-center gap-[0.1rem] text-center">
      <h1 class="alltag-title mx-0 my-[0.16rem] text-[clamp(1.7rem,7vw,2.65rem)] font-normal leading-none">
        {m.alltag_page_title({}, { locale: settings.interfaceLocale })}
      </h1>
      <p class="alltag-lead m-0 text-[0.84rem] font-extrabold">
        {m.alltag_page_lead({}, { locale: settings.interfaceLocale })}
      </p>
    </header>

    <div
      class="panel-play alltag-panel relative z-[1] grid justify-items-center gap-[0.65rem] w-[min(100%,30rem)] p-[clamp(0.8rem,3.2vw,1.1rem)]"
    >
      <div class="alltag-hud flex flex-wrap items-center justify-center gap-[0.35rem] w-full">
        <span
          class="alltag-chip alltag-chip-level inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.72rem] font-black leading-[1.2] whitespace-nowrap"
        >
          <span class="alltag-chip-icon grid place-items-center w-4 h-4" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"
              ><path
                d="M4 20h16M6 20v-5h4v5M10 15v-5h4v5M14 10V5h4v5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              /></svg
            >
          </span>
          <span class="alltag-chip-label font-extrabold opacity-[0.65]"
            >{m.vocabulary({}, { locale: settings.interfaceLocale })}</span
          >
          <b class="text-[0.8rem] tabular-nums">{levelLabel}</b>
        </span>
        <span
          class="alltag-chip alltag-chip-round inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.72rem] font-black leading-[1.2] whitespace-nowrap"
          role="img"
          aria-label={roundLabel}
        >
          <span class="alltag-chip-icon grid place-items-center w-4 h-4" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"
              ><rect x="5" y="4" width="14" height="13" rx="3" stroke="currentColor" stroke-width="1.8" /><path
                d="M8 8h8M8 12h8M8 17v2M16 17v2"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              /><circle cx="9" cy="19" r="1.4" fill="currentColor" /><circle
                cx="15"
                cy="19"
                r="1.4"
                fill="currentColor"
              /></svg
            >
          </span>
          <b class="text-[0.8rem] tabular-nums" aria-hidden="true">{num(roundNumber)}</b>
        </span>
        {#if streakDays > 0}
          {#key streakDays}
            <span
              class="alltag-chip alltag-chip-streak alltag-chip-pop inline-flex items-center gap-[0.3rem] px-[0.55rem] py-[0.2rem] rounded-[999px] text-[0.72rem] font-black leading-[1.2] whitespace-nowrap"
              role="img"
              aria-label={streakLabel}
            >
              <span class="alltag-chip-icon grid place-items-center w-4 h-4" aria-hidden="true"><IconFire /></span>
              <b class="text-[0.8rem] tabular-nums" aria-hidden="true">{num(streakDays)}</b>
            </span>
          {/key}
        {/if}
      </div>

      {#key step}
        <article
          class="alltag-postcard relative grid justify-items-center content-center gap-[0.3rem] w-full min-h-[14.5rem] px-[1.1rem] pt-6 pb-[0.8rem]"
          class:alltag-postcard-right={verdict === 'right'}
          class:alltag-postcard-wrong={verdict === 'wrong'}
          dir={scriptDirection(settings.lang)}
        >
          <span
            class="alltag-tag absolute -top-[0.65rem] start-[0.9rem] max-w-[calc(100%_-_4.4rem)] pt-[0.16rem] pe-[0.55rem] pb-[0.16rem] ps-[0.95rem] text-[0.68rem] font-black tracking-[0.03em] leading-[1.3] rotate-[-2.5deg]"
            >{tagText}</span
          >
          <span
            class="alltag-stamp absolute top-[0.6rem] right-[0.75rem] grid place-items-center w-[2.4rem] h-[2.9rem] rotate-[3deg]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24"
              ><path d="M12 3.2 14.2 9l6.2.5-4.7 4 1.4 6-5.1-3.2L6.9 19.5l1.4-6-4.7-4L9.8 9Z" /></svg
            >
          </span>

          <div class="alltag-photo relative grid place-items-center w-[7.4rem] h-20 mt-[0.2rem]" aria-hidden="true">
            <span class="alltag-photo-emoji text-[clamp(2.4rem,11vw,3.4rem)] leading-none"
              >{drill ? { time: '🕒', date: '📅', number: '🔢', price: '🏷️' }[drill.kind] : currentEmoji}</span
            >
          </div>

          <p
            class="alltag-prompt m-0 text-[clamp(1.7rem,8vw,2.5rem)] leading-[1.05] tracking-[0.03em] text-center wrap-anywhere"
            lang={settings.lang}
            dir={scriptDirection(settings.lang)}
          >
            {promptText}
          </p>
          {#if !drill}
            <p class="alltag-caption m-0 text-[0.8rem] font-extrabold text-center">
              {current.category === 'Zahlen'
                ? numberReverse
                  ? m.alltag_which_number({}, { locale: settings.interfaceLocale })
                  : m.alltag_spell_number({}, { locale: settings.interfaceLocale })
                : m.alltag_choose_meaning({}, { locale: settings.interfaceLocale })}
            </p>
          {/if}

          <div
            class="alltag-postcard-foot absolute right-[0.9rem] bottom-[0.55rem] left-[0.9rem] flex items-end justify-between gap-2"
            aria-hidden="true"
          >
            <span class="alltag-card-no text-[0.68rem] font-black tracking-[0.08em]">№ {num(roundNumber)}</span>
            <span
              class="alltag-postmark relative grid place-items-center w-[2.4rem] h-[2.4rem] rounded-[50%] rotate-[-12deg] opacity-80"
            ></span>
          </div>

          {#if verdict}
            <span
              class="alltag-verdict absolute top-[0.7rem] right-4 z-[1] grid place-items-center w-[4.2rem] h-[4.2rem] rounded-[50%] rotate-[-14deg]"
              class:alltag-verdict-right={verdict === 'right'}
              class:alltag-verdict-wrong={verdict === 'wrong'}
              aria-hidden="true"
            >
              {#if verdict === 'right'}<IconCheck />{:else}<IconClose />{/if}
            </span>
          {/if}
        </article>
      {/key}

      <div
        class="alltag-options grid gap-2 w-full"
        lang={drill ? settings.lang : undefined}
        dir={scriptDirection(settings.lang)}
      >
        {#key step}
          {#each options as choice, i}
            {@const isRight = answer !== null && choice === expected}
            {@const isWrong = answer === choice && choice !== expected}
            <button
              type="button"
              value={choice}
              onclick={() => choose(choice)}
              disabled={answer !== null}
              class="alltag-option relative flex items-center gap-[0.6rem] w-full min-h-[3.05rem] px-3 py-[0.55rem] text-[0.95rem] font-extrabold leading-[1.25] text-start cursor-pointer"
              class:alltag-option-right={isRight}
              class:alltag-option-wrong={isWrong}
              class:alltag-option-muted={answer !== null && !isRight && !isWrong}
              style="--i: {i}"
            >
              <span
                class="alltag-option-key flex-none grid place-items-center w-[1.55rem] h-[1.55rem] text-[0.7rem] font-black opacity-[0.55]"
                aria-hidden="true">{i + 1}</span
              >
              <span class="alltag-option-text flex-auto min-w-0">{choice}</span>
              <span
                class="alltag-option-flag flex-none grid place-items-center w-[1.4rem] h-[1.4rem]"
                aria-hidden="true"
              >
                {#if isRight}<IconCheck />{:else if isWrong}<IconClose />{/if}
              </span>
            </button>
          {/each}
        {/key}
      </div>

      <!-- The result slot is always there: empty before an answer, a stamped ticket after one. -->
      <div class="alltag-result-slot grid place-items-center w-full min-h-[2.5rem]" aria-live="polite">
        {#if verdict}
          <div
            class="alltag-result flex items-center gap-2 w-full px-[0.55rem] py-[0.3rem] font-extrabold"
            class:alltag-result-right={verdict === 'right'}
            class:alltag-result-wrong={verdict === 'wrong'}
          >
            <span
              class="alltag-result-badge flex-none grid place-items-center w-6 h-6 rounded-[50%]"
              aria-hidden="true"
            >
              {#if verdict === 'right'}<IconCheck />{:else}<IconClose />{/if}
            </span>
            <span class="alltag-result-pair flex flex-wrap items-center gap-[0.35rem] min-w-0 text-[0.85rem]">
              <span class="alltag-result-from" lang={settings.lang} dir={scriptDirection(settings.lang)}
                >{promptText}</span
              >
              <span class="alltag-result-arrow opacity-50" aria-hidden="true">→</span>
              <span class="alltag-result-to font-black">{expected}</span>
            </span>
          </div>
        {:else}
          <div
            class="alltag-result-empty flex items-center justify-center gap-[0.3rem] w-full min-h-[2.1rem]"
            aria-hidden="true"
          >
            <span class="w-[0.32rem] h-[0.32rem] rounded-[50%]"></span><span
              class="w-[0.32rem] h-[0.32rem] rounded-[50%]"
            ></span><span class="w-[0.32rem] h-[0.32rem] rounded-[50%]"></span>
          </div>
        {/if}
      </div>

      <!-- Always in place, so the choices do not move when it appears. -->
      <button
        class="btn-play btn-play-ink alltag-continue w-full max-w-[18rem] justify-self-center {answer
          ? ''
          : 'invisible'}"
        onclick={next}
        tabindex={answer ? 0 : -1}
        aria-hidden={!answer}>{m.alltag_continue({}, { locale: settings.interfaceLocale })}</button
      >

      <p class="alltag-keys m-0 text-[0.72rem] font-extrabold tracking-[0.04em] text-center" aria-hidden="true">
        {m.quiz_keys({ count: options.length }, { locale: settings.interfaceLocale })}
      </p>
    </div>
  </div>
</section>

<style>
  /*
   * The page keeps the app's paper-and-ink palette; the words colour (--skill-words) is the accent
   * on the street, the tag and the answer states. Dark mode swaps the paper for navy paper instead
   * of inverting anything.
   */
  .alltag-page {
    --alltag-paper: #fffdf7;
    --alltag-ink: #172a45;
    --alltag-accent: var(--skill-words);
    --alltag-go: #34824d;
    --alltag-go-text: #276b3e;
    --alltag-no: #b54442;
    --alltag-no-text: #8f3230;
    background-color: #efe6d5;
  }
  :global(html.dark) .alltag-page {
    --alltag-paper: #1d3354;
    --alltag-ink: #fffdf7;
    --alltag-go: #7fc08f;
    --alltag-go-text: #9ad9aa;
    --alltag-no: #f08a80;
    --alltag-no-text: #f3a49c;
    background-color: #172a45;
  }

  /* The stage holds the scenery behind, and the header and play panel in front of it. */
  .alltag-title {
    color: var(--alltag-ink);
    font-family: var(--font-display);
  }
  .alltag-lead {
    color: color-mix(in oklch, var(--alltag-ink) 60%, transparent);
  }
  /* A dashed inlay, like the inside of a postcard or a notice board. */
  .alltag-panel::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed color-mix(in oklch, var(--alltag-ink) 14%, transparent);
    border-radius: 15px 9px 14px 10px;
    pointer-events: none;
  }

  /* ---- HUD: level, card number and the daily streak ---------------------------------------- */
  .alltag-chip {
    border: 1.5px solid color-mix(in oklch, var(--alltag-ink) 35%, transparent);
    background: var(--alltag-paper);
    color: var(--alltag-ink);
    box-shadow: 1.5px 1.5px 0 color-mix(in oklch, var(--play-line) 18%, transparent);
  }
  :global(html.dark) .alltag-chip {
    background: #172a45;
    box-shadow: 1.5px 1.5px 0 rgba(0, 0, 0, 0.3);
  }
  .alltag-chip-icon {
    color: var(--alltag-accent);
  }
  .alltag-chip-icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .alltag-chip-level {
    border-color: color-mix(in oklch, var(--alltag-accent) 55%, var(--alltag-ink));
  }
  .alltag-chip-round {
    border-style: dashed;
  }
  .alltag-chip-streak {
    border-color: color-mix(in oklch, #e8622c 45%, transparent);
  }
  .alltag-chip-streak .alltag-chip-icon {
    color: #e8622c;
  }
  .alltag-chip-pop {
    animation: alltag-chip-pop 0.4s var(--ease-spring) both;
  }
  @keyframes alltag-chip-pop {
    0% {
      scale: 0.7;
      opacity: 0;
    }
    60% {
      scale: 1.08;
    }
    100% {
      scale: 1;
      opacity: 1;
    }
  }

  /* ---- the phrase card as a printed postcard ------------------------------------------------ */
  .alltag-postcard {
    border: 2px solid var(--play-line);
    border-radius: 8px 14px 7px 12px / 12px 8px 14px 7px;
    background:
      radial-gradient(circle at 92% 6%, color-mix(in oklch, var(--alltag-accent) 12%, transparent), transparent 45%),
      repeating-linear-gradient(
        0deg,
        transparent 0 1.6rem,
        color-mix(in oklch, var(--alltag-ink) 4%, transparent) 1.6rem calc(1.6rem + 1px)
      ),
      var(--alltag-paper);
    box-shadow: 4px 4px 0 var(--play-line);
    animation: alltag-card-in 0.4s var(--ease-spring) both;
    transition:
      translate 0.25s var(--ease-spring),
      box-shadow 0.25s ease,
      border-color 0.2s ease;
  }
  .alltag-postcard::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed color-mix(in oklch, var(--alltag-ink) 16%, transparent);
    border-radius: inherit;
    pointer-events: none;
  }
  .alltag-postcard-right {
    border-color: var(--alltag-go);
    box-shadow: 4px 4px 0 var(--alltag-go);
    animation: alltag-card-right 0.5s var(--ease-spring) both;
  }
  .alltag-postcard-wrong {
    border-color: var(--alltag-no);
    box-shadow: 4px 4px 0 var(--alltag-no);
    animation: alltag-card-wrong 0.45s ease both;
  }
  @keyframes alltag-card-in {
    from {
      opacity: 0;
      translate: 0 0.5rem;
      scale: 0.98;
    }
  }
  @keyframes alltag-card-right {
    0% {
      scale: 1;
    }
    40% {
      scale: 1.015;
      translate: 0 -2px;
    }
    100% {
      scale: 1;
    }
  }
  @keyframes alltag-card-wrong {
    15%,
    65% {
      translate: -5px 0;
    }
    35%,
    85% {
      translate: 4px 0;
    }
    55% {
      translate: -2px 0;
    }
    100% {
      translate: 0 0;
    }
  }

  /* The situation label is a luggage tag pinned to the card. */
  .alltag-tag {
    border: 1.5px solid var(--play-line);
    border-radius: 4px 10px 10px 4px;
    background: color-mix(in oklch, var(--alltag-accent) 26%, var(--alltag-paper));
    color: var(--alltag-ink);
    box-shadow: 1.5px 2px 0 color-mix(in oklch, var(--play-line) 28%, transparent);
  }
  .alltag-tag::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0.3rem;
    width: 0.3rem;
    height: 0.3rem;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    opacity: 0.5;
    translate: 0 -50%;
  }

  /* A postage stamp in the corner, in the words colour. */
  .alltag-stamp {
    border: 2px dashed color-mix(in oklch, var(--alltag-accent) 70%, var(--alltag-ink));
    border-radius: 3px;
    background: color-mix(in oklch, var(--alltag-accent) 26%, var(--alltag-paper));
    color: color-mix(in oklch, var(--alltag-accent) 55%, var(--alltag-ink));
    box-shadow: 1.5px 2px 0 color-mix(in oklch, var(--play-line) 22%, transparent);
  }
  .alltag-stamp svg {
    width: 1.2rem;
    height: 1.2rem;
    fill: currentColor;
  }

  /* The word sits in a taped photo frame. */
  .alltag-photo {
    border: 2px solid var(--play-line);
    border-radius: 4px;
    background:
      radial-gradient(circle at 50% 30%, color-mix(in oklch, var(--alltag-accent) 18%, transparent), transparent 70%),
      color-mix(in oklch, var(--alltag-accent) 10%, var(--alltag-paper));
    box-shadow:
      inset 0 0 0 3px var(--alltag-paper),
      2px 3px 0 color-mix(in oklch, var(--play-line) 22%, transparent);
  }
  .alltag-photo::before,
  .alltag-photo::after {
    content: '';
    position: absolute;
    top: -0.45rem;
    width: 1.7rem;
    height: 0.8rem;
    background: color-mix(in oklch, var(--sun) 55%, transparent);
    opacity: 0.7;
  }
  .alltag-photo::before {
    left: -0.4rem;
    rotate: -38deg;
  }
  .alltag-photo::after {
    right: -0.4rem;
    rotate: 38deg;
  }
  .alltag-photo-emoji {
    filter: drop-shadow(0 3px 2px rgba(23, 42, 69, 0.14));
    animation: alltag-bob 4s ease-in-out infinite;
  }
  @keyframes alltag-bob {
    50% {
      translate: 0 -3px;
    }
  }

  .alltag-prompt {
    color: var(--alltag-ink);
    font-family: var(--font-display);
  }
  .alltag-caption {
    color: color-mix(in oklch, var(--alltag-ink) 62%, transparent);
  }
  .alltag-card-no {
    color: color-mix(in oklch, var(--alltag-ink) 45%, transparent);
  }
  /* A rubber postmark: two rings and a row of wavy lines trailing off to the side. */
  .alltag-postmark {
    border: 2px solid color-mix(in oklch, var(--alltag-ink) 32%, transparent);
    border-radius: 50%;
    color: color-mix(in oklch, var(--alltag-ink) 32%, transparent);
  }
  .alltag-postmark::before {
    content: '';
    width: 1.5rem;
    height: 1.5rem;
    border: 1px solid currentColor;
    border-radius: 50%;
  }
  .alltag-postmark::after {
    content: '';
    position: absolute;
    top: 50%;
    right: 100%;
    width: 1.5rem;
    height: 0.6rem;
    background: repeating-linear-gradient(180deg, currentColor 0 1px, transparent 1px 4px);
    opacity: 0.8;
    translate: 0 -50%;
  }

  /* The verdict lands like a rubber stamp, right over the postage stamp. */
  .alltag-verdict {
    border: 3px double currentColor;
    border-radius: 50%;
    animation: alltag-stamp-in 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }
  .alltag-verdict :global(svg) {
    width: 2rem;
    height: 2rem;
  }
  .alltag-verdict-right {
    color: var(--alltag-go);
    background: color-mix(in oklch, var(--alltag-go) 10%, transparent);
  }
  .alltag-verdict-wrong {
    color: var(--alltag-no);
    background: color-mix(in oklch, var(--alltag-no) 10%, transparent);
  }
  @keyframes alltag-stamp-in {
    0% {
      scale: 1.9;
      opacity: 0;
    }
    60% {
      scale: 0.94;
      opacity: 1;
    }
    100% {
      scale: 1;
    }
  }

  /* ---- answer cards: paper with depth, then a clear right/wrong state ----------------------- */
  .alltag-option {
    border: 2px solid var(--play-line);
    border-radius: 12px 8px 11px 9px / 9px 11px 8px 12px;
    background: var(--alltag-paper);
    color: var(--alltag-ink);
    box-shadow: 2px 3px 0 var(--play-line);
    transition:
      translate 0.18s var(--ease-spring),
      box-shadow 0.18s ease,
      background-color 0.2s ease,
      color 0.2s ease,
      opacity 0.2s ease;
    animation: alltag-option-in 0.4s var(--ease-spring) both;
    animation-delay: calc(var(--i, 0) * 55ms);
  }
  @media (hover: hover) {
    .alltag-option:not(:disabled):hover {
      translate: -1px -2px;
      box-shadow: 3px 5px 0 var(--play-line);
    }
  }
  .alltag-option:not(:disabled):active {
    translate: 1px 2px;
    box-shadow: 1px 1px 0 var(--play-line);
  }
  .alltag-option:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 3px;
  }
  .alltag-option:disabled {
    cursor: default;
  }
  .alltag-option-key {
    border: 1.5px solid currentColor;
    border-radius: 50% 46% 50% 48%;
    transition:
      rotate 0.2s var(--ease-spring),
      opacity 0.2s ease;
  }
  .alltag-option:not(:disabled):hover .alltag-option-key {
    rotate: -8deg;
    opacity: 0.85;
  }
  .alltag-option-flag :global(svg) {
    width: 1.25rem;
    height: 1.25rem;
  }
  .alltag-option-muted {
    opacity: 0.45;
    box-shadow: 2px 2px 0 color-mix(in oklch, var(--play-line) 45%, transparent);
  }
  .alltag-option-right {
    border-color: var(--alltag-go);
    background: color-mix(in oklch, var(--alltag-go) 14%, var(--alltag-paper));
    color: var(--alltag-go-text);
    box-shadow: 2px 3px 0 var(--alltag-go);
    animation: alltag-option-right 0.5s var(--ease-spring) both;
  }
  .alltag-option-wrong {
    border-color: var(--alltag-no);
    background: color-mix(in oklch, var(--alltag-no) 13%, var(--alltag-paper));
    color: var(--alltag-no-text);
    box-shadow: 2px 3px 0 var(--alltag-no);
    animation: alltag-option-wrong 0.45s ease both;
  }
  @keyframes alltag-option-in {
    from {
      opacity: 0;
      translate: 0 0.5rem;
    }
  }
  @keyframes alltag-option-right {
    0% {
      scale: 1;
    }
    45% {
      scale: 1.035;
    }
    100% {
      scale: 1;
    }
  }
  @keyframes alltag-option-wrong {
    15%,
    65% {
      translate: -4px 0;
    }
    35%,
    85% {
      translate: 3px 0;
    }
    55% {
      translate: -1px 0;
    }
    100% {
      translate: 0 0;
    }
  }

  /* ---- result ticket: the answered pair, or three waiting dots ----------------------------- */
  .alltag-result {
    border: 1.5px dashed currentColor;
    border-radius: 10px 6px 9px 7px;
    background: color-mix(in oklch, currentColor 7%, var(--alltag-paper));
    animation: alltag-result-in 0.38s var(--ease-spring) both;
  }
  .alltag-result-right {
    color: var(--alltag-go-text);
  }
  .alltag-result-wrong {
    color: var(--alltag-no-text);
  }
  .alltag-result-badge {
    border: 1.5px solid currentColor;
  }
  .alltag-result-badge :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .alltag-result-from {
    color: var(--alltag-ink);
  }
  .alltag-result-empty {
    border: 1.5px dashed color-mix(in oklch, var(--alltag-ink) 22%, transparent);
    border-radius: 10px 6px 9px 7px;
  }
  .alltag-result-empty span {
    background: color-mix(in oklch, var(--alltag-ink) 30%, transparent);
    animation: alltag-dot 1.6s ease-in-out infinite;
  }
  .alltag-result-empty span:nth-child(2) {
    animation-delay: 0.2s;
  }
  .alltag-result-empty span:nth-child(3) {
    animation-delay: 0.4s;
  }
  @keyframes alltag-dot {
    0%,
    100% {
      opacity: 0.25;
      translate: 0 0;
    }
    50% {
      opacity: 0.8;
      translate: 0 -2px;
    }
  }
  @keyframes alltag-result-in {
    from {
      opacity: 0;
      translate: 0 0.3rem;
    }
  }

  .alltag-keys {
    color: color-mix(in oklch, var(--alltag-ink) 55%, transparent);
  }
  @media (pointer: coarse) {
    .alltag-keys {
      display: none;
    }
  }

  /* On a desktop the play card gets a wider page instead of staying a phone column. */
  @media (min-width: 1024px) {
    .alltag-panel {
      width: min(100%, 40rem);
    }
    .alltag-options {
      grid-template-columns: 1fr 1fr;
    }
    .alltag-option {
      min-height: 3.4rem;
    }
  }

  @media (max-width: 420px) {
    .alltag-panel {
      gap: 0.5rem;
      padding: 0.6rem 0.55rem 0.7rem;
    }
    .alltag-postcard {
      min-height: 13rem;
      padding: 1.35rem 0.8rem 0.7rem;
    }
    .alltag-photo {
      width: 6.2rem;
      height: 4.3rem;
    }
    .alltag-prompt {
      font-size: clamp(1.5rem, 9vw, 2rem);
    }
    .alltag-option {
      min-height: 2.8rem;
      font-size: 0.88rem;
    }
    .alltag-chip {
      font-size: 0.68rem;
    }
    .alltag-verdict {
      right: 0.5rem;
      width: 3.4rem;
      height: 3.4rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .alltag-postcard,
    .alltag-option,
    .alltag-result,
    .alltag-verdict,
    .alltag-chip-pop,
    .alltag-photo-emoji {
      animation: none;
    }
    .alltag-postcard,
    .alltag-option {
      transition: none;
    }
  }
</style>
