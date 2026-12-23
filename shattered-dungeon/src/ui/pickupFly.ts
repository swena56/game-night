/**
 * Pickup juice (polish plan phase 3): a small glowing token flies from where an item was picked up to the Bag button,
 * which gives a little bump when it lands. Pure DOM + Web Animations, nothing to clean up afterwards.
 */
export function flyToBag(from: { x: number; y: number } | null, color = '#facc15', target = '[data-spd-bag]'): void {
  if (!from || typeof document === 'undefined') return;
  // the purse has one home on phones and another on wide screens: fly to the one on show
  const bag = [...document.querySelectorAll<HTMLElement>(target)].find((el) => el.getBoundingClientRect().width > 0);
  if (!bag) return;
  const r = bag.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return;
  const tx = r.left + r.width / 2;
  const ty = r.top + r.height / 2;
  const dot = document.createElement('div');
  dot.className = 'spd-pickup-fly';
  dot.setAttribute('aria-hidden', 'true');
  dot.style.setProperty('--fly-color', color);
  dot.style.left = `${from.x}px`;
  dot.style.top = `${from.y}px`;
  document.body.appendChild(dot);
  const dx = tx - from.x;
  const dy = ty - from.y;
  // Arc up first, then drop into the bag
  const lift = Math.min(90, 30 + Math.abs(dx) * 0.15);
  const anim = dot.animate?.(
    [
      { transform: 'translate(-50%, -50%) scale(0.6)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.35}px), calc(-50% + ${dy * 0.35 - lift}px)) scale(1.15)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.45)`, opacity: 0.9 },
    ],
    { duration: 620, easing: 'cubic-bezier(.3,.7,.4,1)' }
  );
  const done = () => {
    dot.remove();
    bag.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 220 });
  };
  if (anim) anim.onfinish = done;
  else window.setTimeout(done, 620);
}

/** Coins fly to the purse instead; a hoard sends a handful, one after another. */
export function flyCoins(from: { x: number; y: number } | null, n = 1): void {
  if (!from) return;
  for (let i = 0; i < n; i++) window.setTimeout(() => flyToBag({ x: from.x + (i % 3) * 7 - 7, y: from.y - i * 4 }, '#f5c542', '[data-spd-gold]'), i * 70);
}
