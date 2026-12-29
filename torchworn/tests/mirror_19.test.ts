import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { generateFloor } from '../src/core/dungeon';
import { bounceBeam, lightFlora } from '../src/core/flora';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { TileType } from '../src/core/types';

function room(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  floor.barrels = [];
  floor.sconces = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 6; x <= cx + 6; x++) {
    const t = floor.tiles[y * floor.width + x];
    t.type = TileType.Floor;
    t.fire = 0;
    t.trap = undefined;
    t.toxicGas = 0;
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, cx, cy, at: (x: number, y: number) => floor.tiles[y * floor.width + x] };
}

describe('mirror pillars (TODO #19)', () => {
  it('a beam hitting a mirror turns into the open side', () => {
    const { floor, cx, cy, at } = room('MIRROR-BEND');
    at(cx + 2, cy).type = TileType.Mirror;
    const line = bounceBeam(floor, { x: cx + 1, y: cy }, { x: cx + 2, y: cy }, 6);
    expect(line).not.toBeNull();
    expect(line![0]).toEqual({ x: cx + 2, y: cy });
    expect(line!.slice(1).every((p) => p.x === cx + 2)).toBe(true);
  });

  it('a fire bolt bounces off a mirror and hits a foe round the corner', () => {
    const { eng, floor, cx, cy, at } = room('MIRROR-HIT');
    at(cx + 2, cy).type = TileType.Mirror;
    const rat = createEnemyFromTemplate('rat', 'mirror-rat', cx + 2, cy + 2);
    rat.maxHp = rat.hp = 500;
    floor.enemies.push(rat);
    const wand = createItemFromTemplate('wand_fireblast', 'mirror-fb');
    wand.charges = 3;
    eng.state.hero.inventory.push(wand);
    expect(eng.zapItem(wand.id, cx + 4, cy)).toBe(true);
    expect(rat.hp).toBeLessThan(500);
  });

  it('a mirror relays light into the corners beside it', () => {
    const { floor, cx, cy, at } = room('MIRROR-LIGHT');
    at(cx + 4, cy).type = TileType.Mirror;
    for (const t of floor.tiles) t.visible = false;
    lightFlora(floor, cx, cy);
    expect(at(cx + 4, cy - 2).visible).toBe(true);
  });

  it('caves and metropolis floors get mirror pillars', () => {
    let mirrors = 0;
    for (let d = 1; d <= 12; d++) {
      for (let s = 1; s <= 3; s++) {
        const f = generateFloor(d, 8800 + d * 10 + s, 'normal', () => `m${d}${s}`);
        if (f.region === 'caves' || f.region === 'metropolis') mirrors += f.tiles.filter((c) => c.type === TileType.Mirror).length;
      }
    }
    expect(mirrors).toBeGreaterThan(0);
  });
});
