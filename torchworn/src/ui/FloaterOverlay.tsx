import React, { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { ProjectedFloater } from '../render/scene';

export interface FloaterBus {
  emit: (next: ProjectedFloater[]) => void;
  /** Every frame with a number in it, and the one in which the last number leaves. */
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => ProjectedFloater[];
  /** The numbers as they were when the last one came or went: the same array until the next one does. */
  getCast: () => ProjectedFloater[];
}

const EMPTY_FLOATERS: ProjectedFloater[] = [];

const sameCast = (a: ProjectedFloater[], b: ProjectedFloater[]): boolean =>
  a.length === b.length && a.every((fl, i) => fl.id === b[i].id && fl.text === b[i].text && fl.color === b[i].color && fl.kind === b[i].kind);

/**
 * Isolates 60 Hz 3D-projected floating combat numbers from the root `<TorchwornApp />` state tree.
 * Consecutive empty emissions are coalesced to a single shared `EMPTY_FLOATERS` reference so idle
 * and non-combat frames trigger zero React renders across both `<TorchwornApp />` and `<FloaterOverlay />`.
 */
export function createFloaterBus(): FloaterBus {
  let current: ProjectedFloater[] = EMPTY_FLOATERS;
  let cast: ProjectedFloater[] = EMPTY_FLOATERS;
  const listeners = new Set<() => void>();
  return {
    emit(next: ProjectedFloater[]) {
      if (next.length === 0) {
        if (current.length === 0) return;
        current = EMPTY_FLOATERS;
      } else {
        current = next;
      }
      if (!sameCast(cast, current)) cast = current;
      for (const fn of listeners) fn();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return current;
    },
    getCast() {
      return cast;
    },
  };
}

/** Where a number stands: by transform alone, which moves a finished picture of it. `left` and `top` had the page laid out and the number painted anew. */
export const floaterTransform = (fl: Pick<ProjectedFloater, 'x' | 'y' | 'scale'>): string =>
  `translate(${fl.x.toFixed(1)}px, ${fl.y.toFixed(1)}px) translate(-50%, -50%) scale(${fl.scale.toFixed(2)})`;

/**
 * React makes and removes the numbers; their way across the screen is written to them directly. In a fight of nine on a
 * laptop, laying them out and painting them for every frame cost more than painting the dungeon (docs/render-profile.md).
 */
export const FloaterOverlay: React.FC<{ bus: FloaterBus }> = React.memo(({ bus }) => {
  const cast = useSyncExternalStore(bus.subscribe, bus.getCast, bus.getCast);
  const nodes = useRef(new Map<number, HTMLDivElement>());
  useLayoutEffect(() => {
    const place = (): void => {
      for (const fl of bus.getSnapshot()) {
        const node = nodes.current.get(fl.id);
        if (!node) continue; // new in this frame: React is about to make it, where it belongs
        node.style.transform = floaterTransform(fl);
        node.style.opacity = String(fl.opacity);
      }
    };
    place();
    return bus.subscribe(place);
  }, [bus, cast]);
  return (
    <div className="spd-floaters">
      {cast.map((fl) => (
        <div
          key={fl.id}
          ref={(node) => { if (node) nodes.current.set(fl.id, node); else nodes.current.delete(fl.id); }}
          className={`spd-floater${/^[+-]?\d+!?$/.test(fl.text) ? ' spd-floater-number' : ''}${fl.big ?? fl.scale >= 1.4 ? ' spd-floater-big' : ''} spd-floater-${fl.kind ?? 'info'}`}
          style={{ color: fl.color, opacity: fl.opacity, transform: floaterTransform(fl) }}
        >
          {fl.text}
        </div>
      ))}
    </div>
  );
});
