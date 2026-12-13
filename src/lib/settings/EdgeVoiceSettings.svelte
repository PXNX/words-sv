<!--
  The Microsoft speech key and region for the Edge voices. Azure Speech needs both; they stay in
  this browser and only go to Microsoft's regional endpoint. Every change drops the cached voice
  list, so the next sample uses the new key.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { forgetEdgeVoices } from '#lib/voice/edgeTts.js';
  import SettingRow from './ui/SettingRow.svelte';

  const locale = $derived({ locale: settings.interfaceLocale });
  let keyDraft = $state(settings.edgeKey);
  let regionDraft = $state(settings.edgeRegion);
  function saveKey(value: string) {
    keyDraft = value;
    settings.setEdgeSpeech(value, regionDraft);
    forgetEdgeVoices();
  }
  function saveRegion(value: string) {
    regionDraft = value;
    settings.setEdgeSpeech(keyDraft, value);
    forgetEdgeVoices();
  }
</script>

<div class="edge-settings">
  <SettingRow label={m.edge_key({}, locale)} hint={m.edge_key_hint({}, locale)}>
    <input
      class="input input-bordered edge-input"
      type="password"
      autocomplete="off"
      spellcheck="false"
      placeholder="••••••••••••"
      bind:value={keyDraft}
      oninput={(event) => saveKey((event.currentTarget as HTMLInputElement).value)}
    />
  </SettingRow>
  <SettingRow label={m.edge_region({}, locale)} hint={m.edge_region_hint({}, locale)}>
    <input
      class="input input-bordered edge-region"
      type="text"
      autocomplete="off"
      spellcheck="false"
      placeholder="westeurope"
      bind:value={regionDraft}
      oninput={(event) => saveRegion((event.currentTarget as HTMLInputElement).value)}
    />
  </SettingRow>
  <p class="edge-note">
    <span>{m.edge_key_note({}, locale)}</span>
    <a href="https://portal.azure.com/" target="_blank" rel="noreferrer">{m.edge_key_get({}, locale)}</a>
  </p>
</div>

<style>
  .edge-settings {
    display: grid;
    margin-top: 0.5rem;
    padding-top: 0.5rem;
    border-top: 1.5px dashed color-mix(in srgb, currentColor 16%, transparent);
  }
  .edge-input {
    min-width: 0;
    width: min(100%, 16rem);
  }
  .edge-region {
    width: 9rem;
  }
  .edge-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.6rem;
    margin: 0.35rem 0 0;
    font-size: 0.8125rem;
    font-weight: 700;
    line-height: 1.4;
    opacity: 0.75;
  }
  .edge-note a {
    color: inherit;
    font-weight: 900;
  }
</style>
