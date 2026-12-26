/**
 * What a run was like, in numbers. It listens to the engine's own events and reads state between turns; it changes
 * nothing, so a run measures the same with or without it (tests/sim_quality.test.ts).
 */
import type { GameEngine } from '../core/engine';
import { hungerStage } from '../core/hunger';
import { packCapacity, slotsUsed } from '../core/inventoryRules';
import { torchFuel } from '../core/light';
import { sanityOf, sanityOutlook, sanityState } from '../core/sanity';
import { TileType, type SimEvent } from '../core/types';

export const METRICS_VERSION = 3;

export type FightActionKind = 'blow' | 'art' | 'wand' | 'focus' | 'throw' | 'kick' | 'brace' | 'item' | 'step' | 'wait';
export type KillSource = 'blow' | 'art' | 'wand' | 'throw' | 'room';

export interface FightBandRow {
  fights: number;
  noDamage: number;
  heavyCost: number;
  singleFoe: number;
  oneAction: number;
  turns: number;
}

export interface FightMetrics {
  byBand: Record<string, FightBandRow>;
  actions: Record<FightActionKind, number>;
  kills: Record<KillSource, number>;
}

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
    torchOutTurns: number; torchOuts: number; recoveries: number; hollow: Record<'stalk' | 'hunt' | 'fade', number>; manifestations: number;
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

function classifyDamageKill(source: string): KillSource {
  const s = source.toLowerCase();
  if (/wand|bolt|zap|missile|beam|ray|psalter|bow|arrow/.test(s)) return 'wand';
  if (/throw|potion|flask|bomb|seed|pouch|pot|bola|caltrops|dart|knife|shuriken|spear|stone|hatchet/.test(s)) return 'throw';
  if (/fire|burn|flame|gas|toxic|lava|chasm|trap|barrel|keg|fall|slam|kick|shove|shock|ice|corrosion|poison|bleed|explosion|pylon|vent|crumb/.test(s)) return 'room';
  return 'blow';
}

export function watchRun(eng: GameEngine) {
  const m: RunMetrics = {
    version: METRICS_VERSION,
    combat: { turns: 0, fights: 0, longest: 0, swings: 0, hits: 0, crits: 0, surprises: 0, damage: 0, foeSwings: 0, foeHits: 0, grazes: 0, biggestHit: 0, biggestHitPct: 0, marksEvaded: 0 },
    foes: {}, weapons: {}, statuses: { onFoes: {}, onHero: {} }, properties: {}, harm: {},
    dark: { turns: 0, bands: {}, states: {}, lost: 0, gained: 0, lowest: 100, torchOutTurns: 0, torchOuts: 0, recoveries: 0, hollow: { stalk: 0, hunt: 0, fade: 0 }, manifestations: 0, hungryTurns: 0, starvingTurns: 0 },
    economy: { found: 0, spent: 0, sold: 0, left: 0, merchants: [], buys: 0, sales: 0, services: 0, refusedTooDear: 0, packFullTurns: 0, maxPurse: 0 },
    bosses: [], floors: [], finds: { discoveries: 0, chests: 0, secrets: 0, traps: 0, items: 0 }, gear: { level: 1 },
    fightStats: {
      byBand: {},
      actions: { blow: 0, art: 0, wand: 0, focus: 0, throw: 0, kick: 0, brace: 0, item: 0, step: 0, wait: 0 },
      kills: { blow: 0, art: 0, wand: 0, throw: 0, room: 0 },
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

  // TW-801: per-fight episode tracking and command-level action/kill attribution
  const lastKillSrc = new Map<string, KillSource>();
  let cmdMethod: string | null = null;
  let cmdArgs: unknown[] = [];
  let cmdAttacked = false;
  let cmdMoved = false;
  let cmdZapped: 'wand' | 'focus' | null = null;
  let cmdHostileIds = new Set<string>();
  let cmdDmgBefore = 0;
  let activeFight: {
    depth: number;
    isBoss: boolean;
    dmgStart: number;
    hpCap: number;
    turns: number;
    foes: Set<string>;
    kinds: Set<FightActionKind>;
  } | null = null;

  const ensureFight = (depthNow: number, dmgBase = eng.state.hero.damageTaken) => {
    if (!activeFight) {
      activeFight = {
        depth: depthNow,
        isBoss: Boolean(boss),
        dmgStart: dmgBase,
        hpCap: Math.max(1, eng.state.hero.maxHp),
        turns: 0,
        foes: new Set<string>(),
        kinds: new Set<FightActionKind>(),
      };
    }
    return activeFight;
  };
  const closeActiveFight = () => {
    if (!activeFight) return;
    if (activeFight.turns > 0 || activeFight.foes.size > 0 || activeFight.kinds.size > 0) {
      const band = activeFight.isBoss ? 'boss' : bandOf(activeFight.depth);
      const row = (fightStats.byBand[band] ??= { fights: 0, noDamage: 0, heavyCost: 0, singleFoe: 0, oneAction: 0, turns: 0 });
      const dmg = Math.max(0, eng.state.hero.damageTaken - activeFight.dmgStart);
      row.fights++;
      if (dmg <= 0) row.noDamage++;
      if (dmg >= activeFight.hpCap * 0.4) row.heavyCost++;
      if (activeFight.foes.size <= 1) row.singleFoe++;
      if (activeFight.kinds.size === 1) row.oneAction++;
      row.turns += activeFight.turns;
    }
    activeFight = null;
  };

  const on = (ev: SimEvent) => {
    switch (ev.type) {
      case 'attack': {
        const c = m.combat;
        if (ev.attackerId === heroId) {
          cmdAttacked = true;
          cmdHostileIds.add(ev.defenderId);
          const src: KillSource = cmdMethod === 'useWeaponArt' ? 'art' : cmdMethod === 'throwItem' ? 'throw' : 'blow';
          lastKillSrc.set(ev.defenderId, src);
          const g = gear();
          c.swings++; g.swings++;
          if (ev.hit) { c.hits++; g.hits++; c.damage += ev.damage; g.damage += ev.damage; }
          if (ev.crit) { c.crits++; g.crits++; }
          if (ev.surprise) { c.surprises++; g.surprises++; }
        } else if (ev.defenderId === heroId) {
          cmdHostileIds.add(ev.attackerId);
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
      case 'zap_fx': {
        const itemId = typeof cmdArgs[0] === 'string' ? cmdArgs[0] : '';
        const item = itemId ? (eng.state.hero.inventory.find((i) => i.id === itemId) ?? (eng.state.hero.equipment.weapon?.id === itemId ? eng.state.hero.equipment.weapon : undefined)) : undefined;
        cmdZapped = item && FOCI_IDS.has(item.templateId) ? 'focus' : 'wand';
        break;
      }
      case 'damage': {
        if (ev.targetId !== heroId) {
          cmdHostileIds.add(ev.targetId);
          const src: KillSource =
            cmdMethod === 'useWeaponArt' ? 'art'
              : cmdMethod === 'zapItem' ? 'wand'
              : cmdMethod === 'throwItem' ? 'throw'
              : cmdMethod === 'kickAt' ? 'room'
              : classifyDamageKill(ev.source);
          lastKillSrc.set(ev.targetId, src);
        }
        break;
      }
      case 'actor_moved': {
        if (ev.actorId === heroId) cmdMoved = true;
        break;
      }
      case 'death':
        if (ev.isHero) { if (lastHitBy) foe(lastHitBy).kills++; } else {
          const f = foe(kindOf(ev.actorId));
          f.killed++;
          if (!met.has(ev.actorId)) { met.add(ev.actorId); f.met++; } // killed before a turn had passed with it in sight
          const kSrc = lastKillSrc.get(ev.actorId) ?? (cmdMethod === 'useWeaponArt' ? 'art' : cmdMethod === 'zapItem' ? 'wand' : cmdMethod === 'throwItem' ? 'throw' : cmdMethod === 'kickAt' ? 'room' : 'blow');
          fightStats.kills[kSrc]++;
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
      cmdMethod = method;
      cmdArgs = args;
      cmdAttacked = false;
      cmdMoved = false;
      cmdZapped = null;
      cmdHostileIds = new Set<string>();
      cmdDmgBefore = eng.state.hero.damageTaken;
    },
    endCommand(method: string, _args: unknown[], turns: number) {
      if (turns > 0) {
        const floor = eng.getFloor();
        const huntingNow = floor.enemies.some((e) => !e.isAlly && e.hp > 0 && floor.tiles[e.y * floor.width + e.x]?.visible && (e.aiState === 'hunting' || e.isBoss));
        if (activeFight || huntingNow || cmdAttacked || cmdHostileIds.size > 0) {
          const f = ensureFight(eng.state.currentDepth, cmdDmgBefore);
          for (const id of cmdHostileIds) f.foes.add(id);
          let kind: FightActionKind = 'wait';
          if (method === 'useWeaponArt' || method === 'useDuelistAbility') kind = 'art';
          else if (method === 'zapItem') kind = cmdZapped ?? 'wand';
          else if (method === 'throwItem') kind = 'throw';
          else if (method === 'kickAt') kind = 'kick';
          else if (method === 'brace') kind = 'brace';
          else if (method === 'useItem' || method === 'drinkDewVial') kind = 'item';
          else if (method === 'moveOrAct') kind = cmdAttacked ? 'blow' : cmdMoved ? 'step' : 'wait';
          else if (method === 'escapeHazard') kind = 'step';
          fightStats.actions[kind] += turns;
          if (kind !== 'wait') f.kinds.add(kind);
        }
      }
      cmdMethod = null;
      cmdArgs = [];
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
      for (const slot of ['weapon', 'armor', 'ring'] as const) {
        const it = h.equipment[slot];
        if (!it) continue;
        if (slot !== 'weapon') inc(worn, it.templateId, n);
        if (it.cursed) { bad = true; cursed.add(it.id); }
      }
      if (bad) choices.cursedTurns += n;
      let hunting = false;
      const visibleHunting: string[] = [];
      let bossVisible = false;
      for (const e of floor.enemies) {
        if (!kinds.has(e.id)) kinds.set(e.id, e.kind);
        if (e.isAlly || e.hp <= 0 || !floor.tiles[e.y * floor.width + e.x]?.visible) continue;
        if (!met.has(e.id)) { met.add(e.id); foe(e.kind).met++; }
        if (e.aiState === 'hunting' || (e.isBoss && e.alerted)) {
          hunting = true;
          visibleHunting.push(e.id);
          if (e.isBoss) bossVisible = true;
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
        const f = ensureFight(s.currentDepth);
        f.turns += n;
        if (bossVisible) f.isBoss = true;
        for (const id of visibleHunting) f.foes.add(id);
      } else if (++quiet > 3) {
        fight = 0;
        closeActiveFight();
      } else if (activeFight) {
        activeFight.turns += n;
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
      m.gear = { weapon: e.weapon?.templateId, armor: e.armor?.templateId, ring: e.ring?.templateId, level: s.hero.level };
      off();
      return m;
    },
  };
}
