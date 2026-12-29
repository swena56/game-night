/**
 * Explore that keeps going (docs/ROADMAP.md, TW-101): which target comes next, and when to stop and why.
 *
 * Nothing here changes the run: the page (or a test) takes the steps, one ordinary move at a time, so a run replays from its
 * moves alone. What has already been pointed out is kept in `noticed`, which belongs to the page and is never saved.
 */
import type { GameEngine } from './engine';
import { getTile, isPassable } from './fov';
import { diagonalBlocked } from './pathfinding';
import { hungerStage, type HungerStage } from './hunger';
import { canFit, takesSlot } from './inventoryRules';
import { evaluateItem } from './itemEval';
import { hasRarity, itemRarity, rarityRank } from './itemRarity';
import { meetingDef } from './meetings';
import { effectiveStance, TORCH_DYING, TORCH_LOW, torchFuel, torchTurnsLeft } from './light';
import { sanityOf, sanityOutlook, sanityTier } from './sanity';
import { hasStatus } from './status';
import { TileType, type DungeonFloor, type Hero } from './types';

/** How far one press feels its way with no light. */
export const DARK_STEPS = 6;
/** No floor needs this many; a guard against walking for ever. */
export const MAX_STEPS = 1500;

export interface ExploreMemory {
  /** What Explore has already stopped for, `depth:key`. */
  noticed: Set<string>;
}

export const newExploreMemory = (): ExploreMemory => ({ noticed: new Set() });

export type ExploreEnd = 'foe' | 'harm' | 'warning' | 'find' | 'blocked' | 'dark' | 'done' | 'limit';

export interface ExploreStop {
  why: ExploreEnd;
  text: string;
  /** Where to point the camera ring, for a foe. */
  at?: { x: number; y: number };
}

export interface Notable { key: string; text: string; x: number; y: number }

const STATION_NAME: Record<string, string> = { anvil: 'An anvil', brazier: 'An enchanting brazier' };

/** Everything on this floor worth stopping for that the hero knows of. Unknown things are never named. */
export function notables(floor: DungeonFloor): Notable[] {
  const out: Notable[] = [];
  const known = (x: number, y: number) => Boolean(getTile(floor, x, y)?.explored);
  const add = (key: string, text: string, x: number, y: number) => {
    if (known(x, y)) out.push({ key, text, x, y });
  };
  for (const c of floor.chests) if (!c.opened) add(`chest:${c.id}`, 'A chest', c.x, c.y);
  for (const s of floor.shrines ?? []) if (!s.used) add(`shrine:${s.id}`, 'A shrine', s.x, s.y);
  for (const s of floor.stations ?? []) if (!s.used) add(`station:${s.id}`, STATION_NAME[s.kind] ?? 'A distillation bench', s.x, s.y);
  for (const c of floor.campfires ?? []) add(`camp:${c.id}`, c.npc && !c.npc.traded ? `A campfire, and ${c.npc.name}` : 'A campfire', c.x, c.y);
  if (!floor.merchant?.closed) {
    const stall = floor.shopItems.find((s) => known(s.x, s.y));
    if (stall) add('merchant', 'A merchant', stall.x, stall.y);
  }
  const q = floor.questNpc;
  if (q && !q.rewardClaimed) add(`quest:${q.id}`, q.npcName, q.x, q.y);
  const ex = floor.explorer;
  if (ex?.state === 'waiting') add(`lost:${ex.id}`, 'A wounded explorer', ex.x, ex.y);
  const sign = floor.inscription;
  if (sign?.seen && !sign.read) add('inscription', 'Writing on the wall', sign.x, sign.y);
  const met = floor.meeting;
  if (met?.found && !met.done) add(`met:${met.id}`, meetingDef(met.id)?.name ?? 'Somebody', met.x, met.y);
  for (const way of floor.ways ?? []) if (way.seen && !way.open) add(`way:${way.id}`, 'Something about a wall', way.fx, way.fy);
  if (floor.strange?.found) add('strange', 'Something strange', floor.strange.x, floor.strange.y);
  const w = floor.width;
  for (let i = 0; i < floor.tiles.length; i++) {
    const t = floor.tiles[i];
    if (!t.explored) continue;
    const x = i % w;
    const y = (i / w) | 0;
    if (t.type === TileType.DoorLocked) add(`door:${i}`, 'A locked door', x, y);
    else if (t.type === TileType.SealedDoor) add(`seal:${t.roomId}`, 'A sealed door', x, y);
    else if (t.type === TileType.VaultGate) add(`gate:${i}`, 'A vault gate', x, y);
    else if (t.type === TileType.AlchemyPot) add(`pot:${i}`, 'An alchemy pot', x, y);
    else if (t.type === TileType.StairsDown) add(`down:${i}`, 'The stairs down', x, y);
  }
  return out;
}

/** Does the hero have light to explore by: their own torch, or a flame they stand beside. */
export function canSeeToExplore(floor: DungeonFloor, hero: Hero, allies: readonly Hero[] = []): boolean {
  if (effectiveStance(hero) !== 'doused') return true;
  const band = sanityOutlook(floor, hero, allies).band;
  return band === 'warm' || band === 'steady' || band === 'refuge';
}

export function compass(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // a direction counts when it is at least half the other one, so "north-east" means it
  const ns = Math.abs(dy) * 2 >= Math.abs(dx) && dy ? (dy < 0 ? 'north' : 'south') : '';
  const ew = Math.abs(dx) * 2 >= Math.abs(dy) && dx ? (dx < 0 ? 'west' : 'east') : '';
  return ns && ew ? `${ns}-${ew}` : ns || ew;
}

const HUNGER_RANK: Record<HungerStage, number> = { fed: 0, peckish: 1, hungry: 2, starving: 3 };

/** The lines the HUD already warns at. A higher number is worse. */
interface Levels { hp: number; oil: number; hunger: number; mind: number; torchOut: boolean }

function levels(hero: Hero): Levels {
  const fuel = torchFuel(hero);
  const doused = effectiveStance(hero) === 'doused';
  return {
    hp: hero.hp / Math.max(1, hero.maxHp) <= 0.25 ? 1 : 0,
    oil: doused ? 0 : fuel <= TORCH_DYING ? 2 : fuel <= TORCH_LOW ? 1 : 0,
    hunger: HUNGER_RANK[hungerStage(hero)],
    mind: sanityTier(sanityOf(hero)),
    torchOut: fuel <= 0,
  };
}

function crossed(was: Levels, now: Levels, hero: Hero): string | null {
  if (now.torchOut && !was.torchOut) return 'Your torch is out';
  if (now.hp > was.hp) return 'Badly hurt';
  if (now.oil > was.oil) {
    const left = torchTurnsLeft(hero);
    return left === null ? 'Torch low' : `Torch low: about ${left} turns`;
  }
  // peckish does nothing yet, so it is no reason to stop
  if (now.hunger > was.hunger && now.hunger >= 2) return now.hunger === 3 ? 'You are starving' : 'You are hungry';
  if (now.mind > was.mind) return 'Your nerve is fraying';
  return null;
}

/** What a step could do that Explore must never do. Null when it is fine. */
export function forbiddenStep(eng: GameEngine, x: number, y: number): string | null {
  const floor = eng.getFloor();
  const t = getTile(floor, x, y);
  if (!t) return 'the way ends';
  const levitating = hasStatus(eng.state.hero.statuses, 'levitation');
  if (!levitating) {
    if (t.type === TileType.Lava) return 'lava fills the way';
    if (t.type === TileType.Chasm) return 'a chasm fills the way';
    if (t.type === TileType.TrapRevealed) return 'a trap fills the way';
  }
  if (t.type === TileType.SealedDoor) return 'a sealed door';
  if (t.fire > 0) return 'fire fills the way';
  if (t.toxicGas > 0 || t.paralyticGas > 0) return 'gas fills the way';
  const keg = eng.knownBarrelAt(x, y);
  if (keg) return `${keg.kind === 'explosive' ? 'a powder keg' : 'an oil barrel'} fills the way. Step into it to kick it`;
  return null;
}

/** Every known tile the hero can walk to without a forbidden step, and the first thing that bars the way elsewhere. */
function cleanGround(eng: GameEngine): { tiles: Uint8Array; past: string | null } {
  const floor = eng.getFloor();
  const { hero } = eng.state;
  const w = floor.width;
  const lev = hasStatus(hero.statuses, 'levitation');
  const tiles = new Uint8Array(w * floor.height);
  const queue = [hero.y * w + hero.x];
  tiles[queue[0]] = 1;
  let past: string | null = null;
  for (let q = 0; q < queue.length; q++) {
    const x = queue[q] % w;
    const y = (queue[q] / w) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        const t = getTile(floor, nx, ny);
        const j = ny * w + nx;
        if (!t?.explored || tiles[j]) continue;
        const no = forbiddenStep(eng, nx, ny);
        if (no) {
          past ??= no;
          continue;
        }
        if (!isPassable(t.type, lev) || diagonalBlocked(floor, x, y, dx, dy)) continue;
        tiles[j] = 1;
        queue.push(j);
      }
    }
  }
  return { tiles, past };
}

/** One press of Explore. Ask for `leg()`, walk it, call `after()` once per step, and ask again when it is walked. */
export class ExploreRun {
  private steps = 0;
  /** Steps taken without light: only those count towards the short dark walk. */
  private darkSteps = 0;
  private was: Levels;
  private hp: number;
  private readonly carried: Set<string>;
  private readonly depth: number;
  private readonly trail = new Set<number>();
  /** Places already walked to for nothing new: a second visit without progress ends the press. */
  private readonly visits = new Map<string, number>();

  constructor(
    private readonly memory: ExploreMemory,
    eng: GameEngine,
    private readonly allies: () => readonly Hero[] = () => [],
  ) {
    const hero = eng.state.hero;
    this.was = levels(hero);
    this.hp = hero.hp;
    this.depth = eng.state.currentDepth;
    this.carried = new Set(hero.inventory.map((i) => i.id));
    this.track(hero, eng.getFloor());
    // what is already on the map has been seen, whether or not Explore was what found it
    for (const n of notables(eng.getFloor())) memory.noticed.add(this.key(n.key));
    for (const g of eng.getFloor().groundItems) if (this.left(eng, g)) memory.noticed.add(this.key(`full:${g.item.id}`));
  }

  private key(k: string): string {
    return `${this.depth}:${k}`;
  }

  private track(hero: Hero, floor: DungeonFloor): void {
    this.trail.add(hero.y * floor.width + hero.x);
  }

  /** Gear on the ground that Explore walks past because the bag is full. A full pouch is no reason to stop. */
  private left(eng: GameEngine, g: DungeonFloor['groundItems'][number]): boolean {
    return !g.cached && Boolean(getTile(eng.getFloor(), g.x, g.y)?.explored) && !g.item.loreId && takesSlot(g.item) && !canFit(eng.state.hero, g.item);
  }

  private foe(eng: GameEngine): ExploreStop | null {
    const hero = eng.state.hero;
    const foes = eng.getVisibleEnemies().filter((e) => !e.isAlly);
    if (!foes.length) return null;
    foes.sort((a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y));
    const more = foes.length > 1 ? ` and ${foes.length - 1} more` : '';
    return { why: 'foe', text: `${foes[0].name}, ${compass(hero, foes[0])}${more}`, at: { x: foes[0].x, y: foes[0].y } };
  }

  /** Where to walk next, or why there is nowhere. */
  leg(eng: GameEngine): { x: number; y: number } | ExploreStop {
    const foe = this.foe(eng);
    if (foe) return foe;
    const floor = eng.getFloor();
    const lit = canSeeToExplore(floor, eng.state.hero, this.allies());
    if (!lit && this.darkSteps >= DARK_STEPS) return this.felt();
    const w = floor.width;
    // only ground with a clean way to it: a room past a trap waits until everything else is seen, and is then the player's call
    const clean = cleanGround(eng);
    const near = (x: number, y: number) => lit || Boolean(floor.tiles[y * w + x]?.visible) || this.trail.has(y * w + x);
    const to = eng.findAutoExploreTarget((x, y) => clean.tiles[y * w + x] === 1 && near(x, y));
    if (!to && lit && clean.past && eng.findAutoExploreTarget()) return { why: 'blocked', text: `Nothing more without a risk: ${clean.past}` };
    if (!to) return lit ? { why: 'done', text: 'Floor explored' } : { why: 'dark', text: 'Too dark to tell the way. A flame would show more' };
    const known = floor.tiles.reduce((n, t) => n + (t.explored ? 1 : 0), 0);
    const mark = `${to.x},${to.y}:${known}:${floor.groundItems.length}`;
    const seen = (this.visits.get(mark) ?? 0) + 1;
    this.visits.set(mark, seen);
    if (seen > 2 || this.steps >= MAX_STEPS) return { why: 'limit', text: 'Nothing new this way' };
    return to;
  }

  private felt(): ExploreStop {
    return { why: 'dark', text: 'You feel your way forward' };
  }

  /** Call after each step has been taken. The reason to stop, if there is one. */
  after(eng: GameEngine): ExploreStop | null {
    this.steps++;
    const hero = eng.state.hero;
    const floor = eng.getFloor();
    if (eng.state.status !== 'playing' || eng.state.currentDepth !== this.depth) return { why: 'blocked', text: '' };
    this.track(hero, floor);
    const hurt = hero.hp < this.hp;
    this.hp = hero.hp;
    const now = levels(hero);
    const line = crossed(this.was, now, hero);
    this.darkSteps = canSeeToExplore(floor, hero, this.allies()) ? 0 : this.darkSteps + 1;
    this.was = now;

    const fresh = notables(floor).filter((n) => !this.memory.noticed.has(this.key(n.key)));
    for (const n of fresh) this.memory.noticed.add(this.key(n.key));
    const full = floor.groundItems.filter((g) => this.left(eng, g) && !this.memory.noticed.has(this.key(`full:${g.item.id}`)));
    for (const g of full) this.memory.noticed.add(this.key(`full:${g.item.id}`));
    const found = hero.inventory.filter((i) => !this.carried.has(i.id));
    for (const i of found) this.carried.add(i.id);

    const foe = this.foe(eng);
    if (foe) return foe;
    if (hurt) return { why: 'harm', text: 'You took damage' };
    if (eng.getDotForecast().lethal) return { why: 'harm', text: 'A status effect could kill you' };
    if (line) return { why: 'warning', text: line };
    if (fresh.length) {
      const n = fresh[0];
      return { why: 'find', text: `${n.text}, ${compass(hero, n) || 'here'}${fresh.length > 1 ? ` (and ${fresh.length - 1} more)` : ''}`, at: { x: n.x, y: n.y } };
    }
    const better = found.find((i) => hasRarity(i) && rarityRank(itemRarity(i)) >= 2 && evaluateItem(hero, i, eng.evalCtx).verdict === 'upgrade');
    if (better) return { why: 'find', text: `${eng.getDisplayName(better)} looks better than what you wear` };
    if (full.length) return { why: 'find', text: `Gear bag full: ${eng.getDisplayName(full[0].item)} left there` };
    if (this.darkSteps >= DARK_STEPS) return this.felt();
    return null;
  }
}

/** What is still here, for "Floor explored": things left on the ground, and doors never opened. */
export function leftBehind(floor: DungeonFloor): string {
  const seen = (x: number, y: number) => getTile(floor, x, y)?.explored;
  const items = floor.groundItems.filter((g) => seen(g.x, g.y)).length;
  const all = notables(floor);
  const count = (p: string) => all.filter((n) => n.key.startsWith(p)).length;
  const say = (n: number, one: string, many: string) => (n ? [n === 1 ? one : `${n} ${many}`] : []);
  const parts = [
    ...say(items, 'an item', 'items'),
    ...say(count('chest:'), 'a chest', 'chests'),
    ...say(count('door:') + count('gate:'), 'a locked door', 'locked doors'),
    ...say(count('seal:'), 'a sealed door', 'sealed doors'),
  ];
  return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

/** The stairs down the hero knows of, or null. */
export function knownStairs(floor: DungeonFloor): { x: number; y: number } | null {
  const main = getTile(floor, floor.exit.x, floor.exit.y);
  if (main?.explored && main.type === TileType.StairsDown) return floor.exit;
  const i = floor.tiles.findIndex((t) => t.explored && t.type === TileType.StairsDown);
  return i < 0 ? null : { x: i % floor.width, y: (i / floor.width) | 0 };
}

/** The walk to the tile beside the known stairs. Never onto them: going down is the player's call. */
export function pathToStairs(eng: GameEngine, plan: (x: number, y: number) => { x: number; y: number }[]): { x: number; y: number }[] | null {
  const to = knownStairs(eng.getFloor());
  if (!to) return null;
  const path = plan(to.x, to.y);
  return path.length && path[path.length - 1].x === to.x && path[path.length - 1].y === to.y ? path.slice(0, -1) : path;
}
