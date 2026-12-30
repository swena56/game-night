/**
 * What a run was like, in numbers. It listens to the engine's own events and reads state between turns; it changes
 * nothing, so a run measures the same with or without it (tests/sim_quality.test.ts).
 */
import { SLOTS } from '../core/equipment';
import { weaponArtTargets } from '../core/actions/heroActions';
import { willSurpriseAttack } from '../core/combat';
import { kickSetup, weaponArtMoment } from '../core/combatTactics';
import type { GameEngine } from '../core/engine';
import { hungerStage } from '../core/hunger';
import { packCapacity, slotsUsed } from '../core/inventoryRules';
import { kegShot } from '../core/actions/barrels';
import { doorAgainst } from './agents';
import { effectiveStance, torchFuel } from '../core/light';
import { weaponFamily } from '../core/loot';
import { sanityOf, sanityOutlook, sanityState } from '../core/sanity';
import { ROOM_SOURCES } from '../core/killSource';
import { leanings, leanOf, type Lean } from '../core/endings';
import { runDeeds } from '../core/chronicle';
import { TileType, type SimEvent } from '../core/types';

export const METRICS_VERSION = 6;

export type FightActionKind = 'blow' | 'art' | 'wand' | 'focus' | 'throw' | 'kick' | 'brace' | 'item' | 'step' | 'wait';
/** 'room': the ground, gas, water, a keg or a drop did it. 'other': an ally, a rival creature or the hero's thorns. */
export type KillSource = 'blow' | 'art' | 'wand' | 'throw' | 'room' | 'other';

export interface FightBandRow {
  fights: number;
  noDamage: number;
  heavyCost: number;
  singleFoe: number;
  oneAction: number;
  turns: number;
}

/** Companies when the hero first fought one of theirs: how many mates they were given, and how many were alive within six tiles. */
export interface CompanyRow { met: number; mates: number; near: number }
/** One weapon family's art: turns it could have been used, turns its Moment was open for somebody in reach, and what was done. */
export interface ArtRow { chances: number; open: number; used: number; onMoment: number }

/** What the place offers in a fight (TW-924). 'drop': a chasm, lava, a ledge or a trap in plain sight. */
export type RoomChance = 'keg' | 'drop' | 'door';
/**
 * Fights in one region that had such a thing within three tiles of a hunter (near), that had it so that it could be used at
 * once (ready), and in which it was. `keg`: a throw from here hits a foe and not the hero. `drop`: a kick from this tile or the
 * next sends a foe over. `door`: one beside the hero, which shut would keep every hunter out. `setup`: a keg or a drop.
 */
export interface RoomRow { fights: number; near: Record<RoomChance | 'setup', number>; ready: Record<RoomChance | 'setup', number>; used: Record<RoomChance | 'setup', number> }

/**
 * Version 4: a fight is the turns with a hunter in sight, and ends after FIGHT_GAP turns without one. Version 3 counted
 * commands, so one long rest kept a fight open and three short steps cut it in two; the two can't be compared.
 */
export interface FightMetrics {
  byBand: Record<string, FightBandRow>;
  actions: Record<FightActionKind, number>;
  kills: Record<KillSource, number>;
  /** By how the company was waiting when the floor was made. */
  companies: Record<'sleeping' | 'wandering', CompanyRow>;
  arts: Record<string, ArtRow>;
  /** By region. Version 5 on. */
  room?: Record<string, RoomRow>;
  /** Heroes who died of a keg, fire or gas they had set off themselves. Version 5 on. */
  ownFire?: number;
}

/** Turns without a hunter in sight before a fight is over. */
export const FIGHT_GAP = 10;
/** A mate within this many tiles can join in at once (foeMind's COMPANY). */
const MATE_NEAR = 6;

export interface FoeRow { met: number; killed: number; swings: number; hits: number; damage: number; kills: number }
export interface GearRow { turns: number; swings: number; hits: number; crits: number; surprises: number; damage: number }
export interface BossRow {
  kind: string; depth: number; outcome: 'won' | 'lost' | 'left'; turns: number; hpAtStart: number; hpAtEnd: number;
  phase: number; wards: number; wardsBroken: number; attacks: Record<'hit' | 'missed' | 'broken', number>;
  sanity: number; torch: number; healing: number;
}
export interface FloorRow {
  depth: number; region: string; turns: number; damage: number; kills: number; healing: number; gold: number;
  dark: number; sanity: number; torch: number; packFull: number; hpPct: number; level: number; died: boolean;
}

export interface RunMetrics {
  version: number;
  combat: {
    /** turns with a foe hunting in sight, and how many separate fights they made up */
    turns: number; fights: number; longest: number;
    swings: number; hits: number; crits: number; surprises: number; damage: number;
    foeSwings: number; foeHits: number; grazes: number; biggestHit: number; biggestHitPct: number;
    marksEvaded: number;
  };
  foes: Record<string, FoeRow>;
  weapons: Record<string, GearRow>;
  statuses: { onFoes: Record<string, number>; onHero: Record<string, number> };
  properties: Record<string, number>;
  harm: Record<string, number>;
  dark: {
    turns: number; bands: Record<string, number>; states: Record<string, number>; lost: number; gained: number; lowest: number;
    /** No oil left. */
    torchOutTurns: number; torchOuts: number;
    /** Put out on purpose, with oil left: turns, and how often. Version 5 on. */
    dousedTurns?: number; douses?: number; recoveries: number; hollow: Record<'stalk' | 'hunt' | 'fade', number>; manifestations: number;
    hungryTurns: number; starvingTurns: number;
  };
  economy: {
    found: number; spent: number; sold: number; left: number; merchants: string[]; buys: number; sales: number; services: number;
    refusedTooDear: number; packFullTurns: number; maxPurse: number;
  };
  bosses: BossRow[];
  floors: FloorRow[];
  finds: { discoveries: number; chests: number; secrets: number; traps: number; items: number };
  /** What the hero wore at the end. */
  gear: { weapon?: string; armor?: string; ring?: string; level: number };
  ending?: string;
  /** What the run's deeds add up to at its end (endings.ts): the three ways, the lean they make, and the deeds themselves. Version 6 on. */
  lean?: { flame: number; dark: number; rest: number; to: Lean | null; deeds: Record<string, number> };
  /** Turns each armor and ring was worn, by template (weapons are above, with what they did). Version 2 on. */
  worn?: Record<string, number>;
  /** What was offered and what was taken up. Version 2 on. */
  choices?: {
    seals: number; sealsOpened: number; sealsWon: number; altars: number; altarsUsed: number; quests: number; questsPaid: number;
    /** Hidden doors on the floors seen, and how many were found. */
    hiddenDoors: number; hiddenFound: number; lockedDoors: number; lockedOpened: number; cursedTurns: number; cursedWorn: number;
  };
  /** What the hero still had when the run ended. Version 2 on. */
  end?: { torch: number; sanity: number; hunger: number; healing: number; food: number; oil: number; gold: number; keys: number; slotsFree: number; foesHunting: number; lit: string };
  /** Per-fight outcomes, action mix, and kill sources (TW-801). Version 3 on. */
  fightStats?: FightMetrics;
}

const inc = (m: Record<string, number>, k: string, by = 1) => { m[k] = (m[k] ?? 0) + by; };
const FOCI_IDS = new Set(['mages_staff', 'spirit_bow', 'holy_tome']);
const bandOf = (d: number): string => (d <= 5 ? '1-5' : d <= 10 ? '6-10' : d <= 15 ? '11-15' : d <= 20 ? '16-20' : d <= 25 ? '21-25' : '26+');

/** Every name the engine gives to harm done by the place itself. Whoever set it off, the room did it. */
/** Harm that works on after the blow: it belongs to whatever hit the foe last, or to the room if nothing had. */
const LINGERING = new Set(['poison', 'burning', 'bleeding', 'clinging acid']);
const THORNS = new Set(['mirrorcloth', 'Thorned Vow', 'Thorns', 'relief']);
/** Fire and gas the hero threw is a throw for as long as it hangs about. */
const CLOUD_TURNS = 15;
const CLOUDS = new Set(['potion_liquid_flame', 'potion_toxic_gas', 'seed_firebloom', 'seed_sorrowmoss']);
/** Harm that takes a foe pushed over an edge, or onto something. */
const DROPS = new Set(['the chasm', 'lava', 'fall', 'trap']);
const CLOUD_SOURCES = new Set(['toxic gas', 'burning', 'poison']);

export function watchRun(eng: GameEngine) {
  const m: RunMetrics = {
    version: METRICS_VERSION,
    combat: { turns: 0, fights: 0, longest: 0, swings: 0, hits: 0, crits: 0, surprises: 0, damage: 0, foeSwings: 0, foeHits: 0, grazes: 0, biggestHit: 0, biggestHitPct: 0, marksEvaded: 0 },
    foes: {}, weapons: {}, statuses: { onFoes: {}, onHero: {} }, properties: {}, harm: {},
    dark: { turns: 0, bands: {}, states: {}, lost: 0, gained: 0, lowest: 100, torchOutTurns: 0, torchOuts: 0, dousedTurns: 0, douses: 0, recoveries: 0, hollow: { stalk: 0, hunt: 0, fade: 0 }, manifestations: 0, hungryTurns: 0, starvingTurns: 0 },
    economy: { found: 0, spent: 0, sold: 0, left: 0, merchants: [], buys: 0, sales: 0, services: 0, refusedTooDear: 0, packFullTurns: 0, maxPurse: 0 },
    bosses: [], floors: [], finds: { discoveries: 0, chests: 0, secrets: 0, traps: 0, items: 0 }, gear: { level: 1 },
    fightStats: {
      byBand: {},
      actions: { blow: 0, art: 0, wand: 0, focus: 0, throw: 0, kick: 0, brace: 0, item: 0, step: 0, wait: 0 },
      kills: { blow: 0, art: 0, wand: 0, throw: 0, room: 0, other: 0 },
      companies: { sleeping: { met: 0, mates: 0, near: 0 }, wandering: { met: 0, mates: 0, near: 0 } },
      arts: {},
      room: {}, ownFire: 0,
    },
  };
  const fightStats = m.fightStats!;
  const worn = (m.worn = {} as Record<string, number>);
  const choices = (m.choices = { seals: 0, sealsOpened: 0, sealsWon: 0, altars: 0, altarsUsed: 0, quests: 0, questsPaid: 0, hiddenDoors: 0, hiddenFound: 0, lockedDoors: 0, lockedOpened: 0, cursedTurns: 0, cursedWorn: 0 });
  /** Hidden and locked doors as each floor was first met: found ones turn into ordinary doors. */
  const doors = new Map<number, { hidden: number[]; locked: number[] }>();
  const cursed = new Set<string>();
  const noteDoors = () => {
    const s = eng.state;
    if (doors.has(s.currentDepth)) return;
    const row = { hidden: [] as number[], locked: [] as number[] };
    eng.getFloor().tiles.forEach((t, i) => { if (t.type === TileType.DoorSecret) row.hidden.push(i); else if (t.type === TileType.DoorLocked) row.locked.push(i); });
    doors.set(s.currentDepth, row);
  };
  noteDoors();
  const heroId = eng.state.hero.id;
  const met = new Set<string>();
  const kinds = new Map<string, string>();
  let lastHitBy = '';
  const foe = (kind: string): FoeRow => (m.foes[kind] ??= { met: 0, killed: 0, swings: 0, hits: 0, damage: 0, kills: 0 });
  const gear = (): GearRow => (m.weapons[eng.state.hero.equipment.weapon?.templateId ?? 'unarmed'] ??= { turns: 0, swings: 0, hits: 0, crits: 0, surprises: 0, damage: 0 });
  const kindOf = (id: string) => kinds.get(id) ?? eng.getFloor().enemies.find((e) => e.id === id)?.kind ?? 'unknown';
  let fight = 0;
  let quiet = 0;
  let boss: (BossRow & { id: string; t0: number; heal0: number }) | null = null;
  const healed = () => eng.state.runStats?.healingConsumed ?? 0;

  // TW-801: fights, what was done in them, and what killed
  const lastKillSrc = new Map<string, KillSource>();
  let cmdMethod: string | null = null;
  let cmdItem: { id: string; templateId: string } | null = null;
  let cmdAttacked = false;
  let cmdMoved = false;
  let cmdLive = false;
  let cmdDmgBefore = 0;
  let cloudUntil = -1;
  /** Until then keg blasts, fire and gas count as the hero's own doing. */
  let ownFireUntil = -1;
  let lastHarm = '';
  let activeFight: { depth: number; isBoss: boolean; dmgStart: number; hpCap: number; turns: number; lastLive: number; foes: Set<string>; kinds: Set<FightActionKind>; region: string; room: Record<'near' | 'ready' | 'used', Set<RoomChance>> } | null = null;

  const huntersInSight = () => {
    const f = eng.getFloor();
    return f.enemies.filter((e) => !e.isAlly && e.hp > 0 && (e.aiState === 'hunting' || (e.isBoss && e.alerted)) && f.tiles[e.y * f.width + e.x]?.visible);
  };
  const ensureFight = () => (activeFight ??= {
    depth: eng.state.currentDepth, isBoss: false, dmgStart: cmdDmgBefore, hpCap: Math.max(1, eng.state.hero.maxHp), turns: 0, lastLive: eng.state.turn,
    foes: new Set<string>(), kinds: new Set<FightActionKind>(), region: eng.getFloor().region, room: { near: new Set(), ready: new Set(), used: new Set() },
  });
  const closeActiveFight = () => {
    if (!activeFight) return;
    const band = activeFight.isBoss ? 'boss' : bandOf(activeFight.depth);
    const row = (fightStats.byBand[band] ??= { fights: 0, noDamage: 0, heavyCost: 0, singleFoe: 0, oneAction: 0, turns: 0 });
    const dmg = Math.max(0, eng.state.hero.damageTaken - activeFight.dmgStart);
    row.fights++;
    if (dmg <= 0) row.noDamage++;
    if (dmg >= activeFight.hpCap * 0.4) row.heavyCost++;
    if (activeFight.foes.size <= 1) row.singleFoe++;
    if (activeFight.kinds.size === 1) row.oneAction++;
    row.turns += activeFight.turns;
    const none = () => ({ keg: 0, drop: 0, door: 0, setup: 0 });
    const place = (fightStats.room![activeFight.region] ??= { fights: 0, near: none(), ready: none(), used: none() });
    place.fights++;
    for (const how of ['near', 'ready', 'used'] as const) {
      const had = activeFight.room[how];
      for (const what of had) place[how][what]++;
      if (had.has('keg') || had.has('drop')) place[how].setup++;
    }
    activeFight = null;
  };

  /** What did this harm: the place first, then somebody else, then whatever the hero just did. */
  const sourceOf = (targetId: string, source: string): KillSource => {
    if (CLOUD_SOURCES.has(source) && eng.state.turn <= cloudUntil) return 'throw';
    if (ROOM_SOURCES.has(source)) return 'room';
    if (LINGERING.has(source)) return lastKillSrc.get(targetId) ?? 'room';
    if (THORNS.has(source) || source.endsWith('(ally)') || source.endsWith("'s sigil") || eng.getFloor().enemies.some((e) => e.name === source)) return 'other';
    return cmdMethod === 'useWeaponArt' ? 'art' : cmdMethod === 'zapItem' ? 'wand' : cmdMethod === 'throwItem' ? 'throw' : 'blow';
  };

  /** Companies of the floor not yet fought, as they were made. */
  let unmet = new Map<string, { ids: string[]; as: 'sleeping' | 'wandering' }>();
  const companiesSeen = new Set<number>();
  const noteCompanies = () => {
    unmet = new Map();
    if (companiesSeen.has(eng.state.currentDepth)) return;
    companiesSeen.add(eng.state.currentDepth);
    for (const e of eng.getFloor().enemies) {
      if (!e.companyId) continue;
      const c = unmet.get(e.companyId);
      if (c) c.ids.push(e.id); else unmet.set(e.companyId, { ids: [e.id], as: e.aiState === 'sleeping' ? 'sleeping' : 'wandering' });
    }
  };
  noteCompanies();

  /** Before a command with a hunter about: what does the place offer against them? */
  const readRoom = () => {
    const f = eng.getFloor(), hero = eng.state.hero, room = ensureFight().room, hunters = huntersInSight();
    const gap = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
    if (!room.near.has('keg') && f.barrels?.some((b) => b.intact && f.tiles[b.y * f.width + b.x]?.visible && hunters.some((e) => gap(b, e) <= 3))) room.near.add('keg');
    if (!room.ready.has('keg') && kegShot(f, hero)) room.ready.add('keg');
    if (!room.near.has('drop') || !room.near.has('door')) {
      for (const e of hunters) for (let y = Math.max(0, e.y - 3); y <= Math.min(f.height - 1, e.y + 3); y++) for (let x = Math.max(0, e.x - 3); x <= Math.min(f.width - 1, e.x + 3); x++) {
        const t = f.tiles[y * f.width + x];
        if (!t.visible) continue;
        if (t.type === TileType.Chasm || t.type === TileType.Lava || t.type === TileType.Ledge || t.type === TileType.TrapRevealed) room.near.add('drop');
        else if (t.type === TileType.DoorOpen || t.type === TileType.DoorClosed) room.near.add('door');
      }
    }
    if (!room.ready.has('drop') && hunters.some((e) => { const k = gap(e, hero) <= 2 ? kickSetup(f, hero, e) : null; return k && gap(k, hero) <= 1; })) room.ready.add('drop');
    if (!room.ready.has('door') && doorAgainst(eng, hunters) === 'shut') room.ready.add('door');
  };

  /** Before a command with a hunter about: could the art be used, and is this its Moment? */
  const readArt = (method: string, args: unknown[]) => {
    const hero = eng.state.hero;
    if (hero.weaponCharges <= 0) return;
    const f = eng.getFloor();
    const inReach = weaponArtTargets(f, hero, eng.getWeaponArtInfo().range, eng.getVisibleEnemies());
    if (!inReach.length) return;
    const row = (fightStats.arts[weaponFamily(hero.equipment.weapon) ?? 'sword'] ??= { chances: 0, open: 0, used: 0, onMoment: 0 });
    const open = (e: (typeof inReach)[number]) => weaponArtMoment(f, hero, e, { surprise: willSurpriseAttack(f, hero, e) }).active;
    row.chances++;
    if (inReach.some(open)) row.open++;
    if (method !== 'useWeaponArt') return;
    const at = inReach.find((e) => e.x === args[0] && e.y === args[1]);
    if (!at) return;
    row.used++;
    if (open(at)) row.onMoment++;
  };

  const on = (ev: SimEvent) => {
    switch (ev.type) {
      case 'attack': {
        const c = m.combat;
        if (ev.attackerId === heroId) {
          cmdAttacked = true;
          activeFight?.foes.add(ev.defenderId);
          const g = gear();
          c.swings++; g.swings++;
          if (ev.hit) { c.hits++; g.hits++; c.damage += ev.damage; g.damage += ev.damage; }
          if (ev.crit) { c.crits++; g.crits++; }
          if (ev.surprise) { c.surprises++; g.surprises++; }
        } else if (ev.defenderId === heroId) {
          ensureFight().foes.add(ev.attackerId);
          cmdLive = true;
          const row = foe(kindOf(ev.attackerId));
          c.foeSwings++; row.swings++;
          if (ev.graze) c.grazes++;
          if (ev.hit) {
            c.foeHits++; row.hits++; row.damage += ev.damage;
            lastHitBy = kindOf(ev.attackerId);
            if (ev.damage > c.biggestHit) c.biggestHit = ev.damage;
            c.biggestHitPct = Math.max(c.biggestHitPct, +(ev.damage / Math.max(1, eng.state.hero.maxHp)).toFixed(3));
          }
        }
        break;
      }
      case 'explosion': if (cmdMethod === 'throwItem' || cmdMethod === 'zapItem' || cmdMethod === 'kickAt') ownFireUntil = eng.state.turn + CLOUD_TURNS; break;
      case 'damage': {
        if (ev.targetId !== heroId) {
          lastKillSrc.set(ev.targetId, sourceOf(ev.targetId, ev.source));
          if (ev.source === 'Powder Keg explosion') activeFight?.room.used.add('keg');
          else if (DROPS.has(ev.source)) activeFight?.room.used.add('drop');
        } else lastHarm = ev.source;
        break;
      }
      case 'actor_moved': {
        if (ev.actorId === heroId) cmdMoved = true;
        break;
      }
      case 'death':
        if (ev.isHero) {
          if (lastHitBy) foe(lastHitBy).kills++;
          if (eng.state.turn <= ownFireUntil && /keg|burn|fire|blaze|flash|gas/i.test(lastHarm)) fightStats.ownFire!++;
        } else {
          const f = foe(kindOf(ev.actorId));
          f.killed++;
          if (!met.has(ev.actorId)) { met.add(ev.actorId); f.met++; } // killed before a turn had passed with it in sight
          fightStats.kills[lastKillSrc.get(ev.actorId) ?? 'other']++;
          lastKillSrc.delete(ev.actorId);
        }
        if (boss && ev.actorId === boss.id) closeBoss('won');
        break;
      case 'status_applied': inc(ev.targetId === heroId ? m.statuses.onHero : m.statuses.onFoes, ev.kind); break;
      case 'gear_trigger': if (ev.heroId === heroId) inc(m.properties, ev.affix); break;
      case 'telegraph_evaded': m.combat.marksEvaded++; break;
      case 'boss_attack': if (boss && ev.enemyId === boss.id) boss.attacks[ev.result]++; break;
      case 'boss_warded': if (boss) boss.wards++; break;
      case 'boss_ward_broken': if (boss) boss.wardsBroken++; break;
      case 'hollow_stir': m.dark.hollow[ev.phase]++; break;
      case 'psyche': m.dark.manifestations++; break;
      case 'merchant_met': m.economy.merchants.push(ev.kind); break;
      case 'transaction':
        if (ev.kind === 'sell') { m.economy.sales++; m.economy.sold += Math.abs(ev.gold); }
        else { m.economy[ev.kind === 'buy' ? 'buys' : 'services']++; m.economy.spent += Math.abs(ev.gold); }
        break;
      case 'item_pickup': m.finds.items++; break;
      case 'chest_opened': m.finds.chests++; break;
      case 'trap_triggered': m.finds.traps++; break;
      case 'search_pulse': m.finds.secrets += ev.found; break;
      case 'discovery': m.finds.discoveries++; break;
      case 'run_end': m.ending = ev.ending; break;
    }
  };
  const off = eng.events.subscribe(on);

  const closeBoss = (outcome: BossRow['outcome']) => {
    if (!boss) return;
    const { id: _id, t0, heal0, ...row } = boss;
    m.bosses.push({ ...row, outcome, turns: eng.state.turn - t0, hpAtEnd: Math.max(0, eng.state.hero.hp), healing: Math.round(healed() - heal0) });
    boss = null;
  };

  const h0 = eng.state.hero;
  let turn = eng.state.turn;
  let depth = eng.state.currentDepth;
  let mark = { turn, damage: 0, kills: 0, healing: 0, gold: 0, dark: 0, packFull: 0 };
  const kills = () => Object.values(m.foes).reduce((n, f) => n + f.killed, 0);
  let sanity = sanityOf(h0);
  let out = torchFuel(h0) <= 0;
  let byChoice = false;
  const closeFloor = (died: boolean) => {
    const h = eng.state.hero;
    const f = eng.state.floors[depth];
    m.floors.push({
      depth: f?.depth ?? depth, region: f?.region ?? '', turns: eng.state.turn - mark.turn, damage: Math.round(h.damageTaken - mark.damage),
      kills: kills() - mark.kills, healing: Math.round(healed() - mark.healing), gold: (eng.state.goldFound ?? 0) - mark.gold,
      dark: m.dark.torchOutTurns + (m.dark.bands.dark ?? 0) + (m.dark.bands.dim ?? 0) - mark.dark, sanity: Math.round(sanityOf(h)), torch: Math.round(torchFuel(h)),
      packFull: m.economy.packFullTurns - mark.packFull, hpPct: +(Math.max(0, h.hp) / Math.max(1, h.maxHp)).toFixed(2), level: h.level, died,
    });
    mark = {
      turn: eng.state.turn, damage: h.damageTaken, kills: kills(), healing: healed(), gold: eng.state.goldFound ?? 0,
      dark: m.dark.torchOutTurns + (m.dark.bands.dark ?? 0) + (m.dark.bands.dim ?? 0), packFull: m.economy.packFullTurns,
    };
  };

  return {
    metrics: m,
    beginCommand(method: string, args: unknown[]) {
      const { hero } = eng.state;
      cmdMethod = method;
      cmdAttacked = false;
      cmdMoved = false;
      cmdDmgBefore = hero.damageTaken;
      const id = typeof args[0] === 'string' ? args[0] : '';
      cmdItem = (id && (hero.inventory.find((i) => i.id === id) ?? (hero.equipment.weapon?.id === id ? hero.equipment.weapon : null))) || null;
      if (method === 'throwItem' && cmdItem && CLOUDS.has(cmdItem.templateId)) cloudUntil = ownFireUntil = eng.state.turn + CLOUD_TURNS;
      if (method === 'zapItem' && cmdItem?.templateId === 'wand_fireblast') ownFireUntil = eng.state.turn + CLOUD_TURNS;
      cmdLive = huntersInSight().length > 0;
      if (cmdLive) { readArt(method, args); readRoom(); }
    },
    endCommand(method: string, _args: unknown[], turns: number) {
      const templateId = cmdItem?.templateId ?? '';
      cmdMethod = null;
      cmdItem = null;
      if (turns > 0 && cmdLive && method === 'closeDoor') ensureFight().room.used.add('door');
      if (turns <= 0 || !cmdLive) return; // walking up to somebody asleep, or resting afterwards, is no part of a fight
      let kind: FightActionKind = 'wait';
      if (method === 'useWeaponArt' || method === 'useDuelistAbility') kind = 'art';
      else if (method === 'zapItem') kind = FOCI_IDS.has(templateId) ? 'focus' : 'wand';
      else if (method === 'throwItem') kind = 'throw';
      else if (method === 'kickAt') kind = 'kick';
      else if (method === 'brace') kind = 'brace';
      else if (method === 'useItem' || method === 'drinkDewVial') kind = 'item';
      else if (method === 'escapeHazard') kind = 'step';
      else if (method === 'moveOrAct') kind = cmdAttacked ? 'blow' : cmdMoved ? 'step' : 'wait';
      fightStats.actions[kind] += turns;
      if (kind !== 'wait') ensureFight().kinds.add(kind);
    },
    /** After every command: books the turns it took to where the hero now stands. */
    tick() {
      const s = eng.state;
      const h = s.hero;
      const floor = eng.getFloor();
      if (s.currentDepth !== depth) {
        closeBoss('left');
        closeActiveFight();
        closeFloor(false);
        depth = s.currentDepth;
        noteDoors();
        noteCompanies();
        met.clear();
        kinds.clear();
        fight = 0;
        quiet = 0;
      }
      m.economy.maxPurse = Math.max(m.economy.maxPurse, h.gold);
      const n = s.turn - turn;
      if (n <= 0) return;
      turn = s.turn;
      let bad = false;
      for (const slot of SLOTS) {
        const it = h.equipment[slot];
        if (!it) continue;
        if (slot !== 'weapon') inc(worn, it.templateId, n);
        if (it.cursed) { bad = true; cursed.add(it.id); }
      }
      if (bad) choices.cursedTurns += n;
      let hunting = false;
      for (const e of floor.enemies) {
        if (!kinds.has(e.id)) kinds.set(e.id, e.kind);
        if (e.isAlly || e.hp <= 0 || !floor.tiles[e.y * floor.width + e.x]?.visible) continue;
        if (!met.has(e.id)) { met.add(e.id); foe(e.kind).met++; }
        if (e.aiState === 'hunting' || (e.isBoss && e.alerted)) {
          hunting = true;
          const f = ensureFight();
          f.foes.add(e.id);
          if (e.isBoss) f.isBoss = true;
          const company = e.companyId && unmet.get(e.companyId);
          if (company) {
            unmet.delete(e.companyId!);
            const row = fightStats.companies[company.as];
            row.met++;
            row.mates += company.ids.length - 1;
            row.near += floor.enemies.filter((o) => o.id !== e.id && o.hp > 0 && company.ids.includes(o.id) && Math.max(Math.abs(o.x - e.x), Math.abs(o.y - e.y)) <= MATE_NEAR).length;
          }
        }
        if (e.isBoss && !boss) {
          boss = {
            id: e.id, kind: e.kind, depth: floor.depth, outcome: 'left', t0: turn, heal0: healed(), turns: 0, hpAtStart: h.hp, hpAtEnd: 0, phase: 1, wards: 0,
            wardsBroken: 0, attacks: { hit: 0, missed: 0, broken: 0 }, sanity: Math.round(sanityOf(h)), torch: Math.round(torchFuel(h)), healing: 0,
          };
        }
        if (boss?.id === e.id) boss.phase = e.bossPhase ?? 1;
      }
      if (hunting) {
        if (!fight) m.combat.fights++;
        fight += n;
        quiet = 0;
        m.combat.turns += n;
        m.combat.longest = Math.max(m.combat.longest, fight);
        gear().turns += n;
        activeFight!.turns += n;
        activeFight!.lastLive = s.turn;
      } else {
        if (++quiet > 3) fight = 0;
        // one guardian is one fight, however often the hero breaks off
        if (activeFight && s.turn - activeFight.lastLive > FIGHT_GAP && !(activeFight.isBoss && boss)) closeActiveFight();
      }

      const d = m.dark;
      d.turns += n;
      inc(d.bands, sanityOutlook(floor, h).band, n);
      inc(d.states, sanityState(h).id, n);
      const now = sanityOf(h);
      if (now < sanity) d.lost += sanity - now; else d.gained += now - sanity;
      sanity = now;
      d.lowest = Math.min(d.lowest, Math.round(now));
      const dead = torchFuel(h) <= 0;
      if (dead) d.torchOutTurns += n;
      if (dead && !out) d.torchOuts++;
      if (!dead && out) d.recoveries++;
      out = dead;
      const doused = !dead && effectiveStance(h) === 'doused';
      if (doused) d.dousedTurns = (d.dousedTurns ?? 0) + n;
      if (doused && !byChoice) d.douses = (d.douses ?? 0) + 1;
      byChoice = doused;
      const hunger = hungerStage(h);
      if (hunger === 'hungry') d.hungryTurns += n;
      if (hunger === 'starving') d.starvingTurns += n;
      if (slotsUsed(h.inventory) >= packCapacity(h)) m.economy.packFullTurns += n;
    },
    /** Close the books. Call once, when the run is over. */
    finish(): RunMetrics {
      const s = eng.state;
      closeBoss(s.status === 'dead' ? 'lost' : 'left');
      closeActiveFight();
      closeFloor(s.status === 'dead');
      m.economy.found = s.goldFound ?? 0;
      m.economy.left = s.hero.gold;
      m.harm = Object.fromEntries(Object.entries(s.runStats?.damageBySource ?? {}).map(([k, v]) => [k, Math.round(v)]));
      m.dark.lost = Math.round(m.dark.lost);
      m.dark.gained = Math.round(m.dark.gained);
      m.combat.marksEvaded = Math.max(m.combat.marksEvaded, s.runStats?.telegraphsEvaded ?? 0);
      const e = s.hero.equipment;
      choices.cursedWorn = cursed.size;
      for (const [at, row] of doors) {
        const f = s.floors[at];
        if (!f) continue;
        choices.hiddenDoors += row.hidden.length;
        choices.hiddenFound += row.hidden.filter((i) => f.tiles[i].type !== TileType.DoorSecret).length;
        choices.lockedDoors += row.locked.length;
        choices.lockedOpened += row.locked.filter((i) => f.tiles[i].type !== TileType.DoorLocked).length;
        for (const c of f.challengeRooms ?? []) { choices.seals++; if (c.accepted || c.completed) choices.sealsOpened++; /* some champions' rooms have no seal, and are entered by walking in */ if (c.completed) choices.sealsWon++; }
        for (const a of f.shrines ?? []) { choices.altars++; if (a.used) choices.altarsUsed++; }
        if (f.questNpc) { choices.quests++; if (f.questNpc.rewardClaimed) choices.questsPaid++; }
      }
      const h = s.hero;
      const held = (f: (i: (typeof h.inventory)[number]) => boolean) => h.inventory.filter(f).reduce((a, i) => a + (i.quantity ?? 1), 0);
      m.end = {
        torch: Math.round(torchFuel(h)), sanity: Math.round(sanityOf(h)), hunger: Math.round(h.hunger ?? 0), healing: held((i) => i.templateId === 'potion_healing'), food: held((i) => i.category === 'food'),
        oil: held((i) => i.category === 'fuel'), gold: h.gold, keys: held((i) => i.category === 'key'), slotsFree: packCapacity(h) - slotsUsed(h.inventory),
        foesHunting: eng.getVisibleEnemies().filter((e) => !e.isAlly && e.hp > 0 && e.aiState === 'hunting').length, lit: sanityOutlook(eng.getFloor(), h).band,
      };
      m.lean = { ...leanings(s), to: leanOf(s), deeds: { ...runDeeds(s) } };
      m.gear = { weapon: e.weapon?.templateId, armor: e.armor?.templateId, ring: e.ring?.templateId, level: s.hero.level };
      off();
      return m;
    },
  };
}
