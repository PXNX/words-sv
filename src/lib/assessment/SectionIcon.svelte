<!-- The picture of a mock test part, the same on its start page, the trail and the report. -->
<script lang="ts">
  import type { MockSection } from './mockTest.js';
  import IconWords from '~icons/fluent-emoji-flat/books';
  import IconText from '~icons/fluent-emoji-flat/newspaper';
  import IconListening from '~icons/fluent-emoji-flat/headphone';
  import IconLanguage from '~icons/fluent-emoji-flat/puzzle-piece';
  import IconWriting from '~icons/fluent-emoji-flat/writing-hand';
  import IconSpeaking from '~icons/fluent-emoji-flat/microphone';

  let { section }: { section: MockSection } = $props();

  const icons = {
    reading: IconWords,
    text: IconText,
    listening: IconListening,
    language: IconLanguage,
    writing: IconWriting,
    speaking: IconSpeaking,
  };
  const Icon = $derived(icons[section]);
</script>

<Icon aria-hidden="true" />
