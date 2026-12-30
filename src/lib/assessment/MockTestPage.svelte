<!--
  A mock test per language level (assessment/mockTest.ts): reading, listening, language and a
  writing task, without feedback until the end, then a score per section against the pass marks.
  Where the browser transcribes speech, a spoken task follows the writing. Results are kept on the
  device; answers count for the skills on /progress like any practice.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { holdPopups } from '#lib/play/playing.svelte.js';
  import { fly, scale } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { scriptDirection } from '#lib/script/script.js';
  import { loadLevel, warmLanguage, wordPools } from '#lib/data/vocabulary.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { playWordClip } from '#lib/audio/wordBank.svelte.js';
  import SpeakingBars from '#lib/audio/SpeakingBars.svelte';
  import { createSpeaking } from '#lib/audio/speaking.svelte.js';
  import { scoreRubric, type RubricScore } from '#lib/sentence/levelRubric.js';
  import RubricCard from '#lib/sentence/RubricCard.svelte';
  import IconTimer from '~icons/material-symbols/timer-rounded';
  import IconVolume from '~icons/material-symbols/volume-up-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconStop from '~icons/material-symbols/stop-rounded';
  import { scoreSpokenRubric } from '#lib/sentence/levelRubric.js';
  import type { Level } from '#lib/domain/types.js';
  import type { ReadingBlock } from '#lib/story/readingTexts.js';
  import { supportsExam, type ExamAnswer, type ExamEntry, type ExamItem } from './examItems.js';
  import LevelStairs from './LevelStairs.svelte';
  import MockReport from './MockReport.svelte';
  import SectionIcon from './SectionIcon.svelte';
  import SectionTrail from './SectionTrail.svelte';
  import { PLACEMENT_LEVELS, seededRandom } from './placement.js';
  import {
    appendMockResult,
    bestMockResult,
    buildMockTest,
    eliminateWrongOption,
    formatClock,
    mockMinutes,
    mockMistakes,
    mockSections,
    mockTrend,
    plannedSections,
    recentMockResults,
    sectionGuide,
    sectionSeconds,
    weakMockSections,
    writingStarter,
    type MockMistake,
    type MockText,
    MOCK_PASS,
    MOCK_RESULTS_KEY,
    MOCK_SECTION_MIN,
    parseMockResults,
    scoreMockTest,
    type MockResult,
    type MockSection,
    type MockTest,
    MOCK_LENGTH_SIZES,
    parseMockLength,
    type MockLength,
  } from './mockTest.js';
  import { weakSpotWeights } from '#lib/story/weakSpots.js';
  import { readMissedWords } from '#lib/story/missedWords.js';
  import { ledgerEntriesFor, readReviewLedger } from '#lib/review/ledger.js';
  import { normalizeReviewProgress, VOCABULARY_REVIEW_STORAGE_PREFIX } from '#lib/vocab/spacedRepetition.js';
  import { vocabularyLevels } from '#lib/data/vocabulary.js';
  import { isTypingTarget, quizKeyAction } from '#lib/learn/keyboard.js';
  import { formatDate } from '#lib/format/format.js';
  import SpeechModelProgress from '#lib/voice/SpeechModelProgress.svelte';
  import {
    createRecognizer,
    recognitionErrorMessage,
    recognitionSupported,
    type Recognition,
  } from '#lib/voice/speechRecognition.js';

  type Phase = 'loading' | 'intro' | 'section-intro' | 'questions' | 'writing' | 'speaking' | 'result' | 'unavailable';

  const language = settings.lang;
  const locale = $derived({ locale: settings.interfaceLocale });
  const ms = (duration: number) => (prefersReducedMotion.current ? 0 : duration);

  let phase = $state<Phase>('loading');
  let levels = $state<Level[]>([]);
  let level = $state<Level>(settings.vocabularyLevel);
  let test = $state<MockTest<ReadingBlock> | null>(null);
  let starting = $state(false);
  // A full sitting or the short daily version of the same test; the choice is kept.
  const LENGTH_KEY = 'wordcircle-mock-length';
  const readLength = (): MockLength => {
    try {
      return parseMockLength(localStorage.getItem(LENGTH_KEY));
    } catch {
      return 'full';
    }
  };
  let length = $state<MockLength>(readLength());
  function chooseLength(next: MockLength) {
    length = next;
    try {
      localStorage.setItem(LENGTH_KEY, next);
    } catch {
      /* it lasts for this visit */
    }
  }
  let sections = $state<MockSection[]>([]);
  let sectionIndex = $state(0);
  let itemIndex = $state(0);
  let answers = $state<Partial<Record<MockSection, ExamAnswer[]>>>({});
  let text = $state('');
  let result = $state<MockResult | null>(null);
  let rubric = $state<RubricScore | null>(null);
  let history = $state<MockResult[]>([]);
  // Speaking: the transcript so far (final parts) and what is being heard right now.
  let speakingSupported = $state(false);
  let spoken = $state('');
  let hearing = $state('');
  let listening = $state(false);
  let recognitionError = $state('');
  // Drives the listen button's bars while the word audio plays.
  const wordSpeaking = createSpeaking();
  let spokenRubric = $state<RubricScore | null>(null);
  let recognition: Recognition | null = null;
  const entries: Partial<Record<Level, Record<string, ExamEntry>>> = {};
  // Kind assistance (on request): a hidden wrong option / a tip / a writing starter.
  let eliminated = $state<string | null>(null);
  let showHint = $state(false);
  let showStarter = $state(false);
  let showReview = $state(false);
  let mistakes = $state<MockMistake[]>([]);
  // The countdown of the running section, like the real exam's clock.
  let remaining = $state(0);
  let timeUp = $state(false);
  let timer: number | null = null;
  let usedSeconds = $state<Partial<Record<MockSection, number>>>({});

  const section = $derived(sections[sectionIndex]);
  // Between the start page and the report: the head shows the way through the parts.
  const running = $derived(
    phase === 'section-intro' || phase === 'questions' || phase === 'writing' || phase === 'speaking',
  );
  $effect(() => {
    if (running) return holdPopups();
  });
  const sectionLimit = $derived(
    section && test
      ? sectionSeconds(
          section === 'writing' || section === 'speaking' ? 0 : (test.items[section]?.length ?? 0),
          section,
        )
      : 0,
  );
  const clockShare = $derived(sectionLimit ? remaining / sectionLimit : 0);
  const clockLow = $derived(remaining > 0 && remaining <= 30);
  const questions = $derived(
    section && section !== 'writing' && section !== 'speaking' && test ? test.items[section] : [],
  );
  const item = $derived<ExamItem | undefined>(questions[itemIndex]);
  const recent = $derived(recentMockResults(history, language));
  const trend = $derived(mockTrend(history, language));
  const dayLabel = (at: number) => formatDate(settings.formatContext, at, 'short');
  const words = $derived(text.trim() ? text.trim().split(/\s+/u).length : 0);
  const spokenWords = $derived(`${spoken} ${hearing}`.trim() ? `${spoken} ${hearing}`.trim().split(/\s+/u).length : 0);
  const currentGuide = $derived(sectionGuide(sections[sectionIndex] ?? 'reading'));
  const weakSections = $derived(result ? weakMockSections(result) : []);
  const practiceHref = (key: MockSection) =>
    (
      ({
        reading: '/alltag',
        text: '/reading',
        listening: '/listen',
        language: '/grammar/topics',
        writing: '/write',
        speaking: '/speaking',
      }) as const
    )[key];
  const practiceLabel = (key: MockSection) =>
    (
      ({
        reading: m.mock_practice_reading,
        text: m.mock_practice_text,
        listening: m.mock_practice_listening,
        language: m.mock_practice_language,
        writing: m.mock_practice_writing,
        speaking: m.mock_practice_speaking,
      }) as const
    )[key]({}, locale);

  const sectionName = (key: MockSection) =>
    ({
      reading: m.mock_section_reading,
      text: m.mock_section_text,
      listening: m.mock_section_listening,
      language: m.mock_section_language,
      writing: m.mock_section_writing,
      speaking: m.mock_section_speaking,
    })[key]({}, locale);
  // Leaving the page mid-recording releases the microphone.
  $effect(() => () => {
    listening = false;
    recognition?.abort();
    stopClock();
  });
  const speechLocale = () =>
    (
      ({
        de: 'de-DE',
        en: 'en-US',
        fr: 'fr-FR',
        it: 'it-IT',
        es: 'es-ES',
        pt: 'pt-PT',
        uk: 'uk-UA',
        ru: 'ru-RU',
        el: 'el-GR',
        ar: 'ar-SA',
        fa: 'fa-IR',
        ja: 'ja-JP',
        zh: 'zh-CN',
      }) as Record<string, string>
    )[language] ?? language;

  // The stairs of the start page carry the best result per level, with a star where it was a pass.
  const climbed = $derived.by(() => {
    const notes: Partial<Record<Level, string>> = {};
    const marks: Partial<Record<Level, 'passed'>> = {};
    for (const entry of levels) {
      const top = bestMockResult(history, language, entry);
      if (top) notes[entry] = percent(top.total);
      if (history.some((attempt) => attempt.lang === language && attempt.level === entry && attempt.passed))
        marks[entry] = 'passed';
    }
    return { notes, marks };
  });
  const planned = $derived(plannedSections(language, { speaking: speakingSupported }));
  const minutes = (kind: MockLength) =>
    `≤ ${m.stats_minutes_short({ count: num(mockMinutes(kind, planned)) }, locale)}`;
  // The result beat every earlier test at its level.
  let record = $state(false);

  function readHistory(): MockResult[] {
    try {
      return parseMockResults(localStorage.getItem(MOCK_RESULTS_KEY));
    } catch {
      return [];
    }
  }

  // A failed download (offline, a missing level file) ends on the unavailable panel with a retry
  // instead of leaving the loading dots up for good.
  let loadFailed = $state(false);
  async function loadLevels() {
    phase = 'loading';
    loadFailed = false;
    try {
      await warmLanguage(language);
      const found: Level[] = [];
      for (const entry of PLACEMENT_LEVELS) {
        if (!wordPools[language]?.[entry]?.length) continue;
        const loaded = await loadLevel(language, entry);
        if (!supportsExam(loaded)) continue;
        entries[entry] = loaded;
        found.push(entry);
      }
      levels = found;
      if (!found.includes(level)) level = found[0] ?? level;
      phase = found.length ? 'intro' : 'unavailable';
    } catch {
      loadFailed = true;
      phase = 'unavailable';
    }
  }

  onMount(() => {
    history = readHistory();
    speakingSupported = recognitionSupported(language);
    void loadLevels();
  });

  // The level's reading texts come from the story catalog, which loads per level and only here.
  async function levelTexts(): Promise<Array<MockText<ReadingBlock>>> {
    try {
      const { loadReadingCatalog } = await import('#lib/story/storyPacks.svelte.js');
      return (await loadReadingCatalog(language, level, false, settings.firstName || 'du'))
        .filter((item) => item.level === level)
        .map((item) => ({ id: item.id, title: item.title, blocks: item.blocks, questions: item.questions }));
    } catch {
      return [];
    }
  }

  function readProgressMap(
    lang: string,
    upto: Level,
  ): Record<string, import('#lib/vocab/spacedRepetition.js').ReviewProgress> {
    const progress: Record<string, import('#lib/vocab/spacedRepetition.js').ReviewProgress> = {};
    const rank = vocabularyLevels.indexOf(upto);
    const levels = rank >= 0 ? vocabularyLevels.slice(0, rank + 1) : [upto];
    for (const entry of levels) {
      try {
        const parsed: unknown = JSON.parse(
          localStorage.getItem(`${VOCABULARY_REVIEW_STORAGE_PREFIX}:${lang}:${entry}`) ?? '{}',
        );
        if (!parsed || typeof parsed !== 'object') continue;
        for (const [word, value] of Object.entries(parsed)) progress[word] = normalizeReviewProgress(value);
      } catch {
        /* ignore broken storage */
      }
    }
    return progress;
  }

  function computeWeights(): ReadonlyMap<string, number> | undefined {
    try {
      const missed = readMissedWords(language);
      const ledger = ledgerEntriesFor(readReviewLedger(), language);
      const progress = readProgressMap(language, level);
      const weights = weakSpotWeights({ missed, ledger, progress }, Date.now());
      return weights.size ? weights : undefined;
    } catch {
      return undefined;
    }
  }

  async function start() {
    if (starting) return;
    starting = true;
    const texts = await levelTexts();
    starting = false;
    const built = buildMockTest(
      language,
      level,
      entries[level] ?? {},
      seededRandom(Date.now()),
      texts,
      computeWeights(),
      MOCK_LENGTH_SIZES[length],
    );
    test = built;
    sections = mockSections(built, { speaking: speakingSupported });
    sectionIndex = 0;
    timeUp = false;
    itemIndex = 0;
    answers = {};
    text = '';
    spoken = '';
    hearing = '';
    result = null;
    rubric = null;
    spokenRubric = null;
    eliminated = null;
    showHint = false;
    showStarter = false;
    showReview = false;
    mistakes = [];
    phase = 'section-intro';
    stopClock();
    remaining = 0;
    usedSeconds = {};
  }

  function resetHint() {
    eliminated = null;
    showHint = false;
  }

  function stopClock() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }
  function startClock() {
    stopClock();
    const current = section;
    if (!current) return;
    remaining = sectionLimit;
    timeUp = false;
    const startedAt = Date.now();
    timer = window.setInterval(() => {
      remaining = Math.max(0, sectionLimit - Math.round((Date.now() - startedAt) / 1000));
      if (remaining === 0) {
        stopClock();
        timeUp = true;
        usedSeconds = { ...usedSeconds, [current]: sectionLimit };
        expireSection(current);
      }
    }, 500);
  }
  // The clock ran out: the section ends the way the exam ends it, with what was written so far.
  function expireSection(current: MockSection) {
    haptic('tap');
    if (current === 'writing') {
      handIn();
      return;
    }
    if (current === 'speaking') {
      finish();
      return;
    }
    const rest = questions.slice(itemIndex);
    if (rest.length) {
      const unanswered = [...(answers[current] ?? [])];
      for (const missing of rest) unanswered.push({ item: missing, chosen: null });
      answers = { ...answers, [current]: unanswered };
    }
    itemIndex = 0;
    sectionIndex += 1;
    resetHint();
    if (sections[sectionIndex]) phase = 'section-intro';
    else finish();
  }
  function beginSection() {
    const current = sections[sectionIndex];
    if (!current) {
      finish();
      return;
    }
    resetHint();
    showStarter = false;
    itemIndex = 0;
    if (current === 'writing') phase = 'writing';
    else if (current === 'speaking') phase = 'speaking';
    else phase = 'questions';
    startClock();
  }

  function choose(chosen: string | null) {
    if (!item || !section || section === 'writing' || section === 'speaking') return;
    answers = { ...answers, [section]: [...(answers[section] ?? []), { item, chosen }] };
    logAnswer(language, section === 'listening' ? 'listen' : 'mock', `MOCK:${item.id}`, chosen === item.correct, {
      level,
    });
    haptic('tap');
    if (itemIndex < questions.length - 1) {
      itemIndex += 1;
      resetHint();
      return;
    }
    itemIndex = 0;
    if (section) usedSeconds = { ...usedSeconds, [section]: Math.max(0, sectionLimit - remaining) };
    stopClock();
    sectionIndex += 1;
    resetHint();
    if (sections[sectionIndex]) phase = 'section-intro';
    else finish();
  }

  // On a desktop: Enter starts a section, 1-5 answer, so the whole test works without the pointer.
  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
    if (event.key === 'Enter' && phase === 'section-intro') {
      event.preventDefault();
      beginSection();
      return;
    }
    if (phase !== 'questions' || !item) return;
    const action = quizKeyAction(event.key, { choices: item.options.length, answer: null });
    if (action?.type !== 'choose') return;
    const option = item.options[action.index];
    // The option the hint took away is disabled on screen, so its key does nothing either.
    if (option && option !== eliminated) {
      event.preventDefault();
      choose(option);
    }
  }
  function handIn() {
    if (listening) stopListening();
    if (section) usedSeconds = { ...usedSeconds, [section]: Math.max(0, sectionLimit - remaining) };
    stopClock();
    sectionIndex += 1;
    resetHint();
    if (sections[sectionIndex]) phase = 'section-intro';
    else finish();
  }

  function startListening() {
    if (listening) return;
    const next = createRecognizer({ language, lang: speechLocale() });
    if (!next) return;
    recognitionError = '';
    next.lang = speechLocale();
    next.continuous = true;
    next.interimResults = true;
    next.onresult = (event) => {
      let interim = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const part = event.results[index]!;
        const said = part[0]?.transcript ?? '';
        if (part.isFinal) spoken = `${spoken} ${said}`.trim();
        else interim += said;
      }
      hearing = interim.trim();
    };
    next.onerror = (event) => {
      listening = false;
      recognitionError = recognitionErrorMessage(event) ?? '';
    };
    next.onend = () => {
      // Browsers end a continuous session after a pause; keep listening until the learner stops.
      if (listening && recognition === next) {
        try {
          next.start();
        } catch {
          listening = false;
        }
      }
    };
    recognition = next;
    listening = true;
    try {
      next.start();
    } catch {
      listening = false;
    }
  }
  function stopListening() {
    listening = false;
    spoken = `${spoken} ${hearing}`.trim();
    hearing = '';
    // Detach first: `stop()` would deliver the pending speech as a final result again.
    if (recognition) {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.stop();
    }
    recognition = null;
  }
  // Skipping the spoken part leaves it out of the result instead of counting it as zero.
  function skipSpeaking() {
    stopListening();
    sections = sections.filter((entry) => entry !== 'speaking');
    finish();
  }

  function finish() {
    if (!test) return;
    stopClock();
    if (listening) stopListening();
    const speaking = sections.includes('speaking');
    rubric = scoreRubric(text, language, level);
    spokenRubric = speaking ? scoreSpokenRubric(spoken, language, level) : null;
    result = scoreMockTest(test, answers, text, language, Date.now(), speaking ? spoken : undefined);
    mistakes = mockMistakes(test, answers);
    logAnswer(language, 'write', `MOCK:WRITE:${test.writing.id}`, null, { level, score: rubric.total });
    if (spokenRubric)
      logAnswer(language, 'speak', `MOCK:SPEAK:${test.speaking.id}`, null, { level, score: spokenRubric.total });
    const before = bestMockResult(history, language, level);
    record = before !== null && result.total > before.total;
    history = appendMockResult(history, result);
    try {
      localStorage.setItem(MOCK_RESULTS_KEY, JSON.stringify(history));
    } catch {
      /* the result is still shown */
    }
    // A pass gets its own buzz with the fanfare of the report.
    if (!result.passed) haptic('success');
    phase = 'result';
  }

  async function speak(word: string) {
    if (!word) return;
    wordSpeaking.stop();
    const playback = settings.clipVoices
      ? await playWordClip(language, word.toLocaleUpperCase()).catch(() => null)
      : null;
    if (playback) {
      wordSpeaking.play(playback.done);
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = language;
    utterance.rate = 0.85;
    const ended = new Promise<void>((resolve) => {
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
    });
    wordSpeaking.play(ended);
    window.speechSynthesis.speak(utterance);
  }
  $effect(() => {
    if (phase === 'questions' && item?.kind === 'listening' && item.word) void speak(item.word);
  });

  const prompt = $derived(
    !item
      ? ''
      : item.kind === 'comprehension'
        ? (item.word ?? '')
        : item.kind === 'meaning'
          ? m.placement_meaning({ word: item.word ?? '' }, locale)
          : item.kind === 'listening'
            ? m.placement_listening({}, locale)
            : item.kind === 'article'
              ? m.placement_article({}, locale)
              : m.placement_grammar({}, locale),
  );
  const percent = (value: number) => `${num(Math.round(value * 100))}\u00a0%`;
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="mock" dir={getTextDirection(settings.interfaceLocale)} lang={settings.interfaceLocale}>
  <div class="mock-inner" class:resting={phase === 'intro' || phase === 'section-intro'}>
    <header class="mock-head">
      {#if phase !== 'intro'}<p class="mock-kicker">{m.mock_title({ level: level.toUpperCase() }, locale)}</p>{/if}
      {#if running}
        <SectionTrail
          {sections}
          at={sectionIndex}
          share={phase === 'questions' ? itemIndex / Math.max(1, questions.length) : 0}
          name={sectionName}
          label={m.mock_title({ level: level.toUpperCase() }, locale)}
        />
      {/if}
      {#if phase === 'questions' || phase === 'writing' || phase === 'speaking'}
        <div class="mock-clock-row">
          {#if phase === 'questions'}<span class="mock-chip"
              >{m.placement_question({ current: num(itemIndex + 1), total: num(questions.length) }, locale)}</span
            >{/if}
          <span class="mock-clock-bar" aria-hidden="true"
            ><i class:low={clockLow} style={`width:${Math.round(clockShare * 100)}%`}></i></span
          >
          <span
            class="mock-clock"
            class:low={clockLow}
            role="timer"
            aria-label={`${m.mock_time({}, locale)}: ${formatClock(remaining)}`}
            ><IconTimer aria-hidden="true" />{formatClock(remaining)}</span
          >
        </div>
      {/if}
    </header>

    {#if phase === 'loading'}
      <span class="loading loading-dots loading-md mock-loading" aria-label={m.mock_loading({}, locale)}></span>
    {:else if phase === 'intro'}
      <div class="mock-panel" in:fly={{ y: 16, duration: ms(320) }}>
        <h1>{m.mock_heading({}, locale)}</h1>
        <LevelStairs
          {levels}
          at={level}
          marks={climbed.marks}
          notes={climbed.notes}
          label={m.mock_level_label({}, locale)}
          onpick={(entry) => (level = entry)}
        />
        <div class="mock-slip">
          <ul class="mock-parts">
            {#each planned as key (key)}<li><SectionIcon section={key} />{sectionName(key)}</li>{/each}
          </ul>
          <p>{m.mock_intro({ pass: percent(MOCK_PASS), min: percent(MOCK_SECTION_MIN) }, locale)}</p>
          <div class="mock-lengths" role="radiogroup" aria-label={m.mock_length({}, locale)}>
            {#each ['quick', 'full'] as const as kind (kind)}
              <button type="button" role="radio" aria-checked={length === kind} onclick={() => chooseLength(kind)}
                ><b>{kind === 'full' ? m.mock_length_full({}, locale) : m.mock_length_quick({}, locale)}</b><small
                  ><IconTimer aria-hidden="true" />{minutes(kind)}</small
                ></button
              >
            {/each}
          </div>
          <button type="button" class="btn-play btn-play-go mock-cta" onclick={start} disabled={starting}
            >{m.mock_start({ level: level.toUpperCase() }, locale)}</button
          >
        </div>
        {#if recent.length > 1}
          <div class="mock-history" aria-label={m.mock_history({}, locale)}>
            <p class="mock-history-title">
              {m.mock_history({}, locale)}{#if trend !== null}<span class="mock-trend" class:down={trend < 0}
                  >{trend > 0 ? '↑' : trend < 0 ? '↓' : '·'} {num(Math.abs(trend))}</span
                >{/if}
            </p>
            <ol>
              {#each recent as attempt, index (index)}
                <li style={`--i:${index}`} class:passed={attempt.passed}>
                  <span class="mock-history-level">{attempt.level.toUpperCase()}</span><span class="mock-history-day"
                    >{dayLabel(attempt.at)}</span
                  ><b>{percent(attempt.total)}</b>
                </li>
              {/each}
            </ol>
          </div>
        {/if}
      </div>
    {:else if phase === 'section-intro'}
      <div class="mock-panel mock-section-card" in:fly={{ y: 16, duration: ms(280) }}>
        <span class="mock-section-art" aria-hidden="true"><SectionIcon section={section ?? 'reading'} /></span>
        <h1 class="mock-section-title">{sectionName(section ?? 'reading')}</h1>
        <p class="mock-facts">
          <span>{num(sectionIndex + 1)}/{num(sections.length)}</span>
          <span role="img" aria-label={`${m.mock_time({}, locale)}: ${formatClock(sectionLimit)}`}
            ><IconTimer aria-hidden="true" />{formatClock(sectionLimit)}</span
          >
        </p>
        <p class="mock-guide">{settings.interfaceLocale === 'de' ? currentGuide.de : currentGuide.en}</p>
        {#if timeUp}<p class="mock-time-up" role="status">{m.mock_time_up({}, locale)}</p>{/if}
        <button type="button" class="btn-play btn-play-ink mock-cta" onclick={beginSection}
          >{m.mock_section_start({}, locale)}</button
        >
      </div>
    {:else if phase === 'questions' && item && section}
      {#if section === 'text' && test?.text}
        <!-- The text stays above the questions for the whole part, in its own scroll box. -->
        <article class="mock-text-box" lang={language} dir={scriptDirection(language)} aria-label={test.text.title}>
          <h2>{test.text.title}</h2>
          {#each test.text.blocks as block, index (index)}
            {#if block.kind === 'heading'}<h3>{block.text}</h3>{:else if block.kind === 'quote'}<p class="quote">
                „{block.text}“
              </p>{:else}<p>{block.text}</p>{/if}
          {/each}
        </article>
      {/if}
      {#key item.id}
        <div class="mock-card mock-sheet" in:fly={{ x: 24, duration: ms(220) }}>
          <div class="mock-sheet-head" aria-hidden="true">
            <span class="mock-sheet-number">{num(itemIndex + 1)}</span>
            <span class="mock-sheet-dots">• • •</span>
          </div>
          <div class="mock-sheet-body">
            <p class="mock-prompt">{prompt}</p>
            {#if item.kind === 'listening'}
              <button
                type="button"
                class="btn-play btn-play-ink btn-play-round mock-listen"
                onclick={() => speak(item!.word ?? '')}
                aria-label={m.dictionary_listen({}, locale)}
                >{#if wordSpeaking.playing}<SpeakingBars class="listen-bars" playing />{:else}<IconVolume
                    aria-hidden="true"
                  />{/if}</button
              >
            {:else if item.kind === 'article'}
              <p class="mock-sentence" lang={language} dir={scriptDirection(language)}>
                <span class="mock-gap">___</span>
                {item.word}
              </p>
            {:else if item.kind === 'grammar'}
              <p class="mock-sentence" lang={language} dir={scriptDirection(language)}>
                {item.before}<span class="mock-gap">___</span>{item.after
                  ? ` ${item.after}`.replace(/^ ([.,!?])/u, '$1')
                  : ''}
              </p>
            {/if}
            <div class="mock-help">
              <button type="button" class="mock-help-btn" onclick={() => (showHint = !showHint)}
                >{showHint ? m.mock_hint_hide({}, locale) : m.mock_hint({}, locale)}</button
              >
              {#if showHint}
                <div class="mock-help-panel" in:fly={{ y: 8, duration: ms(180) }}>
                  <p>{settings.interfaceLocale === 'de' ? sectionGuide(section).tipDe : sectionGuide(section).tipEn}</p>
                  {#if !eliminated}
                    <button
                      type="button"
                      class="mock-help-action"
                      onclick={() => (eliminated = eliminateWrongOption(item!, Math.random))}
                      >{m.mock_eliminate({}, locale)}</button
                    >
                  {:else}
                    <p class="mock-eliminated">{m.mock_eliminated({}, locale)}</p>
                  {/if}
                </div>
              {/if}
            </div>
            <div
              class="mock-options"
              class:long={item.kind === 'meaning' || item.kind === 'listening' || item.kind === 'comprehension'}
              lang={language}
              dir={scriptDirection(language)}
            >
              {#each item.options as option, optionIndex (option)}
                <button
                  type="button"
                  class="btn-play btn-play-choice mock-option"
                  class:eliminated={option === eliminated}
                  disabled={option === eliminated}
                  onclick={() => choose(option)}
                >
                  <span class="mock-option-key" aria-hidden="true">{optionIndex + 1}</span>
                  <span class="mock-option-text">{option}</span>
                  {#if option === eliminated}<span class="mock-option-mark" aria-hidden="true">✕</span>{/if}
                </button>
              {/each}
            </div>
            <p class="mock-keys" aria-hidden="true">{m.quiz_keys({ count: item.options.length }, locale)}</p>
            <button type="button" class="mock-skip" onclick={() => choose(null)}>{m.placement_skip({}, locale)}</button>
          </div>
        </div>
      {/key}
    {:else if phase === 'writing' && test}
      <div class="mock-card mock-sheet" in:fly={{ x: 24, duration: ms(220) }}>
        <div class="mock-sheet-head" aria-hidden="true">
          <span class="mock-sheet-number">{num(sections.indexOf('writing') + 1)}</span>
        </div>
        <div class="mock-sheet-body">
          <p class="mock-prompt">{settings.interfaceLocale === 'de' ? test.writing.de : test.writing.en}</p>
          <div class="mock-help">
            <button type="button" class="mock-help-btn" onclick={() => (showStarter = !showStarter)}
              >{showStarter ? m.mock_starter_hide({}, locale) : m.mock_starter({}, locale)}</button
            >
            {#if showStarter}
              <p class="mock-help-panel" in:fly={{ y: 8, duration: ms(180) }}>{writingStarter(level, language)}</p>
            {/if}
          </div>
          <textarea
            class="mock-text"
            bind:value={text}
            rows={10}
            lang={language}
            dir={scriptDirection(language)}
            placeholder={m.full_text_placeholder({}, locale)}></textarea>
          <p class="mock-words">{m.sentence_words({ count: num(words) }, locale)}</p>
          <button type="button" class="btn-play btn-play-ink mock-cta" onclick={handIn}
            >{sections.includes('speaking') ? m.mock_next({}, locale) : m.mock_finish({}, locale)}</button
          >
        </div>
      </div>
    {:else if phase === 'speaking' && test}
      <div class="mock-card mock-sheet" in:fly={{ x: 24, duration: ms(220) }}>
        <div class="mock-sheet-head" aria-hidden="true">
          <span class="mock-sheet-number">{num(sections.indexOf('speaking') + 1)}</span>
        </div>
        <div class="mock-sheet-body">
          <p class="mock-prompt">{settings.interfaceLocale === 'de' ? test.speaking.de : test.speaking.en}</p>
          <p class="mock-hint">{m.mock_speaking_hint({}, locale)}</p>
          <div class="mock-help">
            <button type="button" class="mock-help-btn" onclick={() => (showStarter = !showStarter)}
              >{showStarter ? m.mock_starter_hide({}, locale) : m.mock_starter({}, locale)}</button
            >
            {#if showStarter}
              <p class="mock-help-panel" in:fly={{ y: 8, duration: ms(180) }}>{writingStarter(level, language)}</p>
            {/if}
          </div>
          <button
            type="button"
            class="btn-play btn-play-round mock-mic {listening ? 'btn-play-ink listening' : 'btn-play-soft'}"
            onclick={() => (listening ? stopListening() : startListening())}
            aria-pressed={listening}
            aria-label={listening ? m.mock_speaking_stop({}, locale) : m.mock_speaking_start({}, locale)}
          >
            {#if listening}<IconStop aria-hidden="true" />{:else}<IconMic aria-hidden="true" />{/if}
          </button>
          <p class="mock-transcript" class:listening lang={language} dir={scriptDirection(language)} aria-live="polite">
            {spoken}{#if hearing}
              <span>{hearing}</span>{/if}{#if !spoken && !hearing}<span>{m.mock_speaking_empty({}, locale)}</span>{/if}
          </p>
          <SpeechModelProgress {language} />
          {#if recognitionError}<p class="mock-words" role="alert">{recognitionError}</p>{/if}
          <p class="mock-words">{m.sentence_words({ count: num(spokenWords) }, locale)}</p>
          <button type="button" class="btn-play btn-play-ink mock-cta" onclick={finish} disabled={!spoken && !hearing}
            >{m.mock_finish({}, locale)}</button
          >
          <button type="button" class="mock-skip" onclick={skipSpeaking}>{m.mock_speaking_skip({}, locale)}</button>
        </div>
      </div>
    {:else if phase === 'result' && result}
      <div class="mock-panel mock-certificate" in:scale={{ start: 0.88, duration: ms(380), easing: backOut }}>
        <MockReport {result} {sections} {usedSeconds} {record} name={sectionName} />
        {#if weakSections.length}
          <div class="mock-practice">
            <p class="mock-practice-title">{m.mock_practice_next({}, locale)}</p>
            <div class="mock-practice-links">
              {#each weakSections as key (key)}
                <a class="btn-play btn-play-soft mock-practice-link" href={practiceHref(key)}>{practiceLabel(key)}</a>
              {/each}
            </div>
          </div>
        {/if}
        <div class="mock-review">
          <button type="button" class="mock-help-btn" onclick={() => (showReview = !showReview)}
            >{m.mock_review({}, locale)} ({mistakes.length})</button
          >
          {#if showReview}
            {#if mistakes.length === 0}
              <p class="mock-help-panel">{m.mock_review_empty({}, locale)}</p>
            {:else}
              <ol class="mock-review-list">
                {#each mistakes as miss (`${miss.section}:${miss.item.id}`)}
                  <li class="mock-review-item">
                    <p class="mock-review-q">
                      {miss.item.kind === 'grammar'
                        ? `${miss.item.before ?? ''} ___ ${miss.item.after ?? ''}`.trim()
                        : (miss.item.word ?? miss.item.id)}
                    </p>
                    <p class="mock-review-a wrong">
                      <span>{m.mock_review_wrong({}, locale)}:</span>
                      {miss.chosen ?? m.mock_review_skipped({}, locale)}
                    </p>
                    <p class="mock-review-a right">
                      <span>{m.mock_review_right({}, locale)}:</span>
                      {miss.item.correct}
                    </p>
                  </li>
                {/each}
              </ol>
            {/if}
          {/if}
        </div>
        {#if rubric}<RubricCard {rubric} />{/if}
        {#if spokenRubric}<RubricCard rubric={spokenRubric} />{/if}
        <button type="button" class="btn-play btn-play-ink mock-cta" onclick={start}>{m.mock_again({}, locale)}</button>
        <button type="button" class="btn-play btn-play-soft mock-cta" onclick={() => (phase = 'intro')}
          >{m.mock_other_level({}, locale)}</button
        >
      </div>
    {:else}
      <div class="mock-panel">
        {#if loadFailed}
          <p role="alert">{m.mock_load_failed({}, locale)}</p>
          <button type="button" class="btn-play btn-play-ink mock-cta" onclick={() => void loadLevels()}
            >{m.mock_retry({}, locale)}</button
          >
        {:else}
          <p>{m.mock_unavailable({}, locale)}</p>
        {/if}
      </div>
    {/if}
  </div>
</section>

<style>
  .mock {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .mock-inner {
    position: relative;
    z-index: 1;
    display: grid;
    align-content: start;
    justify-items: center;
    gap: 0.9rem;
    width: min(100%, 30rem);
    margin-inline: auto;
    padding: clamp(2.9rem, 10vw, 3.6rem) clamp(1rem, 5vw, 2rem) 1.5rem;
    text-align: center;
  }
  /* The start page and the card before a part are short: they sit in the middle of the screen. */
  .mock-inner.resting {
    min-height: 100%;
    align-content: safe center;
  }
  /* The slip under the stairs: what the test is made of, how long it is, and off you go. */
  .mock-slip {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
    /* The stairs stand on it. */
    margin-block-start: -0.75rem;
    padding: 0.9rem 0.8rem 1rem;
    border: 2px solid var(--play-line);
    border-radius: 0 0 14px 9px;
    background: var(--surface);
    box-shadow: 0 4px 0 var(--play-line);
  }
  .mock-slip p {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.4;
    text-wrap: balance;
  }
  .mock-parts {
    display: grid;
    grid-template-columns: repeat(3, auto);
    justify-content: space-evenly;
    gap: 0.4rem 0.2rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: clamp(0.74rem, 3.3vw, 0.84rem);
    font-weight: 900;
    text-align: start;
  }
  .mock-parts li {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
  .mock-parts :global(svg) {
    flex: none;
    width: 1.2rem;
    height: 1.2rem;
  }
  .mock-lengths {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .mock-lengths button {
    display: grid;
    justify-items: center;
    gap: 0.1rem;
    padding: 0.45rem 0.5rem;
    border: 2px solid color-mix(in srgb, var(--color-base-content) 25%, transparent);
    border-radius: 9px 7px 10px 6px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease;
  }
  .mock-lengths b {
    font-size: 0.98rem;
    font-weight: 900;
  }
  .mock-lengths small {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.78rem;
    font-weight: 800;
  }
  .mock-lengths :global(svg) {
    width: 0.95rem;
    height: 0.95rem;
  }
  .mock-lengths button[aria-checked='true'] {
    border-color: var(--play-line);
    background: var(--sun);
    color: #172a45;
  }
  .mock-section-art {
    justify-self: center;
    animation: mock-art-in 0.5s var(--ease-spring) backwards;
  }
  .mock-section-art :global(svg) {
    display: block;
    width: 5rem;
    height: 5rem;
  }
  @keyframes mock-art-in {
    from {
      opacity: 0;
      scale: 0.4;
      rotate: -18deg;
    }
  }
  .mock-panel > .mock-facts {
    display: flex;
    justify-content: center;
    gap: 0.9rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .mock-facts span {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
  }
  .mock-facts :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  /* On a desktop the exam paper gets a wider page instead of staying a phone column. */
  @media (min-width: 1024px) {
    .mock-inner {
      width: min(100%, 42rem);
    }
  }
  .mock-head {
    display: grid;
    gap: 0.45rem;
    width: 100%;
  }
  .mock-kicker {
    margin: 0;
    color: #a45e38;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .mock-loading {
    margin-top: 4rem;
  }
  .mock-clock-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .mock-clock {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.12rem 0.55rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.08);
    color: #243449;
    font-size: 0.875rem;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .mock-clock :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .mock-clock.low {
    background: rgba(192, 57, 43, 0.12);
    color: #b24a3b;
    animation: mock-clock-pulse 1.4s ease-in-out infinite;
  }
  @keyframes mock-clock-pulse {
    50% {
      scale: 1.04;
    }
  }
  .mock-clock-bar {
    flex: 1;
    height: 0.35rem;
    border-radius: 999px;
    background: rgba(23, 42, 69, 0.1);
    overflow: hidden;
  }
  .mock-clock-bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: #34824d;
    transition: width 0.5s linear;
  }
  .mock-clock-bar i.low {
    background: #c0392b;
  }
  .mock-time-up {
    margin: 0;
    padding: 0.5rem 0.7rem;
    border-radius: 0.7rem;
    background: rgba(192, 57, 43, 0.1);
    color: #b24a3b;
    font-size: 0.88rem;
    font-weight: 800;
  }
  @media (prefers-reduced-motion: reduce) {
    .mock-clock.low {
      animation: none;
    }
    .mock-clock-bar i {
      transition: none;
    }
  }
  :global(html.dark) .mock-clock {
    background: rgba(255, 253, 247, 0.12);
    color: #fffdf7;
  }
  :global(html.dark) .mock-clock.low {
    background: rgba(240, 138, 128, 0.18);
    color: #f2a09a;
  }
  :global(html.dark) .mock-clock-bar {
    background: rgba(255, 253, 247, 0.14);
  }
  .mock-panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
    width: 100%;
  }
  .mock h1 {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.7rem, 8vw, 2.3rem);
    font-weight: 400;
    line-height: 1.05;
  }
  .mock-panel > p {
    margin: 0;
    color: #596477;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .mock-history {
    display: grid;
    gap: 0.35rem;
    width: 100%;
    padding: 0.6rem 0.8rem 0.8rem;
    border-radius: 10px 8px 12px 7px;
    background: var(--surface);
    text-align: start;
  }
  .mock-history-title {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    margin: 0;
    color: #596477;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mock-trend {
    color: #34824d;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0;
  }
  .mock-trend.down {
    color: #b24a3b;
  }
  .mock-history ol {
    display: grid;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .mock-history li {
    display: grid;
    grid-template-columns: 2.6rem 1fr auto;
    align-items: center;
    gap: 0.5rem;
    padding: 0.35rem 0.6rem;
    border-radius: 0.6rem;
    background: rgba(23, 42, 69, 0.05);
    font-size: 0.875rem;
    font-weight: 800;
    color: #243449;
    animation: mock-history-in 0.35s cubic-bezier(0.23, 1, 0.32, 1) both;
    animation-delay: calc(var(--i) * 60ms);
  }
  .mock-history li.passed b {
    color: #2f7a4b;
  }
  .mock-history-level {
    justify-self: start;
    padding: 0.02rem 0.4rem;
    border-radius: 999px;
    background: rgba(230, 165, 39, 0.2);
    font-size: 0.75rem;
    font-weight: 900;
  }
  .mock-history-day {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #596477;
  }
  .mock-history b {
    font-variant-numeric: tabular-nums;
  }
  @keyframes mock-history-in {
    from {
      opacity: 0;
      translate: 0 0.3rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .mock-history li {
      animation: none;
    }
  }
  :global(html.dark) .mock-history li {
    background: rgba(255, 253, 247, 0.07);
    color: #fffdf7;
  }
  :global(html.dark) .mock-history-title,
  :global(html.dark) .mock-history-day {
    color: rgba(255, 253, 247, 0.62);
  }
  :global(html.dark) .mock-history li.passed b {
    color: #9edbb6;
  }
  .mock-cta {
    width: 100%;
    min-height: 2.8rem;
    justify-content: center;
  }
  .mock-card {
    display: grid;
    gap: 0.7rem;
    width: 100%;
  }

  .mock-chip {
    padding: 0.18rem 0.6rem;
    border-radius: 999px;
    background: rgba(230, 165, 39, 0.18);
    color: #a45e38;
    font-size: 0.8rem;
    font-weight: 900;
    letter-spacing: 0.04em;
  }

  /* Each question is a sheet from the exam booklet. */
  .mock-sheet {
    position: relative;
    gap: 0.25rem;
    padding: 0.75rem 0.85rem 0.85rem;
    border: 2px solid rgba(23, 42, 69, 0.32);
    border-radius: 15px 10px 14px 11px/11px 14px 10px 15px;
    background:
      repeating-linear-gradient(0deg, transparent 0 2.1rem, rgba(23, 42, 69, 0.045) 2.1rem calc(2.1rem + 1px)),
      linear-gradient(180deg, #fffdf7, rgba(255, 250, 238, 0.96));
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.14);
    text-align: start;
  }
  .mock-sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    min-height: 1.7rem;
  }
  .mock-sheet-number {
    display: grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    border: 1.5px solid rgba(23, 42, 69, 0.35);
    border-radius: 50%;
    color: #596477;
    font-size: 0.72rem;
    font-weight: 900;
  }
  .mock-sheet-dots {
    margin-inline-start: auto;
    color: rgba(23, 42, 69, 0.25);
    font-size: 0.8rem;
    letter-spacing: 0.2em;
  }
  .mock-sheet-body {
    display: grid;
    gap: 0.7rem;
  }
  .mock-prompt {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.2rem, 5.6vw, 1.5rem);
    line-height: 1.2;
  }
  .mock-sentence {
    margin: 0;
    padding: 0.7rem 0.8rem;
    border-radius: 0.8rem;
    background: rgba(230, 165, 39, 0.1);
    color: #172a45;
    font-size: 1rem;
    font-weight: 800;
    line-height: 1.5;
  }
  .mock-gap {
    display: inline-block;
    min-width: 2.6rem;
    padding: 0 0.3rem;
    border-bottom: 2px solid var(--clay-text);
    color: var(--clay-text);
  }
  .mock-listen {
    justify-self: center;
    width: 3.4rem;
    height: 3.4rem;
  }
  .mock-listen :global(svg) {
    width: 1.5rem;
    height: 1.5rem;
  }
  .mock-listen :global(.listen-bars) {
    font-size: 1.5rem;
  }
  .mock-options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .mock-options.long {
    grid-template-columns: 1fr;
  }
  .mock-options button {
    min-height: 2.9rem;
    justify-content: center;
    text-align: center;
    text-transform: none;
    font-size: 0.95rem;
    line-height: 1.35;
    white-space: normal;
  }
  .mock-options.long button {
    justify-content: flex-start;
    text-align: start;
    padding-block: 0.55rem;
  }
  .mock-option {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.5rem;
    justify-content: flex-start;
    text-align: start;
  }
  .mock-option-key {
    display: grid;
    place-items: center;
    width: 1.35rem;
    height: 1.35rem;
    border: 1.5px solid currentColor;
    border-radius: 0.35rem;
    font-size: 0.68rem;
    font-weight: 900;
    opacity: 0.55;
  }
  .mock-option-text {
    min-width: 0;
  }
  .mock-option-mark {
    color: #b24a3b;
    font-weight: 900;
  }
  .mock-skip {
    justify-self: center;
    padding: 0.3rem 0.5rem;
    border: 0;
    background: none;
    color: #596477;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .mock-keys {
    margin: 0;
    text-align: center;
    color: #5d6878;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  @media (pointer: coarse) {
    .mock-keys {
      display: none;
    }
  }
  :global(html.dark) .mock-keys {
    color: rgba(255, 253, 247, 0.55);
  }
  .mock-help {
    display: grid;
    gap: 0.45rem;
    justify-items: start;
    text-align: start;
  }
  .mock-help-btn {
    padding: 0.25rem 0;
    border: 0;
    background: none;
    color: #a45e38;
    font: inherit;
    font-size: 0.88rem;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .mock-help-panel {
    margin: 0;
    padding: 0.7rem 0.85rem;
    border-radius: 0.8rem;
    background: rgba(230, 165, 39, 0.1);
    color: #4a5568;
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.5;
  }
  .mock-help-action {
    margin-top: 0.45rem;
    padding: 0.35rem 0.65rem;
    border: 1px solid rgba(164, 94, 56, 0.35);
    border-radius: 999px;
    background: #fffdf7;
    color: #a45e38;
    font: inherit;
    font-size: 0.82rem;
    font-weight: 800;
    cursor: pointer;
  }
  .mock-eliminated {
    margin: 0.45rem 0 0;
    color: #34824d;
    font-size: 0.84rem;
    font-weight: 800;
  }
  .mock-options button.eliminated {
    opacity: 0.35;
    text-decoration: line-through;
    filter: saturate(0.2);
  }
  .mock-section-title {
    margin: 0;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: clamp(1.5rem, 7vw, 2rem);
    font-weight: 400;
  }
  .mock-guide {
    margin: 0;
    color: #4a5568;
    font-size: 0.96rem;
    font-weight: 700;
    line-height: 1.55;
  }
  .mock-practice {
    display: grid;
    gap: 0.5rem;
    width: 100%;
    text-align: start;
  }
  .mock-practice-title {
    margin: 0;
    color: #172a45;
    font-size: 0.9rem;
    font-weight: 900;
  }
  .mock-practice-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .mock-practice-link {
    min-height: 2.2rem;
    padding: 0.35rem 0.8rem;
    font-size: 0.84rem;
    text-decoration: none;
  }
  .mock-review {
    display: grid;
    gap: 0.55rem;
    width: 100%;
    text-align: start;
  }
  .mock-review-list {
    display: grid;
    gap: 0.55rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .mock-review-item {
    padding: 0.7rem 0.8rem;
    border-radius: 0.8rem;
    background: rgba(23, 42, 69, 0.04);
  }
  .mock-review-q {
    margin: 0 0 0.3rem;
    color: #172a45;
    font-size: 0.92rem;
    font-weight: 800;
  }
  .mock-review-a {
    margin: 0;
    font-size: 0.84rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .mock-review-a span {
    font-weight: 900;
  }
  .mock-review-a.wrong {
    color: #b24a3b;
  }
  .mock-review-a.right {
    color: #2f7a4b;
  }
  .mock-text {
    width: 100%;
    min-height: 14rem;
    padding: 0.8rem 0.9rem;
    border: 1px solid rgba(23, 42, 69, 0.2);
    border-radius: 0.9rem;
    background: #fffdf7;
    color: #243449;
    font: inherit;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.7;
    text-align: start;
    resize: vertical;
  }
  .mock-text:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  .mock-text-box {
    width: 100%;
    max-height: min(42vh, 20rem);
    overflow-y: auto;
    padding: 0.8rem 0.9rem;
    border: 1px solid rgba(23, 42, 69, 0.16);
    border-radius: 0.9rem;
    background: #fffdf7;
    text-align: start;
  }
  .mock-text-box h2 {
    margin: 0 0 0.4rem;
    color: #172a45;
    font-family: 'DM Serif Display', serif;
    font-size: 1.15rem;
    font-weight: 400;
  }
  .mock-text-box h3 {
    margin: 0.5rem 0 0.2rem;
    color: var(--clay-text);
    font-size: 0.9rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mock-text-box p {
    margin: 0 0 0.45rem;
    color: #243449;
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.6;
  }
  .mock-text-box p.quote {
    padding-inline-start: 0.6rem;
    border-inline-start: 3px solid rgba(230, 165, 39, 0.6);
  }
  .mock-hint {
    margin: 0;
    color: #596477;
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .mock-mic {
    justify-self: center;
    width: 4rem;
    height: 4rem;
  }
  .mock-mic :global(svg) {
    width: 1.7rem;
    height: 1.7rem;
  }
  .mock-mic.listening {
    animation: mock-pulse 1.4s ease-in-out infinite;
  }
  @keyframes mock-pulse {
    50% {
      box-shadow: 0 0 0 0.55rem rgba(230, 165, 39, 0.25);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .mock-mic.listening {
      animation: none;
    }
  }
  .mock-transcript {
    margin: 0;
    min-height: 7rem;
    padding: 0.7rem 0.8rem;
    border-radius: 0.8rem;
    background: rgba(230, 165, 39, 0.1);
    color: #172a45;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.55;
    text-align: start;
  }
  .mock-transcript span {
    color: #5d6878;
  }
  .mock-words {
    margin: 0;
    justify-self: end;
    color: #5d6878;
    font-size: 0.875rem;
    font-weight: 800;
  }
  .mock-certificate {
    position: relative;
    gap: 0.7rem;
    padding: 1.15rem 1rem 1rem;
    border: 2px solid rgba(23, 42, 69, 0.32);
    border-radius: 18px 12px 17px 13px/13px 17px 12px 18px;
    background: linear-gradient(180deg, #fffdf7, rgba(255, 247, 221, 0.92));
    box-shadow: 4px 4px 0 rgba(23, 42, 69, 0.14);
  }
  .mock-certificate::before {
    content: '';
    position: absolute;
    inset: 7px;
    border: 1.5px dashed rgba(164, 94, 56, 0.3);
    border-radius: 14px 9px 13px 10px;
    pointer-events: none;
  }
  @media (min-width: 420px) {
  }
  .mock-section-card {
    position: relative;
    padding: 1.1rem 1rem 1rem;
    border: 2px solid rgba(23, 42, 69, 0.28);
    border-radius: 16px 11px 15px 12px/12px 15px 11px 16px;
    background: linear-gradient(180deg, rgba(255, 253, 247, 0.94), rgba(255, 247, 221, 0.92));
    box-shadow: 3px 3px 0 rgba(23, 42, 69, 0.14);
  }
  .mock-section-card::before {
    content: '';
    position: absolute;
    inset: 6px;
    border: 1px dashed rgba(23, 42, 69, 0.16);
    border-radius: 12px 8px 11px 9px;
    pointer-events: none;
  }
  .mock-transcript.listening::after {
    content: '▌';
    margin-inline-start: 0.15rem;
    color: var(--clay-text);
    animation: mock-caret 1s steps(1) infinite;
  }
  @keyframes mock-caret {
    50% {
      opacity: 0;
    }
  }
  .mock-help-btn:focus-visible,
  .mock-skip:focus-visible,
  .mock-lengths button:focus-visible,
  .mock-help-action:focus-visible,
  .mock-practice-link:focus-visible {
    outline: 3px dashed #e6a527;
    outline-offset: 3px;
    border-radius: 0.4rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .mock-section-art,
    .mock-transcript.listening::after {
      animation: none;
    }
  }
  :global(html.dark) .mock h1,
  :global(html.dark) .mock-prompt,
  :global(html.dark) .mock-sentence {
    color: #fffdf7;
  }
  :global(html.dark) .mock-panel > p {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .mock-text {
    border-color: rgba(255, 253, 247, 0.24);
    background: #152b47;
    color: rgba(255, 253, 247, 0.9);
  }
  :global(html.dark) .mock-skip {
    color: rgba(255, 253, 247, 0.7);
  }
  :global(html.dark) .mock-transcript {
    color: #fffdf7;
  }
  :global(html.dark) .mock-text-box {
    border-color: rgba(255, 253, 247, 0.24);
    background: #152b47;
  }
  :global(html.dark) .mock-text-box h2,
  :global(html.dark) .mock-text-box p {
    color: rgba(255, 253, 247, 0.92);
  }
  :global(html.dark) .mock-hint {
    color: rgba(255, 253, 247, 0.72);
  }
  :global(html.dark) .mock-help-btn {
    color: #f0c06a;
  }
  :global(html.dark) .mock-help-panel {
    background: rgba(230, 165, 39, 0.14);
    color: rgba(255, 253, 247, 0.88);
  }
  :global(html.dark) .mock-help-action {
    background: #152b47;
    color: #f2c57a;
    border-color: rgba(242, 197, 122, 0.35);
  }
  :global(html.dark) .mock-section-title,
  :global(html.dark) .mock-practice-title,
  :global(html.dark) .mock-review-q {
    color: #fffdf7;
  }
  :global(html.dark) .mock-guide {
    color: rgba(255, 253, 247, 0.78);
  }
  :global(html.dark) .mock-review-item {
    background: rgba(255, 253, 247, 0.06);
  }
  :global(html.dark) .mock-review-a.wrong {
    color: #f2a09a;
  }
  :global(html.dark) .mock-review-a.right {
    color: #9edbb6;
  }
  :global(html.dark) .mock-kicker {
    color: #e6a527;
  }
  :global(html.dark) .mock-trend {
    color: #86efac;
  }
  :global(html.dark) .mock-trend.down {
    color: #ffc2b8;
  }
  :global(html.dark) .mock-chip {
    background: rgba(230, 165, 39, 0.2);
    color: #f0c06a;
  }
  :global(html.dark) .mock-sheet {
    border-color: rgba(255, 253, 247, 0.35);
    background:
      repeating-linear-gradient(0deg, transparent 0 2.1rem, rgba(255, 253, 247, 0.035) 2.1rem calc(2.1rem + 1px)),
      linear-gradient(180deg, #213a5d, #172a45);
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .mock-sheet-number {
    border-color: rgba(255, 253, 247, 0.35);
    color: rgba(255, 253, 247, 0.6);
  }
  :global(html.dark) .mock-sheet-dots {
    color: rgba(255, 253, 247, 0.25);
  }
  :global(html.dark) .mock-section-card {
    border-color: rgba(255, 253, 247, 0.32);
    background: linear-gradient(180deg, rgba(33, 58, 93, 0.96), rgba(23, 42, 69, 0.94));
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .mock-section-card::before {
    border-color: rgba(255, 253, 247, 0.16);
  }
  :global(html.dark) .mock-certificate {
    border-color: rgba(255, 253, 247, 0.32);
    background: linear-gradient(180deg, #213a5d, #172a45);
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .mock-certificate::before {
    border-color: rgba(240, 184, 119, 0.25);
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .mock-skip,
    .mock-help-btn,
    .mock-help-action,
    .mock-practice-link {
      min-height: 2.75rem;
    }
    .mock-help-btn,
    .mock-help-action {
      display: inline-flex;
      align-items: center;
      padding-inline: 0.6rem;
    }
    .mock-skip {
      padding-inline: 0.85rem;
    }
  }
</style>
