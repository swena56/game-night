/**
 * Reactive dungeon: doors as something to fight with.
 *
 * A door a hero shuts is latched. Doors the dungeon left shut hang loose and open to anything, as they always have.
 *
 *   hands    lift a latch as easily as you do. The cunning ones pull a door to behind them when they run
 *   beasts   can't. They throw themselves at the wood until it gives, and the door remembers every blow
 *   breakers walk through it. The door is gone and the whole floor hears
 *
 * No random draws. Competitive matches leave every door loose.
 */
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero, type TileCell } from './types';
import { chebyshev, getTile } from './fov';
import { ENEMY_FACTIONS } from './ecology';
import { LOUDNESS, makeNoise } from './noise';
import { sensesOf } from './senses';
import type { EventBus } from './events';

export type DoorCraft = 'hands' | 'beast' | 'breaker';

const BREAKERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['brute', 'golem', 'gaol_bulwark', 'burning_fist']);
/** Feral by faction, but with fingers. */
const NIMBLE: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['scavenger']);

export function doorCraft(kind: EnemyKind): DoorCraft {
  if (BREAKERS.has(kind)) return 'breaker';
  return ENEMY_FACTIONS[kind] === 'feral' && !NIMBLE.has(kind) ? 'beast' : 'hands';
}

/** Blows a latched door takes before it gives way. */
export const DOOR_HOLDS = 4;
/** A beast this big hits it twice as hard. */
export const BIG_BEAST = 25;

export const isLatched = (c: TileCell | null | undefined): boolean => c?.type === TileType.DoorClosed && Boolean(c.latched);

/** The door is gone for good. */
export function breakDoor(floor: DungeonFloor, x: number, y: number, events: EventBus): void {
  const c = getTile(floor, x, y);
  if (!c) return;
  c.type = TileType.Floor;
  delete c.latched;
  delete c.doorWear;
  delete c.ajar;
  events.emit({ type: 'door_battered', x, y, broken: true });
  if (!floor.plainSenses) makeNoise(floor, x, y, LOUDNESS.smash, events);
}

/**
 * A foe is about to step onto (x, y). 'open': nothing in its way (or it lifts the latch). 'busy': it spent the turn on
 * the door, and may have broken it. `calm` creatures don't bother with a latched door at all: 'shut'.
 */
export function meetDoor(e: Enemy, floor: DungeonFloor, x: number, y: number, events: EventBus, log: (t: string, tone: 'info' | 'danger') => void): 'open' | 'busy' | 'shut' {
  const c = getTile(floor, x, y);
  if (!c || floor.plainSenses || !isLatched(c) || e.isBoss || e.isAlly || e.kind === 'hollow') return 'open';
  const craft = doorCraft(e.kind);
  if (craft === 'hands') return 'open';
  if (e.aiState === 'wandering' || e.aiState === 'sleeping') return 'shut';
  const before = c.doorWear ?? 0;
  c.doorWear = craft === 'breaker' ? DOOR_HOLDS : before + (e.maxHp >= BIG_BEAST ? 2 : 1);
  if (c.doorWear >= DOOR_HOLDS) {
    log(craft === 'breaker' ? `🚪 ${e.name} smashes straight through the door!` : `🚪 The door splinters and ${e.name} breaks in!`, 'danger');
    breakDoor(floor, x, y, events);
    return 'busy';
  }
  events.emit({ type: 'door_battered', x, y, broken: false });
  if (before === 0) log('🚪 Something throws itself against the door. The latch holds, for now.', 'danger');
  return 'busy';
}

/** A cunning foe on the run pulls the door shut behind it. Returns whether it did. */
export function shutBehind(e: Enemy, floor: DungeonFloor, fromX: number, fromY: number, hero: Hero, events: EventBus): boolean {
  if (floor.plainSenses || e.aiState !== 'fleeing' || doorCraft(e.kind) !== 'hands' || sensesOf(e.kind).tracking !== 'cunning') return false;
  const c = getTile(floor, fromX, fromY);
  if (c?.type !== TileType.DoorOpen || chebyshev(fromX, fromY, hero.x, hero.y) < 2) return false;
  if (floor.enemies.some((o) => o.hp > 0 && o.x === fromX && o.y === fromY) || floor.groundItems.some((g) => g.x === fromX && g.y === fromY)) return false;
  c.type = TileType.DoorClosed;
  c.latched = undefined;
  c.ajar = undefined;
  events.emit({ type: 'door_toggled', x: fromX, y: fromY, open: false });
  return true;
}

/** What a shut door's tooltip says about its latch, or null for a loose one. */
export function describeLatch(c: TileCell): string | null {
  if (!isLatched(c)) return null;
  const left = DOOR_HOLDS - (c.doorWear ?? 0);
  const state = left >= DOOR_HOLDS ? 'sound' : left > DOOR_HOLDS / 2 ? 'cracked' : 'about to give';
  return `You dropped the latch (the wood is ${state}). Beasts must batter it down; hands lift it; brutes and golems walk through it.`;
}

/** One line for the inspect card: what a shut door is to this creature. */
export function doorLine(kind: EnemyKind): string | null {
  const c = doorCraft(kind);
  return c === 'breaker' ? 'smashes through doors' : c === 'beast' ? "can't lift a latch" : null;
}
