import React, { useSyncExternalStore } from 'react';
import type { ProjectedFloater } from '../render/scene';

export interface FloaterBus {
  emit: (next: ProjectedFloater[]) => void;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => ProjectedFloater[];
}

const EMPTY_FLOATERS: ProjectedFloater[] = [];

/**
 * Isolates 60 Hz 3D-projected floating combat numbers from the root `<TorchwornApp />` state tree.
 * Consecutive empty emissions are coalesced to a single shared `EMPTY_FLOATERS` reference so idle
 * and non-combat frames trigger zero React renders across both `<TorchwornApp />` and `<FloaterOverlay />`.
 */
export function createFloaterBus(): FloaterBus {
  let current: ProjectedFloater[] = EMPTY_FLOATERS;
  const listeners = new Set<() => void>();
  return {
    emit(next: ProjectedFloater[]) {
      if (next.length === 0) {
        if (current.length === 0) return;
        current = EMPTY_FLOATERS;
      } else {
        current = next;
      }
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
  };
}

export const FloaterOverlay: React.FC<{ bus: FloaterBus }> = React.memo(({ bus }) => {
  const floaters = useSyncExternalStore(bus.subscribe, bus.getSnapshot, bus.getSnapshot);
  return (
    <div className="spd-floaters">
      {floaters.map((fl) => (
        <div
          key={fl.id}
          className={`spd-floater${/^[+-]?\d+!?$/.test(fl.text) ? ' spd-floater-number' : ''}${fl.scale >= 1.4 ? ' spd-floater-big' : ''} spd-floater-${fl.kind ?? 'info'}`}
          style={{
            left: fl.x,
            top: fl.y,
            color: fl.color,
            opacity: fl.opacity,
            transform: `translate(-50%, -50%) scale(${fl.scale.toFixed(2)})`,
          }}
        >
          {fl.text}
        </div>
      ))}
    </div>
  );
});
