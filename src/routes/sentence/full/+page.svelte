<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { fullPromptForToday } from '#lib/sentence/prompt.js';
  import WritingMode from '#lib/sentence/WritingMode.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';

  const title = $derived(m.mode_full_text({}, { locale: settings.interfaceLocale }));
  const prompt = fullPromptForToday();
</script>

<svelte:head>
  <title>{title} · WordCircle</title>
  <meta name="description" content="Write a whole German paragraph on a topic and get it graded." />
  <meta property="og:title" content="WordCircle – Full text" />
  <meta property="og:description" content="Write a whole German paragraph on a topic and get it graded." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://words-sv.vercel.app/sentence/full" />
  <meta property="og:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="WordCircle – Full text" />
  <meta name="twitter:description" content="Write a whole German paragraph on a topic and get it graded." />
  <meta name="twitter:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
</svelte:head>

<GameToolbar>
  {#snippet gameSettings()}<AiModeSettings llm="writing" />{/snippet}
</GameToolbar>

<WritingMode mode="full" {prompt} />
