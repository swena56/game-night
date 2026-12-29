/**
 * A thing handed over by someone who stays on the floor was one object in two places: using the hero's changed the giver's
 * record too, until a reload pulled them apart. Found by the weekly fuzz, 27 December 2026 (F202652a-11).
 */
import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { TileType, type DungeonFloor, type ExplorerData } from '../src/core/types';

const settings: CoopRoomSettings = { seed: 'handed-over', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'Handed over' };

/** A wide, empty, dark hall round the hero, so that how far they see is the torch's doing alone. */
function hall(floor: DungeonFloor, at: { x: number; y: number }) {
  floor.enemies = [];
  floor.sconces = [];
  floor.campfires = [];
  for (let y = at.y - 7; y <= at.y + 7; y++) for (let x = at.x - 7; x <= at.x + 7; x++) {
    if (x < 1 || y < 1 || x >= floor.width - 1 || y >= floor.height - 1) continue;
    Object.assign(floor.tiles[y * floor.width + x], { type: TileType.Floor, roomId: 0 });
  }
}
function solo() {
  const eng = new GameEngine({ seed: 'HANDED', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  eng.skipStartBoon();
  hall(eng.getFloor(), eng.state.hero);
  return { eng, floor: eng.getFloor(), hero: eng.state.hero };
}
function party() {
  const eng = new CoopEngine('HANDED', { ...settings }, (['mage', 'warrior'] as const).map((heroClass, i) => ({ playerId: `p${i + 1}`, name: `Hero${i + 1}`, heroClass, color: '#fff' })));
  const floor = eng.getFloor(), [a, b] = [eng.state.heroes.p1, eng.state.heroes.p2];
  hall(floor, a);
  Object.assign(b, { x: a.x, y: a.y + 1 });
  eng.recomputeAllFOV();
  eng.updateTurnMode();
  return { eng, floor, a, b };
}
const camp = (x: number, y: number) => ({ id: 'camp', x, y, roomId: 0, npc: { name: 'Tallow', title: 'Wandering Delver', greeted: true, traded: false, offerItem: createItemFromTemplate('throwing_knife', 'offer', { identified: true, quantity: 3 }), price: 30 } });
const hurt = (x: number, y: number, askedBy: string): ExplorerData => ({ id: 'ex', x, y, name: 'Wren', state: 'waiting', askedBy: [askedBy], reward: createItemFromTemplate('throwing_knife', 'reward', { identified: true, quantity: 3 }) }) as unknown as ExplorerData;

describe('what is handed over is a copy', () => {
  it('from a campfire trader, alone', () => {
    const { eng, floor, hero } = solo();
    floor.campfires = [camp(hero.x + 1, hero.y)];
    hero.gold = 100;
    expect(eng.tradeAtCampfire('camp')).toBe(true);
    const mine = hero.inventory.find((i) => i.id === 'offer')!;
    mine.quantity--;
    expect(floor.campfires![0].npc!.offerItem.quantity).toBe(3);
  });

  it('from a campfire trader, in a party', () => {
    const { eng, floor, a } = party();
    floor.campfires = [camp(a.x + 1, a.y)];
    eng.state.sharedGold = 100;
    expect(eng.handlePlayerCommand('p1', { type: 'use_station', stationId: 'camp' }).ok).toBe(true);
    const mine = a.inventory.find((i) => i.id === 'offer')!;
    mine.quantity--;
    expect(floor.campfires![0].npc!.offerItem.quantity).toBe(3);
  });

  it('from an explorer who was helped', () => {
    const { eng, floor, hero } = solo();
    floor.explorer = hurt(hero.x + 1, hero.y, hero.id);
    hero.inventory.push(createItemFromTemplate('ration', 'bread'));
    eng.moveOrAct(1, 0);
    expect(floor.explorer.state).toBe('helped');
    const mine = hero.inventory.find((i) => i.id === 'reward')!;
    mine.quantity--;
    expect(floor.explorer.reward.quantity).toBe(3);
  });
});
