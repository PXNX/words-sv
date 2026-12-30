<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import HomeCast from '#lib/home/HomeCast.svelte';
  import PlayTogetherCard from '#lib/rooms/PlayTogetherCard.svelte';
  import HomeMix from '#lib/home/HomeMix.svelte';
  import InstallAppHint from '#lib/pwa/InstallAppHint.svelte';
  import UpdateAppHint from '#lib/pwa/UpdateAppHint.svelte';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { playableLanguages, type Language } from '#lib/data/vocabulary.js';
  import { REPAIR_WORDS, dateKey, modeDone, type StreakRepair } from '#lib/streak/clientStreak.js';
  import { radioStep } from '#lib/learn/choiceNav.js';
  import TodayBadge from '#lib/streak/TodayBadge.svelte';
  import StreakStrip from '#lib/streak/StreakStrip.svelte';
  import MissedStreakSheet from '#lib/streak/MissedStreakSheet.svelte';
  import { readEvents } from '#lib/progress/eventLog.js';
  import { featureStats } from '#lib/progress/events.js';
  import { labelKeys, type FeatureKey } from '#lib/grammar/taxonomy.js';
  import {
    buildTodayPlan,
    estimatedMinutes,
    todaySession,
    type TodayPlan,
    type TodayReading,
  } from '#lib/today/todayPlan.js';
  import { dueLevelWords } from '#lib/review/dueWords.js';
  import { readMissedWords } from '#lib/story/missedWords.js';
  import { dueReviewEntries } from '#lib/review/ledger.js';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';
  import IconTranslate from '~icons/material-symbols/translate-rounded';
  import IconCrossword from '~icons/material-symbols/crossword-rounded';
  import IconSpellcheck from '~icons/material-symbols/spellcheck-rounded';
  import IconQuiz from '~icons/material-symbols/quiz-rounded';
  import IconHangman from '~icons/material-symbols/extension-rounded';
  import IconShuffle from '~icons/material-symbols/shuffle-rounded';
  import IconGridView from '~icons/material-symbols/grid-view-rounded';
  import IconBrush from '~icons/material-symbols/brush-rounded';
  import IconTaboo from '~icons/material-symbols/record-voice-over-rounded';
  import IconMic from '~icons/material-symbols/mic-rounded';
  import IconEmoji from '~icons/material-symbols/sentiment-satisfied-rounded';
  import IconEditNote from '~icons/material-symbols/edit-note-rounded';
  import IconFactCheck from '~icons/material-symbols/fact-check-rounded';
  import IconSort from '~icons/material-symbols/sort-rounded';
  import IconForms from '~icons/material-symbols/text-fields-rounded';
  import IconPen from '~icons/material-symbols/ink-pen-rounded';
  import IconArticle from '~icons/material-symbols/article-rounded';
  import IconSwapHoriz from '~icons/material-symbols/swap-horiz-rounded';
  import IconStory from '~icons/material-symbols/auto-stories-rounded';
  import IconMenuBook from '~icons/material-symbols/menu-book-rounded';
  import IconHeadphones from '~icons/material-symbols/headphones-rounded';
  import IconExplore from '~icons/material-symbols/explore-rounded';
  import IconForum from '~icons/material-symbols/forum-rounded';
  import IconSchool from '~icons/material-symbols/school-rounded';
  import {
    CHANNELS,
    HOME_GROUPS,
    HOME_MODES,
    dailyMix,
    modesForChannel,
    modesForLanguage,
    type Channel,
    type HomeGroup,
    type HomeMode,
    type HomeModeId,
  } from '#lib/today/homeModes.js';
  import { readContinuations } from '#lib/today/continuations.js';
  import { todayTotals } from '#lib/stats/telemetrySummary.js';
  import { dayKey } from '#lib/stats/telemetry.js';
  import { visitedModes } from '#lib/today/modeVisits.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import IconTrophy from '~icons/fluent-emoji-flat/trophy';
  import type { Component } from 'svelte';

  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));
  const learningLanguageLabel = $derived(
    playableLanguages.find((language) => language.code === settings.lang)?.label ?? settings.lang,
  );

  const ROOT_ONBOARDING_KEY = 'wordcircle-root-onboarding-v1';

  let rootOnboarding = $state(false);
  let streakTimer: number | null = null;
  let todayTime = $state({ seconds: 0, rounds: 0, correct: 0, wrong: 0 });
  let seenModes = $state<Set<string>>(new Set());
  let mixCelebrated = $state(false);
  $effect(() => {
    if (typeof localStorage === 'undefined') return;
    if (mixDone < mix.length) return;
    const key = `wordcircle-mix-celebrated-${settings.streak.dateKey || dayKey()}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    mixCelebrated = true;
  });

  const STREAK_MILESTONES = new Set([3, 7, 14, 21, 30, 50, 75, 100]);
  const streakMilestone = $derived(
    STREAK_MILESTONES.has(settings.streak.streakCount) ? settings.streak.streakCount : 0,
  );
  let celebratedMilestone = $state(0);
  $effect(() => {
    if (!streakMilestone || typeof localStorage === 'undefined') return;
    const key = `wordcircle-streak-milestone-${streakMilestone}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    celebratedMilestone = streakMilestone;
  });
  // The highest milestone reached today: the stats refresh in steps, so an exact match could be skipped.
  const ROUND_MILESTONES = [50, 25, 10];
  const roundMilestone = $derived(ROUND_MILESTONES.find((count) => todayTime.rounds >= count) ?? 0);
  let celebratedRoundMilestone = $state(0);
  $effect(() => {
    if (!roundMilestone || typeof localStorage === 'undefined') return;
    const key = `wordcircle-round-milestone-${settings.streak.dateKey || dayKey()}-${roundMilestone}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    celebratedRoundMilestone = roundMilestone;
  });
  // Existing users who finished the language step before names existed still get asked once.
  const needsName = $derived(!rootOnboarding && !settings.firstName);
  // Keeps the welcome flow open through its name, character and finale steps after the language.
  let pickingLook = $state(false);

  const labels = $derived({
    settings: m.settings({}, { locale: settings.interfaceLocale }),
    homeTitle: m.home_title({}, { locale: settings.interfaceLocale }),
    homeCircle: m.home_circle({}, { locale: settings.interfaceLocale }),
    homeWordle: m.home_wordle({}, { locale: settings.interfaceLocale }),
    homeVocab: m.home_vocab({}, { locale: settings.interfaceLocale }),
    homeGrammar: m.home_grammar({}, { locale: settings.interfaceLocale }),
    modeDefinitions: m.mode_definitions({}, { locale: settings.interfaceLocale }),
    homeDefinitions: m.home_definitions({}, { locale: settings.interfaceLocale }),
    homeHangman: m.home_hangman({}, { locale: settings.interfaceLocale }),
    homeAnagram: m.home_anagram({}, { locale: settings.interfaceLocale }),
    homePairs: m.home_pairs({}, { locale: settings.interfaceLocale }),
    homeTaboo: m.home_taboo({}, { locale: settings.interfaceLocale }),
    homePronunciation: m.home_pronunciation({}, { locale: settings.interfaceLocale }),
    conversation: m.mode_conversation({}, { locale: settings.interfaceLocale }),
    homeConversation: m.home_conversation({}, { locale: settings.interfaceLocale }),
    homeAlltag: m.home_alltag({}, { locale: settings.interfaceLocale }),
    homeFalseFriends: m.home_false_friends({}, { locale: settings.interfaceLocale }),
    homeDetermine: m.home_determine({}, { locale: settings.interfaceLocale }),
    homeOrder: m.home_order({}, { locale: settings.interfaceLocale }),
    homeContinueReading: (title: string) => m.home_continue_reading({ title }, { locale: settings.interfaceLocale }),
    homeContinueStory: (title: string) => m.home_continue_story({ title }, { locale: settings.interfaceLocale }),
    continueRound: (mode: string) => m.home_continue_round({ mode }, { locale: settings.interfaceLocale }),
    homePlay: m.home_play({}, { locale: settings.interfaceLocale }),
    modeCrossword: m.mode_crossword({}, { locale: settings.interfaceLocale }),
    modeWordle: m.mode_wordle({}, { locale: settings.interfaceLocale }),
    modeGrammar: m.mode_grammar({}, { locale: settings.interfaceLocale }),
    modeHangman: m.mode_hangman({}, { locale: settings.interfaceLocale }),
    modeAnagram: m.mode_anagram({}, { locale: settings.interfaceLocale }),
    modePairs: m.mode_pairs({}, { locale: settings.interfaceLocale }),
    modeTaboo: m.mode_taboo({}, { locale: settings.interfaceLocale }),
    pronunciation: m.mode_pronunciation({}, { locale: settings.interfaceLocale }),
    modeScript: m.mode_script({}, { locale: settings.interfaceLocale }),
    homeScript: m.home_script({}, { locale: settings.interfaceLocale }),
    alltag: m.mode_alltag({}, { locale: settings.interfaceLocale }),
    wordQuiz: m.mode_word_quiz({}, { locale: settings.interfaceLocale }),
    modeSentence: m.mode_sentence({}, { locale: settings.interfaceLocale }),
    homeSentence: m.home_sentence({}, { locale: settings.interfaceLocale }),
    modeFullText: m.mode_full_text({}, { locale: settings.interfaceLocale }),
    homeFullText: m.home_full_text({}, { locale: settings.interfaceLocale }),
    gamesGroup: m.group_games({}, { locale: settings.interfaceLocale }),
    sentenceGroup: m.group_sentence({}, { locale: settings.interfaceLocale }),
    vocabularyGroup: m.group_vocabulary({}, { locale: settings.interfaceLocale }),
    grammarGroup: m.group_grammar({}, { locale: settings.interfaceLocale }),
    grammarFill: m.grammar_fill({}, { locale: settings.interfaceLocale }),
    grammarDetermine: m.grammar_determine({}, { locale: settings.interfaceLocale }),
    grammarOrder: m.grammar_order({}, { locale: settings.interfaceLocale }),
    grammarFalseFriends: m.grammar_false_friends({}, { locale: settings.interfaceLocale }),
    grammarTopics: m.grammar_topics_title({}, { locale: settings.interfaceLocale }),
    homeGrammarTopics: m.home_grammar_topics({}, { locale: settings.interfaceLocale }),
    shadowing: m.shadowing_title({}, { locale: settings.interfaceLocale }),
    homeShadowing: m.home_shadowing({}, { locale: settings.interfaceLocale }),
    speakingPrompts: m.speaking_prompts_title({}, { locale: settings.interfaceLocale }),
    homeSpeakingPrompts: m.home_speaking_prompts({}, { locale: settings.interfaceLocale }),
    listeningLab: m.listening_lab_title({}, { locale: settings.interfaceLocale }),
    homeListeningLab: m.home_listening_lab({}, { locale: settings.interfaceLocale }),
    streakModeDone: m.streak_mode_done({}, { locale: settings.interfaceLocale }),
    story: m.story_title({}, { locale: settings.interfaceLocale }),
    homeStory: m.story_home({}, { locale: settings.interfaceLocale }),
    reading: m.reading_title({}, { locale: settings.interfaceLocale }),
    homeReading: m.reading_home({}, { locale: settings.interfaceLocale }),
    listen: m.story_listen({}, { locale: settings.interfaceLocale }),
    homeListen: m.story_listen_home({}, { locale: settings.interfaceLocale }),
    todayKicker: m.today_kicker({}, { locale: settings.interfaceLocale }),
    todayDone: m.today_done({}, { locale: settings.interfaceLocale }),
    todayStart: m.today_start({}, { locale: settings.interfaceLocale }),
    surprise: m.home_surprise({}, { locale: settings.interfaceLocale }),
    surpriseHint: m.home_surprise_hint({}, { locale: settings.interfaceLocale }),
    todaySession: (steps: number, minutes: number) =>
      m.today_session({ steps, minutes }, { locale: settings.interfaceLocale }),
    todayDue: (count: number, minutes: number) =>
      count === 1
        ? m.today_due_one({}, { locale: settings.interfaceLocale })
        : m.today_due({ count, minutes }, { locale: settings.interfaceLocale }),
    todayReading: (title: string, number: number) =>
      m.today_reading({ title, number }, { locale: settings.interfaceLocale }),
    todayStreak: (count: number) => m.today_streak({ count }, { locale: settings.interfaceLocale }),
    todayMarked: (count: number) =>
      count === 1
        ? m.today_marked_one({}, { locale: settings.interfaceLocale })
        : m.today_marked({ count }, { locale: settings.interfaceLocale }),
    repeatDue: (count: number) => m.repeat_due({ count }, { locale: settings.interfaceLocale }),
    streakRepairHint: (count: number, need: number) =>
      m.streak_repair_hint({ count, need }, { locale: settings.interfaceLocale }),
    streakRepairCta: m.streak_repair_cta({}, { locale: settings.interfaceLocale }),
    dailyChallenge: m.daily_challenge({}, { locale: settings.interfaceLocale }),
  });

  // The welcome flow keeps itself on screen until its finale; the language is stored as soon as
  // it is picked, so a reload mid-way resumes at the name.
  function chooseLearningLanguage(language: Language) {
    settings.setLang(language);
    localStorage.setItem(ROOT_ONBOARDING_KEY, 'complete');
    pickingLook = true;
  }
  function finishWelcome() {
    rootOnboarding = false;
    pickingLook = false;
  }
  // Every card's icon, title and one-line description; what the mode trains comes from homeModes.ts.
  // An unfinished story shows up on its card instead of a second link to the same page.
  let storyContinue = $state<{ title: string; revealed: number; total: number } | null>(null);
  const modeCards = $derived<Record<HomeModeId, { icon: Component; title: string; text: string }>>({
    circle: { icon: IconCrossword, title: labels.modeCrossword, text: labels.homeCircle },
    definitions: { icon: IconFactCheck, title: labels.modeDefinitions, text: labels.homeDefinitions },
    wordle: { icon: IconSpellcheck, title: labels.modeWordle, text: labels.homeWordle },
    hangman: { icon: IconHangman, title: labels.modeHangman, text: labels.homeHangman },
    anagram: { icon: IconShuffle, title: labels.modeAnagram, text: labels.homeAnagram },
    pairs: { icon: IconGridView, title: labels.modePairs, text: labels.homePairs },
    scribble: {
      icon: IconBrush,
      title: m.mode_scribble({}, { locale: settings.interfaceLocale }),
      text: m.home_scribble({}, { locale: settings.interfaceLocale }),
    },
    taboo: { icon: IconTaboo, title: labels.modeTaboo, text: labels.homeTaboo },
    stories: {
      icon: IconStory,
      title: labels.story,
      text: storyContinue
        ? `${labels.homeContinueStory(storyContinue.title)} · ${num(storyContinue.revealed)}/${num(storyContinue.total)}`
        : labels.homeStory,
    },
    reading: { icon: IconMenuBook, title: labels.reading, text: labels.homeReading },
    listen: { icon: IconHeadphones, title: labels.listen, text: labels.homeListen },
    listeningLab: { icon: IconHeadphones, title: labels.listeningLab, text: labels.homeListeningLab },
    conversation: { icon: IconForum, title: labels.conversation, text: labels.homeConversation },
    sentence: { icon: IconPen, title: labels.modeSentence, text: labels.homeSentence },
    fullText: { icon: IconArticle, title: labels.modeFullText, text: labels.homeFullText },
    vocab: { icon: IconQuiz, title: labels.wordQuiz, text: labels.homeVocab },
    pronunciation: { icon: IconMic, title: labels.pronunciation, text: labels.homePronunciation },
    shadowing: { icon: IconMic, title: labels.shadowing, text: labels.homeShadowing },
    speakingPrompts: { icon: IconMic, title: labels.speakingPrompts, text: labels.homeSpeakingPrompts },
    script: { icon: IconTranslate, title: labels.modeScript, text: labels.homeScript },
    alltag: { icon: IconEmoji, title: labels.alltag, text: labels.homeAlltag },
    falseFriends: { icon: IconSwapHoriz, title: labels.grammarFalseFriends, text: labels.homeFalseFriends },
    grammarFill: { icon: IconEditNote, title: labels.grammarFill, text: labels.homeGrammar },
    grammarDetermine: { icon: IconFactCheck, title: labels.grammarDetermine, text: labels.homeDetermine },
    grammarOrder: { icon: IconSort, title: labels.grammarOrder, text: labels.homeOrder },
    grammarForms: {
      icon: IconForms,
      title: m.grammar_forms({}, { locale: settings.interfaceLocale }),
      text: m.home_forms({}, { locale: settings.interfaceLocale }),
    },
    grammarTopics: { icon: IconSchool, title: labels.grammarTopics, text: labels.homeGrammarTopics },
  });
  const groupLabels = $derived<Record<HomeGroup, string>>({
    games: labels.gamesGroup,
    stories: labels.story,
    writing: labels.sentenceGroup,
    vocabulary: labels.vocabularyGroup,
    grammar: labels.grammarGroup,
  });
  const channelLabels = $derived<Record<Channel | 'all', string>>({
    all: m.channel_all({}, { locale: settings.interfaceLocale }),
    hear: m.channel_hear({}, { locale: settings.interfaceLocale }),
    read: m.channel_read({}, { locale: settings.interfaceLocale }),
    speak: m.channel_speak({}, { locale: settings.interfaceLocale }),
    write: m.channel_write({}, { locale: settings.interfaceLocale }),
    words: m.channel_words({}, { locale: settings.interfaceLocale }),
    grammar: m.channel_grammar({}, { locale: settings.interfaceLocale }),
    play: m.channel_play({}, { locale: settings.interfaceLocale }),
  });
  // The chip the learner last picked comes back on the next visit.
  const CHANNEL_KEY = 'wordcircle-home-channel-v1';
  const CHANNEL_OPTIONS: readonly (Channel | 'all')[] = ['all', ...CHANNELS];
  let channel = $state<Channel | 'all'>('all');
  function chooseChannel(next: Channel | 'all') {
    channel = next;
    localStorage.setItem(CHANNEL_KEY, next);
  }
  const visibleModes = $derived(modesForChannel(channel, settings.lang));
  // The chips are a radio group, so arrows move between them (and follow the reading direction).
  function onChannelKeydown(event: KeyboardEvent, option: Channel | 'all') {
    const next = radioStep(
      CHANNEL_OPTIONS.indexOf(option),
      event.key,
      CHANNEL_OPTIONS.length,
      document.documentElement.dir === 'rtl',
    );
    if (next === null) return;
    event.preventDefault();
    const target = CHANNEL_OPTIONS[next];
    if (!target) return;
    chooseChannel(target);
    const row = (event.currentTarget as HTMLElement).closest('.home-chips');
    void Promise.resolve().then(() => row?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus());
  }
  // With "All" the cards keep their groups; a single channel is one flat list, its main modes first.
  const cardGroups = $derived<{ group: HomeGroup | null; modes: HomeMode[] }[]>(
    channel === 'all'
      ? HOME_GROUPS.map((group) => ({ group, modes: visibleModes.filter((mode) => mode.group === group) })).filter(
          (entry) => entry.modes.length > 0,
        )
      : [{ group: null, modes: visibleModes }],
  );
  function dueFor(id: HomeModeId): number {
    return id === 'vocab' ? wordDue : id === 'reading' ? readingDue : id === 'grammarFill' ? grammarDue : 0;
  }
  let todayPlan = $state<TodayPlan | null>(null);
  let repairOffer = $state<StreakRepair | null>(null);
  let wordDue = $state(0);
  let grammarDue = $state(0);
  let readingDue = $state(0);
  let missedPreview = $state<string[]>([]);
  const mix = $derived(
    dailyMix({
      language: settings.lang,
      dateKey: settings.streak.dateKey,
      style: settings.learningStyle,
      dueWords: wordDue,
      isDone: (mode) => modeDone(settings.streak, mode),
    }),
  );
  const mixDone = $derived(mix.filter((entry) => entry.done).length);
  // The card's one action: the ready-made round, then whatever the daily mix still leaves open.
  const session = $derived(
    todaySession(
      todayPlan ?? { kind: 'done', href: '/progress', count: 0 },
      mix.map((entry) => ({ href: entry.mode.href, done: entry.done })),
    ),
  );
  type HomeContinue = { href: string; label: string; detail: string };
  let homeContinue = $state<HomeContinue[]>([]);

  // The weakest grammar feature of the last 30 days, read once from the event log (IndexedDB).
  let weakFeature = $state<{ feature: FeatureKey; accuracy: number; errors: number } | null>(null);
  function loadWeakFeature() {
    void readEvents(Date.now() - 30 * 24 * 60 * 60 * 1000).then((events) => {
      weakFeature = featureStats(events.filter((event) => event.lang === settings.lang))[0] ?? null;
      refreshToday();
    });
  }
  // The next best action is derived from local progress only: due reviews first, then an unfinished
  // text, the daily streak and finally the words marked while reading.
  function refreshToday() {
    if (typeof localStorage === 'undefined') return;
    repairOffer = settings.repairCandidate();
    wordDue = dueLevelWords(settings.lang, settings.vocabularyLevel).length;
    grammarDue = dueReviewEntries(settings.lang).filter(({ entry }) => entry.source === 'grammar').length;
    const reading = readingToday();
    readingDue = reading ? reading.total - reading.answered : 0;
    const missed = readMissedWords(settings.lang);
    missedPreview = missed.slice(0, 3).map((entry) => entry.word);
    todayPlan = buildTodayPlan({
      dueWords: wordDue,
      markedWords: missed.length,
      reading,
      streakQualified: settings.streak.qualified,
      vocabCorrect: settings.streak.vocabCorrect,
      vocabularyGoal: settings.streak.vocabularyGoal,
      weakFeature,
    });
    // Saved rounds from the games that keep their place: crossword, Wordle, Hangman, speaking and
    // listening. Reading and stories are added below because their details need the story catalog.
    const savedRounds = readContinuations({
      language: settings.lang,
      level: settings.vocabularyLevel,
      includeLowerVocabulary: settings.includeLowerVocabulary,
      read: (key) => {
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      },
    });
    const next: HomeContinue[] = savedRounds.map((round) => ({
      href: round.href,
      label: labels.continueRound(modeCards[round.id].title),
      detail: round.detail,
    }));
    // When the Today card already points into the text, a second link would only repeat it.
    if (reading && todayPlan.kind !== 'reading') {
      next.push({
        href: `/reading?text=${encodeURIComponent(reading.id)}`,
        label: labels.homeContinueReading(reading.title),
        detail: `${num(reading.answered)}/${num(reading.total)}`,
      });
    }
    storyContinue = storyToday();
    homeContinue = next;
  }
  function storyToday(): { title: string; revealed: number; total: number } | null {
    try {
      const fingerprint = `${settings.lang}|${settings.vocabularyLevel}|${settings.includeLowerVocabulary}`;
      const parsed = JSON.parse(localStorage.getItem('wordcircle-story-progress-v2') ?? 'null') as {
        fingerprint?: string;
        story?: { title?: Record<string, string>; beats?: unknown[] };
        revealed?: number;
      } | null;
      if (!parsed || parsed.fingerprint !== fingerprint || !parsed.story || !Array.isArray(parsed.story.beats))
        return null;
      const total = parsed.story.beats.length;
      const revealed = Math.max(1, Math.min(total, Number(parsed.revealed) || 1));
      if (revealed >= total) return null;
      const title = parsed.story.title?.[settings.lang];
      if (typeof title !== 'string' || !title) return null;
      return { title, revealed, total };
    } catch {
      return null;
    }
  }
  // The reading catalog pulls in the level's stories, so it loads only when there is a text in
  // progress, and after the page instead of with it.
  let readingCatalog: typeof import('#lib/story/storyPacks.svelte.js').readingCatalog | null = null;
  let catalogLoading = false;
  function readingToday(): TodayReading | null {
    try {
      const fingerprint = `${settings.lang}|${settings.vocabularyLevel}|${settings.includeLowerVocabulary}`;
      const parsed = JSON.parse(localStorage.getItem('wordcircle-reading-progress-v1') ?? 'null') as {
        fingerprint?: string;
        id?: string;
        solved?: Record<string, Record<number, true>>;
      } | null;
      if (!parsed || parsed.fingerprint !== fingerprint || typeof parsed.id !== 'string') return null;
      if (!readingCatalog) {
        if (!catalogLoading) {
          catalogLoading = true;
          void import('#lib/story/storyPacks.svelte.js')
            .then(async (module) => {
              await module.ensureStoryPacks(settings.lang, settings.vocabularyLevel, settings.includeLowerVocabulary);
              readingCatalog = module.readingCatalog;
              refreshToday();
            })
            .catch(() => {
              // Offline or a failed chunk: the reading card stays hidden, and the next refresh tries again.
              catalogLoading = false;
            });
        }
        return null;
      }
      const item = readingCatalog(
        settings.lang,
        settings.vocabularyLevel,
        settings.includeLowerVocabulary,
        settings.firstName || 'du',
      ).find((entry) => entry.id === parsed.id);
      if (!item || item.questions.length === 0) return null;
      const solved = parsed.solved?.[item.id] ?? {};
      const answered = item.questions.filter((_, index) => solved[index]).length;
      return answered < item.questions.length
        ? { id: item.id, title: item.title, answered, total: item.questions.length }
        : null;
    } catch {
      return null;
    }
  }
  function surpriseMe(): void {
    const modes = modesForLanguage(settings.lang);
    const fresh = modes.filter((mode) => !mode.streak || !modeDone(settings.streak, mode.streak));
    const pool = fresh.length > 0 ? fresh : modes;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    playSoundEffect(settings.sound, 'pop');
    haptic('select');
    void goto(pick.href);
  }

  function todayTitle(plan: TodayPlan): string {
    if (plan.kind === 'due') return labels.todayDue(plan.count, estimatedMinutes(plan.count));
    if (plan.kind === 'reading') return labels.todayReading(plan.title, plan.answered + 1);
    if (plan.kind === 'streak') return labels.todayStreak(plan.count);
    if (plan.kind === 'marked') return labels.todayMarked(plan.count);
    if (plan.kind === 'feature') {
      const keys = labelKeys(plan.feature);
      const messages = m as unknown as Record<
        string,
        ((inputs: object, options: { locale: string }) => string) | undefined
      >;
      const name = [messages[keys.category], messages[keys.value]]
        .map((message) => message?.({}, { locale: settings.interfaceLocale }))
        .filter(Boolean)
        .join(' · ');
      return m.today_feature({ feature: name || plan.feature }, { locale: settings.interfaceLocale });
    }
    return labels.todayDone;
  }

  function refreshTodayStats() {
    todayTime = todayTotals();
    // On the first run every mode that exists today counts as seen: "New" is for modes added
    // later, not for everything a learner has not opened yet.
    const seen = visitedModes();
    if (!seen.has('__init__')) {
      for (const mode of HOME_MODES) seen.add(mode.id);
      seen.add('__init__');
      try {
        localStorage.setItem('wordcircle-mode-visits-v1', JSON.stringify([...seen]));
      } catch {
        /* shown as seen anyway */
      }
    }
    seen.delete('__init__');
    seenModes = seen;
  }

  onMount(() => {
    if (!settings.hasStoredInterfaceLocale()) settings.applyPreferredInterfaceLocale();
    const storedChannel = localStorage.getItem(CHANNEL_KEY);
    if (storedChannel === 'all' || (CHANNELS as readonly string[]).includes(storedChannel ?? ''))
      channel = storedChannel as Channel | 'all';
    if (localStorage.getItem(ROOT_ONBOARDING_KEY) !== 'complete') rootOnboarding = true;
    // Learners without a name go through the rest of the welcome flow, finale included.
    pickingLook = rootOnboarding || !settings.firstName;
    void settings.refreshStreak().then(refreshToday);
    loadWeakFeature();
    refreshTodayStats();
    streakTimer = window.setInterval(() => {
      // Every answer updates the streak already; this timer only notices the day rolling over.
      if (settings.streak.dateKey !== dateKey()) void settings.refreshStreak().then(refreshToday);
      else refreshToday();
      refreshTodayStats();
    }, 30_000);
    return () => {
      if (streakTimer !== null) window.clearInterval(streakTimer);
    };
  });
</script>

<svelte:head>
  <title>Words-SV - Learn German</title>
  <meta name="description" content="Practice German vocabulary, grammar and stories with interactive exercises." />
  <meta property="og:title" content="Words-SV - Learn German" />
  <meta
    property="og:description"
    content="Practice German vocabulary, grammar and stories with interactive exercises."
  />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://words-sv.vercel.app/" />
  <meta property="og:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Words-SV - Learn German" />
  <meta
    name="twitter:description"
    content="Practice German vocabulary, grammar and stories with interactive exercises."
  />
  <meta name="twitter:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
</svelte:head>

<section
  class="home-view"
  class:welcoming={rootOnboarding || needsName || pickingLook}
  dir={interfaceDirection}
  lang={settings.interfaceLocale}
  aria-label={labels.homeTitle}
>
  {#if rootOnboarding || needsName || pickingLook}
    <!-- Loaded only when shown: most visits are by learners who finished the welcome long ago. -->
    {#await import('#lib/app/WelcomeFlow.svelte') then { default: WelcomeFlow }}
      <WelcomeFlow
        start={rootOnboarding ? 'hello' : 'name'}
        onlanguage={chooseLearningLanguage}
        onfinish={finishWelcome}
      />
    {/await}
  {:else}
    <div class="home-notices">
      <UpdateAppHint />
      <InstallAppHint />
    </div>

    <div class="home-hero">
      <div class="home-hero-top">
        <p class="home-hero-kicker">{labels.homeTitle}</p>
        <div class="home-hero-meta">
          <span class="home-pill"><i class="home-pill-dot" aria-hidden="true"></i>{learningLanguageLabel}</span>
          <span class="home-pill home-pill-level">{settings.vocabularyLevel.toUpperCase()}</span>
        </div>
      </div>
      <HomeCast {repairOffer} />
    </div>

    <!-- On phones the side and main columns flow as one vertical page; on a tablet or desktop the side
         column with the daily card and mix stays beside the exercise cards. -->
    <div class="home-body">
      <div class="home-side">
        <MissedStreakSheet repair={repairOffer} />
        <section class="panel-play home-daily" aria-labelledby="home-daily-heading">
          <header class="home-daily-head">
            <div class="home-daily-heading">
              <span class="home-daily-kicker">{labels.todayKicker}</span>
              <h2 id="home-daily-heading" class="home-daily-title">{labels.dailyChallenge}</h2>
            </div>
            <span class="home-daily-dot" aria-hidden="true"></span>
          </header>
          {#if celebratedMilestone > 0}
            <ConfettiBurst active={true} />
            <p class="home-milestone pop-in" role="status" aria-live="polite">
              <span class="home-milestone-badge" aria-hidden="true"><IconTrophy class="home-milestone-icon" /></span
              >{m.home_streak_milestone({ count: num(celebratedMilestone) }, { locale: settings.interfaceLocale })}
            </p>
          {/if}
          <StreakStrip />
          {#if celebratedRoundMilestone > 0}
            <ConfettiBurst active={true} />
            <p class="home-round-milestone pop-in" role="status" aria-live="polite">
              🎉 {m.home_round_milestone(
                { count: num(celebratedRoundMilestone) },
                { locale: settings.interfaceLocale },
              )}
            </p>
          {/if}
          {#if todayPlan}
            <a
              class="home-daily-row home-today"
              class:needs-practice={todayTime.seconds === 0 && todayTime.rounds === 0}
              href={session.href}
            >
              <span class="home-today-icon" aria-hidden="true"><IconExplore /></span>
              <span class="home-today-copy">
                <small>{labels.todayKicker}</small>
                <strong>{todayTitle(todayPlan)}</strong>
                <span class="home-today-session">{labels.todaySession(session.steps, session.minutes)}</span>
              </span>
              <span class="home-today-start"
                >{labels.todayStart}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></span
              >
            </a>
          {/if}
          {#if repairOffer}
            <div class="home-daily-row home-repair">
              <p>{labels.streakRepairHint(repairOffer.streakCount, REPAIR_WORDS)}</p>
              <a class="btn-play btn-play-ink btn-play-sm" href="/vocab?repair=1">{labels.streakRepairCta}</a>
            </div>
          {/if}
          {#each homeContinue as item (item.href)}
            <a class="home-daily-row home-continue" href={item.href}>
              <span class="home-continue-label">{item.label}</span>
              <span class="home-continue-detail">{item.detail}</span>
              <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
            </a>
          {/each}
          {#if missedPreview.length > 0}
            <a class="home-daily-row home-tricky" href="/repeat">
              <span class="home-tricky-copy">
                <span class="home-continue-label">{m.home_tricky_words({}, { locale: settings.interfaceLocale })}</span>
                <span class="home-tricky-chips"
                  >{#each missedPreview as word (word)}<span class="home-tricky-chip">{word}</span>{/each}</span
                >
              </span>
              <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
            </a>
          {/if}
          <button type="button" class="home-daily-row home-surprise" onclick={surpriseMe}>
            <span class="home-surprise-icon" aria-hidden="true"><IconShuffle /></span>
            <span class="home-surprise-copy">
              <strong>{labels.surprise}</strong>
              <small>{labels.surpriseHint}</small>
            </span>
            <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
          </button>
        </section>
        <div class="home-mix-card">
          <HomeMix {mix} {mixDone} celebrated={mixCelebrated} {modeCards} />
        </div>
      </div>

      <div class="home-main">
        <div class="home-toolbar">
          <div class="home-toolbar-head">
            <h2 class="home-toolbar-title">{m.channel_filter({}, { locale: settings.interfaceLocale })}</h2>
            <span class="home-toolbar-count" aria-hidden="true">{num(visibleModes.length)}</span>
          </div>
          <div
            class="home-chips"
            role="radiogroup"
            aria-label={m.channel_filter({}, { locale: settings.interfaceLocale })}
          >
            {#each CHANNEL_OPTIONS as option (option)}
              <button
                type="button"
                role="radio"
                aria-checked={channel === option}
                tabindex={channel === option ? 0 : -1}
                class:selected={channel === option}
                style={option === 'all' ? '' : `--skill:var(--skill-${option})`}
                onclick={() => chooseChannel(option)}
                onkeydown={(event) => onChannelKeydown(event, option)}
                >{#if option !== 'all'}<i aria-hidden="true"></i>{/if}{channelLabels[option]}</button
              >
            {/each}
          </div>
        </div>

        {#each cardGroups as entry (entry.group ?? channel)}
          <section
            class="home-group"
            class:solo={!entry.group}
            aria-labelledby={entry.group ? `home-group-${entry.group}` : undefined}
          >
            {#if entry.group}
              <div class="home-group-head">
                <h2 id={`home-group-${entry.group}`} class="home-group-heading">{groupLabels[entry.group]}</h2>
                <span class="home-group-rule" aria-hidden="true"></span>
                <span class="home-group-count" aria-hidden="true">{num(entry.modes.length)}</span>
              </div>
            {/if}
            {#if entry.group === 'games' || channel === 'play'}<PlayTogetherCard />{/if}
            <div class="home-games">
              {#each entry.modes as mode (mode.id)}
                {@const card = modeCards[mode.id]}
                {@const CardIcon = card.icon}
                {@const done = mode.streak ? modeDone(settings.streak, mode.streak) : false}
                {@const due = dueFor(mode.id)}
                {@const isNew = seenModes.size > 0 && !done && !seenModes.has(mode.id)}
                <a
                  class="card-play"
                  class:streak-done={done}
                  href={mode.href}
                  style={`--skill:var(--skill-${mode.channels[0]})`}
                >
                  {#if isNew}<span class="home-new-badge"
                      ><span>{m.home_new_mode({}, { locale: settings.interfaceLocale })}</span></span
                    >{/if}
                  <span class="home-icon" aria-hidden="true"><CardIcon /></span>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  {#if due > 0}<span class="home-due-badge">{labels.repeatDue(due)}</span>{/if}
                  <TodayBadge {done} label={labels.streakModeDone} />
                </a>
              {/each}
            </div>
          </section>
        {/each}
      </div>
    </div>
  {/if}
</section>

<style>
  .home-view {
    --home-gutter: clamp(0.9rem, 4vw, 1.8rem);
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    max-inline-size: 100rem;
    margin-inline: auto;
    display: grid;
    grid-auto-rows: max-content;
    align-content: start;
    gap: clamp(0.9rem, 2.2vw, 1.4rem);
    padding: clamp(0.85rem, 2.8vw, 1.8rem) var(--home-gutter) 1.8rem;
    overflow-x: clip;
    overflow-y: auto;
    color: var(--text);
    font-family: var(--font-body);
  }
  .home-view.welcoming {
    align-content: safe center;
  }
  .home-notices {
    display: grid;
    gap: 0.5rem;
  }
  .home-notices:empty {
    display: none;
  }

  /* The editorial cover: greeting and cast on a warm paper band with language and level pills. */
  .home-hero {
    position: relative;
    isolation: isolate;
    display: grid;
    gap: 0.55rem;
    padding: clamp(0.9rem, 2.4vw, 1.5rem) clamp(1rem, 2.8vw, 1.8rem) clamp(0.85rem, 2.2vw, 1.35rem);
    overflow: clip;
    border: 2px solid var(--line);
    border-radius: 28px 19px 25px 21px / 21px 25px 19px 28px;
    background:
      radial-gradient(circle at 88% 6%, color-mix(in oklch, var(--sun) 44%, transparent), transparent 36%),
      radial-gradient(circle at 6% 100%, color-mix(in oklch, var(--clay) 16%, transparent), transparent 34%),
      linear-gradient(135deg, color-mix(in oklch, var(--sun-soft) 78%, var(--surface)), var(--surface) 64%);
    box-shadow: 5px 5px 0 var(--line);
  }
  .home-hero::after {
    content: '';
    position: absolute;
    z-index: -1;
    inset-block-start: -3.5rem;
    inset-inline-end: clamp(1rem, 5vw, 3.5rem);
    width: 11rem;
    height: 11rem;
    border: 1.5px dashed color-mix(in oklch, var(--clay) 34%, transparent);
    border-radius: 50%;
    opacity: 0.65;
    pointer-events: none;
  }
  .home-hero-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem 1rem;
  }
  .home-hero-kicker {
    margin: 0;
    color: var(--clay-text);
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .home-hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .home-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 1.8rem;
    padding: 0.2rem 0.65rem;
    border: 1.5px solid color-mix(in oklch, var(--line) 45%, transparent);
    border-radius: 999px;
    background: color-mix(in oklch, var(--surface) 78%, transparent);
    color: var(--text);
    font-size: 0.75rem;
    font-weight: 800;
    line-height: 1.2;
    white-space: nowrap;
  }
  .home-pill-dot {
    width: 0.42rem;
    height: 0.42rem;
    border-radius: 50%;
    background: var(--sun);
    box-shadow: 0 0 0 2px color-mix(in oklch, var(--sun) 25%, transparent);
  }
  .home-pill-level {
    border-color: var(--text);
    background: var(--text);
    color: var(--surface);
    letter-spacing: 0.06em;
  }
  .home-hero :global(.home-header) {
    margin-bottom: 0;
  }

  /* Layout: one column on phones, side dashboard plus cards from 960px. */
  .home-body {
    display: grid;
    gap: clamp(0.9rem, 2.2vw, 1.3rem);
    min-width: 0;
  }
  .home-side,
  .home-main {
    display: grid;
    align-content: start;
    gap: clamp(0.85rem, 2vw, 1.15rem);
    min-width: 0;
  }

  /* Daily planner card */
  .home-daily {
    position: relative;
    z-index: 1;
    display: grid;
    min-height: min-content;
    overflow: clip;
    border-radius: 23px 15px 21px 17px / 17px 21px 15px 23px;
    background: var(--surface);
    box-shadow: 4px 4px 0 var(--line);
  }
  .home-daily-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem 1rem 0.55rem;
    border-bottom: 1.5px dashed var(--line-soft);
  }
  .home-daily-heading {
    display: grid;
    gap: 0.05rem;
  }
  .home-daily-kicker {
    color: var(--clay-text);
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .home-daily-title {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.5rem;
    font-weight: 400;
    letter-spacing: -0.01em;
    line-height: 1;
  }
  .home-daily-dot {
    width: 0.7rem;
    height: 0.7rem;
    flex: none;
    border-radius: 50%;
    background: var(--sun);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--sun) 22%, transparent);
  }
  .home-daily :global(.streak-strip) {
    padding: 0.9rem 1rem 0.75rem;
  }
  .home-daily > :global(* + *) {
    border-top: 1.5px dashed var(--line-soft);
  }
  .home-milestone,
  .home-round-milestone {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    padding: 0.7rem 0.9rem;
    border-bottom: 1.5px dashed var(--line-soft);
    background: linear-gradient(90deg, color-mix(in oklch, var(--sun) 24%, var(--surface)), transparent);
    color: var(--text);
    font-size: var(--text-sm);
    font-weight: 900;
  }
  .home-milestone :global(.home-milestone-icon) {
    width: 1.3rem;
    height: 1.3rem;
    flex: none;
  }
  .home-milestone-badge {
    display: grid;
    place-items: center;
    flex: none;
  }
  .home-daily-row {
    color: inherit;
    text-decoration: none;
  }
  .home-daily-row:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: -3px;
  }
  .home-repair {
    display: grid;
    justify-items: center;
    gap: 0.4rem;
    padding: 0.75rem 0.9rem;
    background: color-mix(in oklch, var(--sun-soft) 72%, var(--surface));
    text-align: center;
  }
  .home-repair p {
    margin: 0;
    color: var(--text);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.4;
  }
  .home-today {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.75rem;
    padding: 0.9rem 1rem;
    background: linear-gradient(
      135deg,
      color-mix(in oklch, var(--sun) 26%, var(--surface)),
      color-mix(in oklch, var(--sun-soft) 45%, var(--surface))
    );
    transition:
      translate var(--dur-move) var(--ease-spring),
      background-color var(--dur-quick) ease;
  }
  .home-today.needs-practice {
    background: linear-gradient(
      135deg,
      color-mix(in oklch, var(--sun) 34%, var(--surface)),
      color-mix(in oklch, var(--sun-soft) 58%, var(--surface))
    );
  }
  @media (hover: hover) {
    .home-today:hover {
      translate: 0 -2px;
    }
  }
  .home-today:active {
    translate: 0 1px;
  }
  .home-today-icon {
    display: grid;
    place-items: center;
    width: 2.85rem;
    height: 2.85rem;
    flex: none;
    border: 2px solid var(--line);
    border-radius: 50%;
    background: var(--surface);
    color: var(--clay-text);
    box-shadow: 2px 2px 0 var(--line);
  }
  .home-today-icon :global(svg) {
    width: 1.45rem;
    height: 1.45rem;
  }
  .home-today-copy {
    display: grid;
    gap: 0.12rem;
    min-width: 0;
  }
  .home-today-copy small {
    color: var(--clay-text);
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .home-today-copy strong {
    color: var(--text);
    font-size: var(--text-sm);
    font-weight: 800;
    line-height: 1.35;
  }
  .home-today-session {
    color: var(--text-soft);
    font-size: 0.78rem;
    font-weight: 700;
    line-height: 1.35;
  }
  .home-today-start {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    flex: none;
    min-height: 2.15rem;
    padding: 0.35rem 0.45rem 0.35rem 0.75rem;
    border: 2px solid var(--text);
    border-radius: 999px;
    background: var(--text);
    color: var(--surface);
    font-size: var(--text-xs);
    font-weight: 900;
    white-space: nowrap;
    transition: translate var(--dur-quick) ease;
  }
  .home-today:hover .home-today-start {
    translate: 2px 0;
  }
  :global([dir='rtl']) .home-today:hover .home-today-start {
    translate: -2px 0;
  }
  .home-today-start :global(svg) {
    width: 1rem;
    height: 1rem;
  }

  .home-continue {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 0.55rem;
    min-height: 2.8rem;
    padding: 0.65rem 1rem;
    transition: background-color var(--dur-quick) ease;
  }
  @media (hover: hover) {
    .home-continue:hover,
    .home-tricky:hover,
    .home-surprise:hover {
      background: color-mix(in oklch, var(--sun) 12%, transparent);
    }
    .home-continue:hover .home-continue-label,
    .home-surprise:hover .home-surprise-copy strong {
      color: var(--clay-text);
    }
    .home-continue:hover :global(.home-continue-arrow),
    .home-tricky:hover :global(.home-continue-arrow),
    .home-surprise:hover :global(.home-continue-arrow) {
      translate: 3px 0;
    }
    :global([dir='rtl']) .home-continue:hover :global(.home-continue-arrow),
    :global([dir='rtl']) .home-tricky:hover :global(.home-continue-arrow),
    :global([dir='rtl']) .home-surprise:hover :global(.home-continue-arrow) {
      translate: -3px 0;
    }
  }
  .home-continue-label {
    color: var(--text);
    font-size: var(--text-xs);
    font-weight: 800;
    line-height: 1.35;
    overflow-wrap: anywhere;
    transition: color var(--dur-quick) ease;
  }
  .home-continue-detail {
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 900;
    font-variant-numeric: tabular-nums;
  }
  .home-continue :global(.home-continue-arrow),
  .home-tricky :global(.home-continue-arrow),
  .home-surprise :global(.home-continue-arrow) {
    width: 1.1rem;
    height: 1.1rem;
    color: var(--clay-text);
    transition: translate var(--dur-quick) ease;
  }
  .home-tricky {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.6rem;
    padding: 0.7rem 1rem;
    transition: background-color var(--dur-quick) ease;
  }
  .home-tricky-copy {
    display: grid;
    gap: 0.35rem;
    min-width: 0;
  }
  .home-tricky-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }
  .home-tricky-chip {
    padding: 0.12rem 0.5rem;
    border-radius: 999px;
    background: color-mix(in oklch, var(--no) 12%, var(--surface));
    color: color-mix(in oklch, var(--no) 78%, var(--text));
    font-size: var(--text-xs);
    font-weight: 800;
  }
  .home-surprise {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.7rem;
    width: 100%;
    padding: 0.7rem 1rem;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    font: inherit;
    text-align: start;
    transition: background-color var(--dur-quick) ease;
    -webkit-tap-highlight-color: transparent;
  }
  .home-surprise-icon {
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    flex: none;
    border: 2px solid var(--line);
    border-radius: 50%;
    background: color-mix(in oklch, var(--sun) 28%, var(--surface));
    color: var(--text);
  }
  .home-surprise-icon :global(svg) {
    width: 1.2rem;
    height: 1.2rem;
  }
  .home-surprise-copy {
    display: grid;
    gap: 0.05rem;
    min-width: 0;
  }
  .home-surprise-copy strong {
    color: var(--text);
    font-size: var(--text-sm);
    font-weight: 800;
    line-height: 1.3;
    transition: color var(--dur-quick) ease;
  }
  .home-surprise-copy small {
    color: var(--text-soft);
    font-size: 0.78rem;
    font-weight: 700;
    line-height: 1.35;
  }

  .home-mix-card {
    padding: 0.95rem 1rem 0.9rem;
    border: 2px solid var(--line);
    border-radius: 23px 15px 21px 17px / 17px 21px 15px 23px;
    background: var(--surface);
    box-shadow: 4px 4px 0 var(--line);
  }

  /* Skill filter toolbar */
  .home-toolbar {
    display: grid;
    gap: 0.6rem;
    padding: 0.85rem 1rem 0.95rem;
    border: 2px solid var(--line);
    border-radius: 23px 15px 21px 17px / 17px 21px 15px 23px;
    background: color-mix(in oklch, var(--surface) 88%, var(--sun-soft));
    box-shadow: 4px 4px 0 var(--line);
  }
  .home-toolbar-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
  }
  .home-toolbar-title {
    margin: 0;
    color: var(--clay-text);
    font-size: 0.6875rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .home-toolbar-count {
    min-width: 1.5rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background: color-mix(in oklch, var(--line) 10%, transparent);
    color: var(--text-soft);
    font-size: 0.75rem;
    font-weight: 900;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .home-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .home-chips button {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 2.3rem;
    padding: 0.3rem 0.8rem;
    border: 1.5px solid color-mix(in oklch, var(--line) 55%, transparent);
    border-radius: 999px;
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
    font: inherit;
    font-size: var(--text-sm);
    font-weight: 800;
    transition:
      background-color var(--dur-quick) ease,
      color var(--dur-quick) ease,
      border-color var(--dur-quick) ease,
      scale var(--dur-move) var(--ease-spring);
    -webkit-tap-highlight-color: transparent;
  }
  .home-chips button i {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 50%;
    background: var(--skill);
  }
  .home-chips button:active {
    scale: 0.95;
  }
  .home-chips button.selected {
    border-color: var(--text);
    background: var(--text);
    color: var(--surface);
    box-shadow: 2px 2px 0 var(--sun);
  }
  .home-chips button:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 2px;
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .home-chips button {
      min-height: 2.75rem;
      padding-inline: 0.9rem;
    }
    .home-today-start {
      min-height: 2.75rem;
    }
  }
  @media (hover: hover) {
    .home-chips button:hover:not(.selected) {
      border-color: var(--line);
      background: color-mix(in oklch, var(--sun) 14%, var(--surface));
    }
  }

  /* Grouped exercise cards */
  .home-group {
    display: grid;
    align-content: start;
    gap: 0.65rem;
    min-width: 0;
  }
  .home-group-head {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
  }
  .home-group-heading {
    margin: 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.4rem;
    font-weight: 400;
    letter-spacing: -0.015em;
    line-height: 1;
  }
  .home-group-rule {
    flex: 1;
    height: 1.5px;
    background: linear-gradient(90deg, var(--line-soft), transparent);
  }
  .home-group-count {
    min-width: 1.45rem;
    padding: 0.05rem 0.35rem;
    border: 1.5px solid var(--line-soft);
    border-radius: 999px;
    color: var(--text-soft);
    font-size: 0.6875rem;
    font-weight: 900;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .home-games {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .home-games .card-play {
    position: relative;
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    justify-items: start;
    gap: 0.35rem;
    padding: 0.9rem 0.85rem 0.85rem;
    color: inherit;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    border: 2px solid var(--line);
    border-radius: 19px 14px 18px 15px / 15px 18px 14px 19px;
    background: linear-gradient(160deg, color-mix(in oklch, var(--skill) 16%, var(--surface)), var(--surface) 62%);
    box-shadow: 3px 3px 0 var(--line);
    rotate: 0deg;
    transition:
      translate var(--dur-move) var(--ease-spring),
      box-shadow var(--dur-move) var(--ease-spring),
      border-color var(--dur-quick) ease;
  }
  .home-games .card-play.streak-done {
    background: color-mix(in oklch, var(--go-soft) 55%, var(--surface));
  }
  .home-icon {
    display: grid;
    place-items: center;
    width: 2.65rem;
    height: 2.65rem;
    border: 2px solid var(--line);
    border-radius: 14px 10px 13px 11px / 11px 13px 10px 14px;
    background: color-mix(in oklch, var(--skill) 22%, var(--surface));
    color: color-mix(in oklch, var(--skill) 64%, var(--text));
    box-shadow: 2px 2px 0 var(--line);
    transition: rotate var(--dur-move) var(--ease-spring);
  }
  .home-icon :global(svg) {
    width: 1.45rem;
    height: 1.45rem;
  }
  .home-games h3 {
    margin: 0.15rem 0 0;
    color: var(--text);
    font-family: var(--font-display);
    font-size: 1.15rem;
    font-weight: 400;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  .home-games p {
    margin: 0;
    color: var(--text-soft);
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 1.4;
  }
  .home-games .card-play :global(.today-check) {
    top: 0.6rem;
    inset-inline: auto 0.6rem;
  }
  .home-due-badge {
    margin-top: 0.15rem;
    padding: 0.12rem 0.5rem;
    border: 1.5px solid color-mix(in oklch, var(--clay) 55%, var(--line-soft));
    border-radius: 999px;
    background: color-mix(in oklch, var(--sun-soft) 55%, var(--surface));
    color: var(--clay-text);
    font-size: 0.6875rem;
    font-weight: 900;
    line-height: 1.3;
    white-space: nowrap;
  }
  .home-new-badge {
    position: absolute;
    top: 0.6rem;
    inset-inline-end: 0.6rem;
    padding: 0.12rem 0.45rem;
    border-radius: 999px;
    background: var(--go);
    color: #fffdf7;
    font-size: 0.625rem;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .home-new-badge > span {
    display: inline-block;
  }
  @media (hover: hover) {
    .home-games .card-play:hover {
      translate: 0 -3px;
      box-shadow: 4px 5px 0 var(--line);
    }
    .home-games .card-play:hover .home-icon {
      rotate: -5deg;
    }
    .home-games .card-play:active {
      translate: 1px 2px;
      scale: 0.99;
      box-shadow: 1px 1px 0 var(--line);
    }
  }
  .home-games .card-play:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    .home-today,
    .home-today-start,
    .home-games .card-play,
    .home-icon,
    .home-continue,
    .home-tricky,
    .home-surprise,
    .home-chips button,
    .home-continue :global(.home-continue-arrow),
    .home-tricky :global(.home-continue-arrow),
    .home-surprise :global(.home-continue-arrow) {
      transition: none;
    }
    .home-today:hover,
    .home-today:hover .home-today-start,
    .home-games .card-play:hover,
    .home-games .card-play:hover .home-icon {
      translate: none;
      rotate: none;
    }
  }

  @media (min-width: 700px) {
    .home-games {
      grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
      gap: 0.85rem;
    }
  }

  /* Tablets and desktops: the daily column sits beside the exercise catalogue. The page scrolls as
     one flow instead of trapping a second scrollbar inside the side column. */
  @media (min-width: 960px) and (min-height: 560px) {
    .home-body {
      grid-template-columns: minmax(19rem, 23rem) minmax(0, 1fr);
      align-items: start;
      column-gap: clamp(1.2rem, 3vw, 2.2rem);
    }
  }

  @media (min-width: 700px) and (min-height: 560px) {
    .home-view {
      padding-inline: clamp(1.2rem, 3vw, 2.2rem);
      padding-block-start: clamp(1rem, 2.4vw, 1.8rem);
    }
  }

  /* Dark theme: keep the cover and cards warm but adapt the surfaces and outlines. */
  :global(html.dark) .home-hero {
    background:
      radial-gradient(circle at 88% 6%, color-mix(in oklch, var(--sun) 20%, transparent), transparent 38%),
      radial-gradient(circle at 6% 100%, color-mix(in oklch, var(--clay) 18%, transparent), transparent 34%),
      linear-gradient(135deg, var(--surface-2), var(--surface) 68%);
    border-color: var(--ink-deep);
    box-shadow: 5px 5px 0 var(--ink-deep);
  }
  :global(html.dark) .home-pill {
    border-color: color-mix(in oklch, var(--paper) 24%, transparent);
    background: color-mix(in oklch, var(--surface-2) 72%, transparent);
  }
  :global(html.dark) .home-pill-level {
    border-color: var(--sun);
    background: var(--sun);
    color: var(--ink);
  }
  :global(html.dark) .home-daily,
  :global(html.dark) .home-mix-card,
  :global(html.dark) .home-toolbar {
    border-color: var(--ink-deep);
    box-shadow: 4px 4px 0 var(--ink-deep);
  }
  :global(html.dark) .home-today {
    background: linear-gradient(
      135deg,
      color-mix(in oklch, var(--sun) 20%, var(--surface)),
      color-mix(in oklch, var(--sun) 8%, var(--surface))
    );
  }
  :global(html.dark) .home-today.needs-practice {
    background: linear-gradient(
      135deg,
      color-mix(in oklch, var(--sun) 28%, var(--surface)),
      color-mix(in oklch, var(--sun) 12%, var(--surface))
    );
  }
  :global(html.dark) .home-today-icon {
    border-color: var(--ink-deep);
    background: var(--surface-2);
    color: var(--sun);
    box-shadow: 2px 2px 0 var(--ink-deep);
  }
  :global(html.dark) .home-today-start {
    border-color: var(--sun);
    background: var(--sun);
    color: var(--ink);
  }
  :global(html.dark) .home-group-rule {
    background: linear-gradient(90deg, color-mix(in oklch, var(--paper) 24%, transparent), transparent);
  }
  :global(html.dark) .home-games .card-play {
    border-color: var(--ink-deep);
    box-shadow: 3px 3px 0 var(--ink-deep);
    background: linear-gradient(160deg, color-mix(in oklch, var(--skill) 18%, var(--surface)), var(--surface) 62%);
  }
  :global(html.dark) .home-games .card-play.streak-done {
    background: color-mix(in oklch, var(--go) 28%, var(--surface));
  }
  :global(html.dark) .home-games .card-play:hover {
    box-shadow: 4px 5px 0 var(--ink-deep);
  }
  :global(html.dark) .home-games .card-play:active {
    box-shadow: 1px 1px 0 var(--ink-deep);
  }
  :global(html.dark) .home-icon {
    border-color: var(--ink-deep);
    background: color-mix(in oklch, var(--skill) 26%, var(--surface-2));
    box-shadow: 2px 2px 0 var(--ink-deep);
  }
  :global(html.dark) .home-due-badge {
    background: color-mix(in oklch, var(--sun) 18%, var(--surface));
    color: #f7e2b0;
  }
  :global(html.dark) .home-surprise-icon {
    border-color: var(--ink-deep);
  }
  :global(html.dark) .home-toolbar-count {
    background: color-mix(in oklch, var(--paper) 10%, transparent);
  }
  :global(html.dark) .home-chips button {
    border-color: color-mix(in oklch, var(--paper) 24%, transparent);
    background: var(--surface-2);
  }
  :global(html.dark) .home-chips button.selected {
    border-color: var(--sun);
    background: var(--sun);
    color: var(--ink);
  }
  :global(html.dark) .home-daily-head,
  :global(html.dark) .home-daily > :global(* + *) {
    border-color: color-mix(in oklch, var(--paper) 18%, transparent);
  }
  :global(html.dark) .home-tricky-chip {
    color: #f3b2aa;
  }
</style>
