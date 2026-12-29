import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import { createItemFromTemplate } from '../src/core/content';
import { TileType } from '../src/core/types';
import type { CompSettings, CoopRoomSettings } from '../src/core/coopTypes';

function game(friendlyFire: boolean) {
  const settings: CoopRoomSettings = { seed: 'FROST-PVP', difficulty: 'normal', maxPlayers: 4, maxDepth: 5, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'Frost', mode: 'crucible', comp: { layout: 'teams', teamCount: 2, friendlyFire } as CompSettings };
  const eng = new CoopEngine('FROST', settings, [
    { playerId: 'a', name: 'A', heroClass: 'mage', team: 0 },
    { playerId: 'b', name: 'B', heroClass: 'warrior', team: 0 },
    { playerId: 'c', name: 'C', heroClass: 'rogue', team: 1 },
  ]);
  const floor = eng.getFloor();
  floor.enemies = [];
  const x = Math.floor(floor.width / 2), y = Math.floor(floor.height / 2);
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) floor.tiles[(y + dy) * floor.width + x + dx].type = TileType.Floor;
  Object.assign(eng.state.heroes.a, { x, y });
  Object.assign(eng.state.heroes.b, { x: x + 1, y: y + 1 });
  Object.assign(eng.state.heroes.c, { x: x + 1, y });
  return eng;
}

describe('competitive frost bursts', () => {
  it.each(['potion_frost', 'seed_icecap'] as const)('a used %s chills a rival and respects friendly fire', (template) => {
    for (const friendlyFire of [false, true]) {
      const eng = game(friendlyFire);
      const actor = eng.state.heroes.a;
      actor.inventory.push(createItemFromTemplate(template, 'frost'));
      expect((eng as any).executeTurnCommandInner(actor, { type: 'use_item', itemId: 'frost' })).toBe(1);
      expect(eng.state.heroes.c.statuses.some((s) => s.kind === 'slow')).toBe(true);
      expect(eng.state.heroes.b.statuses.some((s) => s.kind === 'slow')).toBe(friendlyFire);
    }
  });

  it.each(['potion_frost', 'seed_icecap', 'wand_frost'] as const)('a ranged %s chills a rival in the burst', (template) => {
    const eng = game(false);
    const actor = eng.state.heroes.a;
    const rival = eng.state.heroes.c;
    actor.inventory.push(createItemFromTemplate(template, 'frost'));
    const cmd = template === 'wand_frost'
      ? { type: 'zap_item', itemId: 'frost', tx: rival.x, ty: rival.y }
      : { type: 'throw_item', itemId: 'frost', tx: rival.x, ty: rival.y };
    expect((eng as any).executeTurnCommandInner(actor, cmd)).toBe(1);
    expect(rival.statuses.some((s) => s.kind === 'slow')).toBe(true);
    expect(eng.state.heroes.b.statuses.some((s) => s.kind === 'slow')).toBe(false);
  });
});
