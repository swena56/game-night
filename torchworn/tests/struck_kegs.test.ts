import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { createEnemyFromTemplate } from '../src/core/content';
import { TileType, type DungeonFloor } from '../src/core/types';

/** 1.3: a keg goes off when something hits it, not only when it is kicked or burning. */

const settings: CoopRoomSettings = { seed: 'KEG', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'K' };

/** An open hall: the hero at (3,5), a keg at (8,5), a foe beside it. */
function hall(floor: DungeonFloor, hero: { x: number; y: number }) {
  for (let y = 0; y < floor.height; y++) for (let x = 0; x < floor.width; x++) {
    const t = floor.tiles[y * floor.width + x];
    t.type = x > 0 && y > 0 && x < 14 && y < 10 ? TileType.Floor : TileType.Wall;
    t.fire = 0;
    t.visible = t.explored = true;
  }
  floor.groundItems = [];
  floor.barrels = [{ id: 'keg', x: 8, y: 5, kind: 'explosive', intact: true }];
  Object.assign(hero, { x: 3, y: 5 });
  const foe = createEnemyFromTemplate('brute', 'foe', 9, 5);
  foe.aiState = 'sleeping';
  floor.enemies = [foe];
  return foe;
}

const give = (id: string) => createItemFromTemplate(id, id, { identified: true });

describe('kegs', () => {
  it.each(['throwing_knife', 'wand_magic_missile'])('solo: %s sets one off from afar', (tpl) => {
    const eng = new GameEngine({ seed: 'KEG', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.skipStartBoon();
    const foe = hall(eng.getFloor(), eng.state.hero);
    eng.state.hero.inventory.push(give(tpl));
    const hp = foe.hp;
    expect(tpl.startsWith('wand') ? eng.zapItem(tpl, 8, 5) : eng.throwItem(tpl, 8, 5)).toBe(true);
    expect(eng.getFloor().barrels![0].intact).toBe(false);
    expect(foe.hp).toBeLessThan(hp);
  });

  it('a shot past it, at the foe, leaves it be', () => {
    const eng = new GameEngine({ seed: 'KEG', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.skipStartBoon();
    const foe = hall(eng.getFloor(), eng.state.hero);
    Object.assign(foe, { x: 5, y: 5, hp: 500, maxHp: 500 });
    eng.state.hero.inventory.push(give('wand_magic_missile'));
    eng.zapItem('wand_magic_missile', 8, 5);
    expect(eng.getFloor().barrels![0].intact).toBe(true);
  });

  it.each(['throwing_knife', 'wand_magic_missile'])('co-op: %s does the same', (tpl) => {
    const coop = new CoopEngine('KEG', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }]);
    const hero = coop.state.heroes.a;
    const foe = hall(coop.getFloor(), hero);
    hero.inventory.push(give(tpl));
    const hp = foe.hp;
    coop.handlePlayerCommand('a', tpl.startsWith('wand') ? { type: 'zap_item', itemId: tpl, tx: 8, ty: 5 } : { type: 'throw_item', itemId: tpl, tx: 8, ty: 5 });
    for (let i = 0; i < 2; i++) coop.handlePlayerCommand('a', { type: 'wait' });
    expect(coop.getFloor().barrels![0].intact).toBe(false);
    expect(foe.hp).toBeLessThan(hp);
  });
});
