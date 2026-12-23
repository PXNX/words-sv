<!-- Two Wordle words, the same for everybody. The others see the colours of the latest row, not its letters. -->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { num } from '#lib/format/num.svelte.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playErrorSound, playSuccessSound } from '#lib/feedback/sounds.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { scriptDirection } from '#lib/script/script.js';
  import WordleGrid from '#lib/wordle/WordleGrid.svelte';
  import WordleKeyboard from '#lib/wordle/WordleKeyboard.svelte';
  import { evaluateWordleGuess, normalizePlayableWord } from '#lib/wordle/wordleWords.js';
  import { keyboardMarksFrom, layoutLetters, physicalKeyAction, type WordleMark } from '#lib/wordle/keyboardLayouts.js';
  import { isTypingTarget } from '#lib/learn/keyboard.js';
  import { wordleRace } from '../raceContent.js';
  import { wordleConsolation, wordlePoints } from '../raceRules.js';
  import { ANSWER_MS, type RaceProps } from './race.js';
  import WordReveal from './WordReveal.svelte';

  let { vocabulary, language, seed, seconds, left, live, onreport }: RaceProps = $props();

  const race = untrack(() => wordleRace(vocabulary, seed));
  const letters = untrack(() => layoutLetters(vocabulary.layout));
  const total = race?.words.length ?? 0;
  const rows = (race?.length ?? 5) + 1;
  const MARKS: WordleMark[] = ['absent', 'present', 'correct'];

  let index = $state(0);
  let entries = $state<Array<{ word: string; marks: WordleMark[] }>>([]);
  let guess = $state('');
  let score = $state(0);
  let notice = $state('');
  let invalid = $state(false);
  let answered = $state<'right' | 'wrong' | null>(null);
  let timers: Array<ReturnType<typeof setTimeout>> = [];
  onDestroy(() => timers.forEach(clearTimeout));
  const after = (ms: number, run: () => void) => timers.push(setTimeout(run, ms));

  const locale = $derived({ locale: settings.interfaceLocale });
  const target = $derived(race?.words[Math.min(index, total - 1)] ?? '');
  const open = $derived(live && answered === null && index < total);

  function report(done = false) {
    const last = entries.at(-1);
    onreport({
      score,
      progress: Math.min(1, (index + (answered ? 1 : entries.length / rows)) / total),
      detail: last ? last.marks.map((mark) => MARKS.indexOf(mark)) : [],
      done,
    });
  }

  function reject(text: string) {
    notice = text;
    playErrorSound(settings.sound, 'vocab');
    invalid = false;
    requestAnimationFrame(() => (invalid = true));
    after(460, () => (invalid = false));
  }

  function submit() {
    const word = normalizePlayableWord(guess);
    if (!race || !open || [...word].length < race.length) return;
    if (entries.some((entry) => entry.word === word)) return reject(m.wordle_already_tried({}, locale));
    if (!race.accepts(word)) return reject(m.room_not_in_list({}, locale));
    const marks = evaluateWordleGuess(target, word);
    entries = [...entries, { word, marks }];
    guess = '';
    notice = '';
    haptic('select');
    const won = word === target;
    if (!won && entries.length < rows) return report();
    // The row turns over before the result shows, so nobody reads it off the buttons first.
    answered = won ? 'right' : 'wrong';
    score += won
      ? wordlePoints(entries.length, rows, left(), seconds)
      : wordleConsolation(Math.max(...entries.map((entry) => entry.marks.filter((mark) => mark === 'correct').length)));
    logAnswer(language, 'wordle', `WORDLE:${target}`, won, { level: vocabulary.level });
    report(index + 1 >= total);
    after(race.length * 110 + 350, () => {
      if (won) playSuccessSound(settings.sound, 'wordle');
      haptic(won ? 'success' : 'error');
    });
    after(race.length * 110 + ANSWER_MS, () => {
      if (index + 1 >= total) return;
      index += 1;
      entries = [];
      answered = null;
      report();
    });
  }

  function press(letter: string) {
    if (!open || !race) return;
    guess = [...normalizePlayableWord(`${guess}${letter}`)].slice(0, race.length).join('');
    notice = '';
    if ([...guess].length === race.length) submit();
  }
  function remove() {
    guess = [...guess].slice(0, -1).join('');
    notice = '';
  }
  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target))
      return;
    const action = physicalKeyAction(event.key, letters);
    if (!action || !open) return;
    if (action.kind === 'enter' && (event.target as HTMLElement | null)?.closest('button:not(.wordle-key)')) return;
    event.preventDefault();
    if (action.kind === 'letters') for (const letter of action.value) press(letter);
    else if (action.kind === 'remove') remove();
    else submit();
  }
</script>

<svelte:window {onkeydown} />

{#if race}
  <div class="wordle-race">
    <p class="step">{m.room_step({ current: num(Math.min(index + 1, total)), total: num(total) }, locale)}</p>
    {#key index}
      <div class="board">
        <WordleGrid
          {rows}
          wordLength={race.length}
          {entries}
          currentGuess={guess}
          {invalid}
          revealRow={entries.length - 1}
          playing={open}
          ariaLabel={m.mode_wordle({}, locale)}
          {language}
          direction={scriptDirection(language)}
        />
      </div>
    {/key}
    <div class="below" aria-live="polite">
      {#if answered}
        <div class="late" style:animation-delay="{race.length * 110 + 250}ms">
          <WordReveal word={target} {language} right={answered === 'right'} />
        </div>
      {:else if notice}<p class="notice">{notice}</p>{/if}
    </div>
    <div class="keys">
      <WordleKeyboard
        {language}
        marks={keyboardMarksFrom(entries)}
        disabled={!open}
        ariaLabel={m.wordle_input({}, locale)}
        removeLabel={m.wordle_delete({}, locale)}
        onPress={press}
        onRemove={remove}
      />
    </div>
  </div>
{/if}

<style>
  .wordle-race {
    display: grid;
    grid-template-rows: auto auto minmax(3.6rem, auto) auto;
    justify-items: center;
    align-content: space-between;
    gap: 0.4rem;
    width: 100%;
  }
  .step {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
  }
  .board {
    animation: board-in 0.4s var(--ease-spring);
  }
  .below {
    display: grid;
    place-items: center;
    width: 100%;
  }
  .late {
    display: grid;
    justify-items: center;
    width: 100%;
    animation: late-in 0.01s both;
  }
  .notice {
    margin: 0;
    color: var(--no);
    font-size: var(--text-sm);
    font-weight: 900;
  }
  .keys {
    width: min(100%, 34rem);
  }
  @keyframes late-in {
    from {
      visibility: hidden;
    }
    to {
      visibility: visible;
    }
  }
  @keyframes board-in {
    from {
      opacity: 0;
      translate: 1.5rem 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .board {
      animation: none;
    }
  }
</style>
