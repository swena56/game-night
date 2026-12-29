/**
 * What a guardian's death does to its arena and to whoever is left standing in it. Runs once, inside the same action as
 * the killing blow, so a save can never hold a dead boss with its hazards still going, or pay out twice.
 */
import { addFuel } from './light';
import { restoreSanity } from './sanity';
import { arenaTiles, bossRoom } from './encounterShapes';
import { getTile } from './fov';
import type { EventBus } from './events';
import { TileType, type DungeonFloor, type Enemy, type Hero } from './types';

/** A breath, not a full rest: shares of max health, oil and sanity. */
export const RELIEF = { hp: 0.2, oil: 25, sanity: 25 };

const SETTLED: Partial<Record<string, string>> = {
  mire_sovereign: 'The drains cough, and the whole cistern runs dry.',
  razor_phantom: 'Every flame in the yard stands up straight.',
  ironclad_colossus: 'The pylons tick as they cool. The steam thins.',
  sovereign_auric: 'The tithe is only gold again.',
  vaelor: 'The eclipse lifts. The magma skins over and goes dark.',
};

interface Ctx {
  floor: DungeonFloor;
  events: EventBus;
  log: (text: string, tone: 'info' | 'positive') => void;
  heroes: () => Hero[];
}

export function settleArena({ floor, events, log, heroes }: Ctx, boss: Enemy): void {
  const room = bossRoom(floor);
  if (!room) return;
  for (const t of floor.tiles) {
    if (t.roomId !== room.id) continue;
    t.fire = 0;
    t.toxicGas = 0;
    t.oil = 0;
    if (t.type === TileType.PylonActive) t.type = TileType.PylonInactive;
  }
  if (boss.kind === 'mire_sovereign') {
    for (const p of arenaTiles(floor, [TileType.Water])) getTile(floor, p.x, p.y)!.type = TileType.Floor;
    for (const p of arenaTiles(floor, [TileType.LeverOff])) getTile(floor, p.x, p.y)!.type = TileType.LeverOn;
  }
  if (boss.kind === 'vaelor') for (const p of arenaTiles(floor, [TileType.Lava])) getTile(floor, p.x, p.y)!.type = TileType.Embers;
  for (const g of floor.groundItems) if (g.item.name === 'Tithe Gold') g.item.cursed = boss.kind === 'sovereign_auric' ? g.item.cursed : false;
  floor.eclipse = false;
  events.emit({ type: 'boss_fallen', kind: boss.kind, x: boss.x, y: boss.y });
  const line = SETTLED[boss.kind];
  if (line) log(line, 'info');
  for (const h of heroes()) {
    if (h.hp <= 0) continue;
    const hp = Math.min(h.maxHp - h.hp, Math.round(h.maxHp * RELIEF.hp));
    if (hp > 0) {
      h.hp += hp;
      events.emit({ type: 'heal', targetId: h.id, amount: hp, x: h.x, y: h.y });
    }
    addFuel(h, RELIEF.oil);
    restoreSanity(h, RELIEF.sanity);
  }
  log('🕯️ For the first time in a while, nothing is coming. You catch your breath.', 'positive');
}
