<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import AlltagMode from '#lib/vocab/AlltagMode.svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { modeAvailable } from '#lib/today/homeModes.js';

  onMount(() => {
    if (!modeAvailable('alltag', settings.lang)) void goto('/', { replaceState: true });
  });
</script>

{#if modeAvailable('alltag', settings.lang)}<AlltagMode />{/if}
