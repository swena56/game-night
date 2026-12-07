/**
 * Focus handling shared by every window: the topmost open window takes focus, Tab stays inside it,
 * focus goes back where it was when it closes, and a gamepad moves focus between its controls.
 * Works on the existing markup (.spd-modal / .spd-tip-card), so each window needs no changes.
 */
const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/** The window on top: confirm dialogs first, then the last-opened modal, then a tip card. */
export function topDialog(root: ParentNode | null): HTMLElement | null {
  if (!root) return null;
  const confirm = root.querySelector<HTMLElement>('.spd-confirm');
  if (confirm) return confirm;
  const modals = root.querySelectorAll<HTMLElement>('.spd-modal');
  if (modals.length) return modals[modals.length - 1];
  const tips = root.querySelectorAll<HTMLElement>('.spd-tip-card');
  return tips.length ? tips[tips.length - 1] : null;
}

export function focusables(el: HTMLElement): HTMLElement[] {
  return [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => {
    if (n.closest('details:not([open])') && n.tagName !== 'SUMMARY') return false;
    const r = n.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

/** Give the window dialog semantics and focus its preferred control unless focus is already inside. */
export function enterDialog(el: HTMLElement): void {
  if (el.classList.contains('spd-modal') || el.classList.contains('spd-confirm')) {
    if (!el.getAttribute('role')) el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    const head = el.querySelector('h3');
    if (head && !el.getAttribute('aria-labelledby') && !el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', head.textContent?.trim() || 'Window');
    }
  }
  if (el.contains(document.activeElement)) return;
  const preferred = el.querySelector<HTMLElement>('[autofocus], [data-autofocus]');
  const list = focusables(el);
  // skip a leading ✕ Close so Enter/A doesn't shut the window by accident
  const first = list.find((n) => !/✕|Close/.test(n.textContent ?? '')) ?? list[0];
  (preferred ?? first)?.focus({ preventScroll: true });
}

/** Keep Tab / Shift-Tab cycling inside the window. Returns true when it handled the key. */
export function trapTab(el: HTMLElement, e: KeyboardEvent): boolean {
  if (e.key !== 'Tab') return false;
  const list = focusables(el);
  if (!list.length) return false;
  const i = list.indexOf(document.activeElement as HTMLElement);
  const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : i < 0 || i === list.length - 1 ? 0 : i + 1;
  e.preventDefault();
  list[next].focus();
  return true;
}

/** Move focus by one control (gamepad d-pad / stick). */
export function moveFocus(el: HTMLElement, delta: 1 | -1): void {
  const list = focusables(el);
  if (!list.length) return;
  const i = list.indexOf(document.activeElement as HTMLElement);
  const next = i < 0 ? 0 : (i + delta + list.length) % list.length;
  list[next].focus();
  list[next].scrollIntoView?.({ block: 'nearest' });
}
