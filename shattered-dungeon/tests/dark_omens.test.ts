import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { compass, dreadTier, hearOmen, omenInterval, tickDread, HEAR_RANGE } from '../src/core/darkOmens';
import { TORCH_DIM } from '../src/core/light';
import { TileType } from '../src/core/types';

/** Dungeon identity round: omens in the dark — truthful sounds of unseen, awake foes. */

function setup() {
  const eng = new GameEngine({ seed: 'OMENS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  for (const t of floor.tiles) t.visible = false;
  for (let y = cy - 10; y <= cy + 10; y++) for (let x = cx - 10; x <= cx + 10; x++) {
    const t = floor.tiles[y * floor.width + x];
    if (t) t.type = TileType.Floor;
  }
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.torchStance = 'bright';
  return { eng, floor, hero, cx, cy };
}

describe('omens in the dark', () => {
  it('compass words follow the map (y grows south)', () => {
    expect(compass(1, 0)).toBe('east');
    expect(compass(0, -1)).toBe('north');
    expect(compass(-1, 1)).toBe('south-west');
    expect(compass(2, -2)).toBe('north-east');
  });

  it('a weaker flame speaks more often', () => {
    const { hero } = setup();
    const bright = omenInterval(hero);
    hero.torchStance = 'low';
    const low = omenInterval(hero);
    hero.torchStance = 'bright';
    hero.torchFuel = TORCH_DIM - 1;
    const dim = omenInterval(hero);
    hero.torchFuel = 0;
    const gutter = omenInterval(hero);
    expect(low).toBeLessThan(bright);
    expect(dim).toBeLessThan(low);
    expect(gutter).toBeLessThan(dim);
  });

  it('names a real unseen awake foe with its bearing, never a sleeping or visible one', () => {
    const { floor, hero, cx, cy } = setup();
    const every = omenInterval(hero);
    const sleeper = createEnemyFromTemplate('skeleton', 's', cx - 3, cy, 'normal');
    sleeper.aiState = 'sleeping';
    floor.enemies.push(sleeper);
    expect(hearOmen(floor, hero, every)).toBeNull();
    const hound = createEnemyFromTemplate('gnoll', 'g', cx + 5, cy - 5, 'normal');
    hound.aiState = 'hunting';
    floor.enemies.push(hound);
    const o = hearOmen(floor, hero, every)!;
    expect(o.enemyId).toBe('g');
    expect(o.text).toMatch(/north-east/);
    expect(o.text).toMatch(/coming closer/);
    // the event bearing is rough, not the foe's tile
    expect([o.x, o.y]).toEqual([cx + 3, cy - 3]);
    expect(hearOmen(floor, hero, every + 1)).toBeNull();
    floor.tiles[hound.y * floor.width + hound.x].visible = true;
    expect(hearOmen(floor, hero, every)).toBeNull();
    floor.tiles[hound.y * floor.width + hound.x].visible = false;
    hound.x = cx + HEAR_RANGE + 1;
    expect(hearOmen(floor, hero, every)).toBeNull();
  });

  it('a guttering torch adds plain unease when nothing is there, and stays deterministic', () => {
    const { floor, hero } = setup();
    hero.torchFuel = 0;
    const every = omenInterval(hero);
    const lines = [];
    for (let t = 1; t <= every * 12; t++) {
      const o = hearOmen(floor, hero, t);
      if (o) lines.push(`${t}:${o.text}`);
    }
    expect(lines.length).toBe(4);
    expect(lines.every((l) => /🕯️/.test(l))).toBe(true);
    const again = [];
    for (let t = 1; t <= every * 12; t++) {
      const o = hearOmen(floor, hero, t);
      if (o) again.push(`${t}:${o.text}`);
    }
    expect(again).toEqual(lines);
  });

  it('escalates dread in low/doused light, cools in bright firelight, and emits edge-of-FOV shadow glimpses', () => {
    const { floor, hero, cx, cy } = setup();
    // Make an area around the hero visible so edge-of-FOV shadow tiles exist
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const t = floor.tiles[(cy + dy) * floor.width + (cx + dx)];
        if (t) t.visible = true;
      }
    }

    hero.torchStance = 'doused';
    for (let i = 0; i < 30; i++) tickDread(hero, false);
    expect(hero.dread).toBeGreaterThanOrEqual(50);
    expect(['tense', 'haunted']).toContain(dreadTier(hero.dread ?? 0));

    const every = omenInterval(hero);
    const o = hearOmen(floor, hero, every * 2);
    expect(o).not.toBeNull();
    expect(o?.shadow).toBeDefined();
    expect(Math.max(Math.abs(o!.shadow!.x - cx), Math.abs(o!.shadow!.y - cy))).toBeGreaterThanOrEqual(2);

    // Bright torch / sconce light cools dread back down
    hero.torchStance = 'bright';
    for (let i = 0; i < 30; i++) tickDread(hero, true);
    expect(hero.dread).toBe(0);
    expect(dreadTier(hero.dread ?? 0)).toBe('calm');
  });
});
