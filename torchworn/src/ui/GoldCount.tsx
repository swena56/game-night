import React, { useEffect, useRef, useState } from 'react';

/** A purse that counts up or down to its new total. Jumps straight there with reduced motion. */
export const GoldCount: React.FC<{ value: number; still?: boolean }> = ({ value, still }) => {
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  useEffect(() => {
    const from = at.current;
    if (from === value) return;
    if (still || typeof requestAnimationFrame !== 'function' || document.querySelector('.spd-reduce-motion') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      at.current = value;
      setShown(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 420));
      at.current = Math.round(from + (value - from) * (1 - (1 - k) ** 3));
      setShown(at.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, still]);
  return <span className="spd-gold-count">{shown}g</span>;
};
