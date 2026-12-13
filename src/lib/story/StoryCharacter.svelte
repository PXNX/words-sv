<script lang="ts">
  import type { CharacterId, HeldItem, Mood } from './stories';
  import type { Avatar } from '#lib/profile/avatar.js';
  import { settings } from '#lib/state/settings.svelte.js';

  // `mouth` (0–1) is driven by the lip sync while this character's line is read aloud; null otherwise.
  // `holding` puts an item in their hand (or, for Lilith, in a bowl at her paws); `still` stops the
  // blinking and wagging, for the small faces in the transcript. `avatar` draws a learner's own
  // character instead; Kumar is drawn as the learner's character whenever they have made one.
  let {
    id,
    talking = false,
    label = '',
    mood: feeling = 'neutral',
    mouth = null,
    holding = null,
    still = false,
    avatar = null,
    walking = false,
    purring = false,
  }: {
    id: CharacterId;
    talking?: boolean;
    label?: string;
    mood?: Mood;
    mouth?: number | null;
    holding?: HeldItem | null;
    still?: boolean;
    avatar?: Avatar | null;
    walking?: boolean;
    purring?: boolean;
  } = $props();
  // The animals know the five basic moods; the finer ones map onto the closest of those.
  const animalMoods: Record<Mood, Mood> = {
    neutral: 'neutral',
    happy: 'happy',
    sad: 'sad',
    surprised: 'surprised',
    curious: 'curious',
    angry: 'sad',
    worried: 'sad',
    laughing: 'happy',
    sleepy: 'neutral',
  };
  const lipSynced = $derived(mouth !== null);
  // A sliver of mouth stays visible between syllables, so the lips never vanish mid-sentence.
  const mouthScale = $derived(mouth === null ? undefined : `scaleY(${Math.max(0.12, mouth).toFixed(3)})`);

  // Gradient ids must be unique per instance: the same character can be on screen several times.
  const uid = $props.id();

  // `build` widens the body (and, for 'wide', the face); `accent` colours an apron or a pair of
  // overalls; `checked` lays a check pattern over the top.
  // `face`, `eyes`, `nose` and `striped` are only picked by learners for their own character.
  type Look = {
    skin: string;
    hair: string;
    hairStyle:
      | 'bun'
      | 'short'
      | 'curly'
      | 'bob'
      | 'bald'
      | 'messy'
      | 'long'
      | 'spiky'
      | 'mohawk'
      | 'afro'
      | 'braids'
      | 'hijab'
      | 'turban';
    hearingAid?: boolean;
    kippah?: boolean;
    top: string;
    face?: Avatar['face'];
    eyes?: Avatar['eyes'];
    nose?: Avatar['nose'];
    striped?: boolean;
    glasses?: boolean;
    monocle?: boolean;
    beard?: boolean;
    stubble?: boolean;
    moustache?: boolean | 'kaiser';
    hat?:
      | 'tyrolean'
      | 'crown'
      | 'police'
      | 'toque'
      | 'straw'
      | 'wizard'
      | 'beret'
      | 'star'
      | 'party'
      | 'laurel'
      | 'mortarboard'
      | undefined;
    headphones?: boolean;
    shades?: boolean;
    pencil?: boolean;
    build?: 'wide' | 'muscular';
    accent?: string;
    checked?: boolean;
    outfit:
      | 'plain'
      | 'hoodie'
      | 'cardigan'
      | 'apron'
      | 'blazer'
      | 'tie'
      | 'tracht'
      | 'waistcoat'
      | 'police'
      | 'chef'
      | 'overalls'
      | 'tanktop'
      | 'scrubs'
      | 'tshirt'
      | 'shirt'
      | 'sweater'
      | 'bowtie';
  };
  // Animals are hand-drawn branches below rather than entries in `looks`.
  type Animal =
    | 'bello'
    | 'crow'
    | 'seagull'
    | 'deer'
    | 'fox'
    | 'lilith'
    | 'bird'
    | 'cow'
    | 'horse'
    | 'giraffe'
    | 'elephant'
    | 'snake';
  const animals: readonly CharacterId[] = [
    'bello',
    'crow',
    'seagull',
    'deer',
    'fox',
    'lilith',
    'bird',
    'cow',
    'horse',
    'giraffe',
    'elephant',
    'snake',
  ];
  const looks: Record<Exclude<CharacterId, Animal>, Look> = {
    // König Ludwig, the Neuschwanstein guide in costume: dark curls, a moustache, a gold crown and a dark blue coat.
    ludwig: {
      skin: '#f0d0b4',
      hair: '#2a1d17',
      hairStyle: 'curly',
      top: '#1f3a6b',
      moustache: true,
      hat: 'crown',
      outfit: 'blazer',
    },
    // Sabine, police officer: peaked cap and navy uniform with a star badge.
    sabine: { skin: '#f0c9a8', hair: '#c9a04a', hairStyle: 'bob', top: '#1f3a6b', hat: 'police', outfit: 'police' },
    // Enzo, pizza baker: chef's hat, white jacket, red neckerchief and a proper moustache.
    enzo: {
      skin: '#d9a47e',
      hair: '#1f1a17',
      hairStyle: 'short',
      top: '#fffdf7',
      moustache: true,
      hat: 'toque',
      outfit: 'chef',
    },
    // Jana, programmer: big headphones, glasses and a green hoodie.
    jana: {
      skin: '#f3d3b8',
      hair: '#5b3a8a',
      hairStyle: 'bob',
      top: '#34824d',
      glasses: true,
      headphones: true,
      outfit: 'hoodie',
    },
    // Herr Becker, teacher: glasses, a neat beard and a cardigan.
    becker: {
      skin: '#e9bf9d',
      hair: '#6b5a4a',
      hairStyle: 'short',
      top: '#a45e38',
      glasses: true,
      beard: true,
      outfit: 'cardigan',
    },
    // Hans from Bavaria: rosy cheeks, full beard, Tyrolean hat and lederhosen braces over a white shirt.
    hans: {
      skin: '#f1b996',
      hair: '#7a4a2a',
      hairStyle: 'short',
      top: '#fffdf7',
      beard: true,
      hat: 'tyrolean',
      outfit: 'tracht',
    },
    // Albert from Berlin: grey parting, upturned Kaiser moustache, monocle and a buttoned waistcoat.
    albert: {
      skin: '#ecc8ab',
      hair: '#9a968f',
      hairStyle: 'short',
      top: '#2a3140',
      moustache: 'kaiser',
      monocle: true,
      outfit: 'waistcoat',
    },
    mia: { skin: '#f2c7a5', hair: '#c4522e', hairStyle: 'bun', top: '#e6a527', outfit: 'plain' },
    leo: {
      skin: '#d9a07a',
      hair: '#3b2a20',
      hairStyle: 'short',
      top: '#4b78c2',
      glasses: true,
      beard: true,
      outfit: 'hoodie',
    },
    oma: { skin: '#f0cfb5', hair: '#d8d4cc', hairStyle: 'bun', top: '#8a62b6', glasses: true, outfit: 'cardigan' },
    tom: { skin: '#8d5a3b', hair: '#1f1a17', hairStyle: 'curly', top: '#fffdf7', outfit: 'apron' },
    kim: { skin: '#f1d2b0', hair: '#1c1f26', hairStyle: 'bob', top: '#172a45', outfit: 'blazer' },
    paul: { skin: '#e8b994', hair: '#a7a49e', hairStyle: 'bald', top: '#8c5b3d', moustache: true, outfit: 'tie' },
    // The German-only cast below has no stories yet; see the cast notes in germanStories.ts.
    // Ali, who runs the döner shop on the corner: thick black moustache, stubble, white T-shirt and a red apron.
    ali: {
      skin: '#c99068',
      hair: '#1a1512',
      hairStyle: 'short',
      top: '#fffdf7',
      moustache: true,
      stubble: true,
      accent: '#c0392b',
      outfit: 'apron',
    },
    // Robert the handyman: stubble, a pencil behind his ear, blue work overalls with a folding rule in the pocket.
    robert: {
      skin: '#e2b08c',
      hair: '#6b4a2e',
      hairStyle: 'short',
      top: '#8a939e',
      stubble: true,
      pencil: true,
      accent: '#2f5a8f',
      outfit: 'overalls',
    },
    // Bauer Fritz: big and round, bald under a straw hat, bushy moustache, checked shirt and green overalls.
    fritz: {
      skin: '#f0b392',
      hair: '#8a7a68',
      hairStyle: 'bald',
      top: '#c0392b',
      checked: true,
      moustache: true,
      hat: 'straw',
      build: 'wide',
      accent: '#3c7350',
      outfit: 'overalls',
    },
    // Tobias, lifeguard and gym bro: tanned, blond, sunglasses pushed up, huge shoulders, red tank top and a whistle.
    tobias: {
      skin: '#d99a6c',
      hair: '#e2c25a',
      hairStyle: 'short',
      top: '#d64b45',
      shades: true,
      build: 'muscular',
      outfit: 'tanktop',
    },
    // Selma the nurse: dark hair in a bun, teal scrubs, a stethoscope round her neck and a name badge.
    selma: { skin: '#d7a17c', hair: '#3b2a20', hairStyle: 'bun', top: '#3f9a9c', outfit: 'scrubs' },
    // Kumar, the new flatmate from India: wild uncombed hair, stubble and a stained, slept-in yellow T-shirt.
    kumar: { skin: '#9a6440', hair: '#15110e', hairStyle: 'messy', top: '#e0b13e', stubble: true, outfit: 'tshirt' },
    // Simon the engineer: tidy short hair, glasses, light blue shirt with a row of pens in the breast pocket.
    simon: { skin: '#f0c9a8', hair: '#8a5a2b', hairStyle: 'short', top: '#a9c8e8', glasses: true, outfit: 'shirt' },
    // Herr Bäuerle, the Swabian banker: grey side parting, moustache, glasses, white shirt and a dark tie.
    banker: {
      skin: '#edc7a6',
      hair: '#8d8a83',
      hairStyle: 'short',
      top: '#fffdf7',
      glasses: true,
      moustache: true,
      outfit: 'tie',
    },
    wirt: {
      skin: '#e7b68f',
      hair: '#8c8378',
      hairStyle: 'short',
      top: '#fffdf7',
      moustache: true,
      build: 'wide',
      accent: '#2f5a8f',
      outfit: 'apron',
    },
  };
  // A learner's character in the same terms as the cast: patterned shirts are a plain T-shirt with a
  // check or stripes, a slept-in T-shirt is Kumar's, and the extra is one accessory or a crown.
  function avatarLook(own: Avatar): Look {
    const { extra } = own;
    return {
      skin: own.skin,
      hair: own.hair,
      hairStyle: own.hairStyle,
      top: own.top,
      face: own.face,
      eyes: own.eyes,
      nose: own.nose,
      outfit: own.shirt === 'stripes' || own.shirt === 'checked' ? 'plain' : own.shirt,
      checked: own.shirt === 'checked',
      striped: own.shirt === 'stripes',
      glasses: extra === 'glasses',
      shades: extra === 'shades',
      beard: extra === 'beard',
      stubble: extra === 'stubble',
      headphones: extra === 'headphones',
      hearingAid: extra === 'hearingAid',
      kippah: extra === 'kippah',
      moustache: extra === 'kaiser' ? 'kaiser' : extra === 'moustache',
      monocle: extra === 'monocle',
      pencil: extra === 'pencil',
      // Reward hats (cosmetics.svelte.ts) are drawn like the cast's.
      hat:
        extra === 'crown' ||
        extra === 'tyrolean' ||
        extra === 'toque' ||
        extra === 'straw' ||
        extra === 'wizard' ||
        extra === 'beret' ||
        extra === 'star' ||
        extra === 'party' ||
        extra === 'laurel' ||
        extra === 'mortarboard'
          ? extra
          : undefined,
    };
  }
  const own = $derived(avatar ?? (id === 'kumar' ? settings.avatar : null));
  const look = $derived(
    own ? avatarLook(own) : animals.includes(id) ? null : looks[id as Exclude<CharacterId, Animal>],
  );
  const wide = $derived(look?.build === 'wide');
  // The head, and where the ears sit beside it, for each face shape (the cast all have round faces).
  const HEADS: Partial<Record<Avatar['face'], { rx: number; ry: number; cy: number; ear: number }>> = {
    oval: { rx: 26, ry: 32, cy: 57, ear: 27 },
    wide: { rx: 34, ry: 28, cy: 60, ear: 33 },
    long: { rx: 25, ry: 34, cy: 56, ear: 26 },
    heart: { rx: 30, ry: 31, cy: 58, ear: 30 },
    pear: { rx: 30, ry: 31, cy: 59, ear: 31 },
  };
  const head = $derived(
    wide
      ? { rx: 33, ry: 31, cy: 59, ear: 33 }
      : (look?.face && HEADS[look.face]) || { rx: 30, ry: 30, cy: 58, ear: 30 },
  );
  // A five-pointed star around (cx, cy), for the starry eyes.
  function starPath(cx: number, cy: number, r: number) {
    return (
      Array.from({ length: 10 }, (_, index) => {
        const radius = index % 2 ? r * 0.45 : r;
        const angle = -Math.PI / 2 + (index * Math.PI) / 5;
        return `${index ? 'L' : 'M'}${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
      }).join('') + 'Z'
    );
  }
  const mood = $derived(look ? feeling : animalMoods[feeling]);

  // Eyebrows carry most of a face's mood; mouths and eyes follow below. A question lifts one brow
  // high (curious); anger pulls both down to the nose, worry pushes their inner ends up.
  const brows: Record<Mood, string> = {
    neutral: 'M44 51q5-3 10 0M66 51q5-3 10 0',
    happy: 'M44 49q5-4 10 0M66 49q5-4 10 0',
    surprised: 'M44 44.5q5-5 10 0M66 44.5q5-5 10 0',
    sad: 'M44 52q5-1 10-4.5M76 52q-5-1-10-4.5',
    curious: 'M43 45q5-7 11-1.5M66 52.5q5-1.5 10 0',
    angry: 'M43 47.5q6 1 11 6M77 47.5q-6 1-11 6',
    worried: 'M44 50q5-1 10-6M76 50q-5-1-10-6',
    laughing: 'M44 47.5q5-5 10 0M66 47.5q5-5 10 0',
    sleepy: 'M44 53.5q5-2 10 0M66 53.5q5-2 10 0',
  };
  const humanMouths: Record<Exclude<Mood, 'happy' | 'surprised' | 'laughing'>, string> = {
    neutral: 'M52 76q8 6 16 0',
    sad: 'M52 79.5q8-6 16 0',
    curious: 'M54 77.5q6 1.5 12-2.5',
    angry: 'M50 80q1-4 5-4h10q4 0 5 4',
    worried: 'M51 78q3-2.5 6 0t6 0t6 0',
    sleepy: 'M56 77.5q4 2 8 0',
  };
  // Lilith tilts her head like in her portrait, a little more when curious.
  const lilithTilt = $derived(mood === 'curious' ? -14 : mood === 'sad' ? -3 : -7);
  // Bello-style brows for the other animals, around eyes at (lx, y) and (rx, y); none when neutral or happy.
  function animalBrows(lx: number, rx: number, y: number): string | null {
    const b = y - 7;
    if (mood === 'sad') return `M${lx - 5} ${b}q5 0 9-3.5M${rx + 5} ${b}q-5 0-9-3.5`;
    if (mood === 'surprised') return `M${lx - 5} ${b - 2}q5-4 10 0M${rx - 5} ${b - 2}q5-4 10 0`;
    if (mood === 'curious') return `M${lx - 5} ${b - 2}q5-4 10 0M${rx - 5} ${b + 1}q5-2 10 0`;
    return null;
  }
</script>

{#snippet animalMouth(x: number, y: number, w: number)}
  {#if mood === 'surprised'}
    <ellipse class="story-mouth-closed" cx={x} cy={y} rx={w * 0.5} ry={w * 0.65} fill="#5a1f28" />
  {:else}
    <path
      class="story-mouth-closed"
      d={mood === 'sad'
        ? `M${x - w} ${y + w * 0.4}q${w} ${-w} ${w * 2} 0`
        : `M${x - w} ${y}q${w} ${mood === 'happy' ? w : w * 0.45} ${w * 2} 0`}
      fill="none"
      stroke="#5a1f28"
      stroke-width="2"
      stroke-linecap="round"
    />
  {/if}
  <ellipse
    class="story-mouth-open"
    style:transform={mouthScale}
    cx={x}
    cy={y}
    rx={w * 0.9}
    ry={w * 0.7}
    fill="#5a1f28"
  />
{/snippet}

<!-- Eyes and mouth for the wild animals; `ink` colours the eyes and brows -->
{#snippet wildEyes(left: number, right: number, y: number, r: number, ink: string)}
  {#if mood === 'happy'}
    <path
      class="story-eyes"
      d="M{left - r} {y + 1}q{r} {-r * 1.4} {r * 2} 0M{right - r} {y + 1}q{r} {-r * 1.4} {r * 2} 0"
      fill="none"
      stroke={ink}
      stroke-width="2.4"
      stroke-linecap="round"
    />
  {:else}
    <g class="story-eyes"
      ><circle cx={left} cy={y} r={mood === 'surprised' ? r * 1.3 : r} fill={ink} /><circle
        cx={right}
        cy={y}
        r={mood === 'surprised' ? r * 1.3 : r}
        fill={ink}
      /><circle cx={left + r * 0.35} cy={y - r * 0.4} r={r * 0.35} fill="#fffdf7" /><circle
        cx={right + r * 0.35}
        cy={y - r * 0.4}
        r={r * 0.35}
        fill="#fffdf7"
      /></g
    >
  {/if}
  {#if mood === 'sad'}
    <path
      d="M{left - r * 1.6} {y - r * 2.2}q{r * 1.6} 0 {r * 2.8} {-r * 1.1}M{right + r * 1.6} {y - r * 2.2}q{-r *
        1.6} 0 {-r * 2.8} {-r * 1.1}"
      fill="none"
      stroke={ink}
      stroke-width="1.8"
      stroke-linecap="round"
      opacity=".7"
    />
  {:else if mood === 'surprised' || mood === 'curious'}
    <path
      d="M{left - r * 1.4} {y - r * 2.4}q{r * 1.4} {-r * 1.2} {r * 2.8} 0M{right - r * 1.4} {y -
        r * (mood === 'curious' ? 1.9 : 2.4)}q{r * 1.4} {-r * (mood === 'curious' ? 0.6 : 1.2)} {r * 2.8} 0"
      fill="none"
      stroke={ink}
      stroke-width="1.8"
      stroke-linecap="round"
      opacity=".7"
    />
  {/if}
{/snippet}
{#snippet wildMouth(x: number, y: number, w: number)}
  {#if mood === 'sad'}
    <path
      class="story-mouth-closed"
      d="M{x - w} {y + w * 0.4}q{w} {-w} {w * 2} 0"
      fill="none"
      stroke="#5a1f28"
      stroke-width="2"
      stroke-linecap="round"
    />
  {:else}
    <path
      class="story-mouth-closed"
      d="M{x - w} {y}q{w} {mood === 'happy' ? w : w * 0.45} {w * 2} 0"
      fill="none"
      stroke="#5a1f28"
      stroke-width="2"
      stroke-linecap="round"
    />
  {/if}
  <ellipse
    class="story-mouth-open"
    style:transform={mouthScale}
    cx={x}
    cy={y}
    rx={w * 0.9}
    ry={w * 0.7}
    fill="#5a1f28"
  />
{/snippet}

<svg
  class="story-character"
  class:talking
  class:lip-synced={lipSynced}
  class:still
  class:walking
  viewBox="0 0 120 150"
  role="img"
  aria-label={label}
>
  <!-- Bello-style eyes and brows shared by the farm and zoo animals. -->
  {#snippet animalEyes(lx: number, rx: number, y: number, r: number, browColor = '#172a45')}
    {@const brow = animalBrows(lx, rx, y)}
    {#if mood === 'happy'}
      <path
        class="story-eyes"
        d="M{lx - r} {y + 1}q{r} {-r * 1.2} {r * 2} 0M{rx - r} {y + 1}q{r} {-r * 1.2} {r * 2} 0"
        fill="none"
        stroke="#172a45"
        stroke-width="2.4"
        stroke-linecap="round"
      />
    {:else}
      <g class="story-eyes" fill="#172a45"
        ><circle
          cx={mood === 'curious' ? lx + 1 : lx}
          cy={mood === 'curious' ? y - 1 : y}
          r={mood === 'surprised' ? r * 1.25 : r}
        /><circle
          cx={mood === 'curious' ? rx + 1 : rx}
          cy={mood === 'curious' ? y - 1 : y}
          r={mood === 'surprised' ? r * 1.25 : r}
        /></g
      >
    {/if}
    {#if brow}<path d={brow} fill="none" stroke={browColor} stroke-width="2.2" stroke-linecap="round" />{/if}
  {/snippet}
  {#if look}
    <!-- hair behind the head -->
    {#if look.hairStyle === 'bun'}<circle cx="60" cy="54" r="33" fill={look.hair} /><circle
        cx="60"
        cy="19"
        r={id === 'oma' ? 10 : 13}
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'bob'}<path d="M26 58C26 32 42 21 60 21s34 11 34 37v30q-34 7-68 0Z" fill={look.hair} />{/if}
    {#if look.hairStyle === 'long'}<path
        d="M25 58C25 32 42 21 60 21s35 11 35 37v54q-9 5-18 0V80H43v32q-9 5-18 0Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'afro'}<g fill={look.hair}
        ><circle cx="60" cy="44" r="36" /><circle cx="29" cy="52" r="13" /><circle cx="91" cy="52" r="13" /><circle
          cx="38"
          cy="26"
          r="13"
        /><circle cx="82" cy="26" r="13" /><circle cx="60" cy="16" r="14" /></g
      >{/if}
    {#if look.hairStyle === 'braids'}<g fill={look.hair}
        >{#each [0, 1, 2, 3, 4, 5] as bead (bead)}<circle cx="27" cy={58 + bead * 9} r="6.2" /><circle
            cx="93"
            cy={58 + bead * 9}
            r="6.2"
          />{/each}</g
      ><g fill="#e6a527"><circle cx="27" cy="112" r="3.6" /><circle cx="93" cy="112" r="3.6" /></g>{/if}
    <!-- a headscarf falls behind the head and over the shoulders; its front frames the face further down -->
    {#if look.hairStyle === 'hijab'}<path
        d="M21 60C21 30 39 15 60 15s39 15 39 45c0 24-7 42-17 52H38C28 102 21 84 21 60Z"
        fill={look.hair}
      />{/if}
    <!-- body: a muscular build shows bare shoulders and arms, the tank top goes over them -->
    {#if look.checked}<defs
        ><pattern id="{uid}-check" width="9" height="9" patternUnits="userSpaceOnUse"
          ><rect width="9" height="9" fill={look.top} /><path
            d="M0 4.5h9M4.5 0v9"
            stroke="rgba(255,253,247,.4)"
            stroke-width="2.4"
          /></pattern
        ></defs
      >{/if}
    {#if look.striped}<defs
        ><pattern id="{uid}-stripes" width="10" height="10" patternUnits="userSpaceOnUse"
          ><rect width="10" height="10" fill={look.top} /><path
            d="M0 2.5h10"
            stroke={look.top === '#fffdf7' ? '#172a45' : '#fffdf7'}
            stroke-opacity=".7"
            stroke-width="3.2"
          /></pattern
        ></defs
      >{/if}
    {@const fabric = look.checked ? `url(#${uid}-check)` : look.striped ? `url(#${uid}-stripes)` : look.top}
    {#if look.build === 'wide'}
      <path d="M2 150c0-34 24-52 58-52s58 18 58 52Z" fill={fabric} stroke="rgba(23,42,69,.18)" stroke-width="1.5" />
    {:else if look.build === 'muscular'}
      <path
        d="M2 150c0-24 6-38 22-43q18-6 36-6t36 6c16 5 22 19 22 43Z"
        fill={look.outfit === 'tanktop' ? look.skin : look.top}
        stroke="rgba(23,42,69,.18)"
        stroke-width="1.5"
      />
      <path
        d="M8 138q4-16 16-18M112 138q-4-16-16-18M30 106q8 4 14-2M90 106q-8 4-14-2"
        fill="none"
        stroke="rgba(23,42,69,.2)"
        stroke-width="2"
        stroke-linecap="round"
      />
    {:else}
      <path d="M14 150c0-30 20-48 46-48s46 18 46 48Z" fill={fabric} stroke="rgba(23,42,69,.18)" stroke-width="1.5" />
    {/if}
    {#if look.outfit === 'hoodie'}<path
        d="M40 106q20 14 40 0"
        fill="none"
        stroke="rgba(23,42,69,.35)"
        stroke-width="3"
        stroke-linecap="round"
      /><path d="M52 112v14M68 112v14" stroke="#fffdf7" stroke-width="2" stroke-linecap="round" />{/if}
    {#if look.outfit === 'cardigan'}<path d="M60 104v46" stroke="rgba(23,42,69,.3)" stroke-width="2" /><g fill="#fffdf7"
        ><circle cx="48" cy="108" r="2.4" /><circle cx="54" cy="112" r="2.4" /><circle
          cx="60"
          cy="113.5"
          r="2.4"
        /><circle cx="66" cy="112" r="2.4" /><circle cx="72" cy="108" r="2.4" /></g
      >{/if}
    {#if look.outfit === 'apron'}<path d="M38 150v-34h44v34Z" fill={look.accent ?? '#34824d'} /><path
        d="M42 116 50 103M78 116l-8-13"
        stroke={look.accent ?? '#34824d'}
        stroke-width="3.5"
      /><rect x="52" y="124" width="16" height="10" rx="2" fill="rgba(255,253,247,.3)" />{/if}
    {#if look.outfit === 'blazer'}<path d="m48 103 12 24 12-24Z" fill="#fffdf7" /><path
        d="m48 103 12 24-7 6M72 103l-12 24 7 6"
        fill="none"
        stroke="rgba(255,253,247,.4)"
        stroke-width="1.6"
      />{/if}
    {#if look.outfit === 'tie'}<path d="m49 103 11 20 11-20Z" fill="#fffdf7" /><path
        d="m57 106h6l2 22-5 6-5-6Z"
        fill="#d64b45"
      />{/if}
    {#if look.outfit === 'plain'}<path
        d="M47 104q13 12 26 0"
        fill="none"
        stroke="#fffdf7"
        stroke-width="3"
        stroke-linecap="round"
      />{/if}
    {#if look.outfit === 'police'}<path d="m49 103 11 14 11-14Z" fill="#8ab4d9" /><path
        d="M26 116l14-7M94 116l-14-7"
        stroke="#e6b52e"
        stroke-width="3"
        stroke-linecap="round"
      /><path d="m44 116 2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8Z" fill="#e6b52e" /><rect
        x="64"
        y="126"
        width="22"
        height="7"
        rx="1.5"
        fill="#fffdf7"
      /><path d="M67 129.5h16" stroke="#1f3a6b" stroke-width="1.6" stroke-dasharray="2 1" />{/if}
    {#if look.outfit === 'chef'}<path d="M60 112v38" stroke="rgba(23,42,69,.15)" stroke-width="1.5" /><g
        fill="rgba(23,42,69,.35)"
        ><circle cx="52" cy="122" r="2" /><circle cx="52" cy="134" r="2" /><circle cx="68" cy="122" r="2" /><circle
          cx="68"
          cy="134"
          r="2"
        /></g
      ><path d="m48 102 12 12 12-12-12 4Z" fill="#d64b45" />{/if}
    {#if look.outfit === 'tracht'}<path
        d="M47 104q13 10 26 0"
        fill="none"
        stroke="#4b78c2"
        stroke-width="3"
        stroke-dasharray="3 2"
      /><path d="M41 106 49 150M79 106l-8 44" stroke="#6b4426" stroke-width="6" /><path
        d="M44 127h32"
        stroke="#6b4426"
        stroke-width="5"
      /><circle cx="60" cy="127" r="3.2" fill="#fffdf7" stroke="#34824d" stroke-width="1.5" />{/if}
    {#if look.outfit === 'waistcoat'}<path d="m49 103 11 20 11-20Z" fill="#fffdf7" /><path
        d="M42 106 60 126l18-20 -2 44H44Z"
        fill="#596477"
      /><path d="m55 104 5 5 5-5-5 3Z" fill="#172a45" /><g fill="#e6b52e"
        ><circle cx="60" cy="133" r="1.8" /><circle cx="60" cy="142" r="1.8" /></g
      ><path d="M48 135q6 6 12 0" fill="none" stroke="#e6b52e" stroke-width="1.4" />{/if}
    {#if look.outfit === 'sweater'}
      <!-- a chunky knit: ribbed collar and a white zigzag band across the chest -->
      <path d="M45 104q15 9 30 0" fill="none" stroke="rgba(255,253,247,.75)" stroke-width="5" stroke-linecap="round" />
      <path
        d="M24 130l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5"
        fill="none"
        stroke="#fffdf7"
        stroke-width="2.6"
        stroke-linejoin="round"
      />
      <path d="M22 138h76" stroke="rgba(255,253,247,.45)" stroke-width="1.6" stroke-dasharray="2 2" />
    {/if}
    {#if look.outfit === 'bowtie'}
      <!-- crisp white collar with a red bow tie -->
      <path d="m48 103 12 13 12-13Z" fill="#fffdf7" />
      <path
        d="M60 109l-10-5.5v11Z M60 109l10-5.5v11Z"
        fill="#d64b45"
        stroke="#a83a35"
        stroke-width="1"
        stroke-linejoin="round"
      />
      <circle cx="60" cy="109" r="2.4" fill="#a83a35" />
    {/if}
    {#if look.outfit === 'overalls'}
      <!-- bib overalls with straps and brass buttons; Robert keeps a folding rule in the bib pocket -->
      {@const bib = wide ? 26 : 20}
      <path
        d="M{60 - bib} 150v-36q{bib} 4 {bib * 2} 0v36Z"
        fill={look.accent}
        stroke="rgba(23,42,69,.25)"
        stroke-width="1.2"
      />
      <path
        d="M{62 - bib} 116 {66 - bib} 102M{58 + bib} 116l-4-14"
        stroke={look.accent}
        stroke-width="5"
        stroke-linecap="round"
      />
      <g fill="#e6b52e"><circle cx={62 - bib} cy="117" r="2.2" /><circle cx={58 + bib} cy="117" r="2.2" /></g>
      {#if id === 'robert'}<rect x="63" y="114" width="5" height="16" rx="1" fill="#e6b52e" /><path
          d="M63 117h2.5M63 120h2.5M63 123h2.5"
          stroke="#172a45"
          stroke-width=".8"
        />{/if}
      <rect x="51" y="124" width="18" height="12" rx="2" fill="rgba(23,42,69,.18)" />
    {/if}
    {#if look.outfit === 'tanktop'}
      <!-- red lifeguard tank top over the bare shoulders, a whistle on a yellow cord -->
      <path
        d="M34 150v-38q0-7 6-9 8 12 20 12t20-12q6 2 6 9v38Z"
        fill={look.top}
        stroke="rgba(23,42,69,.2)"
        stroke-width="1.2"
      />
      <path d="M48 128q12 5 24 0" fill="none" stroke="rgba(23,42,69,.22)" stroke-width="1.8" stroke-linecap="round" />
      <path d="M46 103q14 26 28 0" fill="none" stroke="#e6b52e" stroke-width="1.8" />
      <rect x="55" y="119" width="10" height="6" rx="2.5" fill="#b8c0c8" stroke="#596477" stroke-width="1" />
    {/if}
    {#if look.outfit === 'scrubs'}
      <!-- V-neck scrubs, a name badge and a stethoscope hung round the neck -->
      <path
        d="m49 103 11 15 11-15"
        fill="none"
        stroke="rgba(23,42,69,.35)"
        stroke-width="2.4"
        stroke-linejoin="round"
      />
      <rect x="35" y="120" width="13" height="8" rx="1.5" fill="#fffdf7" /><path
        d="M38 124h7"
        stroke={look.top}
        stroke-width="1.4"
      />
      <path
        d="M45 102q-5 22 6 30M75 102q5 16-4 26"
        fill="none"
        stroke="#596477"
        stroke-width="2.4"
        stroke-linecap="round"
      />
      <circle cx="51" cy="133" r="4" fill="#d4dae0" stroke="#596477" stroke-width="1.6" />
    {/if}
    {#if look.outfit === 'tshirt'}
      <!-- a stretched collar, a coffee stain, a splash of curry and slept-in creases -->
      <path d="M46 104q14 13 28-1" fill="none" stroke="rgba(23,42,69,.35)" stroke-width="2.6" stroke-linecap="round" />
      <path d="M68 124q5-3 9 1 4 1 2 6-2 5-7 3-6 1-6-4t2-6Z" fill="#8c5b3d" opacity=".55" />
      <g fill="#c86b1e" opacity=".7"
        ><circle cx="46" cy="137" r="2.6" /><circle cx="50" cy="141" r="1.4" /><circle cx="43" cy="132" r="1.1" /></g
      >
      <path
        d="M30 128q4 8 2 22M90 128q-4 8-2 22"
        fill="none"
        stroke="rgba(23,42,69,.18)"
        stroke-width="1.6"
        stroke-linecap="round"
      />
    {/if}
    {#if look.outfit === 'shirt'}
      <!-- collared shirt, a button placket and a breast pocket full of pens -->
      <path
        d="m48 102 6 11 6-6 6 6 6-11"
        fill="#d5e5f4"
        stroke="rgba(23,42,69,.3)"
        stroke-width="1.4"
        stroke-linejoin="round"
      />
      <path d="M60 108v42" stroke="rgba(23,42,69,.25)" stroke-width="1.4" /><g fill="#fffdf7"
        ><circle cx="60" cy="122" r="1.4" /><circle cx="60" cy="134" r="1.4" /><circle cx="60" cy="146" r="1.4" /></g
      >
      <g stroke-width="2.2" stroke-linecap="round"
        ><path d="M68.5 118v-6" stroke="#172a45" /><path d="M72 118v-7" stroke="#d64b45" /><path
          d="M75.5 118v-5"
          stroke="#4b78c2"
        /></g
      >
      <rect
        x="66"
        y="117"
        width="13"
        height="12"
        rx="1.5"
        fill={look.top}
        stroke="rgba(23,42,69,.3)"
        stroke-width="1.2"
      />
    {/if}
    <!-- neck, ears, head; a wide build gets a fuller face and a double chin -->
    <rect x={wide ? 49 : 51} y="82" width={wide ? 22 : 18} height="22" rx="6" fill={look.skin} />
    <circle cx={60 - head.ear} cy="60" r="6" fill={look.skin} /><circle
      cx={60 + head.ear}
      cy="60"
      r="6"
      fill={look.skin}
    />
    {#if look.face === 'square'}<rect x="31" y="28" width="58" height="60" rx="17" fill={look.skin} />
    {:else if look.face === 'heart' && !wide}<path
        d="M60 93C51 91 37 81 31 65c-4-12-2-26 9-33 6-4 14-5 20-2 6-3 14-2 20 2 11 7 13 21 9 33-6 16-20 26-29 28Z"
        fill={look.skin}
      />
    {:else if look.face === 'pear' && !wide}<path
        d="M60 28c-13 0-21 9-22 22-1 8-6 13-6 21 0 11 12 19 28 19s28-8 28-19c0-8-5-13-6-21-1-13-9-22-22-22Z"
        fill={look.skin}
      />
    {:else}<ellipse cx="60" cy={head.cy} rx={head.rx} ry={head.ry} fill={look.skin} />{/if}
    {#if wide}<path
        d="M47 87q13 6 26 0"
        fill="none"
        stroke="rgba(23,42,69,.2)"
        stroke-width="1.8"
        stroke-linecap="round"
      />{/if}
    {#if look.stubble}<path
        d="M32 64c2 18 14 27 28 27s26-9 28-27c-5 10-14 14-28 14s-23-4-28-14Z"
        fill={look.hair}
        opacity=".22"
      />{/if}
    {#if look.beard}<path
        d="M31 62c1 22 14 32 29 32s28-10 29-32c-5 12-15 17-29 17s-24-5-29-17Z"
        fill={look.hair}
      />{/if}
    <!-- hair in front -->
    {#if look.hairStyle === 'bun'}<path
        d="M28 58c0-24 15-34 32-34s32 10 32 34c-7-12-20-18-34-17-13 1-24 7-30 17Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'short'}<path
        d="M30 54c-1-21 14-31 31-31 18 0 31 11 29 31-5-11-15-16-29-16s-25 5-31 16Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'curly'}<g fill={look.hair}
        ><circle cx="37" cy="44" r="10" /><circle cx="46" cy="33" r="11" /><circle cx="60" cy="29" r="12" /><circle
          cx="74"
          cy="33"
          r="11"
        /><circle cx="83" cy="44" r="10" /></g
      >{/if}
    {#if look.hairStyle === 'bob' || look.hairStyle === 'long'}<path
        d="M30 52c0-19 13-29 30-29s30 10 30 29q-30-9-60 0Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'spiky'}<path
        d="M30 54 31 31l9 6 2-17 10 11 8-17 8 17 10-11 2 17 9-6 1 23c-5-11-15-16-30-16s-25 5-30 16Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'mohawk'}<path
        d="M33 50c3-12 13-19 27-19s24 7 27 19c-7-7-16-10-27-10s-20 3-27 10Z"
        fill={look.hair}
        opacity=".3"
      /><path d="M51 38 50 22l5 4 1-15 4 9 4-9 1 15 5-4-1 16q-9-3-18 0Z" fill={look.hair} />{/if}
    {#if look.hairStyle === 'bald'}<g fill={look.hair}
        ><ellipse cx="32" cy="52" rx="5" ry="10" /><ellipse cx="88" cy="52" rx="5" ry="10" /></g
      >{/if}
    {#if look.hairStyle === 'messy'}<path
        d="M30 55c-3-12 1-22 8-27l-3-10 9 6 2-12 8 9 6-11 4 11 9-8-1 11 10-4-4 10c6 6 7 15 5 25-3-7-7-11-12-12l2 7-8-8-1 8-6-9-4 8-4-8-4 7-2-6c-6 2-11 7-12 13Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'afro'}<path
        d="M29 56c-1-22 13-33 31-33s32 11 31 33c-6-10-17-15-31-15s-25 5-31 15Z"
        fill={look.hair}
      />{/if}
    {#if look.hairStyle === 'braids'}<path
        d="M29 56c-1-22 13-33 31-33s32 11 31 33c-6-11-17-16-31-16s-25 5-31 16Z"
        fill={look.hair}
      /><path
        d="M60 24v15M46 27l3 13M74 27l-3 13"
        stroke="rgba(255,253,247,.22)"
        stroke-width="1.6"
        stroke-linecap="round"
      />{/if}
    {#if look.hairStyle === 'hijab'}<path
        fill-rule="evenodd"
        d="M23 58C23 30 40 17 60 17s37 13 37 41c0 17-6 31-16 39q-21 8-42 0C29 89 23 75 23 58Zm37-27c-14 0-23 11-23 26s10 27 23 27 23-12 23-27-9-26-23-26Z"
        fill={look.hair}
      /><path d="M37 57c0-15 9-26 23-26s23 11 23 26" fill="none" stroke="rgba(23,42,69,.18)" stroke-width="1.6" />{/if}
    {#if look.hairStyle === 'turban'}<path
        d="M27 47c-1-21 14-34 33-34s34 13 33 34c-10-7-21-10-33-10s-23 3-33 10Z"
        fill={look.hair}
      /><path
        d="M31 36q29-19 58 3M39 23q21-9 42 8M60 13q-9 12-22 22"
        fill="none"
        stroke="rgba(255,253,247,.3)"
        stroke-width="2"
        stroke-linecap="round"
      /><circle cx="60" cy="27" r="3.4" fill="#e6a527" />{/if}
    {#if look.kippah}<path d="M43 27q17-13 34 0-17 6-34 0Z" fill="#1f3a6b" /><path
        d="M46 26.5q14-8 28 0"
        fill="none"
        stroke="#e6b52e"
        stroke-width="1.4"
        stroke-linecap="round"
      />{/if}
    {#if look.hearingAid}<path
        d="M90 47q7 1 6.5 9t-6 9"
        fill="none"
        stroke="#8a939e"
        stroke-width="3.2"
        stroke-linecap="round"
      /><circle cx="90" cy="65" r="2.6" fill="#596477" />{/if}
    {#if look.pencil}<path d="M84 50 99 41" stroke="#e6b52e" stroke-width="3.4" stroke-linecap="round" /><path
        d="m99 41 3.5-2"
        stroke="#4a3326"
        stroke-width="2"
        stroke-linecap="round"
      />{/if}
    {#if look.shades}<g fill="#172a45"
        ><rect x="40" y="31" width="17" height="8" rx="3.5" /><rect x="63" y="31" width="17" height="8" rx="3.5" /></g
      ><path d="M57 34h6" stroke="#172a45" stroke-width="1.8" /><path
        d="M43 33h6M66 33h6"
        stroke="rgba(255,253,247,.5)"
        stroke-width="1.4"
        stroke-linecap="round"
      />{/if}
    {#if look.hat === 'tyrolean'}
      <!-- green felt hat with a leather band, an edelweiss and a tuft of chamois hair -->
      <path d="M78 30q6-14 15-19-2 11-11 20Z" fill="#596477" />
      <path d="M38 34q0-22 22-22t22 22q-22 5-44 0Z" fill="#3c7350" />
      <path d="M38.5 29q21.5 5 43 0v5q-21.5 5-43 0Z" fill="#8c5b3d" />
      <path d="M22 37q38-11 76 0-38 7-76 0Z" fill="#2e5a3c" />
      <circle cx="46" cy="31.5" r="2.4" fill="#fffdf7" />
    {:else if look.hat === 'police'}
      <!-- peaked police cap with a white band, black visor and a gold star -->
      <path d="M27 35q3-22 33-23 30 1 33 23-33 8-66 0Z" fill="#1f3a6b" />
      <path d="M28 30q32 8 64 0v5q-32 8-64 0Z" fill="#fffdf7" />
      <path d="M34 37q26 8 52 0l3 5q-29 9-58 0Z" fill="#111a2b" />
      <circle cx="60" cy="24" r="3.4" fill="#e6b52e" />
    {:else if look.hat === 'straw'}
      <!-- battered straw hat with a red band and a wide, frayed brim -->
      <path d="M39 34q0-21 21-21t21 21q-21 5-42 0Z" fill="#e3c06a" />
      <path d="M39.5 28.5q20.5 5 41 0v5.5q-20.5 5-41 0Z" fill="#c0392b" />
      <path d="M48 18q5 6 4 10M62 15v12M72 18q-4 5-3 10" fill="none" stroke="#b8933f" stroke-width="1.2" />
      <path d="M14 38q46-14 92 0-46 9-92 0Z" fill="#e9c86f" stroke="#b8933f" stroke-width="1.2" />
      <path d="M18 39l-3 3M102 39l3 3M30 42l-1 3" stroke="#b8933f" stroke-width="1.2" stroke-linecap="round" />
    {:else if look.hat === 'wizard'}
      <!-- a tall purple wizard's hat with gold stars -->
      <path d="M40 34 60 0l20 34q-20 6-40 0Z" fill="#5b3a8a" />
      <path d="M22 37q38-11 76 0-38 7-76 0Z" fill="#4a2e73" />
      <path d="M57.6 13.5l1 2.5 2.7.2-2.1 1.8.7 2.6-2.3-1.4-2.3 1.4.7-2.6-2.1-1.8 2.7-.2Z" fill="#e6b52e" />
      <circle cx="66" cy="25" r="1.8" fill="#e6b52e" /><circle cx="52" cy="28" r="1.3" fill="#e6b52e" />
    {:else if look.hat === 'beret'}
      <!-- a red beret, worn at an angle -->
      <ellipse cx="55" cy="27" rx="28" ry="10" fill="#d64b45" transform="rotate(-8 55 27)" />
      <path d="M35 31q20 6 42 0" fill="none" stroke="#a83a35" stroke-width="2" stroke-linecap="round" />
      <path d="M57 17l1.5-5" stroke="#a83a35" stroke-width="3" stroke-linecap="round" />
    {:else if look.hat === 'star'}
      <!-- a pink headband with a gold star -->
      <path d="M30 42q30-14 60 0" fill="none" stroke="#e86a9a" stroke-width="4" stroke-linecap="round" />
      <path
        d="M60.0 18.5 L62.2 23.9 L68.1 24.4 L63.6 28.2 L65.0 33.9 L60.0 30.8 L55.0 33.9 L56.4 28.2 L51.9 24.4 L57.8 23.9Z"
        fill="#e6b52e"
        stroke="#a8862f"
        stroke-width="1.2"
        stroke-linejoin="round"
      />
    {:else if look.hat === 'party'}
      <!-- a striped party hat with a pompom -->
      <path d="M47 33 62 2l14 29q-14 5-29 2Z" fill="#4b78c2" />
      <path d="M52 22l17-3M49 29l24-3M57 12l9-2" stroke="#e6a527" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="62" cy="2.5" r="4.2" fill="#d64b45" />
    {:else if look.hat === 'laurel'}
      <!-- a gold laurel wreath around the crown of the head -->
      <g fill="#d4af37" stroke="#a8862f" stroke-width=".8"
        ><ellipse cx="32.7" cy="40.1" rx="5" ry="2.4" transform="rotate(290 32.7 40.1)" /><ellipse
          cx="35.5"
          cy="34.5"
          rx="5"
          ry="2.4"
          transform="rotate(302 35.5 34.5)"
        /><ellipse cx="39.4" cy="29.6" rx="5" ry="2.4" transform="rotate(315 39.4 29.6)" /><ellipse
          cx="44.3"
          cy="25.6"
          rx="5"
          ry="2.4"
          transform="rotate(327 44.3 25.6)"
        /><ellipse cx="49.9" cy="22.8" rx="5" ry="2.4" transform="rotate(340 49.9 22.8)" /><ellipse
          cx="56.0"
          cy="21.3"
          rx="5"
          ry="2.4"
          transform="rotate(352 56.0 21.3)"
        /><ellipse cx="64.0" cy="21.3" rx="5" ry="2.4" transform="rotate(368 64.0 21.3)" /><ellipse
          cx="70.1"
          cy="22.8"
          rx="5"
          ry="2.4"
          transform="rotate(380 70.1 22.8)"
        /><ellipse cx="75.7" cy="25.6" rx="5" ry="2.4" transform="rotate(393 75.7 25.6)" /><ellipse
          cx="80.6"
          cy="29.6"
          rx="5"
          ry="2.4"
          transform="rotate(405 80.6 29.6)"
        /><ellipse cx="84.5" cy="34.5" rx="5" ry="2.4" transform="rotate(418 84.5 34.5)" /><ellipse
          cx="87.3"
          cy="40.1"
          rx="5"
          ry="2.4"
          transform="rotate(430 87.3 40.1)"
        /></g
      >
    {:else if look.hat === 'mortarboard'}
      <!-- a graduation cap: square board, cap and a gold tassel -->
      <path d="M42 26v9q18 6 36 0v-9" fill="#172a45" />
      <path d="M28 24 60 13l32 11-32 11Z" fill="#172a45" stroke="#2b4a73" stroke-width="1.2" stroke-linejoin="round" />
      <path d="M60 24l20 5v12" fill="none" stroke="#e6a527" stroke-width="1.8" stroke-linecap="round" />
      <path d="M78 40h4l1 6h-6Z" fill="#e6a527" />
    {:else if look.hat === 'crown'}
      <!-- a gold crown set with red and blue stones, pearls on its points -->
      <path d="M40 30 38 12l11 9 11-13 11 13 11-9-2 18Z" fill="#e6b52e" stroke="#a8862f" stroke-width="1.5" />
      <rect x="39" y="27" width="42" height="7" rx="2" fill="#e6b52e" stroke="#a8862f" stroke-width="1.5" />
      <circle cx="49" cy="30.5" r="1.9" fill="#d64b45" /><circle cx="60" cy="30.5" r="1.9" fill="#4b78c2" /><circle
        cx="71"
        cy="30.5"
        r="1.9"
        fill="#d64b45"
      />
      <g fill="#fffdf7" stroke="#a8862f" stroke-width=".8"
        ><circle cx="38" cy="12" r="2.2" /><circle cx="60" cy="8" r="2.2" /><circle cx="82" cy="12" r="2.2" /></g
      >
    {:else if look.hat === 'toque'}
      <!-- tall white chef's hat -->
      <g fill="#fffdf7" stroke="rgba(23,42,69,.25)" stroke-width="1.2"
        ><circle cx="45" cy="16" r="10" /><circle cx="60" cy="9" r="12" /><circle cx="75" cy="16" r="10" /></g
      >
      <rect x="38" y="18" width="44" height="18" rx="3" fill="#fffdf7" stroke="rgba(23,42,69,.25)" stroke-width="1.2" />
    {/if}
    {#if look.headphones}<path d="M27 58q0-36 33-36t33 36" fill="none" stroke="#172a45" stroke-width="4" /><rect
        x="21"
        y="51"
        width="11"
        height="17"
        rx="4.5"
        fill="#d64b45"
      /><rect x="88" y="51" width="11" height="17" rx="4.5" fill="#d64b45" />{/if}
    <!-- face -->
    <g
      fill={mood === 'angry' ? '#e0645a' : '#f19a8a'}
      opacity={mood === 'happy' || mood === 'laughing' || mood === 'angry' ? 0.65 : 0.38}
      ><circle cx="43" cy="70" r="4.5" /><circle cx="77" cy="70" r="4.5" /></g
    >
    {#if mood === 'happy' || mood === 'laughing'}
      <path
        class="story-eyes"
        d={mood === 'laughing' ? 'M44.5 62q4.5-6 9 0M66.5 62q4.5-6 9 0' : 'M45 61.5q4-4.5 8 0M67 61.5q4-4.5 8 0'}
        fill="none"
        stroke="#172a45"
        stroke-width="2.6"
        stroke-linecap="round"
      />
    {:else if mood === 'sleepy'}
      <!-- heavy lids: the eyes are nearly shut -->
      <path
        class="story-eyes"
        d="M45 60.5q4 3.5 8 0M67 60.5q4 3.5 8 0"
        fill="none"
        stroke="#172a45"
        stroke-width="2.4"
        stroke-linecap="round"
      />
    {:else if mood === 'surprised'}
      <g class="story-eyes"
        ><circle cx="49" cy="60" r="4.3" fill="#172a45" /><circle cx="71" cy="60" r="4.3" fill="#172a45" /><circle
          cx="50.3"
          cy="58.6"
          r="1.3"
          fill="#fffdf7"
        /><circle cx="72.3" cy="58.6" r="1.3" fill="#fffdf7" /></g
      >
    {:else}
      <!-- open eyes: plain dots for the cast; learners can pick big round eyes, lashes or tiny dots -->
      {@const lx = mood === 'curious' ? 50 : 49}
      {@const rx = mood === 'curious' ? 72 : 71}
      {@const ly = mood === 'sad' || mood === 'angry' ? 61 : mood === 'curious' ? 59 : 60}
      {@const ry = mood === 'sad' || mood === 'angry' ? 61 : mood === 'curious' ? 59.5 : 60}
      {#if look.eyes === 'sparkle'}
        <g class="story-eyes" fill="#172a45"
          ><circle cx={lx} cy={ly} r="3.6" /><circle cx={rx} cy={ry} r="3.6" /><path
            d="M{lx + 1.3} {ly - 2.6}l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5ZM{rx + 1.3} {ry -
              2.6}l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5Z"
            fill="#fffdf7"
          /></g
        >
      {:else if look.eyes === 'sleepy'}
        <g class="story-eyes"
          ><circle cx={lx} cy={ly} r="3.6" fill="#172a45" /><circle cx={rx} cy={ry} r="3.6" fill="#172a45" /><path
            d="M{lx - 4.4} {ly}a4.4 4.4 0 0 1 8.8 0ZM{rx - 4.4} {ry}a4.4 4.4 0 0 1 8.8 0Z"
            fill={look.skin}
          /><path
            d="M{lx - 4.4} {ly}h8.8M{rx - 4.4} {ry}h8.8"
            stroke="#172a45"
            stroke-width="1.6"
            stroke-linecap="round"
          /></g
        >
      {:else if look.eyes === 'almond'}
        <g class="story-eyes"
          ><ellipse cx={lx} cy={ly} rx="4.8" ry="2.8" fill="#172a45" transform="rotate(-8 {lx} {ly})" /><ellipse
            cx={rx}
            cy={ry}
            rx="4.8"
            ry="2.8"
            fill="#172a45"
            transform="rotate(8 {rx} {ry})"
          /><circle cx={lx + 1.4} cy={ly - 0.8} r="1" fill="#fffdf7" /><circle
            cx={rx + 1.4}
            cy={ry - 0.8}
            r="1"
            fill="#fffdf7"
          /></g
        >
      {:else if look.eyes === 'wink'}
        <g class="story-eyes"
          ><circle cx={lx} cy={ly} r="3.4" fill="#172a45" /><circle
            cx={lx + 1.2}
            cy={ly - 1.3}
            r="1.1"
            fill="#fffdf7"
          /><path
            d="M{rx - 4} {ry + 0.5}q4-4 8 0"
            fill="none"
            stroke="#172a45"
            stroke-width="2.4"
            stroke-linecap="round"
          /></g
        >
      {:else if look.eyes === 'starry'}
        <g class="story-eyes" fill="#172a45"><path d={starPath(lx, ly, 4.6)} /><path d={starPath(rx, ry, 4.6)} /></g>
      {:else if look.eyes === 'big'}
        <g class="story-eyes"
          ><circle cx={lx} cy={ly} r="5.6" fill="#fffdf7" stroke="#172a45" stroke-width="1.4" /><circle
            cx={rx}
            cy={ry}
            r="5.6"
            fill="#fffdf7"
            stroke="#172a45"
            stroke-width="1.4"
          /><circle cx={lx + 0.6} cy={ly + 0.6} r="3.3" fill="#172a45" /><circle
            cx={rx + 0.6}
            cy={ry + 0.6}
            r="3.3"
            fill="#172a45"
          /><circle cx={lx + 1.6} cy={ly - 0.6} r="1.1" fill="#fffdf7" /><circle
            cx={rx + 1.6}
            cy={ry - 0.6}
            r="1.1"
            fill="#fffdf7"
          /></g
        >
      {:else}
        {@const r = look.eyes === 'tiny' ? 2.1 : mood === 'worried' ? 3.6 : 3.3}
        <g class="story-eyes" fill="#172a45"
          ><circle cx={lx} cy={ly} {r} /><circle cx={rx} cy={ry} {r} />{#if look.eyes === 'lashes'}<path
              d="M{lx - 3} {ly - 2.6}l-3-2.6M{lx - 1} {ly - 3.4}l-1.6-3.4M{rx + 3} {ry - 2.6}l3-2.6M{rx + 1} {ry -
                3.4}l1.6-3.4"
              stroke="#172a45"
              stroke-width="1.4"
              stroke-linecap="round"
            />{/if}</g
        >
      {/if}
    {/if}
    <path
      class="story-brows"
      d={brows[mood]}
      fill="none"
      stroke={look.hairStyle === 'bald' || id === 'oma' ? '#8a857d' : look.hair}
      stroke-width="2.8"
      stroke-linecap="round"
    />
    {#if look.glasses}<g fill="none" stroke="#172a45" stroke-width="1.8"
        ><circle cx="49" cy="60" r="7.5" /><circle cx="71" cy="60" r="7.5" /><path d="M56.5 60h7" /></g
      >{/if}
    {#if look.monocle}<circle
        cx="71"
        cy="60"
        r="7.5"
        fill="rgba(255,253,247,.18)"
        stroke="#c9a227"
        stroke-width="1.8"
      /><path d="M78.5 61q6 16 0 36" fill="none" stroke="#c9a227" stroke-width="1" />{/if}
    {#if look.nose === 'freckles'}<g fill="rgba(140,78,44,.75)"
        ><circle cx="45" cy="66.5" r="1.1" /><circle cx="48.5" cy="68.5" r="1.1" /><circle
          cx="44"
          cy="70"
          r="1.1"
        /><circle cx="75" cy="66.5" r="1.1" /><circle cx="71.5" cy="68.5" r="1.1" /><circle
          cx="76"
          cy="70"
          r="1.1"
        /></g
      >{/if}
    {#if look.nose === 'wide'}<ellipse cx="60" cy="67.5" rx="5.6" ry="2.7" fill="rgba(23,42,69,.22)" />
    {:else if look.nose === 'long'}<path
        d="M60 57q0 9-4 13q3 2.2 7 .3"
        fill="none"
        stroke="rgba(23,42,69,.45)"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {:else if look.nose === 'snub'}<path
        d="M56.5 67.5q3.5 2.6 7 0"
        fill="none"
        stroke="rgba(23,42,69,.42)"
        stroke-width="1.7"
        stroke-linecap="round"
      /><circle cx="58.3" cy="66.6" r=".9" fill="rgba(23,42,69,.4)" /><circle
        cx="61.7"
        cy="66.6"
        r=".9"
        fill="rgba(23,42,69,.4)"
      />
    {:else if look.nose === 'heart'}<path
        d="M60 70.5c-3-2-5.2-3.6-5.2-5.6a2.6 2.6 0 0 1 5.2-.6 2.6 2.6 0 0 1 5.2.6c0 2-2.2 3.6-5.2 5.6Z"
        fill="#e0645a"
      />
    {:else if look.nose === 'button'}<circle cx="60" cy="67" r="2.4" fill="rgba(23,42,69,.28)" />
    {:else if look.nose === 'round'}<ellipse cx="60" cy="67" rx="4.6" ry="3.8" fill="#e0645a" /><circle
        cx="58.6"
        cy="65.8"
        r="1.2"
        fill="rgba(255,253,247,.6)"
      />
    {:else if look.nose === 'pointy'}<path
        d="M60 59l-6 10h6"
        fill="none"
        stroke="rgba(23,42,69,.45)"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {:else}<path
        d="M60 62q-3 5 0 7"
        fill="none"
        stroke="rgba(23,42,69,.4)"
        stroke-width="1.8"
        stroke-linecap="round"
      />{/if}
    {#if look.moustache === 'kaiser'}<path
        d="M60 71c-5-3-11-3-15 0-3 2-5 0-6-4 0 5 3 8 7 8 6 0 10-2 14-3 4 1 8 3 14 3 4 0 7-3 7-8-1 4-3 6-6 4-4-3-10-3-15 0Z"
        fill={look.hair}
      />
    {:else if look.moustache}<path d="M47 73q6-6 13-2 7-4 13 2-13 3-26 0Z" fill={look.hair} />{/if}
    {#if mood === 'happy'}
      <path class="story-mouth-closed" d="M50 74.5q10 12 20 0q-10 3-20 0Z" fill="#7a2e2a" />
    {:else if mood === 'laughing'}
      <g class="story-mouth-closed"
        ><path d="M48 73.5h24q-2 15-12 15t-12-15Z" fill="#7a2e2a" /><path
          d="M54 84q6-4 12 0-2 4.5-6 4.5t-6-4.5Z"
          fill="#e58fa0"
        /><path d="M50 74h20v2.5H50Z" fill="#fffdf7" /></g
      >
    {:else if mood === 'surprised'}
      <ellipse class="story-mouth-closed" cx="60" cy="78" rx="3.6" ry="4.4" fill="#7a2e2a" />
    {:else}
      <path
        class="story-mouth-closed"
        d={humanMouths[mood]}
        fill="none"
        stroke="#7a2e2a"
        stroke-width="2.4"
        stroke-linecap="round"
      />
    {/if}
    <ellipse class="story-mouth-open" style:transform={mouthScale} cx="60" cy="78" rx="6" ry="4.5" fill="#7a2e2a" />
    {#if holding === 'cake'}
      <!-- a slice of cream cake with a cherry on a small plate, held up in one hand -->
      <circle cx="88" cy="127" r="6" fill={look.skin} stroke="rgba(23,42,69,.2)" stroke-width="1" />
      <ellipse cx="88" cy="121.5" rx="15" ry="3.6" fill="#fffdf7" stroke="rgba(23,42,69,.3)" stroke-width="1.2" />
      <path d="M77 120v-8l21-4v12Z" fill="#f2d49b" /><path d="M77 116.2l21-4v2.4l-21 4Z" fill="#fffdf7" /><path
        d="M77 112l21-4v-2.6l-21 4Z"
        fill="#f4a9bf"
      />
      <circle cx="93" cy="104" r="2.6" fill="#d64b45" /><path
        d="M93 101.5q1-3 3.5-4"
        fill="none"
        stroke="#34824d"
        stroke-width="1"
      />
    {/if}
  {:else if id === 'lilith'}
    <!-- Lilith, Mia and Tom's Siamese-Persian cat: fluffy cream coat shading to fawn, seal-brown mask,
         ears, legs and tail, big round blue eyes, a soft white ruff, head tilted to one side. -->
    <defs>
      <radialGradient id="{uid}-coat" cx=".5" cy=".2" r=".85"
        ><stop offset="0" stop-color="#f8f0e4" /><stop offset=".45" stop-color="#ead9c2" /><stop
          offset=".8"
          stop-color="#c3a585"
        /><stop offset="1" stop-color="#8a6a52" /></radialGradient
      >
      <radialGradient id="{uid}-head" cx=".5" cy=".3" r=".7"
        ><stop offset="0" stop-color="#f7eee1" /><stop offset="1" stop-color="#dcc6aa" /></radialGradient
      >
      <radialGradient id="{uid}-mask" cx=".5" cy=".58" r=".5"
        ><stop offset="0" stop-color="#2b1d15" /><stop offset=".45" stop-color="#46301f" stop-opacity=".9" /><stop
          offset=".78"
          stop-color="#7a5b45"
          stop-opacity=".4"
        /><stop offset="1" stop-color="#a08066" stop-opacity="0" /></radialGradient
      >
      <linearGradient id="{uid}-leg" x1="0" y1="0" x2="0" y2="1"
        ><stop offset="0" stop-color="#dcc5a9" /><stop offset=".45" stop-color="#a7866b" /><stop
          offset="1"
          stop-color="#4a3326"
        /></linearGradient
      >
      <linearGradient id="{uid}-tail" x1="0" y1="0" x2="1" y2="0"
        ><stop offset="0" stop-color="#36251b" /><stop offset="1" stop-color="#8d6d55" /></linearGradient
      >
      <linearGradient id="{uid}-ear" x1="0" y1="0" x2="0" y2="1"
        ><stop offset="0" stop-color="#3a281e" /><stop offset="1" stop-color="#6e5140" /></linearGradient
      >
      <radialGradient id="{uid}-eye" cx=".45" cy=".4" r=".6"
        ><stop offset="0" stop-color="#d9f0fb" /><stop offset=".5" stop-color="#7cc0ea" /><stop
          offset="1"
          stop-color="#2c6aa3"
        /></radialGradient
      >
    </defs>
    <!-- fluffy body, legs and the white ruff -->
    <!-- `walking` lifts the front legs in turn, bobs the body and sways the head (styles below) -->
    <g class="cat-body"
      ><path
        d="M60 76c20 0 36 14 39 34l4 3-3 3c1 12-2 23-8 31H28c-6-8-9-19-8-31l-3-3 4-3c3-20 19-34 39-34Z"
        fill="url(#{uid}-coat)"
      /></g
    >
    <g class="cat-leg cat-leg-left"
      ><path d="M46 116c-2 10-2 21-1 30h13c0-9 0-19-1-30Z" fill="url(#{uid}-leg)" /><ellipse
        cx="51"
        cy="145.5"
        rx="8"
        ry="4.5"
        fill="#3e2b20"
      /></g
    >
    <g class="cat-leg cat-leg-right"
      ><path d="M74 116c2 10 2 21 1 30H62c0-9 0-19 1-30Z" fill="url(#{uid}-leg)" /><ellipse
        cx="69"
        cy="145.5"
        rx="8"
        ry="4.5"
        fill="#3e2b20"
      /></g
    >
    <g class="cat-body" fill="#f8efe3" opacity=".85"
      ><ellipse cx="60" cy="94" rx="20" ry="13" /><circle cx="46" cy="101" r="7.5" /><circle
        cx="74"
        cy="101"
        r="7.5"
      /><circle cx="52" cy="108" r="7" /><circle cx="68" cy="108" r="7" /><circle cx="60" cy="112" r="6.5" /></g
    >
    <!-- the bushy tail curls round the front paws -->
    <path
      class="story-tail story-tail-cat"
      d="M93 146c-15 7-60 8-78 0-9-4-8-16 2-15 4 1 6 4 10 5 18 5 43 5 63 2 6 0 8 6 3 8Z"
      fill="url(#{uid}-tail)"
    />
    {#if holding === 'fish'}
      <!-- her dinner: a fish in a red bowl at her paws -->
      <path d="M-14 136q8-6 14-1l6-4v10l-6-4q-6 5-14-1Z" fill="#8ab4d9" stroke="#4b78c2" stroke-width="1" /><circle
        cx="-9"
        cy="135.5"
        r="1.1"
        fill="#172a45"
      />
      <path d="M-20 138h30q-2 11-15 11t-15-11Z" fill="#d64b45" /><path
        d="M-20 138h30"
        stroke="#9c2a25"
        stroke-width="1.6"
      />
    {/if}
    <!-- the head sits a little smaller than life, like the round fluffy face in her portrait -->
    <g class="cat-head" class:cat-purr={mood === 'happy' || purring}
      ><g transform="rotate({lilithTilt} 60 64) translate(60 66) scale(.86) translate(-60 -62)">
        <!-- ears, drooping when she is sad -->
        <g transform={mood === 'sad' ? 'rotate(-24 42 40)' : undefined}
          ><g class="cat-ear cat-ear-left"
            ><path d="M29 50Q24 30 28 15q14 7 27 18Z" fill="url(#{uid}-ear)" /><path
              d="M33 44q-3-13-1-22 9 5 16 12Z"
              fill="#7a5646"
            /><path d="M35 42l4-6M38 44l5-5" stroke="#f4e9da" stroke-width="1" opacity=".8" /></g
          ></g
        >
        <g transform={mood === 'sad' ? 'rotate(24 78 40)' : undefined}
          ><g class="cat-ear cat-ear-right"
            ><path d="M91 50Q96 30 92 15q-14 7-27 18Z" fill="url(#{uid}-ear)" /><path
              d="M87 44q3-13 1-22-9 5-16 12Z"
              fill="#7a5646"
            /><path d="M85 42l-4-6M82 44l-5-5" stroke="#f4e9da" stroke-width="1" opacity=".8" /></g
          ></g
        >
        <!-- round fluffy head with cheek tufts -->
        <path
          d="M60 30c20 0 32 12 33 28l5 4-5 4 3 6-7 2c-5 12-17 18-29 18s-24-6-29-18l-7-2 3-6-5-4 5-4c1-16 13-28 33-28Z"
          fill="url(#{uid}-head)"
        />
        <ellipse cx="60" cy="42" rx="12" ry="6" fill="#cdb497" opacity=".45" />
        <!-- seal-brown mask, darkest around the eyes and muzzle -->
        <ellipse cx="60" cy="68" rx="26" ry="22" fill="url(#{uid}-mask)" />
        <g fill="#2e1f17" opacity=".4"><circle cx="47.5" cy="64" r="10" /><circle cx="72.5" cy="64" r="10" /></g>
        <!-- eyes -->
        {#if mood === 'happy'}
          <path
            class="story-eyes"
            d="M41.5 65q6-6 12 0M66.5 65q6-6 12 0"
            fill="none"
            stroke="#a9d6f2"
            stroke-width="2.6"
            stroke-linecap="round"
          />
        {:else}
          <g class="story-eyes">
            <circle cx="47.5" cy="64" r="7.6" fill="url(#{uid}-eye)" stroke="#140d0a" stroke-width="1.4" /><circle
              cx="72.5"
              cy="64"
              r="7.6"
              fill="url(#{uid}-eye)"
              stroke="#140d0a"
              stroke-width="1.4"
            />
            <circle
              cx={mood === 'curious' ? 48.5 : 47.5}
              cy={mood === 'curious' ? 62.5 : 64.3}
              r={mood === 'surprised' ? 5.4 : mood === 'sad' ? 3 : 3.8}
              fill="#0d0907"
            /><circle
              cx={mood === 'curious' ? 73.5 : 72.5}
              cy={mood === 'curious' ? 62.5 : 64.3}
              r={mood === 'surprised' ? 5.4 : mood === 'sad' ? 3 : 3.8}
              fill="#0d0907"
            />
            <circle cx="49.8" cy="61.5" r="1.8" fill="#fff" /><circle cx="74.8" cy="61.5" r="1.8" fill="#fff" /><circle
              cx="45.6"
              cy="66.6"
              r=".8"
              fill="#fff"
            /><circle cx="70.6" cy="66.6" r=".8" fill="#fff" />
          </g>
        {/if}
        <!-- nose, mouth, whiskers -->
        <path d="M55.5 74.5h9L60 79.5Z" fill="#22160f" />
        {#if mood === 'sad'}
          <path
            class="story-mouth-closed"
            d="M54.5 84q5.5-4 11 0"
            fill="none"
            stroke="rgba(240,225,205,.75)"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        {:else if mood === 'surprised'}
          <ellipse class="story-mouth-closed" cx="60" cy="83" rx="2.2" ry="2.6" fill="#c86f7f" />
        {:else}
          <path
            class="story-mouth-closed"
            d={mood === 'happy'
              ? 'M60 79.5q-3 4.2-7.5 2M60 79.5q3 4.2 7.5 2'
              : 'M60 79.5q-2.5 3.2-6 1.6M60 79.5q2.5 3.2 6 1.6'}
            fill="none"
            stroke="rgba(240,225,205,.75)"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        {/if}
        <g class="story-mouth-open" style:transform={mouthScale}
          ><ellipse cx="60" cy="84.5" rx="5.4" ry="5" fill="#5a1f28" /><ellipse
            cx="60"
            cy="87.4"
            rx="3.4"
            ry="2.1"
            fill="#e58fa0"
          /></g
        >
        <path
          d="M44 78 18 73M44 81l-26 2M76 78l26-5M76 81l26 2"
          stroke="rgba(255,250,240,.85)"
          stroke-width="1"
          stroke-linecap="round"
        />
      </g></g
    >
  {:else if id === 'bird'}
    <!-- Pieps the budgie: green body, yellow head, a little orange beak and a long tail -->
    <path class="story-tail" d="M52 132l-6 16h10l4-14Z" fill="#4b78c2" />
    <ellipse cx="60" cy="114" rx="28" ry="30" fill="#7cc35a" /><ellipse
      cx="60"
      cy="122"
      rx="17"
      ry="20"
      fill="#d9f0a3"
    />
    <path d="M34 104q-8 24 8 34 6-18 2-36Z" fill="#5a9a40" /><path d="M86 104q8 24-8 34-6-18-2-36Z" fill="#5a9a40" />
    <circle cx="60" cy="76" r="24" fill="#f2d34f" /><g fill="#172a45" opacity=".5"
      ><circle cx="46" cy="86" r="2" /><circle cx="74" cy="86" r="2" /></g
    >
    {@render animalEyes(51, 69, 72, 3.2)}
    <path class="story-mouth-closed" d="M54 80h12l-6 9Z" fill="#e6a527" stroke="#a45e38" stroke-width="1" />
    <g class="story-mouth-open" style:transform={mouthScale}
      ><path d="M54 80h12l-6 6Z" fill="#e6a527" /><path d="M55 86h10l-5 7Z" fill="#a45e38" /></g
    >
    <path d="M52 144v5M68 144v5M48 149h9M64 149h9" stroke="#e6a527" stroke-width="2.4" stroke-linecap="round" />
  {:else if id === 'cow'}
    <!-- Berta the cow: black and white patches, short horns, a pink muzzle and a cowbell -->
    <path
      d="M10 150c0-34 22-50 50-50s50 16 50 50Z"
      fill="#fffdf7"
      stroke="rgba(23,42,69,.25)"
      stroke-width="1.5"
    /><path d="M20 150q4-26 24-34 10 14 2 34Z" fill="#26272b" />
    <path d="M44 104h32" stroke="#a45e38" stroke-width="5" stroke-linecap="round" /><path
      d="M54 106h12l2 12H52Z"
      fill="#e6b52e"
      stroke="#a8862f"
      stroke-width="1.5"
    />
    <g transform={mood === 'sad' ? 'rotate(18 28 52)' : undefined}
      ><ellipse cx="22" cy="52" rx="14" ry="7" fill="#26272b" /></g
    >
    <g transform={mood === 'sad' ? 'rotate(-18 98 52)' : undefined}
      ><ellipse cx="98" cy="52" rx="14" ry="7" fill="#fffdf7" stroke="rgba(23,42,69,.3)" stroke-width="1.2" /></g
    >
    <path
      d="M38 40q-6-14 2-20 0 10 6 16ZM82 40q6-14-2-20 0 10-6 16Z"
      fill="#f0e2c4"
      stroke="#a8862f"
      stroke-width="1"
    />
    <ellipse cx="60" cy="68" rx="30" ry="32" fill="#fffdf7" stroke="rgba(23,42,69,.25)" stroke-width="1.5" /><path
      d="M38 46q14-10 22 2-4 14-20 12Z"
      fill="#26272b"
    />
    {@render animalEyes(47, 73, 64, 3.6)}
    <ellipse cx="60" cy="92" rx="22" ry="14" fill="#f2b3b8" /><g fill="#a45e5e"
      ><ellipse cx="52" cy="89" rx="3" ry="2.2" /><ellipse cx="68" cy="89" rx="3" ry="2.2" /></g
    >
    {@render animalMouth(60, 99, 6)}
  {:else if id === 'horse'}
    <!-- Blitz the horse: chestnut coat, dark mane and forelock, a white blaze down the nose -->
    <path d="M12 150c0-32 22-48 48-48s48 16 48 48Z" fill="#9a5f35" /><path
      d="M76 104q14 10 20 46h-12q-4-30-14-42Z"
      fill="#3b2416"
    />
    <g transform={mood === 'sad' ? 'rotate(-20 42 34)' : undefined}
      ><path d="M40 38 34 14l16 14Z" fill="#9a5f35" stroke="#6d3f22" stroke-width="1.5" /></g
    >
    <g transform={mood === 'sad' ? 'rotate(20 78 34)' : undefined}
      ><path d="M80 38l6-24-16 14Z" fill="#9a5f35" stroke="#6d3f22" stroke-width="1.5" /></g
    >
    <path d="M38 52q0-28 22-28t22 28l-4 48q-2 16-18 16t-18-16Z" fill="#9a5f35" />
    <path d="M57 42h6l3 46h-12Z" fill="#fffdf7" opacity=".9" /><path
      d="M46 30q14-14 28 0-6 10-14 20-8-10-14-20Z"
      fill="#3b2416"
    />
    {@render animalEyes(46, 74, 58, 3.4)}
    <ellipse cx="60" cy="104" rx="17" ry="12" fill="#c98a5a" /><g fill="#5a3320"
      ><ellipse cx="53" cy="101" rx="2.6" ry="3.4" /><ellipse cx="67" cy="101" rx="2.6" ry="3.4" /></g
    >
    {@render animalMouth(60, 110, 5)}
  {:else if id === 'giraffe'}
    <!-- Gisela the giraffe: a long spotted neck reaching up to a small head with ossicones -->
    <path d="M14 150c0-24 20-36 46-36s46 12 46 36Z" fill="#e8b04a" /><g fill="#a8642c"
      ><path d="M28 132l10-6 8 6-4 10h-10Z" /><path d="M76 128l10 2 2 10-8 4-6-8Z" /></g
    >
    <path d="M49 54h22l4 66H45Z" fill="#e8b04a" /><path
      d="M71 56q6 30 4 64"
      fill="none"
      stroke="#a8642c"
      stroke-width="4"
      stroke-dasharray="6 3"
    />
    <g fill="#a8642c"
      ><path d="M52 70l8-3 6 5-4 7-8-1Z" /><path d="M50 92l8-2 4 6-5 6-7-3Z" /><path d="M62 104l8-1 2 8-7 4-4-6Z" /></g
    >
    <path d="M52 24v-10M68 24v-10" stroke="#a8642c" stroke-width="3" /><g fill="#6d3f22"
      ><circle cx="52" cy="13" r="3.2" /><circle cx="68" cy="13" r="3.2" /></g
    >
    <g transform={mood === 'sad' ? 'rotate(16 40 30) translate(0 3)' : undefined}
      ><ellipse cx="38" cy="30" rx="9" ry="4.5" fill="#e8b04a" stroke="#a8642c" stroke-width="1" /></g
    >
    <g transform={mood === 'sad' ? 'rotate(-16 80 30) translate(0 3)' : undefined}
      ><ellipse cx="82" cy="30" rx="9" ry="4.5" fill="#e8b04a" stroke="#a8642c" stroke-width="1" /></g
    >
    <ellipse cx="60" cy="38" rx="17" ry="16" fill="#e8b04a" /><ellipse cx="60" cy="54" rx="13" ry="10" fill="#f2cf86" />
    {@render animalEyes(52, 68, 36, 2.8)}
    <g fill="#8c5b3d"><circle cx="56" cy="52" r="1.4" /><circle cx="64" cy="52" r="1.4" /></g>
    {@render animalMouth(60, 59, 4)}
  {:else if id === 'elephant'}
    <!-- Benno the elephant: huge flapping ears, small tusks and a trunk that curls up when happy -->
    <path d="M8 150c0-34 24-52 52-52s52 18 52 52Z" fill="#9aa3ad" />
    <g transform={mood === 'sad' ? 'rotate(10 30 66)' : undefined}
      ><ellipse cx="26" cy="68" rx="24" ry="32" fill="#8a939e" /><ellipse
        cx="28"
        cy="68"
        rx="14"
        ry="22"
        fill="#d9b2b6"
        opacity=".6"
      /></g
    >
    <g transform={mood === 'sad' ? 'rotate(-10 90 66)' : undefined}
      ><ellipse cx="94" cy="68" rx="24" ry="32" fill="#8a939e" /><ellipse
        cx="92"
        cy="68"
        rx="14"
        ry="22"
        fill="#d9b2b6"
        opacity=".6"
      /></g
    >
    <circle cx="60" cy="64" r="30" fill="#9aa3ad" />
    {@render animalEyes(48, 72, 58, 3)}
    <path d="M44 88q-6 8-2 14M76 88q6 8 2 14" fill="none" stroke="#fffdf7" stroke-width="4" stroke-linecap="round" />
    {@render animalMouth(70, 93, 4)}
    <path
      d={mood === 'happy' || mood === 'surprised'
        ? 'M52 76q-2 18-12 26-10 6-14-4 8 2 12-6 6-10 4-18Z'
        : 'M52 76q-2 30 4 50 4 10 12 6-6-16-4-56Z'}
      fill="#9aa3ad"
      stroke="#7a838e"
      stroke-width="1.5"
    />
  {:else if id === 'snake'}
    <!-- Zischi the snake: green coils with a diamond pattern, a raised head and a forked tongue -->
    <path
      class="story-tail"
      d="M96 138q14-2 16-12"
      fill="none"
      stroke="#3f8a54"
      stroke-width="7"
      stroke-linecap="round"
    />
    <ellipse cx="60" cy="136" rx="40" ry="12" fill="#55a66a" stroke="#2f6b40" stroke-width="1.5" /><ellipse
      cx="60"
      cy="120"
      rx="32"
      ry="11"
      fill="#5fb474"
      stroke="#2f6b40"
      stroke-width="1.5"
    /><ellipse cx="60" cy="105" rx="24" ry="10" fill="#55a66a" stroke="#2f6b40" stroke-width="1.5" />
    <g fill="#e6b52e" opacity=".8"
      >{#each [-24, -8, 8, 24] as x (x)}<path d="M{60 + x} 132l4 4-4 4-4-4Z" />{/each}{#each [-16, 0, 16] as x (x)}<path
          d="M{60 + x} 116l4 4-4 4-4-4Z"
        />{/each}</g
    >
    <path d="M60 100q-16-16 0-32" fill="none" stroke="#55a66a" stroke-width="14" stroke-linecap="round" />
    <ellipse cx="60" cy="60" rx="18" ry="13" fill="#5fb474" stroke="#2f6b40" stroke-width="1.5" />
    {@render animalEyes(52, 68, 56, 2.8)}
    <path
      class="story-mouth-closed"
      d="M50 66q10 5 20 0"
      fill="none"
      stroke="#2f6b40"
      stroke-width="1.8"
      stroke-linecap="round"
    />
    <g class="story-mouth-open" style:transform={mouthScale}
      ><ellipse cx="60" cy="68" rx="5" ry="3" fill="#5a1f28" /><path
        d="M60 70v10l-3 4M60 80l3 4"
        fill="none"
        stroke="#d64b45"
        stroke-width="1.6"
        stroke-linecap="round"
      /></g
    >
  {:else if id === 'deer'}
    <!-- the roe deer: a slender reddish-brown head with big ears, small antlers, a black nose and a white throat -->
    <path d="M28 150q4-42 32-48 28 6 32 48Z" fill="#a8642c" /><path
      d="M50 104q10 6 20 0l-2 16H52Z"
      fill="#fffdf7"
      opacity=".9"
    />
    <path
      d="M50 36 44 14M45 22l-7-4M70 36l6-22M75 22l7-4"
      fill="none"
      stroke="#6d3f22"
      stroke-width="3"
      stroke-linecap="round"
    />
    <g transform={mood === 'sad' ? 'rotate(22 44 46)' : undefined}
      ><ellipse cx="32" cy="42" rx="15" ry="7" fill="#a8642c" transform="rotate(-24 32 42)" /><ellipse
        cx="33"
        cy="42"
        rx="9"
        ry="3.5"
        fill="#e8c9a8"
        transform="rotate(-24 33 42)"
      /></g
    >
    <g transform={mood === 'sad' ? 'rotate(-22 76 46)' : undefined}
      ><ellipse cx="88" cy="42" rx="15" ry="7" fill="#a8642c" transform="rotate(24 88 42)" /><ellipse
        cx="87"
        cy="42"
        rx="9"
        ry="3.5"
        fill="#e8c9a8"
        transform="rotate(24 87 42)"
      /></g
    >
    <path d="M40 46q20-16 40 0 2 30-10 50-10 10-20 0-12-20-10-50Z" fill="#b8743a" />
    {@render wildEyes(50, 70, 60, 3.4, '#172a45')}
    <ellipse cx="60" cy="92" rx="10" ry="7" fill="#e8d2b8" /><ellipse cx="60" cy="88" rx="5" ry="3.5" fill="#26272b" />
    {@render wildMouth(60, 96, 3.5)}
  {:else if id === 'fox'}
    <!-- the fox: orange fur, pointed black-tipped ears, white cheeks and chest, and a bushy white-tipped tail -->
    <path class="story-tail" d="M86 146q32-4 28-40-6 12-18 16-12 6-10 24Z" fill="#d9772e" /><path
      d="M114 106q2 10-6 14 2-8 6-14Z"
      fill="#fffdf7"
    />
    <path d="M22 150q2-38 38-42 36 4 38 42Z" fill="#d9772e" /><path
      d="M46 110q14 8 28 0-2 24-14 40-12-16-14-40Z"
      fill="#fffdf7"
    />
    <g transform={mood === 'sad' ? 'rotate(-24 40 50)' : undefined}
      ><path d="M30 56 32 16l24 28Z" fill="#d9772e" /><path d="M31.5 28 32 16l9 10Z" fill="#26272b" /></g
    >
    <g transform={mood === 'sad' ? 'rotate(24 80 50)' : undefined}
      ><path d="M90 56 88 16 64 44Z" fill="#d9772e" /><path d="M88.5 28 88 16l-9 10Z" fill="#26272b" /></g
    >
    <path d="M26 54q34-28 68 0-4 28-34 50-30-22-34-50Z" fill="#e0843a" />
    <path d="M28 60q16 4 24 20 4 10 8 24-16-12-32-44ZM92 60q-16 4-24 20-4 10-8 24 16-12 32-44Z" fill="#fffdf7" />
    {@render wildEyes(48, 72, 62, 3.2, '#172a45')}
    <ellipse cx="60" cy="96" rx="4.5" ry="3.5" fill="#26272b" />
    {@render wildMouth(60, 101, 3)}
  {:else if id === 'seagull'}
    <!-- the herring gull: white head and breast, grey wings with black tips, a yellow beak with a red spot -->
    <path
      class="story-tail"
      d="M50 132l-8 16h20l2-14Z"
      fill="#fffdf7"
      stroke="rgba(23,42,69,.25)"
      stroke-width="1.2"
    /><path d="M44 146h15" stroke="#26272b" stroke-width="3" />
    <ellipse cx="60" cy="112" rx="26" ry="30" fill="#fffdf7" stroke="rgba(23,42,69,.2)" stroke-width="1.2" />
    <path d="M36 96q-8 30 10 42 6-22 2-40Z" fill="#9aa3ad" /><path
      d="M84 96q8 30-10 42-6-22-2-40Z"
      fill="#9aa3ad"
    /><path d="M42 134l4 6 2-8ZM78 134l-4 6-2-8Z" fill="#26272b" />
    <circle cx="60" cy="72" r="23" fill="#fffdf7" stroke="rgba(23,42,69,.2)" stroke-width="1.2" />
    <circle cx="50" cy="68" r="4.6" fill="#f2d34f" /><circle cx="70" cy="68" r="4.6" fill="#f2d34f" />
    {@render wildEyes(50, 70, 68, 2.6, '#172a45')}
    <g class="story-mouth-closed"
      ><path d="M52 77h16l-3 15h-10Z" fill="#f2c23a" stroke="#c99a2a" stroke-width="1" /><circle
        cx="60"
        cy="88"
        r="2"
        fill="#d64b45"
      /></g
    >
    <g class="story-mouth-open" style:transform={mouthScale}
      ><path d="M52 77h16l-3 8h-10Z" fill="#f2c23a" /><path d="M55 86h10l-2 8h-6Z" fill="#e0a92a" /><circle
        cx="60"
        cy="91"
        r="1.8"
        fill="#d64b45"
      /></g
    >
    <path d="M52 140v8M68 140v8M48 148h9M64 148h9" stroke="#e8a59a" stroke-width="2.4" stroke-linecap="round" />
  {:else if id === 'crow'}
    <!-- the crow: glossy black feathers with a blue sheen, a strong grey beak and bright, clever eyes -->
    <path class="story-tail" d="M50 132l-10 16h20l4-14Z" fill="#1d1f26" />
    <ellipse cx="60" cy="112" rx="26" ry="30" fill="#26272b" /><path
      d="M38 98q-8 28 8 38 4-20 2-36Z"
      fill="#1d1f26"
    /><path d="M82 98q8 28-8 38-4-20-2-36Z" fill="#1d1f26" />
    <path d="M44 100q16-8 32 0M46 112q14-6 28 0" fill="none" stroke="#4b5a8a" stroke-width="2.5" opacity=".55" />
    <circle cx="60" cy="72" r="23" fill="#26272b" /><path
      d="M44 60q8-10 18-8"
      fill="none"
      stroke="#4b5a8a"
      stroke-width="2.5"
      opacity=".6"
    />
    <circle cx="50" cy="69" r="5.2" fill="#fffdf7" /><circle cx="70" cy="69" r="5.2" fill="#fffdf7" />
    {@render wildEyes(50, 70, 69, 2.8, '#172a45')}
    <path class="story-mouth-closed" d="M51 77h18l-9 15Z" fill="#7d8794" stroke="#4a525c" stroke-width="1" />
    <g class="story-mouth-open" style:transform={mouthScale}
      ><path d="M51 77h18l-9 8Z" fill="#7d8794" /><path d="M52 85h16l-8 9Z" fill="#4a525c" /></g
    >
    <path d="M52 140v8M68 140v8M48 148h9M64 148h9" stroke="#4a525c" stroke-width="2.4" stroke-linecap="round" />
  {:else}
    <!-- Bello the dog -->
    <path
      d="M90 118q18-14 14-30"
      fill="none"
      stroke="#b07a4a"
      stroke-width="7"
      stroke-linecap="round"
      class="story-tail"
    />
    <ellipse cx="62" cy="128" rx="36" ry="20" fill="#b07a4a" />
    <rect x="36" y="128" width="11" height="20" rx="5" fill="#9a6a3f" /><rect
      x="74"
      y="128"
      width="11"
      height="20"
      rx="5"
      fill="#9a6a3f"
    />
    <path d="M42 106h40" stroke="#d64b45" stroke-width="6" stroke-linecap="round" /><circle
      cx="62"
      cy="111"
      r="3.5"
      fill="#e6b52e"
    />
    <ellipse
      cx="34"
      cy="80"
      rx="10"
      ry="19"
      fill="#6d4a2c"
      transform={mood === 'sad' ? 'rotate(32 34 80)' : 'rotate(18 34 80)'}
    />
    <ellipse
      cx="90"
      cy="80"
      rx="10"
      ry="19"
      fill="#6d4a2c"
      transform={mood === 'sad' ? 'rotate(-32 90 80)' : 'rotate(-18 90 80)'}
    />
    <circle cx="62" cy="78" r="27" fill="#b07a4a" />
    <ellipse cx="62" cy="92" rx="14" ry="11" fill="#e8c9a0" />
    {#if mood === 'happy'}
      <path
        class="story-eyes"
        d="M47.5 74q3.5-4 7 0M69.5 74q3.5-4 7 0"
        fill="none"
        stroke="#172a45"
        stroke-width="2.4"
        stroke-linecap="round"
      />
    {:else}
      <g class="story-eyes" fill="#172a45"
        ><circle cx="51" cy="73" r={mood === 'surprised' ? 4.3 : 3.4} /><circle
          cx="73"
          cy="73"
          r={mood === 'surprised' ? 4.3 : 3.4}
        /></g
      >
    {/if}
    {#if mood === 'sad' || mood === 'surprised' || mood === 'curious'}<path
        d={mood === 'sad'
          ? 'M46 66q5 0 9-3.5M78 66q-5 0-9-3.5'
          : mood === 'surprised'
            ? 'M46 64q5-4 10 0M68 64q5-4 10 0'
            : 'M46 64q5-4 10 0M68 67q5-2 10 0'}
        fill="none"
        stroke="#6d4a2c"
        stroke-width="2.2"
        stroke-linecap="round"
      />{/if}
    <ellipse cx="62" cy="86" rx="5" ry="3.6" fill="#172a45" />
    {#if mood === 'happy'}
      <path class="story-mouth-closed" d="M56 94q6 4 12 0v4q0 8-6 8t-6-8Z" fill="#df8eb1" />
    {:else}
      <path
        class="story-mouth-closed"
        d={mood === 'sad' ? 'M56 97q6-4 12 0' : 'M56 94q6 4 12 0'}
        fill="none"
        stroke="#172a45"
        stroke-width="2"
        stroke-linecap="round"
      />
    {/if}
    <g class="story-mouth-open" style:transform={mouthScale}
      ><path d="M52.5 93q9.5 6 19 0v3q0 12-9.5 12t-9.5-12Z" fill="#5a1f28" /><path
        d="M56.5 100q5.5-3 11 0v3q0 7-5.5 7t-5.5-7Z"
        fill="#df8eb1"
      /></g
    >
  {/if}
</svg>

<style>
  .story-character {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .story-eyes {
    transform-box: fill-box;
    transform-origin: center;
    animation: story-blink 4.2s infinite;
  }
  .story-mouth-open {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center top;
  }
  .talking .story-mouth-closed,
  .lip-synced .story-mouth-closed {
    opacity: 0;
  }
  .lip-synced .story-mouth-open {
    opacity: 1;
  }
  .lip-synced .story-tail {
    transform-box: fill-box;
    transform-origin: left bottom;
    animation: story-wag 0.3s ease-in-out infinite alternate;
  }
  .lip-synced .story-tail-cat {
    transform-origin: right center;
  }
  .talking .story-mouth-open {
    opacity: 1;
    animation: story-talk 0.26s ease-in-out infinite alternate;
  }
  .talking .story-tail {
    transform-box: fill-box;
    transform-origin: left bottom;
    animation: story-wag 0.3s ease-in-out infinite alternate;
  }
  .talking .story-tail-cat {
    transform-origin: right center;
  }
  @keyframes story-blink {
    0%,
    94%,
    100% {
      transform: scaleY(1);
    }
    97% {
      transform: scaleY(0.1);
    }
  }
  @keyframes story-talk {
    from {
      transform: scaleY(0.35);
    }
    to {
      transform: scaleY(1);
    }
  }
  @keyframes story-wag {
    from {
      transform: rotate(-6deg);
    }
    to {
      transform: rotate(7deg);
    }
  }
  /* Lilith walking: one step every .44s, legs in turn, body bobbing twice per cycle */
  .walking .cat-leg {
    transform-box: fill-box;
    transform-origin: 50% 0;
    animation: cat-step 0.44s ease-in-out infinite;
  }
  .walking .cat-leg-right {
    animation-delay: -0.22s;
  }
  .walking .cat-body {
    animation: cat-bob 0.22s ease-in-out infinite alternate;
  }
  .walking .cat-head {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: cat-sway 0.88s ease-in-out infinite;
  }
  .walking .story-tail-cat {
    transform-box: fill-box;
    transform-origin: right center;
    animation: story-wag 0.44s ease-in-out infinite alternate;
  }
  @keyframes cat-step {
    0%,
    100% {
      transform: translateY(0) scaleY(1);
    }
    30% {
      transform: translateY(-4px) scaleY(0.92) rotate(-4deg);
    }
    55% {
      transform: translateY(-1px) scaleY(0.97);
    }
  }
  @keyframes cat-bob {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-1.6px);
    }
  }
  @keyframes cat-sway {
    0%,
    100% {
      transform: translateY(0) rotate(0);
    }
    25% {
      transform: translateY(-1.5px) rotate(-2.5deg);
    }
    75% {
      transform: translateY(-1.5px) rotate(2.5deg);
    }
  }
  /* Lilith at rest is never quite still: the tail flicks now and then, one ear twitches, and a
     happy Lilith nods along. Walking and talking have their own movement and take over. */
  .story-tail-cat {
    transform-box: fill-box;
    transform-origin: right center;
    animation: cat-flick 7s ease-in-out infinite;
  }
  .cat-ear {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .cat-ear-right {
    animation: cat-twitch 9s ease-in-out 2.5s infinite;
  }
  .cat-ear-left {
    animation: cat-twitch 13s ease-in-out 6s infinite;
  }
  .cat-purr {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: cat-nod 1.6s ease-in-out infinite;
  }
  @keyframes cat-flick {
    0%,
    82%,
    100% {
      transform: rotate(0);
    }
    87% {
      transform: rotate(-5deg);
    }
    92% {
      transform: rotate(4deg);
    }
    96% {
      transform: rotate(-2deg);
    }
  }
  @keyframes cat-twitch {
    0%,
    94%,
    100% {
      transform: rotate(0);
    }
    96% {
      transform: rotate(9deg);
    }
    98% {
      transform: rotate(-4deg);
    }
  }
  @keyframes cat-nod {
    0%,
    100% {
      transform: translateY(0) rotate(0);
    }
    50% {
      transform: translateY(-1.2px) rotate(1.6deg);
    }
  }
  .still .story-eyes,
  .still .story-mouth-open,
  .still .story-tail,
  .still .cat-ear,
  .still .cat-purr {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .story-tail-cat,
    .cat-ear,
    .cat-purr,
    .story-eyes,
    .talking .story-mouth-open,
    .talking .story-tail,
    .lip-synced .story-tail,
    .walking .cat-leg,
    .walking .cat-body,
    .walking .cat-head,
    .walking .story-tail-cat {
      animation: none;
    }
  }
</style>
