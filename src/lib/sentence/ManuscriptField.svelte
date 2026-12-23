<!--
  The answer sheet: ruled manuscript paper with a margin, punched holes and a paper clip. The
  textarea is the only interactive part; everything else is decoration (aria-hidden). `state`
  only drives the visual feedback - ink while typing, a shimmer while grading, a wax seal for the
  verdict - the writing logic stays in the pages.
-->
<script lang="ts">
  import IconCheck from '~icons/material-symbols/check-rounded';
  import IconClose from '~icons/material-symbols/close-rounded';
  import IconError from '~icons/material-symbols/error-rounded';

  type FieldState = 'empty' | 'typing' | 'grading' | 'graded-high' | 'graded-ok' | 'graded-low';

  let {
    value = $bindable(''),
    placeholder,
    rows = 4,
    lang,
    dir,
    state = 'empty',
    label,
    readonly = false,
    area = $bindable(),
    onkeydown,
  }: {
    value?: string;
    placeholder: string;
    rows?: number;
    lang: string;
    dir?: 'ltr' | 'rtl';
    state?: FieldState;
    label?: string;
    /** A finished page: shown with its seal, not edited. */
    readonly?: boolean;
    /** The textarea itself, for a page that puts words in at the caret. */
    area?: HTMLTextAreaElement | undefined;
    onkeydown?: (event: KeyboardEvent) => void;
  } = $props();

  const graded = $derived(state.startsWith('graded-'));
  const verdict = $derived(
    state === 'graded-high' ? 'high' : state === 'graded-ok' ? 'ok' : state === 'graded-low' ? 'low' : '',
  );
</script>

<div class="ms relative grid pt-[0.4rem]" data-state={state}>
  <span class="ms-under ms-under-2 absolute" aria-hidden="true"></span>
  <span class="ms-under ms-under-1 absolute" aria-hidden="true"></span>
  <span
    class="ms-clip absolute -top-2 end-[1.6rem] z-[3] w-[0.7rem] h-[1.8rem] rounded-[999px] rotate-[7deg] opacity-70"
    aria-hidden="true"
  ></span>
  <div class="ms-sheet relative z-[1] overflow-hidden">
    <span class="ms-holes absolute inset-y-0 start-[0.7rem] flex flex-col justify-around py-[1.2rem]" aria-hidden="true"
      ><i class="w-2 h-2 rounded-[50%]"></i><i class="w-2 h-2 rounded-[50%]"></i><i class="w-2 h-2 rounded-[50%]"
      ></i></span
    >
    <span class="ms-margin absolute inset-y-0 start-[2.6rem] pointer-events-none" aria-hidden="true"></span>

    <textarea
      class="ms-area relative z-[1] block w-full pt-[0.7rem] pe-4 pb-[0.8rem] ps-[3.1rem] text-[1rem] leading-[1.7rem] resize-y"
      bind:value
      bind:this={area}
      {readonly}
      {placeholder}
      {rows}
      {lang}
      {dir}
      aria-label={label}
      {onkeydown}
      style="--ms-rows: {rows}"></textarea>

    {#if state === 'grading'}
      <span
        class="ms-pen absolute end-[1.1rem] bottom-[0.8rem] z-[2] w-[2.8rem] pointer-events-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 44 26"><path class="ms-scribble" d="M2 20q7-14 14-5t13-4 13 5" /></svg>
      </span>
    {/if}

    {#if graded}
      <span
        class="ms-seal absolute end-[1.1rem] bottom-4 z-[3] grid place-items-center w-[3.1rem] h-[3.1rem] rounded-[50%] rotate-[-8deg] pointer-events-none"
        data-verdict={verdict}
        aria-hidden="true"
      >
        <span class="ms-seal-icon grid place-items-center w-[1.6rem] h-[1.6rem]">
          {#if verdict === 'high'}<IconCheck />{:else if verdict === 'ok'}<IconError />{:else}<IconClose />{/if}
        </span>
      </span>
    {/if}
  </div>
</div>

<style>
  /* Two sheets peeking out below, so the answer page has weight on the desk. */
  .ms-under {
    inset: 0.7rem 0.5rem -0.35rem;
    border: 1.5px solid rgba(23, 42, 69, 0.25);
    border-radius: 5px 12px 7px 10px;
    background: #f5eddd;
  }
  .ms-under-1 {
    rotate: 1.3deg;
  }
  .ms-under-2 {
    inset: 0.55rem 0.9rem -0.55rem;
    rotate: -1deg;
    background: #efe4cf;
  }
  :global(html.dark) .ms-under {
    border-color: rgba(255, 253, 247, 0.2);
    background: #172a45;
  }
  :global(html.dark) .ms-under-2 {
    background: #1b3354;
  }

  .ms-sheet {
    border: 2px solid rgba(23, 42, 69, 0.7);
    border-radius: 5px 14px 7px 12px / 12px 5px 14px 6px;
    background: linear-gradient(180deg, #fffdf7, #fbf5e8);
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.16),
      inset 0 0 22px rgba(164, 94, 56, 0.05);
    transition:
      border-color var(--dur-move, 240ms) ease,
      box-shadow var(--dur-move, 240ms) ease;
  }
  :global(html.dark) .ms-sheet {
    border-color: rgba(255, 253, 247, 0.5);
    background: linear-gradient(180deg, #213a5d, #1b3354);
    box-shadow:
      3px 4px 0 rgba(0, 0, 0, 0.3),
      inset 0 0 22px rgba(0, 0, 0, 0.18);
  }

  /* The red margin and the punched holes of a writing pad. */
  .ms-margin {
    border-inline-start: 1.5px solid rgba(181, 68, 66, 0.35);
  }
  :global(html.dark) .ms-margin {
    border-color: rgba(240, 138, 128, 0.35);
  }
  .ms-holes i {
    background: #f5f0e6;
    box-shadow:
      inset 1px 1px 3px rgba(23, 42, 69, 0.35),
      0 1px 0 #fff;
  }
  :global(html.dark) .ms-holes i {
    background: #172a45;
    box-shadow:
      inset 1px 1px 3px rgba(0, 0, 0, 0.5),
      0 1px 0 rgba(255, 255, 255, 0.12);
  }

  .ms-clip {
    border: 2px solid var(--ink-soft, #596477);
  }
  .ms-clip::after {
    content: '';
    position: absolute;
    inset: 0.25rem;
    border: 1.5px solid currentColor;
    border-radius: 999px;
  }

  /* Ruled paper: the lines live on the textarea itself with `local` attachment, so they scroll
     with the text instead of sliding under it. */
  .ms-area {
    min-height: calc(var(--ms-rows, 4) * 1.7rem + 1.5rem);
    border: 0;
    border-radius: inherit;
    background-color: transparent;
    background-image: repeating-linear-gradient(
      180deg,
      transparent 0 calc(1.7rem - 1px),
      rgba(23, 42, 69, 0.14) calc(1.7rem - 1px) 1.7rem
    );
    background-attachment: local;
    color: #243449;
    font-family: 'DM Sans', sans-serif;
    outline: none;
  }
  .ms-area::placeholder {
    color: color-mix(in srgb, #243449 45%, transparent);
    font-weight: 600;
    font-style: italic;
  }
  .ms-area:focus-visible {
    outline: 2px dashed #e6a527;
    outline-offset: -6px;
  }
  :global(html.dark) .ms-area {
    color: rgba(255, 253, 247, 0.92);
    background-image: repeating-linear-gradient(
      180deg,
      transparent 0 calc(1.7rem - 1px),
      rgba(255, 253, 247, 0.13) calc(1.7rem - 1px) 1.7rem
    );
  }
  :global(html.dark) .ms-area::placeholder {
    color: rgba(255, 253, 247, 0.45);
  }

  /* ---- states ----------------------------------------------------------------------------- */
  /* Empty: a stitched guide line along the bottom of the page. */
  .ms:is([data-state='empty'], [data-state='typing']) .ms-sheet::before {
    content: '';
    position: absolute;
    inset-inline: 1rem;
    bottom: 0.35rem;
    border-bottom: 2px dashed rgba(23, 42, 69, 0.18);
    pointer-events: none;
  }
  :global(html.dark) .ms:is([data-state='empty'], [data-state='typing']) .ms-sheet::before {
    border-color: rgba(255, 253, 247, 0.2);
  }

  /* Typing: the margin breathes and the page takes the writing colour. */
  .ms[data-state='typing'] .ms-sheet {
    border-color: color-mix(in srgb, var(--skill-write) 55%, #172a45);
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.16),
      0 0 0 3px color-mix(in srgb, var(--skill-write) 14%, transparent);
  }
  .ms[data-state='typing'] .ms-margin {
    animation: ms-margin 2.4s ease-in-out infinite;
  }

  /* Grading: a warm sweep across the page and a pen finishing the line. */
  .ms[data-state='grading'] .ms-sheet {
    border-color: rgba(230, 165, 39, 0.75);
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.16),
      0 0 0 3px rgba(230, 165, 39, 0.25);
  }
  .ms[data-state='grading'] .ms-sheet::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 30%, rgba(230, 165, 39, 0.18) 50%, transparent 70%);
    background-size: 220% 100%;
    animation: ms-sweep 1.1s linear infinite;
    pointer-events: none;
  }
  .ms-pen {
    color: var(--skill-write);
    animation: ms-pen 1.1s ease-in-out infinite;
  }
  .ms-pen svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .ms-scribble {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-dasharray: 70;
    stroke-dashoffset: 70;
    animation: ms-scribble 1.1s ease-in-out infinite;
  }

  /* Graded: a wax seal stamped onto the page, coloured by the verdict. */
  .ms-seal {
    color: #fffdf7;
    box-shadow:
      0 3px 0 rgba(23, 42, 69, 0.22),
      inset 0 0 0 3px rgba(255, 253, 247, 0.35),
      inset 0 0 0 6px currentColor;
    animation: ms-stamp 0.5s cubic-bezier(0.34, 1.5, 0.64, 1) both;
  }
  .ms-seal[data-verdict='high'] {
    background: radial-gradient(circle at 35% 30%, #5aa872, #34824d 60%, #235f38);
  }
  .ms-seal[data-verdict='ok'] {
    background: radial-gradient(circle at 35% 30%, #edb85a, #c9862b 60%, #8f5c17);
  }
  .ms-seal[data-verdict='low'] {
    background: radial-gradient(circle at 35% 30%, #d97b6b, #c9604e 60%, #8f3a2d);
  }
  .ms-seal-icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .ms-seal[data-verdict='high']::before,
  .ms-seal[data-verdict='high']::after {
    content: '';
    position: absolute;
    width: 0.45rem;
    height: 0.45rem;
    background: var(--sun);
    clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
    animation: ms-spark 0.9s ease-out both;
  }
  .ms-seal[data-verdict='high']::before {
    top: -0.55rem;
    left: -0.35rem;
  }
  .ms-seal[data-verdict='high']::after {
    right: -0.45rem;
    bottom: -0.2rem;
    animation-delay: 0.12s;
  }

  .ms[data-state='graded-high'] .ms-sheet {
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.16),
      0 0 0 3px rgba(52, 130, 77, 0.22);
  }
  .ms[data-state='graded-ok'] .ms-sheet {
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.16),
      0 0 0 3px rgba(201, 134, 43, 0.22);
  }
  .ms[data-state='graded-low'] .ms-sheet {
    box-shadow:
      3px 4px 0 rgba(23, 42, 69, 0.16),
      0 0 0 3px rgba(201, 96, 78, 0.22);
    animation: ms-shake 0.45s ease both;
  }

  @keyframes ms-margin {
    50% {
      border-color: rgba(181, 68, 66, 0.7);
    }
  }
  @keyframes ms-sweep {
    from {
      background-position: 120% 0;
    }
    to {
      background-position: -120% 0;
    }
  }
  @keyframes ms-pen {
    0%,
    100% {
      translate: 0 0;
      rotate: 0deg;
    }
    50% {
      translate: 0 -2px;
      rotate: -3deg;
    }
  }
  @keyframes ms-scribble {
    0% {
      stroke-dashoffset: 70;
    }
    60%,
    100% {
      stroke-dashoffset: 0;
    }
  }
  @keyframes ms-stamp {
    0% {
      scale: 1.9;
      rotate: -18deg;
      opacity: 0;
    }
    70% {
      scale: 0.94;
      opacity: 1;
    }
    100% {
      scale: 1;
      rotate: -8deg;
    }
  }
  @keyframes ms-spark {
    from {
      scale: 0;
      opacity: 0;
    }
    60% {
      scale: 1.2;
      opacity: 1;
    }
    to {
      scale: 1;
      opacity: 0.7;
    }
  }
  @keyframes ms-shake {
    20% {
      translate: -4px 0;
    }
    45% {
      translate: 3px 0;
    }
    70% {
      translate: -1px 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ms-seal,
    .ms-pen,
    .ms-scribble,
    .ms-margin,
    .ms-sheet {
      animation: none !important;
    }
    .ms[data-state='grading'] .ms-sheet::after {
      animation: none;
    }
  }
</style>
