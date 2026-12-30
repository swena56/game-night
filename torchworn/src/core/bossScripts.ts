/**
 * The five guardians, as data for the encounter framework (encounter.ts). Each one asks for something different:
 *
 *   Mire Sovereign   the ground: water feeds it and carries its surge; dry stone and the drain valves are yours
 *   Vex              light: he is strong in shadow, weak in firelight, and puts the lights out one by one
 *   Colossus         cover and patience: it can't stop a charge, and it has to cool down
 *   Sovereign Auric  the court: hold the graves shut, take his gold, and don't meet his eye
 *   Vaelor           all of it at once: the eye, the dark tide, and a light worth keeping
 *
 * Every boss fights in three stages (bossStages.ts), each opening with something in the arena to deal with. Shared by both
 * engines through runEnemyTurn. Competitive matches keep the old boss behaviour.
 */
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type Item, type RoomRect } from './types';
import { chebyshev, getTile, hasLineOfSight } from './fov';
import { relicUnmovable } from './relics';
import { createItemFromTemplate } from './content';
import { hasStatus } from './status';
import { breakStageWard, gateBossDamage, isStagedBoss, raiseStageWard, STAGE_NUMERAL, stageLines, stageName } from './bossStages';
import { releaseGas } from './environment';
import { anyHeroAt, occupiedByFoe, standable, targets, type MoveCtx, type Target } from './enemyMoves';
import { arenaSconces, arenaTiles, bossRoom, placeLit, shapeTiles, type Tiles } from './encounterShapes';
import {
  activeConditions, announce, breakLeft, conditionMult, consider, considerAll, continueWindup, FAR, FAR_PATIENCE, fell, fellPillars, openSpots, snuff, summon, tally, tickEncounter,
  partnerFor, type BossAttack, type Choice, type Condition, type Encounter, type Summon,
} from './encounter';
import { chooseTies, floorTies, hasTie, tieFacts, type TieId } from './encounterTies';

export type BossKind = 'mire_sovereign' | 'razor_phantom' | 'ironclad_colossus' | 'sovereign_auric' | 'vaelor';

/** Record an environmental boss counterplay feat once on the floor. */
export function recordFloorCounterplay(floor: DungeonFloor, id: string): void {
  const list = (floor.bossCounterplays ??= []);
  if (!list.includes(id)) list.push(id);
}

const inRoom = (floor: DungeonFloor, room: RoomRect | undefined, x: number, y: number) => !room || getTile(floor, x, y)?.roomId === room.id;
const typeAt = (floor: DungeonFloor, e: Enemy) => getTile(floor, e.x, e.y)?.type;

// -------------------------------------------------------------------------------------------------------------------
// Things they call up, and pieces of the arena they use
// -------------------------------------------------------------------------------------------------------------------

const RETAINER: Summon = { kind: 'dwarf_ghoul', name: 'Court Retainer', alive: 3, total: 7, hp: 0.06, dmg: 0.55 };
const PALE_ECHO: Summon = { kind: 'shade_duelist', name: 'Pale Echo', color: '#1e1b4b', accent: '#c4b5fd', alive: 2, total: 5, hp: 0.05, dmg: 0.4, lightBane: true };

/** Lit sconces of the arena a guardian could put out, always leaving `keep` burning. Nearest to the boss first. */
function dimTargets(c: MoveCtx, keep: number): Tiles | null {
  const lit = arenaSconces(c.floor).filter((s) => s.lit);
  if (lit.length <= keep) return null;
  const s = [...lit].sort((a, b) => chebyshev(a.fx, a.fy, c.enemy.x, c.enemy.y) - chebyshev(b.fx, b.fy, c.enemy.x, c.enemy.y) || (a.id < b.id ? -1 : 1))[0];
  const out: Tiles = [{ x: s.fx, y: s.fy }];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && inRoom(c.floor, bossRoom(c.floor), s.fx + dx, s.fy + dy) && getTile(c.floor, s.fx + dx, s.fy + dy)?.type === TileType.Floor) out.push({ x: s.fx + dx, y: s.fy + dy });
  return out;
}

/** Graves: up to three open tiles near the heroes, spread out, never boxing anyone in. */
function graves(c: MoveCtx): Tiles | null {
  const alive = c.floor.enemies.filter((e) => e.hp > 0 && e.summonerId === c.enemy.id && !e.wardFor).length;
  const left = Math.min(RETAINER.alive - alive, RETAINER.total - tally(c.enemy, `summoned_${RETAINER.name}`), 2);
  if (left <= 0) return null;
  const spots = c.rng.shuffle(arenaTiles(c.floor).filter((p) => {
    const d = Math.min(...targets(c).map((t) => chebyshev(p.x, p.y, t.hero.x, t.hero.y)));
    return d <= 4 && !occupiedByFoe(c.floor, p.x, p.y);
  }));
  const out: Tiles = [];
  for (const p of spots) if (out.length < left && out.every((q) => chebyshev(p.x, p.y, q.x, q.y) >= 2)) out.push(p);
  return out.length ? out : null;
}

function scatterTithe(c: MoveCtx, n: number): boolean {
  const room = bossRoom(c.floor);
  const have = titheCount(c.floor, room);
  if (have >= 3) return false;
  const spots = arenaTiles(c.floor).filter(
    (p) => targets(c).every((t) => chebyshev(p.x, p.y, t.hero.x, t.hero.y) >= 2) && !c.floor.groundItems.some((g) => g.x === p.x && g.y === p.y)
  );
  const alloc = c.allocId ?? (() => `tithe_${Math.floor(c.rng.next() * 1e9)}`);
  let made = 0;
  for (const p of c.rng.shuffle(spots).slice(0, n - have)) {
    const gold = createItemFromTemplate('gold', alloc(), { quantity: 15 + c.floor.depth });
    gold.cursed = true;
    gold.name = 'Tithe Gold';
    c.floor.groundItems.push({ x: p.x, y: p.y, item: gold });
    made++;
  }
  if (!made) return false;
  c.cb.addLog(`🪙 ${c.enemy.name} scatters a golden tithe. Every pile left on the floor feeds him: pick them up!`, 'boss');
  return true;
}

function titheCount(floor: DungeonFloor, room = bossRoom(floor)): number {
  return floor.groundItems.filter((g) => g.item.templateId === 'gold' && g.item.cursed && inRoom(floor, room, g.x, g.y)).length;
}

/** The Colossus' arena trick: a slam next to a charged pylon overloads it. The pylon goes dark and the Colossus reels. */
function overloadPylons(c: MoveCtx): void {
  let blown = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const t = getTile(c.floor, c.enemy.x + dx, c.enemy.y + dy);
      if (t?.type === TileType.PylonActive) {
        t.type = TileType.PylonInactive;
        blown++;
        c.events.emit({ type: 'explosion', x: c.enemy.x + dx, y: c.enemy.y + dy, radius: 1, color: '#facc15' });
      }
    }
  }
  if (!blown) return;
  recordFloorCounterplay(c.floor, 'counter_colossus');
  if (c.enemy.stageWard && !c.floor.tiles.some((t) => t.type === TileType.PylonActive)) breakStageWard(c);
  const dmg = Math.round(c.enemy.maxHp * 0.08 * blown);
  c.cb.damageEnemy(c.enemy, dmg, 'pylon overload');
  c.enemy.recoveryTurns = Math.max(c.enemy.recoveryTurns ?? 0, 2);
  c.cb.addLog(`⚡ The slam overloads the pylon! ${c.enemy.name} takes ${dmg} and staggers for 2 turns!`, 'positive');
}

/** Crack magma vents in the last arena, turning unoccupied ring tiles into lava and embers. Every bridge stays open. */
function crackMagmaVents(c: MoveCtx, stage: 2 | 3): number {
  const room = bossRoom(c.floor);
  if (!room) return 0;
  const cx = room.x + Math.floor(room.w / 2);
  const cy = room.y + Math.floor(room.h / 2);
  const [lo, hi] = stage === 2 ? [4, 5] : [2, 3];
  let cracked = 0;
  for (const p of arenaTiles(c.floor)) {
    const d = chebyshev(p.x, p.y, cx, cy);
    if (d < lo || d > hi || (p.x + p.y) % 3 !== 0 || p.x === cx || p.y === cy) continue;
    if (anyHeroAt(c, p.x, p.y) || occupiedByFoe(c.floor, p.x, p.y)) continue;
    getTile(c.floor, p.x, p.y)!.type = (p.x + p.y) % 2 === 0 ? TileType.Lava : TileType.Embers;
    c.events.emit({ type: 'explosion', x: p.x, y: p.y, radius: 1, color: '#f97316' });
    cracked++;
  }
  return cracked;
}

/** A drain valve on the arena floor (a lever tile): the water on its side of the arena runs out. Both engines call this. */
export function pullArenaValve(floor: DungeonFloor, x: number, y: number, log: (t: string, tone: 'positive' | 'info') => void): boolean {
  const room = bossRoom(floor);
  const cell = getTile(floor, x, y);
  if (!room || cell?.type !== TileType.LeverOff || cell.roomId !== room.id) return false;
  cell.type = TileType.LeverOn;
  const mid = room.x + Math.floor(room.w / 2);
  let n = 0;
  for (const p of arenaTiles(floor, [TileType.Water])) {
    if (Math.sign(p.x - mid) !== Math.sign(x - mid) && p.x !== mid) continue;
    getTile(floor, p.x, p.y)!.type = TileType.Floor;
    n++;
  }
  log(n ? `🔧 The valve grinds round and ${n} tiles of water run out of this side of the cistern.` : '🔧 The valve grinds round. There is nothing left to drain on this side.', n ? 'positive' : 'info');
  return true;
}

// -------------------------------------------------------------------------------------------------------------------
// The attacks
// -------------------------------------------------------------------------------------------------------------------

/** Draw a hero up to `max` tiles toward the boss over ground they could stand on, stopping beside it. False when they didn't move. */
function dragTo(c: MoveCtx, t: Target, max: number): boolean {
  const h = t.hero;
  if (relicUnmovable(h)) return false;
  const [x, y] = [h.x, h.y];
  for (let i = 0; i < max && chebyshev(h.x, h.y, c.enemy.x, c.enemy.y) > 1; i++) {
    const nx = h.x + Math.sign(c.enemy.x - h.x);
    const ny = h.y + Math.sign(c.enemy.y - h.y);
    if (!standable(c.floor, nx, ny) || occupiedByFoe(c.floor, nx, ny) || anyHeroAt(c, nx, ny)) break;
    h.x = nx;
    h.y = ny;
  }
  if (h.x === x && h.y === y) return false;
  c.events.emit({ type: 'actor_moved', actorId: h.id, fromX: x, fromY: y, toX: h.x, toY: h.y });
  return true;
}

const LIST: BossAttack[] = [
  // --- Mire Sovereign
  {
    id: 'tidal_slam', name: 'Tidal Slam', icon: '🌊', pose: 'swell', counter: 'Step out of the ring, or hit it hard while it swells.',
    shape: { k: 'ring', r: [2, 2, 3] }, warn: 2, range: [1, 3], open: { miss: 2 },
    effects: [{ k: 'burst', color: '#39ff14' }, { k: 'strike', mult: 1.35 }, { k: 'status', kind: 'corrosion', turns: 5, power: 1 }],
    missed: 'The slam sends water up the walls and nothing else.',
  },
  {
    id: 'undertow', name: 'Undertow', icon: '🌀', pose: 'aim', counter: 'Step sideways off the line.',
    shape: { k: 'lane', len: 5 }, warn: 1, range: [2, 5],
    effects: [{ k: 'pull' }, { k: 'strike', mult: 0.6 }], missed: 'The undertow sucks at empty floor.',
  },
  {
    id: 'ooze_rain', name: 'Ooze Rain', icon: '🟢', pose: 'throw', counter: 'Leave the marked square. It leaves water behind.',
    shape: { k: 'square', r: 1 }, warn: 1, range: [2, 7], rest: 5,
    effects: [
      { k: 'burst', color: '#39ff14', at: 'tiles' }, { k: 'strike', mult: 0.6 }, { k: 'status', kind: 'corrosion', turns: 5, power: 1 },
      { k: 'do', run: (c, tiles) => { for (const p of tiles) { const t = getTile(c.floor, p.x, p.y); if (t?.type === TileType.Floor && (p.x + p.y) % 2 === 0 && !anyHeroAt(c, p.x, p.y)) t.type = TileType.Water; } } },
    ],
  },
  {
    id: 'flood_surge', name: 'Flood Surge', icon: '💧', pose: 'command', counter: 'Get onto dry stone. A drain valve empties half the room.',
    shape: { k: 'water', r: 12 }, warn: 2, rest: 6, breakAt: 0.12,
    effects: [{ k: 'burst', color: '#22d3ee', at: 'tiles' }, { k: 'strike', mult: 1.2, label: 'surge' }, { k: 'status', kind: 'slow', turns: 2, power: 1 }],
    missed: 'The whole pool leaps at once and falls back. You are standing on dry stone.',
  },

  {
    id: 'drowning_pull', name: 'Drowning Pull', icon: '🌀', pose: 'aim', counter: 'It is reaching for you: leave the marked square, or be dragged to its feet.',
    shape: { k: 'square', r: 1 }, warn: 1, range: [FAR, 14], rest: 2,
    effects: [{ k: 'burst', color: '#22d3ee', at: 'tiles' }, { k: 'strike', mult: 0.5, label: 'pull' }, { k: 'do', run: (c, _t, hit) => { for (const t of hit) dragTo(c, t, 9); } }],
    missed: 'The water closes on nothing.',
  },

  // --- Vex, the Razor Phantom
  {
    id: 'from_the_dark', name: 'Out of the Dark', icon: '🗡️', pose: 'cast', counter: 'He can only come through shadow. Stand in firelight and he can’t; or step away, and he is in reach.',
    pick: (c) => (placeLit(c.floor, c.hero.x, c.hero.y) ? null : shapeTiles(c, { k: 'square', r: 1 })?.filter((p) => !placeLit(c.floor, p.x, p.y)) ?? null),
    warn: 1, range: [FAR, 14], rest: 2, open: { miss: 1 }, when: (c) => !c.enemy.stageWard,
    effects: [
      // he arrives first, so the blow comes from beside the marks whether or not anyone is still there
      { k: 'do', run: (c, tiles) => {
        const spot = [...tiles].sort((a, b) => chebyshev(a.x, a.y, c.hero.x, c.hero.y) - chebyshev(b.x, b.y, c.hero.x, c.hero.y) || a.y - b.y || a.x - b.x)
          .find((p) => standable(c.floor, p.x, p.y) && !anyHeroAt(c, p.x, p.y) && !occupiedByFoe(c.floor, p.x, p.y, c.enemy.id));
        if (!spot) return;
        const { x, y } = c.enemy;
        c.enemy.x = spot.x;
        c.enemy.y = spot.y;
        c.events.emit({ type: 'actor_moved', actorId: c.enemy.id, fromX: x, fromY: y, toX: spot.x, toY: spot.y });
      } },
      { k: 'burst', color: '#7f1d1d', at: 'tiles' }, { k: 'strike', mult: 0.95, label: 'cut from behind' }, { k: 'status', kind: 'bleeding', turns: 3, power: 2 },
    ],
    missed: 'Vex steps out of the shadow you just left. He is within reach.',
  },
  {
    id: 'shuriken_fan', name: 'Shuriken Fan', icon: '✴️', pose: 'throw', counter: 'Step out of the fan, or put a pillar between you.',
    shape: { k: 'fan', r: 3 }, warn: 1, range: [1, 3],
    effects: [{ k: 'strike', mult: 0.85 }, { k: 'status', kind: 'bleeding', turns: 3, power: 2, from: 2 }], missed: 'The shuriken clatter off the stone behind you.',
  },
  {
    id: 'fire_line', name: 'Fire Line', icon: '🔥', pose: 'aim', counter: 'Step off the line. Its fire is light too, and he hates that.',
    shape: { k: 'ray', len: 6 }, warn: 1, range: [1, 6],
    effects: [{ k: 'beam', color: '#f97316', style: 'fire' }, { k: 'ignite', where: 'all' }, { k: 'strike', mult: 0.75 }, { k: 'status', kind: 'burning', turns: 3, power: 1 }],
  },
  {
    id: 'shadow_step', name: 'Gloamwalk', icon: '💨', pose: 'cast', counter: 'He can only step into the dark. Keep the sconces lit.', warn: 0,
    now: (c) => {
      if (c.enemy.stageWard) return false; // he holds his ground behind his afterimages
      const spots = openSpots(c, (p) => targets(c).every((t) => chebyshev(p.x, p.y, t.hero.x, t.hero.y) >= 3) && !placeLit(c.floor, p.x, p.y));
      if (!spots.length) {
        // nowhere dark to vanish into: the light pins him
        c.enemy.recoveryTurns = Math.max(c.enemy.recoveryTurns ?? 0, 2);
        recordFloorCounterplay(c.floor, 'counter_vex');
        c.cb.addLog(`${c.enemy.name} reaches for the shadows, but the firelight pins him in place! Strike now!`, 'positive');
        return true;
      }
      const dst = c.rng.pick(spots);
      c.events.emit({ type: 'actor_moved', actorId: c.enemy.id, fromX: c.enemy.x, fromY: c.enemy.y, toX: dst.x, toY: dst.y });
      c.enemy.x = dst.x;
      c.enemy.y = dst.y;
      c.cb.addLog(`${c.enemy.name} melts into the dark and steps out somewhere else. Lit ground is closed to him.`, 'boss');
      return true;
    },
  },
  {
    id: 'snuff_flame', name: 'Snuff the Flame', icon: '🌫️', pose: 'snuff', counter: 'Hit him now and the light stays on.',
    pick: (c) => dimTargets(c, 0), warn: 1, arena: true, rest: 3, breakAt: 0.05,
    effects: [{ k: 'strike', mult: 0.4 }, { k: 'snuff' }],
  },
  {
    id: 'lights_out', name: 'Lights Out', icon: '🌑', pose: 'cast', counter: 'Stand in firelight: any sconce, wall torch or open flame.',
    shape: { k: 'dark', r: 4 }, warn: 2, blind: true, arena: true, rest: 4, breakAt: 0.12, open: { always: 1, miss: 2 },
    effects: [{ k: 'burst', color: '#7f1d1d', at: 'tiles' }, { k: 'strike', mult: 1.4, label: 'cut from the dark' }, { k: 'mind', loss: 8 }],
    missed: 'Blades flash through every shadow in the yard. None of them reach the light.',
  },

  // --- The Ironclad Colossus
  {
    id: 'overdrive_slam', name: 'Overdrive Slam', icon: '💥', pose: 'slam', counter: 'Walk out of the ring, or stand behind a pillar.',
    shape: { k: 'ring', r: [2, 2, 3] }, warn: 2, range: [1, 3], breakAt: 0.12, open: { miss: 1, always: 1 }, wrecks: true,
    effects: [
      { k: 'burst', color: '#f59e0b', r: 3 }, { k: 'strike', mult: 1.3 }, { k: 'push' }, { k: 'wreck' },
      { k: 'do', run: (c) => { tally(c.enemy, 'heat', 1); overloadPylons(c); } },
    ],
  },
  {
    id: 'piston_line', name: 'Piston Drive', icon: '🔩', pose: 'charge', counter: "It can't stop: put a pillar at the end of the line.",
    shape: { k: 'lane', len: [5, 6, 7] }, warn: 1, range: [1, 7], wrecks: true,
    effects: [{ k: 'charge', stun: 3 }, { k: 'strike', mult: 1.1 }, { k: 'push' }, { k: 'do', run: (c) => { tally(c.enemy, 'heat', 1); overloadPylons(c); } }],
    missed: 'The Colossus thunders past.',
  },
  {
    id: 'steam_vent', name: 'Steam Vent', icon: '♨️', pose: 'vent', counter: 'Stand on a diagonal: the jets only run straight.',
    shape: { k: 'cross', at: 'self', r: 4 }, warn: 1, range: [1, 4], rest: 4,
    effects: [{ k: 'gas', r: 1, density: 1.2 }, { k: 'strike', mult: 0.9 }, { k: 'do', run: (c) => { tally(c.enemy, 'heat', 1); } }],
  },
  {
    id: 'aftershock', name: 'Aftershock', icon: '💢', pose: 'slam', counter: 'One diagonal step off the cross.',
    shape: { k: 'cross', at: 'hero', r: 2 }, warn: 1, range: [1, 7], rest: 3,
    effects: [{ k: 'burst', color: '#f59e0b', at: 'tiles' }, { k: 'strike', mult: 1.15, label: 'aftershock' }, { k: 'status', kind: 'slow', turns: 2, power: 1 }],
  },
  {
    id: 'cool_down', name: 'Core Vent', icon: '🌡️', pose: 'vent', counter: 'Its plates are open. Hit it with everything.', warn: 0, blind: true,
    when: (c) => tally(c.enemy, 'heat') >= 3,
    now: (c) => {
      c.enemy.tally!.heat = 0;
      c.enemy.recoveryTurns = Math.max(c.enemy.recoveryTurns ?? 0, 3);
      tally(c.enemy, 'core_open');
      c.enemy.tally!.core_open = 1;
      c.events.emit({ type: 'boss_attack', kind: c.enemy.kind, enemyId: c.enemy.id, x: c.enemy.x, y: c.enemy.y, move: 'cool_down', pose: 'vent', result: 'missed', tiles: [] });
      c.cb.addLog(`🌡️ ${c.enemy.name} overheats! Its plates slide open to cool the core. Strike it now!`, 'positive');
      return true;
    },
  },

  // --- Sovereign Auric
  {
    id: 'bone_lance', name: 'Bone Lance', icon: '🦴', pose: 'aim', counter: 'Step off the line, or keep a statue between you.',
    shape: { k: 'ray', len: 7 }, warn: 1, range: [1, 7], effects: [{ k: 'beam', color: '#fde68a', style: 'arcane' }, { k: 'strike', mult: 0.85 }], missed: 'The bone lance shatters on the far wall.',
  },
  {
    id: 'necrotic_nova', name: 'Necrotic Nova', icon: '💀', pose: 'swell', counter: 'Two steps back, or break it.',
    shape: { k: 'ring', r: 2 }, warn: 2, range: [1, 2], open: { miss: 2 },
    effects: [{ k: 'burst', color: '#a855f7' }, { k: 'strike', mult: 1.05 }, { k: 'status', kind: 'weakness', turns: 4, power: 1 }],
  },
  {
    id: 'gilded_verdict', name: 'Gilded Verdict', icon: '⚖️', pose: 'cast', counter: 'One diagonal step off the cross.',
    shape: { k: 'cross', at: 'hero', r: 2 }, warn: 2, range: [1, 8], rest: 4,
    effects: [{ k: 'burst', color: '#fde68a', at: 'tiles' }, { k: 'strike', mult: 0.85, label: 'verdict' }, { k: 'status', kind: 'bleeding', turns: 3, power: 1 }],
  },
  {
    id: 'raise_court', name: 'Raise the Court', icon: '👑', pose: 'command', counter: 'Stand on a grave to keep it shut.',
    pick: graves, warn: 2, arena: true, rest: 5, effects: [{ k: 'summon', what: RETAINER }],
  },
  {
    id: 'royal_decree', name: 'Royal Decree', icon: '👁️', pose: 'gaze', counter: 'Get out of his sight: behind a statue, or right out of the lines.',
    shape: { k: 'gaze', r: 9 }, warn: 2, rest: 6, breakAt: 0.12, open: { always: 1, miss: 2 },
    effects: [{ k: 'burst', color: '#fde68a', r: 3 }, { k: 'strike', mult: 0.6, label: 'decree' }, { k: 'mind', loss: 14 }, { k: 'status', kind: 'weakness', turns: 5, power: 1 }],
    missed: '"KNEEL." Nobody is in sight to do it.',
  },
  {
    id: 'royal_summons', name: 'Royal Summons', icon: '⚜️', pose: 'command', counter: '“Approach.” Leave the marked square, or stand before the throne.',
    shape: { k: 'square', r: 1 }, warn: 1, range: [FAR, 14], rest: 2,
    effects: [{ k: 'burst', color: '#fde68a', at: 'tiles' }, { k: 'strike', mult: 0.45, label: 'summons' }, { k: 'do', run: (c, _t, hit) => { for (const t of hit) dragTo(c, t, 14); } }],
    missed: '“Approach.” Nobody does.',
  },
  { id: 'tithe', name: 'Golden Tithe', icon: '🪙', pose: 'command', counter: 'Pick the gold up. Every pile feeds him.', warn: 0, rest: 6, now: (c) => scatterTithe(c, 3) },

  // --- Vaelor
  {
    id: 'cosmic_beam', name: 'Cosmic Beam', icon: '⚡', pose: 'aim', counter: 'Off the line, or behind stone. It brings pillars down.',
    shape: { k: 'ray', len: 10 }, warn: 1, range: [1, 9], wrecks: true,
    effects: [{ k: 'beam', color: '#f43f5e', style: 'lightning' }, { k: 'strike', mult: 1.1 }, { k: 'wreck' }], missed: 'The cosmic beam scorches the stone where you stood.',
  },
  {
    id: 'rift_cross', name: 'Rift Cross', icon: '✚', pose: 'cast', counter: 'One diagonal step.',
    shape: { k: 'cross', at: 'hero', r: 2 }, warn: 1, range: [1, 8],
    effects: [{ k: 'burst', color: '#c084fc', at: 'tiles' }, { k: 'strike', mult: 0.85 }, { k: 'status', kind: 'burning', turns: 2, power: 1 }],
  },
  {
    id: 'rift_rain', name: 'Rift Rain', icon: '☄️', pose: 'throw', counter: 'Leave the square. The middle of it burns after.',
    shape: { k: 'square', r: 1 }, warn: 1, range: [1, 8], effects: [{ k: 'ignite', where: 'middle' }, { k: 'strike', mult: 0.85 }],
  },
  {
    id: 'cinder_ring', name: 'Cinder Ring', icon: '🔥', pose: 'cast', counter: 'Step clear of the marked ring before it closes.',
    shape: { k: 'ring', r: [2, 2, 3] }, warn: 2, range: [1, 4], rest: 4,
    effects: [{ k: 'burst', color: '#f43f5e' }, { k: 'strike', mult: 1.1, label: 'cinder ring' }, { k: 'status', kind: 'burning', turns: 3, power: 1 }],
  },
  {
    id: 'open_gaze', name: 'The Open Eye', icon: '👁️', pose: 'gaze', counter: 'Break its line of sight with a pillar, or strike the eye while it stares.',
    shape: { k: 'gaze', r: 10 }, warn: 2, rest: 7, breakAt: 0.07, open: { always: 1, miss: 2 },
    effects: [{ k: 'strike', mult: 0.5, label: 'gaze' }, { k: 'mind', loss: 16 }], missed: 'The eye sweeps the hall and finds only stone.',
  },
  {
    id: 'the_pull', name: 'The Pull', icon: '🫴', pose: 'gaze', counter: 'It draws in whoever keeps away. Put a pillar between you.', warn: 0, rest: 2,
    // it moves people and hurts nobody: whatever comes next is marked from where they end up
    now: (c) => {
      let n = 0;
      for (const t of targets(c)) {
        if (t.hero.hp <= 0 || chebyshev(t.hero.x, t.hero.y, c.enemy.x, c.enemy.y) < FAR || !hasLineOfSight(c.floor, c.enemy.x, c.enemy.y, t.hero.x, t.hero.y, 14)) continue;
        if (dragTo(c, t, 2)) n++;
      }
      if (!n) return false;
      c.cb.addLog('🫴 The hall leans toward the eye, and the floor slides away under your feet.', 'danger');
      return true;
    },
  },
  {
    id: 'pale_echoes', name: 'Pale Echoes', icon: '🫥', pose: 'command', counter: 'They burn away in firelight. Lead them to a sconce.', warn: 0, blind: true, rest: 7,
    // it calls to whoever is closest to breaking: a frayed mind is answered by two, a steady one by one
    now: (c) => {
      const prey = targets(c).filter((t) => t.hero.hp > 0).sort((a, b) => (a.hero.sanity ?? 100) - (b.hero.sanity ?? 100))[0]?.hero;
      if (!prey) return false;
      const want = (prey.sanity ?? 100) < 40 || hasTie(c.floor, 'lean_dark') ? 2 : 1;
      const spots = c.rng.shuffle(openSpots(c, (p) => { const d = chebyshev(p.x, p.y, prey.x, prey.y); return d >= 3 && d <= 5 && !placeLit(c.floor, p.x, p.y); }));
      const n = summon(c, PALE_ECHO, spots.slice(0, want));
      if (!n) return false;
      c.cb.addLog(`🫥 ${n === 1 ? 'Something with your face steps' : 'Two things with your face step'} out of the dark. They cannot stand firelight.`, 'boss');
      return true;
    },
  },
  {
    id: 'devour_light', name: 'Devour the Light', icon: '🕯️', pose: 'snuff', counter: 'Hurt it and it lets the flame go. A dead sconce can be lit again.',
    pick: (c) => dimTargets(c, hasTie(c.floor, 'lean_flame') || hasTie(c.floor, 'lean_balance') ? 2 : 1), warn: 2, arena: true, blind: true, rest: 4, breakAt: 0.06,
    effects: [{ k: 'strike', mult: 0.4 }, { k: 'snuff' }],
  },
  {
    id: 'dark_tide', name: 'The Dark Tide', icon: '🌑', pose: 'cast', counter: 'Stand in the light of a sconce, a flame or the lava.',
    shape: { k: 'dark', r: 4 }, warn: 2, blind: true, arena: true, rest: 5, breakAt: 0.12, open: { always: 2 },
    effects: [{ k: 'burst', color: '#312e81', at: 'tiles' }, { k: 'strike', mult: 1.4, label: 'dark tide' }, { k: 'mind', loss: 12 }],
    missed: 'The tide breaks on the edge of the light and goes out again.',
  },
];
export const BOSS_ATTACKS: Readonly<Record<string, BossAttack>> = Object.fromEntries(LIST.map((a) => [a.id, a]));

// -------------------------------------------------------------------------------------------------------------------
// The guardians
// -------------------------------------------------------------------------------------------------------------------

const open = (_f: DungeonFloor, b: Enemy) => (b.recoveryTurns ?? 0) > 0;

export const BOSS_SCRIPTS: Record<BossKind, Encounter> = {
  mire_sovereign: {
    attacks: ['tidal_slam', 'undertow', 'ooze_rain', 'flood_surge', 'drowning_pull'],
    reach: 'drowning_pull',
    rotation: [['tidal_slam', 'undertow'], ['ooze_rain', 'tidal_slam', 'undertow'], ['flood_surge', 'tidal_slam', 'undertow', 'ooze_rain']],
    cooldown: [2, 2, 1],
    presses: 2,
    pairs: {
      ooze_rain: [{ with: 'undertow', counter: 'Out of the square, and not along the line to it.' }],
      tidal_slam: [{ with: 'flood_surge', counter: 'Out of the ring, onto dry stone.', late: true }, { with: 'ooze_rain', counter: 'Out of the ring and out of the square.' }],
      undertow: [{ with: 'ooze_rain', counter: 'Sideways, and clear of the square.' }],
    },
    basic: [1.1, 1.2, 1.3],
    weight: 1.7,
    conditions: [
      { id: 'soaked', icon: '💧', label: 'In the water', text: 'It drinks the pool: hurt 25% less, and healing. Draw it onto dry stone.', mult: 0.75, when: (f, b) => typeAt(f, b) === TileType.Water },
      { id: 'boiling', icon: '🔥', label: 'Boiling', text: 'On fire: hurt 25% more.', mult: 1.25, when: (_f, b) => hasStatus(b.statuses, 'burning') },
    ],
    onPhase: (c, stage) => {
      // the water rises in rings from the walls inward (it regenerates standing in water: fight it on dry stone)
      const room = bossRoom(c.floor);
      if (!room) return;
      const cx = room.x + Math.floor(room.w / 2);
      const cy = room.y + Math.floor(room.h / 2);
      const [lo, hi] = stage === 2 ? [5, 6] : [3, 4];
      let n = 0;
      for (const p of arenaTiles(c.floor)) {
        const d = chebyshev(p.x, p.y, cx, cy);
        if (d >= lo && d <= hi && (p.x + p.y) % 2 === 0) {
          getTile(c.floor, p.x, p.y)!.type = TileType.Water;
          n++;
        }
      }
      for (const p of arenaTiles(c.floor, [TileType.LeverOn])) getTile(c.floor, p.x, p.y)!.type = TileType.LeverOff;
      if (stage === 3) fellPillars(c, 2);
      c.cb.addLog(`🌊 The cistern floods (${n} tiles)! The Sovereign heals in water. Step on a drain valve to empty that side.`, 'boss');
    },
  },
  razor_phantom: {
    attacks: ['shuriken_fan', 'fire_line', 'shadow_step', 'snuff_flame', 'lights_out', 'from_the_dark'],
    reach: 'from_the_dark',
    rotation: [['shuriken_fan', 'snuff_flame', 'shadow_step'], ['fire_line', 'shuriken_fan', 'snuff_flame', 'shadow_step'], ['lights_out', 'shadow_step', 'shuriken_fan', 'snuff_flame', 'fire_line']],
    cooldown: [2, 1, 1],
    presses: 2,
    basic: [0.95, 1.05, 1.15],
    pairs: {
      lights_out: [{ with: 'shuriken_fan', counter: 'Into firelight, but not in front of him.' }, { with: 'fire_line', counter: 'Into firelight, but off his line.' }],
      fire_line: [{ with: 'shuriken_fan', counter: 'Off the line and out of the fan.' }, { with: 'snuff_flame', counter: 'Off the line. Hit him now and the light stays on.' }],
      shuriken_fan: [{ with: 'snuff_flame', counter: 'Out of the fan. Hit him now and the light stays on.' }],
    },
    weight: 1.8,
    conditions: [
      { id: 'shadowed', icon: '🌑', label: 'In shadow', text: 'Half there: hurt 30% less. Light the sconce nearest him.', mult: 0.7, when: (f, b) => !placeLit(f, b.x, b.y) },
      { id: 'lit', icon: '🕯️', label: 'In the light', text: 'Firelight makes him solid: hurt 20% more.', mult: 1.2, when: (f, b) => placeLit(f, b.x, b.y) },
    ],
    onPhase: (c, stage) => {
      if (stage === 3) {
        const burning = arenaSconces(c.floor).filter((s) => s.lit);
        // one flame holds for a hero who kept the watch's lamps: the one nearest them
        const kept = hasTie(c.floor, 'relief') ? nearestSconce(burning, c.hero) : undefined;
        const lit = burning.filter((s) => s !== kept);
        for (const s of lit) snuff(c, s);
        fellPillars(c, 2);
        if (kept) c.cb.addLog('🌑 Vex reaches for every sconce in the yard, and one of them will not go out. Light the others too, and his watch is over.', 'boss');
        else c.cb.addLog(`🌑 Vex puts out ${lit.length ? 'every sconce in the yard' : 'the last of the light'}. Only the wall torches burn. Relight the sconces to deny him the shadows!`, 'boss');
      } else {
        const fallen = fellPillars(c, 1);
        const ground = openSpots(c, () => true);
        for (const p of ground.filter((_, i) => i % 7 === 0).slice(0, 4)) {
          const cell = getTile(c.floor, p.x, p.y)!;
          cell.oil = Math.max(cell.oil ?? 0, 8);
        }
        c.cb.addLog(`🔥 Vex spills oil across the yard${fallen ? ' and topples a pillar' : ''}. Watch the fire lines!`, 'boss');
      }
    },
    everyTurn: standDown,
  },
  ironclad_colossus: {
    attacks: ['overdrive_slam', 'piston_line', 'steam_vent', 'aftershock', 'cool_down'],
    reach: 'piston_line',
    rotation: [['cool_down', 'overdrive_slam', 'piston_line'], ['cool_down', 'piston_line', 'aftershock', 'overdrive_slam', 'steam_vent'], ['cool_down', 'overdrive_slam', 'aftershock', 'steam_vent', 'piston_line']],
    cooldown: [1, 1, 0],
    presses: 2,
    basic: [1.15, 1.25, 1.35],
    weight: 1.6,
    pairs: {
      overdrive_slam: [{ with: 'aftershock', counter: 'Out of the ring, and one diagonal step off the cross.' }, { with: 'steam_vent', counter: 'Out of the ring, and not straight out: on a diagonal.' }],
      piston_line: [{ with: 'aftershock', counter: 'Off its line, and one diagonal step off the cross.' }, { with: 'steam_vent', counter: 'Off its line, and off the other three jets.' }],
      steam_vent: [{ with: 'piston_line', counter: 'Onto a diagonal, off its line.' }],
    },
    conditions: [
      { id: 'core_open', icon: '🌡️', label: 'Core open', text: 'Its plates are open to cool: hurt 35% more.', mult: 1.35, when: (f, b) => open(f, b) && (b.tally?.core_open ?? 0) > 0 },
      { id: 'plated', icon: '🛡️', label: 'Plates shut', text: 'Hurt 15% less until it overheats, crashes or reels.', mult: 0.85, when: (f, b) => !open(f, b) },
    ],
    everyTurn: (c) => {
      if (!(c.enemy.recoveryTurns ?? 0) && c.enemy.tally?.core_open) c.enemy.tally.core_open = 0;
    },
    onPhase: (c) => {
      // one corner pylon charges each stage: lure the Colossus next to it and let it slam
      const room = bossRoom(c.floor);
      const lit = c.floor.tiles.some((t) => t.type === TileType.PylonActive);
      const p = lit ? undefined : arenaTiles(c.floor, [TileType.PylonInactive]).sort((a, b) => chebyshev(a.x, a.y, c.enemy.x, c.enemy.y) - chebyshev(b.x, b.y, c.enemy.x, c.enemy.y))[0];
      if (p && inRoom(c.floor, room, p.x, p.y)) getTile(c.floor, p.x, p.y)!.type = TileType.PylonActive;
      releaseGas(c.floor, c.enemy.x, c.enemy.y, 1, 1);
      c.cb.addLog('⚡ A corner pylon charges! Smash it, or lure the Colossus beside it: its own slam will overload it.', 'boss');
    },
  },
  sovereign_auric: {
    attacks: ['bone_lance', 'necrotic_nova', 'gilded_verdict', 'raise_court', 'royal_decree', 'tithe', 'royal_summons'],
    reach: 'royal_summons',
    rotation: [['bone_lance', 'necrotic_nova', 'raise_court'], ['royal_decree', 'gilded_verdict', 'necrotic_nova', 'raise_court', 'bone_lance'], ['tithe', 'royal_decree', 'gilded_verdict', 'necrotic_nova', 'bone_lance', 'raise_court']],
    cooldown: [3, 5, 4],
    presses: 3,
    basic: [1.05, 1.15, 1.25],
    pairs: {
      royal_decree: [{ with: 'bone_lance', counter: 'Out of his sight and off the line.' }],
      necrotic_nova: [{ with: 'gilded_verdict', counter: 'Two steps back, and off the cross.' }, { with: 'bone_lance', counter: 'Two steps back, and off the line.' }],
      raise_court: [{ with: 'bone_lance', counter: 'Off the line. A grave you stand on stays shut.' }],
      bone_lance: [{ with: 'gilded_verdict', counter: 'Off the line and one diagonal step off the cross.' }],
    },
    weight: 2,
    conditions: [
      { id: 'attended', icon: '👑', label: 'Attended', text: 'A retainer at his side takes part of each blow: hurt 20% less.', mult: 0.8, when: (f, b) => f.enemies.some((e) => e.hp > 0 && e.summonerId === b.id && !e.wardFor && chebyshev(e.x, e.y, b.x, b.y) <= 1) },
      { id: 'bankrupt', icon: '🪙', label: 'Bankrupt', text: 'No tithe left on the floor: hurt 25% more.', mult: 1.25, when: (f, b) => (b.bossPhase ?? 1) >= 3 && titheCount(f) === 0 },
    ],
    onPhase: (c, stage) => {
      // stage II's court is the ward itself (bossStages.ts)
      if (stage === 3) scatterTithe(c, 3);
      else if (hasTie(c.floor, 'full_purse')) scatterTithe(c, 2);
      c.cb.addLog(`👑 The Sovereign ${stage === 2 ? 'calls his court' : 'pays himself in gold'}!`, 'boss');
    },
    everyTurn: (c) => {
      const piles = titheCount(c.floor);
      if (!piles || c.enemy.hp >= c.enemy.maxHp) return;
      const heal = Math.max(1, Math.round(c.enemy.maxHp * 0.005)) * piles;
      c.enemy.hp = Math.min(c.enemy.maxHp, c.enemy.hp + heal);
      c.events.emit({ type: 'heal', targetId: c.enemy.id, amount: heal, x: c.enemy.x, y: c.enemy.y });
    },
  },
  vaelor: {
    attacks: ['cosmic_beam', 'rift_cross', 'rift_rain', 'cinder_ring', 'open_gaze', 'pale_echoes', 'devour_light', 'dark_tide', 'the_pull'],
    reach: 'the_pull',
    rotation: [
      ['cosmic_beam', 'open_gaze', 'rift_cross'],
      ['rift_cross', 'cinder_ring', 'pale_echoes', 'cosmic_beam', 'rift_rain', 'open_gaze'],
      ['dark_tide', 'cosmic_beam', 'devour_light', 'open_gaze', 'cinder_ring', 'rift_cross', 'pale_echoes'],
    ],
    cooldown: [2, 2, 1],
    presses: 3,
    basic: [0.75, 0.9, 1],
    pairs: {
      dark_tide: [{ with: 'rift_cross', counter: 'Into the light, and off the cross.' }],
      cosmic_beam: [{ with: 'cinder_ring', counter: 'Off the line and out of the ring.' }, { with: 'rift_rain', counter: 'Off the line and out of the square.' }],
      open_gaze: [{ with: 'rift_rain', counter: 'Behind stone, and out of the square.' }],
      rift_cross: [{ with: 'devour_light', counter: 'Off the cross. Hurt it and it lets the flame go.', late: true }, { with: 'rift_rain', counter: 'Two steps, clear of the square and the cross.' }],
    },
    weight: 1.6,
    conditions: [
      { id: 'staring', icon: '👁️', label: 'Eye open', text: 'While it stares it can be hurt: 30% more.', mult: 1.3, when: (_f, b) => b.windup?.moveId === 'open_gaze' || b.windup?.moveId === 'cosmic_beam' },
      { id: 'veiled', icon: '🌑', label: 'Veiled', text: 'It hides in the dark it made: hurt 25% less. Light the sconces.', mult: 0.75, when: (f, b) => Boolean(f.eclipse) && !placeLit(f, b.x, b.y) },
    ],
    onPhase: (c, stage) => {
      const vents = crackMagmaVents(c, stage);
      if (stage === 3) {
        c.floor.eclipse = true;
        for (const s of arenaSconces(c.floor)) {
          s.lit = true;
          s.snuffed = undefined;
        }
        fellPillars(c, 1);
        c.cb.addLog(`🌑 Vaelor eclipses the hall${vents ? ' and cracks the floor with magma' : ''}! Your torch shrinks, but the sconces still burn. Keep them lit and fight from their light.`, 'boss');
      } else {
        c.cb.addLog(`☄️ Vaelor tears the sky open${vents ? ` and cracks ${vents} magma vent${vents > 1 ? 's' : ''} across the hall` : ''}!`, 'boss');
      }
    },
  },
};

/** The fight as this floor's ties have it: the script, with what the run so far changes about it. */
export function scriptFor(floor: Pick<DungeonFloor, 'ties'>, kind: BossKind): Encounter {
  const base = BOSS_SCRIPTS[kind];
  if (!floor.ties?.ids.length) return base;
  const tie = (...ids: TieId[]) => ids.some((id) => hasTie(floor, id));
  const out = { ...base };
  if (tie('oil_on_you')) out.patience = FAR_PATIENCE;
  if (tie('borrowed_fire', 'lean_rest', 'lean_balance', 'expected')) out.patience = FAR_PATIENCE - 1;
  if (tie('lean_flame', 'lean_balance')) out.rotation = [base.rotation[0], [...base.rotation[1], 'devour_light'], base.rotation[2]];
  if (tie('lean_dark')) out.conditions = base.conditions.map((k) => (k.id === 'veiled' ? { ...k, mult: 0.9, text: 'It hides in the dark it made, but not well from you: hurt 10% less.' } : k));
  return out;
}

/** What each tie does at the moment the guardian wakes. The rest are read where they matter (scriptFor, bossStages.ts). */
const ON_WAKE: Partial<Record<TieId, (c: MoveCtx) => void>> = {
  sluice_open: (c) => {
    const near = arenaTiles(c.floor, [TileType.LeverOff]).sort((a, b) => chebyshev(a.x, a.y, c.hero.x, c.hero.y) - chebyshev(b.x, b.y, c.hero.x, c.hero.y) || a.x - b.x)[0];
    if (near) pullArenaValve(c.floor, near.x, near.y, () => {});
  },
  dark_told_him: (c) => {
    const s = nearestSconce(arenaSconces(c.floor).filter((x) => x.lit), c.enemy);
    if (s) snuff(c, s);
  },
  ringed_flame: (c) => { tally(c.enemy, 'heat', 1); },
  // counted as already called, or as not yet: the caps themselves stay where they are
  laid_to_rest: (c) => { tally(c.enemy, `summoned_${RETAINER.name}`, 3); },
  lean_dark: (c) => { tally(c.enemy, `summoned_${PALE_ECHO.name}`, -2); },
};

function nearestSconce<T extends { id: string; fx: number; fy: number }>(list: T[], to: { x: number; y: number }): T | undefined {
  return [...list].sort((a, b) => chebyshev(a.fx, a.fy, to.x, to.y) - chebyshev(b.fx, b.fy, to.x, to.y) || (a.id < b.id ? -1 : 1))[0];
}

/** Once, as a guardian first turns on the heroes: what it knows of them is settled, said and done. Costs no turn. */
function wake(c: MoveCtx): void {
  const { floor, enemy: e } = c;
  if (floor.ties?.woke || !isScriptedBoss(e.kind)) return;
  // a fight already under way in an older save goes on as it was
  // (one that has made a move has its place in the round; one only wounded, by a shot from the door, has not)
  const late = !floor.ties && ((e.bossPhase ?? 1) > 1 || e.bossMoveIdx !== undefined);
  const run = c.run?.();
  const ids = floor.ties?.ids ?? (run && !late ? chooseTies(e.kind, tieFacts(run, Math.max(0, ...targets(c).map((t) => t.hero.gold ?? 0))), run.config?.challenges?.includes('forewarned')) : []);
  floor.ties = { ids, woke: true };
  if (!late) c.events.emit({ type: 'boss_awake', kind: e.kind, enemyId: e.id, x: e.x, y: e.y, name: e.name });
  for (const t of floorTies(floor)) {
    ON_WAKE[t.id]?.(c);
    c.cb.addLog(`${t.icon} ${t.said}`, t.side === 'help' ? 'positive' : 'boss');
  }
}

/**
 * Vex's other way out (tie 'relief'): he has only ever been waiting for somebody to take over the watch. Every sconce of
 * the yard burning at once, in his last stage and with his afterimages gone, and he goes off duty.
 */
export function reliefProgress(floor: DungeonFloor, boss: Enemy): { lit: number; of: number } | null {
  if (boss.kind !== 'razor_phantom' || (boss.bossPhase ?? 1) < 3 || !hasTie(floor, 'relief')) return null;
  const all = arenaSconces(floor);
  return all.length >= 3 ? { lit: all.filter((s) => s.lit).length, of: all.length } : null;
}

function standDown(c: MoveCtx): void {
  const p = reliefProgress(c.floor, c.enemy);
  if (!p || p.lit < p.of || c.enemy.stageWard || c.enemy.hp <= 0) return;
  recordFloorCounterplay(c.floor, 'counter_vex');
  c.cb.addLog('🎖️ Every lamp in the yard is burning. Vex looks round at them, one after another, and lowers his blades. "Then I am off duty."', 'positive');
  c.cb.damageEnemy(c.enemy, c.enemy.maxHp * 3, 'relief');
}

export function isScriptedBoss(kind: EnemyKind): kind is BossKind {
  return kind in BOSS_SCRIPTS;
}

export function bossMoveName(id: string): { name: string; icon: string } | undefined {
  const m = BOSS_ATTACKS[id];
  return m ? { name: m.name, icon: m.icon } : undefined;
}

/** What makes this boss weaker or stronger right now (boss bar, inspect card). Empty for anything that isn't one. */
export function bossConditions(floor: DungeonFloor, boss: Enemy): Condition[] {
  if (!isScriptedBoss(boss.kind) || boss.isAlly) return [];
  const out = activeConditions(floor, boss, scriptFor(floor, boss.kind));
  const w = boss.wise;
  if (w && w.n >= wiseAfter(floor)) out.push({ id: 'wise', icon: '🎯', label: `Reads your ${w.how}`, text: 'It has seen that too often: half harm until you use something else, strike it up close, or break an attack.', mult: WISE_MULT, when: () => true });
  return out;
}

/** The same kind of shot from afar this many times running, and a guardian has its measure. */
export const WISE_AFTER = 3;
/** ...and on Hard. */
export const WISE_AFTER_HARD = 2;
const wiseAfter = (floor: Pick<DungeonFloor, 'hard'>) => (floor.hard ? WISE_AFTER_HARD : WISE_AFTER);
export const WISE_MULT = 0.5;

/**
 * A shot, bolt or throw at a guardian from out of its reach: what is left of the damage once it has seen the same thing
 * over and over. It counts for the whole party, so two heroes with different weapons keep each other's shots honest. A blow
 * up close, anything different, or a broken attack makes it start again. Both engines call this for ranged attacks.
 */
export function measured(floor: Pick<DungeonFloor, 'hard'>, boss: Enemy, from: { x: number; y: number }, item: Pick<Item, 'category' | 'templateId'>, amount: number, log: (t: string, tone: 'info') => void): number {
  if (!boss.isBoss || boss.isAlly || amount <= 0 || !isScriptedBoss(boss.kind) || chebyshev(from.x, from.y, boss.x, boss.y) < 2) return amount;
  // by the kind of shot, not the item: a bagful of wands is one habit
  const how = item.category === 'wand' || item.templateId === 'mages_staff' ? 'spells' : item.category === 'thrown' ? 'throws' : 'shots';
  if (boss.wise?.how !== how) {
    boss.wise = { how, n: 1 };
    return amount;
  }
  const n = ++boss.wise.n;
  const after = wiseAfter(floor);
  if (n <= after) {
    if (n === after) log(`🎯 ${boss.name} has the measure of your ${how}. Try something else, strike up close, or break an attack.`, 'info');
    return amount;
  }
  return Math.max(1, Math.round(amount * WISE_MULT));
}

/** Health to take off to break what it is winding up, or null when damage won't. */
export function bossBreakLeft(boss: Enemy): number | null {
  return boss.windup ? breakLeft(boss, BOSS_ATTACKS[boss.windup.moveId]) : null;
}

/**
 * What a blow really does to a guardian: its conditions first, then the ward and the stage line (bossStages.ts). Any
 * other foe takes the blow as it is. Both engines call this for every point of damage a boss takes.
 */
export function bossDamage(floor: DungeonFloor, boss: Enemy, amount: number, threshold = 0.5, melee = false): number {
  if (!boss.isBoss || boss.isAlly || amount <= 0 || !isScriptedBoss(boss.kind)) return amount;
  if (melee) boss.wise = undefined;
  return gateBossDamage(boss, Math.max(1, Math.round(amount * conditionMult(floor, boss, scriptFor(floor, boss.kind)))), threshold);
}

/**
 * A guardian holds its arena: once it knows of the heroes, it keeps after any it could see who is standing in it. It used
 * to lose the trail behind a pillar, wander out to the entrance and forget the fight.
 */
export function holdArena(floor: DungeonFloor, boss: Enemy, hero: { x: number; y: number; hp: number; statuses: Enemy['statuses'] }): void {
  if (!boss.alerted || boss.aiState === 'sleeping' || boss.aiState === 'fleeing' || hero.hp <= 0 || hasStatus(hero.statuses, 'invisibility')) return;
  const room = bossRoom(floor);
  if (!room || getTile(floor, hero.x, hero.y)?.roomId !== room.id) return;
  boss.aiState = 'hunting';
  boss.targetX = hero.x;
  boss.targetY = hero.y;
}

/** The phase a boss should be in at its current health. `threshold` is the old single-phase line (0.5, 0.6 at A4+). */
export function phaseFor(enemy: Enemy, threshold = 0.5): 1 | 2 | 3 {
  const f = enemy.hp / Math.max(1, enemy.maxHp);
  const [p2, p3] = stageLines(threshold);
  return f <= p3 ? 3 : f <= p2 ? 2 : 1;
}

/**
 * Enter any phases the boss has dropped into (one at a time; each costs it a turn). Returns true when a phase
 * changed this turn.
 */
export function advanceBossPhase(c: MoveCtx, threshold?: number): boolean {
  const e = c.enemy;
  if (!isScriptedBoss(e.kind) || e.hp <= 0) return false;
  const want = phaseFor(e, threshold);
  const cur = e.bossPhase ?? 1;
  if (want <= cur) return false;
  const next = (cur + 1) as 2 | 3;
  e.bossPhase = next;
  e.windup = undefined;
  e.bossMoveIdx = 0;
  e.moveCooldown = 1;
  c.events.emit({ type: 'boss_phase', kind: e.kind, enemyId: e.id, phase: next, x: e.x, y: e.y, name: e.name });
  c.events.emit({ type: 'explosion', x: e.x, y: e.y, radius: 2, color: e.accentColor || '#f59e0b' });
  c.cb.addLog(`⚔️ STAGE ${STAGE_NUMERAL[next]}: ${stageName(e.kind, next)}`, 'boss');
  BOSS_SCRIPTS[e.kind].onPhase(c, next);
  if (isStagedBoss(e.kind)) raiseStageWard(c, next);
  return true;
}

/**
 * From the stage it `presses` a guardian marks its next attack and still fights that turn, as every ordinary foe does. A wind-up that
 * costs the boss its turn makes a hero who reads the marks safer than one with no marks to read: over 95 marked attacks
 * against real runs' gear, none landed and each bought a free turn. Behind a ward it only casts.
 */
function freeHand(e: Enemy, floor: DungeonFloor): boolean {
  // Auric leaves the fighting to his court while any of it stands
  if (e.kind === 'sovereign_auric' && !floor.hard && floor.enemies.some((x) => x.hp > 0 && x.summonerId === e.id && !x.wardFor)) return false;
  return (floor.hard || (isScriptedBoss(e.kind) && (e.bossPhase ?? 1) >= BOSS_SCRIPTS[e.kind].presses)) && !e.stageWard;
}

/** Mark the next attack of the rotation at once, if one can be used from here. */
function chainAttack(c: MoveCtx, script: Encounter): void {
  const e = c.enemy;
  const rot = script.rotation[(e.bossPhase ?? 1) - 1];
  for (let k = 0; k < rot.length; k++) {
    const i = ((e.bossMoveIdx ?? 0) + k) % rot.length;
    const a = BOSS_ATTACKS[rot[i]];
    if (a.now) continue;
    const choice = consider(c, a);
    if (choice.why !== null) continue;
    announce(c, a, choice, partnerFor(c, script, a, choice, BOSS_ATTACKS));
    e.bossMoveIdx = (i + 1) % rot.length;
    e.moveCooldown = script.cooldown[(e.bossPhase ?? 1) - 1];
    return;
  }
}

/**
 * The scripted part of a boss turn: carry on with a stored wind-up, or start the next attack in the rotation when its
 * cooldown is up. Returns null to let the boss fight normally this turn.
 */
export function runBossScript(c: MoveCtx): { timeSpent: number; free?: boolean } | null {
  const e = c.enemy;
  if (!isScriptedBoss(e.kind)) return null;
  if (e.aiState === 'hunting') wake(c);
  const script = scriptFor(c.floor, e.kind);
  tickEncounter(c);
  script.everyTurn?.(c);
  if (e.hp <= 0) return { timeSpent: 1 };

  // Endless Abyssal Echo mutations (depth > 25): layer fresh arena pressure onto familiar guardians
  if (e.abyssalEchoTrait && e.aiState === 'hunting') {
    if (e.abyssalEchoTrait === 'echo_tide' && tally(e, 'echo_tide', 1) % 3 === 0) {
      for (const d of [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }]) {
        const t = getTile(c.floor, e.x + d.dx, e.y + d.dy);
        if (t && t.type === TileType.Floor && !anyHeroAt(c, e.x + d.dx, e.y + d.dy)) {
          t.type = TileType.Water;
          break;
        }
      }
    } else if (e.abyssalEchoTrait === 'echo_tithe' && tally(e, 'echo_tithe', 1) % 5 === 1) {
      scatterTithe(c, 2);
    } else if (e.abyssalEchoTrait === 'echo_overclock' && (e.moveCooldown ?? 0) > 1 && tally(e, 'echo_clock', 1) % 2 === 0) {
      e.moveCooldown = Math.max(0, (e.moveCooldown ?? 1) - 1);
    }
  }

  if (e.windup) {
    continueWindup(c, BOSS_ATTACKS[e.windup.moveId], script.weight, script.presses, e.windup.also && BOSS_ATTACKS[e.windup.also.moveId]);
    // the last stage of those that press: one attack runs into the next, marked as it lands. The marks are drawn from where everyone stands now
    if (!e.windup && (e.bossPhase ?? 1) >= 3 && (c.floor.hard || script.presses < 4) && !e.stageWard && !(e.recoveryTurns ?? 0) && tally(e, 'pair', 1) % 2 === 1) chainAttack(c, script);
    return { timeSpent: 1 };
  }
  // somebody keeping out of its way: it puts up with that for a few turns, then comes for them
  if (e.aiState === 'hunting') tally(e, 'far', c.dist >= FAR ? 1 : -tally(e, 'far'));
  if ((e.moveCooldown ?? 0) > 0) {
    e.moveCooldown = (e.moveCooldown ?? 1) - 1;
    return null;
  }
  if (e.aiState !== 'hunting') return null;
  const stage = e.bossPhase ?? 1;
  const reach = BOSS_ATTACKS[script.reach];
  if (tally(e, 'far') >= (script.patience ?? FAR_PATIENCE)) {
    const choice = consider(c, reach);
    if (choice.why === null && (!reach.now || reach.now(c))) {
      if (reach.now) { if (reach.rest) tally(e, `rest_${reach.id}`, reach.rest); } else announce(c, reach, choice);
      e.tally!.far = 0;
      e.moveCooldown = 1;
      return freeHand(e, c.floor) ? null : { timeSpent: 1 };
    }
  }
  const rot = script.rotation[stage - 1];
  // try the attacks in rotation order from where it left off; the first one usable from here is the one it does
  for (let k = 0; k < rot.length; k++) {
    const i = ((e.bossMoveIdx ?? 0) + k) % rot.length;
    const a = BOSS_ATTACKS[rot[i]];
    const choice = consider(c, a);
    if (choice.why !== null) continue;
    if (a.now) {
      if (!a.now(c)) continue;
      if (a.rest) tally(e, `rest_${a.id}`, a.rest);
    } else announce(c, a, choice, partnerFor(c, script, a, choice, BOSS_ATTACKS));
    e.bossMoveIdx = (i + 1) % rot.length;
    e.moveCooldown = script.cooldown[stage - 1];
    return e.windup && freeHand(e, c.floor) ? null : { timeSpent: 1 };
  }
  return null;
}

/** Why each attack of the current stage can or can't be used right now (developer overlay and tests). */
export function explainBoss(c: MoveCtx): Choice[] {
  return isScriptedBoss(c.enemy.kind) ? considerAll(c, scriptFor(c.floor, c.enemy.kind), BOSS_ATTACKS) : [];
}

/** Developer laboratory: start a chosen attack now, whatever the rotation says. Returns why it can't be, or null. */
export function forceAttack(c: MoveCtx, id: string): string | null {
  const a = BOSS_ATTACKS[id];
  if (!a || !isScriptedBoss(c.enemy.kind)) return 'no such attack';
  if (c.enemy.tally) c.enemy.tally[`rest_${id}`] = 0;
  const choice = consider(c, { ...a, when: undefined });
  if (choice.why !== null) return choice.why;
  c.enemy.windup = undefined;
  if (a.now) return a.now(c) ? null : 'nothing to do it with';
  announce(c, a, choice);
  return null;
}

export { fell };
