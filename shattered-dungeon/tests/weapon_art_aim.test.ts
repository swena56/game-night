import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { weaponArtBlock, weaponArtTargets } from '../src/core/actions/heroActions';
import { TileType, type DungeonFloor } from '../src/core/types';
import { pickTallTile } from '../src/render/scene';

/** Arc Sweep (and other aimed skills) failing on taps near walls: reach rule, corner rule, wall-face picking. */

function arena() {
  const eng = new GameEngine({ seed: 'ARCSWEEP', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.questNpc = undefined;
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.trap = undefined;
      t.toxicGas = 0;
      t.fire = 0;
      t.visible = true;
      t.explored = true;
    }
  }
  const hero = eng.state.hero;
  hero.x = cx;
  hero.y = cy;
  hero.weaponCharges = Math.max(hero.weaponCharges, 2);
  hero.maxWeaponCharges = Math.max(hero.maxWeaponCharges, 2);
  return { eng, floor, hero, cx, cy };
}

function foe(floor: DungeonFloor, id: string, x: number, y: number) {
  const e = createEnemyFromTemplate('gnoll', id, x, y, 'normal');
  e.hp = e.maxHp = 500;
  floor.enemies.push(e);
  return e;
}

const wall = (floor: DungeonFloor, x: number, y: number) => {
  floor.tiles[y * floor.width + x].type = TileType.Wall;
};

describe('Weapon Art reach', () => {
  it('a diagonal foe past a wall corner is not a legal target, and the art says why without spending a charge', () => {
    const { eng, floor, hero, cx, cy } = arena();
    wall(floor, cx + 1, cy);
    const f = foe(floor, 'g', cx + 1, cy + 1);
    expect(weaponArtBlock(floor, hero, 1, f.x, f.y)).toMatch(/corner/);
    expect(weaponArtTargets(floor, hero, 1, floor.enemies)).toEqual([]);
    const charges = hero.weaponCharges;
    expect(eng.useWeaponArt(f.x, f.y)).toBe(false);
    expect(hero.weaponCharges).toBe(charges);
    expect(f.hp).toBe(500);
  });

  it("Arc Sweep's extra hits skip a foe tucked behind a corner", () => {
    const { eng, floor, hero, cx, cy } = arena();
    expect(eng.getWeaponArtInfo().family).toBe('sword');
    const main = foe(floor, 'a', cx, cy + 1);
    const open = foe(floor, 'b', cx - 1, cy);
    wall(floor, cx + 1, cy);
    const hidden = foe(floor, 'c', cx + 1, cy - 1);
    expect(eng.useWeaponArt(main.x, main.y)).toBe(true);
    expect(main.hp).toBeLessThan(500);
    expect(open.hp).toBeLessThan(500);
    expect(hidden.hp).toBe(500);
  });

  it('legal targets are the foes in reach, nearest first', () => {
    const { floor, hero, cx, cy } = arena();
    foe(floor, 'far', cx + 2, cy);
    foe(floor, 'near', cx, cy - 1);
    expect(weaponArtTargets(floor, hero, 1, floor.enemies).map((e) => e.id)).toEqual(['near']);
    expect(weaponArtTargets(floor, hero, 2, floor.enemies).map((e) => e.id)).toEqual(['near', 'far']);
    wall(floor, cx + 1, cy);
    expect(weaponArtBlock(floor, hero, 2, cx + 2, cy)).toMatch(/wall/);
  });
});

describe('a tap on a wall face picks the open tile in front of it', () => {
  // the default camera looks down at about 41 degrees from the +z side (as in feedback_2752_2761)
  const rayAt = (x: number, height: number, z: number) => {
    const target = new THREE.Vector3(x, height, z);
    const origin = target.clone().add(new THREE.Vector3(0, 21, 24));
    return { origin, dir: target.clone().sub(origin).normalize() };
  };

  it('the floor tile on the camera side, not the floor behind the wall', () => {
    const { floor, cx, cy } = arena();
    wall(floor, cx, cy);
    const { origin, dir } = rayAt(cx, 0.8, cy + 0.5);
    const t = -origin.y / dir.y;
    const ground = origin.clone().addScaledVector(dir, t);
    expect(Math.round(ground.z)).toBeLessThanOrEqual(cy);
    const walls = [{ x: cx, y: cy, h: 1.4 }];
    expect(pickTallTile(floor, origin, dir, [], walls)).toEqual({ x: cx, y: cy + 1 });
  });

  it('a foe standing in front of the wall still wins', () => {
    const { floor, cx, cy } = arena();
    wall(floor, cx, cy);
    const f = foe(floor, 'g', cx, cy + 1);
    const { origin, dir } = rayAt(cx, 0.6, cy + 1);
    expect(pickTallTile(floor, origin, dir, [f], [{ x: cx, y: cy, h: 1.4 }])).toEqual({ x: cx, y: cy + 1 });
  });
});
