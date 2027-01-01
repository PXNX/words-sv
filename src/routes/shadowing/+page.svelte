<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import ShadowingMode from '#lib/oral/ShadowingMode.svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { modeAvailable } from '#lib/today/homeModes.js';

  onMount(() => {
    if (!modeAvailable('shadowing', settings.lang)) void goto('/', { replaceState: true });
  });
</script>

{#if modeAvailable('shadowing', settings.lang)}<ShadowingMode />{/if}
