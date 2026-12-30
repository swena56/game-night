import { propagateNoise } from '../ai';
import { compass } from '../darkOmens';
import { getTile } from '../fov';
import { diagonalBlocked } from '../pathfinding';
import { DIRS_8, TileType, type DungeonFloor, type Item, type PuzzleData } from '../types';
import type { DelveCtx } from './delve';
import { twinAt } from './party';
import { pullArenaValve } from '../bossScripts';

/** From one twin lever toward the other. */
export function twinBearing(floor: DungeonFloor, x: number, y: number): string {
  const o = twinAt(floor, x, y) === 'a' ? floor.twin!.b : floor.twin!.a;
  return compass(o.x - x, o.y - y);
}

type Mechanism = Extract<PuzzleData, { kind: 'lever' | 'sluice' }>;

function vaultBearing(p: Mechanism): string {
  return compass(p.gateX - p.leverX, p.gateY - p.leverY);
}

/** Only give a bearing. Finding one end doesn't explore the other end or the route between them. */
export function gateHint(floor: DungeonFloor, x: number, y: number): string {
  if (floor.treasuries?.some((tr) => tr.gateX === x && tr.gateY === y && !tr.opened)) {
    return 'This ornate treasury gate is sealed. Slay the key-bearing elite on this floor to claim the Crystal Key.';
  }
  const p = floor.puzzles?.find((p) => p.gateX === x && p.gateY === y && p.kind === 'sluice');
  if (p?.kind !== 'sluice') return 'This heavy iron vault gate is sealed. Find a lever on this floor to open it!';
  return `A brass valve two rooms to the ${compass(p.leverX - x, p.leverY - y)} drains this vault.`;
}

/** The Crystal Key that fits the sealed treasury gate at (x, y), from the first of these packs that holds one. */
export function treasuryKey<T extends { inventory: Item[] }>(floor: DungeonFloor, x: number, y: number, holders: readonly T[]): { holder: T; key: Item } | null {
  if (!floor.treasuries?.some((t) => !t.opened && t.gateX === x && t.gateY === y)) return null;
  for (const holder of holders) {
    const key = holder.inventory.find((it) => it.templateId === 'crystal_key' && (it.keyDepth === undefined || it.keyDepth === floor.depth));
    if (key) return { holder, key };
  }
  return null;
}

export const LOCKED_DOOR = 'This door is locked. Find an Iron Key on this floor.';

/**
 * What would open a locked door for this hero: an Iron Key of this floor, or else a Petition Seal, which breaks. A party
 * shares its keys (`sharedKeys`, by floor). For asking only: each engine takes the key itself, and tests/locked_door.test.ts
 * holds both to this answer.
 */
export function doorOpener(depth: number, hero: { inventory: Item[] }, sharedKeys?: Readonly<Record<number, number>>): 'key' | 'seal' | null {
  const key = sharedKeys
    ? (sharedKeys[depth] ?? 0) > 0
    : hero.inventory.some((it) => it.templateId === 'iron_key' && (it.keyDepth === undefined || it.keyDepth === depth));
  if (key) return 'key';
  return hero.inventory.some((it) => it.templateId === 'artifact_petition_seal') ? 'seal' : null;
}

/** The tiles beside (x, y) from which one step reaches it: never past the corner of a wall. A shut door is no goal for a route; these are. */
export function stepsOnto(floor: DungeonFloor, x: number, y: number): { x: number; y: number }[] {
  return DIRS_8.map((d) => ({ x: x + d.dx, y: y + d.dy })).filter((p) => !diagonalBlocked(floor, p.x, p.y, x - p.x, y - p.y));
}

/** Open the treasury gate at (x, y), alone or in a party. The caller has taken the key and spends the turn. */
export function openTreasury({ floor, events, log }: Pick<DelveCtx, 'floor' | 'events' | 'log'>, x: number, y: number, player?: string): void {
  const treasury = floor.treasuries?.find((t) => !t.opened && t.gateX === x && t.gateY === y);
  const gate = getTile(floor, x, y);
  if (!treasury || !gate) return;
  treasury.opened = true;
  gate.type = TileType.DoorOpen;
  events.emit({ type: 'door_toggled', x, y, open: true });
  log(`💎 ${player ? `${player} unlocks` : 'You unlock'} the sealed treasury vault with the Crystal Key!`, 'positive');
}

/** #2624: the room the drained water will run into, by bearing from the valve. */
function floodBearing(floor: DungeonFloor, p: Mechanism): string | null {
  const r = p.floodRoomId === undefined ? undefined : floor.rooms[p.floodRoomId];
  return r ? compass(r.x + Math.floor(r.w / 2) - p.leverX, r.y + Math.floor(r.h / 2) - p.leverY) : null;
}

function valveHint(floor: DungeonFloor, p: Mechanism): string {
  const flood = floodBearing(floor, p);
  return `Step on the valve to drain the vault two rooms ${vaultBearing(p)}.${flood ? ` The water will run into a room to the ${flood}: wet footing, and no fire will hold there.` : ''}`;
}

export function describeVault(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  const t = getTile(floor, x, y)?.type;
  if (t === TileType.VaultGate) return { title: 'Vault Gate', detail: gateHint(floor, x, y) };
  if (t !== TileType.LeverOff && t !== TileType.LeverOn) return null;
  const p = floor.puzzles?.find((p) => p.leverX === x && p.leverY === y);
  if (p?.kind === 'sluice') {
    return { title: 'Sluice Valve', detail: p.solved ? `The vault two rooms to the ${vaultBearing(p)} has drained.` : valveHint(floor, p) };
  }
  if (floor.twin && twinAt(floor, x, y)) {
    return { title: 'Twin Lever', detail: floor.twin.done ? 'Both levers are down.' : t === TileType.LeverOff ? `One of a pair. The other is to the ${twinBearing(floor, x, y)}. A different hero must pull each.` : 'This one is down. A different hero must pull the other.' };
  }
  if (floor.rooms.some((r) => r.kind === 'boss' && r.id === getTile(floor, x, y)?.roomId)) {
    return { title: 'Drain Valve', detail: t === TileType.LeverOff ? 'Step onto it to drain this half of the cistern.' : 'Open. If the water rises again it will need another turn.' };
  }
  return { title: 'Iron Lever', detail: t === TileType.LeverOff ? 'Step onto it to open a vault gate.' : 'The lever has been pulled.' };
}

/** First-sight clues also reach players without hover, whichever end they find first. */
export function noticeSluice({ floor, log }: Pick<DelveCtx, 'floor' | 'log'>): void {
  for (const p of floor.puzzles ?? []) {
    if (p.kind !== 'sluice' || p.solved) continue;
    if (!p.gateSeen && getTile(floor, p.gateX, p.gateY)?.visible) {
      p.gateSeen = true;
      log(gateHint(floor, p.gateX, p.gateY), 'info');
    }
    if (!p.valveSeen && getTile(floor, p.leverX, p.leverY)?.visible) {
      p.valveSeen = true;
      log(valveHint(floor, p), 'info');
    }
  }
}

/** The lever and sluice use the same one-shot interaction in solo and co-op. The chest already exists. */
export function pullLever({ floor, events, log }: Pick<DelveCtx, 'floor' | 'events' | 'log'>, x: number, y: number, player?: string): void {
  const lever = getTile(floor, x, y);
  if (lever?.type !== TileType.LeverOff) return;
  if (pullArenaValve(floor, x, y, log)) return;
  lever.type = TileType.LeverOn;
  const p = floor.puzzles?.find((p) => !p.solved && p.leverX === x && p.leverY === y);
  if (!p || (p.kind !== 'lever' && p.kind !== 'sluice')) {
    if (!player) log('You pull the iron lever.', 'info');
    return;
  }
  p.solved = true;
  if (p.kind === 'sluice') {
    for (const t of floor.tiles) {
      if (t.roomId !== p.roomId || (t.type !== TileType.Water && t.type !== TileType.Ice)) continue;
      t.type = TileType.Floor;
      delete t.ice;
      delete t.waterDepth;
    }
  }
  if (p.kind === 'sluice' && p.floodRoomId !== undefined) {
    for (const t of floor.tiles) {
      if (t.roomId !== p.floodRoomId || t.type !== TileType.Floor) continue;
      t.type = TileType.Water;
      t.fire = 0;
    }
  }
  const gate = getTile(floor, p.gateX, p.gateY);
  if (gate?.type === TileType.VaultGate) {
    gate.type = TileType.DoorOpen;
    events.emit({ type: 'door_toggled', x: p.gateX, y: p.gateY, open: true });
  }
  if (p.kind === 'sluice') {
    const result = `The vault two rooms to the ${vaultBearing(p)} drains and opens!${floodBearing(floor, p) ? ` The room to the ${floodBearing(floor, p)} floods.` : ''}`;
    log(player ? `${player} turns the brass valve. ${result}` : result, 'positive');
  } else {
    log(player ? `${player} pulls a lever and a vault gate grinds open!` : '⚙️ You pull the iron lever — a distant vault gate grinds open!', 'positive');
  }
  propagateNoise(floor, x, y, 5, events);
}
