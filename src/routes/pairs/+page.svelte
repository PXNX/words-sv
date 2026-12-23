<script lang="ts">
  import PairsMode from '#lib/pairs/PairsMode.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordPools } from '#lib/data/vocabulary.js';

  const words = $derived(wordPools[settings.lang][settings.vocabularyLevel]);
</script>

<GameToolbar together="pairs" />
<PairsMode {words} language={settings.lang} level={settings.vocabularyLevel} />
