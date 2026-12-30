/**
 * Phase 4 delve mechanics, shared by solo and co-op: wall sconces and firelight, ambush rooms, the wounded explorer,
 * cursed and guarded chests, and ritual altars. Everything here changes floor state that both engines already
 * serialise, so co-op clients see it through the normal state sync; the light itself (which tiles are lit) is
 * derived from `sconce.lit`, never from the renderer's lights.
 */
import { meetHeart, speaksUp } from '../floorHeart';
import { describeSeep } from '../seeps';
import { describeWorks, GLOW_RADIUS, glowing } from '../regionMechanics';
import { describeDiscovery } from './discovery';
import { createScaledMimic } from '../content';
import { ENCOUNTER_DEFS } from '../encounters';
import { adjacentOpenTile } from '../environment';
import type { EventBus } from '../events';
import { chebyshev, computeFOV, hasLineOfSight, isTileOpaque, shadowcastTiles } from '../fov';
import { findPath } from '../pathfinding';
import type { SeededRNG } from '../rng';
import { applyStatus, hasStatus, removeStatus } from '../status';
import { has } from '../talentPaths';
import { TileType, type Chest, type DungeonFloor, type Enemy, type ExplorerData, type Hero, type Item, type SconceData } from '../types';
import { EXPLORER_PLEAS } from '../npcVoices';
import { LIGHT_DRAWN, LIGHT_SHY, REGION_PROFILE, SCONCE_RADIUS } from '../variety';
import { journalEntry } from '../worldLore';
import { landmarkDef, storyDef } from '../worldPlaces';
import { noticeWorld } from './world';
import { describeRegional, tickRegional } from './regional';
import { hasFound } from '../legendaries';
import { environmentLitTiles } from '../illumination';
import { readMark } from '../spectral';

export interface DelveCtx {
  /** Pay found gold into the right purse (co-op: the party's). */
  gainGold?: (n: number) => void;
  /** The purse a trade is paid from, and paying from it (false when it is short). */
  gold?: () => number;
  spendGold?: (n: number) => boolean;
  floor: DungeonFloor;
  rng: SeededRNG;
  events: EventBus;
  difficulty: 'normal' | 'hard';
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' | 'combat') => void;
  allocId: () => string;
  /** Schedule a newly spawned foe. */
  addEnemy: (e: Enemy) => void;
  /** Tiles anyone stands on. */
  occupiedSet: () => Set<number>;
  /** Living heroes on this floor (solo: just the one). */
  heroes: () => Hero[];
  /** This hero found something hidden (gear may answer: actions/gear.ts). */
  onDiscover?: (hero: Hero) => void;
}

// ---------------------------------------------------------------------------------------------------------------
// Light
// ---------------------------------------------------------------------------------------------------------------

/** Radius, duration, and oil cost for a tossed flare. */
export const FLARE_RADIUS = 3;
export const FLARE_TURNS = 8;
export const FLARE_OIL_COST = 30;

const litCache = new WeakMap<DungeonFloor, { sig: string; near: number[]; walls: number; set: Set<number> }>();

/** What stops sight on `near`, as one number: a door that opens or shuts, steam and burnt grass all change what a lamp reaches. */
function sightHash(floor: DungeonFloor, near: readonly number[]): number {
  let h = 0;
  for (const i of near) {
    const t = floor.tiles[i];
    h = (Math.imul(h, 31) + (isTileOpaque(t) ? 1 : 0) + (t.ajar ? 2 : 0)) | 0;
  }
  return h;
}

/** Tiles lit by the floor's burning sconces, active tossed flares and waking crystals. */
export function litTiles(floor: DungeonFloor): Set<number> {
  const lit = (floor.sconces ?? []).filter((s) => s.lit);
  const flares = (floor.flares ?? []).filter((f) => f.turns > 0);
  const awake = glowing(floor);
  const sig = `${lit.map((s) => s.id).join(',')}|${flares.map((f) => `${f.x},${f.y}`).join(';')}|${awake.join(',')}`;
  const hit = litCache.get(floor);
  if (hit && hit.sig === sig && hit.walls === sightHash(floor, hit.near)) return hit.set;
  const set = new Set<number>();
  const near = new Set<number>();
  for (const s of lit) {
    for (let dy = -SCONCE_RADIUS; dy <= SCONCE_RADIUS; dy++) {
      for (let dx = -SCONCE_RADIUS; dx <= SCONCE_RADIUS; dx++) {
        const x = s.fx + dx;
        const y = s.fy + dy;
        if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) continue;
        const t = floor.tiles[y * floor.width + x];
        if (t.type === TileType.Wall || t.type === TileType.Void) continue;
        near.add(y * floor.width + x);
        if (hasLineOfSight(floor, s.fx, s.fy, x, y, SCONCE_RADIUS + 1)) set.add(y * floor.width + x);
      }
    }
  }
  for (const f of flares) {
    for (let dy = -FLARE_RADIUS; dy <= FLARE_RADIUS; dy++) {
      for (let dx = -FLARE_RADIUS; dx <= FLARE_RADIUS; dx++) {
        const x = f.x + dx;
        const y = f.y + dy;
        if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) continue;
        const t = floor.tiles[y * floor.width + x];
        if (t.type === TileType.Wall || t.type === TileType.Void) continue;
        near.add(y * floor.width + x);
        if (hasLineOfSight(floor, f.x, f.y, x, y, FLARE_RADIUS + 1)) set.add(y * floor.width + x);
      }
    }
  }
  for (const i of awake) {
    const cx = i % floor.width;
    const cy = Math.floor(i / floor.width);
    for (let y = Math.max(0, cy - GLOW_RADIUS); y <= Math.min(floor.height - 1, cy + GLOW_RADIUS); y++) {
      for (let x = Math.max(0, cx - GLOW_RADIUS); x <= Math.min(floor.width - 1, cx + GLOW_RADIUS); x++) {
        const t = floor.tiles[y * floor.width + x];
        if (t.type === TileType.Wall || t.type === TileType.Void) continue;
        near.add(y * floor.width + x);
        if (hasLineOfSight(floor, cx, cy, x, y, GLOW_RADIUS + 1)) set.add(y * floor.width + x);
      }
    }
  }
  const list = [...near];
  litCache.set(floor, { sig, near: list, walls: sightHash(floor, list), set });
  return set;
}

/** Any sconce, flare or waking crystal burning on this floor? */
const hasOwnLight = (floor: DungeonFloor): boolean =>
  Boolean(floor.sconces?.some((s) => s.lit) || floor.flares?.some((f) => f.turns > 0) || floor.works?.glow);

export function isLit(floor: DungeonFloor, x: number, y: number): boolean {
  const hasLight = hasOwnLight(floor);
  if (!hasLight) return false;
  return litTiles(floor).has(y * floor.width + x);
}

/**
 * Hero vision with the torch (gameplay depth phase 2): everything within the torch's radius, plus any firelit tile
 * (a burning sconce's or flare's glow) the hero has line of sight to within its full view. A doused hero still sees a lit hall.
 * `environment` (PvE) adds the dungeon's other fires: lava, wall torches, braziers, hearths and anything burning go on
 * showing the ground beside them when the torch is out (illumination.ts). Matches keep their fair, tuned sight.
 */
export function computeTorchFOV(floor: DungeonFloor, x: number, y: number, radius: number, fullView: number, environment = true): Set<number> {
  const hasLight = hasOwnLight(floor);
  if (radius >= fullView || (!hasLight && !environment)) return computeFOV(floor, x, y, radius, true);
  // Single shadowcast at fullView covers everything within radius (same octant/grass rules), avoiding a redundant cast.
  const far = shadowcastTiles(floor, x, y, fullView);
  const w = floor.width;
  const r2 = radius * radius;
  const near = new Set<number>();
  const lit = hasLight ? litTiles(floor) : null;
  for (const i of far) {
    const tx = i % w;
    const ty = (i - tx) / w;
    const dx = tx - x;
    const dy = ty - y;
    if (dx * dx + dy * dy <= r2 || (lit !== null && lit.has(i))) near.add(i);
  }
  if (environment) for (const i of environmentLitTiles(floor, x, y, fullView, far)) near.add(i);
  const tiles = floor.tiles;
  for (let i = 0; i < tiles.length; i++) {
    tiles[i].visible = false;
  }
  for (const i of near) {
    const t = tiles[i];
    t.visible = true;
    t.explored = true;
  }
  return near;
}

/** The unlit sconce on wall tile (x, y), if any. */
export function sconceAt(floor: DungeonFloor, x: number, y: number): SconceData | undefined {
  return floor.sconces?.find((s) => s.x === x && s.y === y);
}

/**
 * Place a burning flare at (x, y) for `turns` turns: reveals hidden traps/doors in its glow,
 * scatters light-shy foes caught inside, and lures nearby light-drawn foes toward the light.
 */
export function placeFlare(
  floor: DungeonFloor,
  x: number,
  y: number,
  turns = FLARE_TURNS,
  events?: EventBus
): { revealed: number; lured: number } {
  if (!floor.flares) floor.flares = [];
  const existing = floor.flares.find((f) => f.x === x && f.y === y);
  if (existing) existing.turns = Math.max(existing.turns, turns);
  else floor.flares.push({ x, y, turns });

  let revealed = 0;
  for (let dy = -FLARE_RADIUS; dy <= FLARE_RADIUS; dy++) {
    for (let dx = -FLARE_RADIUS; dx <= FLARE_RADIUS; dx++) {
      const tx = x + dx;
      const ty = y + dy;
      if (tx < 0 || ty < 0 || tx >= floor.width || ty >= floor.height) continue;
      if (!hasLineOfSight(floor, x, y, tx, ty, FLARE_RADIUS + 1)) continue;
      const cell = floor.tiles[ty * floor.width + tx];
      if (cell.type === TileType.DoorSecret) {
        cell.type = TileType.DoorClosed;
        cell.explored = true;
        revealed++;
      } else if (cell.type === TileType.TrapHidden) {
        cell.type = TileType.TrapRevealed;
        cell.explored = true;
        revealed++;
      }
    }
  }

  let lured = 0;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly) continue;
    const d = chebyshev(e.x, e.y, x, y);
    if (d <= FLARE_RADIUS && LIGHT_SHY.has(e.kind)) {
      applyStatus(e.statuses, 'terror', 2, 1, 'flare');
      e.aiState = 'fleeing';
      e.fleeTurns = 2;
      events?.emit({ type: 'status_applied', targetId: e.id, kind: 'terror', x: e.x, y: e.y });
    } else if (
      d <= 8 &&
      (LIGHT_DRAWN.has(e.kind) || e.aiState === 'wandering') &&
      e.aiState !== 'hunting' &&
      e.aiState !== 'fleeing' &&
      hasLineOfSight(floor, e.x, e.y, x, y, 8)
    ) {
      e.aiState = 'investigating';
      e.targetX = x;
      e.targetY = y;
      lured++;
    }
  }
  return { revealed, lured };
}

/** Drain Lantern: sealed while its bearer wades, and it flares the moment they step out onto dry ground. */
export function tickDrainLanterns(ctx: DelveCtx): void {
  for (const h of ctx.heroes()) {
    if (!hasFound(h, 'artifact_drain_lantern')) continue;
    const wet = ctx.floor.tiles[h.y * ctx.floor.width + h.x]?.type === TileType.Water;
    if (h.lanternSealed && !wet) {
      const { revealed } = placeFlare(ctx.floor, h.x, h.y, 3, ctx.events);
      ctx.log(`🏮 The Drain Lantern snaps open and flares.${revealed ? ` It shows ${revealed} hidden thing${revealed === 1 ? '' : 's'}!` : ''}`, revealed ? 'positive' : 'info');
    }
    h.lanternSealed = wet;
  }
}

/** Decay active flares each world turn, removing any that burn out. */
export function tickFlares(floor: DungeonFloor): void {
  if (!floor.flares?.length) return;
  for (const f of floor.flares) f.turns -= 1;
  floor.flares = floor.flares.filter((f) => f.turns > 0);
}

/**
 * Relight a sconce (a hero bumped its wall). The firelight picks out what the dark hid: secret seams and hidden
 * traps in its glow are revealed, light-shy foes caught in it scatter, light-drawn ones come to look, a dark room
 * is no longer dark, and a ritual completes once all of its room's sconces burn.
 */
export function lightSconce(ctx: DelveCtx, sconce: SconceData, by: string): void {
  const { floor } = ctx;
  if (sconce.lit) return;
  sconce.lit = true;
  ctx.events.emit({ type: 'sconce_lit', x: sconce.fx, y: sconce.fy, wx: sconce.x, wy: sconce.y });
  const room = floor.rooms[sconce.roomId];
  let found = 0;
  const lit = litTiles(floor);
  for (const i of lit) {
    const t = floor.tiles[i];
    if (t.type === TileType.DoorSecret) {
      t.type = TileType.DoorClosed;
      t.explored = true;
      found++;
    } else if (t.type === TileType.TrapHidden) {
      t.type = TileType.TrapRevealed;
      t.explored = true;
      found++;
    }
  }
  // hidden passages whose door sits just outside the lit area still show their seam in the firelight
  for (let dy = -(SCONCE_RADIUS + 1); dy <= SCONCE_RADIUS + 1; dy++) {
    for (let dx = -(SCONCE_RADIUS + 1); dx <= SCONCE_RADIUS + 1; dx++) {
      const x = sconce.fx + dx;
      const y = sconce.fy + dy;
      if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) continue;
      const t = floor.tiles[y * floor.width + x];
      if (t.type !== TileType.DoorSecret) continue;
      const touchesLit = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([ox, oy]) => lit.has((y + oy) * floor.width + (x + ox)));
      if (touchesLit) {
        t.type = TileType.DoorClosed;
        t.explored = true;
        found++;
      }
    }
  }
  // solo passes 'You' ("You relight"); co-op passes a player's name ("Ana relights")
  const relight = by === 'You' ? 'You relight' : `${by} relights`;
  ctx.log(
    found > 0
      ? `🔥 ${relight} the sconce. Firelight picks out ${found === 1 ? 'something the dark hid' : `${found} things the dark hid`}!`
      : `🔥 ${relight} the sconce.`,
    found > 0 ? 'positive' : 'info'
  );
  if (found > 0) ctx.events.emit({ type: 'search_pulse', x: sconce.fx, y: sconce.fy, found });
  if (room?.dark) {
    room.dark = false;
    ctx.log('The chamber is no longer dark.', 'info');
  }
  // creatures react
  let scattered = 0;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly || e.isBoss) continue;
    const d = chebyshev(e.x, e.y, sconce.fx, sconce.fy);
    if (LIGHT_SHY.has(e.kind) && lit.has(e.y * floor.width + e.x)) {
      applyStatus(e.statuses, 'terror', 3, 1, 'firelight');
      e.aiState = 'fleeing';
      e.fleeTurns = 3;
      scattered++;
    } else if (LIGHT_DRAWN.has(e.kind) && d <= 10 && e.aiState !== 'hunting') {
      e.aiState = 'investigating';
      e.targetX = sconce.fx;
      e.targetY = sconce.fy;
    }
  }
  if (scattered > 0) ctx.log(`${scattered === 1 ? 'A creature recoils' : 'Creatures recoil'} from the sudden light!`, 'positive');
  for (const h of ctx.heroes()) {
    if (chebyshev(h.x, h.y, sconce.fx, sconce.fy) <= 2 && has(h, 'ks_ashen_vigil')) {
      removeStatus(h.statuses, 'bleeding');
      removeStatus(h.statuses, 'poison');
      h.shield += 6;
      ctx.log('🕯️ Ashen Vigil: the lit sconce cleanses blood and venom and grants +6 shielding.', 'positive');
    }
  }
  checkRitual(ctx, sconce.roomId);
}

function checkRitual(ctx: DelveCtx, roomId: number): void {
  const { floor } = ctx;
  const rit = floor.rituals?.find((r) => r.roomId === roomId && !r.done);
  if (!rit) return;
  const sc = (floor.sconces ?? []).filter((s) => s.roomId === roomId);
  const litCount = sc.filter((s) => s.lit).length;
  if (litCount < sc.length) {
    ctx.log(`The altar's runes stir: ${litCount} of ${sc.length} flames burn.`, 'info');
    return;
  }
  rit.done = true;
  floor.groundItems.push({ x: rit.x, y: rit.y, item: rit.reward });
  ctx.events.emit({ type: 'explosion', x: rit.x, y: rit.y, radius: 1, color: '#c084fc' });
  ctx.log(`✨ Every flame burns. The ritual completes and ${rit.reward.name} rises onto the altar!`, 'loot');
}

// ---------------------------------------------------------------------------------------------------------------
// Ambushes and per-step checks
// ---------------------------------------------------------------------------------------------------------------

/**
 * Run after any hero moves. Shows an ambush room's clue the first time it is in view, springs the ambush when a
 * hero walks in (a sneaking hero gets to within two tiles of a lurker first), and leaves light-shy foes standing in
 * firelight exposed.
 */
export function afterHeroStep(ctx: DelveCtx): void {
  const { floor } = ctx;
  const heroes = ctx.heroes();
  if (floor.spectral?.length) for (const h of heroes) readMark(floor, h, heroes.filter((o) => o.id !== h.id), ctx.events, (t, tone) => ctx.log(t, tone));
  // #26: stepping onto a bone pile scatters/smashes it so necromancers cannot revive it
  for (const h of heroes) {
    const cell = floor.tiles[h.y * floor.width + h.x];
    if (cell?.bonePile) {
      cell.bonePile = undefined;
      ctx.log('🦴 You scatter the bone pile underfoot.', 'info');
    }
  }
  for (const amb of floor.ambushes ?? []) {
    if (amb.sprung) continue;
    const group = floor.enemies.filter((e) => e.ambushRoom === amb.roomId && e.hp > 0);
    if (group.length === 0) {
      amb.sprung = true;
      continue;
    }
    // woken some other way (noise, a spell): the trap is spent, they fight as normal
    if (group.some((e) => e.aiState !== 'sleeping')) {
      spring(ctx, amb, group, null);
      continue;
    }
    const room = floor.rooms[amb.roomId];
    if (!amb.clued && room) {
      const seen = heroes.some(() => {
        for (let y = room.y; y < room.y + room.h; y++) {
          for (let x = room.x; x < room.x + room.w; x++) {
            const t = floor.tiles[y * floor.width + x];
            if (t.roomId === amb.roomId && t.visible) return true;
          }
        }
        return false;
      });
      if (seen) {
        amb.clued = true;
        ctx.log(`⚠️ ${REGION_PROFILE[floor.region].ambushClue}`, 'danger');
      }
    }
    const trigger = heroes.find((h) => {
      const inRoom = floor.tiles[h.y * floor.width + h.x]?.roomId === amb.roomId;
      if (!inRoom) return false;
      if (!h.sneaking) return true;
      return group.some((e) => chebyshev(e.x, e.y, h.x, h.y) <= 2);
    });
    if (trigger) spring(ctx, amb, group, trigger);
  }
  // Round 2 set pieces: name the group the first time its room comes into view
  for (const enc of floor.encounters ?? []) {
    if (enc.clued) continue;
    const room = floor.rooms[enc.roomId];
    if (!room) continue;
    let seen = false;
    for (let y = room.y; y < room.y + room.h && !seen; y++) {
      for (let x = room.x; x < room.x + room.w; x++) {
        const t = floor.tiles[y * floor.width + x];
        if (t && t.roomId === enc.roomId && t.visible) {
          seen = true;
          break;
        }
      }
    }
    if (!seen) continue;
    enc.clued = true;
    const def = ENCOUNTER_DEFS.find((d) => d.id === enc.id);
    if (def && floor.enemies.some((e) => e.encounterId === enc.id && e.hp > 0)) ctx.log(`${def.icon} ${def.clue}`, 'danger');
  }
  // Handcrafted rooms: read the room's line the first time it comes into view
  for (const v of [...(floor.vignettes ?? []), ...(floor.situation ? [floor.situation] : []), ...(floor.sleepers ? [floor.sleepers] : []), ...(floor.guardPost ? [floor.guardPost] : [])]) {
    if (v.clued) continue;
    const room = floor.rooms[v.roomId];
    if (!room) continue;
    let seen = false;
    for (let y = room.y; y < room.y + room.h && !seen; y++) {
      for (let x = room.x; x < room.x + room.w; x++) {
        const t = floor.tiles[y * floor.width + x];
        if (t && t.roomId === v.roomId && t.visible) {
          seen = true;
          break;
        }
      }
    }
    if (!seen) continue;
    v.clued = true;
    ctx.log(speaksUp(floor, v) ? `📜 ${v.lore}` : v.lore, 'info');
  }
  meetHeart(floor, ctx.heroes());
  // World building: landmarks, storytelling scenes and the guttering chamber
  noticeWorld(ctx);
  tickRegional(ctx);
  tickDrainLanterns(ctx);
  // light-shy foes caught in firelight fight badly
  if (floor.sconces?.some((s) => s.lit)) {
    const lit = litTiles(floor);
    for (const e of floor.enemies) {
      if (e.hp <= 0 || e.isAlly || !LIGHT_SHY.has(e.kind)) continue;
      if (lit.has(e.y * floor.width + e.x) && !hasStatus(e.statuses, 'vulnerable')) applyStatus(e.statuses, 'vulnerable', 2, 1, 'firelight');
    }
  }
}

function spring(ctx: DelveCtx, amb: { sprung: boolean }, group: Enemy[], by: Hero | null): void {
  amb.sprung = true;
  for (const e of group) {
    e.ambushRoom = undefined;
    if (!by) continue;
    e.aiState = 'hunting';
    e.alerted = true;
    e.targetX = by.x;
    e.targetY = by.y;
    ctx.events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
  }
  if (by) ctx.log(`💀 Ambush! ${group.length} foes burst from hiding!`, 'danger');
}

// ---------------------------------------------------------------------------------------------------------------
// The wounded explorer
// ---------------------------------------------------------------------------------------------------------------

export interface ExplorerHelpCtx extends DelveCtx {
  hero: Hero;
  heroName: string;
  /** Remove one of these from the hero's pack and return its name, or null when they carry none. */
  takeOne: (templateIds: string[]) => string | null;
  giveItem: (item: Item) => void;
}

const EXPLORER_WANTS = ['oil_flask', 'ration', 'trail_jerky', 'mystery_meat', 'potion_healing'];

/**
 * Bump the explorer: the first bump hears them out, the second hands over food or a healing draught. In return they
 * mark every hidden door and trap on the floor, warn of any ambush, and give up their best find.
 */
export function bumpExplorer(ctx: ExplorerHelpCtx, explorer: ExplorerData): boolean {
  if (explorer.state === 'helped') return false;
  const asked = (explorer.askedBy ??= []);
  if (!asked.includes(ctx.hero.id)) {
    asked.push(ctx.hero.id);
    const plea = EXPLORER_PLEAS[explorer.name] ?? 'Please... food, or a healing draught. I can show you what I found down here.';
    ctx.log(`${explorer.name}: "${plea}" (Bump again to give one.)`, 'info');
    return true;
  }
  const gave = ctx.takeOne(EXPLORER_WANTS);
  if (!gave) {
    ctx.log(`${explorer.name}: "You have nothing to spare? Then go carefully."`, 'info');
    return true;
  }
  explorer.state = 'helped';
  const { floor } = ctx;
  let marked = 0;
  for (const t of floor.tiles) {
    if (t.type === TileType.DoorSecret) {
      t.type = TileType.DoorClosed;
      t.explored = true;
      marked++;
    } else if (t.type === TileType.TrapHidden) {
      t.type = TileType.TrapRevealed;
      t.explored = true;
      marked++;
    }
  }
  for (const amb of floor.ambushes ?? []) amb.clued = true;
  const warn = (floor.ambushes ?? []).some((a) => !a.sprung) ? ' "And beware: something lies in wait on this floor."' : '';
  ctx.giveItem(structuredClone(explorer.reward)); // a copy: the explorer stays on the floor with their own record of it
  ctx.events.emit({ type: 'heal', targetId: explorer.id, amount: 10, x: explorer.x, y: explorer.y });
  ctx.log(
    `${ctx.heroName} gives ${gave} to ${explorer.name}. They mark ${marked} hidden ${marked === 1 ? 'feature' : 'features'} on your map and hand over ${explorer.reward.name}.${warn}`,
    'loot'
  );
  // and, warmed a little, they tell what they saw
  const account = journalEntry(`rumor_${floor.region}`);
  if (account) {
    ctx.log(`${explorer.name}: ${account.text}`, 'info');
    ctx.events.emit({ type: 'discovery', entry: account.id, x: explorer.x, y: explorer.y });
  }
  return true;
}

// ---------------------------------------------------------------------------------------------------------------
// Chests
// ---------------------------------------------------------------------------------------------------------------

/**
 * After a chest opens: a guarded chest wakes its guardian; a cursed chest calls up a Hexbound guardian beside it and
 * saps the opener with Weakness. The richer loot has already spilled out.
 */
export function afterChestOpened(ctx: DelveCtx, chest: Chest, opener: Hero, openerName: string): void {
  const { floor } = ctx;
  if (chest.guardId) {
    const g = floor.enemies.find((e) => e.id === chest.guardId && e.hp > 0);
    if (g && g.aiState === 'sleeping') {
      g.aiState = 'hunting';
      g.alerted = true;
      g.targetX = opener.x;
      g.targetY = opener.y;
      ctx.events.emit({ type: 'enemy_alert', enemyId: g.id, state: 'alert', x: g.x, y: g.y });
      ctx.log(`The lid groans, and ${g.name} wakes!`, 'danger');
    }
  }
  if (chest.cursed) {
    chest.cursed = false;
    applyStatus(opener.statuses, 'weakness', 6, 1, 'cursed chest');
    const spot = adjacentOpenTile(floor, chest.x, chest.y, ctx.occupiedSet());
    if (spot) {
      const g = createScaledMimic(ctx.allocId(), spot.x, spot.y, floor.depth, ctx.difficulty);
      g.name = 'Hexbound Guardian';
      g.description = 'Bound to the chest by its curse. It fights for what was taken.';
      g.aiState = 'hunting';
      g.alerted = true;
      g.targetX = opener.x;
      g.targetY = opener.y;
      ctx.addEnemy(g);
    }
    ctx.events.emit({ type: 'explosion', x: chest.x, y: chest.y, radius: 1, color: '#7c3aed' });
    ctx.log(`☠️ The curse breaks over ${openerName}: weakened, and a Hexbound Guardian rises!`, 'danger');
  }
}

/** Inspect text for phase 4 things on a tile (null when there is nothing). */
export function describeDelveTile(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  const works = describeWorks(floor, x, y);
  if (works) return works;
  const seep = describeSeep(floor, x, y);
  if (seep) return seep;
  const known = describeDiscovery(floor, x, y);
  if (known) return known;
  const s = sconceAt(floor, x, y);
  if (s?.vigil && !s.lit) {
    return { title: '🕯️ Wick Vigil Lamp', detail: 'A lamplighters\' lamp, cold. Lighting it takes part of your own flame, and shows every hidden seam and snare on this floor.' };
  }
  if (s) {
    return s.lit
      ? { title: '🔥 Burning Sconce', detail: 'Its light lays bare hidden seams and traps, and light-shy creatures fight badly in it.' }
      : {
          title: 'Cold Sconce',
          detail: 'Bump the wall to relight it. Firelight reveals hidden doors and traps nearby, but draws some creatures.',
        };
  }
  const ex = floor.explorer;
  if (ex && ex.state === 'waiting' && ex.x === x && ex.y === y) {
    return { title: `🩹 ${ex.name}`, detail: 'Wounded and starving. Give them food or a healing potion and they will share what they know.' };
  }
  const chest = floor.chests.find((c) => !c.opened && c.x === x && c.y === y);
  if (chest?.cursed) return { title: '☠️ Hexed Chest', detail: 'Black runes crawl over the lid. Rich loot inside, but opening it calls up a guardian and saps your strength.' };
  if (chest?.guardId) return { title: 'Guarded Sarcophagus', detail: 'Something sleeps beside it. Opening the lid will wake it.' };
  const crateMimic = floor.mimicDisguises?.find((m) => m.x === x && m.y === y);
  if (crateMimic) {
    return {
      title: crateMimic.revealed ? '⚠️ Disguised Mimic!' : 'Supply Crate',
      detail: 'Look closely: the wooden slats are breathing softly and a faint drop of saliva glistens on the lid.',
    };
  }
  const shrineMimic = floor.shrines?.find((s) => !s.used && s.isMimic && s.x === x && s.y === y);
  if (shrineMimic) {
    return {
      title: 'Suspicious Altar',
      detail: 'The stone altar pulses faintly like warm flesh. Approach with caution.',
    };
  }
  // world building: the landmark and the remains of what happened here (never loot: anything to take is an item)
  const lm = floor.landmark;
  if (lm && x >= lm.x && y >= lm.y && x < lm.x + lm.w && y < lm.y + lm.h && lm.rows[y - lm.y][x - lm.x] !== '.') {
    const def = landmarkDef(lm.id);
    if (def) return { title: `🏛️ ${def.name}`, detail: def.caption };
  }
  const regional = describeRegional(floor, x, y);
  if (regional) return regional;
  for (const st of floor.stories ?? []) {
    if (!st.props.some((p) => Math.round(p.x) === x && Math.round(p.y) === y)) continue;
    const def = storyDef(st.id);
    const entry = def ? journalEntry(def.entry) : undefined;
    if (def && entry) return { title: entry.title, detail: `${def.line} (Remains: nothing to take but what lies among them.)` };
  }
  const rit = floor.rituals?.find((r) => r.x === x && r.y === y && !r.done);
  if (rit) {
    const sc = (floor.sconces ?? []).filter((q) => q.roomId === rit.roomId);
    return { title: 'Ritual Altar', detail: `Light every sconce in this chamber to raise its offering (${sc.filter((q) => q.lit).length}/${sc.length} lit).` };
  }
  return null;
}

/**
 * Old saves: floors made before the generator's check could leave the waiting explorer in the only way on, and with
 * nothing to give them the floor beyond was cut off for good. Move them to the nearest open tile that clears the route.
 */
export function unblockExplorer(floor: DungeonFloor): boolean {
  const ex = floor.explorer;
  const { entrance, exit } = floor;
  if (!ex || ex.state !== 'waiting' || !entrance || !exit) return false;
  const open = () => findPath(floor, entrance.x, entrance.y, exit.x, exit.y, { avoidHazards: false }).length > 0;
  if (open()) return false;
  const from = { x: ex.x, y: ex.y };
  const taken = new Set(
    [entrance, exit, ...floor.enemies, ...floor.groundItems, ...floor.chests, ...floor.shopItems, ...(floor.shrines ?? [])].map((p) => p.y * floor.width + p.x)
  );
  const spots: { x: number; y: number }[] = [];
  floor.tiles.forEach((t, i) => {
    if (t.type === TileType.Floor && !taken.has(i)) spots.push({ x: i % floor.width, y: Math.floor(i / floor.width) });
  });
  spots.sort((a, b) => chebyshev(a.x, a.y, from.x, from.y) - chebyshev(b.x, b.y, from.x, from.y));
  for (const spot of spots.slice(0, 80)) {
    ex.x = spot.x;
    ex.y = spot.y;
    if (open() && findPath(floor, entrance.x, entrance.y, ex.x, ex.y, { avoidHazards: false }).length > 0) return true;
  }
  ex.x = from.x;
  ex.y = from.y;
  return false; // something else closes the way (a locked door, a sealed room): leave them be
}

/** The explorer occupying (x, y), if they are still waiting there. */
export function explorerAt(floor: DungeonFloor, x: number, y: number): ExplorerData | undefined {
  const ex = floor.explorer;
  return ex && ex.state === 'waiting' && ex.x === x && ex.y === y ? ex : undefined;
}

/** Gameplay depth phase 4: once this share of a floor's open rooms has been seen, the way down is sensed. */
export const EXIT_SENSE_SHARE = 0.7;
const HIDDEN_ROOMS = new Set(['secret', 'barricade_vault', 'chasm_vault', 'cursed_vault', 'puzzle_vault', 'boss']);

/**
 * Exit sense (pacing): after most of a floor is explored, mark every Stairs Down on the map so the last stretch is a
 * choice, not a hunt. Returns true the turn it happens (once per floor).
 */
export function senseExit(floor: DungeonFloor): boolean {
  if (floor.exitSensed) return false;
  const exitTile = floor.tiles[floor.exit.y * floor.width + floor.exit.x];
  if (!exitTile) return false;
  const open = floor.rooms.filter((r) => !HIDDEN_ROOMS.has(r.kind));
  if (open.length < 3) return false;
  let seen = 0;
  for (const r of open) {
    const cx = Math.floor(r.x + r.w / 2);
    const cy = Math.floor(r.y + r.h / 2);
    if (floor.tiles[cy * floor.width + cx]?.explored) seen++;
  }
  if (seen / open.length < EXIT_SENSE_SHARE) return false;
  floor.exitSensed = true;
  if (exitTile.explored && (!floor.perilousStairs || floor.tiles[floor.perilousStairs.y * floor.width + floor.perilousStairs.x]?.explored)) return false;
  exitTile.explored = true;
  if (floor.perilousStairs) {
    const p = floor.tiles[floor.perilousStairs.y * floor.width + floor.perilousStairs.x];
    if (p) p.explored = true;
  }
  return true;
}
