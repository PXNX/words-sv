<script lang="ts">
  import { logAnswer } from '#lib/progress/eventLog.js';
  import { num } from '#lib/format/num.svelte.js';
  import { haptic } from '#lib/feedback/haptics.js';
  import ConfettiBurst from '#lib/feedback/ConfettiBurst.svelte';
  import { unlockCosmetic } from '#lib/profile/cosmetics.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playSuccessSound } from '#lib/feedback/sounds.js';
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
    type Placement,
    type Round,
    type StoredGame,
  } from './engine';
  import { isGridKey, nextGridCell } from './gridNav';
  import CircleScenery from './CircleScenery.svelte';
  import WordleKeyboard from '#lib/wordle/WordleKeyboard.svelte';
  import { keyboardLayoutFor } from '#lib/wordle/keyboardLayouts.js';
  import { scriptDirection } from '#lib/script/script.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import IconCheck from '~icons/material-symbols/check-circle-rounded';
  import IconClose from '~icons/material-symbols/cancel-rounded';
  import IconHelp from '~icons/material-symbols/question-mark-rounded';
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
  let feedback = $state<'correct' | 'wrong' | 'repeat' | null>(null);
  let feedbackWord = $state('');
  let shakeGrid = $state(false);
  let celebration = $state(
    !isPractice && initialGame ? initialGame.solvedWords.length === initialGame.words.length : false,
  );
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
  const wordTotal = $derived(currentRound.words.length);
  const wordSolved = $derived(solvedWords.length);
  // The first word still missing, so the HUD can pulse the next slot even after out-of-order solves.
  const nextWord = $derived(currentRound.words.find((word) => !solvedSet.has(word)) ?? null);
  const cellTotal = $derived(grid.cells.size);
  const cellFilled = $derived(solvedCells.size);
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
  function clearIdleHintTimer() {
    if (idleHintTimer !== null) window.clearTimeout(idleHintTimer);
    idleHintTimer = null;
  }
  function scheduleIdleHint(keepVisible = false) {
    if (typeof window === 'undefined') return;
    clearIdleHintTimer();
    idleHintReady = false;
    if (!keepVisible) revealedHintWord = null;
    if (celebration || currentRound.words.every((word) => solvedSet.has(word) || !wordDefinitions[settings.lang][word]))
      return;
    idleHintTimer = window.setTimeout(() => {
      revealedHintWord = null;
      idleHintReady = true;
    }, 60_000);
  }
  function noteGameInput() {
    // Restart the idle timer but keep any hint on screen: the player is usually acting on it.
    scheduleIdleHint(true);
  }
  function showIdleHint() {
    const candidates = currentRound.words.filter(
      (word) => !solvedSet.has(word) && Boolean(wordDefinitions[settings.lang][word]),
    );
    const target = candidates.length > 0 ? candidates[Math.floor(randomSeed() % candidates.length)]! : null;
    if (!target) return;
    revealedHintWord = target;
    hintUsed = true;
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
    startedAt = Date.now();
    completedDuration = null;
    hintUsed = false;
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
    // A found word already buzzes with its success sound; the last one gets the win rhythm.
    if (completed) haptic('win');
    playSuccessSound(settings.sound, 'circle');
    if (completed) {
      completedDuration = Math.max(0, Date.now() - startedAt);
      if (!tutorialPractice) {
        settings.recordRoundCompleted();
        void settings.recordStreak(showDefinitions ? 'definitions_completed' : 'circle_completed');
        if (!hintUsed && completedDuration <= FAST_ROUND_MS) unlockCosmetic(showDefinitions ? 'definitions' : 'circle');
      }
      celebration = true;
    }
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
      feedbackWord = next;
      feedback = 'wrong';
      shakeGrid = true;
      haptic('error');
      window.setTimeout(() => (shakeGrid = false), 280);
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
    } else if (solvedSet.has(word)) {
      noteAlreadyFound(word);
    } else {
      feedbackWord = word;
      feedback = 'wrong';
      shakeGrid = true;
      haptic('error');
      window.setTimeout(() => (shakeGrid = false), 280);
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
  function selectionAreaClasses() {
    // Colours and texture live in the component styles below; this only switches layout states.
    if (celebration)
      return 'circle-selection is-celebration relative z-[55] flex items-center justify-center min-h-[70px] max-[579px]:min-h-[64px] p-0';
    return 'circle-selection relative z-[1] flex-none pt-[.55rem] pb-[.35rem] text-center min-h-[70px] max-[579px]:pt-[.4rem] max-[579px]:pb-[.1rem] max-[579px]:min-h-[54px]';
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
  <CircleScenery variant={showDefinitions ? 'definitions' : 'crossword'} />
  <h1 class="sr-only">{stageLabel}</h1>

  <div
    class="circle-board-area relative min-h-[120px] min-[580px]:min-h-[150px] flex-1 mt-0 [transition:transform_.16s_cubic-bezier(.23,1,.32,1)] motion-reduce:animate-none {shakeGrid
      ? 'animate-[shake_.28s_cubic-bezier(.23,1,.32,1)]'
      : ''}"
    role="group"
    aria-label={labels.grid}
  >
    <!-- The round's own data, at a glance: round number, words found and cells filled. -->
    <div class="circle-hud flex items-center gap-[.45rem] px-[.15rem] leading-none font-['DM_Sans']">
      <span
        class="hud-round inline-flex items-baseline gap-[.18rem] pt-[.12rem] px-[.4rem] pb-[.1rem]"
        role="img"
        aria-label={`${stageLabel} ${roundNumber}`}
      >
        <span class="hud-round-mark" aria-hidden="true">№</span>
        <b aria-hidden="true">{roundNumber}</b>
      </span>
      <span class="hud-meter hud-words inline-flex items-center gap-[.34rem]" role="img" aria-label={labels.progress}>
        <span class="hud-pips flex gap-[.18rem]" aria-hidden="true">
          {#each currentRound.words as word (word)}
            <i class:done={solvedSet.has(word)} class:next={word === nextWord}></i>
          {/each}
        </span>
        <b aria-hidden="true">{wordSolved}<span>/{wordTotal}</span></b>
      </span>
      <span
        class="hud-meter hud-cells inline-flex items-center gap-[.34rem] ms-auto"
        role="img"
        aria-label={`${labels.grid} ${cellFilled}/${cellTotal}`}
      >
        <span class="hud-bar" aria-hidden="true"
          ><i style={`--fill:${cellTotal ? cellFilled / cellTotal : 0}`}></i></span
        >
        <b aria-hidden="true">{cellFilled}<span>/{cellTotal}</span></b>
      </span>
    </div>
    <div
      class="board-frame relative z-[1] flex-1 min-w-0 min-h-0 overflow-auto grid place-items-center p-[clamp(.65rem,3vw,1.25rem)] rounded-[22px_14px_20px_15px/15px_20px_14px_22px] [overscroll-behavior:contain] [touch-action:pan-x_pan-y] border-2 border-[rgba(23,42,69,.16)] bg-[linear-gradient(90deg,rgba(255,253,247,.3),rgba(255,253,247,.08)_18%,rgba(255,253,247,.08)_82%,rgba(255,253,247,.3))] shadow-[inset_0_0_0_6px_rgba(255,253,247,.15)] outline-0 [scrollbar-color:rgba(23,42,69,.4)_transparent]"
    >
      <div
        data-circle-grid
        class="relative grid w-max min-w-[calc(var(--cell-size)*3)] [--cell-size:clamp(1.85rem,8.2vw,2.4rem)]"
        style={`grid-template-columns: repeat(${grid.maxCol - grid.minCol + 1}, var(--cell-size));`}
      >
        {#each Array(grid.maxRow - grid.minRow + 1) as _, rowIndex}
          {#each Array(grid.maxCol - grid.minCol + 1) as _, colIndex}
            {@const row = grid.minRow + rowIndex}{@const col = grid.minCol + colIndex}{@const cell = inRange(row, col)}
            {@const solved = solvedCells.has(cellKey(row, col))}
            {@const hinted = hintedCells.has(cellKey(row, col)) && !solved}
            {@const typingLetter = typingCells.get(cellKey(row, col))}
            {@const typing = typingLetter !== undefined && !solved}
            {@const foundAgain = solved && foundAgainCells.has(cellKey(row, col))}
            {@const number = cellNumbers.get(cellKey(row, col))}
            {#if cell}
              <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
              <div
                class="circle-cell aspect-square min-w-0 grid place-items-center rounded-[4px] border border-[#172a45] bg-[#fffdf7] text-[#172a45] text-[clamp(.62rem,2.6vw,.92rem)] font-extrabold leading-none uppercase [transition:background_.18s_ease,color_.18s_ease,transform_.18s_cubic-bezier(.23,1,.32,1)] motion-reduce:animate-none"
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
    <div
      class="absolute z-[2] w-[13px] h-[13px] border-primary [border-style:solid] pointer-events-none top-[7px] left-[7px] [border-width:2px_0_0_2px]"
    ></div>
    <div
      class="absolute z-[2] w-[13px] h-[13px] border-primary [border-style:solid] pointer-events-none top-[7px] right-[7px] [border-width:2px_2px_0_0]"
    ></div>
    <div
      class="absolute z-[2] w-[13px] h-[13px] border-primary [border-style:solid] pointer-events-none bottom-[7px] left-[7px] [border-width:0_0_2px_2px]"
    ></div>
    <div
      class="absolute z-[2] w-[13px] h-[13px] border-primary [border-style:solid] pointer-events-none right-[7px] bottom-[7px] [border-width:0_2px_2px_0]"
    ></div>
  </div>

  <div class={selectionAreaClasses()} aria-live="polite">
    {#if celebration}
      <div
        class="round-end-card relative z-[56] flex items-center justify-center gap-[.6rem] w-full m-0 py-[.3rem] px-[clamp(.5rem,2vw,.9rem)]"
      >
        <ConfettiBurst active={celebration} />
        <span
          class="round-end-figure block w-[2.4rem] h-[3rem] flex-none [&_.story-character]:w-full [&_.story-character]:h-full"
          aria-hidden="true"><StoryCharacter id="lilith" mood="happy" /></span
        >
        <span class="round-end-copy grid gap-[.08rem] justify-items-start min-w-0 text-start">
          <strong
            class="text-success font-['DM_Serif_Display'] text-[1.05rem] font-normal tracking-[-.02em] leading-none"
            >{labels.allDone}</strong
          >
          <span class="round-end-progress">{labels.progress}</span>
          <small
            class="block text-base-content dark:text-base-content/74 font-['DM_Sans'] text-[.8125rem] font-extrabold tracking-[.06em] leading-[1.2] uppercase"
            >{labels.time}
            <b class="text-success font-['DM_Serif_Display'] text-[1rem] tracking-normal"
              >{formatDuration(completedDuration)}</b
            ></small
          >
          <span
            class="round-end-chips flex flex-wrap gap-[.16rem] max-w-[min(22rem,48vw)] mt-[.1rem]"
            aria-hidden="true"
            >{#each solvedWords as word (word)}<i lang={settings.lang} dir={direction}>{word}</i>{/each}</span
          >
        </span>
        <button
          class="btn-play btn-play-go btn-play-sm disabled:cursor-wait disabled:opacity-80"
          onclick={continueRound}
          disabled={loadingNextRound}
          aria-busy={loadingNextRound}
        >
          {#if loadingNextRound}<IconProgressActivity
              class="w-[.85rem] h-[.85rem] animate-[startup-spin_1s_linear_infinite] motion-reduce:animate-none"
              aria-hidden="true"
            />{/if}
          <span>{labels.continue}</span>
        </button>
      </div>
    {:else}
      {#if idleHintReady}<button
          class="btn-play btn-play-sm absolute z-[70] top-[.48rem] left-0 gap-[.3rem] px-[.6rem] text-accent opacity-0 translate-y-1 animate-[hint-fade-in_.28s_cubic-bezier(.23,1,.32,1)_forwards]"
          onclick={showIdleHint}
          ><IconHelp class="w-[.9rem] h-[.9rem]" aria-hidden="true" /><span>{labels.idleHint}</span></button
        >{/if}
      <div
        class="clue-card relative isolate grid justify-items-center gap-[.15rem] w-[min(100%_-_1.1rem,40rem)] mx-auto pt-[.35rem] px-[.8rem] pb-[.3rem]"
        class:is-correct={feedback === 'correct'}
        class:is-wrong={feedback === 'wrong'}
        class:is-repeat={feedback === 'repeat'}
      >
        {#key revealedHintWord}
          <span class="clue-stamp" aria-hidden="true"
            >{showDefinitions
              ? m.mode_definitions({}, { locale: settings.interfaceLocale })
              : m.mode_crossword({}, { locale: settings.interfaceLocale })}</span
          >
          <div
            class="clue-line min-h-[2.1rem] inline-flex items-center justify-center gap-[.48rem] text-base-content/40 font-['DM_Serif_Display'] text-[clamp(1.35rem,5vw,1.75rem)] tracking-[.16em] leading-none"
            class:text-base-content={previewWord.length > 0 &&
              feedback !== 'wrong' &&
              !(feedback === 'correct' && !explainOpen)}
            class:text-error={feedback === 'wrong'}
          >
            {#if hintDefinition && !previewWord}
              <span
                class="max-w-[min(32rem,74vw)] text-accent font-['DM_Sans'] text-[clamp(.63rem,2.5vw,.78rem)] font-bold tracking-[.01em] leading-[1.35] text-center"
                lang={settings.lang}
                dir={direction}>{hintDefinition}</span
              >
            {:else if explainOpen && feedback === 'correct'}
              <span
                class="max-w-[min(32rem,74vw)] text-accent font-['DM_Sans'] text-[clamp(.63rem,2.5vw,.78rem)] font-bold tracking-[.01em] leading-[1.35] text-center"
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
                class={feedback === 'correct' ? 'text-[#3f7a50]' : feedback === 'repeat' ? 'opacity-60' : ''}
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
                />{:else if feedback === 'repeat'}<small
                  class="rounded-full border border-[rgba(23,42,69,.2)] px-[.5rem] py-[.18rem] text-accent font-['DM_Sans'] text-[.8125rem] font-extrabold tracking-[.07em] uppercase dark:border-[rgba(255,253,247,.25)]"
                  >{labels.alreadyFound}</small
                >{/if}
            {:else if showDefinitions}
              {coreReadout}
            {/if}
          </div>
        {/key}
        {#if hintDefinition && previewWord && !(explainOpen && feedback === 'correct')}<p
            class="mx-auto mt-[.15rem] max-w-[min(32rem,74vw)] truncate text-accent font-['DM_Sans'] text-[clamp(.58rem,2.2vw,.7rem)] font-bold leading-[1.3]"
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
      {#if !showDefinitions && selectedPath.length > 0}
        <!-- The wheel has no release-to-submit on a click, so the word being built gets explicit controls. -->
        <div class="mt-[.3rem] flex items-center justify-center gap-[.4rem]">
          <button type="button" class="btn-play btn-play-go btn-play-sm" onclick={submitSelection}
            >{labels.submit}</button
          >
          <button type="button" class="btn-play btn-play-soft btn-play-sm" onclick={clearInput}>{labels.clear}</button>
        </div>
      {/if}
    {/if}
  </div>

  {#if showDefinitions}
    <div
      class="circle-keyboard relative flex-none grid place-items-center border-t border-[rgba(23,42,69,.16)] pt-[.65rem] pb-[max(.65rem,env(safe-area-inset-bottom))]"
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
      class="circle-wheel relative flex-[0_0_clamp(214px,34svh,270px)] min-[580px]:flex-[0_0_clamp(214px,34svh,340px)] min-h-0 grid place-items-center border-t border-b border-[rgba(23,42,69,.16)]"
    >
      <svg
        bind:this={circleEl}
        viewBox="0 0 292 292"
        class="w-[min(100%,238px)] min-[580px]:w-[min(292px,31svh)] [touch-action:none] overflow-visible select-none"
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
</section>

<style>
  /* ---- The stage -------------------------------------------------------------------- */
  .circle-stage {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
  }
  /* The content rows paint above the stage art (the scenery keeps its own absolute layer). */
  .circle-board-area,
  .circle-selection,
  .circle-keyboard,
  .circle-wheel {
    position: relative;
    z-index: 1;
  }

  .circle-board-area {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: clamp(0.35rem, 1.6vw, 0.7rem);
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

  /* ---- HUD -------------------------------------------------------------------------- */
  .circle-hud {
    color: var(--ink);
  }
  :global(html.dark) .circle-hud {
    color: #fffdf7;
  }
  .hud-round {
    border: 1.5px solid color-mix(in oklch, var(--ink) 35%, transparent);
    border-radius: 5px 4px 6px 4px / 4px 6px 4px 5px;
    background: color-mix(in oklch, #fffdf7 72%, transparent);
    box-shadow: 1px 1px 0 color-mix(in oklch, var(--ink) 18%, transparent);
  }
  :global(html.dark) .hud-round {
    border-color: rgba(255, 253, 247, 0.3);
    background: rgba(23, 42, 69, 0.55);
    box-shadow: 1px 1px 0 rgba(0, 0, 0, 0.3);
  }
  .hud-round-mark {
    color: var(--clay);
    font-family: 'DM Serif Display', serif;
    font-size: 0.72rem;
  }
  :global(html.dark) .hud-round-mark {
    color: var(--sun);
  }
  .hud-round b {
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.03em;
  }

  .hud-pips i {
    width: 0.42rem;
    height: 0.42rem;
    border: 1.5px solid color-mix(in oklch, var(--ink) 38%, transparent);
    border-radius: 50%;
    background: transparent;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease,
      scale 0.2s var(--ease-spring);
  }
  .hud-pips i.done {
    border-color: color-mix(in oklch, var(--skill-play) 70%, var(--ink));
    background: var(--skill-play);
  }
  .hud-pips i.next {
    border-color: var(--sun);
    box-shadow: 0 0 0 2px color-mix(in oklch, var(--sun) 28%, transparent);
    animation: hud-pip 1.5s ease-in-out infinite;
  }
  :global(html.dark) .hud-pips i {
    border-color: rgba(255, 253, 247, 0.38);
  }
  :global(html.dark) .hud-pips i.done {
    border-color: var(--skill-play);
  }
  @keyframes hud-pip {
    50% {
      scale: 1.25;
    }
  }

  .hud-meter b {
    font-size: 0.66rem;
    font-weight: 900;
    letter-spacing: 0.03em;
  }
  .hud-meter b span {
    opacity: 0.5;
  }
  .hud-bar {
    width: clamp(2.4rem, 10vw, 4.5rem);
    height: 0.34rem;
    overflow: hidden;
    border: 1px solid color-mix(in oklch, var(--ink) 35%, transparent);
    border-radius: 999px;
    background: color-mix(in oklch, #fffdf7 55%, transparent);
  }
  :global(html.dark) .hud-bar {
    border-color: rgba(255, 253, 247, 0.3);
    background: rgba(23, 42, 69, 0.5);
  }
  .hud-bar i {
    display: block;
    width: calc(var(--fill, 0) * 100%);
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--sun), var(--skill-play));
    transition: width 0.3s var(--ease-out);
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
    top: 1px;
    left: 2px;
    z-index: 2;
    color: rgba(23, 42, 69, 0.55);
    font-family: 'DM Sans', sans-serif;
    font-size: clamp(0.34rem, 1.4vw, 0.48rem);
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
    inset: 4px -4px -4px 4px;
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

  /* A little rubber stamp on the card's corner: the mode's own name. */
  .clue-stamp {
    position: absolute;
    top: -0.5rem;
    right: 0.55rem;
    z-index: 2;
    padding: 0.08rem 0.34rem;
    border: 1.5px solid color-mix(in oklch, var(--clay) 65%, transparent);
    border-radius: 3px;
    background: color-mix(in oklch, #fffdf7 92%, transparent);
    color: var(--clay);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.46rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    line-height: 1.4;
    text-transform: uppercase;
    rotate: -2.5deg;
    opacity: 0.85;
    animation: stamp-in 0.22s var(--ease-spring);
  }
  :global(html.dark) .clue-stamp {
    border-color: color-mix(in oklch, var(--sun) 65%, transparent);
    background: #213a5d;
    color: var(--sun);
  }
  @keyframes stamp-in {
    from {
      opacity: 0;
      scale: 1.5;
      rotate: -8deg;
    }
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

  /* ---- Round-end card --------------------------------------------------------------- */
  .round-end-card {
    color: var(--color-success);
    animation: completion-in 0.24s cubic-bezier(0.23, 1, 0.32, 1) both;
  }
  .round-end-progress {
    color: var(--ink);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  :global(html.dark) .round-end-progress {
    color: rgba(255, 253, 247, 0.8);
  }
  .round-end-chips i {
    padding: 0.04rem 0.3rem;
    border: 1px solid rgba(52, 130, 77, 0.4);
    border-radius: 999px;
    background: rgba(52, 130, 77, 0.1);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.56rem;
    font-style: normal;
    font-weight: 900;
    letter-spacing: 0.04em;
  }
  @media (max-width: 579px) {
    .round-end-card {
      gap: 0.4rem;
    }
    .round-end-chips {
      display: none;
    }
  }

  /* ---- Keyboard / wheel trays -------------------------------------------------------- */
  .circle-keyboard {
    background: color-mix(in oklch, #fffdf7 92%, transparent);
  }
  :global(html.dark) .circle-keyboard {
    background: color-mix(in oklch, #172a45 92%, transparent);
  }
  /* Index-card tabs along the keyboard's top edge. */
  .circle-keyboard::before {
    content: '';
    position: absolute;
    top: 0;
    left: 9%;
    right: 9%;
    height: 0.28rem;
    background: repeating-linear-gradient(
      90deg,
      color-mix(in oklch, var(--skill-play) 38%, transparent) 0 0.9rem,
      transparent 0.9rem 1.5rem
    );
    pointer-events: none;
    opacity: 0.8;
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
    .clue-stamp,
    .clue-line,
    .hud-pips i.next,
    .round-end-card {
      animation: none;
    }
  }
</style>
