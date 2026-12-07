<script lang="ts">
  import { page } from '$app/state';
  import PublicProfilePage from '#lib/profile/PublicProfilePage.svelte';

  const code = $derived(page.params.code ?? '');
</script>

<PublicProfilePage {code} />
