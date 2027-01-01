<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import ListeningLabMode from '#lib/listening/ListeningLabMode.svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { modeAvailable } from '#lib/today/homeModes.js';

  onMount(() => {
    if (!modeAvailable('listeningLab', settings.lang)) void goto('/', { replaceState: true });
  });
</script>

{#if modeAvailable('listeningLab', settings.lang)}<ListeningLabMode />{/if}
