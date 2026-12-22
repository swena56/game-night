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

export type NavDirection = 'up' | 'down' | 'left' | 'right';

export const RETICLE_DIR_KEYS: Record<string, NavDirection> = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
};

export function isTextEntryElement(node: Element | null): boolean {
  if (!node) return false;
  const tag = node.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (node as HTMLInputElement).type?.toLowerCase() || 'text';
    return !['button', 'checkbox', 'radio', 'submit', 'reset'].includes(type);
  }
  return (node as HTMLElement).isContentEditable === true;
}

/**
 * #94: Spatial 2D focus navigation for modals, merchant screens, and talent trees.
 * Picks the nearest focusable element in the requested direction; falls back to linear order when rects are zero.
 */
export function moveFocusGrid(el: HTMLElement, dir: NavDirection): boolean {
  const list = focusables(el);
  if (!list.length) return false;
  const cur = document.activeElement as HTMLElement | null;
  const idx = cur ? list.indexOf(cur) : -1;
  if (idx < 0) {
    list[0].focus();
    list[0].scrollIntoView?.({ block: 'nearest' });
    return true;
  }

  const curRect = list[idx].getBoundingClientRect();
  const cx = curRect.left + curRect.width / 2;
  const cy = curRect.top + curRect.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const cand of list) {
    if (cand === list[idx]) continue;
    const r = cand.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const dx = x - cx;
    const dy = y - cy;

    const inDir =
      (dir === 'up' && dy < -2) ||
      (dir === 'down' && dy > 2) ||
      (dir === 'left' && dx < -2) ||
      (dir === 'right' && dx > 2);
    if (!inDir) continue;

    const primary = dir === 'up' || dir === 'down' ? Math.abs(dy) : Math.abs(dx);
    const cross = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
    const score = primary + cross * 2.2;
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  if (best) {
    best.focus();
    best.scrollIntoView?.({ block: 'nearest' });
    return true;
  }

  const fallbackDelta: 1 | -1 = dir === 'up' || dir === 'left' ? -1 : 1;
  moveFocus(el, fallbackDelta);
  return true;
}

/**
 * #94: Unified keyboard-only navigation for modals, merchant screens, and talent trees.
 * Supports Tab/Shift-Tab, Arrow keys, WASD (outside text inputs), and Escape.
 */
export function handleModalKeyNav(el: HTMLElement, e: KeyboardEvent, onClose?: () => void): boolean {
  if (e.key === 'Tab') return trapTab(el, e);
  if (e.key === 'Escape' && onClose) {
    e.preventDefault();
    onClose();
    return true;
  }
  const dir = RETICLE_DIR_KEYS[e.key];
  if (!dir) return false;
  if ((e.key.length === 1) && isTextEntryElement(document.activeElement)) return false;
  e.preventDefault();
  return moveFocusGrid(el, dir);
}

/** #94: Move a targeting reticle one tile in `dir`, clamped to floor bounds. */
export function stepReticle(
  pos: { x: number; y: number },
  dir: NavDirection,
  bounds: { width: number; height: number },
): { x: number; y: number } {
  const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
  const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
  return {
    x: Math.max(0, Math.min(bounds.width - 1, pos.x + dx)),
    y: Math.max(0, Math.min(bounds.height - 1, pos.y + dy)),
  };
}

export type GamepadNavAction = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'prevTab' | 'nextTab';

/** #94: Standard gamepad navigation mapping (D-pad, Left Stick, A/B, LB/RB). */
export function readGamepadNavAction(gp: Pick<Gamepad, 'axes' | 'buttons'>): GamepadNavAction | null {
  const b = gp.buttons;
  if (b[0]?.pressed) return 'confirm';
  if (b[1]?.pressed) return 'back';
  if (b[4]?.pressed) return 'prevTab';
  if (b[5]?.pressed) return 'nextTab';
  if (b[12]?.pressed) return 'up';
  if (b[13]?.pressed) return 'down';
  if (b[14]?.pressed) return 'left';
  if (b[15]?.pressed) return 'right';
  const ax = gp.axes[0] ?? 0;
  const ay = gp.axes[1] ?? 0;
  if (ay < -0.5) return 'up';
  if (ay > 0.5) return 'down';
  if (ax < -0.5) return 'left';
  if (ax > 0.5) return 'right';
  return null;
}
