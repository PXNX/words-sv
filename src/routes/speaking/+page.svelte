<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import SpeakingMode from '#lib/oral/SpeakingMode.svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { modeAvailable } from '#lib/today/homeModes.js';

  onMount(() => {
    if (!modeAvailable('speakingPrompts', settings.lang)) void goto('/', { replaceState: true });
  });
</script>

{#if modeAvailable('speakingPrompts', settings.lang)}<SpeakingMode />{/if}
