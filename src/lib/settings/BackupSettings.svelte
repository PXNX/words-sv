<!--
  Backup and restore: the data the app keeps in localStorage (settings, streak, progress,
  reviews, flags) as one file, and a way to load it back. The event log in IndexedDB and
  downloaded models are not part of it.
-->
<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { backupJson, collectBackup, parseBackup, restoreBackup } from '#lib/state/backup.js';
  import IconDownload from '~icons/material-symbols/download-rounded';
  import IconUpload from '~icons/material-symbols/upload-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  let fileInput = $state<HTMLInputElement>();
  let note = $state('');

  function download() {
    const blob = new Blob([backupJson(collectBackup(localStorage))], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wordcircle-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    note = '';
  }

  async function restore(event: Event) {
    const file = (event.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    const backup = parseBackup(await file.text());
    if (!backup) {
      note = m.backup_invalid({}, locale);
      return;
    }
    if (!confirm(m.backup_confirm({}, locale))) {
      note = '';
      return;
    }
    restoreBackup(localStorage, backup);
    location.reload();
  }
</script>

<div class="backup">
  <p class="backup-hint">{m.backup_hint({}, locale)}</p>
  <div class="backup-actions">
    <button type="button" class="btn-play btn-play-sm" onclick={download}
      ><IconDownload aria-hidden="true" />{m.backup_export({}, locale)}</button
    >
    <button type="button" class="btn-play btn-play-sm btn-play-soft" onclick={() => fileInput?.click()}
      ><IconUpload aria-hidden="true" />{m.backup_import({}, locale)}</button
    >
    <input bind:this={fileInput} type="file" accept="application/json,.json" hidden onchange={restore} />
  </div>
  {#if note}<small class="backup-note" role="status">{note}</small>{/if}
</div>

<style>
  .backup {
    display: grid;
    gap: 0.55rem;
  }
  .backup-hint {
    margin: 0;
    color: var(--text-soft);
    font-size: 0.84rem;
    font-weight: 700;
    line-height: 1.45;
  }
  .backup-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  .backup-actions :global(svg) {
    width: 1rem;
    height: 1rem;
  }
  .backup-note {
    color: #b23a3a;
    font-size: 0.8125rem;
    font-weight: 800;
  }
</style>
