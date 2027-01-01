<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { settings } from '#lib/state/settings.svelte.js';
  import { modeAvailable } from '#lib/today/homeModes.js';
  import { shortPromptForToday } from '#lib/sentence/prompt.js';
  import WritingMode from '#lib/sentence/WritingMode.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';

  const prompt = shortPromptForToday();

  onMount(() => {
    if (!modeAvailable('sentence', settings.lang)) void goto('/', { replaceState: true });
  });
</script>

<GameToolbar>
  {#snippet gameSettings()}<AiModeSettings llm="writing" />{/snippet}
</GameToolbar>

{#if modeAvailable('sentence', settings.lang)}<WritingMode mode="short" {prompt} />{/if}
