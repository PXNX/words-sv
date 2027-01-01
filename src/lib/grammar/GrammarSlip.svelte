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
    direction = undefined,
    verdictLabel = '',
    onpick,
  }: {
    choice: string;
    state?: 'idle' | 'correct' | 'wrong' | 'muted';
    flag?: 'check' | 'cross' | null;
    disabled?: boolean;
    lang?: string | undefined;
    direction?: 'ltr' | 'rtl' | undefined;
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
  class="slip slip-{state} relative flex items-center justify-center gap-[0.35rem] min-h-[clamp(3.1rem,7.4svh,4rem)] px-[var(--slip-pad,0.9rem)] py-[0.65rem] text-[length:var(--slip-size,1rem)] font-extrabold leading-[1.3] text-center cursor-pointer touch-manipulation"
  style={`--tilt:${tilt};--i:${index}`}
  {disabled}
  {lang}
  dir={direction}
  aria-label={label}
  onclick={onpick}
>
  <span class="slip-text min-w-0 wrap-break-word">{choice}</span>
  {#if flag}
    <span
      class="slip-flag absolute -end-[0.5rem] -top-[0.55rem] z-[1] grid place-items-center w-[1.6rem] h-[1.6rem]"
      aria-hidden="true"
    >
      {#if flag === 'check'}<IconCheck />{:else}<IconClose />{/if}
    </span>
  {/if}
</button>

<style>
  .slip {
    border: 2px solid var(--play-line, #172a45);
    border-radius: 9px 5px 8px 6px / 6px 8px 5px 9px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.5), transparent 50%), #fffdf7;
    color: #172a45;
    box-shadow: 2px 3px 0 var(--play-line, #172a45);
    -webkit-tap-highlight-color: transparent;
    rotate: var(--tilt, 0deg);
    animation: slip-deal 0.34s calc(90ms + var(--i, 0) * 60ms) var(--ease-spring) backwards;
    transition:
      rotate 0.2s var(--ease-spring),
      translate 0.2s var(--ease-spring),
      box-shadow 0.2s var(--ease-spring),
      background-color 0.2s ease,
      color 0.2s ease,
      border-color 0.2s ease,
      opacity 0.2s ease;
  }
  /* The slips are dealt one after the other. */
  @keyframes slip-deal {
    from {
      opacity: 0;
      translate: 0 1.6rem;
      rotate: 5deg;
    }
  }
  /* The folded corner of a slip of paper. */
  .slip::after {
    content: '';
    position: absolute;
    top: 0;
    inset-inline-end: 0;
    width: 0.7rem;
    height: 0.7rem;
    background: linear-gradient(225deg, transparent 50%, color-mix(in srgb, var(--ink) 14%, transparent) 50%);
    border-start-end-radius: 4px;
    pointer-events: none;
  }
  :global(html.dark) .slip {
    background: linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 50%), #213a5d;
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
      background-color: color-mix(in srgb, var(--skill-grammar) 7%, #fffdf7);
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
  .slip:disabled {
    cursor: default;
  }

  /* The verdict flag: a check or cross stamped on the slip's corner, off the word. */
  .slip-flag {
    border: 2px solid currentColor;
    border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
    background: var(--surface);
    rotate: 8deg;
  }
  .slip-flag :global(svg) {
    width: 1.1rem;
    height: 1.1rem;
  }

  /* Right: the slip is stamped green, straightens and pops. */
  .slip-correct {
    border-color: var(--go);
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.25), transparent 55%), color-mix(in srgb, var(--go) 16%, #fffdf7);
    color: color-mix(in srgb, var(--go) 75%, #172a45);
    box-shadow: 2px 3px 0 color-mix(in srgb, var(--go) 55%, #172a45);
    rotate: 0deg;
    animation: slip-pop 0.42s var(--ease-spring);
  }
  .slip-correct .slip-flag {
    color: var(--go);
  }
  :global(html.dark) .slip-correct {
    background:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 55%), color-mix(in srgb, var(--go) 30%, #213a5d);
    color: #d8f0dd;
    border-color: color-mix(in srgb, var(--go) 65%, #fffdf7);
  }
  @keyframes slip-pop {
    0% {
      scale: 1;
    }
    42% {
      scale: 1.06;
      rotate: -1.2deg;
    }
    72% {
      scale: 0.985;
      rotate: 0.6deg;
    }
    100% {
      scale: 1;
      rotate: 0deg;
    }
  }

  /* Wrong: red ink and a short shake, the slip never straightens. */
  .slip-wrong {
    border-color: var(--no);
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.25), transparent 55%), color-mix(in srgb, var(--no) 13%, #fffdf7);
    color: color-mix(in srgb, var(--no) 78%, #172a45);
    box-shadow: 2px 3px 0 color-mix(in srgb, var(--no) 45%, #172a45);
    animation: slip-shake 0.4s ease;
  }
  .slip-wrong .slip-flag {
    color: var(--no);
  }
  :global(html.dark) .slip-wrong {
    background:
      linear-gradient(180deg, rgba(255, 253, 247, 0.08), transparent 55%), color-mix(in srgb, var(--no) 30%, #213a5d);
    color: #ffc2b8;
    border-color: color-mix(in srgb, var(--no) 60%, #fffdf7);
  }
  @keyframes slip-shake {
    18% {
      translate: -5px 0;
    }
    38% {
      translate: 4px 0;
    }
    58% {
      translate: -3px 0;
    }
    78% {
      translate: 2px 0;
    }
  }

  /* Set aside: the other slips fade once the answer is in, so the verdict stands out. */
  .slip-muted {
    opacity: 0.48;
    filter: grayscale(0.35);
    box-shadow: 1px 1px 0 color-mix(in srgb, var(--ink) 18%, transparent);
    rotate: 0deg;
  }

  @media (prefers-reduced-motion: reduce) {
    .slip {
      transition: none;
      animation: none;
    }
    .slip-correct,
    .slip-wrong {
      animation: none;
    }
  }
</style>
