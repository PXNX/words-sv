<!--
  One plain settings group: a card with an icon and a title, always open. The everyday settings use
  it, so nothing has to be unfolded to be found; only the rarely needed options fold (SettingsSection).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { id, title, icon, children, index = 0, accent = '#e6a527' }: {
    id: string;
    title: string;
    icon: Snippet;
    children: Snippet;
    /** Position on the page, for the staggered entrance. */
    index?: number;
    /** The colour of the icon badge. */
    accent?: string;
  } = $props();
</script>

<section class="settings-group panel-play" style:--i={index} style:--accent={accent} aria-labelledby={`${id}-title`}>
  <h2 class="settings-group-head" id={`${id}-title`}>
    <span class="settings-group-icon" aria-hidden="true">{@render icon()}</span>
    {title}
  </h2>
  <div class="settings-group-body">{@render children()}</div>
</section>

<style>
  .settings-group { display:grid;padding:.75rem .85rem .55rem;animation:settings-group-rise .45s cubic-bezier(.2,.9,.3,1.15) both;animation-delay:calc(var(--i) * 55ms); }
  .settings-group-head { display:flex;align-items:center;gap:.6rem;margin:0 0 .15rem;font-size:.95rem;font-weight:900;letter-spacing:.01em; }
  .settings-group-icon { display:grid;place-items:center;flex:none;width:2rem;height:2rem;border-radius:.75rem;background:color-mix(in srgb,var(--accent) 20%,transparent);color:color-mix(in srgb,var(--accent) 70%,#172a45); }
  .settings-group-icon :global(svg) { width:1.1rem;height:1.1rem; }
  :global(html.dark) .settings-group-icon { color:color-mix(in srgb,var(--accent) 80%,#fffdf7); }
  .settings-group-body { display:grid; }
  @keyframes settings-group-rise { from { opacity:0;translate:0 14px;scale:.98; } }
  @media (prefers-reduced-motion:reduce) { .settings-group { animation:none; } }
</style>
