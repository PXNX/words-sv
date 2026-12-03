<script lang="ts">
  import AnagramMode from '#lib/anagram/AnagramMode.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import { settings } from '#lib/state/settings.svelte.js';
  import { wordPools } from '#lib/data/vocabulary.js';

  const words = $derived(wordPools[settings.lang][settings.vocabularyLevel]);
</script>

<GameToolbar>
</GameToolbar>
<AnagramMode words={words} language={settings.lang} level={settings.vocabularyLevel} />
