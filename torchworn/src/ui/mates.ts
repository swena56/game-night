/** Who in the party a throw, a bolt or a kick would burn, blast or choke, so that the first tap can say so (TW-403). */
import { kegRest, visibleKegChain } from '../core/actions/barrels';
import type { CoopGameState } from '../core/coopTypes';
import { chebyshev } from '../core/fov';
import { throwArea } from '../core/throwArea';
import type { DungeonFloor, Item } from '../core/types';

/** Bursts that hurt teammates as well as foes. The others only touch foes, or only the one who threw them. */
const BURNS_MATES = new Set(['potion_liquid_flame', 'potion_toxic_gas', 'seed_firebloom', 'wand_fireblast']);

/** On the same side: everyone in a party, the own team in a match. */
export function isMate(cs: CoopGameState, myId: string, id: string): boolean {
  return !cs.match || (cs.heroes[id]?.team ?? 0) === (cs.heroes[myId]?.team ?? 0);
}

export interface Mate { playerName: string; x: number; y: number }

export function matesCaught(
  floor: DungeonFloor,
  mates: readonly Mate[],
  from: { x: number; y: number },
  to: { x: number; y: number },
  aim: { kind: string; item?: Pick<Item, 'templateId' | 'category'>; known?: boolean }
): string[] {
  const within = (x: number, y: number, r: number) => mates.filter((m) => chebyshev(m.x, m.y, x, y) <= r).map((m) => m.playerName);
  const keg = floor.barrels?.find((b) => b.intact && b.kind === 'explosive' && b.x === to.x && b.y === to.y);
  if (aim.kind === 'kick') {
    if (!keg) return [];
    const taken = (x: number, y: number) => mates.some((m) => m.x === x && m.y === y);
    const foe = (x: number, y: number) => floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y);
    const rest = kegRest(floor, keg, Math.sign(to.x - from.x), Math.sign(to.y - from.y), foe, taken);
    return rest.smashed ? within(rest.x, rest.y, 1) : [];
  }
  if ((aim.kind !== 'throw' && aim.kind !== 'zap') || !aim.item) return [];
  const unknown = aim.item.category === 'potion' && !aim.known;
  const burst = BURNS_MATES.has(aim.item.templateId) || unknown ? throwArea(aim.item, Boolean(aim.known)).radius : -1;
  const chain = keg ? visibleKegChain(floor, to.x, to.y) : [];
  return mates.filter((m) => chebyshev(m.x, m.y, to.x, to.y) <= burst ||
    chain.some((b) => chebyshev(m.x, m.y, b.x, b.y) <= 1)).map((m) => m.playerName);
}
