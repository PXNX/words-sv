<!--
  The device check at the top of "AI and voices": a plain-language answer to whether the better
  voices and the chat partner can run here, a short speed check, and the hardware facts folded
  under "Technical details" for anyone who wants them. The check itself lives in
  app/webgpuCheck.ts; checking again also refreshes what the chat model sees.
-->
<script lang="ts">
  import { fade } from 'svelte/transition';
  import { onMount } from 'svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { settings } from '#lib/state/settings.svelte.js';
  import { formatMoment } from '#lib/format/format.js';
  import { num } from '#lib/format/num.svelte.js';
  import { checkWebGpu, webgpu } from '#lib/app/webgpuCheck.svelte.js';
  import { checkLocalModel, localModel } from '#lib/conversation/localModel.svelte.js';
  import type { WebGpuStatus } from '#lib/app/webgpuCheck.js';
  import IconOk from '~icons/material-symbols/check-circle-rounded';
  import IconFailed from '~icons/material-symbols/error-rounded';
  import IconRefresh from '~icons/material-symbols/refresh-rounded';

  const locale = $derived({ locale: settings.interfaceLocale });
  const explain: Record<WebGpuStatus, () => string> = {
    ok: () => m.webgpu_ok({}, locale),
    'no-api': () => m.webgpu_no_api({}, locale),
    'no-adapter': () => m.webgpu_no_adapter({}, locale),
    'no-device': () => m.webgpu_no_device({}, locale),
    'compute-failed': () => m.webgpu_compute_failed({}, locale),
  };
  const result = $derived(webgpu.result);
  // What the chat model's own GPU check found (adapter name, 16-bit shaders), once it ran.
  const device = $derived(localModel.device);
  const nav = typeof navigator === 'undefined' ? null : (navigator as Navigator & { deviceMemory?: number });
  const ramGB = nav?.deviceMemory ?? null;
  const cores = nav?.hardwareConcurrency || null;
  // Checking again also refreshes what the chat model sees.
  async function recheck() {
    await checkWebGpu(true);
    await checkLocalModel(true);
  }
  // A plain verdict for the speed check; the milliseconds stay under the technical details.
  const benchmark = $derived.by(() => {
    if (webgpu.running) return { verdict: '', detail: m.benchmark_running({}, locale), ms: '' };
    if (!result) return null;
    if (result.status !== 'ok') return { verdict: '', detail: m.benchmark_unavailable({}, locale), ms: '' };
    const ms = Math.max(1, Math.round(result.ms));
    return {
      verdict:
        ms <= 150
          ? m.benchmark_fast({}, locale)
          : ms <= 600
            ? m.benchmark_fine({}, locale)
            : m.benchmark_slow({}, locale),
      detail: '',
      ms: m.benchmark_ms({ ms: num(ms) }, locale),
    };
  });
  onMount(() => {
    // A fresh, short check each time the card opens; the model list checks itself separately.
    void checkWebGpu(true);
  });
</script>

<h2 class="webgpu-title">{m.ai_device_title({}, locale)}</h2>
<p class="webgpu-lead">{m.ai_device_lead({}, locale)}</p>
<div
  class="webgpu"
  class:ok={result?.status === 'ok'}
  class:failed={result && result.status !== 'ok'}
  aria-live="polite"
>
  <p class="webgpu-status">
    <span class="webgpu-icon" aria-hidden="true"
      >{#if result?.status === 'ok'}<IconOk />{:else if result}<IconFailed />{/if}</span
    >
    <span>{result ? explain[result.status]() : m.webgpu_not_run({}, locale)}</span>
  </p>
  <div class="webgpu-bench" aria-live="polite">
    <strong>{m.benchmark_title({}, locale)}</strong>
    {#if benchmark}
      <span>{benchmark.verdict || benchmark.detail}</span>
    {:else}<span>{m.benchmark_waiting({}, locale)}</span>{/if}
  </div>
  <details class="webgpu-details">
    <summary>{m.ai_details({}, locale)}</summary>
    <dl class="webgpu-facts">
      {#if result && result.status !== 'no-api' && (device?.gpu || result.gpu)}
        <div transition:fade={{ duration: 150 }}>
          <dt>{m.webgpu_gpu({}, locale)}</dt>
          <dd dir="ltr">{device?.gpu || result.gpu}</dd>
        </div>
      {/if}
      {#if ramGB}<div>
          <dt>{m.hardware_ram({}, locale)}</dt>
          <dd>{num(ramGB)}{ramGB >= 8 ? '+' : ''} GB</dd>
        </div>{/if}
      {#if cores}<div>
          <dt>{m.hardware_cores({}, locale)}</dt>
          <dd>{num(cores)}</dd>
        </div>{/if}
      {#if benchmark?.ms}<div>
          <dt>{m.benchmark_title({}, locale)}</dt>
          <dd>{benchmark.ms}</dd>
        </div>{/if}
    </dl>
    {#if result}<small class="webgpu-checked"
        >{m.webgpu_checked({ time: formatMoment(settings.formatContext, result.at) }, locale)}</small
      >{/if}
  </details>
  <div class="webgpu-foot">
    <button
      type="button"
      class="btn-play btn-play-sm btn-play-soft"
      disabled={webgpu.running}
      onclick={() => void recheck()}
    >
      <IconRefresh aria-hidden="true" class={webgpu.running ? 'webgpu-spin' : ''} />{webgpu.running
        ? m.webgpu_running({}, locale)
        : m.webgpu_run({}, locale)}
    </button>
  </div>
</div>

<style>
  .webgpu-title {
    margin: 0 0 0.4rem;
    color: var(--clay-text);
    font-size: 0.8125rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  :global(html.dark) .webgpu-title {
    color: #e6a527;
  }
  .webgpu-lead {
    margin: 0 0 0.5rem;
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1.45;
    opacity: 0.7;
  }
  .webgpu {
    display: grid;
    gap: 0.55rem;
    padding: 0.65rem 0.7rem;
    border-radius: 0.9rem;
    background: color-mix(in srgb, currentColor 5%, transparent);
    transition: background-color 0.3s;
  }
  .webgpu.ok {
    background: rgba(52, 130, 77, 0.1);
  }
  .webgpu.failed {
    background: rgba(181, 118, 42, 0.12);
  }
  .webgpu-status {
    display: flex;
    gap: 0.45rem;
    margin: 0;
    font-size: 0.9rem;
    font-weight: 800;
    line-height: 1.4;
  }
  .webgpu-icon {
    display: grid;
    flex: none;
    place-items: center;
  }
  .webgpu-icon :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }
  .ok .webgpu-icon {
    color: #34824d;
    animation: webgpu-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .failed .webgpu-icon {
    color: #b5762a;
  }
  .webgpu-bench {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.2rem 0.5rem;
    padding: 0.4rem 0.55rem;
    border-radius: 0.6rem;
    background: color-mix(in srgb, currentColor 6%, transparent);
    font-size: 0.875rem;
    font-weight: 800;
    line-height: 1.4;
  }
  .webgpu-bench strong {
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    font-size: 0.8125rem;
    opacity: 0.6;
  }
  .webgpu-details {
    border-top: 1px dashed color-mix(in srgb, currentColor 16%, transparent);
    padding-top: 0.45rem;
  }
  .webgpu-details summary {
    display: inline-flex;
    align-items: center;
    min-height: 2.2rem;
    padding-inline: 0.1rem;
    color: color-mix(in srgb, currentColor 72%, transparent);
    font-size: 0.8125rem;
    font-weight: 800;
    cursor: pointer;
  }
  .webgpu-details summary:focus-visible {
    outline: 2px dashed #e6a527;
    outline-offset: 2px;
    border-radius: 0.4rem;
  }
  .webgpu-facts {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.9rem;
    margin: 0.35rem 0 0.2rem;
    font-size: 0.8125rem;
  }
  .webgpu-facts div {
    display: grid;
    gap: 0.05rem;
  }
  .webgpu-facts dt {
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.55;
  }
  .webgpu-facts dd {
    margin: 0;
    font-weight: 800;
  }
  .webgpu-checked {
    display: block;
    font-size: 0.8125rem;
    font-weight: 700;
    opacity: 0.6;
  }
  .webgpu-foot {
    display: flex;
    justify-content: flex-end;
  }
  .webgpu-foot :global(svg) {
    width: 0.85rem;
    height: 0.85rem;
  }
  :global(.webgpu-spin) {
    animation: webgpu-spin 0.9s linear infinite;
  }
  @keyframes webgpu-pop {
    from {
      scale: 0.4;
      rotate: -30deg;
    }
  }
  @keyframes webgpu-spin {
    to {
      rotate: 360deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ok .webgpu-icon,
    :global(.webgpu-spin) {
      animation: none;
    }
  }
</style>
