<!--
  The small Pro mark on a profile: a gold chip with a slow shine. It only decorates; the Pro card
  explains what Pro does and where to buy it.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import IconPro from '~icons/material-symbols/workspace-premium-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<span class="pro-chip" title={m.store_pro_title({}, locale)}><IconPro aria-hidden="true" /><span>Pro</span></span>

<style>
  .pro-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.15rem;
    padding: 0.05rem 0.45rem 0.05rem 0.3rem;
    border-radius: 999px;
    background: linear-gradient(120deg, #ffe9a8, #e6a527 45%, #ffe9a8 70%, #e6a527);
    background-size: 220% 100%;
    color: #5a3a06;
    font-size: 0.8125rem;
    font-weight: 900;
    line-height: 1.4;
    vertical-align: middle;
    box-shadow: 0 1px 0 rgba(90, 58, 6, 0.25);
    animation: pro-shine 5s ease-in-out infinite;
  }
  .pro-chip :global(svg) {
    width: 0.9rem;
    height: 0.9rem;
  }
  @keyframes pro-shine {
    0%,
    100% {
      background-position: 0% 0;
    }
    50% {
      background-position: 100% 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pro-chip {
      animation: none;
    }
  }
</style>
