<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { shortPromptForToday } from '#lib/sentence/prompt.js';
  import WritingMode from '#lib/sentence/WritingMode.svelte';
  import GameToolbar from '#lib/app/GameToolbar.svelte';
  import AiModeSettings from '#lib/app/AiModeSettings.svelte';

  const title = $derived(m.mode_sentence({}, { locale: settings.interfaceLocale }));
  const prompt = shortPromptForToday();
</script>

<svelte:head>
  <title>{title} · WordCircle</title>
  <meta name="description" content="Write one or two German sentences on a topic and get them graded." />
  <meta property="og:title" content="WordCircle – Short sentence" />
  <meta property="og:description" content="Write one or two German sentences on a topic and get them graded." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://words-sv.vercel.app/sentence" />
  <meta property="og:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="WordCircle – Short sentence" />
  <meta name="twitter:description" content="Write one or two German sentences on a topic and get them graded." />
  <meta name="twitter:image" content="https://words-sv.vercel.app/pwa-512x512.png" />
</svelte:head>

<GameToolbar>
  {#snippet gameSettings()}<AiModeSettings llm="writing" />{/snippet}
</GameToolbar>

<WritingMode mode="short" {prompt} />
