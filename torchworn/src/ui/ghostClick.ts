/**
 * A tap that opens a window must not also press something in it (#2789).
 *
 * The dungeon view acts on pointerup, but the browser sends that tap's `click` afterwards, to whatever is under the finger
 * by then. When the tap opened a window (a sealed vault's bargain, say), that was the new backdrop or one of its buttons,
 * so the window shut at once, or could even take the bargain. A click only counts inside a window if the press began there.
 */
const WINDOW = '.spd-modal-backdrop';

export function guardGhostClicks(root: HTMLElement): () => void {
  let pressed: EventTarget | null = null;
  const onDown = (e: Event) => { pressed = e.target; };
  const onClick = (e: MouseEvent) => {
    const began = pressed;
    pressed = null;
    // detail 0: from the keyboard, a screen reader or a script, with no press to compare
    if (e.detail === 0 || !(began instanceof Node) || !(e.target instanceof Element)) return;
    const win = e.target.closest(WINDOW);
    if (!win || win.contains(began)) return;
    e.stopPropagation();
    e.preventDefault();
  };
  root.addEventListener('pointerdown', onDown, true);
  root.addEventListener('click', onClick, true);
  return () => {
    root.removeEventListener('pointerdown', onDown, true);
    root.removeEventListener('click', onClick, true);
  };
}
