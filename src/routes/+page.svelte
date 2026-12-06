<svelte:head>
  <title>Words-SV - Learn German</title>
  <meta name="description" content="Practice German vocabulary, grammar and stories with interactive exercises." />
  <meta property="og:title" content="Words-SV - Learn German" />
  <meta property="og:description" content="Practice German vocabulary, grammar and stories with interactive exercises." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://words-sv.vercel.app/" />
  <meta property="og:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Words-SV - Learn German" />
  <meta name="twitter:description" content="Practice German vocabulary, grammar and stories with interactive exercises." />
  <meta name="twitter:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
</svelte:head>
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { m } from '#lib/paraglide/messages.js';
  import { getTextDirection } from '#lib/paraglide/runtime.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import WelcomeFlow from '#lib/app/WelcomeFlow.svelte';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import InstallAppHint from '#lib/pwa/InstallAppHint.svelte';
  import UpdateAppHint from '#lib/pwa/UpdateAppHint.svelte';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
import { haptic } from '#lib/feedback/haptics.js';
  import { playableLanguages, type Language } from '#lib/data/vocabulary.js';
  import { REPAIR_WORDS, lilithFace, lilithMood, modeDone, type StreakMode, type StreakRepair } from '#lib/streak/clientStreak.js';
  import TodayBadge from '#lib/streak/TodayBadge.svelte';
  import StreakStrip from '#lib/streak/StreakStrip.svelte';
  import MissedStreakSheet from '#lib/streak/MissedStreakSheet.svelte';
  import { readEvents } from '#lib/progress/eventLog.js';
  import { featureStats } from '#lib/progress/events.js';
  import { labelKeys, type FeatureKey } from '#lib/grammar/taxonomy.js';
  import { buildTodayPlan, estimatedMinutes, todaySession, type TodayPlan, type TodayReading } from '#lib/today/todayPlan.js';
  import { readDueVocabulary } from '#lib/vocab/spacedRepetition.js';
  import { readMissedWords } from '#lib/story/missedWords.js';
  import { dueReviewEntries } from '#lib/review/ledger.js';
  import IconSettings from '~icons/material-symbols/settings-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';
  import IconDictionary from '~icons/material-symbols/menu-book-rounded';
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
  import IconEar from '~icons/material-symbols/hearing';
  import IconEye from '~icons/material-symbols/visibility-rounded';
  import IconHand from '~icons/material-symbols/touch-app-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import PhysicsTiles from '#lib/app/PhysicsTiles.svelte';
  import { defaultAvatar } from '#lib/profile/avatar.js';
  import { CHANNELS, HOME_GROUPS, dailyMix, modesForChannel, modesForLanguage, type Channel, type HomeGroup, type HomeMode, type HomeModeId, type MixStep } from '#lib/today/homeModes.js';
  import { readContinuations } from '#lib/today/continuations.js';
  import { todayTotals, formatDurationShort } from '#lib/stats/telemetrySummary.js';
  import { visitedModes } from '#lib/today/modeVisits.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import IconTrophy from '~icons/fluent-emoji-flat/trophy';
  import type { Component } from 'svelte';

  const interfaceDirection = $derived(getTextDirection(settings.interfaceLocale));

  const ROOT_ONBOARDING_KEY = 'wordcircle-root-onboarding-v1';

  let rootOnboarding = $state(false);
  let streakTimer: number | null = null;
  let todayTime = $state({ seconds: 0, rounds: 0, correct: 0, wrong: 0 });
  let seenModes = $state<Set<string>>(new Set());
  const DAILY_GOAL_SECONDS = 5 * 60;
  const todayGoalPct = $derived(Math.min(100, Math.round((todayTime.seconds / DAILY_GOAL_SECONDS) * 100)));
  const todayAccuracy = $derived((todayTime.correct + todayTime.wrong) > 0 ? Math.round((todayTime.correct / (todayTime.correct + todayTime.wrong)) * 100) : null);
  let goalCelebrated = $state(false);
  let mixCelebrated = $state(false);
  $effect(() => {
    if (todayGoalPct < 100 || typeof localStorage === 'undefined') return;
    const key = `wordcircle-goal-celebrated-${settings.streak.dateKey || new Date().toISOString().slice(0,10)}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    goalCelebrated = true;
  });
  $effect(() => {
    if (typeof localStorage === 'undefined') return;
    if (mixDone < mix.length) return;
    const key = `wordcircle-mix-celebrated-${settings.streak.dateKey || new Date().toISOString().slice(0,10)}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    mixCelebrated = true;
  });

  const STREAK_MILESTONES = new Set([3, 7, 14, 21, 30, 50, 75, 100]);
  const streakMilestone = $derived(STREAK_MILESTONES.has(settings.streak.streakCount) ? settings.streak.streakCount : 0);
  let celebratedMilestone = $state(0);
  $effect(() => {
    if (!streakMilestone || typeof localStorage === 'undefined') return;
    const key = `wordcircle-streak-milestone-${streakMilestone}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    celebratedMilestone = streakMilestone;
  });
  const ROUND_MILESTONES = new Set([10, 25, 50]);
  const roundMilestone = $derived(ROUND_MILESTONES.has(todayTime.rounds) ? todayTime.rounds : 0);
  let celebratedRoundMilestone = $state(0);
  $effect(() => {
    if (!roundMilestone || typeof localStorage === 'undefined') return;
    const key = `wordcircle-round-milestone-${settings.streak.dateKey || new Date().toISOString().slice(0,10)}-${roundMilestone}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    celebratedRoundMilestone = roundMilestone;
  });
  // Existing users who finished the language step before names existed still get asked once.
  const needsName = $derived(!rootOnboarding && !settings.firstName);
  // Keeps the welcome flow open through its name, character and finale steps after the language.
  let pickingLook = $state(false);

  // Loose letter tiles around the cast, like on a game table: they drift, and can be flicked about.
  const FLOATING_TILES = ['W', 'O', 'R', 'T'];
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
    homeCast: m.home_cast({}, { locale: settings.interfaceLocale }),
    petLilith: m.pet_lilith({}, { locale: settings.interfaceLocale }),
    todayKicker: m.today_kicker({}, { locale: settings.interfaceLocale }),
    todayDone: m.today_done({}, { locale: settings.interfaceLocale }),
    todayStart: m.today_start({}, { locale: settings.interfaceLocale }),
    surprise: m.home_surprise({}, { locale: settings.interfaceLocale }),
    surpriseHint: m.home_surprise_hint({}, { locale: settings.interfaceLocale }),
    todaySession: (steps: number, minutes: number) => m.today_session({ steps, minutes }, { locale: settings.interfaceLocale }),
    todayDue: (count: number, minutes: number) => m.today_due({ count, minutes }, { locale: settings.interfaceLocale }),
    todayReading: (title: string, number: number) => m.today_reading({ title, number }, { locale: settings.interfaceLocale }),
    todayStreak: (count: number) => m.today_streak({ count }, { locale: settings.interfaceLocale }),
    todayMarked: (count: number) => m.today_marked({ count }, { locale: settings.interfaceLocale }),
    repeatDue: (count: number) => m.repeat_due({ count }, { locale: settings.interfaceLocale }),
    streakRepairHint: (count: number, need: number) => m.streak_repair_hint({ count, need }, { locale: settings.interfaceLocale }),
    streakRepairCta: m.streak_repair_cta({}, { locale: settings.interfaceLocale }),
    dailyChallenge: m.daily_challenge({}, { locale: settings.interfaceLocale }),
    imprint: m.legal_imprint({}, { locale: settings.interfaceLocale }),
    privacy: m.legal_privacy({}, { locale: settings.interfaceLocale }),
    terms: m.legal_terms({}, { locale: settings.interfaceLocale }),
    legal: m.legal_nav({}, { locale: settings.interfaceLocale })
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
  const modeCards = $derived<Record<HomeModeId, { icon: Component; title: string; text: string }>>({
    circle: { icon: IconCrossword, title: labels.modeCrossword, text: labels.homeCircle },
    definitions: { icon: IconFactCheck, title: labels.modeDefinitions, text: labels.homeDefinitions },
    wordle: { icon: IconSpellcheck, title: labels.modeWordle, text: labels.homeWordle },
    hangman: { icon: IconHangman, title: labels.modeHangman, text: labels.homeHangman },
    anagram: { icon: IconShuffle, title: labels.modeAnagram, text: labels.homeAnagram },
    pairs: { icon: IconGridView, title: labels.modePairs, text: labels.homePairs },
    scribble: { icon: IconBrush, title: m.mode_scribble({}, { locale: settings.interfaceLocale }), text: m.home_scribble({}, { locale: settings.interfaceLocale }) },
    taboo: { icon: IconTaboo, title: labels.modeTaboo, text: labels.homeTaboo },
    stories: { icon: IconStory, title: labels.story, text: labels.homeStory },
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
    dictionary: { icon: IconDictionary, title: m.dictionary_title({}, { locale: settings.interfaceLocale }), text: m.home_dictionary({}, { locale: settings.interfaceLocale }) },
    falseFriends: { icon: IconSwapHoriz, title: labels.grammarFalseFriends, text: labels.homeFalseFriends },
    grammarFill: { icon: IconEditNote, title: labels.grammarFill, text: labels.homeGrammar },
    grammarDetermine: { icon: IconFactCheck, title: labels.grammarDetermine, text: labels.homeDetermine },
    grammarOrder: { icon: IconSort, title: labels.grammarOrder, text: labels.homeOrder },
    grammarForms: { icon: IconForms, title: m.grammar_forms({}, { locale: settings.interfaceLocale }), text: m.home_forms({}, { locale: settings.interfaceLocale }) },
    grammarTopics: { icon: IconSchool, title: labels.grammarTopics, text: labels.homeGrammarTopics }
  });
  const groupLabels = $derived<Record<HomeGroup, string>>({ games: labels.gamesGroup, stories: labels.story, writing: labels.sentenceGroup, vocabulary: labels.vocabularyGroup, grammar: labels.grammarGroup });
  const channelLabels = $derived<Record<Channel | 'all', string>>({
    all: m.channel_all({}, { locale: settings.interfaceLocale }), hear: m.channel_hear({}, { locale: settings.interfaceLocale }),
    read: m.channel_read({}, { locale: settings.interfaceLocale }), speak: m.channel_speak({}, { locale: settings.interfaceLocale }),
    write: m.channel_write({}, { locale: settings.interfaceLocale }), words: m.channel_words({}, { locale: settings.interfaceLocale }),
    grammar: m.channel_grammar({}, { locale: settings.interfaceLocale }), play: m.channel_play({}, { locale: settings.interfaceLocale })
  });
  // The chip the learner last picked comes back on the next visit.
  const CHANNEL_KEY = 'wordcircle-home-channel-v1';
  let channel = $state<Channel | 'all'>('all');
  function chooseChannel(next: Channel | 'all') {
    channel = next;
    localStorage.setItem(CHANNEL_KEY, next);
  }
  const visibleModes = $derived(modesForChannel(channel, settings.lang));
  // With "All" the cards keep their groups; a single channel is one flat list, its main modes first.
  const cardGroups = $derived<{ group: HomeGroup | null; modes: HomeMode[] }[]>(channel === 'all'
    ? HOME_GROUPS.map((group) => ({ group, modes: visibleModes.filter((mode) => mode.group === group) })).filter((entry) => entry.modes.length > 0)
    : [{ group: null, modes: visibleModes }]);
  function dueFor(id: HomeModeId): number {
    return id === 'vocab' ? wordDue : id === 'reading' ? readingDue : id === 'grammarFill' ? grammarDue : 0;
  }
  let petting = $state(false);
  // A short tap pets her (purr + wiggle); holding her bursts hearts above her head.
  let hearts = $state(0);
  let heartsShown = $state(false);
  let heartsTimer = 0;
  let heldLong = $state(false);
  let holdTimer = 0;
  function petLilith() {
    playSoundEffect(settings.sound, 'purr');
    petting = false;
    requestAnimationFrame(() => (petting = true));
  }
  function burstHearts() {
    hearts += 1;
    heartsShown = true;
    window.clearTimeout(heartsTimer);
    heartsTimer = window.setTimeout(() => (heartsShown = false), 2200);
  }
  function pressLilith() {
    heldLong = false;
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      heldLong = true;
      burstHearts();
      haptic('win');
    }, 600);
  }
  function releaseLilith() {
    window.clearTimeout(holdTimer);
    if (!heldLong) petLilith();
    else heldLong = false;
  }
  // Keyboard taps (Enter, Space) arrive as clicks without pointer events.
  function clickLilith(event: MouseEvent) {
    if (event.detail === 0) petLilith();
  }
  let todayPlan = $state<TodayPlan | null>(null);
  let repairOffer = $state<StreakRepair | null>(null);
  const lilith = $derived(lilithMood(settings.streak, repairOffer));
  let wordDue = $state(0);
  let grammarDue = $state(0);
  let readingDue = $state(0);
  let missedPreview = $state<string[]>([]);
  // Today's mix: one step each for ear, eye and hand (today/homeModes.ts).
  const mixIcons: Record<MixStep, Component> = { hear: IconEar, see: IconEye, do: IconHand };
  const mixLabels = $derived<Record<MixStep, string>>({ hear: m.mix_hear({}, { locale: settings.interfaceLocale }), see: m.mix_see({}, { locale: settings.interfaceLocale }), do: m.mix_do({}, { locale: settings.interfaceLocale }) });
  const mix = $derived(dailyMix({ language: settings.lang, dateKey: settings.streak.dateKey, style: settings.learningStyle, dueWords: wordDue, isDone: (mode) => modeDone(settings.streak, mode) }));
  const mixDone = $derived(mix.filter((entry) => entry.done).length);
  // The card's one action: the ready-made round, then whatever the daily mix still leaves open.
  const session = $derived(todaySession(todayPlan ?? { kind: 'done', href: '/progress', count: 0 }, mix.map((entry) => ({ href: entry.mode.href, done: entry.done }))));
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
    wordDue = readDueVocabulary(settings.lang, settings.vocabularyLevel);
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
      weakFeature
    });
    // Saved rounds from the games that keep their place: crossword, Wordle, Hangman, speaking and
    // listening. Reading and stories are added below because their details need the story catalog.
    const savedRounds = readContinuations({
      language: settings.lang,
      level: settings.vocabularyLevel,
      includeLowerVocabulary: settings.includeLowerVocabulary,
      read: (key) => { try { return localStorage.getItem(key); } catch { return null; } }
    });
    const next: HomeContinue[] = savedRounds.map((round) => ({
      href: round.href,
      label: labels.continueRound(modeCards[round.id].title),
      detail: round.detail
    }));
    // When the Today card already points into the text, a second link would only repeat it.
    if (reading && todayPlan.kind !== 'reading') {
      next.push({
        href: `/reading?text=${encodeURIComponent(reading.id)}`,
        label: labels.homeContinueReading(reading.title),
        detail: `${num(reading.answered)}/${num(reading.total)}`
      });
    }
    const story = storyToday();
    if (story) {
      next.push({ href: '/stories', label: labels.homeContinueStory(story.title), detail: `${num(story.revealed)}/${num(story.total)}` });
    }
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
      if (!parsed || parsed.fingerprint !== fingerprint || !parsed.story || !Array.isArray(parsed.story.beats)) return null;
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
      const parsed = JSON.parse(localStorage.getItem('wordcircle-reading-progress-v1') ?? 'null') as { fingerprint?: string; id?: string; solved?: Record<string, Record<number, true>> } | null;
      if (!parsed || parsed.fingerprint !== fingerprint || typeof parsed.id !== 'string') return null;
      if (!readingCatalog) {
        if (!catalogLoading) {
          catalogLoading = true;
          void import('#lib/story/storyPacks.svelte.js').then(async (module) => {
            await module.ensureStoryPacks(settings.lang, settings.vocabularyLevel, settings.includeLowerVocabulary);
            readingCatalog = module.readingCatalog;
            refreshToday();
          });
        }
        return null;
      }
      const item = readingCatalog(settings.lang, settings.vocabularyLevel, settings.includeLowerVocabulary, settings.firstName || 'du').find((entry) => entry.id === parsed.id);
      if (!item || item.questions.length === 0) return null;
      const solved = parsed.solved?.[item.id] ?? {};
      const answered = item.questions.filter((_, index) => solved[index]).length;
      return answered < item.questions.length ? { id: item.id, title: item.title, answered, total: item.questions.length } : null;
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
      const messages = m as unknown as Record<string, ((inputs: object, options: { locale: string }) => string) | undefined>;
      const name = [messages[keys.category], messages[keys.value]].map((message) => message?.({}, { locale: settings.interfaceLocale })).filter(Boolean).join(' · ');
      return m.today_feature({ feature: name || plan.feature }, { locale: settings.interfaceLocale });
    }
    return labels.todayDone;
  }

  function refreshTodayStats() {
    todayTime = todayTotals();
    // Seed visits on first run so existing users don't see every card as "New".
    const seen = visitedModes();
    if (seen.size === 0 && typeof localStorage !== 'undefined') {
      const seeded = new Set<string>();
      for (const mode of modesForLanguage(settings.lang)) {
        if (mode.streak && modeDone(settings.streak, mode.streak)) seeded.add(mode.id);
      }
      // If user has any progress, mark those as seen and mark home as initialized.
      if (seeded.size > 0) {
        localStorage.setItem('wordcircle-mode-visits-v1', JSON.stringify([...seeded, '__init__']));
        seenModes = new Set(seeded);
        return;
      }
    }
    seen.delete('__init__');
    seenModes = seen;
  }

  onMount(() => {
    if (!settings.hasStoredInterfaceLocale()) settings.applyPreferredInterfaceLocale();
    const storedChannel = localStorage.getItem(CHANNEL_KEY);
    if (storedChannel === 'all' || (CHANNELS as readonly string[]).includes(storedChannel ?? '')) channel = storedChannel as Channel | 'all';
    if (localStorage.getItem(ROOT_ONBOARDING_KEY) !== 'complete') rootOnboarding = true;
    // Learners without a name go through the rest of the welcome flow, finale included.
    pickingLook = rootOnboarding || !settings.firstName;
    void settings.refreshStreak().then(refreshToday);
    loadWeakFeature();
    refreshTodayStats();
    streakTimer = window.setInterval(() => { void settings.refreshStreak().then(refreshToday); refreshTodayStats(); }, 30_000);
    return () => {
      if (streakTimer !== null) window.clearInterval(streakTimer);
    };
  });
</script>

<section class="home-view" class:welcoming={rootOnboarding || needsName || pickingLook} dir={interfaceDirection} lang={settings.interfaceLocale} aria-label={labels.homeTitle}>
  {#if rootOnboarding || needsName || pickingLook}
    <WelcomeFlow start={rootOnboarding ? 'hello' : 'name'} onlanguage={chooseLearningLanguage} onfinish={finishWelcome} />
  {:else}
    <!-- Side and main are invisible wrappers on phones (display: contents); a landscape tablet turns
         them into a sticky left column (cast, daily card, mix) beside the exercise cards. -->
    <div class="home-side">
    <UpdateAppHint />
    <InstallAppHint />
    <header class="home-header">
      <PhysicsTiles letters={FLOATING_TILES} />
      <div class="home-hello">
        <a class="home-me" href="/progress" aria-label={m.stats_title({}, { locale: settings.interfaceLocale })}><StoryCharacter id="kumar" avatar={settings.avatar ?? defaultAvatar} mood="happy" /></a>
        <div class="home-hello-text">
          <h1 class="home-title">{m.home_greeting({ name: settings.firstName }, { locale: settings.interfaceLocale })}</h1>
          <span class="home-cast-note">{labels.homeCast}</span>
        </div>
      </div>
      <div class="home-family"><span class="home-family-people" aria-hidden="true"><StoryCharacter id="mia" /><StoryCharacter id="tom" /></span><button type="button" class="home-lilith-pet" class:petting onpointerdown={pressLilith} onpointerup={releaseLilith} onpointerleave={() => window.clearTimeout(holdTimer)} onpointercancel={() => window.clearTimeout(holdTimer)} onclick={clickLilith} onanimationend={() => (petting = false)} aria-label={labels.petLilith}><span class="home-lilith" class:loving={lilith === 'loving'}><StoryCharacter id="lilith" mood={petting && lilith !== 'loving' ? 'happy' : lilithFace(lilith)} purring={petting} />{#if lilith === 'loving'}<span class="home-lilith-hearts" aria-hidden="true"><span>♥</span><span>♥</span></span>{/if}{#if heartsShown}{#key hearts}<span class="home-lilith-burst" aria-hidden="true"><b>♥</b><b>♥</b><b>♥</b></span>{/key}{/if}</span></button></div>
    </header>
    <!-- One daily card: the streak, the next best step and what is waiting to be continued. -->
    <MissedStreakSheet repair={repairOffer} />
    <section class="panel-play home-daily" aria-label={labels.dailyChallenge}>
      {#if celebratedMilestone > 0}
        <ConfettiBurst active={true} />
        <p class="home-milestone pop-in" role="status" aria-live="polite"><span class="home-milestone-badge" aria-hidden="true"><IconTrophy class="home-milestone-icon" /></span>{m.home_streak_milestone({ count: num(celebratedMilestone) }, { locale: settings.interfaceLocale })}</p>
      {/if}
      <StreakStrip />
      <div class="home-goal" aria-live="polite">
        <ConfettiBurst active={goalCelebrated} />
        {#if celebratedRoundMilestone > 0}
          <ConfettiBurst active={true} />
          <p class="home-round-milestone pop-in" role="status" aria-live="polite">🎉 {m.home_round_milestone({ count: num(celebratedRoundMilestone) }, { locale: settings.interfaceLocale })}</p>
        {/if}
        <div class="home-goal-row">
          <p class="home-today-stats">{todayTime.rounds > 0 || todayTime.seconds > 0 ? m.home_today_stats({ time: formatDurationShort(todayTime.seconds), rounds: num(todayTime.rounds) }, { locale: settings.interfaceLocale }) : m.home_today_stats_empty({}, { locale: settings.interfaceLocale })}</p>
          <span class="home-goal-meta">
            {#if todayAccuracy !== null}<span class="home-accuracy" class:good={todayAccuracy >= 80}>{m.home_today_accuracy({ percent: num(todayAccuracy) }, { locale: settings.interfaceLocale })}</span>{/if}
            <span class="home-goal-label" class:done={todayGoalPct>=100}>{todayGoalPct >= 100 ? m.home_goal_done({}, { locale: settings.interfaceLocale }) : m.home_goal_progress({ minutes: num(Math.floor(todayTime.seconds / 60)), goal: num(5) }, { locale: settings.interfaceLocale })}</span>
          </span>
        </div>
        <div class="home-goal-track" role="progressbar" aria-valuenow={todayGoalPct} aria-valuemin={0} aria-valuemax={100} aria-label={m.home_goal_progress({ minutes: num(Math.floor(todayTime.seconds / 60)), goal: num(5) }, { locale: settings.interfaceLocale })}>
          <div class="home-goal-fill" class:done={todayGoalPct >= 100} style={`width:${todayGoalPct}%`}></div>
        </div>
      </div>
      {#if repairOffer}
        <div class="home-daily-row home-repair">
          <p>{labels.streakRepairHint(repairOffer.streakCount, REPAIR_WORDS)}</p>
          <a class="btn-play btn-play-ink btn-play-sm" href="/vocab?repair=1">{labels.streakRepairCta}</a>
        </div>
      {/if}
      {#if (wordDue + grammarDue) > 0}
        <a class="home-daily-row home-continue home-due" href={grammarDue > wordDue ? '/grammar' : '/vocab'}>
          <span class="home-continue-label">{m.home_due_review({ count: num(wordDue + grammarDue) }, { locale: settings.interfaceLocale })}</span>
          <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
        </a>
      {/if}
      {#if missedPreview.length > 0}
        <a class="home-daily-row home-tricky" href="/stories">
          <span class="home-tricky-copy">
            <span class="home-continue-label">{m.home_tricky_words({}, { locale: settings.interfaceLocale })}</span>
            <span class="home-tricky-chips">{#each missedPreview as word (word)}<span class="home-tricky-chip">{word}</span>{/each}</span>
          </span>
          <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
        </a>
      {/if}
      {#if todayPlan}
        <a class="home-daily-row home-today" class:needs-practice={todayTime.seconds === 0 && todayTime.rounds === 0} href={session.href}>
          <span class="home-today-icon" aria-hidden="true"><IconExplore /></span>
          <span class="home-today-copy">
            <small>{labels.todayKicker}</small>
            <strong>{todayTitle(todayPlan)}</strong>
            <span class="home-today-session">{labels.todaySession(session.steps, session.minutes)}</span>
          </span>
          <span class="home-today-start">{labels.todayStart}<IconChevronRight aria-hidden="true" class="rtl:rotate-180" /></span>
        </a>
      {/if}
      {#each homeContinue as item (item.href)}
        <a class="home-daily-row home-continue" href={item.href}>
          <span class="home-continue-label">{item.label}</span>
          <span class="home-continue-detail">{item.detail}</span>
          <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
        </a>
      {/each}
      <button type="button" class="home-daily-row home-surprise" onclick={surpriseMe}>
        <span class="home-surprise-icon" aria-hidden="true"><IconShuffle /></span>
        <span class="home-surprise-copy">
          <strong>{labels.surprise}</strong>
          <small>{labels.surpriseHint}</small>
        </span>
        <IconChevronRight class="home-continue-arrow rtl:rotate-180" aria-hidden="true" />
      </button>
    </section>
    <!-- Today's mix: three short steps that reach the ear, the eye and the hand. -->
    <section class="home-mix" aria-labelledby="home-mix-title">
      <ConfettiBurst active={mixCelebrated} />
      <header><h2 id="home-mix-title">{m.mix_title({}, { locale: settings.interfaceLocale })}</h2><span class="home-mix-count" class:complete={mixDone === mix.length}>{m.mix_progress({ done: num(mixDone), total: num(mix.length) }, { locale: settings.interfaceLocale })}</span></header>
      <ol>
        {#each mix as entry (entry.step)}
          {@const StepIcon = mixIcons[entry.step]}
          <li>
            <a class="home-mix-step" class:done={entry.done} href={entry.mode.href} style={`--skill:var(--skill-${entry.mode.channels[0]})`}>
              <span class="home-mix-icon" aria-hidden="true">{#if entry.done}<IconCheck />{:else}<StepIcon />{/if}</span>
              <small>{mixLabels[entry.step]}</small>
              <strong>{modeCards[entry.mode.id].title}</strong>
            </a>
          </li>
        {/each}
      </ol>
      {#if mixDone === mix.length}<p>{m.mix_done({}, { locale: settings.interfaceLocale })}</p>{:else if mixDone === 0}<p>{m.mix_hint({}, { locale: settings.interfaceLocale })}</p>{/if}
    </section>
    </div>
    <div class="home-main">
    <div class="home-chips" role="radiogroup" aria-label={m.channel_filter({}, { locale: settings.interfaceLocale })}>
      {#each ['all', ...CHANNELS] as const as option (option)}
        <button type="button" role="radio" aria-checked={channel === option} class:selected={channel === option} style={option === 'all' ? '' : `--skill:var(--skill-${option})`} onclick={() => chooseChannel(option)}>{#if option !== 'all'}<i aria-hidden="true"></i>{/if}{channelLabels[option]}</button>
      {/each}
    </div>
    {#each cardGroups as entry (entry.group ?? channel)}
      {#if entry.group}<h2 class="home-group-heading">{groupLabels[entry.group]}</h2>{/if}
      <div class="home-games">
        {#each entry.modes as mode (mode.id)}
          {@const card = modeCards[mode.id]}
          {@const CardIcon = card.icon}
          {@const done = mode.streak ? modeDone(settings.streak, mode.streak) : false}
          {@const due = dueFor(mode.id)}
          {@const isNew = seenModes.size > 0 && !seenModes.has(mode.id)}
          <a class="card-play" class:streak-done={done} href={mode.href} style={`--skill:var(--skill-${mode.channels[0]})`}>
            {#if isNew}<span class="home-new-badge"><span>{m.home_new_mode({}, { locale: settings.interfaceLocale })}</span></span>{/if}
            <span class="home-icon" aria-hidden="true"><CardIcon /></span>
            <h3>{card.title}</h3>
            <p>{card.text}</p>
            {#if due > 0}<span class="home-due-badge">{labels.repeatDue(due)}</span>{/if}
            <TodayBadge {done} label={labels.streakModeDone} />
          </a>
        {/each}
      </div>
    {/each}
    <nav class="home-legal" aria-label={labels.legal}><a href="/impressum">{labels.imprint}</a><a href="/datenschutz">{labels.privacy}</a><a href="/bedingungen">{labels.terms}</a><a href="/credits">{m.legal_credits({}, { locale: settings.interfaceLocale })}</a></nav>
    </div>
  {/if}
</section>

<style>
  .home-view { flex:1 1 auto;min-height:0;display:grid;grid-auto-rows:max-content;align-content:start;gap:1.5rem;padding:clamp(2rem,7vh,3.4rem) clamp(1rem,4.4vw,1.4rem) 1.8rem;overflow-x:hidden;overflow-y:auto;font-family:var(--font-body); }
  /* the welcome card sits in the middle of the screen instead of hanging at the top */
  .home-view.welcoming { align-content:safe center; }
  .home-side,.home-main { display:contents; }

  /* Header: the learner's own face and greeting on one side, the cast under their arch on the other. */
  .home-header { position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:.6rem;min-height:6.4rem;margin-bottom:.3rem; }
  /* The loose tiles keep to the cast's side, clear of the greeting. */
  .home-header > :global(.physics-tiles) { z-index:0;inset-inline-start:46%;inset-block-start:-1.2rem; }
  .home-hello,.home-family { position:relative;z-index:1; }
  .home-hello { display:grid;gap:.45rem;min-width:0;padding-bottom:.35rem; }
  .home-me { display:block;width:2.9rem;height:2.9rem;overflow:hidden;border:2px solid var(--ink);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--sun-soft);box-shadow:2px 2px 0 var(--ink);transition:translate var(--dur-move) var(--ease-spring),box-shadow var(--dur-move) var(--ease-spring), transform .2s ease; will-change: transform; }
  .home-me :global(.story-character) { width:100%;height:118%;margin-top:6%; }
  .home-me:active { translate:2px 2px;box-shadow:0 0 0 var(--ink); }
  .home-me:hover { transform: translateY(-2px) scale(1.05); }
  .home-me:focus-visible { outline:3px dashed var(--sun);outline-offset:3px; }
  .home-title { margin:0;color:var(--text);font-family:var(--font-display);font-size:clamp(1.75rem,8vw,2.4rem);font-weight:400;letter-spacing:-.03em;line-height:1;overflow-wrap:anywhere;animation:home-rise var(--dur-show) var(--ease-spring) both; }
  .home-cast-note { color:var(--text-soft);font-size:var(--text-xs);font-weight:700;line-height:1.3; }
  @keyframes home-rise { from { opacity:0;translate:0 .6rem; } }

  .home-family { flex:none;display:flex;align-items:flex-end;height:5.6rem; }
  .home-family-people { display:flex;align-items:flex-end;height:100%;padding:.5rem .8rem 0 .5rem;border:2px solid var(--ink);border-bottom-width:0;border-radius:3rem 3rem .4rem .4rem;background:radial-gradient(circle at 50% 85%,var(--sun-soft),color-mix(in oklch,var(--sun-soft) 45%,var(--paper)) 70%);overflow:hidden; }
  .home-family-people :global(.story-character) { width:3.5rem;height:4.8rem;transform-origin:50% 100%;animation:home-hop 9s ease-in-out infinite; transition: transform .25s ease; }
  .home-family-people :global(.story-character + .story-character) { margin-inline-start:-.85rem;animation-delay:1.3s; }
  .home-family-people:hover :global(.story-character) { transform: rotate(-4deg) translateY(-2px); }
  .home-family::after { content:'';position:absolute;inset:auto -.5rem 0;height:2px;border-radius:2px;background:var(--ink); }
  @keyframes home-hop { 0%,88%,100% { translate:0 0;scale:1; } 91% { translate:0 0;scale:1.06 .94; } 94% { translate:0 -.6rem;scale:.97 1.04; } 97% { translate:0 0;scale:1.03 .97; } }
  .home-lilith { position:relative;display:block;width:3.9rem;height:4.9rem;transform-origin:50% 100%;animation:lilith-breathe 4.5s ease-in-out infinite; }.home-lilith :global(.story-character) { width:100%;height:100%; }
  .home-lilith-hearts { position:absolute;inset:-.4rem 0 auto;display:flex;justify-content:center;gap:.15rem;color:#d9546a;font-size:.9rem;line-height:1;pointer-events:none; }
  .home-lilith-hearts span { display:block;animation:lilith-heart 2s ease-in-out infinite; }
  .home-lilith-hearts span:last-child { margin-top:.35rem;font-size:.7rem;animation-delay:.7s; }
  /* A hold bursts hearts once above her head, like the story's petting. */
  .home-lilith-burst { position:absolute;inset:-.6rem 0 auto;display:flex;justify-content:center;gap:.18rem;color:#d9546a;pointer-events:none; }
  .home-lilith-burst b { font-size:.95rem;line-height:1;animation:home-burst 1.6s ease-out forwards; }
  .home-lilith-burst b:nth-child(2) { margin-top:.35rem;font-size:.78rem;animation-delay:.12s; }
  .home-lilith-burst b:nth-child(3) { margin-top:.7rem;font-size:.62rem;animation-delay:.24s; }
  @keyframes home-burst { 0% { opacity:0;translate:0 .2rem;scale:.6; } 25% { opacity:1; } 100% { opacity:0;translate:0 -1.1rem;scale:1.15; } }
  @keyframes lilith-heart { 0% { opacity:0;translate:0 .3rem;scale:.7; } 35% { opacity:1; } 100% { opacity:0;translate:0 -1rem;scale:1; } }
  .home-lilith-pet { display:block;margin-inline-start:-1.25rem;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transform-origin:50% 100%; }
  .home-lilith-pet:focus-visible { outline:3px dashed var(--sun);outline-offset:2px;border-radius:1rem; }
  .home-lilith-pet.petting { animation:lilith-wiggle .9s var(--ease-spring); }
  @media (hover:hover) { .home-lilith-pet:hover:not(.petting) { animation: lilith-wiggle .6s ease; } }
  @keyframes lilith-wiggle { 0%,100% { rotate:0deg; } 20% { rotate:-4deg; } 45% { rotate:3deg; } 70% { rotate:-1.5deg; } }
  @keyframes lilith-breathe { 0%,100% { scale:1; } 50% { scale:1.018 1.012; } }

  /* overflow clips the row backgrounds to the rounded corners; min-height keeps the scrolling grid from squeezing the card */
  .home-daily { position:relative;z-index:1;display:grid;min-height:min-content;overflow:hidden; }
  .home-today-stats { margin:0; color:var(--text-soft); font-size:var(--text-xs); font-weight:800; }
  .home-milestone, .home-round-milestone { margin:0; display:flex; align-items:center; gap:.5rem; padding:.7rem .9rem; background:linear-gradient(90deg,rgba(251,191,36,.22),rgba(94,196,131,.12)); color:#7a4b00; font-size:var(--text-sm); font-weight:900; border-bottom:1.5px solid rgba(217,119,6,.18); }
  :global(html.dark) .home-milestone, :global(html.dark) .home-round-milestone { color:#fcd34d; background:linear-gradient(90deg,rgba(251,191,36,.12),rgba(94,196,131,.08)); }
  .home-milestone :global(.home-milestone-icon) { width:1.3rem; height:1.3rem; flex:none; animation:milestone-bounce .7s cubic-bezier(.34,1.56,.64,1) both; }
  .home-milestone-badge { display:grid; place-items:center; flex:none; }
  @keyframes milestone-bounce { 0%{transform:scale(.4) rotate(-10deg);opacity:0} 60%{transform:scale(1.15) rotate(6deg)} 100%{transform:scale(1) rotate(0);opacity:1} }
  @keyframes homeMilestoneWiggle { 0%,100%{ transform: rotate(0) scale(1); } 25%{ transform: rotate(-8deg) scale(1.1); } 75%{ transform: rotate(8deg) scale(1.1); } }
  @media (prefers-reduced-motion:reduce) { .home-milestone :global(.home-milestone-icon) { animation:none; } .home-milestone:hover .home-milestone-badge{ animation:none; } .home-mix-step:hover,.home-mix-step:active{ transform:none; } .home-mix-step:hover .home-mix-icon{ transform:none; } }
  .home-goal { padding:.55rem .85rem 0; display:grid; gap:.35rem; }
  .home-goal-row { display:flex; align-items:baseline; justify-content:space-between; gap:.5rem; flex-wrap:wrap; }
  .home-goal-meta { display:inline-flex; align-items:center; gap:.45rem; flex-wrap:wrap; justify-content:flex-end; }
  .home-accuracy { padding:.12rem .45rem; border-radius:999px; background:rgba(19,92,64,.08); color:var(--text-soft); font-size:var(--text-xs); font-weight:900; animation: homeBadgePop .35s cubic-bezier(.2,1.4,.4,1); transition: background-color .2s ease, color .2s ease, transform .2s ease; }
  .home-accuracy.good { background:rgba(94,196,131,.16); color:#1f7a4a; animation: homeBadgePop .35s cubic-bezier(.2,1.4,.4,1), homeGoodPulse 2.4s ease-in-out 1s infinite; }
  .home-accuracy:not(.good):hover { transform: scale(1.08); }
  @keyframes homeBadgePop { from { transform:scale(.75); opacity:0; } to { transform:scale(1); opacity:1; } }
  @keyframes homeGoodPulse { 0%,100%{ transform:scale(1); } 50%{ transform:scale(1.06); } }
  @media (prefers-reduced-motion:reduce){ .home-accuracy{ animation:none; } .home-accuracy:hover{ transform:none; } }
  :global(html.dark) .home-accuracy { background:rgba(124,202,164,.1); }
  :global(html.dark) .home-accuracy.good { color:#9be3b8; }
  .home-goal-label { color:var(--color-accent); font-size:var(--text-xs); font-weight:900; transition: transform .2s ease; }
  .home-goal-label.done { animation: goalLabelBounce .6s cubic-bezier(.2,1.4,.4,1), goalDoneGlow 2.5s ease-in-out .7s infinite; }
  .home-goal-label:hover:not(.done) { transform: scale(1.05); }
  @keyframes goalLabelBounce { 0%,100%{ transform:translateY(0); } 40%{ transform:translateY(-2px) scale(1.05); } }
  @keyframes goalDoneGlow { 0%,100%{ text-shadow: 0 0 0 rgba(240,195,106,0); } 50%{ text-shadow: 0 0 8px rgba(240,195,106,.6); } }
  @media (prefers-reduced-motion:reduce){ .home-goal-label.done{ animation:none; } .home-goal-label:hover:not(.done){ transform:none; } }
  .home-goal-track { height:.55rem; border-radius:999px; background:rgba(19,92,64,.1); overflow:hidden; border:1.5px solid rgba(19,92,64,.12); }
  :global(html.dark) .home-goal-track { background:rgba(124,202,164,.1); border-color:rgba(124,202,164,.18); }
  .home-goal-fill { height:100%; border-radius:999px; background:linear-gradient(90deg,#2f8f5b,#7ed9a3); transition:width .5s cubic-bezier(.34,1.2,.64,1); min-width:0; }
  .home-goal-fill.done { background:linear-gradient(90deg,#2f8f5b,#f0c36a,#7ed9a3); background-size:200% 100%; animation:goal-shimmer 1.6s ease-in-out infinite; box-shadow:0 0 0 2px rgba(240,195,106,.18); }
  @keyframes goal-shimmer { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
  @media (prefers-reduced-motion:reduce) { .home-goal-fill { transition:none; } .home-goal-fill.done { animation:none; } }
  .home-daily > :global(* + *) { border-top:1.5px dashed var(--line-soft); }
  .home-daily-row { color:inherit;text-decoration:none; }
  .home-daily-row:focus-visible { outline:3px dashed var(--sun);outline-offset:-3px; }
  .home-repair { display:grid;justify-items:center;gap:.4rem;padding:.7rem .9rem;background:#fff4d9;text-align:center; }
  .home-repair p { margin:0;color:var(--ink);font-size:var(--text-xs);font-weight:800;line-height:1.4; }
  .home-today { display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.7rem;padding:.75rem .9rem;background:var(--sun-soft); transition: transform .2s ease, box-shadow .2s ease; will-change: transform; }
  .home-today.needs-practice { animation: todayNeedsPulse 2.5s ease-in-out infinite; }
  @keyframes todayNeedsPulse { 0%,100%{ box-shadow: 0 0 0 0 rgba(230,165,39,0); } 50%{ box-shadow: 0 0 0 6px rgba(230,165,39,.25); } }
  @media (prefers-reduced-motion:reduce){ .home-today.needs-practice{ animation:none; } }
  .home-today:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(230,165,39,.18); }
  .home-today:active { transform: translateY(0) scale(0.995); }
  @media (prefers-reduced-motion:reduce){ .home-today{ transition:none; } .home-today:hover{ transform:none; box-shadow:none; } .home-today:hover .home-today-start{ transform:none; filter:none; animation:none; } }
  .home-today-icon { display:grid;place-items:center;width:2.4rem;height:2.4rem;flex:none;border:2px solid var(--ink);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:var(--paper);color:var(--clay);animation:home-today-glow 2.8s ease-in-out infinite, homeIconBob 3s ease-in-out infinite; will-change: transform; }
  .home-today.needs-practice .home-today-icon { animation:home-today-glow 2.8s ease-in-out infinite, homeIconHeartbeat 1.8s ease-in-out infinite; }
  @media (hover:hover){ .home-today.needs-practice:hover{ animation:none; } }
  @keyframes homeIconHeartbeat { 0%,100%{ transform: scale(1); } 14%{ transform: scale(1.12); } 28%{ transform: scale(1); } 42%{ transform: scale(1.08); } 56%{ transform: scale(1); } }
  .home-today-icon :global(svg) { width:1.3rem;height:1.3rem; }
  @keyframes home-today-glow { 0%,100% { box-shadow:0 0 0 0 rgba(230,165,39,0); } 50% { box-shadow:0 0 0 .35rem rgba(230,165,39,.35); } }
  @keyframes homeIconBob { 0%,100%{ transform:translateY(0); } 50%{ transform:translateY(-3px); } }
  .home-today-copy { display:grid;gap:.1rem;min-width:0; }
  .home-today-copy small { color:var(--clay);font-size:.6875rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase; }
  .home-today-copy strong { color:var(--ink);font-size:var(--text-sm);font-weight:800;line-height:1.3; transition: transform .2s ease; }
  .home-today-session { color:var(--text-soft);font-size:.8rem;font-weight:700;line-height:1.35; }
  .home-today-start { display:inline-flex;align-items:center;gap:.1rem;flex:none;padding:.35rem .45rem .35rem .7rem;border:2px solid var(--ink);border-radius:999px;background:var(--ink);color:var(--paper);font-size:var(--text-xs);font-weight:900;white-space:nowrap; transition: transform .2s ease, filter .2s ease; will-change: transform; }
  .home-today:hover .home-today-start { transform: scale(1.06); filter: brightness(1.1); animation: startBtnBounce .5s ease; }
  @keyframes startBtnBounce { 0%,100%{ transform: scale(1.06); } 50%{ transform: scale(1.12); } }
  .home-today-start :global(svg) { width:1rem;height:1rem;animation:home-nudge 1.6s ease-in-out infinite; }
  @keyframes home-nudge { 0%,100% { translate:0 0; } 50% { translate:.2rem 0; } }
  :global([dir='rtl']) .home-today-start :global(svg) { animation-name:home-nudge-rtl; }
  @keyframes home-nudge-rtl { 0%,100% { translate:0 0; } 50% { translate:-.2rem 0; } }
  .home-continue { display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:.55rem;padding:.65rem .9rem; transition: transform .2s ease, background .2s ease; }
  @media (hover:hover) { .home-continue:hover { background:color-mix(in oklch,var(--sun) 14%,transparent); transform: translateX(2px); } .home-continue:hover .home-continue-label { color: var(--color-accent); } .home-continue:hover :global(.home-continue-arrow) { transform: translateX(4px); } .home-continue:hover .home-continue-detail { transform: scale(1.08); } .home-today:hover { background:color-mix(in oklch,var(--sun-soft) 80%,var(--sun)); } .home-today:hover .home-today-copy strong { transform: scale(1.03); } }
  .home-due { transition: background .2s ease, transform .2s ease; }
  .home-due .home-continue-label { color: #b45309; }
  .home-due:hover { background: rgba(217,84,106,.06); transform: translateY(-2px); }
  :global(html.dark) .home-due .home-continue-label { color: #fbbf24; }
  :global(html.dark) .home-due:hover { background: rgba(240,138,128,.08); }
  .home-tricky { gap:.6rem; transition: background .2s ease; }
  .home-tricky:hover { background: rgba(217,84,106,.05); }
  :global(html.dark) .home-tricky:hover { background: rgba(240,138,128,.08); }
  .home-tricky-copy { display:grid; gap:.3rem; min-width:0; }
  .home-tricky-chips { display:flex; flex-wrap:wrap; gap:.3rem; }
  .home-tricky-chip { padding:.12rem .45rem; border-radius:999px; background:rgba(217,84,106,.1); color:#a23a4c; font-size:var(--text-xs); font-weight:800; transition: transform .2s cubic-bezier(.2,1.4,.4,1); will-change: transform; }
  .home-tricky-chip:hover { transform: scale(1.08); }
  @media (prefers-reduced-motion:reduce){ .home-tricky-chip:hover{ transform:none; } }
  :global(html.dark) .home-tricky-chip { background:rgba(240,138,128,.14); color:#f3b2aa; }
  .home-continue-label { overflow:hidden;color:var(--text);font-size:var(--text-xs);font-weight:800;line-height:1.3;text-overflow:ellipsis;white-space:nowrap; transition: color .2s ease; }
  .home-continue-detail { color:var(--text-soft);font-size:var(--text-xs);font-weight:900;font-variant-numeric:tabular-nums; transition: transform .2s ease; will-change: transform; }
  .home-continue :global(.home-continue-arrow), .home-surprise :global(.home-continue-arrow) { width:1.1rem;height:1.1rem;color:var(--clay); transition: transform .2s ease; }
  .home-surprise { display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.7rem;padding:.65rem .9rem;border:0;background:transparent;width:100%;cursor:pointer;text-align:start;font:inherit;color:inherit; -webkit-tap-highlight-color:transparent; }
  .home-surprise-icon { display:grid;place-items:center;width:2.2rem;height:2.2rem;flex:none;border:2px solid var(--ink);border-radius:50% 46% 52% 48% / 48% 52% 46% 50%;background:color-mix(in oklch,var(--sun) 28%,var(--paper));color:var(--ink);transition:transform var(--dur-move) var(--ease-spring); will-change: transform; }
  .home-surprise-icon :global(svg) { width:1.2rem;height:1.2rem; }
  .home-surprise-copy { display:grid;gap:.05rem;min-width:0; }
  .home-surprise-copy strong { color:var(--ink);font-size:var(--text-sm);font-weight:800;line-height:1.3; transition: color .2s ease; }
  .home-surprise-copy small { color:var(--text-soft);font-size:.8rem;font-weight:700;line-height:1.35; }
  @media (hover:hover) { .home-surprise:hover { background:color-mix(in oklch,var(--sun) 14%,transparent); } .home-surprise:hover .home-surprise-icon { animation: homeSurpriseWiggle .5s ease both; } .home-surprise:hover .home-surprise-copy strong { color: var(--color-accent); } }
  @keyframes homeSurpriseWiggle { 0%{ transform:rotate(0deg) scale(1); } 25%{ transform:rotate(-30deg) scale(1.08); } 55%{ transform:rotate(-10deg) scale(1.05); } 80%{ transform:rotate(-24deg) scale(1.06); } 100%{ transform:rotate(-18deg) scale(1.06); } }
  .home-surprise:active .home-surprise-icon { animation:none; transform:rotate(18deg) scale(.96); }

  /* Today's mix */
  .home-mix { display:grid;gap:.5rem; position:relative; }
  .home-mix header { display:flex;align-items:baseline;justify-content:space-between;gap:.6rem; }
  .home-mix h2,.home-group-heading { margin:0;color:var(--clay);font-size:var(--text-xs);font-weight:900;letter-spacing:.12em;text-transform:uppercase; }
  .home-mix-count { color:var(--text-soft);font-size:var(--text-xs);font-weight:900;font-variant-numeric:tabular-nums; transition: transform .2s ease, color .2s ease; }
  .home-mix-count.complete { color:var(--go); animation: mixCountPop .5s cubic-bezier(.2,1.4,.4,1); }
  .home-mix-count:hover { transform: scale(1.1); }
  @keyframes mixCountPop { 0%{ transform:scale(.85) rotate(-3deg); } 40%{ transform:scale(1.2) rotate(2deg); } 70%{ transform:scale(0.98) rotate(-1deg); } 100%{ transform:scale(1) rotate(0deg); } }
  @media (prefers-reduced-motion:reduce){ .home-mix-count.complete{ animation:none; } .home-mix-count:hover{ transform:none; } }
  .home-mix ol { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin:0;padding:0;list-style:none; }
  .home-mix-step { position:relative;display:grid;justify-items:center;gap:.15rem;height:100%;padding:.7rem .35rem .6rem;border:2px solid var(--ink);border-radius:16px 11px 15px 12px / 12px 15px 11px 16px;background:color-mix(in oklch,var(--skill) 14%,var(--surface));box-shadow:3px 3px 0 var(--ink);color:var(--text);text-align:center;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:translate var(--dur-move) var(--ease-spring),box-shadow var(--dur-move) var(--ease-spring),transform .2s ease, background-color .3s ease; will-change: transform, box-shadow; }
  .home-mix-step:hover { transform: translateY(-2px); box-shadow: 4px 5px 0 var(--ink); }
  .home-mix-step:hover .home-mix-icon { transform: rotate(-8deg) scale(1.1); }
  .home-mix-step:active { translate:2px 2px;box-shadow:1px 1px 0 var(--ink); transform: scale(0.97); }
  .home-mix-step:focus-visible { outline:3px dashed var(--sun);outline-offset:3px; }
  .home-mix-icon { display:grid;place-items:center;width:2.3rem;height:2.3rem;border:2px solid var(--ink);border-radius:50%;background:var(--skill);color:var(--paper); transition: transform .2s ease, background-color .3s ease; will-change: transform; }
  .home-mix-icon :global(svg) { width:1.25rem;height:1.25rem; }
  .home-mix-step small { color:var(--text-soft);font-size:.6875rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase; }
  .home-mix-step strong { font-size:var(--text-xs);font-weight:800;line-height:1.2;overflow-wrap:anywhere; }
  .home-mix-step.done { background:var(--go-soft); }
  .home-mix-step.done .home-mix-icon { background:var(--go);animation:play-pop .4s var(--ease-spring) both; position:relative; }
  .home-mix-step.done .home-mix-icon::after { content:''; position:absolute; inset:-3px; border-radius:50%; border:2px solid var(--go); animation: mixIconRing .9s ease-out both; pointer-events:none; }
  @keyframes mixIconRing { 0%{ transform:scale(1); opacity:.7; } 100%{ transform:scale(1.5); opacity:0; } }
  .home-mix p { margin:0;color:var(--text-soft);font-size:var(--text-xs);font-weight:700;line-height:1.4; }
  /* The steps are joined by a dotted path, so the three read as one small journey. */
  .home-mix li { position:relative; }
  .home-mix li + li::before { content:'';position:absolute;top:1.85rem;inset-inline-start:-.5rem;width:.5rem;border-top:2px dotted var(--ink); }

  /* Filter chips: a row that scrolls sideways and bleeds to the screen's edge */
  .home-chips { display:flex;gap:.45rem;margin:0 calc(clamp(1rem,4.4vw,1.4rem) * -1);padding:.15rem clamp(1rem,4.4vw,1.4rem) .35rem;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity; }
  .home-chips::-webkit-scrollbar { display:none; }
  .home-chips button { flex:none;display:inline-flex;align-items:center;gap:.35rem;min-height:2.4rem;padding:.3rem .85rem;border:2px solid var(--ink);border-radius:999px;background:var(--surface);color:var(--text);font:inherit;font-size:var(--text-sm);font-weight:800;scroll-snap-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color var(--dur-quick) ease,color var(--dur-quick) ease,scale var(--dur-move) var(--ease-spring),box-shadow var(--dur-move) var(--ease-spring),transform .2s ease; }
  .home-chips button i { width:.6rem;height:.6rem;border-radius:50%;background:var(--skill); transition: transform .2s ease; }
  .home-chips button:active { scale:.94; }
  @media (hover:hover){ .home-chips button:hover:not(.selected){ transform: translateY(-2px); } .home-chips button:hover i { transform: scale(1.4); } }
  .home-chips button.selected { background:var(--ink);color:var(--paper);box-shadow:2px 2px 0 var(--sun); animation: chipSelectedPulse 2.8s ease-in-out infinite; }
  .home-chips button:focus-visible { outline:3px dashed var(--sun);outline-offset:2px; }

  /* Exercise cards: each takes the colour of what it trains */
  .home-group-heading { margin-bottom:-.5rem; }
  .home-games { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem; }
  .home-games .card-play { position:relative;display:grid;grid-template-rows:auto auto 1fr auto;justify-items:start;gap:.3rem;padding:.85rem .8rem .8rem;color:inherit;text-align:start;text-decoration:none;cursor:pointer;animation:home-card-pop .5s var(--ease-spring) both; }
  .home-games .card-play:nth-child(2) { animation-delay:.05s; } .home-games .card-play:nth-child(3) { animation-delay:.1s; } .home-games .card-play:nth-child(4) { animation-delay:.15s; } .home-games .card-play:nth-child(n+5) { animation-delay:.2s; }
  @keyframes home-card-pop { from { opacity:0;transform:translateY(.9rem) scale(.94); } }
  @keyframes chipSelectedPulse { 0%,100%{ box-shadow:2px 2px 0 var(--chip-shadow,var(--sun)); } 50%{ box-shadow:4px 4px 0 var(--chip-shadow,var(--sun)); } }
  .home-games > :nth-child(4n+1) { --tilt:-.6deg; } .home-games > :nth-child(4n+2) { --tilt:.5deg; } .home-games > :nth-child(4n+3) { --tilt:.4deg; } .home-games > :nth-child(4n) { --tilt:-.5deg; }
  .home-games .card-play.streak-done { background:color-mix(in oklch,var(--go-soft) 55%,var(--surface)); }
  .home-icon { display:grid;place-items:center;width:2.7rem;height:2.7rem;border:2px solid var(--ink);border-radius:48% 52% 46% 54% / 54% 46% 52% 48%;background:color-mix(in oklch,var(--skill) 26%,var(--paper));color:color-mix(in oklch,var(--skill) 62%,var(--ink));transition:rotate var(--dur-move) var(--ease-spring); }
  .home-icon :global(svg) { width:1.45rem;height:1.45rem; }
  .home-games h3 { margin:.15rem 0 0;color:var(--text);font-family:var(--font-display);font-size:1.15rem;font-weight:400;line-height:1.15;overflow-wrap:anywhere; }
  .home-games p { margin:0;color:var(--text-soft);font-size:var(--text-xs);font-weight:600;line-height:1.35; }
  .home-games .card-play :global(.today-check) { top:.6rem;inset-inline:auto .6rem; }
  .home-due-badge { margin-top:.2rem;padding:.12rem .5rem;border:1.5px solid var(--clay);border-radius:999px;background:#fff2e8;color:#8e4322;font-size:.6875rem;font-weight:900;line-height:1.3;white-space:nowrap; animation: homeBadgePop .35s cubic-bezier(.2,1.4,.4,1) both, dueBadgePulse 2.2s ease-in-out .4s infinite; }
  @keyframes dueBadgePulse { 0%,100%{ transform:scale(1); } 50%{ transform:scale(1.06); } }
  @media (prefers-reduced-motion:reduce){ .home-due-badge{ animation:none; } .home-due:hover{ transform:none; } }
  .home-new-badge { position:absolute; top:.55rem; right:.55rem; padding:.12rem .45rem; border-radius:999px; background:#5fc26f; color:#fffdf7; font-size:.625rem; font-weight:900; letter-spacing:.04em; text-transform:uppercase; box-shadow:0 4px 10px rgba(47,143,91,.25); animation:new-badge-pop .35s cubic-bezier(.34,1.56,.64,1) both, new-badge-pulse 2.8s ease-in-out 1.2s infinite; }
  .home-new-badge > span { display:inline-block; }
  :global([dir='rtl']) .home-new-badge { right:auto; left:.55rem; }
  @keyframes new-badge-pop { 0%{transform:scale(.5);opacity:0} 100%{transform:scale(1);opacity:1} }
  @keyframes new-badge-pulse { 0%,100%{ transform:scale(1); } 50%{ transform:scale(1.08); } }
  @keyframes new-badge-wiggle { 0%,100%{ transform: rotate(0) scale(1); } 25%{ transform: rotate(-6deg) scale(1.1); } 75%{ transform: rotate(6deg) scale(1.1); } }
  @media (prefers-reduced-motion:reduce) { .home-new-badge { animation:none; } }
  @media (hover:hover) { .home-games .card-play:hover { rotate: calc(var(--tilt, 0deg) * 1.6); translate: 0 -2px; box-shadow: var(--play-shadow-lift); } .home-games .card-play:hover .home-icon { rotate:-8deg; animation:home-icon-wiggle .55s ease-in-out; } .home-games .card-play:hover .home-new-badge > span { animation: new-badge-wiggle .4s ease; } .home-games .card-play:active { translate: 2px 2px; scale: .97; box-shadow: var(--play-shadow-press); } .home-milestone:hover .home-milestone-badge { animation: homeMilestoneWiggle .5s ease; } }
  @keyframes home-icon-wiggle { 0% { rotate:0deg; } 35% { rotate:-14deg; } 70% { rotate:-5deg; } 100% { rotate:-8deg; } }

  .home-legal { display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem 1rem;padding-top:.3rem; }
  .home-legal a { color:var(--text-soft);font-size:var(--text-xs);font-weight:700;text-decoration:none; transition: color .2s ease; }
  .home-legal a:hover { text-decoration:underline; color: var(--text); }

  @media (prefers-reduced-motion:reduce) {
    .home-title,.home-family-people :global(.story-character),.home-lilith,.home-lilith-pet.petting,.home-games .card-play,.home-today-icon,.home-today-start :global(svg),.home-mix-step.done .home-mix-icon { animation:none; }
    .home-mix-step.done .home-mix-icon::after { animation:none; }
    .home-me:hover{ transform:none; }
    .home-family-people:hover :global(.story-character){ transform:none; }
    .home-chips button:hover{ transform:none; }
    .home-chips button:hover i { transform:none; }
    .home-chips button.selected { animation:none; }
    .home-continue:hover{ transform:none; }
    .home-continue:hover :global(.home-continue-arrow){ transform:none; }
    .home-continue:hover .home-continue-detail{ transform:none; }
    .home-today:hover .home-today-copy strong{ transform:none; }
    .home-today:hover .home-today-start{ transform:none; filter:none; animation:none; }
    .home-games .card-play:hover{ rotate:0deg; translate:none; box-shadow:var(--play-shadow); }
    .home-games .card-play:active{ translate:none; scale:1; }
    .home-games .card-play:hover .home-new-badge > span{ animation:none; }
    .home-milestone:hover .home-milestone-badge{ animation:none; }
    .home-games .card-play:hover{ rotate:none; translate:none; box-shadow:var(--play-shadow); }
    .home-games .card-play:hover .home-icon{ rotate:none; animation:none; }
    .home-lilith-hearts span { animation:none;opacity:1; }
    .home-lilith-burst { display:none; }
    .home-surprise:hover .home-surprise-icon { animation:none;transform:none; }
    .home-lilith-pet:hover:not(.petting){ animation:none; }
  }
  @media (min-width:640px) {
    .home-view { gap:1.7rem; }
    .home-games { gap:.9rem; }
    .home-family { height:6.6rem; }.home-family-people :global(.story-character) { width:4.2rem;height:5.7rem; }.home-lilith { width:4.6rem;height:5.8rem; }
    .home-me { width:3.4rem;height:3.4rem; }
  }
  @media (min-width:760px) { .home-games { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  @media (min-width:700px) and (min-height:560px) { .home-view { padding:clamp(1.4rem,3vw,2.2rem) clamp(1.5rem,4vw,3rem) 1.6rem; } .home-chips { margin-inline:0;padding-inline:0;flex-wrap:wrap;overflow:visible; } }
  /* Tablets and desktops with the width for it: cast, daily card and mix stay in a sticky column on
     the left while the exercise cards fill the width on the right. */
  @media (min-width:900px) and (min-height:560px) {
    .home-view { grid-template-columns:minmax(19rem,23rem) minmax(0,1fr);align-items:start;column-gap:clamp(1.5rem,3.5vw,3rem); }
    .home-side { position:sticky;top:0;display:grid;align-content:start;gap:1.2rem; }
    .home-main { display:grid;align-content:start;gap:1.2rem; }
    .home-games { grid-template-columns:repeat(auto-fill,minmax(11rem,1fr)); }
  }

  :global(html.dark) .home-family-people { border-color:var(--ink-deep);background:radial-gradient(circle at 50% 85%,#2b4a73,#213a5d 70%); }
  :global(html.dark) .home-family::after { background:var(--ink-deep); }
  :global(html.dark) .home-me { border-color:var(--ink-deep);background:#2b4a73;box-shadow:2px 2px 0 var(--ink-deep); }
  :global(html.dark) .home-repair { background:#2b4a73; }:global(html.dark) .home-repair p { color:var(--paper); }
  :global(html.dark) .home-today { background:#2b4a73; }
  :global(html.dark) .home-today-icon { border-color:var(--ink-deep);background:var(--surface);color:var(--sun); }
  :global(html.dark) .home-today-copy small,:global(html.dark) .home-mix h2,:global(html.dark) .home-group-heading { color:#f0c06a; }
  :global(html.dark) .home-today-copy strong { color:var(--paper); }
  :global(html.dark) .home-today-session { color:#d6dfeb; }
  :global(html.dark) .home-today-start { border-color:var(--sun);background:var(--sun);color:var(--ink); }
  :global(html.dark) .home-continue :global(.home-continue-arrow) { color:var(--sun); }
  :global(html.dark) .home-mix-step { border-color:var(--ink-deep);box-shadow:3px 3px 0 var(--ink-deep); }
  :global(html.dark) .home-mix-step.done { background:color-mix(in oklch,var(--go) 35%,var(--surface)); }
  :global(html.dark) .home-mix-icon { border-color:var(--ink-deep);color:var(--ink); }
  :global(html.dark) .home-mix li + li::before { border-top-color:color-mix(in oklch,var(--paper) 45%,transparent); }
  :global(html.dark) .home-chips button { border-color:var(--ink-deep); }
  :global(html.dark) .home-chips button.selected { background:var(--sun);color:var(--ink);box-shadow:2px 2px 0 var(--ink-deep); --chip-shadow:var(--ink-deep); }
  :global(html.dark) .home-icon { border-color:var(--ink-deep);background:color-mix(in oklch,var(--skill) 30%,var(--surface-2));color:var(--skill); }
  :global(html.dark) .home-games .card-play.streak-done { background:color-mix(in oklch,var(--go) 28%,var(--surface)); }
  :global(html.dark) .home-due-badge { border-color:var(--sun);background:#3a4f30;color:#f7e2b0; }
</style>
