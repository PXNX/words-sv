<!--
  The picture an animal or colour card is answered with: the animal itself, or a splash of paint.
  Named by its meaning, so the learner has to know the word to find it.
-->
<script lang="ts">
  import type { Component } from 'svelte';
  import IconDog from '~icons/fluent-emoji-flat/dog';
  import IconCat from '~icons/fluent-emoji-flat/cat';
  import IconMouse from '~icons/fluent-emoji-flat/mouse';
  import IconHorse from '~icons/fluent-emoji-flat/horse';
  import IconCow from '~icons/fluent-emoji-flat/cow';
  import IconPig from '~icons/fluent-emoji-flat/pig';
  import IconSheep from '~icons/fluent-emoji-flat/ewe';
  import IconBird from '~icons/fluent-emoji-flat/bird';
  import IconFish from '~icons/fluent-emoji-flat/fish';
  import IconRabbit from '~icons/fluent-emoji-flat/rabbit';
  import IconBear from '~icons/fluent-emoji-flat/bear';
  import IconDuck from '~icons/fluent-emoji-flat/duck';

  let { meaning }: { meaning: string } = $props();

  const ANIMALS: Record<string, Component> = {
    dog: IconDog,
    cat: IconCat,
    mouse: IconMouse,
    horse: IconHorse,
    cow: IconCow,
    pig: IconPig,
    sheep: IconSheep,
    bird: IconBird,
    fish: IconFish,
    rabbit: IconRabbit,
    bear: IconBear,
    duck: IconDuck,
  };
  const PAINTS: Record<string, string> = {
    red: '#d8352f',
    blue: '#2f6fd0',
    yellow: '#f7cf2d',
    green: '#3a9a50',
    orange: '#f2872b',
    purple: '#8449b5',
    pink: '#f49ac1',
    brown: '#7d4f2c',
    black: '#17181c',
    white: '#ffffff',
  };
  const Animal = $derived(ANIMALS[meaning]);
</script>

{#if Animal}
  <Animal aria-hidden="true" />
{:else}
  <svg viewBox="0 0 64 64" aria-hidden="true" style:--paint={PAINTS[meaning]}>
    <path
      class="splash"
      d="M31 6c7-3 11 4 16 6s12 1 12 9-6 8-6 14 5 9 0 15-11 1-16 4-6 6-13 4-5-9-10-12-10-5-9-13 7-7 9-13 8-11 17-14Z"
    />
    <circle class="splash" cx="56" cy="52" r="4" />
    <circle class="splash" cx="7" cy="13" r="3" />
    <path class="shine" d="M22 21q5-7 13-6" />
  </svg>
{/if}

<style>
  .splash {
    fill: var(--paint);
    stroke: var(--play-line);
    stroke-width: 2;
  }
  .shine {
    fill: none;
    stroke: #fff;
    stroke-width: 3.5;
    stroke-linecap: round;
    opacity: 0.55;
  }
</style>
