import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { hasStatus } from '../src/core/status';
import { TileType, type DungeonFloor, type Hero } from '../src/core/types';
import { pickTallTile } from '../src/render/scene';

/** Andy's play reports of 2026-12-07/08: door taps (#2752), pot/ghost taps (#2753), close door (#2759), Smoke Bomb (#2760). */

function clearRoom(floor: DungeonFloor, cx: number, cy: number) {
  floor.enemies = [];
  floor.groundItems = [];
  floor.barrels = [];
  floor.chests = [];
  floor.questNpc = undefined;
  for (let y = cy - 6; y <= cy + 6; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t) continue;
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
      t.visible = true;
      t.explored = true;
    }
  }
}

function soloArena() {
  const eng = new GameEngine({ seed: 'SMOKE', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const floor = eng.getFloor();
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  clearRoom(floor, cx, cy);
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, hero: eng.state.hero, cx, cy };
}

function chaser(id: string, x: number, y: number, hero: Hero) {
  const e = createEnemyFromTemplate('gnoll', id, x, y, 'normal');
  e.hp = e.maxHp = 999;
  e.aiState = 'hunting';
  e.alerted = true;
  e.targetX = hero.x;
  e.targetY = hero.y;
  return e;
}

describe('Smoke Bomb lets you get away (#2760)', () => {
  it('solo: thrown at your feet, adjacent chasers are blinded, lose the trail and do not hit you as you walk off', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    floor.enemies.push(chaser('g1', cx + 1, cy, hero), chaser('g2', cx, cy + 1, hero));
    const bomb = createItemFromTemplate('smoke_bomb', 'sb', { identified: true });
    hero.inventory.push(bomb);
    expect(eng.throwItem('sb', cx, cy)).toBe(true);
    expect(hasStatus(hero.statuses, 'invisibility')).toBe(true);
    for (const e of floor.enemies) {
      expect(hasStatus(e.statuses, 'blindness')).toBe(true);
      expect(e.targetX).toBeNull();
    }
    const hp = hero.hp;
    for (let i = 0; i < 4; i++) eng.moveOrAct(-1, -1);
    expect(hero.hp).toBe(hp);
    expect(floor.enemies.every((e) => e.aiState !== 'hunting')).toBe(true);
  });

  it('solo: thrown away from you, it draws the hunters to the burst like a decoy', () => {
    const { eng, floor, hero, cx, cy } = soloArena();
    const far = chaser('g3', cx + 5, cy, hero);
    floor.enemies.push(far);
    hero.inventory.push(createItemFromTemplate('smoke_bomb', 'sb2', { identified: true }));
    eng.throwItem('sb2', cx, cy - 4);
    expect([far.aiState, far.targetX, far.targetY]).toEqual(['investigating', cx, cy - 4]);
  });

  it('co-op: the same burst, not a rock throw', () => {
    const settings: CoopRoomSettings = { seed: 'SMOKE', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Smoke' };
    const eng = new CoopEngine('SMK', settings, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    const cx = Math.floor(floor.width / 2);
    const cy = Math.floor(floor.height / 2);
    clearRoom(floor, cx, cy);
    h.x = cx;
    h.y = cy;
    const g = chaser('g4', cx + 1, cy, h);
    floor.enemies.push(g);
    h.inventory.push(createItemFromTemplate('smoke_bomb', 'sb3', { identified: true }));
    eng.handlePlayerCommand('p1', { type: 'throw_item', itemId: 'sb3', tx: cx, ty: cy }, { confirm: true });
    expect(hasStatus(h.statuses, 'invisibility')).toBe(true);
    expect(hasStatus(g.statuses, 'blindness')).toBe(true);
    expect(floor.groundItems.some((gi) => gi.item.templateId === 'smoke_bomb')).toBe(false);
  });
});

describe('closing a door (#2759)', () => {
  it('shuts an open door beside you, and it stays shut', () => {
    const { eng, floor, cx, cy } = soloArena();
    floor.tiles[cy * floor.width + cx + 1].type = TileType.DoorOpen;
    expect(eng.getClosableDoors()).toEqual([{ x: cx + 1, y: cy }]);
    expect(eng.closeDoor()).toBe(true);
    expect(floor.tiles[cy * floor.width + cx + 1].type).toBe(TileType.DoorClosed);
    for (let i = 0; i < 3; i++) eng.waitTurn();
    expect(floor.tiles[cy * floor.width + cx + 1].type).toBe(TileType.DoorClosed);
  });
});

describe('tap picking hits standing things (#2752, #2753)', () => {
  // the default 'classic' camera looks down at about 41 degrees from the +z side
  const rayAt = (x: number, y: number, height: number) => {
    const target = new THREE.Vector3(x, height, y);
    const origin = target.clone().add(new THREE.Vector3(0, 21, 24));
    return { origin, dir: target.clone().sub(origin).normalize() };
  };

  it('a tap on the top half of a door picks the door, not the tile behind it', () => {
    const { floor, cx, cy } = soloArena();
    floor.tiles[cy * floor.width + cx].type = TileType.DoorClosed;
    const { origin, dir } = rayAt(cx, cy, 1.2);
    // the ground plane alone would land about one tile behind the door
    const t = -origin.y / dir.y;
    const ground = origin.clone().addScaledVector(dir, t);
    expect(Math.round(ground.z)).toBeLessThan(cy);
    expect(pickTallTile(floor, origin, dir)).toEqual({ x: cx, y: cy });
  });

  it('the alchemy pot and the quest NPC are picked the same way; plain floor is left to the ground pick', () => {
    const { floor, cx, cy } = soloArena();
    floor.tiles[cy * floor.width + cx].type = TileType.AlchemyPot;
    let r = rayAt(cx, cy, 0.7);
    expect(pickTallTile(floor, r.origin, r.dir)).toEqual({ x: cx, y: cy });
    floor.tiles[cy * floor.width + cx].type = TileType.Floor;
    expect(pickTallTile(floor, r.origin, r.dir)).toBeNull();
    floor.questNpc = { id: 'q', npcName: 'Ghost', x: cx + 2, y: cy, accepted: false, completed: false, rewardClaimed: false } as unknown as DungeonFloor['questNpc'];
    r = rayAt(cx + 2, cy, 1.1);
    expect(pickTallTile(floor, r.origin, r.dir)).toEqual({ x: cx + 2, y: cy });
  });
});
