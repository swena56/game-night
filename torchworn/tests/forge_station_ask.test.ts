/** Forge stations ask before they are worked, say what they take, and are walked around (next-phases-plan.md 10C). */
import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { benchTakes } from '../src/core/section4Features';
import { getTile, isPassable } from '../src/core/fov';
import { hashSeed } from '../src/core/rng';
import { TileType, type CraftStationKind } from '../src/core/types';

/** A hero standing west of a station of this kind, with open floor all round it. Floors are scanned without an engine. */
function beside(kind: CraftStationKind) {
  for (let i = 0; i < 400; i++) {
    const seed = `STATION-${i}`;
    let id = 0;
    const floor = generateFloor(2, (hashSeed(seed) ^ hashSeed('floor-2')) >>> 0, 'normal', () => `t${id++}`, 25);
    const at = floor.stations?.find((s) => s.kind === kind);
    if (!at) continue;
    const ring = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => getTile(floor, at.x + dx, at.y + dy)));
    if (!ring.every((c) => c && isPassable(c.type, false))) continue;
    const eng = new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    eng.skipStartBoon();
    eng.debugJumpFloor(2);
    eng.debugClearEnemies();
    const st = eng.getFloor().stations!.find((s) => s.kind === kind)!;
    expect({ x: st.x, y: st.y }).toEqual({ x: at.x, y: at.y });
    Object.assign(eng.state.hero, { x: st.x - 1, y: st.y });
    eng.recomputeFOV();
    const asked: string[] = [];
    eng.events.subscribe((ev) => { if (ev.type === 'station_prompt') asked.push(ev.stationId); });
    return { eng, st, asked };
  }
  throw new Error(`no ${kind} found`);
}

describe('forge stations ask first', { timeout: 60_000 }, () => {
  it('a step into a bench costs nothing, however often it is repeated, and the offer names what it takes', () => {
    const { eng, st, asked } = beside('distillation');
    const hero = eng.state.hero;
    hero.inventory = hero.inventory.filter((i) => i.category !== 'potion');
    hero.inventory.push(createItemFromTemplate('potion_healing', 'heal', { quantity: 2, identified: true }));
    const turn = eng.state.turn;
    for (let i = 0; i < 3; i++) expect(eng.moveOrAct(1, 0)).toBe(false);
    expect(asked).toEqual([st.id, st.id, st.id]);
    expect(st.used).toBe(false);
    expect(eng.state.turn).toBe(turn);
    expect(hero.inventory.find((i) => i.id === 'heal')?.quantity).toBe(2);
    expect(eng.getStationOffer(st.id)!.takes).toMatch(/^2 × .*Healing/);
    expect(eng.activateStation(st.id)).toBe(true);
    expect(hero.inventory.some((i) => i.id === 'heal')).toBe(false);
    expect(eng.getStationOffer(st.id)).toBeNull();
  });

  it('a bench takes two potions in pack order, across stacks', () => {
    const { eng } = beside('distillation');
    const hero = eng.state.hero;
    hero.inventory = [
      createItemFromTemplate('potion_frost', 'a', { quantity: 1 }),
      createItemFromTemplate('potion_healing', 'b', { quantity: 3 }),
    ];
    expect(benchTakes(hero).map((t) => [t.item.id, t.count])).toEqual([['a', 1], ['b', 1]]);
  });

  it('a brazier names the enchantment it would replace', () => {
    const { eng, st } = beside('brazier');
    eng.state.hero.equipment.weapon!.enchant = 'vampiric';
    expect(eng.moveOrAct(1, 0)).toBe(false);
    expect(eng.state.hero.equipment.weapon!.enchant).toBe('vampiric');
    expect(eng.getStationOffer(st.id)!.takes).toContain('vampiric');
  });

  it('with warnings switched off a step works the station at once', () => {
    const { eng, st, asked } = beside('anvil');
    eng.confirmDangers = false;
    expect(eng.moveOrAct(1, 0)).toBe(true);
    expect(st.used).toBe(true);
    expect(asked).toEqual([]);
  });

  it('walking past goes round it, and Explore never picks its tile', () => {
    const { eng, st } = beside('anvil');
    const path = eng.planPathTo(st.x + 1, st.y);
    expect(path.length).toBeGreaterThan(0);
    expect(path.some((p) => p.x === st.x && p.y === st.y)).toBe(false);
    // tapping the station itself still walks up to it
    expect(eng.planPathTo(st.x, st.y)).toEqual([{ x: st.x, y: st.y }]);
    for (let i = 0; i < 400; i++) {
      const to = eng.findAutoExploreTarget();
      if (!to) break;
      expect(to).not.toEqual({ x: st.x, y: st.y });
      const step = eng.planPathTo(to.x, to.y)[0];
      expect(step).not.toEqual({ x: st.x, y: st.y });
      if (!step || !eng.moveOrAct(step.x - eng.state.hero.x, step.y - eng.state.hero.y)) break;
      eng.debugClearEnemies();
    }
    expect(st.used).toBe(false);
  });

  it('one that plugs a doorway can be stepped past without working it', () => {
    const { eng, st, asked } = beside('brazier');
    const f = eng.getFloor();
    // wall off every way round
    for (let y = 0; y < f.height; y++) if (y !== st.y) f.tiles[y * f.width + st.x].type = TileType.Wall;
    const enchant = eng.state.hero.equipment.weapon!.enchant;
    expect(eng.planPathTo(st.x + 1, st.y).map((p) => p.x)).toEqual([st.x, st.x + 1]);
    expect(eng.moveOrAct(1, 0)).toBe(false);
    expect(eng.stepPastStation(st.id)).toBe(true);
    expect({ x: eng.state.hero.x, y: eng.state.hero.y }).toEqual({ x: st.x, y: st.y });
    expect(eng.moveOrAct(1, 0)).toBe(true);
    expect(eng.state.hero.x).toBe(st.x + 1);
    expect(st.used).toBe(false);
    expect(eng.state.hero.equipment.weapon!.enchant).toBe(enchant);
    expect(eng.moveOrAct(-1, 0)).toBe(false); // the next step into it asks again
    expect(asked).toHaveLength(2);
  });
});
