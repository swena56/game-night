import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { discoverySignature } from '../src/core/codexDiscoveries';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import type { ProjectedFloater } from '../src/render/scene';
import { createFloaterBus, FloaterOverlay, floaterTransform } from '../src/ui/FloaterOverlay';

const hit = { id: 'f1', text: '-12', x: 40, y: 60, color: '#fff', opacity: 1, scale: 1.5, kind: 'hurt' } as unknown as ProjectedFloater;

describe('floating numbers outside the main interface', () => {
  it('tells listeners of numbers and of the last one leaving, but not of empty frames', () => {
    const bus = createFloaterBus();
    const heard = vi.fn();
    const stop = bus.subscribe(heard);
    bus.emit([]);
    expect(heard).toHaveBeenCalledTimes(0);
    bus.emit([hit]);
    bus.emit([]);
    bus.emit([]);
    expect(heard).toHaveBeenCalledTimes(2);
    expect(bus.getSnapshot()).toBe(bus.getSnapshot());
    stop();
    bus.emit([hit]);
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it('draws a number with its kind, size and place', () => {
    const bus = createFloaterBus();
    bus.emit([hit]);
    const html = renderToStaticMarkup(createElement(FloaterOverlay, { bus }));
    expect(html).toContain('spd-floater spd-floater-number spd-floater-big spd-floater-hurt');
    expect(html).toContain('scale(1.50)');
    expect(html).toContain('-12');
  });

  it('is moved by transform alone, and React hears only of numbers that come or go', () => {
    const bus = createFloaterBus();
    bus.emit([hit]);
    const cast = bus.getCast();
    bus.emit([{ ...hit, x: 41, y: 52, opacity: 0.8, scale: 1 }]);
    expect(bus.getCast()).toBe(cast);
    expect(bus.getSnapshot()[0].y).toBe(52);
    bus.emit([{ ...hit, id: 2 }, { ...hit, y: 50 }]);
    expect(bus.getCast()).toHaveLength(2);
    expect(floaterTransform(hit)).toBe('translate(40.0px, 60.0px) translate(-50%, -50%) scale(1.50)');
    const html = renderToStaticMarkup(createElement(FloaterOverlay, { bus }));
    expect(html).not.toMatch(/left:|top:/);
  });

  it('keeps the look of a big number for its whole life, not for the pop of a small one', () => {
    const bus = createFloaterBus();
    bus.emit([{ ...hit, scale: 1.55, big: false }]);
    expect(renderToStaticMarkup(createElement(FloaterOverlay, { bus }))).not.toContain('spd-floater-big');
  });
});

describe('when to look for new discoveries', () => {
  const engine = () => { const e = new GameEngine({ seed: 'SIG', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 }); e.skipStartBoon(); return e; };

  it('stays the same over a turn that finds nothing', () => {
    const e = engine();
    const before = discoverySignature(e.state);
    e.state.turn++;
    expect(discoverySignature(e.state)).toBe(before);
  });

  it('notices one item swapped for another with a name as long', () => {
    const e = engine();
    const inv = e.state.hero.inventory;
    inv.push(createItemFromTemplate('wand_frost', 'a', { identified: true }));
    const before = discoverySignature(e.state);
    inv[inv.length - 1] = { ...inv[inv.length - 1], templateId: 'wand_tsorf' };
    expect(discoverySignature(e.state)).not.toBe(before);
  });

  it('notices an item becoming known, a room entered and another run', () => {
    const e = engine();
    const seen = new Set([discoverySignature(e.state)]);
    e.state.hero.inventory.push(createItemFromTemplate('potion_healing', 'b', { identified: false }));
    seen.add(discoverySignature(e.state));
    e.state.hero.inventory.at(-1)!.identified = true;
    seen.add(discoverySignature(e.state));
    e.getFloor().bossDefeated = true;
    seen.add(discoverySignature(e.state));
    e.state.config.seed = 'OTHER';
    seen.add(discoverySignature(e.state));
    expect(seen.size).toBe(5);
  });
});
