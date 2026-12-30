<!--
  Puts together the learner's own story character: a big preview that reacts to every pick, a row of
  parts (face, skin, eyes, …) and the choices for the open part, drawn as little previews or swatches.
  Used in the intro and on the profile page; `onchange` gets every new look.
  Colours sold for Telegram Stars carry a star instead of a lock; tapping one tries it on and the
  information bar shows its price. With `shop` (the profile page) that bar also has the buy button,
  and an extra "Sets" category lists the colour sets. Pro subscribers get a shimmering golden stage.
-->
<script lang="ts">
  import { num } from '#lib/format/num.svelte.js';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { playSoundEffect } from '#lib/feedback/sounds.js';
  import StoryCharacter from '#lib/story/StoryCharacter.svelte';
  import type { Mood } from '#lib/story/stories.js';
  import { radioStep } from '#lib/learn/choiceNav.js';
  import { avatarChoices, avatarParts, randomAvatar, type Avatar, type AvatarPart } from './avatar.js';
  import {
    cosmetics,
    cosmeticState,
    isLocked,
    rewardFor,
    type CosmeticMode,
    type RewardId,
  } from './cosmetics.svelte.js';
  import type { AchievementId } from '#lib/progress/achievements.js';
  import IconCasino from '~icons/material-symbols/casino-rounded';
  import IconLock from '~icons/material-symbols/lock-rounded';
  import IconCheck from '~icons/material-symbols/check-rounded';
  import { haptic } from '#lib/feedback/haptics.js';
  import { network } from '#lib/offline/network.svelte.js';
  import { cloudSync } from '#lib/sync/cloudSync.svelte.js';
  import { PRODUCTS, SHOP_ITEMS, product as findProduct, withProduct, type Product } from '#lib/store/catalog.js';
  import { buy, proActive, storeState } from '#lib/store/storeClient.svelte.js';
  import StoreSignIn from '#lib/store/StoreSignIn.svelte';

  let { value, onchange, shop = false }: { value: Avatar; onchange: (next: Avatar) => void; shop?: boolean } = $props();
  // Unique per instance, so several editors on one page never share tab and panel ids.
  const uid = $props.id();

  const locale = $derived({ locale: settings.interfaceLocale });
  const partLabels = $derived<Record<AvatarPart, string>>({
    face: m.avatar_face({}, locale),
    skin: m.avatar_skin({}, locale),
    eyes: m.avatar_eyes({}, locale),
    nose: m.avatar_nose({}, locale),
    hairStyle: m.avatar_hair({}, locale),
    hair: m.avatar_hair_colour({}, locale),
    shirt: m.avatar_shirt({}, locale),
    top: m.avatar_shirt_colour({}, locale),
    extra: m.avatar_extra({}, locale),
  });
  const randomLabel = $derived(m.avatar_random({}, locale));
  const lockedLabel = $derived(m.cosmetic_locked({}, locale));
  // How each reward is earned, shown when a locked one is tapped.
  const modeHints = $derived<Record<CosmeticMode, string>>({
    vocab: m.cosmetic_hint_vocab({}, locale),
    circle: m.cosmetic_hint_circle({}, locale),
    definitions: m.cosmetic_hint_definitions({}, locale),
    wordle: m.cosmetic_hint_wordle({}, locale),
    hangman: m.cosmetic_hint_hangman({}, locale),
    pronunciation: m.cosmetic_hint_pronunciation({}, locale),
    alltag: m.cosmetic_hint_alltag({}, locale),
    grammar: m.cosmetic_hint_grammar({}, locale),
    story: m.cosmetic_hint_story({}, locale),
    reading: m.cosmetic_hint_reading({}, locale),
    listen: m.cosmetic_hint_listen({}, locale),
    conversation: m.cosmetic_hint_conversation({}, locale),
  });
  const achievementNames = $derived<Record<AchievementId, string>>({
    first_step: m.achievement_first_step({}, locale),
    vocab_100: m.achievement_vocab_100({}, locale),
    story_5: m.achievement_story_5({}, locale),
    reading_5: m.achievement_reading_5({}, locale),
    grammar_50: m.achievement_grammar_50({}, locale),
    perfect_10: m.achievement_perfect_10({}, locale),
    streak_3: m.achievement_streak_3({}, locale),
    streak_7: m.achievement_streak_7({}, locale),
    mastered_50: m.achievement_mastered_50({}, locale),
    all_rounder: m.achievement_all_rounder({}, locale),
    streak_14: m.achievement_streak_14({}, locale),
    vocab_500: m.achievement_vocab_500({}, locale),
    perfect_30: m.achievement_perfect_30({}, locale),
    reading_15: m.achievement_reading_15({}, locale),
    story_15: m.achievement_story_15({}, locale),
    grammar_200: m.achievement_grammar_200({}, locale),
    mastered_200: m.achievement_mastered_200({}, locale),
    streak_30: m.achievement_streak_30({}, locale),
    scribble_champion: m.achievement_scribble_champion({}, locale),
    scribble_legend: m.achievement_scribble_legend({}, locale),
  });
  // How each reward is earned: its mode's own hint, the badge it comes with, or the high score.
  function rewardHint(id: RewardId): string {
    const source = cosmetics[id].source;
    if (source.kind === 'mode') return modeHints[source.mode];
    if (source.kind === 'achievement')
      return m.cosmetic_hint_achievement({ name: achievementNames[source.achievement] }, locale);
    if (source.kind === 'shop') return m.cosmetic_hint_shop({}, locale);
    if (source.kind === 'invite') return m.cosmetic_hint_invite({ count: num(source.target) }, locale);
    if (source.kind === 'language')
      return m.cosmetic_hint_language(
        {
          count: num(source.target),
          language:
            new Intl.DisplayNames([settings.interfaceLocale], { type: 'language' }).of(source.language) ??
            source.language,
        },
        locale,
      );
    if (source.score === 'wordle_two') return m.cosmetic_hint_score_wordle({}, locale);
    if (source.score === 'hangman_five') return m.cosmetic_hint_score_hangman({}, locale);
    return m.cosmetic_hint_score_vocab({}, locale);
  }
  let lockedHint = $state<RewardId | null>(null);
  // Colours are picked from swatches; the rest from small previews of the character, zoomed in on
  // the head for everything but the top.
  const colourParts: AvatarPart[] = ['skin', 'hair', 'top'];
  const bodyParts: AvatarPart[] = ['shirt'];

  // --- for sale ------------------------------------------------------------------------------------
  // What is tried on shows on the stage only; picking anything that is free ends the try-on.
  let trying = $state<Product | null>(null);
  let notice = $state('');
  const stage = $derived(withProduct(value, trying));
  const linked = $derived(cloudSync.linked === true || storeState.linked === true);
  const pro = $derived(proActive());
  const SPARKLES = [
    [8, 18],
    [22, 62],
    [78, 14],
    [88, 55],
    [64, 76],
    [36, 10],
  ] as const;
  const sets = PRODUCTS.filter((entry) => entry.kind === 'set');
  const setNames = $derived<Record<string, string>>({
    set_neon: m.store_set_neon({}, locale),
    set_dusk: m.store_set_dusk({}, locale),
    set_rose: m.store_set_rose({}, locale),
  });
  const productName = (entry: Product) =>
    entry.kind === 'set'
      ? (setNames[entry.id] ?? entry.id)
      : partLabels[SHOP_ITEMS.find((item) => item.id === entry.id)!.part];
  function forSale(choicePart: AvatarPart, choice: string): boolean {
    const id = rewardFor(choicePart, choice);
    return id !== null && cosmetics[id].source.kind === 'shop';
  }
  const owns = (entry: Product) => entry.unlocks.every((id) => cosmeticState.unlocked.includes(id));
  // A set counts as picked when it is being tried on, or when every piece it unlocks is worn.
  function setPicked(entry: Product): boolean {
    if (trying?.id === entry.id) return true;
    if (!owns(entry)) return false;
    return entry.unlocks.every((id) => {
      const item = SHOP_ITEMS.find((shopItem) => shopItem.id === id)!;
      return value[item.part] === item.choice;
    });
  }
  function tryProduct(entry: Product) {
    lockedHint = null;
    notice = '';
    if (owns(entry)) {
      trying = null;
      onchange(withProduct(value, entry));
      playSoundEffect(settings.sound, 'pop');
      react('surprised');
      return;
    }
    trying = trying?.id === entry.id ? null : entry;
    haptic('tap');
    react('curious');
  }
  async function purchase(entry: Product) {
    notice = m.store_waiting({}, locale);
    const done = await buy(entry.id);
    notice = done ? m.store_thanks({}, locale) : storeState.failed ? m.store_failed({}, locale) : '';
    if (!done) return;
    haptic('win');
    trying = null;
    onchange(withProduct(value, entry));
    react('laughing');
  }

  let part = $state<AvatarPart | 'sets'>('face');
  let mood = $state<Mood>('happy');
  let bump = $state(0);
  let rolling = $state(false);
  let moodTimer: number | undefined;

  // The preview pulls a face at every pick and settles back into a smile.
  function react(next: Mood) {
    mood = next;
    bump += 1;
    window.clearTimeout(moodTimer);
    moodTimer = window.setTimeout(() => (mood = 'happy'), 900);
  }
  $effect(() => () => window.clearTimeout(moodTimer));

  function choose(choice: string) {
    if (part === 'sets') return;
    if (isLocked(part, choice, cosmeticState.unlocked) && forSale(part, choice)) {
      tryProduct(findProduct(rewardFor(part, choice)!)!);
      return;
    }
    trying = null;
    notice = '';
    if (isLocked(part, choice, cosmeticState.unlocked)) {
      lockedHint = rewardFor(part, choice);
      playSoundEffect(settings.sound, 'pop');
      react('curious');
      return;
    }
    lockedHint = null;
    if (value[part] === choice) return;
    onchange({ ...value, [part]: choice });
    playSoundEffect(settings.sound, 'pop');
    react(part === 'extra' || part === 'hairStyle' ? 'surprised' : part === 'nose' ? 'laughing' : 'curious');
  }
  function roll() {
    trying = null;
    onchange(randomAvatar(cosmeticState.unlocked));
    playSoundEffect(settings.sound, 'pop');
    rolling = false;
    requestAnimationFrame(() => (rolling = true));
    react('laughing');
  }

  // --- keyboard ------------------------------------------------------------------------------------
  // The part tabs and the choice rows follow the ARIA patterns: arrows move (and pick), and only one
  // item of each is in the tab order.
  function selectPart(next: AvatarPart | 'sets') {
    part = next;
    lockedHint = null;
  }
  function tabKeys(event: KeyboardEvent) {
    const tabs = Array.from((event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    let next: number | null;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else
      next = radioStep(
        current,
        event.key,
        tabs.length,
        getComputedStyle(event.currentTarget as Element).direction === 'rtl',
      );
    if (next === null) return;
    event.preventDefault();
    tabs[next]?.focus();
    tabs[next]?.click();
  }
  function choiceKeys(event: KeyboardEvent) {
    const radios = Array.from(
      (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    );
    const current = radios.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    let next: number | null;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = radios.length - 1;
    else
      next = radioStep(
        current,
        event.key,
        radios.length,
        getComputedStyle(event.currentTarget as Element).direction === 'rtl',
      );
    if (next === null) return;
    event.preventDefault();
    radios[next]?.focus();
    radios[next]?.click();
  }
  // Which radio gets the single tab stop: the picked one, or the first when nothing is picked.
  const firstChoice = $derived.by(() => {
    const key = part;
    return key === 'sets'
      ? 0
      : Math.max(
          0,
          avatarChoices[key].findIndex((choice) => stage[key] === choice),
        );
  });
  const firstSet = $derived(
    Math.max(
      0,
      sets.findIndex((entry) => setPicked(entry)),
    ),
  );
</script>

<div class="avatar-editor">
  <div class="avatar-stage" class:pro>
    {#if pro}<span class="avatar-sparkles" aria-hidden="true"
        >{#each SPARKLES as spot, index (index)}<i
            style:--i={index}
            style:left={`${spot[0]}%`}
            style:top={`${spot[1]}%`}>✦</i
          >{/each}</span
      >{/if}
    {#key bump}<span class="avatar-preview" aria-hidden="true"><StoryCharacter id="kumar" avatar={stage} {mood} /></span
      >{/key}
    <button
      type="button"
      class="btn-play btn-play-round avatar-roll"
      class:rolling
      onanimationend={() => (rolling = false)}
      onclick={roll}
      aria-label={randomLabel}
      title={randomLabel}><IconCasino aria-hidden="true" /></button
    >
  </div>
  <div class="avatar-parts" role="tablist" tabindex="-1" onkeydown={tabKeys}>
    {#each avatarParts as key (key)}
      {@const selected = part === key}
      <button
        type="button"
        role="tab"
        id={`avatar-tab-${uid}-${key}`}
        aria-controls={`avatar-panel-${uid}`}
        class="avatar-part"
        class:active={selected}
        aria-selected={selected}
        tabindex={selected ? 0 : -1}
        onclick={() => selectPart(key)}>{partLabels[key]}</button
      >
    {/each}
    {#if shop}<button
        type="button"
        role="tab"
        id={`avatar-tab-${uid}-sets`}
        aria-controls={`avatar-panel-${uid}`}
        class="avatar-part"
        class:active={part === 'sets'}
        aria-selected={part === 'sets'}
        tabindex={part === 'sets' ? 0 : -1}
        onclick={() => selectPart('sets')}>{m.store_sets({}, locale)}</button
      >{/if}
  </div>
  <div
    class="avatar-panel"
    id={`avatar-panel-${uid}`}
    role="tabpanel"
    aria-labelledby={part === 'sets' ? `avatar-tab-${uid}-sets` : `avatar-tab-${uid}-${part}`}
  >
    {#if part === 'sets'}
      <div
        class="avatar-choices avatar-sets"
        role="radiogroup"
        tabindex="-1"
        aria-label={m.store_sets({}, locale)}
        onkeydown={choiceKeys}
      >
        {#each sets as entry, index (entry.id)}
          {@const mine = owns(entry)}
          {@const picked = setPicked(entry)}
          <button
            type="button"
            role="radio"
            class="avatar-tile avatar-set"
            class:picked
            class:locked={!mine}
            aria-checked={picked}
            tabindex={index === firstSet ? 0 : -1}
            aria-label={mine
              ? productName(entry)
              : `${productName(entry)}: ${m.store_buy_label({ stars: num(entry.stars) }, locale)}`}
            onclick={() => tryProduct(entry)}
          >
            <StoryCharacter id="kumar" avatar={withProduct(value, entry)} still />
            <span class="avatar-set-name">{productName(entry)}</span>
            {#if !mine}<img class="avatar-star" src="/telegram-star.svg" alt="" />{/if}
          </button>
        {/each}
      </div>
    {:else}
      <div
        class="avatar-choices"
        class:swatches={colourParts.includes(part)}
        role="radiogroup"
        tabindex="-1"
        aria-label={partLabels[part]}
        onkeydown={choiceKeys}
      >
        {#each avatarChoices[part] as choice, index (choice)}
          {@const picked = stage[part] === choice}
          {@const locked = isLocked(part, choice, cosmeticState.unlocked)}
          {@const sale = locked && forSale(part, choice)}
          {#if colourParts.includes(part)}
            <button
              type="button"
              role="radio"
              class="avatar-swatch"
              class:picked
              class:locked
              class:sale
              aria-checked={picked}
              tabindex={index === firstChoice ? 0 : -1}
              aria-label={locked
                ? `${partLabels[part]} ${index + 1}: ${sale ? m.store_buy_label({ stars: num(findProduct(rewardFor(part, choice)!)!.stars) }, locale) : lockedLabel}`
                : `${partLabels[part]} ${index + 1}`}
              style:--swatch={choice}
              onclick={() => choose(choice)}
              >{#if sale}<img class="avatar-star" src="/telegram-star.svg" alt="" />{:else if locked}<IconLock
                  class="avatar-lock"
                  aria-hidden="true"
                />{/if}</button
            >
          {:else}
            <button
              type="button"
              role="radio"
              class="avatar-tile"
              class:picked
              class:locked
              class:zoom={!bodyParts.includes(part)}
              aria-checked={picked}
              tabindex={index === firstChoice ? 0 : -1}
              aria-label={locked
                ? `${partLabels[part]} ${index + 1}: ${lockedLabel}`
                : `${partLabels[part]} ${index + 1}`}
              onclick={() => choose(choice)}
            >
              <StoryCharacter id="kumar" avatar={{ ...value, [part]: choice }} still />
              {#if sale}<img class="avatar-star" src="/telegram-star.svg" alt="" />{:else if locked}<IconLock
                  class="avatar-lock"
                  aria-hidden="true"
                />{/if}
            </button>
          {/if}
        {/each}
      </div>
    {/if}
  </div>
  {#if trying}
    <div class="avatar-locked-hint avatar-sale" role="status">
      <img class="avatar-sale-star" src="/telegram-star.svg" alt="" />
      <span class="avatar-sale-text"
        ><strong>{productName(trying)} · {num(trying.stars)}</strong><small
          >{notice || (shop && !linked ? '' : m.cosmetic_hint_shop({}, locale))}</small
        ></span
      >
      {#if shop && linked}<button
          type="button"
          class="btn-play btn-play-ink btn-play-sm"
          disabled={storeState.buying !== null || !network.online}
          onclick={() => purchase(trying!)}>{m.store_buy_now({}, locale)}</button
        >{/if}
    </div>
    {#if shop && !linked}<div class="avatar-signin"><StoreSignIn /></div>{/if}
  {:else if notice}
    <p class="avatar-locked-hint" role="status"><IconCheck aria-hidden="true" /> {notice}</p>
  {:else if lockedHint}<p class="avatar-locked-hint" role="status">
      <IconLock aria-hidden="true" />
      {rewardHint(lockedHint)}
    </p>{/if}
</div>

<style>
  .avatar-editor {
    display: grid;
    gap: 0.7rem;
    min-width: 0;
  }
  .avatar-stage {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    height: 9.5rem;
    border-radius: 18px 12px 16px 13px / 13px 16px 12px 18px;
    background: radial-gradient(circle at 50% 85%, rgba(230, 165, 39, 0.32), transparent 60%), rgba(23, 42, 69, 0.05);
  }
  .avatar-preview {
    display: block;
    width: 7.2rem;
    height: 9rem;
    transform-origin: 50% 100%;
    animation: avatar-hop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .avatar-preview :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .avatar-roll {
    position: absolute;
    top: 0.5rem;
    inset-inline-end: 0.5rem;
  }
  .avatar-roll :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .avatar-roll.rolling :global(svg) {
    animation: avatar-roll 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .avatar-parts {
    display: flex;
    gap: 0.35rem;
    overflow-x: auto;
    padding: 0.1rem 0.1rem 0.3rem;
    scrollbar-width: none;
  }
  .avatar-parts::-webkit-scrollbar {
    display: none;
  }
  /* On a phone the parts swipe sideways; a mouse cannot swipe, so wide screens wrap them instead. */
  @media (min-width: 640px) {
    .avatar-parts {
      flex-wrap: wrap;
      overflow-x: visible;
    }
  }
  .avatar-part {
    flex: none;
    min-height: 1.9rem;
    padding: 0 0.7rem;
    border: 2px solid #172a45;
    border-radius: 999px;
    background: #fffdf7;
    color: #172a45;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.84rem;
    font-weight: 900;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    cursor: pointer;
    transition:
      transform 0.15s ease,
      background 0.15s ease;
  }
  .avatar-part.active {
    background: #172a45;
    color: #fffdf7;
  }
  .avatar-part:active {
    transform: scale(0.94);
  }
  .avatar-panel {
    display: grid;
    min-width: 0;
  }
  .avatar-choices {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(3.6rem, 1fr));
    gap: 0.45rem;
  }
  .avatar-choices.swatches {
    grid-template-columns: repeat(auto-fill, minmax(2.5rem, 1fr));
    justify-items: center;
  }
  .avatar-tile {
    position: relative;
    overflow: hidden;
    aspect-ratio: 1;
    padding: 0;
    border: 2px solid rgba(23, 42, 69, 0.22);
    border-radius: 14px 10px 13px 11px;
    background: #fffdf7;
    cursor: pointer;
    transition:
      transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1),
      border-color 0.15s ease;
  }
  .avatar-tile :global(.story-character) {
    width: 100%;
    height: 100%;
  }
  .avatar-tile.zoom :global(.story-character) {
    width: 133%;
    height: 166%;
    margin: -6% 0 0 -16.5%;
  }
  .avatar-tile.picked {
    border-color: #172a45;
    background: #fbe6b5;
    box-shadow: 2px 2px 0 #172a45;
  }
  .avatar-swatch {
    width: 2.3rem;
    height: 2.3rem;
    padding: 0;
    border: 2px solid rgba(23, 42, 69, 0.3);
    border-radius: 50%;
    background: var(--swatch);
    cursor: pointer;
    transition: transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .avatar-swatch.picked {
    border-color: #172a45;
    box-shadow:
      0 0 0 3px #fffdf7,
      0 0 0 5px #172a45;
    transform: scale(1.08);
  }
  .avatar-tile.locked :global(.story-character) {
    filter: grayscale(1);
    opacity: 0.45;
  }
  .avatar-swatch.locked {
    position: relative;
    opacity: 0.55;
    display: grid;
    place-items: center;
  }
  .avatar-choices :global(.avatar-lock) {
    position: absolute;
    inset-inline-end: 0.2rem;
    bottom: 0.2rem;
    width: 0.95rem;
    height: 0.95rem;
    color: #172a45;
  }
  .avatar-swatch.locked :global(.avatar-lock) {
    position: static;
    color: #fffdf7;
    filter: drop-shadow(0 0 1px #172a45);
  }
  .avatar-locked-hint {
    display: flex;
    align-items: flex-start;
    gap: 0.35rem;
    margin: 0;
    padding: 0.5rem 0.65rem;
    border-radius: 12px;
    background: rgba(230, 165, 39, 0.18);
    font-size: 0.9rem;
    font-weight: 800;
    line-height: 1.35;
  }
  .avatar-locked-hint :global(svg) {
    flex: none;
    width: 0.95rem;
    height: 0.95rem;
    margin-top: 0.05rem;
  }
  :global(html.dark) .avatar-choices :global(.avatar-lock) {
    color: #fffdf7;
  }
  .avatar-tile:hover,
  .avatar-swatch:hover {
    transform: translateY(-2px) rotate(-2deg);
  }
  .avatar-tile:active,
  .avatar-swatch:active {
    transform: scale(0.92);
  }
  .avatar-part:focus-visible,
  .avatar-tile:focus-visible,
  .avatar-swatch:focus-visible {
    outline: 2px solid #e6a527;
    outline-offset: 2px;
  }
  :global(html.dark) .avatar-stage {
    background: radial-gradient(circle at 50% 85%, rgba(230, 165, 39, 0.28), transparent 60%), rgba(11, 22, 38, 0.35);
  }
  :global(html.dark) .avatar-part {
    border-color: #0b1626;
    background: #2b4a70;
    color: #fffdf7;
  }
  :global(html.dark) .avatar-part.active {
    background: #e6a527;
    color: #172a45;
  }
  :global(html.dark) .avatar-tile {
    border-color: rgba(255, 253, 247, 0.25);
    background: #2b4a70;
  }
  :global(html.dark) .avatar-tile.picked {
    border-color: #e6a527;
    background: #3d5f8a;
    box-shadow: 2px 2px 0 #0b1626;
  }
  :global(html.dark) .avatar-swatch.picked {
    box-shadow:
      0 0 0 3px #213a5d,
      0 0 0 5px #e6a527;
  }
  @keyframes avatar-hop {
    0% {
      scale: 1;
    }
    35% {
      scale: 1.08 0.92;
    }
    65% {
      translate: 0 -0.5rem;
      scale: 0.97 1.04;
    }
    100% {
      scale: 1;
      translate: 0 0;
    }
  }
  @keyframes avatar-roll {
    from {
      transform: rotate(0) scale(1);
    }
    50% {
      transform: rotate(200deg) scale(1.25);
    }
    to {
      transform: rotate(360deg) scale(1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .avatar-preview,
    .avatar-roll.rolling :global(svg) {
      animation: none;
    }
    .avatar-tile,
    .avatar-swatch,
    .avatar-part {
      transition: none;
    }
  }
  .avatar-choices :global(.avatar-star),
  .avatar-star {
    position: absolute;
    inset-inline-end: 0.1rem;
    bottom: 0.1rem;
    width: 1.35rem;
    height: 1.2rem;
    pointer-events: none;
    filter: drop-shadow(0 1px 1px rgba(23, 42, 69, 0.35));
  }
  .avatar-swatch.sale {
    position: relative;
    opacity: 0.85;
  }
  .avatar-swatch.sale .avatar-star {
    inset: auto -0.35rem -0.3rem auto;
  }
  .avatar-sets {
    grid-template-columns: repeat(auto-fill, minmax(5.2rem, 1fr));
  }
  .avatar-set {
    aspect-ratio: 4 / 5;
    display: grid;
    align-items: end;
  }
  .avatar-set :global(.story-character) {
    position: absolute;
    inset: 0 0 1.1rem;
    width: 100%;
    height: calc(100% - 1.1rem);
  }
  .avatar-tile.avatar-set.locked :global(.story-character) {
    filter: none;
    opacity: 1;
  }
  .avatar-set-name {
    position: relative;
    padding: 0.15rem 0.3rem;
    font-size: 0.8125rem;
    font-weight: 900;
    text-align: center;
    color: #172a45;
  }
  :global(html.dark) .avatar-set-name {
    color: #fffdf7;
  }
  .avatar-sale {
    align-items: center;
    gap: 0.5rem;
  }
  .avatar-sale-star {
    flex: none;
    width: 2.2rem;
    height: 2rem;
  }
  .avatar-sale-text {
    display: grid;
    gap: 0.1rem;
    flex: 1;
    min-width: 0;
  }
  .avatar-sale-text strong {
    font-size: 0.9rem;
    font-weight: 900;
  }
  .avatar-sale-text small {
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.75;
  }
  .avatar-sale .btn-play {
    flex: none;
  }
  .avatar-signin {
    display: grid;
    padding: 0.6rem 0.7rem;
    border: 1.5px solid #172a45;
    border-radius: 0.8rem;
    background: #fffdf7;
    color: #172a45;
  }
  :global(html.dark) .avatar-signin {
    border-color: #172a45;
    background: #213a5d;
    color: #fffdf7;
  }
  /* Pro: the stage shimmers gold with twinkling sparkles, like Telegram Premium. */
  .avatar-stage.pro {
    overflow: hidden;
    background: linear-gradient(115deg, #f7d774 0%, #fff3c4 22%, #e6a527 45%, #fff6d6 62%, #f0c04a 80%, #fbe6a0 100%);
    background-size: 260% 100%;
    animation: avatar-gold 5s ease-in-out infinite alternate;
  }
  :global(html.dark) .avatar-stage.pro {
    background: linear-gradient(115deg, #7a5410 0%, #d8a83a 22%, #5c3f0c 45%, #e9c260 62%, #8a6116 80%, #c99a32 100%);
    background-size: 260% 100%;
  }
  .avatar-sparkles {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .avatar-sparkles i {
    position: absolute;
    color: #fffbe8;
    font-style: normal;
    font-size: calc(0.6rem + var(--i) * 0.08rem);
    text-shadow: 0 0 6px #ffd54f;
    animation: avatar-twinkle calc(2.2s + var(--i) * 0.35s) ease-in-out calc(var(--i) * -0.6s) infinite;
  }
  @keyframes avatar-gold {
    from {
      background-position: 0% 50%;
    }
    to {
      background-position: 100% 50%;
    }
  }
  @keyframes avatar-twinkle {
    0%,
    100% {
      opacity: 0;
      scale: 0.3;
    }
    45%,
    55% {
      opacity: 1;
      scale: 1;
      rotate: 45deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .avatar-stage.pro,
    .avatar-sparkles i {
      animation: none;
    }
    .avatar-sparkles i {
      opacity: 0.8;
    }
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .avatar-part {
      min-height: 2.75rem;
      padding-inline: 0.85rem;
    }
    .avatar-choices.swatches {
      grid-template-columns: repeat(auto-fill, minmax(2.75rem, 1fr));
    }
    .avatar-swatch {
      width: 2.75rem;
      height: 2.75rem;
    }
  }
</style>
