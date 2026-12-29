import type { DelveCtx } from './actions/delve';
import { compass } from './darkOmens';
import { getTile } from './fov';
import { SeededRNG } from './rng';
import { DIRS_4, TileType, type DungeonFloor, type Hero } from './types';
import { INSCRIPTIONS, type InscriptionDef } from './worldLore';
import { occupiedTiles } from './worldPlaces';

/** #33. The wall, the square where the reader stands, and a short walk to a searchable seam. */
export interface WallInscription {
  entry: string;
  x: number;
  y: number;
  fx: number;
  fy: number;
  searchX: number;
  searchY: number;
  doorX: number;
  doorY: number;
  seen?: boolean;
  read?: boolean;
}

export function inscriptionDef(mark: WallInscription): InscriptionDef {
  return INSCRIPTIONS.find((d) => d.id === mark.entry)!;
}

/** Work backwards from a real secret. A straight walk keeps the clue true on either side of a corridor bend. */
export function placeInscription(floor: DungeonFloor, reachable: ReadonlySet<number>): void {
  const { width, tiles } = floor;
  const busy = occupiedTiles(floor);
  for (const s of floor.sconces ?? []) busy.add(s.y * width + s.x);
  for (const t of floor.torches) busy.add(t.y * width + t.x);
  if (floor.wayside) {
    busy.add(floor.wayside.y * width + floor.wayside.x);
    busy.add(floor.wayside.fy * width + floor.wayside.fx);
  }
  const clear = (x: number, y: number) => {
    const t = getTile(floor, x, y);
    return t && reachable.has(y * width + x) && !busy.has(y * width + x) &&
      (t.type === TileType.Floor || t.type === TileType.Grass || t.type === TileType.Water || t.type === TileType.Ledge || t.type === TileType.Basin);
  };
  const spots: Omit<WallInscription, 'entry'>[] = [];
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i].type !== TileType.DoorSecret) continue;
    const doorX = i % width, doorY = Math.floor(i / width);
    for (const side of DIRS_4) {
      const searchX = doorX + side.dx, searchY = doorY + side.dy;
      if (!clear(searchX, searchY)) continue;
      for (const d of DIRS_4) {
        for (let steps = 1; steps <= 4; steps++) {
          const fx = searchX + d.dx * steps, fy = searchY + d.dy * steps;
          if (!clear(fx, fy)) break;
          if (steps < 2) continue; // don't spot the door passively just by walking up to read
          // Use a face visible in the default isometric view, even on phones with no camera controls.
          for (const { dx, dy } of DIRS_4) {
            if (dx > 0 || dy > 0) continue;
            const x = fx + dx, y = fy + dy;
            if (getTile(floor, x, y)?.type !== TileType.Wall || busy.has(y * width + x)) continue;
            spots.push({ x, y, fx, fy, searchX, searchY, doorX, doorY });
          }
        }
      }
    }
  }
  if (!spots.length) return;
  const rng = new SeededRNG(`${floor.seed}|inscription`);
  const def = rng.pick(INSCRIPTIONS.filter((e) => e.region === floor.region));
  floor.inscription = { entry: def.id, ...rng.pick(spots) };
}

export function inscriptionHint(floor: DungeonFloor, mark: WallInscription): string {
  if (getTile(floor, mark.doorX, mark.doorY)?.type !== TileType.DoorSecret) return 'The hidden doorway has already been found.';
  const dx = mark.searchX - mark.fx, dy = mark.searchY - mark.fy;
  const form = inscriptionDef(mark).form;
  return `From the ${form}, go ${Math.abs(dx) + Math.abs(dy)} steps ${compass(dx, dy)} and Search.`;
}

export function inscriptionName(mark: WallInscription): string {
  return inscriptionDef(mark).form === 'relief' ? 'Stone relief' : 'Ruined plaque';
}

export function describeInscription(floor: DungeonFloor, x: number, y: number) {
  const m = floor.inscription;
  if (!m?.seen || x !== m.x || y !== m.y) return null;
  return m.read
    ? { title: inscriptionDef(m).title, detail: inscriptionHint(floor, m) }
    : { title: inscriptionName(m), detail: 'Approach the carved face and press toward the wall to read it.' };
}

/** A glimpse of the opposite side of the wall must not give the inscription away. */
export function noticeInscription({ floor, log }: Pick<DelveCtx, 'floor' | 'log'>): void {
  const m = floor.inscription;
  if (!m || m.seen || !getTile(floor, m.x, m.y)?.visible || !getTile(floor, m.fx, m.fy)?.visible) return;
  m.seen = true;
  log(`${inscriptionName(m)} ahead. Approach to read it.`, 'info');
}

/** Only the pictured face can be read, even if a corridor passes behind the same wall. */
export function facingInscription(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y'>, x: number, y: number) {
  const m = floor.inscription;
  return m && m.x === x && m.y === y && hero.x === m.fx && hero.y === m.fy ? m : undefined;
}

/** Only the first reading costs a turn. Later visits open the saved text locally. */
export function readInscription({ floor, log, events }: Pick<DelveCtx, 'floor' | 'log' | 'events'>, hero: Hero, x: number, y: number): boolean {
  const m = facingInscription(floor, hero, x, y);
  if (!m || m.read) return false;
  m.read = m.seen = true;
  const def = inscriptionDef(m);
  log(`${def.title} · ${def.text}`, 'info');
  events.emit({ type: 'discovery', entry: m.entry, x, y, readerId: hero.id });
  log(inscriptionHint(floor, m), 'positive');
  return true;
}
