import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { TileType } from '../src/core/types';

/** An open 13x5 corridor-room with the hero at the west end and a rat 3 tiles east (no other foes). */
function arena(seed: string, weapon: string) {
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
  eng.state.hero.equipment.weapon = createItemFromTemplate(weapon, `${weapon}-test`);
  const rat = createEnemyFromTemplate('rat', `rat-${seed}`, cx + 3, cy);
  rat.maxHp = rat.hp = 500;
  floor.enemies.push(rat);
  return { eng, rat, cx, cy };
}

describe('momentum and spear lunge (TODO #7)', () => {
  it('two straight steps build a run that a spear strike along it can use', () => {
    const { eng, cx } = arena('LUNGE-RUN', 'spear');
    eng.moveOrAct(1, 0);
    eng.moveOrAct(1, 0);
    expect(eng.state.hero.momentum).toBe(2);
    expect(eng.state.hero.x).toBe(cx + 2);
  });

  it('a turn, a turn-away or a bend ends the run', () => {
    const { eng } = arena('LUNGE-BREAK', 'spear');
    eng.moveOrAct(1, 0);
    eng.moveOrAct(0, 1);
    expect(eng.state.hero.momentum).toBe(1);
    eng.moveOrAct(0, 0);
    expect(eng.state.hero.momentum ?? 0).toBe(0);
  });

  it('a spear lunges a rat back a tile on a hit, after a run; a sword does not', () => {
    let pushed = 0;
    let sworded = 0;
    for (let s = 1; s <= 6; s++) {
      const a = arena(`LUNGE-SPEAR-${s}`, 'spear');
      a.eng.moveOrAct(1, 0);
      a.eng.moveOrAct(1, 0);
      const hpBefore = a.rat.hp;
      a.eng.moveOrAct(1, 0);
      if (a.rat.hp < hpBefore && a.rat.x === a.cx + 4) pushed++;

      const b = arena(`LUNGE-SWORD-${s}`, 'worn_shortsword');
      b.eng.moveOrAct(1, 0);
      b.eng.moveOrAct(1, 0);
      b.eng.moveOrAct(1, 0);
      if (b.rat.x === b.cx + 4) sworded++;
    }
    expect(pushed).toBeGreaterThan(0);
    expect(sworded).toBe(0);
  });

  it('a single step does not lunge', () => {
    const { eng, rat, cx, cy } = arena('LUNGE-SINGLE', 'spear');
    eng.moveOrAct(1, 0);
    rat.x = cx + 2;
    rat.y = cy;
    eng.moveOrAct(1, 0);
    expect(rat.x).toBe(cx + 2);
  });
});
