/**
 * Echoes: a moment the light once fell on so hard that the stone kept it. Walk into the right room with nothing hunting
 * you and pale figures do again what they did there, for a few seconds, while you go on playing. Nothing waits for them,
 * nothing can touch them and the camera stays where it is.
 *
 * What a figure does is worked out here from the room itself, so every client draws the same thing. A hero whose mind is
 * a little frayed sees the rest of the same moment (`deep`), which is written up separately.
 */
import { chebyshev, getTile, isPassable } from './fov';
import type { EventBus } from './events';
import { isFrayed } from './hiddenSigns';
import { hashSeed, SeededRNG } from './rng';
import { DIRS_4, type DungeonFloor, type Hero, type RegionId, type RoomRect } from './types';
import { claimedRooms } from './worldPlaces';

/** procession: in pairs along the room · snuff: one, from lamp to lamp · flee: a crowd, one falling behind ·
 *  pass_wall: one, out through a wall · work: standing and swinging · kneel: a ring, bowing · part: one walks from its light */
export type EchoAct = 'procession' | 'snuff' | 'flee' | 'pass_wall' | 'work' | 'kneel' | 'part';

export interface EchoDef {
  id: string;
  region: RegionId;
  act: EchoAct;
  /** Said as it starts. */
  line: string;
  /** A second entry and line, for a frayed mind. */
  deep?: { entry: string; line: string };
}

export const ECHOES: readonly EchoDef[] = [
  { id: 'echo_bucket_line', region: 'sewers', act: 'snuff', line: 'The air goes still. A pale figure is walking from lamp to lamp.' },
  { id: 'echo_last_climb', region: 'sewers', act: 'flee', line: 'People run past you without a sound, looking over their shoulders.',
    deep: { entry: 'deep_echo_sewers', line: 'They are gone, and one of them is still here.' } },
  { id: 'echo_surrender', region: 'prison', act: 'procession', line: 'A line of pale figures files through the room, hands held out in front of them.' },
  { id: 'echo_round', region: 'prison', act: 'pass_wall', line: 'A Warden you can see through walks his round, and does not stop at the wall.',
    deep: { entry: 'deep_echo_prison', line: 'The Warden stops, and counts something you had taken for an empty corner.' } },
  { id: 'echo_cut_bridge', region: 'caves', act: 'work', line: 'Hammers rise and fall in the hands of people who are not there.',
    deep: { entry: 'deep_echo_caves', line: 'Past them, across a drop this room does not have, there are lamps.' } },
  { id: 'echo_sixth', region: 'caves', act: 'work', line: 'Somebody is digging here, and humming. The floor is unbroken.' },
  { id: 'echo_coronation', region: 'metropolis', act: 'kneel', line: 'The room fills with kneeling people, and for a breath it is very bright.',
    deep: { entry: 'deep_echo_metropolis', line: 'One by one, they look up.' } },
  { id: 'echo_physician', region: 'metropolis', act: 'pass_wall', line: 'A pale figure with a doctor’s bag hurries past you, straight at the wall.' },
  { id: 'echo_choir', region: 'halls', act: 'procession', line: 'Barefoot, two by two, they go by. Their mouths are open. You hear nothing.' },
  { id: 'echo_ninth', region: 'halls', act: 'part', line: 'Someone sets down a torch that gives no light, and steps back from it.',
    deep: { entry: 'deep_echo_halls', line: 'Something comes to meet them. It is very tall, and it is in no hurry.' } },
];
export const echoDef = (id: string): EchoDef | undefined => ECHOES.find((e) => e.id === id);

export interface PlacedEcho {
  id: string;
  roomId: number;
  /** The middle of it: where the figures gather, and how close a hero has to be. */
  x: number;
  y: number;
  /** pass_wall: the wall it leaves by. */
  wall?: { x: number; y: number };
  seen?: boolean;
  deep?: boolean;
}

export type EchoPose = 'walk' | 'kneel' | 'work' | 'tall';
/** One figure: where it goes (tiles, in order), when it starts and how long it takes, all in seconds. */
export interface EchoFigure {
  pose: EchoPose;
  path: { x: number; y: number }[];
  delay: number;
  secs: number;
}

export const ECHO_CHANCE = 0.38;
export const ECHO_NEAR = 5;
/** A foe hunting within this many tiles keeps an echo waiting. */
export const ECHO_QUIET = 8;

/** The longest straight walk through (x, y) inside the room, end to end. */
function lineThrough(floor: DungeonFloor, r: RoomRect, x: number, y: number): { x: number; y: number }[] {
  const open = (px: number, py: number) => {
    const t = getTile(floor, px, py);
    return !!t && t.roomId === r.id && isPassable(t.type);
  };
  const run = (dx: number, dy: number) => {
    let a = { x, y }, b = { x, y };
    while (open(a.x - dx, a.y - dy)) a = { x: a.x - dx, y: a.y - dy };
    while (open(b.x + dx, b.y + dy)) b = { x: b.x + dx, y: b.y + dy };
    return [a, b];
  };
  const len = (p: { x: number; y: number }[]) => chebyshev(p[0].x, p[0].y, p[1].x, p[1].y);
  const across = run(1, 0), down = run(0, 1);
  return len(across) >= len(down) ? across : down;
}

/** Who moves where. Pure: the floor and the placed echo decide. */
export function stageEcho(floor: DungeonFloor, e: PlacedEcho, deep = false): EchoFigure[] {
  const def = echoDef(e.id);
  const room = floor.rooms[e.roomId];
  if (!def || !room) return [];
  const [a, b] = lineThrough(floor, room, e.x, e.y);
  const side = a.x === b.x ? { x: 0.35, y: 0 } : { x: 0, y: 0.35 };
  const shift = (p: { x: number; y: number }, k: number) => ({ x: p.x + side.x * k, y: p.y + side.y * k });
  const out: EchoFigure[] = [];
  switch (def.act) {
    case 'procession':
      for (let i = 0; i < 6; i++) out.push({ pose: 'walk', path: [shift(a, i % 2 ? 1 : -1), shift(b, i % 2 ? 1 : -1)], delay: Math.floor(i / 2) * 0.7, secs: 3.4 });
      break;
    case 'flee':
      for (let i = 0; i < 4; i++) out.push({ pose: 'walk', path: [shift(a, i - 1.5), shift(b, i - 1.5)], delay: i * 0.18, secs: 1.6 });
      out.push({ pose: 'walk', path: deep ? [a, { x: e.x, y: e.y }, { x: e.x, y: e.y }] : [a, { x: e.x, y: e.y }], delay: 0.8, secs: deep ? 4.4 : 2.6 });
      break;
    case 'snuff': {
      const lamps = (floor.sconces ?? []).filter((s) => s.roomId === e.roomId).map((s) => ({ x: s.fx, y: s.fy }));
      const stops = [a, ...(lamps.length ? lamps : [{ x: e.x, y: e.y }]), b];
      out.push({ pose: 'walk', path: stops, delay: 0, secs: Math.min(5, 1.2 * stops.length) });
      break;
    }
    case 'pass_wall': {
      const wall = e.wall ?? b;
      const from = chebyshev(a.x, a.y, wall.x, wall.y) >= chebyshev(b.x, b.y, wall.x, wall.y) ? a : b;
      out.push({ pose: 'walk', path: [from, { x: e.x, y: e.y }, wall], delay: 0, secs: 3.6 });
      if (deep) out.push({ pose: 'tall', path: [from, from, { x: e.x, y: e.y }, wall], delay: 0.6, secs: 4.6 });
      break;
    }
    case 'work':
      for (let i = 0; i < (e.id === 'echo_sixth' ? 1 : 3); i++) out.push({ pose: 'work', path: [shift({ x: e.x, y: e.y }, (i - 1) * 1.6)], delay: i * 0.3, secs: 3.6 });
      if (deep) for (let i = 0; i < 3; i++) out.push({ pose: 'walk', path: [shift(a, i - 1)], delay: 1 + i * 0.4, secs: 2.2 });
      break;
    case 'kneel':
      for (let i = 0; i < 6; i++) {
        const t = (i / 6) * Math.PI * 2;
        const p = { x: e.x + Math.cos(t) * 1.4, y: e.y + Math.sin(t) * 1.4 };
        if (isPassable(getTile(floor, Math.round(p.x), Math.round(p.y))?.type ?? 0)) out.push({ pose: 'kneel', path: [p], delay: 0.12 * i, secs: deep ? 4.4 : 3.2 });
      }
      out.push({ pose: 'tall', path: [{ x: e.x, y: e.y }], delay: 0, secs: 3.2 });
      break;
    case 'part':
      out.push({ pose: 'walk', path: [{ x: e.x, y: e.y }, a], delay: 0.5, secs: 3.8 });
      if (deep) out.push({ pose: 'tall', path: [a, a, { x: (a.x + e.x) / 2, y: (a.y + e.y) / 2 }], delay: 1.2, secs: 4.2 });
      break;
  }
  return out;
}

export interface EchoCtx {
  floor: DungeonFloor;
  events: EventBus;
  log: (text: string, tone: 'info') => void;
  onDiscover?: (hero: Hero) => void;
}

/** One turn near an echo: it plays once, when it is quiet; the rest of it plays once more for a frayed mind. */
export function tickEchoes(ctx: EchoCtx, hero: Hero): void {
  const { floor } = ctx;
  for (const e of floor.echoes ?? []) {
    const def = echoDef(e.id);
    if (!def || (e.seen && (e.deep || !def.deep))) continue;
    if (getTile(floor, hero.x, hero.y)?.roomId !== e.roomId || chebyshev(hero.x, hero.y, e.x, e.y) > ECHO_NEAR) continue;
    if (floor.enemies.some((f) => f.hp > 0 && !f.isAlly && f.aiState === 'hunting' && chebyshev(f.x, f.y, hero.x, hero.y) <= ECHO_QUIET)) continue;
    if (!getTile(floor, e.x, e.y)?.visible) continue;
    const deep = !!def.deep && isFrayed(hero);
    if (e.seen && !deep) continue;
    const first = !e.seen;
    e.seen = true;
    if (deep) e.deep = true;
    ctx.events.emit({ type: 'echo', echo: e.id, x: e.x, y: e.y, figures: stageEcho(floor, e, deep) });
    if (first) {
      ctx.log(`👣 ${def.line}`, 'info');
      ctx.events.emit({ type: 'discovery', entry: e.id, x: e.x, y: e.y });
      ctx.onDiscover?.(hero);
    }
    if (deep) {
      ctx.log(`👣 ${def.deep!.line}`, 'info');
      ctx.events.emit({ type: 'discovery', entry: def.deep!.entry, x: e.x, y: e.y });
    }
    return; // one at a time
  }
}

/** At most one echo on a floor, in a room with space for it. One that leaves by a wall uses the veiled door, if any. */
export function placeEcho(floor: DungeonFloor, floorSeed: number): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:echo`));
  if (floor.depth < 2 || !rng.chance(ECHO_CHANCE)) return;
  const def = rng.pick(ECHOES.filter((e) => e.region === floor.region));
  const door = floor.veiled?.kind === 'door' ? floor.veiled : undefined;
  const claimed = claimedRooms(floor);
  const entrance = getTile(floor, floor.entrance.x, floor.entrance.y)?.roomId;
  const rooms = rng.shuffle(floor.rooms.filter((r) => r.kind === 'standard' && r.id !== entrance && r.w >= 5 && r.h >= 4 && !claimed.has(r.id) && !r.landmark && !(floor.ambushes ?? []).some((a) => a.roomId === r.id)));
  if (def.act === 'pass_wall' && door) {
    const r = floor.rooms[door.roomId];
    if (r) rooms.unshift(r);
  }
  for (const r of rooms) {
    const cx = r.x + (r.w - 1) / 2, cy = r.y + (r.h - 1) / 2;
    const spots: { x: number; y: number }[] = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const t = getTile(floor, x, y);
      if (t && t.roomId === r.id && isPassable(t.type)) spots.push({ x, y });
    }
    spots.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy) || a.y - b.y || a.x - b.x);
    const mid = spots[0];
    if (!mid) continue;
    const [a, b] = lineThrough(floor, r, mid.x, mid.y);
    if (chebyshev(a.x, a.y, b.x, b.y) < 3) continue;
    const e: PlacedEcho = { id: def.id, roomId: r.id, x: mid.x, y: mid.y };
    if (def.act === 'pass_wall') {
      if (door && door.roomId === r.id) e.wall = { x: door.x, y: door.y };
      else {
        const step = DIRS_4.find((d) => Math.sign(b.x - a.x) === d.dx && Math.sign(b.y - a.y) === d.dy) ?? DIRS_4[0];
        e.wall = { x: b.x + step.dx, y: b.y + step.dy };
      }
    }
    floor.echoes = [e];
    return;
  }
}
