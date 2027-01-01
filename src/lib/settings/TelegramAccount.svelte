<!--
  The learner's account: signed in with Telegram (progress, streak and character are saved there and
  follow them to any device) or not yet. Signing in opens a one-time link to the bot; the card notices
  by itself once Start was pressed. In the Mini App the device is linked on launch, so there is
  nothing to do. Signing out only unlinks this device.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { formatMoment } from '#lib/format/format.js';
  import { cloudSync } from '#lib/sync/cloudSync.svelte.js';
  import { miniAppLaunch } from './telegramMiniApp.js';
  import { signInWithTelegram, signOutOfTelegram } from './telegramClient.js';
  import { network } from '#lib/offline/network.svelte.js';
  import IconTelegram from '~icons/fa6-brands/telegram';
  import IconCloud from '~icons/material-symbols/cloud-done-rounded';
  import { acceptTerms, termsAccepted } from '#lib/legal/consent.svelte.js';

  const locale = $derived({ locale: settings.interfaceLocale });
  const inMiniApp = typeof location !== 'undefined' && Boolean(miniAppLaunch());
  let phase = $state<'idle' | 'waiting' | 'timeout' | 'failed'>('idle');
  // Signing up means accepting the terms, the privacy note and the withdrawal information first.
  let agreed = $state(termsAccepted() !== null);
  function agree() {
    agreed = true;
    acceptTerms();
  }
  let controller: AbortController | null = null;

  async function signIn() {
    controller?.abort();
    controller = new AbortController();
    phase = 'waiting';
    try {
      phase = (await signInWithTelegram(controller.signal)) ? 'idle' : 'timeout';
    } catch {
      phase = 'failed';
    }
  }
  async function signOut() {
    if (!confirm(m.account_sign_out_confirm({}, locale))) return;
    try {
      await signOutOfTelegram();
    } catch {
      phase = 'failed';
    }
  }
  $effect(() => () => controller?.abort());
</script>

<div class="account" aria-live="polite">
  <span class="account-icon" class:linked={cloudSync.linked} aria-hidden="true"
    >{#if cloudSync.linked}<IconCloud />{:else}<IconTelegram />{/if}</span
  >
  <div class="account-text">
    {#if cloudSync.linked}
      <strong>{m.account_signed_in({}, locale)}</strong>
      <small
        >{inMiniApp
          ? m.account_miniapp({}, locale)
          : cloudSync.savedAt
            ? m.sync_saved_at({ time: formatMoment(settings.formatContext, cloudSync.savedAt) }, locale)
            : m.sync_saved({}, locale)}</small
      >
    {:else}
      <strong>{m.sync_title({}, locale)}</strong>
      <small
        >{phase === 'waiting'
          ? m.sync_waiting({}, locale)
          : phase === 'timeout'
            ? m.account_timeout({}, locale)
            : phase === 'failed'
              ? m.account_unavailable({}, locale)
              : m.sync_hint({}, locale)}</small
      >
    {/if}
  </div>
  {#if cloudSync.linked}
    {#if !inMiniApp}<button type="button" class="account-action quiet" onclick={signOut}
        >{m.account_sign_out({}, locale)}</button
      >{/if}
  {:else}
    <!-- Shown (disabled) only while the status check is running, so the card keeps its height. A check
         that failed must not lock the button: signing in asks the server again and reports what went wrong. -->
    <label class="account-terms">
      <!-- Accepting is recorded once; afterwards the box stays ticked instead of showing an untick the button ignores. -->
      <input
        type="checkbox"
        checked={agreed}
        disabled={agreed}
        onchange={(event) => (event.currentTarget.checked ? agree() : undefined)}
      />
      <span
        >{m.account_terms_before({}, locale)}<a href="/terms">{m.legal_terms({}, locale)}</a>,
        <a href="/privacy">{m.account_terms_privacy({}, locale)}</a>
        {m.account_terms_and({}, locale)}<a href="/withdrawal">{m.account_terms_withdrawal({}, locale)}</a>.</span
      >
    </label>
    <button
      type="button"
      class="btn-play btn-play-sm account-action"
      disabled={!agreed || phase === 'waiting' || (cloudSync.linked === null && cloudSync.busy) || !network.online}
      onclick={signIn}><IconTelegram aria-hidden="true" />{m.sync_connect({}, locale)}</button
    >
  {/if}
</div>

<style>
  .account {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 0.55rem 0.7rem;
  }
  .account-icon {
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    border-radius: 50%;
    background: #dcebf7;
    color: #2a6fa8;
    transition:
      background-color 0.3s,
      color 0.3s;
  }
  .account-icon.linked {
    background: #d9efdd;
    color: #34824d;
  }
  .account-icon :global(svg) {
    width: 1.15rem;
    height: 1.15rem;
  }
  .account-text {
    display: grid;
    gap: 0.15rem;
    min-width: 0;
  }
  .account-text strong {
    font-size: 0.9rem;
    font-weight: 900;
  }
  .account-text small {
    color: color-mix(in srgb, currentColor 62%, transparent);
    font-size: 0.84rem;
    font-weight: 700;
    line-height: 1.4;
  }
  .account-action {
    grid-column: 1 / -1;
    justify-self: start;
    gap: 0.35rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .account-terms {
    grid-column: 1 / -1;
    display: flex;
    align-items: flex-start;
    gap: 0.45rem;
    color: color-mix(in srgb, currentColor 70%, transparent);
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.4;
    cursor: pointer;
  }
  .account-terms input {
    flex: none;
    margin-top: 0.15rem;
    accent-color: #34824d;
  }
  .account-terms a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .account-action :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  .account-action.quiet {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.84rem;
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
    opacity: 0.75;
  }
  :global(html.dark) .account-icon {
    background: #213a5d;
    color: #9cc8ec;
  }
  :global(html.dark) .account-icon.linked {
    background: #1f4a32;
    color: #8fd6a2;
  }
  @media (pointer: coarse), (max-width: 720px), (max-height: 520px) {
    .account-terms {
      min-height: 2.75rem;
      align-items: center;
    }
    .account-action.quiet {
      display: inline-flex;
      align-items: center;
      min-height: 2.75rem;
      padding-inline: 0.25rem;
    }
  }
</style>
