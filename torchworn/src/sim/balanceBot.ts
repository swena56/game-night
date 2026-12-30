/**
 * Balance harness (#2585 item 9): a headless bot plays seeded solo runs on the real GameEngine and the results are
 * rolled up into a report (deaths by floor and cause, win rate per class, average floor, pickup/use rate per item).
 *
 * The bot plays like a careful new player: fight what it sees, pick everything up, drink and read unknowns when no
 * foe is in sight (that is how it identifies them), heal under 35% HP, eat when hungry, wear better gear it can lift,
 * explore each floor, then take the stairs. It never cheats by peeking at unidentified items.
 */
import { bestToWear, trinketSlot, wantsToWear } from '../core/actions/wear';
import { isWearable, workingArtifacts } from '../core/equipment';
import { gathersCharge } from '../core/attunement';
import { botPrepPick } from '../core/actions/prep';
import { sharePool } from '../core/elements';
import { withoutWardedBoss } from '../core/bossStages';
import { wayOut } from '../core/bossMarks';
import { allUnlocks } from '../core/hearth';
import { kegShot, missileFor } from '../core/actions/barrels';
import { kickPays, kickSetup, pickWeaponArtMomentTarget } from '../core/combatTactics';
import { willSurpriseAttack } from '../core/combat';
import { TORCH_DIM, TORCH_LOW, torchFuel } from '../core/light';
import { hasBridgeEscape } from '../core/bridgeSafety';
import { HUNGER_PECKISH, hungerBlocksRegen, hungerOf, isStarving } from '../core/hunger';
import { stepRoundShield } from '../core/ai';
import { GameEngine } from '../core/engine';
import { chebyshev, getTile, hasLineOfSight, isPassable, shotReaches } from '../core/fov';
import { diagonalBlocked, findPath } from '../core/pathfinding';
import { TileType, type DungeonFloor, type HeroClass, type Item } from '../core/types';
import { HERO_CLASS_DEFS, UNIVERSAL_TALENTS } from '../core/content';
import { WELL_READ } from './wellRead';
import { botTalentScore, openTalents } from '../core/talentPaths';
import { botRelicPick } from '../core/relics';
import { botEdgePick, EDGE_DEFS } from '../core/loot';
import type { ServiceId } from '../core/economy';
import { wornThemes } from '../core/gearMods';
import { imbueResult } from '../core/itemRarity';
import { imbueThemes, isGlyph } from '../core/merchantServices';
import { runesOf } from '../core/merchantStock';
import { isImportantPickup, junkIds, leastUseful } from '../core/inventoryRules';
import { isLit } from '../core/actions/delve';
import { stepsOnto } from '../core/actions/vaults';
import { sanityOf } from '../core/sanity';
import { warmthLeft } from '../core/wounds';

/**
 * On the way to a locked door the hero has the key to, as a tap on it goes: up to it and into it. The nearest explored one that can be
 * walked to, or `bound` while that is one; `next` is the tile to step to. A route to the door itself never exists, as a shut door is no ground.
 */
export function wayToLockedDoor(eng: GameEngine, bound = -1): { at: number; next: { x: number; y: number }; path: { x: number; y: number }[] } | null {
  const floor = eng.getFloor();
  const { x: hx, y: hy } = eng.state.hero;
  let best: ReturnType<typeof wayToLockedDoor> = null;
  for (let at = 0; at < floor.tiles.length; at++) {
    if (floor.tiles[at].type !== TileType.DoorLocked || !floor.tiles[at].explored) continue;
    const door = { x: at % floor.width, y: (at / floor.width) | 0 };
    for (const p of stepsOnto(floor, door.x, door.y)) {
      const t = getTile(floor, p.x, p.y);
      if (!t?.explored || !isPassable(t.type, false)) continue;
      const here = p.x === hx && p.y === hy;
      const path = here ? [] : eng.planPathTo(p.x, p.y);
      if (!here && !path.length) continue;
      if (!best || (at === bound && best.at !== bound) || ((at === bound || best.at !== bound) && path.length < best.path.length)) best = { at, next: here ? door : path[0], path };
    }
  }
  return best;
}

export const ALL_CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];

export interface RunResult {
  seed: string;
  heroClass: HeroClass;
  subclass?: string;
  difficulty: 'normal' | 'hard';
  won: boolean;
  deepest: number;
  diedOn: number | null;
  cause: string | null;
  turns: number;
  stuck: boolean;
  damageDealt?: number;
  damageTaken?: number;
  healingConsumed?: number;
  torchOilUsed?: number;
  relics?: string[];
  picked: Record<string, number>;
  used: Record<string, number>;
  /** Dungeon identity round: one row per floor left (or died on), for the expedition report. */
  floors?: FloorStat[];
}

/** What one floor cost and gave (scripts/expedition.ts rolls these up per depth). */
export interface FloorStat {
  depth: number;
  turns: number;
  damageTaken: number;
  /** healing draughts drunk on this floor */
  heals: number;
  /** torch fuel burned on this floor (turns of bright flame) */
  oilBurned: number;
  /** lamp oil refills used on this floor */
  refills: number;
  /** pack items carried when leaving (stacks count once) */
  inventory: number;
  /** weapon + armor gear score when leaving */
  gear: number;
  hpPct: number;
  level: number;
  died: boolean;
}

/**
 * What a delver puts first at a merchant: a bit of everything, survival, the forge, wares and enchantments (never the
 * forge), or as little as possible.
 */
export type ShopPlan = 'balanced' | 'supplies' | 'forge' | 'wares' | 'hoard';

export interface BotOptions {
  maxDepth?: number;
  /** Round 2 Hearth: run with every unlock ('all') or the base pools (default). The band must hold for both. */
  unlocks?: 'none' | 'all';
  /** stop the run once it has spent this many engine turns (counts as neither win nor death) */
  maxTurns?: number;
  /** a floor that takes longer than this is abandoned for the stairs */
  floorTurns?: number;
  trace?: boolean;
  /**
   * 'careful' (default) plays like a cautious new player; 'strong' plays like a practised one (#2589 item 5): rests
   * to full (it drinks healing at 35% like the careful bot: drinking at 50% ran it dry by region 5, 1 win in 60), opens fights at range with wands/throws/seeds, steps out of gas, wears rings, so the late
   * floors and bosses get measured too.
   */
  policy?: 'careful' | 'strong' | 'rogue';
  /** Never steps off marked tiles: what the warnings are worth is the gap between this and the ordinary bot. */
  ignoreMarks?: boolean;
  /** How it spends at a merchant (economy lab). Default 'balanced'. */
  shopPlan?: ShopPlan;
  /** Ascension level 0–5 (polish plan phase 6: each level should lower the win rate). */
  ascension?: number;
  /** Play this engine (the live solo run) instead of building one from seed/class. */
  engine?: GameEngine;
  /** What it does about a floor's question (core/floorHeart.ts): goes to it and takes the offer, or keeps out of that room. Neither by default. */
  heart?: 'always' | 'never';
  /** Called before every bot decision (QA invariant sweeps). */
  onStep?: (eng: GameEngine) => void;
}

const ATTACK_WANDS = new Set([
  'wand_magic_missile', 'wand_fireblast', 'wand_frost', 'wand_lightning', 'wand_disintegration', 'wand_blast_wave',
  'wand_corruption', 'wand_regrowth', 'wand_tides', 'wand_dawn', 'wand_hush', 'mages_staff',
  // the Thornstalker's bow (endless arrows) and the Lampbearer's psalter bolt are their classes' ranged attacks: a
  // harness that never fires them measures those classes without their main weapon
  'spirit_bow', 'holy_tome',
]);
const THROW_SEEDS = new Set(['seed_firebloom', 'seed_icecap', 'seed_sorrowmoss', 'seed_earthroot', 'seed_swiftthistle', 'seed_dreamleaf', 'seed_gritwort', 'seed_hushbell']);

const ESCAPES = ['scroll_teleport', 'potion_invisibility', 'scroll_terror', 'scroll_lullaby', 'potion_shielding', 'scroll_stillness'];
const THROW_POTIONS = new Set(['potion_liquid_flame', 'potion_frost', 'potion_toxic_gas']);

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const known = (eng: GameEngine, it: Item) => it.identified || eng.state.identifiedTemplates.includes(it.templateId);
const bump = (m: Record<string, number>, k: string) => (m[k] = (m[k] ?? 0) + 1);

/** Little or no barrier left, for a hero who can raise one. */
export const lowBarrier = (h: { heroClass: HeroClass; shield: number; level: number }): boolean => h.heroClass === 'cleric' && h.shield < 2 + h.level / 2;

/** A gear score, so the bot only swaps for something clearly better that it is strong enough to wear. */
export function gearScore(it: Item, str: number): number {
  if (it.cursed && it.cursedKnown) return -99;
  const pen = Math.max(0, (it.strReq ?? 10) - str) * 3;
  if (it.category === 'weapon') return ((it.minDmg ?? 1) + (it.maxDmg ?? 4)) / 2 + it.level * 1.5 - pen;
  if (it.category === 'armor') return (it.maxDr ?? 0) + it.level * (it.tier ?? 1) - pen;
  return 0;
}

/** Reachable tile nearest the exit (straight-line) that has not been searched from yet, BFS over passable tiles. */
function searchSpot(floor: DungeonFloor, sx: number, sy: number, searched: Set<number>): { x: number; y: number } | null {
  const w = floor.width;
  const seen = new Uint8Array(w * floor.height);
  const q = [sy * w + sx];
  seen[q[0]] = 1;
  let best: { x: number; y: number; d: number } | null = null;
  while (q.length) {
    const i = q.pop()!;
    const x = i % w;
    const y = (i / w) | 0;
    if (!searched.has(i)) {
      const d = Math.hypot(x - floor.exit.x, y - floor.exit.y);
      if (!best || d < best.d) best = { x, y, d };
    }
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= floor.height) continue;
        const j = ny * w + nx;
        if (seen[j] || !isPassable(floor.tiles[j].type, false)) continue;
        seen[j] = 1;
        q.push(j);
      }
    }
  }
  return best;
}

export function runBotGame(seed: string, heroClass: HeroClass, difficulty: 'normal' | 'hard', opts: BotOptions = {}): RunResult {
  const steps = botGameSteps(seed, heroClass, difficulty, opts);
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/**
 * The bot's run as a generator that yields before every decision, so a live view (the GPU soak test) can play it a
 * step per tick. `opts.engine` plays an existing engine instead of a fresh one.
 */
export function* botGameSteps(seed: string, heroClass: HeroClass, difficulty: 'normal' | 'hard', opts: BotOptions = {}): Generator<void, RunResult, void> {
  const strong = opts.policy === 'strong';
  const maxDepth = opts.maxDepth ?? 25;
  const maxTurns = opts.maxTurns ?? 20000;
  const floorTurns = opts.floorTurns ?? 700;
  const u = opts.unlocks === 'all' ? allUnlocks() : null;
  const eng = opts.engine ?? new GameEngine({
    seed,
    difficulty,
    heroClass,
    maxDepth,
    loreKnown: WELL_READ,
    ascensionLevel: opts.ascension ?? 0,
    ...(u ? { unlockedBoons: u.boons, unlockedRelics: u.relics, unlockedEncounters: u.encounters, unlockedKits: u.kits, altKit: true } : {}),
  });
  eng.confirmDangers = false;
  const picked: Record<string, number> = {};
  const used: Record<string, number> = {};
  const seen = new Set<string>();
  const use = (it: Item, target?: string) => {
    const tpl = it.templateId;
    const ok = eng.useItem(it.id, target);
    if (ok) bump(used, tpl);
    return ok;
  };
  const zap = (it: Item, x: number, y: number) => {
    const tpl = it.templateId;
    const ok = eng.zapItem(it.id, x, y);
    if (ok) bump(used, tpl);
    return ok;
  };
  const toss = (it: Item, x: number, y: number) => {
    const tpl = it.templateId;
    const ok = eng.throwItem(it.id, x, y);
    if (ok) bump(used, tpl);
    return ok;
  };
  // take the first starting boon on offer, like a player who doesn't read closely (#2589 item 8)
  if (eng.state.boonOffer?.length) eng.chooseStartBoon(eng.state.boonOffer[0]);
  const keyCount = () =>
    eng.state.hero.inventory
      .filter((i) => i.templateId === 'iron_key' && (i.keyDepth === undefined || i.keyDepth === eng.state.currentDepth))
      .reduce((n, i) => n + i.quantity, 0);

  /** Decisions spent on each floor's question. */
  const heartTries = new Map<number, number>();
  let floorStart = 0;
  let depthNow = 1;
  const floors: FloorStat[] = [];
  let lastFuel = torchFuel(eng.state.hero);
  let fs = { dmg0: eng.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const countUsed = (pred: (t: string) => boolean) => Object.entries(used).reduce((n, [t, k]) => n + (pred(t) ? k : 0), 0);
  const closeFloor = (died: boolean) => {
    const h = eng.state.hero;
    const heals = countUsed((t) => t === 'potion_healing');
    const refills = countUsed((t) => t.startsWith('oil_flask'));
    floors.push({
      depth: depthNow,
      turns: eng.state.turn - floorStart,
      damageTaken: h.damageTaken - fs.dmg0,
      heals: heals - fs.heals0,
      oilBurned: Math.round(fs.oil),
      refills: refills - fs.refills0,
      inventory: h.inventory.length,
      gear: Math.round((h.equipment.weapon ? gearScore(h.equipment.weapon, h.strength) : 0) + (h.equipment.armor ? gearScore(h.equipment.armor, h.strength) : 0)),
      hpPct: +(Math.max(0, h.hp) / Math.max(1, h.maxHp)).toFixed(2),
      level: h.level,
      died,
    });
    fs = { dmg0: h.damageTaken, oil: 0, heals0: heals, refills0: refills };
  };
  let stuck = false;
  let idle = 0;
  let searched = new Set<number>();
  // where the foe we were closing on was last seen: tall grass or a corner can hide it for a step, and turning back to
  // explore then flip-flopped forever between seeing it and not (a floor-2 run starved that way)
  let chase: { x: number; y: number; ttl: number } | null = null;
  let fightTurns = 0; // turns in a row with a foe in reach
  // a floor that has run far too long: stop turning back for lamps or a last corner and commit to the stairs (P4A-12, P4A-36)
  const overdue = () => eng.state.turn - floorStart > floorTurns * 4;
  let calm: { at: number; hp: number }[] = []; // tile and health on its last quiet steps
  let moveOn = 0; // until this turn it does no errands, only walks to the stairs
  // lava it has no way round is crossed in one go: stepping back out and planning the same route again burned it to death
  let wade: { x: number; y: number } | null = null;
  const isLava = (x: number, y: number) =>
    getTile(eng.getFloor(), x, y)?.type === TileType.Lava && eng.state.hero.equipment.armor?.glyph !== 'brimstone';
  const throughLava = (p: { x: number; y: number }[]) => p.some((q) => isLava(q.x, q.y));
  // gas that never clears (a seep, a spore room) across the only way: the same. Turning back at the first foul tile and
  // planning the same route again gassed it to death (BAL-normal-duelist-0, -7, -25)
  let crossing: { x: number; y: number } | null = null;
  const isFoul = (x: number, y: number) => (getTile(eng.getFloor(), x, y)?.toxicGas ?? 0) > 0.35;
  /** A calm walk just took a step: if that was into gas, it means to come out on the far side. */
  const crossTo = (to: { x: number; y: number }) => {
    if (isFoul(eng.state.hero.x, eng.state.hero.y)) crossing = { x: to.x, y: to.y };
  };
  /** The gas along a route would take half the health it has left (damage as in environment.ts). */
  const tooFoul = (p: { x: number; y: number }[]) => {
    const f = eng.getFloor();
    const breaths = p.filter((q) => (getTile(f, q.x, q.y)?.toxicGas ?? 0) > 0.8).length;
    return breaths * Math.max(1, Math.round(1 + f.depth * 0.4)) >= eng.state.hero.hp / 2;
  };
  let fireSkip = 0; // no fire near when it last looked: don't search again every step
  let lampGoal: string | undefined; // the cold sconce it is walking to
  let doorGoal = -1; // the locked door it is walking to
  let doorSteps = 0; // decisions spent on this floor's locked doors
  const stood = new Map<number, number>(); // how often it set out from each tile of this floor
  const steppedRound = new Set<string>(); // foes it has walked round once for a kick
  const trail: number[] = []; // its last tiles
  let letLie = 0; // sleepers are left alone until this turn
  const noWay = new Map<string, number>(); // turns spent waiting on a visible foe with no path to it
  for (let step = 0; step < maxTurns * 3 && eng.state.status === 'playing' && eng.state.turn < maxTurns; step++) {
    yield;
    if (eng.state.status !== 'playing') break;
    opts.onStep?.(eng);
    const hero = eng.state.hero;
    const floor = eng.getFloor();
    // inventory overhaul: a full pack is cleared of suggested junk, the way a player would (a free action)
    if (eng.freeSlots() <= 1) {
      const junk = junkIds(hero, eng.evalCtx);
      if (junk.length) eng.salvageItems(junk);
    }
    // something worth having didn't fit: give up the least useful thing for it
    for (const g of eng.groundItemsHere()) {
      if (eng.freeSlots() > 0 || !isImportantPickup(hero, g, eng.evalCtx)) continue;
      const spare = leastUseful(hero, eng.evalCtx);
      if (spare) eng.swapGroundItem(g.id, spare.id, 'salvage');
    }
    // expedition report: per-step oil burn, and a row when the floor changes
    const fuelNow = torchFuel(hero);
    if (fuelNow < lastFuel) fs.oil += lastFuel - fuelNow;
    lastFuel = fuelNow;
    if (floor.depth !== depthNow) {
      closeFloor(false);
      depthNow = floor.depth;
      chase = null;
      crossing = null;
      doorGoal = -1;
      doorSteps = 0;
      stood.clear();
      floorStart = eng.state.turn;
      searched = new Set<number>();
    }
    for (const it of hero.inventory) {
      if (!seen.has(it.id)) {
        seen.add(it.id);
        bump(picked, it.templateId);
      }
    }
    // round 2: take a relic after a boss and an edge after an upgrade, as a player would
    if (hero.relicOffer?.length) eng.chooseRelic(botRelicPick(hero.relicOffer) ?? '');
    if (hero.prepOffer) eng.choosePrep(botPrepPick(hero));
    if (hero.edgeOffer) {
      const pick = botEdgePick(hero.edgeOffer.options);
      if (!pick || !eng.chooseEdge(hero.edgeOffer.itemId, pick)) eng.declineEdge();
    }
    // holding the Crown: press Claim Victory, as the game prompts
    if (eng.state.hasAmulet) {
      eng.claimAmuletVictory();
      break;
    }
    const before = eng.state.turn;
    const keysBefore = keyCount();
    let foes = eng.getVisibleEnemies().filter((e) => !e.isAlly && e.hp > 0);
    // a sleeper seen from one tile and hidden from the next sent it to and fro for ever: after a while it lets it lie
    trail.push(hero.y * floor.width + hero.x);
    if (trail.length > 24) trail.shift();
    if (trail.length === 24 && new Set(trail).size <= 3 && foes.length && foes.every((e) => e.aiState === 'sleeping')) letLie = eng.state.turn + 40;
    // two errands that each undo the other kept it stepping to and fro with nobody about: it drops both and leaves
    calm = foes.length ? [] : [...calm.slice(-39), { at: hero.y * floor.width + hero.x, hp: hero.hp }];
    if (calm.length === 40 && new Set(calm.map((c) => c.at)).size <= 3 && hero.hp <= calm[0].hp) {
      moveOn = eng.state.turn + 60;
      calm = [];
    }
    const fedUp = eng.state.turn < moveOn;
    if (eng.state.turn < letLie) foes = foes.filter((e) => e.aiState !== 'sleeping' || chebyshev(e.x, e.y, hero.x, hero.y) <= 1);
    // a warded boss can't be hurt: fight what holds the ward up (its marked tiles are still read from `foes`)
    // a foe in sight across a chasm, with no way to it: after a few turns of waiting for it to come, get on with the floor
    const near = withoutWardedBoss(foes).filter((e) => (noWay.get(e.id) ?? 0) < 12 || chebyshev(hero.x, hero.y, e.x, e.y) <= 1).sort((a, b) => Math.max(Math.abs(a.x - hero.x), Math.abs(a.y - hero.y)) - Math.max(Math.abs(b.x - hero.x), Math.abs(b.y - hero.y)))[0];

    // A separate experimental policy leaves the historical careful baseline intact. Douse only for an
    // immediately available surprise, then restore sight; darkness alone does not make an alerted foe unaware.
    if (opts.policy === 'rogue' && hero.heroClass === 'rogue' && torchFuel(hero) > 0) {
      const ambush = near && chebyshev(hero.x, hero.y, near.x, near.y) <= 1 &&
        (near.aiState === 'sleeping' || !near.alerted) && !isLit(floor, hero.x, hero.y);
      const stance = ambush ? 'doused' : 'bright';
      if ((hero.torchStance ?? 'bright') !== stance && eng.setTorchStance(stance)) bump(used, `torch_${stance}`);
    }

    // 0. step out of gas or fire: walk to clean air, else to the clearest neighbour
    if (!isLava(hero.x, hero.y)) wade = null;
    if (wade) {
      const on = findPath(floor, hero.x, hero.y, wade.x, wade.y, { avoidHazards: true, allowGoalOccupied: true });
      if (on.length > 0) eng.moveOrAct(on[0].x - hero.x, on[0].y - hero.y);
      if (eng.state.turn !== before) continue;
    }
    if (!isFoul(hero.x, hero.y) || getTile(floor, hero.x, hero.y)!.fire > 0) crossing = null;
    if (crossing) {
      const drink = hero.hp < hero.maxHp * 0.35 && hero.inventory.find((i) => i.templateId === 'potion_healing' && known(eng, i));
      if (drink && use(drink)) continue;
      const on = eng.planPathTo(crossing.x, crossing.y);
      if (on.length > 0) eng.moveOrAct(on[0].x - hero.x, on[0].y - hero.y);
      if (eng.state.turn !== before) continue;
      crossing = null;
    }
    if (eng.isHeroInHazard() && eng.escapeHazard() && eng.state.turn !== before) continue;
    const hereT = getTile(floor, hero.x, hero.y);
    if (hereT && (hereT.toxicGas > 0.2 || hereT.fire > 0)) {
      let best: { dx: number; dy: number; v: number } | null = null;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const t = getTile(floor, hero.x + dx, hero.y + dy);
          if (!t || !isPassable(t.type, false) || t.type === TileType.Lava || t.type === TileType.Chasm) continue;
          if (diagonalBlocked(floor, hero.x, hero.y, dx, dy)) continue;
          if (floor.enemies.some((e) => e.hp > 0 && e.x === hero.x + dx && e.y === hero.y + dy)) continue;
          const v = t.toxicGas + (t.fire > 0 ? 5 : 0);
          if (!best || v < best.v) best = { dx, dy, v };
        }
      }
      if (best && best.v < hereT.toxicGas + (hereT.fire > 0 ? 5 : 0)) {
        eng.moveOrAct(best.dx, best.dy);
        if (eng.state.turn !== before) continue;
      }
    }
    // 1. survive: heal when low (known healing first, then any unknown potion as a gamble)
    if (hero.hp < hero.maxHp * 0.35 || (strong && eng.getDotForecast().lethal)) {
      const heal = hero.inventory.find((i) => i.templateId === 'potion_healing' && known(eng, i));
      if (heal && use(heal)) continue;
      if (near) {
        // no healing: the escape tools a player reaches for, then any unknown potion as a gamble
        const escape = hero.inventory.find((i) => ESCAPES.includes(i.templateId) && known(eng, i));
        if (escape && use(escape)) continue;
        const gamble = hero.inventory.find((i) => i.category === 'potion' && !known(eng, i));
        if (gamble && use(gamble)) continue;
      }
    }
    // the Lampbearer's barrier goes up as a fight reaches it; without this the bot played that hero with its main defence unused
    if (near && !near.anchored && near.aiState === 'hunting' && chebyshev(near.x, near.y, hero.x, hero.y) <= 2 && lowBarrier(hero)) {
      const psalter = hero.inventory.find((i) => i.templateId === 'holy_tome' && (i.charges ?? 0) > 0);
      if (psalter && zap(psalter, hero.x, hero.y)) continue;
    }
    // 2. keep the torch alive (phase 2: oil replaced food as the clock); food is a heal now, eaten when hurt and safe
    if (torchFuel(hero) <= TORCH_LOW) {
      const oil = hero.inventory.find((i) => i.category === 'fuel');
      if (oil && use(oil)) continue;
      // no oil but a spare meal and a full belly: render the food into oil (hunger round)
      const spare = hero.inventory.find((i) => i.category === 'food');
      if (!oil && spare && foes.length === 0 && torchFuel(hero) <= TORCH_DIM && hungerOf(hero) < HUNGER_PECKISH && eng.renderFood(spare.id)) continue;
      // no oil: walk to a cold sconce it has seen and kindle the torch from it
      if (!oil && foes.length === 0 && !overdue() && !fedUp) {
        const cold = (floor.sconces ?? [])
          .filter((sc) => !sc.lit && getTile(floor, sc.fx, sc.fy)?.explored)
          // keep to the sconce it set out for: two of them can swap places as "nearest" with every step (P3-8 floor 24)
          .sort((a, b) => Number(b.id === lampGoal) - Number(a.id === lampGoal) || chebyshev(hero.x, hero.y, a.fx, a.fy) - chebyshev(hero.x, hero.y, b.fx, b.fy))
          .find((sc) => {
            if (hero.x === sc.fx && hero.y === sc.fy) return true;
            const p = eng.planPathTo(sc.fx, sc.fy);
            return p.length > 0 && !throughLava(p) && !tooFoul(p);
          });
        lampGoal = cold?.id;
        if (cold) {
          if (hero.x === cold.fx && hero.y === cold.fy) {
            eng.moveOrAct(cold.x - hero.x, cold.y - hero.y);
            if (eng.state.turn !== before) continue;
          } else {
            const path = eng.planPathTo(cold.fx, cold.fy);
            if (path.length > 0) {
              eng.moveOrAct(path[0].x - hero.x, path[0].y - hero.y);
              crossTo({ x: cold.fx, y: cold.fy });
              if (eng.state.turn !== before) continue;
            }
          }
        }
      }
    }
    if (foes.length === 0 && hero.hp < hero.maxHp * 0.6) {
      const food = hero.inventory.find((i) => i.category === 'food' && i.templateId !== 'mystery_meat');
      if (food && use(food)) continue;
    }
    // hunger: eat once Hungry with nobody in sight (raw haunch only when starving)
    if (foes.length === 0 && hungerBlocksRegen(hero)) {
      const food =
        hero.inventory.find((i) => i.category === 'food' && i.templateId !== 'mystery_meat') ??
        (isStarving(hero) ? hero.inventory.find((i) => i.templateId === 'mystery_meat') : undefined);
      if (food && use(food)) continue;
    }
    // 2a0. round 2 signature moves: standing on a foe's marked wind-up tiles, step to a safe neighbour (a player
    // reads the red tiles; the bot does the same). Prefer a tile next to the winding foe, to punish its recovery.
    {
      const marked = new Set<number>();
      // a guardian's marks show even while the dark hides the guardian (computeEnemyTelegraphs)
      const winding = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && e.windup && (foes.includes(e) || e.isBoss));
      for (const e of winding) for (const t of e.windup?.tiles ?? []) marked.add(t.y * floor.width + t.x);
      if (!opts.ignoreMarks && marked.has(hero.y * floor.width + hero.x)) {
        const winder = winding.find((e) => e.windup?.tiles.some((t) => t.x === hero.x && t.y === hero.y));
        let best: { dx: number; dy: number; d: number } | null = null;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = hero.x + dx;
            const ny = hero.y + dy;
            if (marked.has(ny * floor.width + nx)) continue;
            const t = getTile(floor, nx, ny);
            if (!t || !isPassable(t.type, false) || t.type === TileType.Lava || t.type === TileType.Chasm || t.toxicGas > 0.2 || t.fire > 0) continue;
            if (floor.enemies.some((e) => e.hp > 0 && e.x === nx && e.y === ny)) continue;
            const d = winder ? chebyshev(nx, ny, winder.x, winder.y) : 0;
            if (!best || d < best.d) best = { dx, dy, d };
          }
        }
        // no clear tile beside us: a guardian's marks can be several steps deep, so take the first step of the way out
        const way = best ? null : wayOut(floor, hero, winding.flatMap((e) => e.windup?.tiles ?? []));
        if (way?.length) best = { dx: way[0].x - hero.x, dy: way[0].y - hero.y, d: 0 };
        if (best) {
          eng.moveOrAct(best.dx, best.dy);
          if (eng.state.turn !== before) continue;
        }
        // no way off it: meet it braced
        if (!best && !hero.statuses.some((st) => st.kind === 'braced') && eng.brace()) {
          bump(used, 'brace');
          continue;
        }
      }
    }
    // 2a. a foe shouting 'fully charged, move away NOW' gets obeyed: step to the reachable neighbour farthest from it.
    // The Oculus of Ruin and Vaelor fire a 6-7 tile beam along line of sight, so for them breaking sight beats distance
    // (the Oculus blast was the strong bot's top killer while it only dodged bosses within 3)
    const beam = (e: { kind: string }) => e.kind === 'evil_eye' || e.kind === 'vaelor';
    const charged = foes.find((e) => (e.isBoss || beam(e)) && e.pumpedUp >= 1 && chebyshev(e.x, e.y, hero.x, hero.y) <= (beam(e) ? 7 : 3));
    if (charged) {
      let best: { dx: number; dy: number; d: number } | null = null;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const t = getTile(floor, hero.x + dx, hero.y + dy);
          if (!t || !isPassable(t.type, false) || t.type === TileType.Lava || t.type === TileType.Chasm || t.toxicGas > 0.2 || t.fire > 0) continue;
          if (floor.enemies.some((e) => e.hp > 0 && e.x === hero.x + dx && e.y === hero.y + dy)) continue;
          const far = chebyshev(hero.x + dx, hero.y + dy, charged.x, charged.y);
          const hidden = beam(charged) && !hasLineOfSight(floor, charged.x, charged.y, hero.x + dx, hero.y + dy, 8);
          const d = far + (hidden ? 100 : 0);
          if ((hidden || far > chebyshev(hero.x, hero.y, charged.x, charged.y)) && (!best || d > best.d)) best = { dx, dy, d };
        }
      }
      if (best) {
        eng.moveOrAct(best.dx, best.dy);
        if (eng.state.turn !== before) continue;
      }
    }
    // 2b. the Ironclad Colossus is invulnerable while a pylon glows: go and smash the pylon first, as the log says
    if (near?.kind === 'ironclad_colossus') {
      const pi = floor.tiles.findIndex((t) => t.type === TileType.PylonActive);
      if (pi >= 0) {
        const px = pi % floor.width;
        const py = (pi / floor.width) | 0;
        if (chebyshev(hero.x, hero.y, px, py) <= 1) eng.moveOrAct(px - hero.x, py - hero.y);
        else {
          const p = findPath(floor, hero.x, hero.y, px, py, { avoidHazards: false, allowGoalOccupied: true });
          if (p.length > 0) eng.moveOrAct(p[0].x - hero.x, p[0].y - hero.y);
        }
        if (eng.state.turn !== before) continue;
      }
    }
    // 3a. open at range: wands, throwables and attack seeds (#2589 item 5)
    if (near) {
      const dist = chebyshev(hero.x, hero.y, near.x, near.y);
      // Weapon arts: the Bladedancer's defining tool (like the Nightblade's mantle above), so the careful bot uses them
      // for that class; the strong policy uses every class's art. Measured 2026-12-12: arts for every class take the
      // careful bot from ~25% to ~53% wins (docs/balance-report.md).
      if (
        (strong || hero.heroClass === 'duelist' || (opts.policy === 'rogue' && hero.heroClass === 'rogue')) &&
        hero.weaponCharges > 0 && near.aiState === 'hunting'
      ) {
        const range = eng.getWeaponArtInfo().range;
        const mTarget = pickWeaponArtMomentTarget(floor, hero, range, foes, {
          isSurprise: (e) => willSurpriseAttack(floor, hero, e),
        });
        if (mTarget && eng.useWeaponArt(mTarget.x, mTarget.y)) {
          bump(used, 'weapon_art');
          continue;
        }
        const hpRatio = hero.hp / Math.max(1, hero.maxHp);
        if (dist <= range && (hpRatio < 0.65 || near.isBoss || Boolean(near.eliteAffix) || hero.weaponCharges >= hero.maxWeaponCharges) && eng.useWeaponArt(near.x, near.y)) {
          bump(used, 'weapon_art');
          continue;
        }
      }
      // The Nightblade's mantle is its defining defensive and surprise-attack tool. Use a charge when a fight is
      // close, but never refresh invisibility that is already active. Otherwise the harness measures this class
      // without its starting ability and can make class balance look worse than it is for a real player.
      if (dist <= 2 && !hero.statuses.some((st) => st.kind === 'invisibility')) {
        const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows' && (i.charges ?? 0) > 0);
        if (cloak && use(cloak)) continue;
      }
      // A wand zap or a throw ends invisibility (engine zapWand, combat resolveHeroAttack). The careful bot used to
      // cloak and then zap on the next turn, so the Nightblade spent its mantle charges without ever landing the
      // surprise strike they exist for and went into late fights with none left (1-2 wins in 20, 2026-12-20 traces).
      // Under the mantle, hold ranged attacks and close for the dagger blow (3. fight).
      const cloaked = hero.statuses.some((st) => st.kind === 'invisibility' && st.source === 'cloak');
      const los = hasLineOfSight(floor, hero.x, hero.y, near.x, near.y) && shotReaches(floor, hero.x, hero.y, near.x, near.y);
      if (los && dist <= 6 && !cloaked) {
        const wands = [
          ...hero.inventory.filter((i) => (i.category === 'wand' || i.templateId === 'mages_staff') && (i.charges ?? 0) > 0),
          ...(hero.equipment.weapon?.templateId === 'mages_staff' && (hero.equipment.weapon.charges ?? 0) > 0 ? [hero.equipment.weapon] : []),
        ];
        // never Fireblast a foe close enough for its 3x3 blaze to catch you
        // and never Lightning a foe in the pool you are wading in (elements.ts: the charge comes back through the water)
        const attackWand = wands.find(
          (w) =>
            ATTACK_WANDS.has(w.templateId) &&
            !(w.templateId === 'wand_fireblast' && dist <= 2) &&
            !(w.templateId === 'wand_lightning' && sharePool(floor, hero.x, hero.y, near.x, near.y))
        );
        if (attackWand && zap(attackWand, near.x, near.y)) continue;
        const ward = wands.find((w) => w.templateId === 'wand_warding');
        // one ward at a time: re-zapping a standing ward only extends it, and a ward in a corridor blocks the way on
        const wardUp = floor.enemies.some((e) => e.isAlly && e.kind === 'arcane_ward' && e.hp > 0);
        if (ward && dist >= 2 && !wardUp) {
          const wx = hero.x + Math.sign(near.x - hero.x);
          const wy = hero.y + Math.sign(near.y - hero.y);
          const wt = getTile(floor, wx, wy);
          if (wt && isPassable(wt.type, false) && !eng.getEnemyAt(wx, wy) && zap(ward, wx, wy)) continue;
        }
        // a keg beside them does more than any stone thrown at one of them
        const keg = kegShot(floor, hero);
        const missile = keg && missileFor(hero);
        if (keg && missile && toss(missile, keg.x, keg.y)) {
          bump(used, 'keg');
          continue;
        }
        if (dist >= 2) {
          // known attack potions are grenades: shatter them on the foe, from far enough not to share the cloud
          const grenade = hero.inventory.find((i) => THROW_POTIONS.has(i.templateId) && known(eng, i) && dist >= 3);
          if (grenade && toss(grenade, near.x, near.y)) continue;
          const seedIt = hero.inventory.find((i) => THROW_SEEDS.has(i.templateId) && (strong || dist >= 3));
          if (seedIt && toss(seedIt, near.x, near.y)) continue;
          const qt = eng.getQuickThrowOption();
          if (qt && qt.enemy.id === near.id && qt.item.templateId !== 'smoke_bomb' && toss(qt.item, near.x, near.y)) continue;
        }
      }
      // Dusk Poppy cures a ticking status (phase 4 seed)
      if (hero.statuses.some((st) => st.kind === 'poison' || st.kind === 'burning' || st.kind === 'bleeding') && hero.hp < hero.maxHp * 0.6) {
        const poppy = hero.inventory.find((i) => i.templateId === 'seed_dreamleaf');
        if (poppy && use(poppy)) continue;
      }
      // planted seeds that help: Stonetuber when a foe is on you, Sunmoss when hurt
      if (dist <= 1 && hero.hp < hero.maxHp * 0.7) {
        const root = hero.inventory.find((i) => i.templateId === 'seed_earthroot');
        if (root && use(root)) continue;
        // the charged pieces of Echoes of the Depths: a shield for oil, or footing taken from whoever is beside it
        const charged = !hero.artifactBreath && workingArtifacts(hero).find((i) => (i.templateId === 'artifact_votive' && torchFuel(hero) > TORCH_LOW * 2 || i.templateId === 'artifact_tidestone') && (i.charges ?? 0) > 0);
        if (charged && use(charged)) continue;
      }
      if (hero.statuses.some((st) => st.kind === 'poison' || st.kind === 'burning' || st.kind === 'corrosion')) {
        const rinse = hero.inventory.find((i) => i.templateId === 'potion_undertow');
        if (rinse && use(rinse)) continue;
      }
    }
    // 3. fight
    if (near) chase = chebyshev(hero.x, hero.y, near.x, near.y) > 1 ? { x: near.x, y: near.y, ttl: 12 } : null;
    else if (chase && (chase.ttl-- <= 0 || (chase.x === hero.x && chase.y === hero.y))) chase = null;
    if (!near && chase) {
      const path = eng.planPathTo(chase.x, chase.y);
      // not worth a detour longer than the chase itself (P3C-19: 23 steps round to a sleeper, for ever)
      if (path.length > 0 && path.length <= chase.ttl + 1) {
        eng.moveOrAct(path[0].x - hero.x, path[0].y - hero.y);
        if (eng.state.turn !== before) continue;
      }
      chase = null;
    }
    fightTurns = near ? fightTurns + 1 : 0;
    // a fight that will not end is being fed: leave the summoned and go for whoever calls them (P3C-6: mites for ever)
    const caller = near && fightTurns > 60 ? foes.find((e) => foes.some((m) => m.summonerId === e.id)) : undefined;
    if (caller && chebyshev(hero.x, hero.y, caller.x, caller.y) > 1) {
      const path = eng.planPathTo(caller.x, caller.y);
      if (path.length > 0 && !eng.getEnemyAt(path[0].x, path[0].y)) {
        eng.moveOrAct(path[0].x - hero.x, path[0].y - hero.y);
        if (eng.state.turn !== before) continue;
      }
    }
    if (near) {
      const dx = Math.sign(near.x - hero.x);
      const dy = Math.sign(near.y - hero.y);
      if (Math.max(Math.abs(near.x - hero.x), Math.abs(near.y - hero.y)) <= 1) {
        // gameplay depth phase 1: slam a foe into a wall/foe to stagger it, or into a hazard, then hit the opening
        if (kickPays(eng.getFloor(), hero.x, hero.y, near, eng.state.turn) && hero.hp > hero.maxHp * 0.3 && eng.kickAt(near.x, near.y)) continue;
        // one step round it, and the kick drops it somewhere bad
        const side = hero.hp > hero.maxHp * 0.4 && !steppedRound.has(near.id) ? kickSetup(floor, hero, near) : null;
        if (side && !side.now && chebyshev(side.x, side.y, hero.x, hero.y) === 1 && !foes.some((e) => e.windup?.tiles.some((t) => t.x === side.x && t.y === side.y))) {
          steppedRound.add(near.id);
          eng.moveOrAct(side.x - hero.x, side.y - hero.y);
          if (eng.state.turn !== before) continue;
        }
        // the game says to step round a tower shield, so the bot does
        const round = stepRoundShield(floor, hero.x, hero.y, near, (x, y) => foes.some((e) => e.windup?.tiles.some((t) => t.x === x && t.y === y)));
        if (round) {
          eng.moveOrAct(round.x - hero.x, round.y - hero.y);
          if (eng.state.turn !== before) continue;
        }
        eng.moveOrAct(dx, dy);
      } else {
        const path = eng.planPathTo(near.x, near.y);
        if (path.length > 14) noWay.set(near.id, (noWay.get(near.id) ?? 0) + 1); // seen over a gap, a long way round
        const intoMarks = !opts.ignoreMarks && path.length > 0 && foes.some((e) => e.isBoss && e.windup?.tiles.some((t) => t.x === path[0].x && t.y === path[0].y));
        if (intoMarks) eng.waitTurn(); // nobody walks back into a guardian's marks
        else if (path.length > 0) eng.moveOrAct(path[0].x - hero.x, path[0].y - hero.y);
        else {
          noWay.set(near.id, (noWay.get(near.id) ?? 0) + 1);
          eng.waitTurn();
        }
      }
      if (eng.state.turn === before) eng.waitTurn();
      continue;
    }
    // 4. safe: grow the hero (polish plan phase 6) — subclass, talents, shop, quests — then gear up, identify, rest
    if (!fedUp && develop(eng, used, opts.shopPlan)) continue;
    if (steadyMind(eng, use)) continue;
    const str = hero.strength;
    const better = bestToWear(hero, { score: (i) => gearScore(i, str) });
    if (better) {
      bump(used, better.templateId);
      if (eng.equipItem(better.id, trinketSlot(hero, better))) continue;
    }
    // light and calm when the mind frays, and a page for a wand that has run dry
    if (sanityOf(hero) < 60) {
      const calm = hero.inventory.find((i) => i.templateId === 'seed_hushbell');
      if (calm && use(calm)) continue;
    }
    const page = hero.inventory.find((i) => i.templateId === 'scroll_rekindling');
    if (page && hero.inventory.some((i) => i.category === 'wand' && i.charges === 0) && use(page)) continue;
    const moss = hero.inventory.find((i) => i.templateId === 'seed_lanternmoss');
    if (moss && !floor.enemies.some((e) => e.hp > 0 && !e.isAlly && floor.tiles[e.y * floor.width + e.x].visible) && use(moss)) continue;
    const sun = hero.inventory.find((i) => i.templateId === 'seed_sungrass');
    if (sun && hero.hp < hero.maxHp * 0.6 && use(sun)) continue;
    // a key for this floor and a locked door we've seen: go and open it, unless the way there is through fire or foul air
    if (keyCount() > 0 && !fedUp && !overdue() && doorSteps < 300) {
      const door = wayToLockedDoor(eng, doorGoal);
      doorGoal = door?.at ?? -1;
      if (door && !throughLava(door.path) && !tooFoul(door.path)) {
        doorSteps++;
        eng.moveOrAct(door.next.x - hero.x, door.next.y - hero.y);
        if (door.path.length) crossTo(door.path[door.path.length - 1]);
        if (keyCount() < keysBefore) bump(used, 'iron_key');
        if (eng.state.turn !== before) continue;
      }
    }
    // permanent boosts a new player takes at once: strength, and an enchantment on a plain weapon
    const might = hero.inventory.find((i) => i.templateId === 'potion_strength' && known(eng, i));
    if (might && use(might)) continue;
    const ench = hero.inventory.find((i) => i.templateId === 'scroll_enchantment' && known(eng, i));
    if (ench && hero.equipment.weapon && !hero.equipment.weapon.enchant && use(ench)) continue;
    const upgrade = hero.inventory.find((i) => i.templateId === 'scroll_upgrade' && known(eng, i));
    if (upgrade && hero.equipment.weapon && use(upgrade, (hero.equipment.armor && hero.equipment.armor.level < hero.equipment.weapon.level ? hero.equipment.armor : hero.equipment.weapon).id)) continue;
    const unknown = hero.inventory.find((i) => (i.category === 'potion' || i.category === 'scroll') && !known(eng, i));
    if (unknown && hero.hp > hero.maxHp * 0.6 && use(unknown)) continue;
    // starving, wounds don't close: resting would only pass the time (P3-10 floor 24)
    // in a spore room the clear patch moves on: resting there is gassed every few turns (BAND-huntress-10 floor 21)
    const amongSpores = floor.breathing !== undefined && getTile(floor, hero.x, hero.y)?.roomId === floor.breathing.roomId;
    if (!amongSpores && hero.hp < hero.maxHp * (strong ? 1 : 0.9) && torchFuel(hero) > 70 && !isStarving(hero)) {
      const m = eng.mendHere();
      if (hero.hp < m.upTo && eng.restUntilHealed(120) > 0) continue;
      // as far as its own torch will mend it: a fire of the place does the rest, if one is near and has warmth to give
      if (hero.hp < hero.maxHp * 0.85 && m.held === 'line' && warmthLeft(floor, hero) > 0 && !overdue() && !fedUp && eng.state.turn > fireSkip) {
        const fire = nearFire(eng, 24);
        if (fire && walkToFire(eng, fire)) {
          crossTo(fire);
          continue;
        }
        if (!fire) fireSkip = eng.state.turn + 60;
      }
    }
    // 5. explore, unless the floor has run long; then head for the stairs
    // (phase 6 §6: a long floor whose stairs were never seen left the bot searching one spot forever — keep exploring)
    const exitSeen = Boolean(getTile(floor, floor.exit.x, floor.exit.y)?.explored);
    const asks = opts.heart && floor.heart;
    const askRoom = asks ? getTile(floor, asks.x, asks.y)?.roomId ?? -1 : -1;
    // the bot knows where it is, as a player told "to the north-east" soon would; it goes once it is fit for it
    if (asks && opts.heart === 'always' && (heartTries.get(floor.depth) ?? 0) < 90 && hero.hp > hero.maxHp * 0.6) {
      heartTries.set(floor.depth, (heartTries.get(floor.depth) ?? 0) + 1);
      const d = chebyshev(hero.x, hero.y, asks.x, asks.y);
      const chest = floor.chests.find((c) => c.x === asks.x && c.y === asks.y);
      const solid = chest || asks.kind === 'strange' || asks.kind === 'altar' || asks.kind === 'meeting';
      if (d === 1 && solid) {
        // the first bump asks, the second accepts
        heartTries.set(floor.depth, (heartTries.get(floor.depth) ?? 0) + 30);
        eng.moveOrAct(asks.x - hero.x, asks.y - hero.y);
        if (eng.state.turn !== before) continue;
      } else if (d > 0) {
        const p = findPath(floor, hero.x, hero.y, asks.x, asks.y, { avoidHazards: true, allowGoalOccupied: true });
        if (p.length > 0) {
          eng.moveOrAct(p[0].x - hero.x, p[0].y - hero.y);
          if (eng.state.turn !== before) continue;
        } else heartTries.set(floor.depth, 99);
      }
    }
    const keepOut = opts.heart === 'never' && askRoom >= 0 ? (x: number, y: number) => getTile(floor, x, y)?.roomId !== askRoom : undefined;
    const target = fedUp ? null : eng.state.turn - floorStart < floorTurns || (!exitSeen && !overdue()) ? eng.findAutoExploreTarget(keepOut) : null;
    const here = getTile(floor, hero.x, hero.y);
    if (!target && here?.type === TileType.StairsDown && !eng.isOnPerilousStairs()) {
      if (eng.useStairs()) continue;
    }
    let goal = target ?? floor.exit;
    let path = eng.planPathTo(goal.x, goal.y);
    // planPathTo avoids hazards; when a trap or gas blocks the only way, accept the risk like a player would
    if (path.length === 0) path = findPath(floor, hero.x, hero.y, goal.x, goal.y, { avoidHazards: false, allowGoalOccupied: true });
    // a corner behind lava, or deep gas, isn't worth the burns when the stairs can be reached without them
    if (target && (throughLava(path) || tooFoul(path))) {
      const down = findPath(floor, hero.x, hero.y, floor.exit.x, floor.exit.y, { avoidHazards: true, allowGoalOccupied: true });
      if (here?.type === TileType.StairsDown && !eng.isOnPerilousStairs() && eng.useStairs()) continue;
      if (down.length > 0 && !throughLava(down) && !tooFoul(down)) {
        goal = floor.exit;
        path = down;
      }
    }
    // a spore room airs out whenever nobody is near, so its short cut looked clear from afar and foul up close, and the
    // bot walked to and fro for ever (T2-12): on a floor that has run far too long, count it as foul throughout
    const foul = overdue() && floor.breathing && floor.rooms[floor.breathing.roomId];
    if (foul && path.length > 0) {
      const extraCost = new Map<number, number>();
      for (let y = foul.y; y < foul.y + foul.h; y++) for (let x = foul.x; x < foul.x + foul.w; x++) extraCost.set(y * floor.width + x, 10);
      path = findPath(floor, hero.x, hero.y, goal.x, goal.y, { avoidHazards: true, allowGoalOccupied: true, extraCost });
    }
    // somebody asleep in the only passage is in the way while in sight and forgotten a step later: to and fro for ever. Go through them
    const at = hero.y * floor.width + hero.x;
    stood.set(at, (stood.get(at) ?? 0) + 1);
    if (stood.get(at)! > 40) {
      const through = findPath(floor, hero.x, hero.y, goal.x, goal.y, { avoidHazards: true, allowGoalOccupied: true });
      if (through.length) path = through;
    }
    if (path.length > 0) {
      if (isLava(path[0].x, path[0].y)) wade = goal;
      eng.moveOrAct(path[0].x - hero.x, path[0].y - hero.y);
      crossTo(goal);
    } else if (!target && here?.type === TileType.StairsDown) {
      eng.useStairs();
    } else {
      // the way on is hidden (a secret door): search from the reachable spot nearest the exit that we haven't tried
      // stranded on an island in a chasm: jump, as the game offers a player
      const edge = DIRS.some(([ex, ey]) => getTile(floor, hero.x + ex, hero.y + ey)?.type === TileType.Chasm);
      if (edge && !hasBridgeEscape(floor, hero.x, hero.y) && eng.fallIntoChasm()) continue;
      const spot = searchSpot(floor, hero.x, hero.y, searched);
      if (spot && (spot.x !== hero.x || spot.y !== hero.y)) {
        const p2 = findPath(floor, hero.x, hero.y, spot.x, spot.y, { avoidHazards: false });
        if (p2.length > 0 && isLava(p2[0].x, p2[0].y)) wade = spot;
        if (p2.length > 0) {
          eng.moveOrAct(p2[0].x - hero.x, p2[0].y - hero.y);
          crossTo(spot);
        } else searched.add(spot.y * floor.width + spot.x);
      } else {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) searched.add((hero.y + dy) * floor.width + hero.x + dx);
        }
        eng.searchArea();
      }
    }
    if (keyCount() < keysBefore) bump(used, 'iron_key');
    if (eng.state.turn === before) {
      idle++;
      eng.waitTurn();
      if (idle > 400) {
        stuck = true;
        break;
      }
    } else {
      idle = 0;
    }
  }

  closeFloor(eng.state.status === 'dead');
  const st = eng.state;
  if (opts.trace) console.log(st.log.slice(-25).map((l) => l.text).join('\n'));
  return {
    seed,
    heroClass,
    subclass: st.hero.subclass !== 'none' ? st.hero.subclass : undefined,
    difficulty,
    won: st.status === 'victory',
    deepest: st.hero.deepestFloor,
    diedOn: st.status === 'dead' ? st.currentDepth : null,
    cause: st.status === 'dead' ? st.causeOfDeath || 'unknown' : null,
    turns: st.turn,
    stuck,
    damageDealt: st.hero.damageDealt,
    damageTaken: st.hero.damageTaken,
    healingConsumed: st.runStats?.healingConsumed ?? 0,
    torchOilUsed: st.runStats?.torchOilUsed ?? 0,
    relics: st.hero.runRelics ? [...st.hero.runRelics] : [],
    picked,
    used,
    floors,
  };
}

/** Lamps it has relit to rest by, on each floor: where the wind puts one out every turn, three times is enough. */
const relit = new WeakMap<DungeonFloor, Map<string, number>>();
const timesLit = (floor: DungeonFloor, x: number, y: number) => relit.get(floor)?.get(`${x},${y}`) ?? 0;

/** The nearest sconce or hearth it has seen, within `most` steps, to rest beside. */
function nearFire(eng: GameEngine, most: number): { x: number; y: number; cold?: { x: number; y: number } } | null {
  const floor = eng.getFloor();
  const { x, y } = eng.state.hero;
  const spots = [
    ...(floor.sconces ?? []).filter((s) => s.lit || timesLit(floor, s.x, s.y) < 3).map((s) => ({ x: s.fx, y: s.fy, ...(s.lit ? {} : { cold: { x: s.x, y: s.y } }) })),
    ...(floor.campfires ?? []).map((c) => ({ x: c.x, y: c.y })),
  ].filter((p) => getTile(floor, p.x, p.y)?.explored && chebyshev(x, y, p.x, p.y) <= most).sort((a, b) => chebyshev(x, y, a.x, a.y) - chebyshev(x, y, b.x, b.y));
  for (const p of spots.slice(0, 3)) {
    if (x === p.x && y === p.y) return p;
    const path = eng.planPathTo(p.x, p.y);
    if (path.length > 0 && path.length <= most) return p;
  }
  return null;
}

/** One step towards that fire, or lighting it. False when nothing could be done. */
function walkToFire(eng: GameEngine, p: { x: number; y: number; cold?: { x: number; y: number } }): boolean {
  const before = eng.state.turn;
  const h = eng.state.hero;
  if (h.x === p.x && h.y === p.y) {
    if (!p.cold) return false;
    const f = eng.getFloor();
    relit.set(f, (relit.get(f) ?? new Map()).set(`${p.cold.x},${p.cold.y}`, timesLit(f, p.cold.x, p.cold.y) + 1));
    eng.moveOrAct(p.cold.x - h.x, p.cold.y - h.y);
  } else {
    const path = eng.planPathTo(p.x, p.y);
    if (path.length === 0) return false;
    eng.moveOrAct(path[0].x - h.x, path[0].y - h.y);
  }
  return eng.state.turn !== before;
}

/** Below this a careful player reaches for something to settle their nerves (the Hollow comes at 40). */
const UNEASY = 45;

/** Out of a fight and rattled: drink a cordial, or set a candle down when the torch is nearly out. */
export function steadyMind(eng: GameEngine, use: (it: Item) => boolean): boolean {
  const hero = eng.state.hero;
  if (sanityOf(hero) >= UNEASY || (hero.sanityWard ?? 0) > 0) return false;
  const cordial = hero.inventory.find((i) => i.templateId === 'wick_cordial');
  if (cordial) return use(cordial);
  const candle = torchFuel(hero) < TORCH_LOW ? hero.inventory.find((i) => i.templateId === 'vigil_candle') : undefined;
  return Boolean(candle && !eng.getFloor().flares?.some((f) => f.candle && chebyshev(f.x, f.y, hero.x, hero.y) <= 3) && use(candle));
}

/** supplies the bot tops up first, and how many it wants to carry */
const SUPPLIES: [string[], number][] = [
  [['potion_healing'], 4],
  [['oil_flask', 'oil_flask_large'], 3],
  [['ration', 'meat_pie', 'honeyed_stew'], 3],
];
/** what each plan adds to those counts */
const EXTRA_SUPPLIES: Record<ShopPlan, number> = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 };
/** gold a careful delver keeps back for the next merchant's food, oil and healing */
const RESERVE = 110;

/**
 * Trade like a sensible player: sell what is plainly junk, top up supplies, wear anything better on the tables, then
 * put the rest into the forge, strength and enchantments, always keeping a little back.
 */
function shop(eng: GameEngine, used: Record<string, number>, plan: ShopPlan = 'balanced'): void {
  const hero = eng.state.hero;
  const forges = plan === 'balanced' || plan === 'forge' || plan === 'supplies';
  const wears = hero.inventory.filter((i) => {
    if (i.category !== 'weapon' && i.category !== 'armor') return isWearable(i) && !wantsToWear(hero, i);
    const now = hero.equipment[i.category];
    return gearScore(i, hero.strength) <= (now ? gearScore(now, hero.strength) : -1);
  });
  const surplus = new Set([...junkIds(hero, eng.evalCtx), ...wears.filter((i) => !i.locked && !i.favorite).map((i) => i.id)]);
  for (const id of surplus) if (eng.sellItems([id], false).ok) bump(used, 'sold');
  const wares = () => eng.getFloor().shopItems;
  const buy = (pick: (tpl: string) => boolean, keep: number) => {
    const i = wares().findIndex((si) => pick(si.item.templateId) && si.price <= hero.gold - keep);
    if (i < 0) return false;
    const { id, templateId } = wares()[i].item;
    const spare = eng.freeSlots() <= 0 ? leastUseful(hero, eng.evalCtx)?.id : undefined;
    if (!eng.buyShopItem(i, id) && !(spare && eng.buyShopItem(i, id, spare))) return false;
    bump(used, `shop:${templateId}`);
    return true;
  };
  // what only a merchant can do for the hero themselves: a hand up, wounds, nerves, the lamp
  const plain = (id: ServiceId, wanted: boolean, keep = 0) => {
    const o = wanted ? eng.getShopServices().find((x) => x.id === id) : undefined;
    if (o && o.from !== null && !o.sanity && o.from <= hero.gold - keep && eng.useShopService({ service: id, price: o.from })) bump(used, `service:${id}`);
  };
  plain('alms', true);
  plain('mend', hero.hp < hero.maxHp * 0.55);
  plain('steady', sanityOf(hero) < 60);
  plain('refuel', torchFuel(hero) < TORCH_LOW * 1.5);
  for (const [tpls, want] of SUPPLIES) {
    const held = () => hero.inventory.filter((i) => tpls.includes(i.templateId)).reduce((n, i) => n + i.quantity, 0);
    while (held() < want + EXTRA_SUPPLIES[plan] && buy((t) => tpls.includes(t), 0));
  }
  if (plan === 'hoard') return;
  if (plan === 'supplies') {
    const has = (t: string) => hero.inventory.some((i) => i.templateId === t);
    for (const t of ['wick_cordial', 'vigil_candle', 'potion_shielding']) if (!has(t)) buy((x) => x === t, 0);
  }
  for (let n = 0; n < 24; n++) {
    // something on the tables plainly better than what is worn
    const better = wares().findIndex((si) => {
      const c = si.item.category;
      if ((c !== 'weapon' && c !== 'armor') || si.price > hero.gold - RESERVE) return false;
      const ev = eng.evaluateItem(si.item);
      return !si.item.cursed && ev.verdict === 'upgrade' && ev.ratio > 1.2;
    });
    if (better >= 0) {
      const item = wares()[better].item;
      if (eng.buyShopItem(better, item.id)) {
        eng.equipItem(item.id);
        bump(used, 'shop:gear');
        return; // wearing it took a turn: look again next step
      }
    }
    if (buy((t) => t === 'potion_strength' || t === 'scroll_upgrade' || t === 'pack_strap', RESERVE)) continue;
    const offers = eng.getShopServices();
    // the forge: whichever worn piece is cheapest to raise (what is unidentified is read first)
    const id = offers.find((o) => o.id === 'identify')?.targets.find((t) => t.worn);
    if (id && id.price <= hero.gold - RESERVE && eng.useShopService({ service: 'identify', itemId: id.item.id, price: id.price })) continue;
    const curse = offers.find((o) => o.id === 'uncurse')?.targets.find((t) => t.worn);
    if (curse && curse.price <= hero.gold && eng.useShopService({ service: 'uncurse', itemId: curse.item.id, price: curse.price })) continue;
    const foci = new Set(['spirit_bow', 'holy_tome']);
    const temper = offers.find((o) => o.id === 'temper')?.targets.filter((t) => !t.refusal && (t.worn || foci.has(t.item.templateId))).sort((a, b) => a.price - b.price)[0];
    const ench = offers.find((o) => o.id === 'enchant')?.targets.find((t) => t.worn && !t.refusal && !(t.item.category === 'armor' ? t.item.glyph : t.item.enchant));
    if (ench && ench.price <= hero.gold - RESERVE) {
      const pick = eng.getFloor().merchant!.enchants.find((e) => isGlyph(e) === (ench.item.category === 'armor'));
      if (pick && eng.useShopService({ service: 'enchant', itemId: ench.item.id, enchant: pick, price: ench.price })) {
        bump(used, 'service:enchant');
        continue;
      }
    }
    // a power for what is worn: an element or an edge, before a third plain level
    const add = (id: ServiceId, has: (i: Item) => boolean, choose: (i: Item) => string | undefined) => {
      const t = offers.find((o) => o.id === id)?.targets.find((x) => x.worn && !x.refusal && !has(x.item) && x.price <= hero.gold - RESERVE);
      const pick = t && choose(t.item);
      if (!t || !pick || !eng.useShopService({ service: id, itemId: t.item.id, enchant: pick, price: t.price })) return false;
      bump(used, `service:${id}`);
      return true;
    };
    // plain gear takes a property: one that works with the rest of the kit if the smith has it
    const kind = (i: Item) => {
      const fits = imbueThemes(eng.getFloor()).filter((t) => imbueResult(i, t));
      return fits.find((t) => wornThemes(hero).some((w) => w.theme === t)) ?? fits[0];
    };
    if (add('imbue', (i) => Boolean(i.imbued), kind)) continue;
    const edge = () => add('edge', (i) => Boolean(i.honed), (i) => botEdgePick(EDGE_DEFS.filter((e) => e.slot === i.category && !i.edges?.includes(e.id)).map((e) => e.id)));
    if (add('attune', (i) => Boolean(i.socketedRune), () => runesOf(eng.getFloor())[0])) continue;
    if ((!forges || (temper && temper.price > 260) || !temper) && edge()) continue;
    if (forges && temper && temper.price <= hero.gold - RESERVE && eng.useShopService({ service: 'temper', itemId: temper.item.id, price: temper.price })) {
      bump(used, 'service:temper');
      const offer = hero.edgeOffer;
      if (offer) eng.chooseEdge(offer.itemId, botEdgePick(offer.options) ?? offer.options[0]);
      continue;
    }
    // coin to spare: a plain worn piece poured into a regional pattern
    const recast = hero.gold > RESERVE * 3 && offers.find((o) => o.id === 'recast')?.targets.filter((t) => t.worn && !t.refusal && t.price <= hero.gold - RESERVE * 2).sort((a, b) => a.price - b.price)[0];
    if (recast && eng.useShopService({ service: 'recast', itemId: recast.item.id, price: recast.price })) {
      bump(used, 'service:recast');
      continue;
    }
    if (buy((t) => t === 'potion_shielding' || t === 'artifact_chalice' || t === 'artifact_hourglass', RESERVE * 2)) continue;
    // a spent wand it can't fill itself, best first
    const spent = offers.find((o) => o.id === 'charge')?.targets.filter((t) => !t.refusal && !gathersCharge(hero, t.item) && (t.item.charges ?? 0) === 0 && t.price <= hero.gold - RESERVE).sort((a, b) => b.item.level - a.item.level)[0];
    if (spent && eng.useShopService({ service: 'charge', itemId: spent.item.id, price: spent.price })) {
      bump(used, 'service:charge');
      continue;
    }
    // prepare for the next floor: a ward and traps marked before deep or boss floors (TW-931)
    const scout = offers.find((o) => o.id === 'scout');
    if (scout?.from && !eng.getFloor().merchant?.scouted?.danger && eng.getFloor().depth >= 6 && scout.from <= hero.gold - RESERVE && eng.useShopService({ service: 'scout', enchant: 'danger', price: scout.from })) {
      bump(used, 'service:scout');
      continue;
    }
    // rich, and nothing here worth having: pay for a look at the rest of the cart
    const fresh = offers.find((o) => o.id === 'restock');
    if (fresh?.from && fresh.from * 8 <= hero.gold && eng.getFloor().merchant!.restocks < 2 && eng.useShopService({ service: 'restock', price: fresh.from })) {
      bump(used, 'service:restock');
      continue;
    }
    break;
  }
}

/**
 * Out-of-fight growth a practised player does (polish plan phase 6): pick a subclass at level 3, spend talent points
 * (taking the level-up draft when offered), buy healing and upgrades in shops, and take quests. Returns true when it
 * used the step (so the caller re-plans); free actions return false and fall through.
 */
/** Lampless merchants the bot has already dimmed its torch for. Kept here, not on the floor: writing game state broke replays. */
const turnedDown = new WeakSet<object>();

export function develop(eng: GameEngine, used: Record<string, number>, plan?: ShopPlan): boolean {
  const hero = eng.state.hero;
  if (hero.subclass === 'none' && hero.level >= 3) {
    const def = HERO_CLASS_DEFS[hero.heroClass];
    if (def?.subclasses.length) eng.chooseSubclass(def.subclasses[0].id);
  }
  if ((hero.pendingLevelUpChoices?.length ?? 0) > 0) {
    const pick = [...hero.pendingLevelUpChoices!].sort((a, b) => botTalentScore(hero, a.talentId) - botTalentScore(hero, b.talentId))[0];
    if (eng.chooseLevelUpTalent(pick.talentId)) bump(used, `talent:${pick.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, '')}`);
  }
  while (hero.talentPoints > 0) {
    const ids = openTalents(hero, UNIVERSAL_TALENTS.map((t) => t.id)).sort((a, b) => botTalentScore(hero, a) - botTalentScore(hero, b));
    if (!ids.length || !eng.spendTalentPoint(ids[0])) break;
    bump(used, `talent:${ids[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, '')}`);
  }
  // the Lampless deals with nobody who holds a torch high: turn it down while it is worth it, then up again
  const m = eng.getFloor().merchant;
  const at = getTile(eng.getFloor(), hero.x, hero.y);
  const shy = m?.kind === 'lampless' && plan === 'wares' && eng.getFloor().rooms[at?.roomId ?? -1]?.kind === 'shop' && !eng.getVisibleEnemies().some((e) => !e.isAlly && e.hp > 0);
  if (shy && !eng.isInShop() && !turnedDown.has(m) && eng.setTorchStance('low')) turnedDown.add(m);
  if (eng.isInShop()) {
    const before = eng.state.turn;
    shop(eng, used, plan);
    if (shy) eng.setTorchStance('bright');
    if (eng.state.turn !== before) return true;
  }
  if (eng.isNearQuestNpc() && eng.interactQuestNpc('armor')) {
    bump(used, 'quest');
    return true;
  }
  return false;
}

export interface BalanceReport {
  generatedAt: string;
  policy: 'careful' | 'strong' | 'rogue';
  runsPerCell: number;
  maxDepth: number;
  seconds: number;
  perClass: Record<string, { runs: number; wins: number; winRate: number; avgFloor: number; deaths: number; stuck: number; turnsPerFloor?: number }>;
  bySubclass?: Record<string, { runs: number; wins: number; winRate: number; avgFloor: number }>;
  avgResources?: { damageDealt: number; damageTaken: number; healingConsumed: number; torchOilUsed: number };
  relicsPicked?: Record<string, number>;
  deathsByFloor: Record<number, number>;
  deathsByCause: Record<string, number>;
  items: Record<string, { picked: number; used: number; useRate: number }>;
}

/** Strip numbers and names so 'Slain by a Marsupial Rat (12 dmg)' and friends group together. */
function causeKey(c: string): string {
  return c.replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 60);
}

export function runBalance(
  runsPerCell: number,
  classes: HeroClass[] = ALL_CLASSES,
  difficulties: ('normal' | 'hard')[] = ['normal', 'hard'],
  opts: BotOptions = {}
): { report: BalanceReport; runs: RunResult[] } {
  const t0 = Date.now();
  const runs: RunResult[] = [];
  for (const d of difficulties) {
    for (const c of classes) {
      for (let i = 0; i < runsPerCell; i++) runs.push(runBotGame(`BAL-${d}-${c}-${i}`, c, d, opts));
    }
  }
  const perClass: BalanceReport['perClass'] = {};
  const bySubclass: NonNullable<BalanceReport['bySubclass']> = {};
  const relicsPicked: Record<string, number> = {};
  let sumDmgDealt = 0;
  let sumDmgTaken = 0;
  let sumHeal = 0;
  let sumOil = 0;
  const deathsByFloor: Record<number, number> = {};
  const deathsByCause: Record<string, number> = {};
  const items: BalanceReport['items'] = {};
  for (const r of runs) {
    const k = `${r.heroClass}/${r.difficulty}`;
    const pc = (perClass[k] ??= { runs: 0, wins: 0, winRate: 0, avgFloor: 0, deaths: 0, stuck: 0, turnsPerFloor: 0 });
    pc.runs++;
    pc.avgFloor += r.deepest;
    // gameplay depth phase 4 pacing: engine turns per floor reached
    pc.turnsPerFloor = (pc.turnsPerFloor ?? 0) + r.turns / Math.max(1, r.deepest);
    if (r.won) pc.wins++;
    if (r.stuck) pc.stuck++;
    if (r.subclass) {
      const sc = (bySubclass[r.subclass] ??= { runs: 0, wins: 0, winRate: 0, avgFloor: 0 });
      sc.runs++;
      sc.avgFloor += r.deepest;
      if (r.won) sc.wins++;
    }
    for (const rel of r.relics ?? []) relicsPicked[rel] = (relicsPicked[rel] ?? 0) + 1;
    sumDmgDealt += r.damageDealt ?? 0;
    sumDmgTaken += r.damageTaken ?? 0;
    sumHeal += r.healingConsumed ?? 0;
    sumOil += r.torchOilUsed ?? 0;
    if (r.diedOn != null) {
      pc.deaths++;
      deathsByFloor[r.diedOn] = (deathsByFloor[r.diedOn] ?? 0) + 1;
      bump(deathsByCause, causeKey(r.cause ?? 'unknown'));
    }
    for (const [t, n] of Object.entries(r.picked)) (items[t] ??= { picked: 0, used: 0, useRate: 0 }).picked += n;
    for (const [t, n] of Object.entries(r.used)) (items[t] ??= { picked: 0, used: 0, useRate: 0 }).used += n;
  }
  for (const pc of Object.values(perClass)) {
    pc.winRate = +(pc.wins / pc.runs).toFixed(3);
    pc.avgFloor = +(pc.avgFloor / pc.runs).toFixed(2);
    pc.turnsPerFloor = Math.round((pc.turnsPerFloor ?? 0) / pc.runs);
  }
  for (const sc of Object.values(bySubclass)) {
    sc.winRate = +(sc.wins / sc.runs).toFixed(3);
    sc.avgFloor = +(sc.avgFloor / sc.runs).toFixed(2);
  }
  for (const it of Object.values(items)) it.useRate = it.picked ? +(it.used / it.picked).toFixed(2) : 0;
  const nRuns = Math.max(1, runs.length);
  return {
    report: {
      generatedAt: new Date().toISOString(),
      policy: opts.policy ?? 'careful',
      runsPerCell,
      maxDepth: opts.maxDepth ?? 25,
      seconds: +((Date.now() - t0) / 1000).toFixed(1),
      perClass,
      bySubclass,
      avgResources: {
        damageDealt: Math.round(sumDmgDealt / nRuns),
        damageTaken: Math.round(sumDmgTaken / nRuns),
        healingConsumed: Math.round(sumHeal / nRuns),
        torchOilUsed: Math.round(sumOil / nRuns),
      },
      relicsPicked,
      deathsByFloor,
      deathsByCause,
      items,
    },
    runs,
  };
}
