import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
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
});
