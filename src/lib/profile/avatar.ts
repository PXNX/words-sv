import { lockedIn, type RewardId } from './cosmetics.js';

// The learner's own story character, put together on the profile page and in the intro. In the
// stories it stands in for Kumar (see stories.ts, fillName), drawn by StoryCharacter like the cast.
export type FaceShape = 'round' | 'oval' | 'wide' | 'square' | 'heart' | 'long' | 'pear';
export type EyeStyle = 'dots' | 'big' | 'lashes' | 'tiny' | 'sparkle' | 'sleepy' | 'almond' | 'wink' | 'starry';
export type NoseStyle = 'curve' | 'button' | 'round' | 'pointy' | 'wide' | 'long' | 'snub' | 'heart' | 'freckles';
// Afro and braids, and the head coverings many learners wear every day: a headscarf and a turban
// take the hair colour as their cloth colour.
export type AvatarHair =
  | 'short'
  | 'curly'
  | 'bob'
  | 'bun'
  | 'long'
  | 'messy'
  | 'spiky'
  | 'mohawk'
  | 'bald'
  | 'afro'
  | 'braids'
  | 'hijab'
  | 'turban';
// The last faces, eyes, noses, shirts, extras and colours are rewards for modes, achievements and high scores (see cosmetics.ts).
export type AvatarShirt =
  | 'plain'
  | 'stripes'
  | 'checked'
  | 'hoodie'
  | 'shirt'
  | 'blazer'
  | 'cardigan'
  | 'tshirt'
  | 'waistcoat'
  | 'tracht'
  | 'overalls'
  | 'tie'
  | 'sweater'
  | 'bowtie';
export type AvatarExtra =
  | 'none'
  | 'glasses'
  | 'shades'
  | 'beard'
  | 'moustache'
  | 'stubble'
  | 'headphones'
  | 'hearingAid'
  | 'kippah'
  | 'crown'
  | 'monocle'
  | 'tyrolean'
  | 'pencil'
  | 'kaiser'
  | 'toque'
  | 'straw'
  | 'wizard'
  | 'beret'
  | 'star'
  | 'party'
  | 'laurel'
  | 'mortarboard';

export type Avatar = {
  skin: string;
  face: FaceShape;
  eyes: EyeStyle;
  nose: NoseStyle;
  hairStyle: AvatarHair;
  hair: string;
  shirt: AvatarShirt;
  top: string;
  extra: AvatarExtra;
};

// Every choice, in the order the editor shows them. Colours are swatches rather than free pickers,
// so every combination stays in the storybook palette.
export const avatarChoices = {
  face: ['round', 'oval', 'wide', 'square', 'heart', 'long', 'pear'],
  skin: ['#f6d7bd', '#f0c9a8', '#e2b08c', '#d9a07a', '#c99068', '#9a6440', '#7a4a2e', '#5a3624'],
  eyes: ['dots', 'big', 'lashes', 'tiny', 'sparkle', 'sleepy', 'almond', 'wink', 'starry'],
  nose: ['curve', 'button', 'round', 'pointy', 'wide', 'long', 'snub', 'heart', 'freckles'],
  hairStyle: [
    'short',
    'curly',
    'bob',
    'bun',
    'long',
    'messy',
    'spiky',
    'mohawk',
    'bald',
    'afro',
    'braids',
    'hijab',
    'turban',
  ],
  hair: [
    '#15110e',
    '#3b2a20',
    '#7a4a2a',
    '#c4522e',
    '#e2c25a',
    '#d8d4cc',
    '#5b3a8a',
    '#3d6fd1',
    '#e86a9a',
    '#9fc6e8',
    '#2fae8f',
    '#ff7a3d',
    '#39ff14',
    '#ff5e62',
    '#00ced1',
    '#a64dff',
  ],
  shirt: [
    'plain',
    'stripes',
    'checked',
    'hoodie',
    'shirt',
    'blazer',
    'cardigan',
    'tshirt',
    'waistcoat',
    'tracht',
    'overalls',
    'tie',
    'sweater',
    'bowtie',
  ],
  top: [
    '#e6a527',
    '#d64b45',
    '#4b78c2',
    '#34824d',
    '#8a62b6',
    '#3f9a9c',
    '#172a45',
    '#fffdf7',
    '#f19a8a',
    '#d4af37',
    '#7fc8a9',
    '#7a2e4f',
    '#c0c6cf',
    '#2aabee',
    '#98ff98',
    '#191970',
    '#b76e79',
    '#ff6fb5',
  ],
  extra: [
    'none',
    'glasses',
    'shades',
    'beard',
    'moustache',
    'stubble',
    'headphones',
    'hearingAid',
    'kippah',
    'crown',
    'monocle',
    'tyrolean',
    'pencil',
    'kaiser',
    'toque',
    'straw',
    'wizard',
    'beret',
    'star',
    'party',
    'laurel',
    'mortarboard',
  ],
} as const satisfies { [K in keyof Avatar]: readonly Avatar[K][] };

export type AvatarPart = keyof typeof avatarChoices;
export const avatarParts = Object.keys(avatarChoices) as AvatarPart[];

export const defaultAvatar: Avatar = {
  skin: '#f0c9a8',
  face: 'round',
  eyes: 'dots',
  nose: 'curve',
  hairStyle: 'short',
  hair: '#3b2a20',
  shirt: 'plain',
  top: '#e6a527',
  extra: 'none',
};

// Rolls only offer what the learner already has: basic choices and rewards they have unlocked.
function pick<T>(items: readonly T[], part: AvatarPart, unlocked: readonly RewardId[]): T {
  const open = items.filter((item) => !lockedIn(part, String(item), unlocked));
  // `open` is never empty: every part has at least one unlocked choice for a fresh roll.
  return open[Math.floor(Math.random() * open.length)]!;
}
// A random character; extras stay rare enough that most rolls are a plain face.
export function randomAvatar(unlocked: readonly RewardId[] = []): Avatar {
  return {
    skin: pick(avatarChoices.skin, 'skin', unlocked),
    face: pick(avatarChoices.face, 'face', unlocked),
    eyes: pick(avatarChoices.eyes, 'eyes', unlocked),
    nose: pick(avatarChoices.nose, 'nose', unlocked),
    hairStyle: pick(avatarChoices.hairStyle, 'hairStyle', unlocked),
    hair: pick(avatarChoices.hair, 'hair', unlocked),
    shirt: pick(avatarChoices.shirt, 'shirt', unlocked),
    top: pick(avatarChoices.top, 'top', unlocked),
    extra: Math.random() < 0.4 ? 'none' : pick(avatarChoices.extra, 'extra', unlocked),
  };
}

// A fixed character for a seed (another player who never made an avatar): basic choices only.
export function seededAvatar(seed: number): Avatar {
  let state = Math.abs(Math.trunc(seed)) % 2147483647 || 1;
  const next = <T>(items: readonly T[], part: AvatarPart): T => {
    const open = items.filter((item) => !lockedIn(part, String(item), []));
    state = (state * 48271) % 2147483647;
    return open[state % open.length]!;
  };
  return {
    skin: next(avatarChoices.skin, 'skin'),
    face: next(avatarChoices.face, 'face'),
    eyes: next(avatarChoices.eyes, 'eyes'),
    nose: next(avatarChoices.nose, 'nose'),
    hairStyle: next(avatarChoices.hairStyle, 'hairStyle'),
    hair: next(avatarChoices.hair, 'hair'),
    shirt: next(avatarChoices.shirt, 'shirt'),
    top: next(avatarChoices.top, 'top'),
    extra: 'none',
  };
}

// Whatever was stored, only known choices come back; anything unknown falls back to the default.
export function parseAvatar(raw: string | null): Avatar | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (!value || typeof value !== 'object') return null;
    const avatar = { ...defaultAvatar };
    for (const part of avatarParts) {
      const choice = value[part];
      if ((avatarChoices[part] as readonly unknown[]).includes(choice))
        (avatar as Record<AvatarPart, unknown>)[part] = choice;
    }
    return avatar;
  } catch {
    return null;
  }
}
