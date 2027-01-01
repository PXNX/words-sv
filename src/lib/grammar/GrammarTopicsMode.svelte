<!--
  Grammar topics: a path of rules (TopicPath), each with a page that explains it (TopicLesson) and a
  short round (TopicRound). The round's best points per topic are kept, and the path shows them as stars.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playComboSound, playErrorSound } from '#lib/feedback/sounds.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { m } from '#lib/paraglide/messages.js';
  import { BEST_RUNS_KEY, readBestRuns } from '#lib/play/run.js';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import RunResult from '#lib/play/RunResult.svelte';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import TopicLesson from './TopicLesson.svelte';
  import TopicPath from './TopicPath.svelte';
  import TopicRound from './TopicRound.svelte';
  import { topicPath, topicRound, topicRunKey, type TopicQuestion } from './round.js';
  import { shuffleChoices, topicsForLang, type GrammarTopic } from './topics.js';

  type Phase = 'list' | 'learn' | 'practice' | 'done';

  const locale = $derived({ locale: settings.interfaceLocale });
  const lang = $derived(settings.lang);
  const text = (value: { de: string; en: string }) => (settings.interfaceLocale === 'de' ? value.de : value.en);

  let best = $state.raw<Record<string, number>>({});
  const stops = $derived(topicPath(topicsForLang(lang), best));
  const run = new PlayRun();
  let selected = $state<GrammarTopic | null>(null);
  let phase = $state<Phase>('list');
  let questions = $state.raw<TopicQuestion[]>([]);
  let at = $state(0);
  let picked = $state<string | null>(null);
  let played = $state<string | null>(null);

  const question = $derived(questions[at] ?? null);
  // Where the path goes on after this topic: the first one without stars, or simply the one behind it.
  const following = $derived.by(() => {
    const open = stops.find((stop) => stop.next)?.topic;
    if (open && open.id !== selected?.id) return open;
    const here = stops.findIndex((stop) => stop.topic.id === selected?.id);
    return stops[here + 1]?.topic ?? null;
  });

  function loadBest() {
    try {
      best = readBestRuns(localStorage.getItem(BEST_RUNS_KEY));
    } catch {
      // Blocked storage: the path simply shows no stars.
    }
  }
  onMount(loadBest);

  function openTopic(topic: GrammarTopic) {
    selected = topic;
    phase = 'learn';
    haptic('tap');
  }
  function startPractice() {
    if (!selected) return;
    // A fresh choice order per visit, so the right answer is not always the first one.
    questions = topicRound(selected, settings.interfaceLocale).map((entry) => ({
      ...entry,
      choices: shuffleChoices(entry.choices),
    }));
    at = 0;
    picked = null;
    run.restart();
    phase = 'practice';
    haptic('tap');
  }
  function choose(choice: string) {
    if (picked !== null || !question) return;
    picked = choice;
    const right = choice === question.correct;
    logAnswer(settings.lang, 'grammar', question.id, right);
    const combo = run.answer(right);
    if (right) {
      playComboSound(settings.sound, combo);
      void settings.recordStreak('grammar_correct');
    } else playErrorSound(settings.sound, 'grammar');
  }
  function next() {
    if (!selected) return;
    if (at + 1 < questions.length) {
      at += 1;
      picked = null;
      return;
    }
    run.finish(topicRunKey(selected.id));
    played = selected.id;
    loadBest();
    phase = 'done';
  }
  function back() {
    selected = null;
    phase = 'list';
    picked = null;
  }

  // On a desktop: a number picks a choice (in the shown order), Enter continues after the answer.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    // A focused button or link handles its own Enter (e.g. "Back").
    if (event.key === 'Enter' && event.target instanceof Element && event.target.closest('button, a')) return;
    if (selected && phase === 'done') {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      openTopic(selected);
      return;
    }
    if (phase !== 'practice' || !question) return;
    if (picked !== null) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      next();
      return;
    }
    const action = quizKeyAction(event.key, { choices: question.choices.length, answer: null });
    const choice = action?.type === 'choose' ? question.choices[action.index] : undefined;
    if (choice === undefined) return;
    event.preventDefault();
    choose(choice);
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="topics-stage" aria-label={m.grammar_topics_title({}, locale)}>
  {#key phase}
    <div class="topics-scroll">
      {#if phase === 'list'}
        <TopicPath {stops} fresh={played} onopen={openTopic} />
        {#if stops.length === 0}
          <div class="note-play p-4 text-center">{m.grammar_topics_empty({}, locale)}</div>
        {/if}
      {:else if selected && phase === 'learn'}
        <TopicLesson topic={selected} onback={back} onstart={startPractice} />
      {:else if selected && phase === 'practice' && question}
        <TopicRound
          topic={selected}
          {question}
          {at}
          total={questions.length}
          {picked}
          {run}
          onpick={choose}
          onnext={next}
          onback={back}
        />
      {:else if selected && phase === 'done'}
        <div class="topics-end">
          <RunResult {run} character="tom">
            <p class="end-topic">{text(selected.title)}</p>
            {#snippet actions()}
              {#if following}<button
                  type="button"
                  class="btn-play btn-play-go end-next"
                  onclick={() => openTopic(following)}
                  ><span>{text(following.title)}</span><span class="end-arrow" aria-hidden="true">→</span></button
                >{/if}
              <button type="button" class="btn-play btn-play-soft" onclick={startPractice}
                >{m.grammar_topics_again({}, locale)}</button
              >
              <button type="button" class="btn-play btn-play-soft" onclick={back}
                >{m.grammar_topics_title({}, locale)}</button
              >
            {/snippet}
          </RunResult>
        </div>
      {/if}
    </div>
  {/key}
</section>

<style>
  .topics-stage {
    --mode-accent: var(--skill-grammar);
    --grammar-max: 36rem;
    position: relative;
    isolation: isolate;
    flex: 1;
    display: grid;
    min-height: 0;
    overflow: hidden;
  }
  @media (min-width: 1024px) {
    .topics-stage {
      --grammar-max: 42rem;
    }
  }
  .topics-scroll {
    /* A focused stop never ends up behind the corner buttons. */
    scroll-padding-block: var(--mode-pad-top) var(--mode-pad-bottom);
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: var(--mode-pad-top) var(--layout-gutter) var(--mode-pad-bottom);
    overflow-x: hidden;
    overflow-y: auto;
  }
  .topics-scroll > :global(*) {
    flex-shrink: 0;
  }
  .topics-end {
    width: min(100%, var(--grammar-max));
    margin-inline: auto;
    padding: 0;
  }
  .end-topic {
    margin: 0;
    color: var(--text-soft);
    font-weight: 800;
  }
  .end-next {
    flex-basis: 100%;
    min-height: 3.1rem;
  }
  .end-arrow:dir(rtl) {
    scale: -1 1;
  }
</style>
