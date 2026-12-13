/**
 * Overlays that announce themselves as role="dialog" aria-modal="true" (the tutorial and the
 * settings sheet in GameToolbar) must also behave like modals: the page behind them is inert,
 * focus stays inside, and the games' window key handlers stay quiet while one is open.
 */

/** Every element a Tab can land on inside a dialog. */
export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** True while a modal dialog is open anywhere on the page. */
export function isModalOpen(): boolean {
  return typeof document !== 'undefined' && document.querySelector('[role="dialog"][aria-modal="true"]') !== null;
}

/**
 * Marks every sibling of `overlay` inert, so clicks and Tab cannot reach the page behind it.
 * Returns the undo; siblings that were already inert are left alone.
 */
export function inertBehind(overlay: HTMLElement): () => void {
  const parent = overlay.parentElement;
  if (!parent) return () => {};
  const changed: HTMLElement[] = [];
  for (const sibling of Array.from(parent.children)) {
    if (!(sibling instanceof HTMLElement) || sibling === overlay || sibling.contains(overlay)) continue;
    if (sibling.hasAttribute('inert')) continue;
    sibling.setAttribute('inert', '');
    changed.push(sibling);
  }
  return () => {
    for (const element of changed) element.removeAttribute('inert');
  };
}

/** Keeps Tab and Shift+Tab cycling inside the open dialog. */
export function trapFocus(event: KeyboardEvent, container: HTMLElement | undefined): void {
  if (event.key !== 'Tab' || !container) return;
  const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.getClientRects().length > 0,
  );
  if (items.length === 0) {
    event.preventDefault();
    container.focus();
    return;
  }
  const first = items[0]!;
  const last = items[items.length - 1]!;
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === container)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}
