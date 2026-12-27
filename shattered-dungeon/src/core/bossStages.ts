/**
 * Multi-stage boss fights.
 *
 * bossScripts.ts gives each boss three stages with their own move rotation. This module makes the stages a sequence
 * the player has to work through, rather than thresholds one lucky burst can skip:
 *
 * - **Stage lines.** One blow can't carry a boss past the end of its stage: damage stops at the line, and the boss
 *   starts the next stage on its following turn.
 * - **The ward between stages.** Each new stage opens with an interlude. The boss takes no damage while its ward
 *   holds, and something else in the arena is what keeps the ward up: spawn, afterimages, retainers, heart shards,
 *   or (the Colossus) a charged pylon. Destroy them all and the ward breaks: the boss reels for 2 turns.
 * - **It always ends.** The ward runs out by itself after a set number of boss turns. Whatever was left feeds the boss
 *   some health, and it doesn't reel. So a hidden, unreachable or ignored ward source can never lock the fight.
 *
 * Shared by both engines. Competitive matches keep the old two-phase boss and use none of this.
 */
import type { DungeonFloor, Enemy, EnemyKind, RoomRect } from './types';
import { TileType } from './types';
import { chebyshev, getTile } from './fov';
import { createEnemyFromTemplate } from './content';
import { anyHeroAt, occupiedByFoe, targets, type MoveCtx } from './enemyMoves';
import { hasTie } from './encounterTies';

export type StagedBoss = 'mire_sovereign' | 'razor_phantom' | 'ironclad_colossus' | 'sovereign_auric' | 'vaelor';
export type BossStage = 1 | 2 | 3;

interface WardFoes {
  kind: EnemyKind;
  name: string;
  plural: string;
  color: string;
  accent: string;
  /** Rooted to its tile and harmless: the challenge is reaching it through the boss's marked tiles. */
  anchored?: boolean;
  /** How many, in stage II and stage III. A party of three or more faces one extra. */
  count: [number, number];
  /** Shares of the boss's own numbers, so they scale with difficulty, ascension and party size. */
  hp: number;
  dmg: number;
}

interface StageDef {
  names: [string, string, string];
  /** Boss turns before the ward runs out by itself. */
  turns: number;
  /** null: the Colossus, warded by its pylons. */
  foes: WardFoes | null;
  /** The boss stands still and only casts its marked moves while warded. */
  holds: boolean;
  /** How the ward goes up, in the log. */
  raise: string;
}

export const BOSS_STAGES: Record<StagedBoss, StageDef> = {
  mire_sovereign: {
    names: ['Still Water', 'The Rising Flood', 'The Drowned Crown'],
    turns: 7,
    foes: { kind: 'slime', name: 'Mire Spawn', plural: 'Mire Spawn', color: '#1f3b2c', accent: '#39ff14', count: [2, 3], hp: 0.05, dmg: 0.45 },
    holds: true,
    raise: 'It sinks into itself and sheds living spawn that keep it whole.',
  },
  razor_phantom: {
    names: ["The Warden's Watch", 'Fire and Afterimage', 'Lights Out'],
    turns: 7,
    foes: { kind: 'shade_duelist', name: 'Afterimage of Vex', plural: 'Afterimages of Vex', color: '#7f1d1d', accent: '#f97316', count: [2, 2], hp: 0.05, dmg: 0.45 },
    holds: true,
    raise: 'Vex splits from his own shadow. Only the afterimages can be cut.',
  },
  ironclad_colossus: {
    names: ['Standing Orders', 'Overclock', 'Meltdown'],
    turns: 8,
    foes: null,
    holds: false,
    raise: 'It locks its joints and draws power. Its own slam beside the pylon will overload it too.',
  },
  sovereign_auric: {
    names: ['The Gilded Throne', 'The Undying Court', 'The Last Tithe'],
    turns: 7,
    foes: { kind: 'dwarf_ghoul', name: 'Oathbound Retainer', plural: 'Oathbound Retainers', color: '#a16207', accent: '#fde68a', count: [2, 2], hp: 0.05, dmg: 0.45 },
    holds: true,
    raise: 'His court takes every wound for him.',
  },
  vaelor: {
    names: ['The Open Eye', 'The Shattered Sky', 'Eclipse'],
    turns: 8,
    foes: { kind: 'arcane_ward', name: 'Heart Shard', plural: 'Heart Shards', color: '#312e81', accent: '#f43f5e', anchored: true, count: [2, 2], hp: 0.05, dmg: 0 },
    holds: true,
    raise: 'Shards of the broken Heart hang around the hall and feed it.',
  },
};

/**
 * A boss that holds still behind its ward casts at this share of its damage: its strength goes into the ward. At full
 * damage a hero who never dodges won 12% of Vaelor duels (87% before stages; 2026-12-21).
 */
export const WARDED_CAST_DMG = 0.6;
/** Share of max health each surviving ward source returns to the boss when the ward runs out. */
export const WARD_FEED = 0.04;
/**
 * A boss that keeps fighting behind its ward (the Colossus) first stands locked for this many turns, drawing power:
 * the head start to reach a pylon. Without it, it won 6 of 27 bot fights against 0 of 27 before (2026-12-21).
 */
export const WARD_CHARGE_TURNS = 3;
/** Turns the boss reels when the ward is broken. */
export const WARD_BREAK_REEL = 2;

export const STAGE_NUMERAL = { 1: 'I', 2: 'II', 3: 'III' } as const;

/** The boss stands still behind its ward right now, and only casts. */
export function holdsWard(e: Enemy): boolean {
  return Boolean(e.stageWard) && isStagedBoss(e.kind) && BOSS_STAGES[e.kind].holds;
}

export function isStagedBoss(kind: EnemyKind): kind is StagedBoss {
  return kind in BOSS_STAGES;
}

export function stageName(kind: EnemyKind, stage: BossStage): string {
  return isStagedBoss(kind) ? BOSS_STAGES[kind].names[stage - 1] : '';
}

/** The health shares where stage II and stage III begin. `threshold` is the old single-phase line (0.6 at A4+). */
export function stageLines(threshold = 0.5): [number, number] {
  return threshold >= 0.6 ? [0.75, 0.42] : [0.66, 0.33];
}

/**
 * What a blow really does to a staged boss: nothing while its ward holds, and never more than what is left of the
 * current stage. Every other foe takes the blow as it is.
 */
export function gateBossDamage(enemy: Enemy, amount: number, threshold = 0.5): number {
  if (!enemy.isBoss || enemy.isAlly || amount <= 0 || !isStagedBoss(enemy.kind)) return amount;
  if (enemy.stageWard) return 0;
  const stage = enemy.bossPhase ?? 1;
  if (stage >= 3) return amount;
  const line = Math.floor(enemy.maxHp * stageLines(threshold)[stage - 1]);
  return Math.max(0, Math.min(amount, enemy.hp - line));
}

function arena(floor: DungeonFloor): RoomRect | undefined {
  return floor.rooms.find((r) => r.kind === 'boss');
}

/** Charged pylons on the floor (they only exist in the Colossus' arena). */
function litPylons(floor: DungeonFloor): number {
  let n = 0;
  for (const t of floor.tiles) if (t.type === TileType.PylonActive) n++;
  return n;
}

function wardFoes(floor: DungeonFloor, boss: Enemy): Enemy[] {
  return floor.enemies.filter((e) => e.hp > 0 && e.wardFor === boss.id);
}

/** A ward source turned to a hero's side holds nothing up any more: turning it counts as removing it. */
export function releaseWardSource(e: Enemy): void {
  e.wardFor = undefined;
  e.summonerId = undefined; // and it doesn't crumble with the boss
  e.anchored = undefined;
}

export interface WardStatus {
  left: number;
  turns: number;
  /** "2 Mire Spawn", "1 pylon". */
  label: string;
}

/** What still holds a warded boss's ward up (for the boss bar and the inspect card), or null when it has none. */
export function wardStatus(floor: DungeonFloor, boss: Enemy): WardStatus | null {
  if (!boss.stageWard || !isStagedBoss(boss.kind)) return null;
  const def = BOSS_STAGES[boss.kind].foes;
  const left = def ? wardFoes(floor, boss).length : litPylons(floor);
  const noun = def ? (left === 1 ? def.name : def.plural) : left === 1 ? 'pylon' : 'pylons';
  return { left, turns: boss.stageWard.turns, label: `${left} ${noun}` };
}

/** Tiles for ward sources: open arena floor, clear of heroes, spread as far apart as the room allows. */
function wardSpots(c: MoveCtx, n: number, anchored: boolean): { x: number; y: number }[] {
  const room = arena(c.floor);
  if (!room) return [];
  const open: { x: number; y: number }[] = [];
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const t = getTile(c.floor, x, y);
      if (!t || t.roomId !== room.id || (t.type !== TileType.Floor && t.type !== TileType.Water)) continue;
      if (t.fire > 0 || occupiedByFoe(c.floor, x, y) || anyHeroAt(c, x, y)) continue;
      const d = chebyshev(x, y, c.enemy.x, c.enemy.y);
      if (anchored ? d < 3 : d > 4) continue;
      if (targets(c).some((h) => chebyshev(x, y, h.hero.x, h.hero.y) < 2)) continue;
      open.push({ x, y });
    }
  }
  const out: { x: number; y: number }[] = [];
  const pool = c.rng.shuffle(open);
  while (out.length < n && pool.length) {
    let best = 0;
    let bestD = -1;
    if (out.length) {
      for (let i = 0; i < pool.length; i++) {
        const d = Math.min(...out.map((p) => chebyshev(p.x, p.y, pool[i].x, pool[i].y)));
        if (d > bestD) {
          bestD = d;
          best = i;
        }
      }
    }
    out.push(pool.splice(best, 1)[0]);
  }
  return out;
}

/** Drop the ward and everything still holding it up. */
function clearWard(c: MoveCtx): void {
  c.enemy.stageWard = undefined;
  const gone = wardFoes(c.floor, c.enemy);
  if (!gone.length) return;
  for (const e of gone) {
    e.hp = 0; // the engines' turn order skips and drops foes that are no longer on the floor
    c.events.emit({ type: 'death', actorId: e.id, x: e.x, y: e.y, isHero: false, isBoss: false });
  }
  c.floor.enemies = c.floor.enemies.filter((e) => e.wardFor !== c.enemy.id);
}

/** Open a stage with its ward. Does nothing (the fight just goes on) if there is nowhere to put a source. */
export function raiseStageWard(c: MoveCtx, stage: 2 | 3): void {
  const boss = c.enemy;
  if (!isStagedBoss(boss.kind)) return;
  clearWard(c);
  const def = BOSS_STAGES[boss.kind];
  if (def.foes) {
    const f = def.foes;
    // what the run did before may have left the ward short of a hand (encounterTies.ts), never of its last
    const short = hasTie(c.floor, stage === 2 ? 'stood_down' : 'lean_rest') ? 1 : 0;
    const echoBonus = boss.abyssalEchoTrait === 'echo_tithe' ? 1 : 0;
    const want = Math.max(1, f.count[stage - 2] + (targets(c).length >= 3 ? 1 : 0) + echoBonus - short);
    const alloc = c.allocId ?? (() => `ward_${Math.floor(c.rng.next() * 1e9)}`);
    for (const p of wardSpots(c, want, Boolean(f.anchored))) {
      const e = createEnemyFromTemplate(f.kind, alloc(), p.x, p.y, 'normal');
      e.name = f.name;
      e.color = f.color;
      e.accentColor = f.accent;
      e.maxHp = e.hp = Math.max(4, Math.round(boss.maxHp * f.hp));
      e.minDmg = Math.round(boss.minDmg * f.dmg);
      e.maxDmg = Math.round(boss.maxDmg * f.dmg);
      e.attackSkill = Math.round(boss.attackSkill * 0.85);
      e.defenseSkill = f.anchored ? 0 : Math.round(boss.defenseSkill * 0.6);
      e.dr = Math.round(boss.dr * 0.3);
      e.exp = 1;
      e.aiState = 'hunting';
      e.alerted = true;
      e.targetX = c.hero.x;
      e.targetY = c.hero.y;
      e.summonerId = boss.id;
      e.wardFor = boss.id;
      if (f.anchored) e.anchored = true;
      e.description = `It holds up ${boss.name}'s ward. Destroy it.`;
      c.floor.enemies.push(e);
    }
  }
  const left = def.foes ? wardFoes(c.floor, boss).length : litPylons(c.floor);
  if (!left) return;
  if (boss.abyssalEchoTrait === 'echo_eclipse') {
    const bossRoomId = c.floor.tiles[boss.y * c.floor.width + boss.x]?.roomId;
    const lit = (c.floor.sconces ?? []).find((s) => s.lit && (!bossRoomId || s.roomId === bossRoomId));
    if (lit) {
      lit.lit = false;
      c.events.emit({ type: 'sconce_snuffed', x: lit.fx, y: lit.fy });
    }
  }
  boss.stageWard = { turns: def.turns, total: left };
  if (!def.holds) boss.recoveryTurns = Math.max(boss.recoveryTurns ?? 0, WARD_CHARGE_TURNS);
  c.cb.addLog(`🛡️ ${boss.name} is warded! ${def.raise} Break ${wardStatus(c.floor, boss)!.label} within ${def.turns} turns.`, 'boss');
}

/**
 * The ward's part of a boss turn. 'held': it still stands. 'broken': every source is gone and the boss reels.
 * 'faded': it ran out, and what was left fed the boss. null: there is no ward.
 */
export function tickStageWard(c: MoveCtx): 'held' | 'broken' | 'faded' | null {
  const boss = c.enemy;
  const ward = boss.stageWard;
  if (!ward) return null;
  const left = wardStatus(c.floor, boss)?.left ?? 0;
  if (left === 0) {
    breakStageWard(c);
    return 'broken';
  }
  ward.turns--;
  if (ward.turns > 0) return 'held';
  for (const t of c.floor.tiles) if (t.type === TileType.PylonActive) t.type = TileType.PylonInactive;
  clearWard(c);
  const heal = Math.min(boss.maxHp - boss.hp, Math.round(boss.maxHp * WARD_FEED) * left);
  if (heal > 0) {
    boss.hp += heal;
    c.events.emit({ type: 'heal', targetId: boss.id, amount: heal, x: boss.x, y: boss.y });
  }
  c.cb.addLog(`🛡️ The ward burns out by itself, and what was left of it feeds ${boss.name} (+${heal} HP).`, 'boss');
  return 'faded';
}

/** The ward is broken: the boss reels, open to a counterattack. */
export function breakStageWard(c: MoveCtx): void {
  const boss = c.enemy;
  boss.windup = undefined;
  clearWard(c);
  boss.recoveryTurns = WARD_BREAK_REEL; // also ends a lock-down early: breaking the ward fast never earns a longer reel
  c.events.emit({ type: 'boss_ward_broken', enemyId: boss.id, x: boss.x, y: boss.y, name: boss.name });
  c.cb.addLog(`💥 The ward shatters! ${boss.name} reels for ${WARD_BREAK_REEL} turns. Strike now!`, 'positive');
}

/**
 * What a bot should fight: a warded boss can't be hurt, so while any ward source is in view it is left alone.
 * (A player reads the same thing from the boss bar.)
 */
export function withoutWardedBoss<T extends Enemy>(foes: T[]): T[] {
  return foes.some((e) => e.wardFor) ? foes.filter((e) => !e.stageWard) : foes;
}
