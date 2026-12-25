import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { runEnemyTurn } from '../src/core/ai';
import { dragReaches } from '../src/core/fov';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { TileType } from '../src/core/types';

/** An open 13x5 room, the hero in the middle, the Gaolbreaker Chains in the pack, no other foes. */
function arena(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  floor.barrels = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 2; y <= cy + 2; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const t = floor.tiles[y * floor.width + x];
      t.type = TileType.Floor;
      t.toxicGas = 0;
      t.fire = 0;
      t.trap = undefined;
    }
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  const chains = createItemFromTemplate('artifact_chains', 'chains-test');
  chains.charges = 5;
  eng.state.hero.inventory.push(chains);
  const at = (x: number, y: number) => floor.tiles[y * floor.width + x];
  const put = (kind: string, x: number, y: number, ally = false) => {
    const e = createEnemyFromTemplate(kind as never, `${kind}-${x}-${y}`, x, y);
    e.maxHp = e.hp = 500;
    e.isAlly = ally;
    floor.enemies.push(e);
    return e;
  };
  return { eng, floor, cx, cy, chains, at, put };
}

describe('grappling and pulls (TODO #9)', () => {
  it('chains tear a foe out of cover, costing it impact the open-ground yank does not', () => {
    const open = arena('GRAP-OPEN');
    const a = open.put('rat', open.cx + 3, open.cy);
    expect(open.eng.zapItem(open.chains.id, a.x, a.y)).toBe(true);
    const openLoss = 500 - a.hp;

    const cover = arena('GRAP-COVER');
    cover.at(cover.cx + 3, cover.cy).type = TileType.HighGrass;
    const b = cover.put('rat', cover.cx + 3, cover.cy);
    expect(cover.eng.zapItem(cover.chains.id, b.x, b.y)).toBe(true);
    expect(b.x).toBe(cover.cx + 1);
    expect(500 - b.hp).toBeGreaterThan(openLoss);
  });

  it('a yank onto a lethal tile is refused, and the chains keep their charge', () => {
    const { eng, cx, cy, chains, at, put } = arena('GRAP-LAVA-LAND');
    at(cx + 1, cy).type = TileType.Lava;
    const r = put('rat', cx + 3, cy);
    const before = chains.charges;
    expect(eng.zapItem(chains.id, r.x, r.y)).toBe(false);
    expect([r.x, r.y]).toEqual([cx + 3, cy]);
    expect(chains.charges).toBe(before);
  });

  it('an ally standing in lava is hauled clear to safe ground', () => {
    const { eng, cx, cy, at, put } = arena('GRAP-RESCUE');
    at(cx + 3, cy).type = TileType.Lava;
    const ally = put('rat', cx + 3, cy, true);
    expect(eng.zapItem(eng.state.hero.inventory.find((i) => i.templateId === 'artifact_chains')!.id, ally.x, ally.y)).toBe(true);
    expect([ally.x, ally.y]).toEqual([cx + 1, cy]);
    expect(eng.state.log.some((l) => l.text.includes('clear of the danger'))).toBe(true);
  });

  // CASTB-4: a Chain Warden dragged the hero through a vault gate, which can be seen past, and there was no way out without its key.
  const wall = (a: ReturnType<typeof arena>, x: number, gate: TileType) => {
    for (let y = a.cy - 2; y <= a.cy + 2; y++) a.at(x, y).type = y === a.cy ? gate : TileType.Wall;
  };

  it('a Chain Warden never hooks a hero through a vault gate, but does in the open', () => {
    const hooked = (gate: boolean) => {
      let n = 0;
      for (let i = 0; i < 20; i++) {
        const a = arena(`WARDEN-${i}`);
        if (gate) wall(a, a.cx + 2, TileType.VaultGate);
        const w = a.put('prison_guard', a.cx + 4, a.cy);
        w.aiState = 'hunting';
        w.alarmSounded = true; // or it spends its turn on the horn
        const cb = { addLog: () => {}, damageHero: () => {}, onHeroStealGold: () => {} } as unknown as Parameters<typeof runEnemyTurn>[5];
        runEnemyTurn(w, a.floor, a.eng.state.hero, new SeededRNG(i), new EventBus(), cb);
        if (a.eng.state.hero.x !== a.cx) n++;
      }
      return n;
    };
    expect(hooked(false)).toBeGreaterThan(3);
    expect(hooked(true)).toBe(0);
  });

  it('the hero’s own chains do not reach through a vault gate, for a tile or a foe', () => {
    const a = arena('GRAP-GATE');
    wall(a, a.cx + 2, TileType.VaultGate);
    const before = a.chains.charges;
    expect(a.eng.zapItem(a.chains.id, a.cx + 4, a.cy)).toBe(false);
    a.put('rat', a.cx + 4, a.cy);
    expect(a.eng.zapItem(a.chains.id, a.cx + 4, a.cy)).toBe(false);
    expect([a.eng.state.hero.x, a.chains.charges]).toEqual([a.cx, before]);
    a.at(a.cx + 2, a.cy).type = TileType.DoorOpen;
    expect(a.eng.zapItem(a.chains.id, a.cx + 4, a.cy)).toBe(true);
  });

  it('a chain does not slip slantwise between a wall and a hidden door, but passes a single corner', () => {
    const { floor, cx, cy, at } = arena('GRAP-CORNER');
    expect(dragReaches(floor, cx, cy, cx + 2, cy + 2)).toBe(true);
    at(cx + 1, cy).type = TileType.Wall;
    expect(dragReaches(floor, cx, cy, cx + 2, cy + 2)).toBe(true);
    for (const shut of [TileType.DoorSecret, TileType.VaultGate, TileType.Wall]) {
      at(cx, cy + 1).type = shut;
      expect(dragReaches(floor, cx, cy, cx + 2, cy + 2)).toBe(false);
      expect(dragReaches(floor, cx + 2, cy + 2, cx, cy)).toBe(false);
    }
  });
});
