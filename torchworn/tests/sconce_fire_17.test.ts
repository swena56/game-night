import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { TileType, type SconceData } from '../src/core/types';

function room(seed: string) {
  const eng = new GameEngine({ seed, difficulty: 'normal', heroClass: 'mage', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  const cx = Math.floor(floor.width / 2);
  const cy = Math.floor(floor.height / 2);
  for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 6; x <= cx + 6; x++) {
    const t = floor.tiles[y * floor.width + x];
    t.type = TileType.Floor;
    t.fire = 0;
    t.trap = undefined;
  }
  eng.state.hero.x = cx;
  eng.state.hero.y = cy;
  return { eng, floor, cx, cy };
}

describe('fire bolts light sconces from afar (TODO #17)', () => {
  it('a fire bolt flying past an unlit sconce lights it', () => {
    const { eng, floor, cx, cy } = room('SCONCE-FIRE');
    const sconce: SconceData = { id: 's1', x: cx + 2, y: cy - 1, fx: cx + 2, fy: cy, lit: false, roomId: 0 };
    floor.sconces = [sconce];
    const wand = createItemFromTemplate('wand_fireblast', 'fb1');
    wand.charges = 3;
    eng.state.hero.inventory.push(wand);
    eng.zapItem(wand.id, cx + 5, cy);
    expect(sconce.lit).toBe(true);
  });

  it('a sconce far from the bolt stays dark', () => {
    const { eng, floor, cx, cy } = room('SCONCE-FAR');
    const sconce: SconceData = { id: 's2', x: cx + 2, y: cy - 3, fx: cx + 2, fy: cy - 2, lit: false, roomId: 0 };
    floor.sconces = [sconce];
    const wand = createItemFromTemplate('wand_fireblast', 'fb2');
    wand.charges = 3;
    eng.state.hero.inventory.push(wand);
    eng.zapItem(wand.id, cx + 5, cy);
    expect(sconce.lit).toBe(false);
  });
});
