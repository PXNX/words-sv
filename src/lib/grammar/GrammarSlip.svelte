<!--
  One answer as a paper slip: an ink outline, a folded corner and a hard shadow. The state
  decides its ink - idle, correct, wrong or set aside - and each state moves differently, so the
  answer reads at a glance and not only by colour.
-->
<script lang="ts">
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';

  let {
    choice,
    state = 'idle',
    flag = null,
    disabled = false,
    lang = undefined,
    index = 0,
    verdictLabel = '',
    onpick
  }: {
    choice: string;
    state?: 'idle' | 'correct' | 'wrong' | 'muted';
    flag?: 'check' | 'cross' | null;
    disabled?: boolean;
    lang?: string | undefined;
    index?: number;
    verdictLabel?: string;
    onpick: () => void;
  } = $props();

  // Alternate the tilt, so a row of slips looks laid out by hand rather than printed.
  const tilt = $derived(index % 2 === 0 ? '-0.7deg' : '0.7deg');
  const label = $derived(flag ? `${choice}. ${verdictLabel}` : choice);
</script>

<button
  type="button"
  class="slip slip-{state}"
  style={`--tilt:${tilt}`}
  {disabled}
  {lang}
  aria-label={label}
  onclick={onpick}
>
  <span class="slip-text">{choice}</span>
  {#if flag}
    <span class="slip-flag" aria-hidden="true">
      {#if flag === 'check'}<IconCheck />{:else}<IconClose />{/if}
    </span>
  {/if}
</button>

<style>
  .slip {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    min-height: 3.1rem;
    padding: 0.65rem 1.75rem;
    border: 2px solid var(--play-line, #172a45);
    border-radius: 9px 5px 8px 6px / 6px 8px 5px 9px;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.5), transparent 50%),
      #fffdf7;
    color: #172a45;
    box-shadow: 2px 3px 0 var(--play-line, #172a45);
    font-size: 0.95rem;
    font-weight: 800;
    line-height: 1.3;
    text-align: center;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    rotate: var(--tilt, 0deg);
    transition:
      rotate 0.2s var(--ease-spring),
      translate 0.2s var(--ease-spring),
      box-shadow 0.2s var(--ease-spring),
      background-color 0.2s ease,
      color 0.2s ease,
      border-color 0.2s ease,
      opacity 0.2s ease;
  }
  /* The folded corner of a slip of paper. */
  .slip::after {
    content: '';
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    width: 0.7rem;
    height: 0.7rem;
    background: linear-gradient(225deg, transparent 50%, color-mix(in oklch, var(--ink) 14%, transparent) 50%);
    border-start-end-radius: 4px;
    pointer-events: none;
  }
  :global(html.dark) .slip {
    background:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 50%),
      #213a5d;
    color: #fffdf7;
    border-color: #0b1626;
    box-shadow: 2px 3px 0 #0b1626;
  }
  :global(html.dark) .slip::after {
    background: linear-gradient(225deg, transparent 50%, rgba(0, 0, 0, 0.32) 50%);
  }

  @media (hover: hover) {
    .slip:not(:disabled):hover {
      rotate: 0deg;
      translate: -1px -2px;
      box-shadow: 3px 5px 0 var(--play-line, #172a45);
      background-color: color-mix(in oklch, var(--skill-grammar) 7%, #fffdf7);
    }
  }
  .slip:not(:disabled):active {
    translate: 1px 2px;
    box-shadow: 1px 1px 0 var(--play-line, #172a45);
  }
  .slip:focus-visible {
    outline: 3px dashed var(--sun, #e6a527);
    outline-offset: 3px;
  }
  .slip:disabled { cursor: default; }

  .slip-text { min-width: 0; overflow-wrap: anywhere; }

  /* The verdict flag: a check or cross inked at the slip's end. */
  .slip-flag {
    position: absolute;
    inset-inline-end: 0.45rem;
    top: 50%;
    translate: 0 -50%;
    display: grid;
    place-items: center;
    width: 1.25rem;
    height: 1.25rem;
  }
  .slip-flag :global(svg) { width: 1.25rem; height: 1.25rem; }

  /* Right: the slip is stamped green, straightens and pops. */
  .slip-correct {
    border-color: var(--go);
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.25), transparent 55%),
      color-mix(in oklch, var(--go) 16%, #fffdf7);
    color: color-mix(in oklch, var(--go) 75%, #172a45);
    box-shadow: 2px 3px 0 color-mix(in oklch, var(--go) 55%, #172a45);
    rotate: 0deg;
    animation: slip-pop 0.42s var(--ease-spring);
  }
  .slip-correct .slip-flag { color: var(--go); }
  :global(html.dark) .slip-correct {
    background:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 55%),
      color-mix(in oklch, var(--go) 30%, #213a5d);
    color: #d8f0dd;
    border-color: color-mix(in oklch, var(--go) 65%, #fffdf7);
  }
  @keyframes slip-pop {
    0% { scale: 1; }
    42% { scale: 1.06; rotate: -1.2deg; }
    72% { scale: 0.985; rotate: 0.6deg; }
    100% { scale: 1; rotate: 0deg; }
  }

  /* Wrong: red ink and a short shake, the slip never straightens. */
  .slip-wrong {
    border-color: var(--no);
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.25), transparent 55%),
      color-mix(in oklch, var(--no) 13%, #fffdf7);
    color: color-mix(in oklch, var(--no) 78%, #172a45);
    box-shadow: 2px 3px 0 color-mix(in oklch, var(--no) 45%, #172a45);
    animation: slip-shake 0.4s ease;
  }
  .slip-wrong .slip-flag { color: var(--no); }
  :global(html.dark) .slip-wrong {
    background:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 55%),
      color-mix(in oklch, var(--no) 30%, #213a5d);
    color: #ffc2b8;
    border-color: color-mix(in oklch, var(--no) 60%, #fffdf7);
  }
  @keyframes slip-shake {
    18% { translate: -5px 0; }
    38% { translate: 4px 0; }
    58% { translate: -3px 0; }
    78% { translate: 2px 0; }
  }

  /* Set aside: the other slips fade once the answer is in, so the verdict stands out. */
  .slip-muted {
    opacity: 0.48;
    filter: grayscale(0.35);
    box-shadow: 1px 1px 0 color-mix(in oklch, var(--ink) 18%, transparent);
    rotate: 0deg;
  }

  @media (prefers-reduced-motion: reduce) {
    .slip { transition: none; }
    .slip-correct, .slip-wrong { animation: none; }
  }
</style>
