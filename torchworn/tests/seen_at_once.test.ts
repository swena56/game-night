/**
 * Oil bought or given without a turn passing lit the torch, and the hero saw no farther until the next step; a reload in
 * between showed the room. Found by the weekly fuzz, 27 December 2026 (O202652b-4, O202652b-18, F202652c-18).
 */
import { describe, expect, it } from 'vitest';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import { GameEngine } from '../src/core/engine';
import { TORCH_MAX } from '../src/core/light';
import { serviceOffers } from '../src/core/merchantServices';
import { TileType, type DungeonFloor } from '../src/core/types';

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
const seen = (f: DungeonFloor) => f.tiles.filter((t) => t.visible).length;

describe('a torch lit without a turn passing is seen by at once', () => {
  const shop = (floor: DungeonFloor) => {
    floor.rooms[0].kind = 'shop';
    floor.merchant = { kind: 'quartermaster', met: true } as unknown as DungeonFloor['merchant'];
    floor.shopItems = [];
  };
  const dark = (h: { torchFuel?: number }) => { h.torchFuel = 0; };

  it('a lamp filled by a merchant, alone', () => {
    const { eng, floor, hero } = solo();
    shop(floor);
    dark(hero);
    eng.recomputeFOV();
    const before = seen(floor);
    hero.gold = 5000;
    const o = eng.getShopServices().find((s) => s.id === 'refuel')!;
    expect(eng.useShopService({ service: 'refuel', price: o.from! })).toBe(true);
    expect(hero.torchFuel).toBe(TORCH_MAX);
    const now = seen(floor);
    eng.recomputeFOV();
    expect(now).toBe(seen(floor));
    expect(now).toBeGreaterThan(before);
  });

  it('oil from a preparation, alone', () => {
    const { eng, floor, hero } = solo();
    dark(hero);
    eng.recomputeFOV();
    const before = seen(floor);
    hero.prepOffer = { kind: 'region', region: 'prison', depth: 6 };
    expect(eng.choosePrep('traversal')).toBe(true);
    const now = seen(floor);
    eng.recomputeFOV();
    expect(now).toBe(seen(floor));
    expect(now).toBeGreaterThan(before);
  });

  it('both, in a party', () => {
    const { eng, floor, a, b } = party();
    shop(floor);
    const sight = () => { const now = seen(floor); eng.recomputeAllFOV(); expect(now).toBe(seen(floor)); return now; };
    for (const h of [a, b]) dark(h);
    eng.recomputeAllFOV();
    const before = seen(floor);
    a.prepOffer = { kind: 'region', region: 'prison', depth: 6 };
    expect(eng.handlePlayerCommand('p1', { type: 'choose_prep', choice: 'traversal' }).ok).toBe(true);
    expect(sight()).toBeGreaterThan(before);
    for (const h of [a, b]) dark(h);
    eng.recomputeAllFOV();
    eng.state.sharedGold = 5000;
    const price = serviceOffers(a, floor, () => true).find((s) => s.id === 'refuel')!.from!;
    expect(eng.handlePlayerCommand('p1', { type: 'shop_service', service: 'refuel', price }).ok).toBe(true);
    expect(sight()).toBeGreaterThan(before);
  });
});
