<script lang="ts">
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import { unlockCosmetic } from '#lib/profile/cosmetics.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playComboSound } from '#lib/feedback/sounds.js';
  import { hintableBaseWords, wordDefinitions, wordMetadata, wordPools, type Language } from '#lib/data/vocabulary.js';
  import { wiktionaryUrl } from '#lib/vocab/wiktionary.js';
  import {
    buildRound,
    cellKey,
    gridFromPlacements,
    isPlacement,
    placementCells,
    randomSeed,
    roundFromStoredGame,
    selectedPool,
    shuffle,
    type Placement,
    type Round,
    type StoredGame,
  } from './engine';
  import { isGridKey, nextGridCell } from './gridNav';
  import WordleKeyboard from '#lib/wordle/WordleKeyboard.svelte';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import SessionDots, { type DotState } from '#lib/learn/SessionDots.svelte';
  import RoundWords from '#lib/games/RoundWords.svelte';
  import RunHud from '#lib/play/RunHud.svelte';
  import RunResult from '#lib/play/RunResult.svelte';
  import { PlayRun } from '#lib/play/run.svelte.js';
  import IconCheck from '~icons/material-symbols/check-circle-rounded';
  import IconClose from '~icons/material-symbols/cancel-rounded';
  import IconHelp from '~icons/material-symbols/question-mark-rounded';
  import IconHint from '~icons/material-symbols/lightbulb-rounded';
  import IconShuffle from '~icons/material-symbols/shuffle-rounded';
  import IconStar from '~icons/fluent-emoji-flat/star';
  import IconProgressActivity from '~icons/material-symbols/progress-activity';
  import { tick, untrack } from 'svelte';

  const CIRCLE_TUTORIAL_STATE_KEY = 'wordcircle-tutorial-state-v1';

  /**
   * A tutorial round is hand-picked, so its words are not guaranteed to be spellable
   * from a single base word the way a generated round is. The wheel must instead carry
   * the union of every word's letters (each letter repeated as many times as its
   * neediest word requires), or a crossing word could ask for a letter the wheel never offers.
   */
  function lettersForWords(words: string[]): string[] {
    const counts = new Map<string, number>();
    for (const word of words) {
      const local = new Map<string, number>();
      for (const letter of word) local.set(letter, (local.get(letter) ?? 0) + 1);
      for (const [letter, count] of local) counts.set(letter, Math.max(counts.get(letter) ?? 0, count));
    }
    return [...counts.entries()].flatMap(([letter, count]) => Array<string>(count).fill(letter));
  }
  function tutorialRound(words: string[], placements: Placement[]): Round {
    return { words, letters: lettersForWords(words), grid: gridFromPlacements(placements) };
  }
  const circleTutorialRounds: Partial<Record<'de' | 'en', Round>> = {
    de: tutorialRound(
      ['GARTEN', 'GAS', 'TEE'],
      [
        { word: 'GARTEN', row: 0, col: 0, orientation: 'across' },
        { word: 'GAS', row: 0, col: 0, orientation: 'down' },
        { word: 'TEE', row: 0, col: 3, orientation: 'down' },
      ],
    ),
    en: tutorialRound(
      ['PLANET', 'PEN', 'TEA'],
      [
        { word: 'PLANET', row: 0, col: 0, orientation: 'across' },
        { word: 'PEN', row: 0, col: 0, orientation: 'down' },
        { word: 'TEA', row: 0, col: 5, orientation: 'down' },
      ],
    ),
  };
  const circleTutorialHints: Record<'de' | 'en', string> = {
    de: 'G••••• · G•• · T••',
    en: 'P••••• · P•• · T••',
  };

  let {
    practiceLanguage = null,
    showDefinitions = false,
  }: { practiceLanguage?: 'de' | 'en' | null; showDefinitions?: boolean } = $props();

  // The circle route mounts a fresh component per navigation, so practiceLanguage never
  // changes after mount; freeze it once here rather than reading the prop repeatedly below.
  // svelte-ignore state_referenced_locally
  const startingPracticeLanguage = practiceLanguage;

  const CIRCLE = 146;
  const LETTER_RADIUS = 120;
  const LETTER_BUBBLE_OUTWARD = 8;
  const GAME_STORAGE_KEY = 'wordcircle-active-round-v1';
  const ROUND_HISTORY_KEY = 'wordcircle-recent-base-words-v1';

  // Definitions mode is played on the on-screen keyboard, so a word with a letter that has no key
  // there (e.g. CAFÉ on the German keys) could never be typed and would leave the round unsolvable.
  function isTypeable(word: string): boolean {
    const layout = keyboardLayoutFor(settings.lang);
    const keys = new Set([...layout.rows.join(''), ...layout.extras]);
    return [...word.trim().normalize('NFC').toUpperCase()].every((letter) => keys.has(letter));
  }
  // In definitions mode, tapping any crossword square should reveal a real definition — so only
  // build rounds out of words that actually have one, otherwise crossing words (usually short
  // filler words like articles or conjunctions) end up in the grid with nothing to show.
  function isDefinitionsWord(word: string): boolean {
    return Boolean(wordDefinitions[settings.lang][word]) && isTypeable(word);
  }
  function withDefinitionsOnly(pool: string[]): string[] {
    return showDefinitions ? pool.filter(isDefinitionsWord) : pool;
  }

  function readRecentBases(): string[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem(ROUND_HISTORY_KEY) ?? '[]');
      return Array.isArray(value)
        ? value.filter((word): word is string => typeof word === 'string' && /^\p{L}+$/u.test(word)).slice(0, 24)
        : [];
    } catch {
      return [];
    }
  }
  function readStoredGame(): StoredGame<Language> | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(GAME_STORAGE_KEY) ?? 'null');
      if (!parsed || typeof parsed !== 'object') return null;
      const game = parsed as Partial<StoredGame<Language>>;
      const words = game.words;
      const letters = game.letters;
      const placements = game.placements;
      const solvedWords = game.solvedWords;
      const validWords =
        Array.isArray(words) &&
        words.length > 0 &&
        words.every((word) => typeof word === 'string' && /^\p{L}+$/u.test(word));
      const validLetters =
        Array.isArray(letters) &&
        letters.length >= 3 &&
        letters.length <= 8 &&
        letters.every((letter) => typeof letter === 'string' && /^\p{L}$/u.test(letter));
      const validPlacements =
        Array.isArray(placements) && placements.length === words?.length && placements.every(isPlacement);
      const validSolvedWords =
        Array.isArray(solvedWords) && solvedWords.every((word) => typeof word === 'string' && words?.includes(word));
      const validStartedAt =
        typeof game.startedAt === 'undefined' || (Number.isSafeInteger(game.startedAt) && game.startedAt > 0);
      const validCompletedDuration =
        typeof game.completedDuration === 'undefined' ||
        (Number.isSafeInteger(game.completedDuration) && game.completedDuration >= 0);
      if (
        game.version !== 1 ||
        game.language !== settings.lang ||
        !Number.isInteger(game.roundNumber) ||
        (game.roundNumber ?? 0) < 1 ||
        !validWords ||
        !validLetters ||
        !validPlacements ||
        !validSolvedWords ||
        !validStartedAt ||
        !validCompletedDuration
      )
        return null;
      return {
        version: 1,
        language: game.language,
        roundNumber: game.roundNumber as number,
        words: words as string[],
        letters: letters as string[],
        placements: placements as Placement[],
        solvedWords: [...new Set(solvedWords as string[])],
        startedAt: game.startedAt,
        completedDuration: game.completedDuration,
      };
    } catch {
      return null;
    }
  }

  if (startingPracticeLanguage) settings.setLang(startingPracticeLanguage);

  const storedGame = startingPracticeLanguage ? null : readStoredGame();
  // /circle and /circle/definitions share the same saved-round storage key, so a round begun in
  // regular Circle mode (or before this mode existed) can be full of words with no definition.
  // Only resume a stored round in definitions mode if every one of its words actually has one.
  const initialGame =
    storedGame && untrack(() => showDefinitions) && !storedGame.words.every(isDefinitionsWord) ? null : storedGame;
  const initialRecentBases = readRecentBases();
  const isPractice = Boolean(startingPracticeLanguage);
  const initialRound: Round = startingPracticeLanguage
    ? circleTutorialRounds[startingPracticeLanguage]!
    : initialGame
      ? roundFromStoredGame(initialGame)
      : buildRound(
          withDefinitionsOnly(
            selectedPool(wordPools[settings.lang], settings.vocabularyLevel, settings.includeLowerVocabulary),
          ),
          randomSeed(),
          [],
          settings.allowBackwardWords,
          hintableBaseWords,
          untrack(() => showDefinitions) ? 3 : 0,
        );

  let roundNumber = $state(initialGame?.roundNumber ?? 1);
  let recentBaseWords = $state<string[]>(
    initialGame ? [...new Set([initialGame.words[0]!, ...initialRecentBases])] : initialRecentBases,
  );
  let currentRound = $state<Round>(initialRound);
  let typedWord = $state('');
  let selectedPath = $state<number[]>([]);
  let isDragging = $state(false);
  let circleEl = $state<SVGSVGElement>();
  let solvedWords = $state<string[]>(initialGame?.solvedWords ?? []);
  let feedback = $state<'correct' | 'wrong' | 'repeat' | 'bonus' | null>(null);
  let feedbackWord = $state('');
  let shakeGrid = $state(false);
  let celebration = $state(
    !isPractice && initialGame ? initialGame.solvedWords.length === initialGame.words.length : false,
  );
  // The finished crossword stays on screen for a moment before the result takes its place.
  const SOLVED_PAUSE_MS = 1200;
  let over = $state(untrack(() => celebration));
  let overTimer: number | null = null;
  let startedAt = $state(initialGame?.startedAt ?? Date.now());
  let completedDuration = $state<number | null>(initialGame?.completedDuration ?? null);
  let tutorialPractice = $state(isPractice);
  let idleHintReady = $state(false);
  let revealedHintWord = $state<string | null>(null);
  // A round solved without the idle hint, and quickly, earns the mode's cosmetic reward.
  let hintUsed = false;
  const FAST_ROUND_MS = 2 * 60 * 1000;
  let idleHintTimer: number | null = null;
  let explainOpen = $state(false);
  // Points and a combo for the round. A reloaded round gets its found words back as points.
  const run = new PlayRun();
  for (let found = 0; found < (initialGame?.solvedWords.length ?? 0); found += 1) run.answer(true);
  // Several misses in a row on the way to one word end the combo once and count as one.
  let missedSinceFind = false;
  let helpedWords = $state<string[]>([]);
  // Real words that fit the wheel but not the grid.
  let bonusWords = $state<string[]>([]);
  let loadingNextRound = $state(false);
  // A word the player finds a second time briefly lights up in the grid instead of counting as a miss.
  let foundAgainWord = $state<string | null>(null);
  let foundAgainTimer: number | null = null;

  const labels = $derived({
    hint: showDefinitions
      ? m.type_hint({}, { locale: settings.interfaceLocale })
      : m.hint({}, { locale: settings.interfaceLocale }),
    allDone: m.all_done({}, { locale: settings.interfaceLocale }),
    time: m.time({}, { locale: settings.interfaceLocale }),
    continue: m.continue_button({}, { locale: settings.interfaceLocale }),
    explain: m.explain({}, { locale: settings.interfaceLocale }),
    readMore: m.read_more({}, { locale: settings.interfaceLocale }),
    tracePrompt: showDefinitions
      ? m.type_prompt({}, { locale: settings.interfaceLocale })
      : m.trace_prompt({}, { locale: settings.interfaceLocale }),
    traceActive: showDefinitions
      ? m.type_active({}, { locale: settings.interfaceLocale })
      : m.trace_active({}, { locale: settings.interfaceLocale }),
    tutorial: m.tutorial({}, { locale: settings.interfaceLocale }),
    idleHint: m.idle_hint({}, { locale: settings.interfaceLocale }),
    shuffle: m.room_shuffle({}, { locale: settings.interfaceLocale }),
    bonus: m.circle_bonus({}, { locale: settings.interfaceLocale }),
    alreadyFound: m.circle_already_found({}, { locale: settings.interfaceLocale }),
    grid: m.circle_grid_label({}, { locale: settings.interfaceLocale }),
    emptyCell: m.circle_cell_empty({}, { locale: settings.interfaceLocale }),
    showDefinition: m.circle_cell_definition({}, { locale: settings.interfaceLocale }),
    correct: m.circle_correct({}, { locale: settings.interfaceLocale }),
    wrong: m.circle_wrong({}, { locale: settings.interfaceLocale }),
    // Reused generic labels: the wheel has no submit/clear texts of its own.
    submit: m.wordle_submit({}, { locale: settings.interfaceLocale }),
    clear: m.anagram_clear({}, { locale: settings.interfaceLocale }),
    progress: m.circle_progress(
      { found: num(solvedWords.length), total: num(currentRound.words.length) },
      { locale: settings.interfaceLocale },
    ),
  });

  const grid = $derived(currentRound.grid);
  // Definitions cells use a roving tab stop: one cell is in the tab order, the arrow keys move it.
  let activeCellKey = $state<string | null>(null);
  const firstCellKey = $derived.by(() => {
    for (let row = grid.minRow; row <= grid.maxRow; row += 1) {
      for (let col = grid.minCol; col <= grid.maxCol; col += 1) {
        const key = cellKey(row, col);
        if (grid.cells.has(key)) return key;
      }
    }
    return null;
  });
  const rovingCellKey = $derived(activeCellKey && grid.cells.has(activeCellKey) ? activeCellKey : firstCellKey);
  const circleLetters = $derived(currentRound.letters);
  const solvedSet = $derived(new Set(solvedWords));
  // Words, chips and definitions follow the learning language's writing direction.
  const direction = $derived(scriptDirection(settings.lang));
  const maxWordLength = $derived(currentRound.words.reduce((max, word) => Math.max(max, word.length), 0));
  const activeWord = $derived(selectedPath.map((index) => circleLetters[index]).join(''));
  const currentInput = $derived(showDefinitions ? typedWord : activeWord);
  const previewWord = $derived(currentInput || feedbackWord);
  const coreReadout = $derived(currentInput || labels.tracePrompt);
  const traceCaption = $derived(currentInput ? labels.traceActive : labels.tracePrompt);
  const tutorialHint = $derived(practiceLanguage ? circleTutorialHints[practiceLanguage] : '');
  const hintDefinition = $derived(revealedHintWord ? (wordDefinitions[settings.lang][revealedHintWord] ?? null) : null);
  const feedbackSpelling = $derived(wordMetadata[settings.lang][feedbackWord]?.spelling ?? feedbackWord);
  const feedbackDefinition = $derived(wordDefinitions[settings.lang][feedbackWord] ?? null);
  const feedbackWiktionaryHref = $derived(wiktionaryUrl(settings.lang, feedbackSpelling));
  const hintedCells = $derived.by(() => {
    if (!revealedHintWord) return new Set<string>();
    const placement = grid.placements.find((entry) => entry.word === revealedHintWord);
    return new Set((placement ? placementCells(placement) : []).map((point) => cellKey(point.row, point.col)));
  });
  const foundAgainCells = $derived.by(() => {
    const placement = foundAgainWord ? grid.placements.find((entry) => entry.word === foundAgainWord) : undefined;
    return new Set((placement ? placementCells(placement) : []).map((point) => cellKey(point.row, point.col)));
  });
  const solvedCells = $derived.by(() => {
    const keys = new Set<string>();
    grid.placements
      .filter((entry) => solvedSet.has(entry.word))
      .forEach((entry) => {
        entry.word
          .split('')
          .forEach((_letter, index) =>
            keys.add(
              cellKey(
                entry.row + (entry.orientation === 'down' ? index : 0),
                entry.col + (entry.orientation === 'across' ? index : 0),
              ),
            ),
          );
      });
    return keys;
  });
  // The letters being built (typed in definitions mode, traced on the wheel otherwise) are
  // previewed in their grid slot, so the board shows the word before it is submitted.
  const typingWord = $derived.by(() => {
    if (!currentInput) return null;
    // The word behind the open clue goes first, so its own cells fill up.
    if (revealedHintWord?.startsWith(currentInput) && !solvedSet.has(revealedHintWord)) return revealedHintWord;
    return (
      currentRound.words.find((word) => word === currentInput && !solvedSet.has(word)) ??
      currentRound.words.find((word) => word.startsWith(currentInput) && !solvedSet.has(word)) ??
      null
    );
  });
  const typingCells = $derived.by(() => {
    const cells = new Map<string, string>();
    if (!typingWord) return cells;
    const placement = grid.placements.find((entry) => entry.word === typingWord);
    if (!placement) return cells;
    placementCells(placement).forEach((point, index) =>
      cells.set(cellKey(point.row, point.col), currentInput[index] ?? ''),
    );
    return cells;
  });
  // The HUD and the cell states only read data the round already carries.
  const dots = $derived(
    currentRound.words.map((word): DotState => {
      if (solvedSet.has(word)) return helpedWords.includes(word) ? 'missed' : 'right';
      return word === nextWord ? 'current' : 'pending';
    }),
  );
  // The first word still missing, so the HUD can pulse the next slot even after out-of-order solves.
  const nextWord = $derived(currentRound.words.find((word) => !solvedSet.has(word)) ?? null);
  const stageLabel = $derived(
    showDefinitions
      ? m.mode_definitions({}, { locale: settings.interfaceLocale })
      : m.mode_crossword({}, { locale: settings.interfaceLocale }),
  );
  // The word slot being typed (definitions) or just answered (either mode) lights up as a whole.
  const activePlacement = $derived.by(() => {
    const word = typingWord ?? (feedback === 'correct' || feedback === 'repeat' ? feedbackWord : '');
    return word ? (grid.placements.find((entry) => entry.word === word) ?? null) : null;
  });
  const activeWordCells = $derived.by(
    () => new Set(activePlacement ? placementCells(activePlacement).map((point) => cellKey(point.row, point.col)) : []),
  );
  // A miss tints the slot the typed prefix was heading into, in step with the grid shake.
  const wrongCells = $derived.by(() => {
    if (feedback !== 'wrong' || !feedbackWord) return new Set<string>();
    const placement = grid.placements.find((entry) => entry.word.startsWith(feedbackWord)) ?? null;
    return new Set(placement ? placementCells(placement).map((point) => cellKey(point.row, point.col)) : []);
  });
  // Crossword-style numbers on every word start, in reading order. Purely a visual tick.
  const cellNumbers = $derived.by(() => {
    const numbers = new Map<string, number>();
    const ordered = grid.placements.toSorted(
      (a, b) => a.row - b.row || a.col - b.col || (a.orientation === 'across' ? -1 : 1),
    );
    for (const entry of ordered) {
      const key = cellKey(entry.row, entry.col);
      if (!numbers.has(key)) numbers.set(key, numbers.size + 1);
    }
    return numbers;
  });

  $effect(() => {
    try {
      localStorage.setItem(ROUND_HISTORY_KEY, JSON.stringify(recentBaseWords));
    } catch {
      /* Storage is optional; the game remains playable without it. */
    }
  });
  $effect(() => {
    if (tutorialPractice) return;
    const snapshot: StoredGame<Language> = {
      version: 1,
      language: settings.lang,
      roundNumber,
      words: currentRound.words,
      letters: currentRound.letters,
      placements: currentRound.grid.placements,
      solvedWords,
      startedAt,
      completedDuration: completedDuration ?? undefined,
    };
    try {
      localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      /* Storage is optional; the game remains playable without it. */
    }
  });
  $effect(() => {
    currentRound;
    solvedWords.length;
    celebration;
    tutorialPractice;
    // Keep a revealed hint across solves of other words; submitWord drops it once its own word is found.
    untrack(() => scheduleIdleHint(true));
    return () => clearIdleHintTimer();
  });
  $effect(() => () => {
    if (overTimer !== null) window.clearTimeout(overTimer);
  });
  function clearIdleHintTimer() {
    if (idleHintTimer !== null) window.clearTimeout(idleHintTimer);
    idleHintTimer = null;
  }
  function scheduleIdleHint(keepVisible = false) {
    if (typeof window === 'undefined') return;
    clearIdleHintTimer();
    idleHintReady = false;
    if (!keepVisible) revealedHintWord = null;
    // Definitions mode always has a clue open: the next word follows as soon as one is found.
    if (showDefinitions) {
      if (!celebration && (!revealedHintWord || solvedSet.has(revealedHintWord))) revealedHintWord = nextWord;
      return;
    }
    if (celebration || currentRound.words.every((word) => solvedSet.has(word) || !wordDefinitions[settings.lang][word]))
      return;
    idleHintTimer = window.setTimeout(() => (idleHintReady = true), 60_000);
  }
  function noteGameInput() {
    // Restart the idle timer but keep any hint on screen: the player is usually acting on it.
    scheduleIdleHint(true);
  }
  /** The wheel shows the meaning of a missing word; definitions mode writes the next letter of the open one. */
  function showIdleHint() {
    if (celebration) return;
    if (showDefinitions) {
      const word = revealedHintWord;
      if (!word || solvedSet.has(word)) return;
      const known = word.startsWith(typedWord) ? typedWord.length : 0;
      if (known === 0) typedWord = '';
      hintUsed = true;
      if (!helpedWords.includes(word)) helpedWords = [...helpedWords, word];
      pressLetter(word[known]!);
      return;
    }
    const candidates = currentRound.words.filter(
      (word) => !solvedSet.has(word) && Boolean(wordDefinitions[settings.lang][word]),
    );
    const target = candidates.length > 0 ? candidates[Math.floor(randomSeed() % candidates.length)]! : null;
    if (!target) return;
    revealedHintWord = target;
    hintUsed = true;
    if (!helpedWords.includes(target)) helpedWords = [...helpedWords, target];
    scheduleIdleHint(true);
  }
  function revealCellDefinition(row: number, col: number) {
    if (!showDefinitions) return;
    const cell = inRange(row, col);
    if (!cell) return;
    const candidates = cell.words.filter((word) => Boolean(wordDefinitions[settings.lang][word]));
    if (candidates.length === 0) return;
    revealedHintWord = candidates.find((word) => !solvedSet.has(word)) ?? candidates[0]!;
    idleHintReady = false;
    scheduleIdleHint(true);
  }

  // A keyboard walks the board like a crossword: arrows go to the next cell in that direction,
  // Enter or Space opens its definition in definitions mode (the cells are only focusable there).
  function onCellKeydown(event: KeyboardEvent, row: number, col: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      revealCellDefinition(row, col);
      return;
    }
    if (!isGridKey(event.key)) return;
    const next = nextGridCell({ row, col }, event.key, (r, c) => Boolean(inRange(r, c)), {
      minRow: grid.minRow,
      maxRow: grid.maxRow,
      minCol: grid.minCol,
      maxCol: grid.maxCol,
    });
    if (!next) return;
    event.preventDefault();
    activeCellKey = cellKey(next.row, next.col);
    const board = (event.currentTarget as HTMLElement).closest('[data-circle-grid]');
    board?.querySelector<HTMLElement>(`[data-row="${next.row}"][data-col="${next.col}"]`)?.focus();
  }
  function newRound(resetCount = false) {
    if (resetCount) roundNumber = 0;
    const nextRound = buildRound(
      withDefinitionsOnly(
        selectedPool(wordPools[settings.lang], settings.vocabularyLevel, settings.includeLowerVocabulary),
      ),
      randomSeed(),
      recentBaseWords,
      settings.allowBackwardWords,
      hintableBaseWords,
      showDefinitions ? 3 : 0,
    );
    currentRound = nextRound;
    recentBaseWords = [nextRound.words[0]!, ...recentBaseWords.filter((word) => word !== nextRound.words[0])].slice(
      0,
      24,
    );
    roundNumber += 1;
    typedWord = '';
    selectedPath = [];
    solvedWords = [];
    feedback = null;
    feedbackWord = '';
    shakeGrid = false;
    celebration = false;
    over = false;
    startedAt = Date.now();
    completedDuration = null;
    hintUsed = false;
    run.restart();
    missedSinceFind = false;
    helpedWords = [];
    bonusWords = [];
    scheduleIdleHint();
  }
  function completeTutorial() {
    localStorage.setItem(CIRCLE_TUTORIAL_STATE_KEY, 'complete');
    tutorialPractice = false;
    newRound(true);
  }
  async function continueRound() {
    if (loadingNextRound) return;
    loadingNextRound = true;
    // Let the button render its busy state before generating the next round.
    await tick();
    if (tutorialPractice) completeTutorial();
    else newRound();
    loadingNextRound = false;
  }
  function submitWord(word: string) {
    feedbackWord = word;
    const completed = solvedWords.length + 1 === currentRound.words.length;
    solvedWords = [...solvedWords, word];
    // Every found word is a correct answer in the learning log; practice rounds are not.
    if (!practiceLanguage) logAnswer(settings.lang, 'circle', word, true, { level: settings.vocabularyLevel });
    if (revealedHintWord === word) revealedHintWord = null;
    feedback = 'correct';
    missedSinceFind = false;
    // Every word in a row plays a higher note; the last one gets the win rhythm on top.
    playComboSound(settings.sound, run.answer(helpedWords.includes(word) ? 0.6 : 1));
    if (completed) haptic('win');
    if (completed) {
      completedDuration = Math.max(0, Date.now() - startedAt);
      if (!tutorialPractice) {
        settings.recordRoundCompleted();
        void settings.recordStreak(showDefinitions ? 'definitions_completed' : 'circle_completed');
        if (!hintUsed && completedDuration <= FAST_ROUND_MS) unlockCosmetic(showDefinitions ? 'definitions' : 'circle');
      }
      celebration = true;
      overTimer = window.setTimeout(() => (over = true), SOLVED_PAUSE_MS);
    }
  }
  // Trying things out costs no points; only the combo ends, once per word.
  function noteMiss(word: string) {
    feedbackWord = word;
    feedback = 'wrong';
    shakeGrid = true;
    haptic('error');
    window.setTimeout(() => (shakeGrid = false), 280);
    if (!missedSinceFind) run.answer(false);
    missedSinceFind = true;
  }
  // A real word that has no place in this grid is worth points of its own instead of a buzz.
  function noteBonus(word: string) {
    feedbackWord = word;
    feedback = 'bonus';
    bonusWords = [...bonusWords, word];
    playComboSound(settings.sound, run.answer(true));
  }
  function shuffleLetters() {
    if (celebration) return;
    noteGameInput();
    clearInput();
    currentRound = { ...currentRound, letters: shuffle(currentRound.letters, Math.random) };
    haptic('tap');
  }
  function noteAlreadyFound(word: string) {
    feedbackWord = word;
    feedback = 'repeat';
    haptic('select');
    foundAgainWord = word;
    if (foundAgainTimer !== null) window.clearTimeout(foundAgainTimer);
    foundAgainTimer = window.setTimeout(() => {
      foundAgainWord = null;
      foundAgainTimer = null;
    }, 650);
  }
  function pressLetter(letter: string) {
    if (celebration || typedWord.length >= maxWordLength) return;
    noteGameInput();
    feedback = null;
    feedbackWord = '';
    explainOpen = false;
    const next = typedWord + letter;
    if (!currentRound.words.some((word) => word.startsWith(next))) {
      // Doesn't lead toward any word in this round — flash it as a wrong attempt and start over.
      noteMiss(next);
      typedWord = '';
      return;
    }
    typedWord = next;
    haptic('tap');
    const match = currentRound.words.find((word) => word === next && !solvedSet.has(word));
    if (match) {
      submitWord(match);
      typedWord = '';
      return;
    }
    // Retyped a word that is already in the grid and leads nowhere new: say so and start over,
    // rather than leaving the input stuck on it until the next letter flags a miss.
    if (solvedSet.has(next) && !currentRound.words.some((word) => !solvedSet.has(word) && word.startsWith(next))) {
      noteAlreadyFound(next);
      typedWord = '';
    }
  }
  function removeTypedLetter() {
    if (celebration || !typedWord) return;
    noteGameInput();
    feedback = null;
    feedbackWord = '';
    explainOpen = false;
    typedWord = typedWord.slice(0, -1);
  }
  function position(index: number, total: number, outward = 0) {
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
    const radius = LETTER_RADIUS + outward;
    return { x: CIRCLE + radius * Math.cos(angle), y: CIRCLE + radius * Math.sin(angle) };
  }
  function pointFromEvent(event: PointerEvent) {
    const rect = circleEl?.getBoundingClientRect();
    if (!rect) return null;
    return { x: ((event.clientX - rect.left) / rect.width) * 292, y: ((event.clientY - rect.top) / rect.height) * 292 };
  }
  function nearestLetter(point: { x: number; y: number }) {
    let closest = -1;
    let distance = Infinity;
    circleLetters.forEach((_letter, index) => {
      const letter = position(index, circleLetters.length);
      const nextDistance = Math.hypot(point.x - letter.x, point.y - letter.y);
      if (nextDistance < distance) {
        distance = nextDistance;
        closest = index;
      }
    });
    return distance < 36 ? closest : -1;
  }
  function chooseLetter(index: number) {
    if (celebration || selectedPath.includes(index)) return;
    noteGameInput();
    feedback = null;
    feedbackWord = '';
    explainOpen = false;
    selectedPath = [...selectedPath, index];
    haptic('tap');
  }
  // A press that moves is a drag (it submits on release); a press that stays is a click, which only
  // appends its letter so that clicking G then A builds "GA" instead of losing each one-letter path.
  let pointerMoved = false;
  let pointerStart = { x: 0, y: 0 };
  let clickChain = false;
  function startSwipe(event: PointerEvent, knownIndex = -1) {
    if (celebration) return;
    event.preventDefault();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    isDragging = true;
    pointerMoved = false;
    pointerStart = { x: event.clientX, y: event.clientY };
    feedback = null;
    feedbackWord = '';
    explainOpen = false;
    const point = pointFromEvent(event);
    const index = knownIndex >= 0 ? knownIndex : point ? nearestLetter(point) : -1;
    // A click keeps building the word; a fresh press or a press on empty space starts over.
    if (!clickChain || index < 0) selectedPath = [];
    clickChain = false;
    if (index >= 0) chooseLetter(index);
  }
  function extendSwipe(event: PointerEvent) {
    if (!isDragging) return;
    // Swallow the jitter of a click until the pointer has really travelled.
    if (!pointerMoved) {
      if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) < 6) return;
      pointerMoved = true;
    }
    const point = pointFromEvent(event);
    if (!point) return;
    const index = nearestLetter(point);
    if (index < 0 || index === selectedPath.at(-1)) return;
    // Sliding back onto the previous letter takes the last one back, so a slip doesn't cost the whole word.
    if (selectedPath.length > 1 && index === selectedPath.at(-2)) {
      selectedPath = selectedPath.slice(0, -1);
      haptic('tap');
      return;
    }
    chooseLetter(index);
  }
  function endSwipe() {
    if (!isDragging) return;
    isDragging = false;
    if (!pointerMoved) {
      // Keep a clicked word open for more clicks; Enter or Check submits it.
      clickChain = selectedPath.length > 0;
      return;
    }
    clickChain = false;
    submitSelection();
  }
  function submitSelection() {
    if (selectedPath.length < 2) {
      selectedPath = [];
      return;
    }
    const word = activeWord;
    if (currentRound.words.includes(word) && !solvedSet.has(word)) {
      submitWord(word);
    } else if (solvedSet.has(word) || bonusWords.includes(word)) {
      noteAlreadyFound(word);
    } else if (word.length > 2 && wordDefinitions[settings.lang][word]) {
      noteBonus(word);
    } else {
      noteMiss(word);
    }
    selectedPath = [];
  }
  function clearInput() {
    selectedPath = [];
    typedWord = '';
  }
  /**
   * Physical keyboard play. Definitions mode types like the on-screen keys; the wheel takes a
   * letter key as the next unused bubble with that letter, Enter submits, Backspace takes one
   * back and Escape clears.
   */
  function handleKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || celebration || isDragging) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
    // Enter and Space on a focused button or link belong to that control.
    if ((event.key === 'Enter' || event.key === ' ') && target?.closest('button, a')) return;
    if (event.key === 'Escape') {
      if (!selectedPath.length && !typedWord) return;
      event.preventDefault();
      clearInput();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (showDefinitions) removeTypedLetter();
      else if (selectedPath.length) {
        noteGameInput();
        selectedPath = selectedPath.slice(0, -1);
      }
      return;
    }
    if (event.key === 'Enter') {
      if (showDefinitions) return;
      event.preventDefault();
      submitSelection();
      return;
    }
    if ([...event.key].length !== 1) return;
    const letters = [...event.key.normalize('NFC').toUpperCase()];
    if (!letters.every((letter) => /^\p{L}$/u.test(letter))) return;
    event.preventDefault();
    if (showDefinitions) {
      // ß arrives as SS, matching how round words are uppercased.
      for (const letter of letters) pressLetter(letter);
      return;
    }
    for (const letter of letters) {
      const index = circleLetters.findIndex((entry, position) => entry === letter && !selectedPath.includes(position));
      if (index >= 0) chooseLetter(index);
    }
  }
  // The next step takes the focus from the keys, without scrolling the page.
  const takeFocus = (node: HTMLElement) => node.focus({ preventScroll: true });
  function pathPoints() {
    return selectedPath
      .map((index) => {
        const point = position(index, circleLetters.length, LETTER_BUBBLE_OUTWARD);
        return `${point.x},${point.y}`;
      })
      .join(' ');
  }
  function formatDuration(duration: number | null) {
    const seconds = Math.floor((duration ?? 0) / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
  function inRange(row: number, col: number) {
    return grid.cells.get(cellKey(row, col));
  }
  function isWordStart(row: number, col: number, orientation: 'across' | 'down') {
    return grid.placements.some((entry) => entry.orientation === orientation && entry.row === row && entry.col === col);
  }
  function isWordEnd(row: number, col: number, orientation: 'across' | 'down') {
    return grid.placements.some(
      (entry) =>
        entry.orientation === orientation &&
        row === entry.row + (orientation === 'down' ? entry.word.length - 1 : 0) &&
        col === entry.col + (orientation === 'across' ? entry.word.length - 1 : 0),
    );
  }
</script>

<svelte:window onpointerup={endSwipe} onpointercancel={endSwipe} onkeydown={handleKeydown} />

<section class="circle-stage" aria-label={stageLabel}>
  <h1 class="sr-only">{stageLabel}</h1>

  <header class="circle-top">
    <SessionDots {dots} label={labels.progress} />
    <RunHud {run} />
  </header>

  {#if over}
    <div class="circle-over">
      <RunResult {run} character="lilith">
        <p class="round-time">{labels.time} <b>{formatDuration(completedDuration)}</b></p>
        <RoundWords
          entries={[...solvedWords, ...bonusWords].map((word) => ({ word, clean: !helpedWords.includes(word) }))}
          language={settings.lang}
        />
        {#snippet actions()}
          <button
            type="button"
            class="btn-play btn-play-go disabled:cursor-wait disabled:opacity-80"
            onclick={continueRound}
            disabled={loadingNextRound}
            aria-busy={loadingNextRound}
            {@attach takeFocus}
          >
            {#if loadingNextRound}<IconProgressActivity
                class="w-[.85rem] h-[.85rem] animate-[startup-spin_1s_linear_infinite] motion-reduce:animate-none"
                aria-hidden="true"
              />{/if}
            <span>{labels.continue}</span>
          </button>
        {/snippet}
      </RunResult>
    </div>
  {:else}
    <div
      class="circle-board-area relative min-h-[120px] min-[580px]:min-h-[150px] flex-1 mt-0 [transition:transform_.16s_cubic-bezier(.23,1,.32,1)] motion-reduce:animate-none {shakeGrid
        ? 'animate-[shake_.28s_cubic-bezier(.23,1,.32,1)]'
        : ''}"
      role="group"
      aria-label={labels.grid}
    >
      <div
        class="board-frame relative z-[1] flex-1 min-w-0 min-h-0 overflow-auto grid place-items-center p-[clamp(.65rem,3vw,1.25rem)] rounded-[22px_14px_20px_15px/15px_20px_14px_22px] [overscroll-behavior:contain] [touch-action:pan-x_pan-y] border-2 border-[rgba(23,42,69,.16)] bg-[linear-gradient(90deg,rgba(255,253,247,.3),rgba(255,253,247,.08)_18%,rgba(255,253,247,.08)_82%,rgba(255,253,247,.3))] shadow-[inset_0_0_0_6px_rgba(255,253,247,.15)] outline-0 [scrollbar-color:rgba(23,42,69,.4)_transparent]"
      >
        <div
          data-circle-grid
          class="relative grid w-max min-w-[calc(var(--cell-size)*3)]"
          style:--cols={grid.maxCol - grid.minCol + 1}
          style:--rows={grid.maxRow - grid.minRow + 1}
        >
          {#each Array(grid.maxRow - grid.minRow + 1) as _, rowIndex}
            {#each Array(grid.maxCol - grid.minCol + 1) as _, colIndex}
              {@const row = grid.minRow + rowIndex}{@const col = grid.minCol + colIndex}{@const cell = inRange(
                row,
                col,
              )}
              {@const solved = solvedCells.has(cellKey(row, col))}
              {@const hinted = hintedCells.has(cellKey(row, col)) && !solved}
              {@const typingLetter = typingCells.get(cellKey(row, col))}
              {@const typing = typingLetter !== undefined && !solved}
              {@const foundAgain = solved && foundAgainCells.has(cellKey(row, col))}
              {@const number = cellNumbers.get(cellKey(row, col))}
              {#if cell}
                <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
                <div
                  class="circle-cell aspect-square min-w-0 grid place-items-center rounded-[4px] border border-[#172a45] bg-[#fffdf7] text-[#172a45] text-[length:calc(var(--cell-size)*.5)] font-extrabold leading-none uppercase [transition:background_.18s_ease,color_.18s_ease,transform_.18s_cubic-bezier(.23,1,.32,1)] motion-reduce:animate-none"
                  class:border-l-4={isWordStart(row, col, 'across')}
                  class:border-r-4={isWordEnd(row, col, 'across')}
                  class:border-t-4={isWordStart(row, col, 'down')}
                  class:border-b-4={isWordEnd(row, col, 'down')}
                  class:z-[1]={hinted || typing}
                  class:outline={hinted || typing}
                  class:outline-[3px]={hinted || typing}
                  class:outline-offset-[-4px]={hinted || typing}
                  class:outline-primary={hinted}
                  class:outline-[#4a72c9]={typing}
                  class:bg-[#fff7dd]={hinted}
                  class:bg-[#eaf0ff]={typing}
                  class:text-[#4a72c9]={typing && typingLetter}
                  class:bg-primary={solved}
                  class:scale-[.965]={solved}
                  class:animate-[solve-cell_.32s_cubic-bezier(.23,1,.32,1)]={solved}
                  class:found-again={foundAgain}
                  class:is-active={activeWordCells.has(cellKey(row, col))}
                  class:is-wrong={wrongCells.has(cellKey(row, col))}
                  class:cursor-pointer={showDefinitions}
                  role={showDefinitions ? 'button' : undefined}
                  tabindex={showDefinitions ? (rovingCellKey === cellKey(row, col) ? 0 : -1) : undefined}
                  onclick={showDefinitions ? () => revealCellDefinition(row, col) : undefined}
                  onfocus={showDefinitions ? () => (activeCellKey = cellKey(row, col)) : undefined}
                  data-row={row}
                  data-col={col}
                  onkeydown={showDefinitions ? (event) => onCellKeydown(event, row, col) : undefined}
                  aria-label={solved
                    ? `${cell.letter}. ${labels.correct}`
                    : showDefinitions
                      ? labels.showDefinition
                      : labels.emptyCell}
                >
                  {#if number}<span class="cell-number" aria-hidden="true">{number}</span>{/if}
                  {#if solved}
                    <span class="cell-letter is-solved relative z-[1] block leading-none" aria-hidden="true"
                      >{cell.letter}</span
                    >
                  {:else if typing}
                    {#key typingLetter}<span
                        class="cell-letter is-typing relative z-[1] block leading-none"
                        aria-hidden="true">{typingLetter}</span
                      >{/key}
                  {/if}
                </div>{:else}<div class="aspect-square"></div>{/if}
            {/each}
          {/each}
        </div>
      </div>
      <div class="circle-reg circle-reg-tl"></div>
      <div class="circle-reg circle-reg-tr"></div>
      <div class="circle-reg circle-reg-bl"></div>
      <div class="circle-reg circle-reg-br"></div>
    </div>

    <div
      class="circle-selection relative z-[1] flex-none pt-[.55rem] pb-[.35rem] text-center min-h-[70px] max-[579px]:pt-[.4rem] max-[579px]:pb-[.1rem] max-[579px]:min-h-[54px]"
      aria-live="polite"
    >
      <div
        class="clue-card relative isolate grid justify-items-center gap-[.15rem] w-[min(100%_-_1.1rem,40rem)] mx-auto pt-[.35rem] px-[.8rem] pb-[.3rem]"
        class:is-correct={feedback === 'correct' || feedback === 'bonus'}
        class:is-wrong={feedback === 'wrong'}
        class:is-repeat={feedback === 'repeat'}
      >
        {#if showDefinitions && hintDefinition}
          {#key revealedHintWord}<p class="clue-text" lang={settings.lang} dir={direction}>{hintDefinition}</p>{/key}
        {/if}
        {#key revealedHintWord}
          <div
            class="clue-line min-h-[2.1rem] inline-flex items-center justify-center gap-[.48rem] text-base-content/40 font-['DM_Serif_Display'] text-[clamp(1.35rem,5vw,1.75rem)] tracking-[.16em] leading-none"
            class:text-base-content={previewWord.length > 0 &&
              feedback !== 'wrong' &&
              !(feedback === 'correct' && !explainOpen)}
            class:text-error={feedback === 'wrong'}
          >
            {#if showDefinitions && hintDefinition && revealedHintWord && (!feedbackWord || typedWord)}
              <!-- The word as blanks, so its length helps; typed letters take their place. -->
              <span
                class="clue-blanks"
                lang={settings.lang}
                dir={direction}
                aria-label={typedWord || labels.tracePrompt}
                role="img"
              >
                {#each revealedHintWord.startsWith(typedWord) ? revealedHintWord : typedWord as _, at (at)}
                  <i class:typed={typedWord[at]}>{typedWord[at] ?? ''}</i>
                {/each}
              </span>
            {:else if hintDefinition && !previewWord}
              <span
                class="max-w-[min(32rem,74vw)] text-accent font-['DM_Sans'] text-[.95rem] font-bold tracking-[.01em] leading-[1.35] text-center"
                lang={settings.lang}
                dir={direction}>{hintDefinition}</span
              >
            {:else if explainOpen && feedback === 'correct'}
              <span
                class="max-w-[min(32rem,74vw)] text-accent font-['DM_Sans'] text-[.95rem] font-bold tracking-[.01em] leading-[1.35] text-center"
                lang={settings.lang}
                dir={direction}
                >{feedbackDefinition}<a
                  class="ms-1 text-primary font-extrabold underline decoration-2 underline-offset-2 whitespace-nowrap"
                  href={feedbackWiktionaryHref}
                  target="_blank"
                  rel="noreferrer">{labels.readMore}</a
                ></span
              >
            {:else if previewWord}
              <span
                class={feedback === 'correct' || feedback === 'bonus'
                  ? 'text-[#3f7a50] dark:text-[#7fc08f]'
                  : feedback === 'repeat'
                    ? 'opacity-60'
                    : ''}
                lang={settings.lang}
                dir={direction}>{previewWord}</span
              >{#if feedback === 'correct'}<IconCheck
                  class="w-[1.45rem] h-[1.45rem]"
                  aria-label={labels.correct}
                /><span class="sr-only">{labels.progress}</span>{#if feedbackDefinition}<button
                    type="button"
                    class="btn-play btn-play-soft btn-play-round btn-play-sm w-[1.45rem]! h-[1.45rem]! tracking-normal"
                    onclick={() => (explainOpen = true)}
                    aria-label={`${labels.explain}: ${feedbackSpelling}`}
                    ><IconHelp class="w-[.85rem] h-[.85rem]" aria-hidden="true" /></button
                  >{:else}<a
                    class="btn-play btn-play-soft btn-play-round btn-play-sm w-[1.45rem]! h-[1.45rem]! tracking-normal"
                    href={feedbackWiktionaryHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${labels.explain}: ${feedbackSpelling}`}
                    ><IconHelp class="w-[.85rem] h-[.85rem]" aria-hidden="true" /><span class="sr-only"
                      >{labels.explain}</span
                    ></a
                  >{/if}{:else if feedback === 'wrong'}<IconClose
                  class="w-[1.45rem] h-[1.45rem]"
                  aria-label={labels.wrong}
                />{:else if feedback === 'bonus'}<small class="clue-bonus"
                  ><IconStar aria-hidden="true" />{labels.bonus}</small
                >{:else if feedback === 'repeat'}<small
                  class="rounded-full border border-[rgba(23,42,69,.2)] px-[.5rem] py-[.18rem] text-accent font-['DM_Sans'] text-[.8125rem] font-extrabold tracking-[.07em] uppercase dark:border-[rgba(255,253,247,.25)]"
                  >{labels.alreadyFound}</small
                >{/if}
            {:else if showDefinitions}
              {coreReadout}
            {/if}
          </div>
        {/key}
        {#if !showDefinitions && hintDefinition && previewWord && !(explainOpen && feedback === 'correct')}<p
            class="mx-auto mt-[.15rem] max-w-[min(32rem,74vw)] truncate text-accent font-['DM_Sans'] text-[.8125rem] font-bold leading-[1.3]"
            lang={settings.lang}
            dir={direction}
          >
            {hintDefinition}
          </p>{/if}
        {#if tutorialPractice}<p
            class="flex items-center justify-center gap-[.5rem] mt-[.2rem] text-accent font-['DM_Sans'] text-[.8125rem] font-extrabold tracking-[.07em] uppercase"
          >
            <span>{labels.tutorial}</span><b class="text-base-content text-[.8125rem] tracking-[.11em]"
              >{tutorialHint}</b
            >
          </p>{/if}
      </div>
    </div>

    {#if showDefinitions}
      <div
        class="circle-keyboard relative flex-none grid place-items-center border-t border-[rgba(23,42,69,.16)] pt-[.65rem] pb-[max(.65rem,env(safe-area-inset-bottom))]"
      >
        <button type="button" class="btn-play btn-play-sun btn-play-sm definitions-hint" onclick={showIdleHint}
          ><IconHint aria-hidden="true" />{labels.idleHint}</button
        >
        <WordleKeyboard
          language={settings.lang}
          disabled={celebration}
          ariaLabel={labels.hint}
          onPress={pressLetter}
          onRemove={removeTypedLetter}
        />
      </div>
    {:else}
      <div
        class="circle-wheel relative flex-[0_0_clamp(230px,37svh,300px)] min-[580px]:flex-[0_0_clamp(230px,37svh,340px)] min-h-0 grid place-items-center border-t border-b border-[rgba(23,42,69,.16)]"
      >
        {#if selectedPath.length > 0}
          <!-- A clicked word has no release to submit it, so it gets its own controls in the same corners. -->
          <button
            type="button"
            class="btn-play btn-play-soft btn-play-sm wheel-start"
            onclick={clearInput}
            aria-label={labels.clear}><IconClose aria-hidden="true" /><span>{labels.clear}</span></button
          >
          <button
            type="button"
            class="btn-play btn-play-go btn-play-sm wheel-end"
            onclick={submitSelection}
            aria-label={labels.submit}><IconCheck aria-hidden="true" /><span>{labels.submit}</span></button
          >
        {:else}
          <button
            type="button"
            class="btn-play btn-play-sun btn-play-sm wheel-start"
            class:nudge={idleHintReady}
            onclick={showIdleHint}
            aria-label={labels.idleHint}><IconHint aria-hidden="true" /><span>{labels.idleHint}</span></button
          >
          <button
            type="button"
            class="btn-play btn-play-soft btn-play-round btn-play-sm wheel-end wheel-shuffle"
            onclick={shuffleLetters}
            aria-label={labels.shuffle}><IconShuffle aria-hidden="true" /></button
          >
        {/if}
        <svg
          bind:this={circleEl}
          viewBox="0 0 292 292"
          class="wheel-face [touch-action:none] overflow-visible select-none"
          role="application"
          aria-label={labels.hint}
          onpointerdown={(event) => startSwipe(event)}
          onpointermove={extendSwipe}
        >
          <circle
            cx={CIRCLE}
            cy={CIRCLE}
            r={LETTER_RADIUS}
            class="[fill:none] stroke-[#172a45] [stroke-width:1.1] opacity-[.28] dark:stroke-[#fffdf7]"
          /><circle
            cx={CIRCLE}
            cy={CIRCLE}
            r="68"
            class="[fill:none] stroke-[#172a45] [stroke-width:1] opacity-[.12] dark:stroke-[#fffdf7]"
          /><circle
            cx={CIRCLE}
            cy={CIRCLE}
            r="47"
            class="[fill:none] stroke-primary [stroke-width:1.8] opacity-90"
          /><path
            d="M124 146a22 22 0 1 0 44 0a22 22 0 1 1-44 0Z"
            class="fill-[#172a45] opacity-[.83] dark:fill-[#fffdf7]"
          />
          <text
            x={CIRCLE}
            y="142"
            text-anchor="middle"
            class={`font-['DM_Serif_Display'] text-[13px] tracking-[.08em] fill-[rgba(23,42,69,.52)] dark:fill-[rgba(255,253,247,.55)] ${activeWord.length > 0 ? 'fill-[#c98220] dark:fill-primary' : "fill-[#a0621d] font-['DM_Sans'] text-[10.8px] font-extrabold tracking-[.08em]"}`}
            >{coreReadout}</text
          ><text
            x={CIRCLE}
            y="161"
            text-anchor="middle"
            class="fill-[rgba(23,42,69,.5)] font-['DM_Sans'] text-[5.8px] font-extrabold tracking-[.18em] dark:fill-[rgba(255,253,247,.55)]"
            >{activeWord ? traceCaption : '·'}</text
          >
          {#if selectedPath.length > 1}<polyline
              points={pathPoints()}
              class="[fill:none] stroke-primary [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:10] opacity-90"
            />{/if}
          {#each circleLetters as letter, index (index)}
            {@const active = selectedPath.includes(index)}
            {@const point = position(index, circleLetters.length, active ? LETTER_BUBBLE_OUTWARD : 0)}
            <g
              transform={`translate(${point.x} ${point.y})`}
              class="circle-letter [cursor:crosshair] transition-transform duration-[220ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none"
              role="button"
              tabindex="0"
              aria-label={m.circle_letter({ letter }, { locale: settings.interfaceLocale })}
              onpointerdown={(event) => {
                event.stopPropagation();
                startSwipe(event, index);
              }}
              onkeydown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                /* Enter submits a started word; Space (or Enter with nothing selected) adds this letter. */ if (
                  event.key === 'Enter' &&
                  selectedPath.length > 0
                )
                  submitSelection();
                else chooseLetter(index);
              }}
            >
              <circle
                r="30"
                class="[transform-box:fill-box] [transform-origin:center] [transition:transform_.18s_cubic-bezier(.34,1.56,.64,1),fill_.18s_ease,stroke_.18s_ease] motion-reduce:transition-none {active
                  ? 'fill-primary stroke-[#c98220] scale-[1.066667] dark:stroke-primary'
                  : 'fill-[#fffdf7] stroke-[#172a45] [stroke-width:2] dark:fill-[#172a45] dark:stroke-[#fffdf7]'}"
              ></circle><text
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-[#172a45] font-['DM_Sans'] text-[20px] font-extrabold pointer-events-none">{letter}</text
              >
            </g>
          {/each}
        </svg>
      </div>
    {/if}
  {/if}
</section>

<style>
  /* ---- The stage -------------------------------------------------------------------- */
  .circle-stage {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    padding-block-start: var(--mode-pad-top);
    overflow-x: hidden;
    overflow-y: auto;
  }
  /* The content rows keep their own stacking context above the stage background. */
  .circle-board-area,
  .circle-selection,
  .circle-keyboard,
  .circle-wheel {
    position: relative;
    z-index: 1;
  }

  .circle-board-area {
    --board-pad-block: clamp(0.35rem, 1.2vw, 0.65rem);
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    min-width: 0;
    padding-block: var(--board-pad-block);
    padding-inline: var(--layout-gutter);
    background-color: color-mix(in oklch, #ede4d5 52%, transparent);
    background-image:
      linear-gradient(rgba(23, 42, 69, 0.022) 1px, transparent 1px),
      linear-gradient(90deg, rgba(23, 42, 69, 0.022) 1px, transparent 1px);
    background-size: 24px 24px;
    border-bottom: 2px solid rgba(23, 42, 69, 0.45);
  }
  :global(html.dark) .circle-board-area {
    background-color: color-mix(in oklch, #213a5d 76%, transparent);
    background-image:
      linear-gradient(rgba(255, 253, 247, 0.028) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 253, 247, 0.028) 1px, transparent 1px);
    border-bottom-color: color-mix(in oklch, var(--sun) 55%, transparent);
  }
  .circle-reg {
    position: absolute;
    z-index: 2;
    width: 13px;
    height: 13px;
    border: 0 solid var(--color-primary);
    pointer-events: none;
  }
  .circle-reg-tl,
  .circle-reg-tr {
    top: calc(var(--board-pad-block) + 1px);
  }
  .circle-reg-bl,
  .circle-reg-br {
    bottom: calc(var(--board-pad-block) + 1px);
  }
  .circle-reg-tl,
  .circle-reg-bl {
    inset-inline-start: max(calc(var(--layout-gutter) + 1px), calc(50% - 20rem + 1px));
  }
  .circle-reg-tr,
  .circle-reg-br {
    inset-inline-end: max(calc(var(--layout-gutter) + 1px), calc(50% - 20rem + 1px));
  }
  .circle-reg-tl,
  .circle-reg-tr {
    border-block-start-width: 2px;
  }
  .circle-reg-bl,
  .circle-reg-br {
    border-block-end-width: 2px;
  }
  .circle-reg-tl,
  .circle-reg-bl {
    border-inline-start-width: 2px;
  }
  .circle-reg-tr,
  .circle-reg-br {
    border-inline-end-width: 2px;
  }

  /* ---- Points and the words still missing, below the corner buttons -------------------- */
  .circle-top {
    position: relative;
    z-index: 1;
    display: grid;
    flex: none;
    justify-items: center;
    gap: 0.55rem;
    padding-block: 0 0.45rem;
    padding-inline: var(--layout-gutter);
  }

  /* The squares grow with the free space, so a small crossword does not get lost on the board. */
  .board-frame {
    width: 100%;
    max-width: 40rem;
    margin-inline: auto;
    container-type: size;
  }
  [data-circle-grid] {
    --cell-size: clamp(1.6rem, min(calc(100cqi / var(--cols)), calc(100cqb / var(--rows))), 3.4rem);
    grid-template-columns: repeat(var(--cols), var(--cell-size));
  }

  /* ---- Crossword cells --------------------------------------------------------------- */
  .circle-cell {
    position: relative;
    overflow: hidden;
    background: #fffdf7;
    color: #172a45;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.8),
      inset 0 -2px 0 rgba(23, 42, 69, 0.12),
      0 1px 0 rgba(23, 42, 69, 0.14);
  }
  /* A word being typed or just answered gets a dashed inner frame, like a circled clue. */
  .circle-cell::before {
    content: '';
    position: absolute;
    inset: 2px;
    z-index: 0;
    border: 1px dashed color-mix(in oklch, var(--skill-play) 65%, transparent);
    border-radius: 2px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.18s ease;
  }
  .circle-cell.is-active::before {
    opacity: 0.75;
  }
  .circle-cell.is-active:not(.is-solved) {
    background: color-mix(in oklch, var(--skill-play) 12%, #fffdf7);
    box-shadow:
      inset 0 0 0 2px color-mix(in oklch, var(--skill-play) 30%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.8),
      0 1px 0 rgba(23, 42, 69, 0.14);
  }
  .circle-cell.is-active.is-solved {
    outline: 2px solid color-mix(in oklch, var(--sun) 75%, transparent);
    outline-offset: -3px;
  }
  .circle-cell.is-wrong {
    border-color: #b54442;
    background: #f6dcd8;
    color: #8e2f2d;
  }
  :global(html.dark) .circle-cell:not(.is-solved) {
    border-color: rgba(255, 253, 247, 0.55);
    background: #1f3757;
    color: #fffdf7;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.12),
      inset 0 -2px 0 rgba(0, 0, 0, 0.25),
      0 1px 0 rgba(0, 0, 0, 0.3);
  }
  :global(html.dark) .circle-cell.is-active:not(.is-solved) {
    background: color-mix(in oklch, var(--skill-play) 28%, #1f3757);
  }
  :global(html.dark) .circle-cell.is-wrong {
    border-color: #d98b86;
    background: color-mix(in oklch, #b54442 35%, #1f3757);
    color: #ffe4e1;
  }

  .cell-number {
    position: absolute;
    inset-block-start: 1px;
    inset-inline-start: 2px;
    z-index: 2;
    color: rgba(23, 42, 69, 0.55);
    font-family: 'DM Sans', sans-serif;
    font-size: max(0.5rem, calc(var(--cell-size) * 0.24));
    font-weight: 900;
    letter-spacing: 0;
    line-height: 1;
  }
  :global(html.dark) .cell-number {
    color: rgba(255, 253, 247, 0.58);
  }

  .cell-letter.is-typing {
    animation: cell-pop 0.2s var(--ease-spring);
  }
  @keyframes cell-pop {
    from {
      opacity: 0.2;
      scale: 0.55;
    }
    65% {
      scale: 1.12;
    }
  }

  /* A word found a second time pops briefly in the grid; the cell's own transitions ease it back. */
  .found-again {
    background: #f7e2b0;
    transform: scale(1.06);
  }
  @media (prefers-reduced-motion: reduce) {
    .found-again {
      transform: scale(0.965);
    }
  }

  /* Both the definitions cells and the wheel letters are focusable, so keyboard focus needs a ring. */
  .circle-cell:focus-visible {
    outline: 3px dashed var(--sun);
    outline-offset: 2px;
  }
  .circle-letter:focus-visible circle {
    stroke: var(--sun);
    stroke-width: 4;
  }

  /* ---- Clue slip / index card -------------------------------------------------------- */
  .circle-selection {
    padding-inline: var(--layout-gutter);
    background:
      linear-gradient(90deg, transparent, rgba(23, 42, 69, 0.025) 22%, rgba(23, 42, 69, 0.025) 78%, transparent),
      color-mix(in oklch, #fffdf7 88%, transparent);
  }
  :global(html.dark) .circle-selection {
    background:
      linear-gradient(90deg, transparent, rgba(255, 253, 247, 0.04) 22%, rgba(255, 253, 247, 0.04) 78%, transparent),
      color-mix(in oklch, #172a45 90%, transparent);
  }
  .clue-card {
    width: min(100%, 36rem);
    border: 1.5px solid rgba(23, 42, 69, 0.25);
    border-radius: 10px 8px 11px 7px / 8px 11px 7px 10px;
    background: linear-gradient(180deg, rgba(255, 253, 247, 0.96), rgba(255, 253, 247, 0.82));
    box-shadow:
      2px 2px 0 rgba(23, 42, 69, 0.12),
      inset 0 0 0 1px rgba(255, 255, 255, 0.5);
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }
  /* The slip behind it: a second card peeking out. */
  .clue-card::before {
    content: '';
    position: absolute;
    inset-block: 4px -4px;
    inset-inline: 4px -4px;
    z-index: -1;
    border: 1px solid rgba(23, 42, 69, 0.16);
    border-radius: inherit;
    background: rgba(255, 253, 247, 0.55);
  }
  :global(html.dark) .clue-card {
    border-color: rgba(255, 253, 247, 0.28);
    background: linear-gradient(180deg, rgba(33, 58, 93, 0.96), rgba(33, 58, 93, 0.82));
    box-shadow:
      2px 2px 0 rgba(0, 0, 0, 0.35),
      inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  }
  :global(html.dark) .clue-card::before {
    border-color: rgba(255, 253, 247, 0.18);
    background: rgba(23, 42, 69, 0.6);
  }
  .clue-card.is-correct {
    border-color: rgba(52, 130, 77, 0.6);
    box-shadow:
      2px 2px 0 rgba(52, 130, 77, 0.22),
      inset 0 0 0 1px rgba(255, 255, 255, 0.5);
  }
  .clue-card.is-wrong {
    border-color: rgba(181, 68, 66, 0.62);
    animation: clue-wrong 0.28s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .clue-card.is-repeat {
    opacity: 0.86;
  }
  @keyframes clue-wrong {
    25% {
      translate: -4px 0;
    }
    55% {
      translate: 3px 0;
    }
    80% {
      translate: -2px 0;
    }
  }

  .clue-text {
    margin: 0;
    max-width: 32rem;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.35;
    text-align: center;
    text-wrap: balance;
    animation: clue-in 0.22s var(--ease-out);
  }
  .clue-blanks {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.25rem;
    font-size: 1.25rem;
    letter-spacing: 0;
  }
  .clue-blanks i {
    display: grid;
    place-items: center;
    width: 1.15em;
    height: 1.35em;
    border-bottom: 3px solid color-mix(in srgb, var(--text) 35%, transparent);
    font-style: normal;
  }
  .clue-blanks .typed {
    border-color: var(--sun);
    color: var(--text);
    animation: cell-pop 0.2s var(--ease-spring);
  }
  .clue-bonus {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.18rem 0.6rem;
    border: 2px solid var(--sun);
    border-radius: 999px;
    background: color-mix(in srgb, var(--sun) 20%, var(--surface));
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.8125rem;
    font-weight: 800;
    letter-spacing: 0;
    animation: play-pop 0.35s var(--ease-spring);
  }
  .clue-line {
    animation: clue-in 0.22s var(--ease-out);
  }
  @keyframes clue-in {
    from {
      opacity: 0;
      translate: 0 3px;
    }
  }

  /* ---- Round end -------------------------------------------------------------------- */
  .circle-over {
    position: relative;
    z-index: 1;
    flex: 1;
    display: grid;
    align-content: center;
    min-height: 0;
    padding-block: 0.5rem max(0.9rem, var(--mode-pad-bottom));
    padding-inline: var(--layout-gutter);
    overflow-y: auto;
  }
  .round-time {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }

  /* ---- Keyboard / wheel trays -------------------------------------------------------- */
  .circle-keyboard {
    grid-template-columns: minmax(0, 38rem);
    justify-content: center;
    padding-inline: var(--layout-gutter);
    padding-block-end: max(0.65rem, var(--mode-pad-bottom));
    background: color-mix(in oklch, #fffdf7 92%, transparent);
  }
  :global(html.dark) .circle-keyboard {
    background: color-mix(in oklch, #172a45 92%, transparent);
  }
  /* The keys measure their own container, so they need its width given. */
  .circle-keyboard > :global(.wordle-keyboard) {
    width: 100%;
  }
  .definitions-hint {
    justify-self: end;
    margin-block: 0 0.5rem;
    margin-inline: 0 0.8rem;
  }
  /* The letters stand a little outside the drawing's box, so it stays smaller than its tray. */
  .circle-wheel {
    container-type: size;
  }
  .wheel-face {
    width: min(82cqi, 88cqb, 20rem);
  }
  .wheel-start,
  .wheel-end {
    position: absolute;
    inset-block-end: max(0.7rem, var(--mode-pad-bottom));
    z-index: 2;
  }
  .wheel-start {
    inset-inline-start: max(0.7rem, calc(50% - 15rem));
  }
  .wheel-end {
    inset-inline-end: max(0.7rem, calc(50% - 15rem));
  }
  /* On the narrowest phones the outer letters need the corners, so the icons have to do. */
  @media (max-width: 24rem) {
    .wheel-start span,
    .wheel-end span {
      display: none;
    }
  }
  .wheel-shuffle {
    width: 2.75rem;
    height: 2.75rem;
  }
  .wheel-shuffle :global(svg) {
    width: 1.3rem;
    height: 1.3rem;
  }

  /* A wide but low window has no height for both: clue and letters go beside the crossword. */
  @media (min-width: 60rem) and (max-height: 47.5rem) {
    .circle-stage {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      grid-template-rows: auto auto minmax(0, 1fr);
    }
    .circle-top,
    .circle-over {
      grid-column: 1 / -1;
    }
    .circle-over {
      grid-row: 2 / -1;
    }
    .circle-board-area {
      grid-row: 2 / -1;
    }
    .circle-keyboard,
    .circle-wheel {
      align-content: center;
      border-block: 0;
    }
  }
  .nudge {
    animation: hint-nudge 1.6s ease-in-out infinite;
  }
  @keyframes hint-nudge {
    50% {
      scale: 1.08;
    }
  }
  .circle-wheel {
    background:
      radial-gradient(60% 55% at 50% 45%, color-mix(in oklch, var(--skill-play) 8%, transparent), transparent 70%),
      color-mix(in oklch, #fffdf7 92%, transparent);
  }
  :global(html.dark) .circle-wheel {
    background:
      radial-gradient(60% 55% at 50% 45%, color-mix(in oklch, var(--skill-play) 16%, transparent), transparent 70%),
      color-mix(in oklch, #172a45 92%, transparent);
  }

  @media (prefers-reduced-motion: reduce) {
    .cell-letter.is-typing,
    .clue-card,
    .clue-text,
    .clue-bonus,
    .clue-blanks .typed,
    .nudge,
    .clue-line {
      animation: none;
    }
  }
</style>
