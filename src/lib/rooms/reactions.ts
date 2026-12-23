import type { Component } from 'svelte';
import type { Reaction } from './protocol.js';
import IconClap from '~icons/fluent-emoji-flat/clapping-hands';
import IconLaugh from '~icons/fluent-emoji-flat/face-with-tears-of-joy';
import IconWow from '~icons/fluent-emoji-flat/face-with-open-mouth';
import IconFire from '~icons/fluent-emoji-flat/fire';
import IconHeart from '~icons/fluent-emoji-flat/red-heart';
import IconThink from '~icons/fluent-emoji-flat/thinking-face';

/** The picture of each reaction; the emoji names it for screen readers in every language. */
export const reactionIcons: Record<Reaction, { icon: Component; emoji: string }> = {
  clap: { icon: IconClap, emoji: '👏' },
  laugh: { icon: IconLaugh, emoji: '😂' },
  wow: { icon: IconWow, emoji: '😮' },
  fire: { icon: IconFire, emoji: '🔥' },
  heart: { icon: IconHeart, emoji: '❤️' },
  think: { icon: IconThink, emoji: '🤔' },
};
