<!--
  The shop: everything that can be bought for Telegram Stars in one place - Pro for the streak,
  a streak shield, a Pro gift for a friend - and the way to the character items. Buying needs a
  linked Telegram account; each card says so itself.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import ProCard from './ProCard.svelte';
  import FreezeCard from './FreezeCard.svelte';
  import GiftCard from './GiftCard.svelte';
  import StoreSignIn from './StoreSignIn.svelte';
  import { storeState } from './storeClient.svelte.js';
  import { cloudSync } from '#lib/sync/cloudSync.svelte.js';
  import IconStore from '~icons/material-symbols/storefront-rounded';
  import IconPalette from '~icons/material-symbols/palette-rounded';
  import IconChevronRight from '~icons/material-symbols/chevron-right-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  // One sign-in prompt for the whole shop instead of one in every card.
  const linked = $derived(cloudSync.linked === true || storeState.linked === true);
</script>

<section class="store-view" aria-label={m.store_page_title({}, locale)}>
  <header class="store-header">
    <span class="store-icon" aria-hidden="true"><IconStore /></span>
    <div>
      <h1>{m.store_page_title({}, locale)}</h1>
      <p>{m.store_page_lead({}, locale)}</p>
    </div>
  </header>

  {#if !linked}
    <div class="store-signin panel-play"><StoreSignIn /></div>
  {/if}

  <div class="store-cards stagger-in">
    <div style="--i:0"><ProCard showSignIn={false} /></div>
    <div style="--i:1"><FreezeCard showSignIn={false} /></div>
    <div style="--i:2"><GiftCard showSignIn={false} /></div>
  </div>

  <a class="store-more panel-play" href="/profile">
    <span class="store-more-icon" aria-hidden="true"><IconPalette /></span>
    <span class="store-more-text"><strong>{m.store_page_items({}, locale)}</strong><small>{m.store_page_items_hint({}, locale)}</small></span>
    <IconChevronRight aria-hidden="true" class="rtl:rotate-180" />
  </a>

  <p class="store-note">{m.store_web_hint({}, locale)}</p>
</section>

<style>
  .store-view { flex:1 1 auto;min-height:0;display:grid;grid-auto-rows:max-content;align-content:start;gap:1rem;width:100%;max-inline-size:52rem;margin-inline:auto;padding:clamp(2.9rem,10vw,3.6rem) clamp(1rem,5vw,2rem) clamp(1.2rem,5vw,2rem);overflow-x:hidden;overflow-y:auto;font-family:var(--font-body); }
  .store-header { display:flex;align-items:center;gap:.8rem; }
  .store-icon { display:grid;place-items:center;flex:none;width:3rem;height:3rem;border-radius:1rem;background:#fff4d9;color:#a45e38;animation:store-tilt 4s ease-in-out infinite; }
  .store-icon :global(svg) { width:1.6rem;height:1.6rem; }
  @keyframes store-tilt { 0%,100% { rotate:0deg; } 50% { rotate:-6deg;scale:1.05; } }
  .store-header h1 { margin:0;color:var(--text);font-family:var(--font-display);font-size:clamp(1.6rem,7vw,2.1rem);font-weight:400;line-height:1.05; }
  .store-header p { margin:.15rem 0 0;color:var(--text-soft);font-size:.9rem;font-weight:700;line-height:1.4; }
  .store-cards { display:grid;gap:.65rem; }
  @media (min-width:760px) { .store-cards { grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem; } .store-cards > :first-child { grid-column:1 / -1; } .store-cards > * { display:grid; } }
  .store-more { display:flex;align-items:center;gap:.7rem;padding:.75rem .85rem;color:inherit;text-decoration:none; transition: translate .2s var(--ease-spring), box-shadow .2s var(--ease-spring); }
  .store-more:hover { translate:0 -2px; box-shadow:4px 5px 0 var(--play-line); }
  .store-more-icon { display:grid;place-items:center;flex:none;width:2.3rem;height:2.3rem;border-radius:50%;background:color-mix(in oklch,var(--skill-words,var(--sun)) 26%,var(--paper));color:var(--ink); }
  .store-more-icon :global(svg) { width:1.3rem;height:1.3rem; }
  .store-more-text { display:grid;flex:1;min-width:0; }
  .store-more-text strong { color:var(--text);font-size:.95rem;font-weight:900; }
  .store-more-text small { color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.35; }
  .store-more > :global(svg) { flex:none;width:1.2rem;height:1.2rem; color:var(--text-soft); }
  .store-note { margin:0;color:var(--text-soft);font-size:.8125rem;font-weight:700;line-height:1.45;text-align:center; }
  @media (prefers-reduced-motion: reduce) { .store-icon { animation:none; } .store-more { transition:none; } .store-more:hover { translate:none; box-shadow:var(--play-shadow); } }
  :global(html.dark) .store-icon { background:#4a3a1a;color:#e6a527; }
</style>
