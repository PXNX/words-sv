import type { Component } from 'svelte';
import { m } from '#lib/paraglide/messages.js';
import type { Locale } from '#lib/paraglide/runtime.js';
import type { HomeModeId } from '#lib/today/homeModes.js';
import type { RoomGame } from './protocol.js';
import type { RaceGame } from './protocol.js';
import type { RaceProps } from './races/race.js';
import IconWordle from '~icons/fluent-emoji-flat/green-square';
import IconHangman from '~icons/fluent-emoji-flat/balloon';
import IconAnagram from '~icons/fluent-emoji-flat/input-latin-letters';
import IconPairs from '~icons/fluent-emoji-flat/joker';
import IconQuiz from '~icons/fluent-emoji-flat/high-voltage';
import IconCircle from '~icons/fluent-emoji-flat/ferris-wheel';
import IconScribble from '~icons/fluent-emoji-flat/artist-palette';
import IconTaboo from '~icons/fluent-emoji-flat/speech-balloon';

type Text = (inputs: Record<string, never>, options: { locale: Locale }) => string;

/** How each game shows itself in the lobby, and which mode of the app it belongs to. */
export const roomGames: Record<
  RoomGame,
  { icon: Component; name: Text; hint: Text; colour: string; mode: HomeModeId }
> = {
  quiz: { icon: IconQuiz, name: m.room_quiz, hint: m.room_hint_quiz, colour: 'var(--skill-words)', mode: 'vocab' },
  wordle: {
    icon: IconWordle,
    name: m.mode_wordle,
    hint: m.room_hint_wordle,
    colour: 'var(--skill-grammar)',
    mode: 'wordle',
  },
  hangman: {
    icon: IconHangman,
    name: m.mode_hangman,
    hint: m.room_hint_hangman,
    colour: 'var(--skill-speak)',
    mode: 'hangman',
  },
  anagram: {
    icon: IconAnagram,
    name: m.mode_anagram,
    hint: m.room_hint_anagram,
    colour: 'var(--skill-hear)',
    mode: 'anagram',
  },
  pairs: { icon: IconPairs, name: m.mode_pairs, hint: m.room_hint_pairs, colour: 'var(--skill-write)', mode: 'pairs' },
  circle: {
    icon: IconCircle,
    name: m.mode_crossword,
    hint: m.room_hint_circle,
    colour: 'var(--skill-play)',
    mode: 'circle',
  },
  scribble: {
    icon: IconScribble,
    name: m.mode_scribble,
    hint: m.room_hint_scribble,
    colour: 'var(--skill-read)',
    mode: 'scribble',
  },
  taboo: { icon: IconTaboo, name: m.mode_taboo, hint: m.room_hint_taboo, colour: 'var(--skill-speak)', mode: 'taboo' },
};

/** Each race is its own chunk: a match only loads the game it plays. */
export const raceComponents: Record<RaceGame, () => Promise<{ default: Component<RaceProps> }>> = {
  wordle: () => import('./races/WordleRace.svelte'),
  hangman: () => import('./races/HangmanRace.svelte'),
  anagram: () => import('./races/AnagramRace.svelte'),
  pairs: () => import('./races/PairsRace.svelte'),
  quiz: () => import('./races/QuizRace.svelte'),
  circle: () => import('./races/CircleRace.svelte'),
};
