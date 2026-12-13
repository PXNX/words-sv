<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import ConversationMode from '#lib/conversation/ConversationMode.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';

  const locale = $derived({ locale: settings.interfaceLocale });
</script>

<!-- The conversation pulls in the model runtime: a failure there should say so, not leave a blank page. -->
<svelte:boundary>
  <GameToolbar>
    {#snippet gameSettings()}<AiModeSettings voice llm="conversation" />{/snippet}
  </GameToolbar>
  <ConversationMode />
  {#snippet failed(error)}
    <div class="boundary-fallback">
      <p><strong>{m.conversation_failed({}, locale)}</strong></p>
      <p class="boundary-detail">{error instanceof Error ? error.message : String(error)}</p>
      <button type="button" class="btn-play btn-play-ink" onclick={() => location.reload()}
        >{m.error_try_again({}, locale)}</button
      >
      <a class="btn-play btn-play-soft" href="/">WordCircle</a>
    </div>
  {/snippet}
</svelte:boundary>

<style>
  .boundary-fallback {
    display: grid;
    justify-items: center;
    gap: 0.6rem;
    max-width: 32rem;
    margin: 15vh auto 0;
    padding: 1.2rem;
    text-align: center;
    font-family: var(--font-body);
  }
  .boundary-fallback p {
    margin: 0;
  }
  .boundary-detail {
    color: var(--text-soft);
    font-size: 0.84rem;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
</style>
