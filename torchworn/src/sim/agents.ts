/**
 * Automated players. Each is an `Agent`: something that looks at a run and gives one command at a time.
 *
 * Three families:
 * - Personalities (beginner, explorer...): one utility brain, twelve dials. They act on what a player can see and carry:
 *   visible foes, explored ground, identified items. They find the stairs by exploring.
 * - `balanced`, `practised` and `nightblade`: the balance bot (balanceBot.ts) behind the same interface, so its long record of
 *   measurements goes on. It walks to stairs it has not seen yet, which no player can: `sight: 'knows_stairs'`.
 * - Testers: `random` draws from every kind of command, `exploit` sends what no honest player would and checks that a
 *   refused command changes nothing and no trade makes money. Only `exploit` compares whole states (`sight: 'privileged'`).
 *
 * No agent writes state: everything goes through `act`, which goes through the engine. Agents draw from their own random
 * stream, never the run's.
 */
import { slotFor, trinketSlot, wantsToWear } from '../core/actions/wear';
import { botEdgePick } from '../core/loot';
import { botPrepPick } from '../core/actions/prep';
import { botRelicPick } from '../core/relics';
import { kegShot, missileFor } from '../core/actions/barrels';
import { doorCraft } from '../core/doors';
import { postGuards, postReach } from '../core/guardPost';
import { pointAt, regionalRoomDef } from '../core/actions/regional';
import { quietReach } from '../core/sleepers';
import { kickPays, kickSetup, marksOnHero, pickWeaponArtMomentTarget } from '../core/combatTactics';
import { willSurpriseAttack } from '../core/combat';
import { hasBridgeEscape } from '../core/bridgeSafety';
import { wayOut } from '../core/bossMarks';
import { withoutWardedBoss } from '../core/bossStages';
import type { GameEngine } from '../core/engine';
import { chebyshev, getTile, hasLineOfSight, isPassable, shotReaches } from '../core/fov';
import { hungerBlocksRegen, isStarving } from '../core/hunger';
import { junkIds, leastUseful } from '../core/inventoryRules';
import { TORCH_LOW, torchFuel, type TorchStance } from '../core/light';
import { findPath } from '../core/pathfinding';
import type { SeededRNG } from '../core/rng';
import { sanityOf } from '../core/sanity';
import { TileType, type Enemy, type Item } from '../core/types';
import { botGameSteps, develop, gearScore, lowBarrier, steadyMind, wayToLockedDoor, type BotOptions, type RunResult, type ShopPlan } from './balanceBot';
import { firstDifference } from './invariants';
import { cmd, execute, executeRaw, plausibleCommands, type CommandName } from './commands';

export interface AgentContext {
  eng: GameEngine;
  /** The agent's own dice. */
  rng: SeededRNG;
  maxTurns: number;
  /** Called before every decision; throws to end the run (harness checks, turn limit). */
  onStep: () => void;
  /** Testers report what they find here. */
  report: (finding: string) => void;
  /** The balance bot hands over its own, fuller summary. */
  result?: (r: RunResult) => void;
}

export interface Agent {
  id: string;
  label: string;
  what: string;
  /** What it may know: what a player sees, that plus where the stairs are, or everything. */
  sight: 'player' | 'knows_stairs' | 'privileged';
  play(ctx: AgentContext): Generator<void, void, void>;
}

type Way = 'flame' | 'dark' | 'rest';

/** The dials of the shared brain. */
interface Persona {
  /** Keeps the Crown even when the game offers another end. */
  takesCrown?: boolean;
  /** Drink healing below this share of health. */
  healAt: number;
  /** Walk away from a fight below this share of health, when nothing is left to drink. 0 = never. */
  fleeAt: number;
  /** Rest before going on below this share of health. */
  restTo: number;
  /** Chance to notice a marked tile in time. */
  readsMarks: number;
  /** Fights sleeping foes and foes that have not noticed it. */
  picksFights: boolean;
  /** Turns it gives a floor before heading down once the stairs are known. */
  floorTurns: number;
  /** Uses wands, throwables and seeds from range. */
  ranged: boolean;
  /** Uses weapon arts and kicks. */
  arts: boolean;
  /** Drinks and reads unknowns when safe. */
  tries: boolean;
  /** Saves consumables for emergencies only. */
  hoards: boolean;
  /** Compares gear property by property and works on it, rather than taking bigger numbers. */
  tunesGear: boolean;
  /** Takes what the dungeon dares it to: sealed rooms, altars, cursed gear, the perilous stairs, unknown potions at any time. */
  gambles?: boolean;
  /** Keeps the torch at: */
  torch: 'bright' | 'low' | 'stalk';
  shop: ShopPlan;
  /** Plays for an ending: goes out of its way for what speaks for this way (endings.ts), when it has seen one. */
  seeks?: readonly Way[];
  /** Looks for kicks & braces up close. */
  kicks?: boolean;
  /** Shuts a door between itself and a beast when hurt. */
  shutsDoors?: boolean;
  /** Prefers staying back to shoot/zap rather than stepping into melee. */
  kites?: boolean;
}

const PLAIN: Persona = {
  healAt: 0.4, fleeAt: 0.2, restTo: 0.85, readsMarks: 1, picksFights: true, floorTurns: 700, ranged: true, arts: false, tries: true,
  hoards: false, tunesGear: false, torch: 'bright', shop: 'balanced',
};

const PERSONAS: Record<string, { label: string; what: string; p: Partial<Persona> }> = {
  beginner: { label: 'Beginner', what: 'heals late, misses half the marks, never uses arts, rests too little', p: { healAt: 0.2, fleeAt: 0, restTo: 0.5, readsMarks: 0.5, ranged: false, shop: 'supplies' } },
  explorer: { label: 'Explorer', what: 'sees every corner before going down', p: { floorTurns: 2500, restTo: 0.95, shop: 'wares' } },
  aggressive: { label: 'Aggressive', what: 'fights everything, rests little, uses arts', p: { healAt: 0.25, fleeAt: 0, restTo: 0.55, arts: true, kicks: true, shop: 'forge', takesCrown: true } },
  survivalist: { label: 'Survivalist', what: 'heals early, avoids fights it need not have, buys supplies, shuts doors on beasts', p: { healAt: 0.55, fleeAt: 0.4, restTo: 1, picksFights: false, shutsDoors: true, shop: 'supplies' } },
  strategist: { label: 'Strategist', what: 'arts, range, full rests, and doors shut on beasts', p: { healAt: 0.4, fleeAt: 0.25, restTo: 1, arts: true, kicks: true, shutsDoors: true } },
  speedrunner: { label: 'Speedrunner', what: 'takes the stairs as soon as it finds them', p: { floorTurns: 0, restTo: 0.6, picksFights: false, shop: 'supplies', takesCrown: true } },
  hoarder: { label: 'Hoarder', what: 'keeps gold and consumables to the end', p: { hoards: true, tries: false, takesCrown: true, ranged: false, healAt: 0.2, shop: 'hoard' } },
  darkness: { label: 'Darkness specialist', what: 'douses the torch to stalk and to creep past Sleepers and guard posts, keeps it low otherwise', p: { torch: 'stalk', arts: true, kicks: true, healAt: 0.45, restTo: 0.95, seeks: ['dark'] } },
  gambler: { label: 'Risk-taker', what: 'opens every seal, uses every altar, wears cursed gear and takes the perilous stairs', p: { gambles: true, healAt: 0.3, fleeAt: 0, restTo: 0.8, arts: true, shop: 'forge' } },
  optimizer: { label: 'Equipment optimizer', what: 'judges gear by all its properties, tempers and reworks it', p: { tunesGear: true, restTo: 0.95, shop: 'forge' } },
  brawler: { label: 'Brawler', what: 'stays at arm’s length: fights up close with arts, kicks and braces', p: { ranged: false, arts: true, kicks: true, healAt: 0.4, fleeAt: 0.15, restTo: 0.95, shop: 'forge' } },
  lamplighter: { label: 'Lamplighter', what: 'plays to give the light back: relights every lamp it passes and tends every shrine and hearth', p: { seeks: ['flame'], arts: true, kicks: true, healAt: 0.45, restTo: 0.95 } },
  mourner: { label: 'Mourner', what: 'plays to lay the deep to rest: finishes what old rooms began and sits in every circle', p: { seeks: ['rest'], arts: true, kicks: true, healAt: 0.45, restTo: 0.95 } },
  watcher: { label: 'Watcher', what: 'plays for the balance: lights lamps and keeps company with the dark, both', p: { seeks: ['flame', 'dark'], torch: 'stalk', arts: true, kicks: true, healAt: 0.45, restTo: 0.95 } },
  kiter: { label: 'Kiter', what: 'stays away: opens with wands, bow and throws and steps back when safe', p: { ranged: true, arts: false, kites: true, healAt: 0.45, fleeAt: 0.3, restTo: 0.95, shop: 'wares' } },
};

const ESCAPES = ['scroll_teleport', 'potion_invisibility', 'scroll_terror', 'scroll_lullaby', 'potion_shielding', 'scroll_stillness'];
const GRENADES = new Set(['potion_liquid_flame', 'potion_frost', 'potion_toxic_gas']);
const ATTACK_SEEDS = new Set(['seed_firebloom', 'seed_icecap', 'seed_sorrowmoss', 'seed_earthroot', 'seed_gritwort', 'seed_hushbell']);
const NOT_AIMED = new Set(['wand_warding', 'wand_regrowth']);
const FOCI = new Set(['mages_staff', 'spirit_bow', 'holy_tome']);

function* personality(p: Persona, { eng, rng, onStep }: AgentContext): Generator<void, void, void> {
  const used: Record<string, number> = {};
  const act = (m: CommandName, ...a: unknown[]) => execute(eng, cmd(m, ...a));
  /** The command was accepted and time passed: the decision is made. */
  const spent = (m: CommandName, ...a: unknown[]) => { const o = act(m, ...a); return o.ok && o.turns > 0; };
  const use = (it: Item, target?: string) => act('useItem', it.id, ...(target ? [target] : [])).ok;
  const known = (it: Item) => eng.isItemIdentified(it);
  const searched = new Set<number>();
  const giveUp = new Map<string, number>();
  let depth = -1;
  let arrived = 0;
  let noticed = '';
  let sees = true;
  let idle = 0;
  /** how often it has come back to each tile of this floor: a foe left alone in the only way on ends up being fought */
  const trod = new Map<number, number>();
  let last = -1;
  let boldUntil = -1;
  /** Ground stood on this floor: what could not be seen from there will not be seen by going back. */
  const stood = new Set<number>();
  /** The edge its own search set out for (-1: none). Two of them can swap places as "nearest" with every step (N362-6). */
  let bound = -1;
  /** The sealed door or altar it is walking to. */
  let dare: { x: number; y: number } | null = null;
  /** Altars it has already asked, whatever they said. */
  const declined = new Set<string>();
  const kitedLast = new Set<string>();
  /** The locked door it is walking to, and decisions spent on this floor's. */
  let lock = -1, lockSteps = 0;
  /** Decisions left for creeping in and out of the Sleepers' room on this floor, and whom it lets lie afterwards. */
  let creeps = 0;
  const letLie = new Set<string>();
  /** Doors shut on beasts on this floor: a door that has not helped three times won't. */
  let shut = 0;
  /** Decisions left on this floor for going out of its way, and what has been asked of already, with how often. */
  let detours = 0;
  const visited = new Map<string, number>();
  if (eng.state.boonOffer?.length) act('chooseStartBoon', eng.state.boonOffer[0]);

  while (eng.state.status === 'playing') {
    yield;
    onStep();
    const s = eng.state;
    const hero = s.hero;
    const floor = eng.getFloor();
    const w = floor.width;
    const turn0 = s.turn;
    const hp = hero.hp / hero.maxHp;
    if (s.currentDepth !== depth) {
      depth = s.currentDepth;
      arrived = s.turn;
      searched.clear();
      giveUp.clear();
      trod.clear();
      stood.clear();
      bound = -1;
      dare = null;
      lock = -1;
      lockSteps = 0;
      creeps = 150;
      detours = 260;
      visited.clear();
      letLie.clear();
      shut = 0;
    }
    /** Far too long on one floor: it takes the straight way out, through a foe, a trap or a tile of lava, and rests no more. */
    const overdue = s.turn - arrived > OVERDUE;
    const here = hero.y * w + hero.x;
    stood.add(here);
    if (here !== last) {
      const times = (trod.get(here) ?? 0) + 1;
      trod.set(here, times);
      if (times > 12) { boldUntil = s.turn + 60; trod.clear(); }
    }
    last = here;

    // free choices
    if (hero.relicOffer?.length) act('chooseRelic', botRelicPick(hero.relicOffer) ?? '');
    if (hero.prepOffer) act('choosePrep', botPrepPick(hero));
    if (hero.edgeOffer) {
      const pick = botEdgePick(hero.edgeOffer.options);
      if (!pick || !act('chooseEdge', hero.edgeOffer.itemId, pick).ok) act('declineEdge');
    }
    // the last screen offers it or not, and says no more than that: so does this
    if (s.hasAmulet) { act('claimAmuletVictory', !p.takesCrown && eng.crownOffer()?.canReturn ? 'return' : 'leave'); return; }
    if (eng.freeSlots() <= 1 && !p.hoards) {
      const junk = junkIds(hero, eng.evalCtx);
      if (junk.length) act('salvageItems', junk);
    }

    const foes = eng.getVisibleEnemies().filter((e) => !e.isAlly && e.hp > 0);
    const hunting = foes.filter((e) => e.aiState === 'hunting' || e.isBoss);
    const dist = (e: { x: number; y: number }) => chebyshev(hero.x, hero.y, e.x, e.y);
    const want = withoutWardedBoss(foes).filter((e) => (!letLie.has(e.id) || hunting.includes(e)) && (p.picksFights || s.turn < boldUntil || hunting.includes(e) || dist(e) <= 1) && ((giveUp.get(e.id) ?? 0) < 12 || dist(e) <= 1));
    const near: Enemy | undefined = want.sort((a, b) => dist(a) - dist(b))[0];
    const step = (x: number, y: number) => spent('moveOrAct', Math.sign(x - hero.x), Math.sign(y - hero.y));

    // past the Sleepers or the guards: only with nobody after it, a clear head and a flame it can light again
    const creep = p.torch === 'stalk' && creeps > 0 && !hunting.length && torchFuel(hero) > 0 && sanityOf(hero) > 45 ? quietStep(eng) : null;
    // an ordinary step is heard two tiles off, so the last of the way there and back is walked softly
    if (Boolean(hero.sneaking) !== Boolean(creep && creep.left <= 12)) act('toggleSneak');
    if (creep) {
      creeps--;
      for (const id of creep.beds) letLie.add(id);
      if (hero.torchStance !== 'doused' && creep.left <= 12) act('setTorchStance', 'doused');
      if (!eng.isHeroInHazard() && step(creep.next.x, creep.next.y)) continue;
    }

    // the torch: doused beside a foe that has not noticed, or as asked for
    if (p.torch !== 'bright' && torchFuel(hero) > 0) {
      const unaware = near && near.aiState !== 'hunting' && dist(near) <= 5;
      const stance: TorchStance = p.torch === 'low' ? 'low' : unaware && sanityOf(hero) > 45 ? 'doused' : sanityOf(hero) < 60 ? 'bright' : 'low';
      if ((hero.torchStance ?? 'bright') !== stance) act('setTorchStance', stance);
    }

    // stand clear of fire and gas, and of marked tiles when it notices them
    if (!overdue && eng.isHeroInHazard() && spent('escapeHazard')) continue;
    const winding = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && e.windup && (foes.includes(e) || e.isBoss));
    const marks = winding.flatMap((e) => e.windup?.tiles ?? []);
    if (marks.some((t) => t.x === hero.x && t.y === hero.y)) {
      const key = winding.map((e) => `${e.id}:${e.windup?.moveId ?? ''}`).join() + depth;
      if (key !== noticed) { noticed = key; sees = rng.chance(p.readsMarks); }
      const way = sees ? wayOut(floor, hero, marks) : null;
      const braced = hero.statuses.some((st) => st.kind === 'braced');
      // whoever fights up close would sooner take it on a set guard and strike back; the rest only when there is no way off
      if (sees && !braced && (p.kicks || !way?.length) && marksOnHero(floor, hero).some((e) => !e.isBoss || !way?.length) && spent('brace')) continue;
      if (way?.length && !(braced && p.kicks) && step(way[0].x, way[0].y)) continue;
    } else noticed = '';

    // staying alive
    if (hp < p.healAt) {
      const heal = hero.inventory.find((i) => i.templateId === 'potion_healing' && known(i));
      if (heal && use(heal)) continue;
      if (near) {
        const escape = hero.inventory.find((i) => ESCAPES.includes(i.templateId) && known(i));
        if (escape && use(escape)) continue;
        const gamble = hp < 0.3 && hero.inventory.find((i) => i.category === 'potion' && !known(i));
        if (gamble && use(gamble)) continue;
      }
    }
    if (p.fleeAt && hp < p.fleeAt && hunting.length && !hunting.some((e) => e.isBoss)) {
      const away = stepAway(eng, hunting);
      if (away && step(away.x, away.y)) continue;
    }
    if (torchFuel(hero) <= (p.torch === 'bright' ? TORCH_LOW : TORCH_LOW / 2)) {
      const oil = hero.inventory.find((i) => i.category === 'fuel');
      if (oil && use(oil)) continue;
    }
    if (!foes.length && (hungerBlocksRegen(hero) || (hp < 0.6 && !p.hoards))) {
      const food = hero.inventory.find((i) => i.category === 'food' && (i.templateId !== 'mystery_meat' || isStarving(hero)));
      if (food && use(food)) continue;
    }

    if (p.shutsDoors && shut < 3 && hp < 0.6 && hunting.length && hunting.every((e) => !e.isBoss && doorCraft(e.kind) === 'beast')) {
      const door = doorAgainst(eng, hunting);
      if (door === 'shut') { if (spent('closeDoor')) { shut++; continue; } } else if (door && !marks.some((t) => t.x === door.x && t.y === door.y) && step(door.x, door.y)) continue;
    }

    // fighting
    if (near) {
      const d = dist(near);
      const pylon = near.kind === 'ironclad_colossus' ? floor.tiles.findIndex((t) => t.type === TileType.PylonActive && t.explored) : -1;
      if (pylon >= 0) {
        const at = { x: pylon % w, y: (pylon / w) | 0 };
        const way = dist(at) <= 1 ? [at] : eng.planPathTo(at.x, at.y);
        if (way.length && step(way[0].x, way[0].y)) continue;
      }
      if (p.arts && hero.weaponCharges > 0 && near.aiState === 'hunting') {
        const range = eng.getWeaponArtInfo().range;
        const mTarget = pickWeaponArtMomentTarget(floor, hero, range, foes, {
          isSurprise: (e) => willSurpriseAttack(floor, hero, e),
        });
        if (mTarget && spent('useWeaponArt', mTarget.x, mTarget.y)) continue;
        if (d <= range && (hp < 0.65 || near.isBoss || Boolean(near.eliteAffix) || hero.weaponCharges >= hero.maxWeaponCharges) && spent('useWeaponArt', near.x, near.y)) continue;
      }
      const psalter = d <= 2 && near.aiState === 'hunting' && lowBarrier(hero) && hero.inventory.find((i) => i.templateId === 'holy_tome' && (i.charges ?? 0) > 0);
      if (psalter && spent('zapItem', psalter.id, hero.x, hero.y)) continue;
      const cloak = d <= 2 && !hero.statuses.some((st) => st.kind === 'invisibility') && hero.inventory.find((i) => i.templateId === 'cloak_of_shadows' && (i.charges ?? 0) > 0);
      if (cloak && use(cloak)) continue;
      const cloaked = hero.statuses.some((st) => st.kind === 'invisibility');
      if (d <= 6 && !cloaked && hasLineOfSight(floor, hero.x, hero.y, near.x, near.y) && shotReaches(floor, hero.x, hero.y, near.x, near.y)) {
        // a class's own focus is its weapon, whoever plays it; the rest is for those who fight at range
        const wand = [...hero.inventory, ...(hero.equipment.weapon ? [hero.equipment.weapon] : [])].find((i) =>
          (FOCI.has(i.templateId) || (i.category === 'wand' && p.ranged)) && (i.charges ?? 0) > 0 && !NOT_AIMED.has(i.templateId) && !(i.templateId === 'wand_fireblast' && d <= 2));
        if (wand && spent('zapItem', wand.id, near.x, near.y)) continue;
        const keg = p.ranged ? kegShot(floor, hero) : null;
        const missile = keg && missileFor(hero);
        if (keg && missile && spent('throwItem', missile.id, keg.x, keg.y)) continue;
        if (p.ranged && d >= 3) {
          const thrown = hero.inventory.find((i) => (GRENADES.has(i.templateId) && known(i)) || ATTACK_SEEDS.has(i.templateId));
          if (thrown && !p.hoards && spent('throwItem', thrown.id, near.x, near.y)) continue;
          const quick = eng.getQuickThrowOption();
          if (quick && quick.enemy.id === near.id && quick.item.templateId !== 'smoke_bomb' && spent('throwItem', quick.item.id, near.x, near.y)) continue;
        }
      }
      if (p.kites && d <= 1 && !near.isBoss && !kitedLast.has(near.id)) {
        const hasShot = [...hero.inventory, ...(hero.equipment.weapon ? [hero.equipment.weapon] : [])].some((i) =>
          (FOCI.has(i.templateId) || i.category === 'wand') && (i.charges ?? 0) > 0 && !NOT_AIMED.has(i.templateId)) || Boolean(eng.getQuickThrowOption());
        const away = hasShot ? stepAway(eng, hunting.length ? hunting : [near]) : null;
        if (away && !marks.some((t) => t.x === away.x && t.y === away.y)) {
          kitedLast.add(near.id);
          if (step(away.x, away.y)) continue;
        }
      }
      if (p.kicks) {
        if (d <= 1 && kickPays(floor, hero.x, hero.y, near, s.turn) && spent('kickAt', near.x, near.y)) continue;
        const setup = d <= 2 && near.aiState === 'hunting' ? kickSetup(floor, hero, near) : null;
        if (setup && !setup.now && Math.max(Math.abs(setup.x - hero.x), Math.abs(setup.y - hero.y)) === 1 && !marks.some((t) => t.x === setup.x && t.y === setup.y) && step(setup.x, setup.y)) continue;
      }
      if (d <= 1) {
        if (step(near.x, near.y)) continue;
      } else {
        const path = eng.planPathTo(near.x, near.y);
        // setting out after it from the same tile over and over: it is lost from sight on the way each time
        if (!path.length || path.length > 14 || (trod.get(here) ?? 0) > 3) giveUp.set(near.id, (giveUp.get(near.id) ?? 0) + 1);
        const intoMarks = path.length > 0 && marks.some((t) => t.x === path[0].x && t.y === path[0].y);
        if (path.length && !intoMarks && step(path[0].x, path[0].y)) continue;
      }
      act('waitTurn');
      continue;
    }

    // between fights: grow, trade, dress, read
    if (develop(eng, used, p.shop)) continue;
    if (steadyMind(eng, (it) => use(it))) continue;
    if (dress(eng, p, act)) continue;
    if (!p.hoards || hero.level >= 12) {
      const boost = hero.inventory.find((i) => i.templateId === 'potion_strength' && known(i));
      if (boost && use(boost)) continue;
      const up = hero.inventory.find((i) => i.templateId === 'scroll_upgrade' && known(i));
      const { weapon, armor } = hero.equipment;
      const target = weapon && armor && armor.level < weapon.level ? armor : weapon;
      if (up && target && use(up, target.id)) continue;
    }
    if (p.gambles) {
      const seal = eng.getAdjacentChallengeSeal();
      if (seal && hp > 0.7 && act('acceptChallenge', seal.id).ok) continue;
      // every altar in reach, not only the nearest: two can stand side by side (O202653b-28)
      const altar = (floor.shrines ?? []).find((a) => !a.used && !declined.has(a.id) && dist(a) <= 1);
      if (altar) { declined.add(altar.id); if (act('activateShrine', altar.id).ok) continue; }
    }
    const unknown = p.tries && (hp > 0.6 || p.gambles) && hero.inventory.find((i) => (i.category === 'potion' || i.category === 'scroll') && !known(i));
    if (unknown && use(unknown)) continue;
    if (!overdue && hp < p.restTo && torchFuel(hero) > 70 && !isStarving(hero) && hero.hp < eng.mendHere().upTo && act('restUntilHealed', 120).ok) continue;

    // onward
    const key = hero.inventory.some((i) => i.templateId === 'iron_key' && (i.keyDepth === undefined || i.keyDepth === s.currentDepth));
    const stairs = floor.tiles.flatMap((t, i) => (t.explored && t.type === TileType.StairsDown ? [{ x: i % w, y: (i / w) | 0 }] : [])).sort((a, b) => (Number(isPerilous(eng, a)) - Number(isPerilous(eng, b))) * (p.gambles ? -1 : 1))[0];
    const goTo = (g: { x: number; y: number }) => {
      // a plan that minds hazards can change its mind with every gust, and lead to and fro for ever (T923-76)
      let path = overdue ? findPath(floor, hero.x, hero.y, g.x, g.y, { avoidHazards: false, allowGoalOccupied: true, occupied: burning(floor) }) : eng.planPathTo(g.x, g.y);
      if (!path.length) path = findPath(floor, hero.x, hero.y, g.x, g.y, { avoidHazards: false, allowGoalOccupied: true });
      return path.length > 0 && step(path[0].x, path[0].y);
    };
    const door = key && lockSteps < 300 && s.turn - arrived < 3000 ? wayToLockedDoor(eng, lock) : null;
    lock = door?.at ?? -1;
    if (door) { lockSteps++; if (step(door.next.x, door.next.y)) continue; }
    if (p.gambles && hp > 0.7 && s.turn - arrived < 3000) {
      const seen = (x: number, y: number) => getTile(floor, x, y)?.explored;
      const dares = [
        ...(floor.challengeRooms ?? []).filter((c) => !c.accepted && !c.completed).flatMap((c) => c.doorCoords ?? []),
        ...(floor.shrines ?? []).filter((a) => !a.used && !declined.has(a.id)),
      ].filter((t) => seen(t.x, t.y) && dist(t) > 1);
      // it keeps to the dare it set out for: two of them can swap places as "nearest" with every step (F202652b-2)
      const same = (t: { x: number; y: number }) => Number(dare !== null && t.x === dare.x && t.y === dare.y);
      const next = dares.sort((a, b) => same(b) - same(a) || dist(a) - dist(b))[0];
      dare = null;
      if (next && goTo(next)) { dare = { x: next.x, y: next.y }; continue; }
    }
    if (p.seeks && detours > 0 && hp > 0.6 && !overdue) {
      const next = errand(eng, p.seeks, visited);
      if (next) {
        detours--;
        if (next.bump && dist(next) <= 1 && (hero.x === next.fx && hero.y === next.fy)) {
          visited.set(next.key, (visited.get(next.key) ?? 0) + 1);
          if (step(next.x, next.y)) continue;
        } else if (next.fx === hero.x && next.fy === hero.y) visited.set(next.key, (visited.get(next.key) ?? 0) + 1);
        else {
          const path = eng.planPathTo(next.fx, next.fy);
          if (path.length && step(path[0].x, path[0].y)) continue;
          visited.set(next.key, 9);
        }
      }
    }
    const leave = stairs && s.turn - arrived >= p.floorTurns;
    // auto-explore stops while any foe is in sight, asleep or fleeing ones too; a player walks on by hand.
    // after coming back to one spot too often it keeps to its own search, as the two can point opposite ways at a sleeper's edge of sight
    const own = !leave && (foes.length > 0 || s.turn < boldUntil);
    const more = leave ? null : own ? frontier(eng, stood, bound) : eng.findAutoExploreTarget();
    bound = own && more ? more.y * w + more.x : -1;
    if (more && goTo(more)) continue;
    // the Crown and other goals stand in plain sight once a floor is explored; one already stood on has given what it had
    const crown = floor.tiles.findIndex((t, i) => t.explored && t.type === TileType.Pedestal && !stood.has(i));
    if (!stairs && crown >= 0 && goTo({ x: crown % w, y: (crown / w) | 0 })) continue;
    if (stairs) {
      if (stairs.x === hero.x && stairs.y === hero.y) { if (act('useStairs').ok) continue; }
      else if (goTo(stairs)) continue;
    }
    // no way on in sight: jump if the floor is an island, else search the walls, one place after another
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => getTile(floor, hero.x + dx, hero.y + dy)?.type === TileType.Chasm);
    if (edge && !hasBridgeEscape(floor, hero.x, hero.y) && act('fallIntoChasm').ok) continue;
    // somebody standing in the only passage is no wall: through them, before any wall is searched (T923-23)
    // and in the end lava is none either, when it cuts the hero off from ground not yet seen (T923-61)
    const dry = frontier(eng, stood, -1, true);
    const past = dry ?? (overdue ? frontier(eng, stood, -1, true, true) : null);
    if (past) {
      const path = findPath(floor, hero.x, hero.y, past.x, past.y, { avoidHazards: false, allowGoalOccupied: true, ...(dry && { occupied: burning(floor) }) });
      if (path.length && step(path[0].x, path[0].y)) continue;
    }
    const spot = nextSearchSpot(eng, searched);
    if (spot && (spot.x !== hero.x || spot.y !== hero.y) && goTo(spot)) continue;
    if (spot && (spot.x !== hero.x || spot.y !== hero.y)) searched.add(spot.y * w + spot.x);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) searched.add((hero.y + dy) * w + hero.x + dx);
    if (!spot) searched.clear();
    act('searchArea');
    if (s.turn === turn0) {
      act('waitTurn');
      if (++idle > 400) return;
    } else idle = 0;
  }
}

interface Errand { key: string; x: number; y: number; /** Where to stand for it. */ fx: number; fy: number; /** Walk into it, rather than onto it. */ bump: boolean }

const STRANGE_WAY: Partial<Record<string, Way>> = { wick_shrine: 'flame', black_hearth: 'flame', singing_stone: 'dark', choir_circle: 'rest', eternal_flame: 'rest' };

/** The nearest thing it has seen that speaks for one of the ways it plays for, and is not yet done. Only what a player can see, and only offers it can take. */
function errand(eng: GameEngine, ways: readonly Way[], visited: ReadonlyMap<string, number>): Errand | null {
  const floor = eng.getFloor();
  const hero = eng.state.hero;
  const seen = (x: number, y: number) => Boolean(getTile(floor, x, y)?.explored);
  const out: Errand[] = [];
  const beside = (key: string, x: number, y: number) => {
    // a thing in a room has floor all round it: from the nearest side
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ fx: x + dx, fy: y + dy }))
      .filter(({ fx, fy }) => { const t = getTile(floor, fx, fy); return t?.explored && isPassable(t.type, false); })
      .sort((a, b) => chebyshev(hero.x, hero.y, a.fx, a.fy) - chebyshev(hero.x, hero.y, b.fx, b.fy) || a.fy - b.fy || a.fx - b.fx);
    const stand = sides.find((q) => q.fx === hero.x && q.fy === hero.y) ?? sides[0];
    if (stand) out.push({ key, x, y, ...stand, bump: true });
  };
  const s = floor.strange;
  const way = s && STRANGE_WAY[s.id];
  if (s && way && ways.includes(way) && !s.done && seen(s.x, s.y)) beside('strange', s.x, s.y);
  if (ways.includes('flame')) for (const c of floor.sconces ?? []) {
    if (!c.lit && seen(c.fx, c.fy)) out.push({ key: `lamp:${c.id}`, x: c.x, y: c.y, fx: c.fx, fy: c.fy, bump: true });
  }
  if (ways.includes('dark')) {
    const v = floor.veiled, e = floor.wayside;
    if (v?.seen && !v.used) out.push({ key: 'veiled', x: v.x, y: v.y, fx: v.fx, fy: v.fy, bump: true });
    if (e && !e.used && (e.kind === 'whisper_crack' || e.kind === 'blood_niche') && seen(e.x, e.y)) beside('wayside', e.x, e.y);
  }
  if (ways.includes('rest')) for (const st of floor.stories ?? []) {
    const def = st.room && regionalRoomDef(st.id);
    if (!st.room || !def || st.room.done) continue;
    const at = (i: number) => ({ x: Math.round(st.props[def.points[i].p].x), y: Math.round(st.props[def.points[i].p].y) });
    if (!def.points.every((_, i) => seen(at(i).x, at(i).y))) continue;
    const { read, answer, turned, away } = st.room;
    const does = (i: number) => def.points[i].does ?? 'read';
    // reads first (the clue is among them), then does what the clue said
    let i = def.points.findIndex((_, k) => (does(k) === 'read' || does(k) === 'clue') && !read.includes(k));
    if (i < 0 && away && !away.got) {
      if (seen(away.x, away.y)) out.push({ key: `away:${st.id}`, ...away, fx: away.x, fy: away.y, bump: false });
      continue;
    }
    if (i < 0) i = def.points.findIndex((_, k) => does(k) === 'give');
    if (i < 0) i = answer[turned] ?? -1;
    if (i < 0) continue;
    const { x, y } = at(i);
    // standing on it already: a step off and on again would be needed, and exploring on does the first half
    if (pointAt(st, hero.x, hero.y) !== i) out.push({ key: `room:${st.id}:${i}`, x, y, fx: x, fy: y, bump: false });
  }
  const far = (q: Errand) => chebyshev(hero.x, hero.y, q.fx, q.fy);
  return out.filter((q) => (visited.get(q.key) ?? 0) < 3).sort((a, b) => far(a) - far(b) || a.key.localeCompare(b.key))[0] ?? null;
}

function isPerilous(eng: GameEngine, at: { x: number; y: number }): boolean {
  const p = eng.getFloor().perilousStairs;
  return Boolean(p && p.x === at.x && p.y === at.y);
}

/** Put on what is better. A tuner reads every property; others go by the plain numbers. */
function dress(eng: GameEngine, p: Persona, act: (m: CommandName, ...a: unknown[]) => { ok: boolean }): boolean {
  const hero = eng.state.hero;
  for (const it of hero.inventory) {
    if (it.category !== 'weapon' && it.category !== 'armor' && it.category !== 'ring') {
      if (wantsToWear(hero, it) && act('equipItem', it.id, trinketSlot(hero, it)).ok) return true;
      continue;
    }
    if (FOCI.has(it.templateId) || (it.cursed && it.cursedKnown && !p.gambles)) continue;
    const slot = slotFor(hero, it);
    const worn = slot && hero.equipment[slot];
    if (worn && it.category === 'ring' && !p.tunesGear) continue;
    let better: boolean;
    if (!worn || (p.gambles && it.cursed && !worn.cursed)) better = true;
    else if (p.tunesGear) {
      const ev = eng.evaluateItem(it);
      better = ev.verdict === 'upgrade' && ev.ratio > 1.05;
    } else better = gearScore(it, hero.strength) > gearScore(worn, hero.strength) + 0.5;
    if (better && act('equipItem', it.id).ok) return true;
  }
  if (!p.tunesGear) return false;
  const mats = hero.salvageMaterials ?? { scrap: 0, arcaneDust: 0 };
  for (const it of [hero.equipment.weapon, hero.equipment.armor]) {
    if (!it) continue;
    if (mats.scrap >= 5 && act('craftReinforceWithScrap', it.id).ok) return true;
  }
  return false;
}

/**
 * The next step of a visit to the Sleepers or past a guard post with the torch out: to what lies in their room, then back out, never beside one of
 * them. Null when there is nothing to creep to, or no way that it has seen.
 */
export function quietStep(eng: GameEngine): { next: { x: number; y: number }; left: number; beds: string[] } | null {
  const floor = eng.getFloor();
  const nap = floor.sleepers ?? floor.guardPost;
  if (!nap?.clued) return null;
  const w = floor.width;
  const hero = eng.state.hero;
  const roomOf = (p: { x: number; y: number }) => floor.tiles[p.y * w + p.x]?.roomId;
  const inside = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && roomOf(e) === nap.roomId);
  // the Sleepers must all be asleep, and the guards of a post at their posts
  const beds = floor.guardPost ? postGuards(floor).filter((e) => e.aiState === 'wandering') : inside.filter((e) => e.aiState === 'sleeping');
  if (!beds.length || beds.length < (floor.guardPost ? postGuards(floor) : inside).length) return null;
  const quiet = floor.guardPost ? postReach(floor) : quietReach(floor, beds);
  if (!quiet.has(hero.y * w + hero.x)) return null;
  const loud = new Set(floor.tiles.flatMap((_, i) => (quiet.has(i) ? [] : [i])));
  const way = (p: { x: number; y: number }) => findPath(floor, hero.x, hero.y, p.x, p.y, { occupied: loud, exploredOnly: true, allowGoalOccupied: false });
  const nearest = (goals: { x: number; y: number }[]) => goals.map(way).filter((q) => q.length > 0).sort((a, b) => a.length - b.length)[0];
  const room = eng.freeSlots() > 0;
  let path = room ? nearest(floor.groundItems.filter((g) => roomOf(g) === nap.roomId && quiet.has(g.y * w + g.x) && (g.x !== hero.x || g.y !== hero.y))) : undefined;
  if (!path && roomOf(hero) === nap.roomId) {
    const { x, y, w: rw, h: rh } = floor.rooms[nap.roomId];
    const ring = [];
    for (let ty = y - 2; ty < y + rh + 2; ty++) for (let tx = x - 2; tx < x + rw + 2; tx++) if (roomOf({ x: tx, y: ty }) !== nap.roomId && quiet.has(ty * w + tx)) ring.push({ x: tx, y: ty });
    path = nearest(ring);
  }
  return path ? { next: path[0], left: path.length, beds: beds.map((e) => e.id) } : null;
}

/** An open door to put between the hero and what hunts it: shut it now, a tile to step to so that it can be, or null. */
export function doorAgainst(eng: GameEngine, hunting: readonly Enemy[]): 'shut' | { x: number; y: number } | null {
  const floor = eng.getFloor();
  const hero = eng.state.hero;
  const w = floor.width;
  /** With that door shut nobody comes round to (x, y) in under a dozen steps. */
  const holds = (door: { x: number; y: number }, x: number, y: number) => hunting.every((e) => {
    const round = findPath(floor, e.x, e.y, x, y, { occupied: new Set([door.y * w + door.x]), avoidHazards: false });
    return !round.length || round.length > 12;
  });
  const closable = eng.getClosableDoors();
  if (closable.some((d) => holds(d, hero.x, hero.y))) return 'shut';
  const free = (x: number, y: number) => { const t = getTile(floor, x, y); return Boolean(t?.explored && isPassable(t.type, false) && t.type !== TileType.Lava && t.type !== TileType.Chasm && !eng.getEnemyAt(x, y)); };
  const far = Math.min(...hunting.map((e) => chebyshev(hero.x, hero.y, e.x, e.y)));
  if (far < 2) return null; // it would come through on the hero's heels
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    // in the doorway: on through it; beside it: into it
    const inDoor = getTile(floor, hero.x, hero.y)?.type === TileType.DoorOpen;
    const door = inDoor ? { x: hero.x, y: hero.y } : { x: hero.x + dx, y: hero.y + dy };
    const past = { x: door.x + dx, y: door.y + dy };
    if (getTile(floor, door.x, door.y)?.type !== TileType.DoorOpen || (!inDoor && !free(door.x, door.y)) || !free(past.x, past.y) || !holds(door, past.x, past.y)) continue;
    return inDoor ? past : door;
  }
  return null;
}

/** The neighbour farthest from everything hunting, if that is farther than here. */
function stepAway(eng: GameEngine, from: readonly Enemy[]): { x: number; y: number } | null {
  const hero = eng.state.hero;
  const floor = eng.getFloor();
  const room = (x: number, y: number) => Math.min(...from.map((e) => chebyshev(x, y, e.x, e.y)));
  let best: { x: number; y: number } | null = null;
  let most = room(hero.x, hero.y);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = hero.x + dx, y = hero.y + dy;
    const t = getTile(floor, x, y);
    if (!t || !isPassable(t.type, false) || t.type === TileType.Lava || t.type === TileType.Chasm || t.fire > 0 || t.toxicGas > 0.2 || eng.getEnemyAt(x, y)) continue;
    if (room(x, y) > most) { most = room(x, y); best = { x, y }; }
  }
  return best;
}

/** The nearest explored tile with the unknown beside it, over safe explored ground, keeping clear of sleepers; or `bound`, while that is one. */
export function frontier(eng: GameEngine, stood: ReadonlySet<number>, bound: number, throughFoes = false, overLava = false): { x: number; y: number } | null {
  const floor = eng.getFloor();
  const { x: hx, y: hy } = eng.state.hero;
  const w = floor.width;
  const seen = new Uint8Array(w * floor.height);
  const q = [hy * w + hx];
  let nearest: { x: number; y: number } | null = null;
  seen[q[0]] = 1;
  for (let at = 0; at < q.length; at++) {
    const x = q[at] % w, y = (q[at] / w) | 0;
    let edge = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const t = getTile(floor, x + dx, y + dy);
      if (!t) continue;
      if (!t.explored) { if (t.type !== TileType.Wall && t.type !== TileType.Void) edge = true; continue; }
      const j = (y + dy) * w + x + dx;
      if (seen[j] || !isPassable(t.type, false) || (!overLava && t.type === TileType.Lava) || t.type === TileType.Chasm || (!throughFoes && eng.getEnemyAt(x + dx, y + dy))) continue;
      seen[j] = 1;
      q.push(j);
    }
    if (!edge || at === 0 || stood.has(q[at])) continue;
    if (bound < 0 || q[at] === bound) return { x, y };
    nearest ??= { x, y };
  }
  return nearest;
}

/** Turns on one floor after which a test player stops being careful. An ordinary floor takes 200 to 600. */
const OVERDUE = 2000;

const burning = (floor: ReturnType<GameEngine['getFloor']>): Set<number> => new Set(floor.tiles.flatMap((t, i) => (t.type === TileType.Lava || t.type === TileType.Chasm ? [i] : [])));

/** The nearest explored tile beside a wall that has not been searched from. Goes by explored ground only. */
function nextSearchSpot(eng: GameEngine, searched: Set<number>): { x: number; y: number } | null {
  const floor = eng.getFloor();
  const { x: hx, y: hy } = eng.state.hero;
  const w = floor.width;
  const seen = new Uint8Array(w * floor.height);
  const q = [hy * w + hx];
  seen[q[0]] = 1;
  for (let at = 0; at < q.length; at++) {
    const x = q[at] % w, y = (q[at] / w) | 0;
    let wall = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = getTile(floor, x + dx, y + dy);
      if (!t) continue;
      if (t.type === TileType.Wall || t.type === TileType.DoorSecret) wall = true;
      const j = (y + dy) * w + x + dx;
      if (seen[j] || !t.explored || !isPassable(t.type, false) || t.type === TileType.Lava || t.type === TileType.Chasm) continue;
      seen[j] = 1;
      q.push(j);
    }
    if (wall && !searched.has(q[at])) return { x, y };
  }
  return null;
}

/** The balance bot as an agent. */
function classic(policy: BotOptions['policy']): Agent['play'] {
  return function* ({ eng, maxTurns, onStep, report, result }) {
    const c = eng.state.config;
    const it = botGameSteps(c.seed, c.heroClass, c.difficulty, { engine: eng, policy, maxDepth: c.maxDepth, maxTurns, onStep });
    for (;;) {
      const r = it.next();
      if (r.done) {
        result?.(r.value);
        if (r.value.stuck) report('stuck: 400 decisions in a row did nothing');
        return;
      }
      yield;
    }
  };
}

/** Anything legal, with a pull towards new ground so that it sees more than one room. */
function* randomLegal({ eng, rng, onStep }: AgentContext): Generator<void, void, void> {
  let wander = 0;
  while (eng.state.status === 'playing') {
    yield;
    onStep();
    const hero = eng.state.hero;
    if (wander > 0 && !eng.getVisibleEnemies().some((e) => !e.isAlly)) {
      wander--;
      const here = getTile(eng.getFloor(), hero.x, hero.y);
      if (here?.type === TileType.StairsDown && rng.chance(0.5)) { execute(eng, cmd('useStairs')); continue; }
      const f = eng.getFloor();
      const exit = getTile(f, f.exit.x, f.exit.y)?.explored ? f.exit : null;
      const to = eng.findAutoExploreTarget() ?? exit;
      const path = to ? eng.planPathTo(to.x, to.y) : [];
      if (path.length && execute(eng, cmd('moveOrAct', Math.sign(path[0].x - hero.x), Math.sign(path[0].y - hero.y))).ok) continue;
    }
    const all = plausibleCommands(eng);
    // draw the kind first, so that forty items don't crowd out everything else
    const kinds = [...new Set(all.map((c) => c.m))];
    const kind = rng.pick(kinds);
    const o = execute(eng, rng.pick(all.filter((c) => c.m === kind)));
    if (rng.chance(0.15)) wander = 25;
    if (!o.turns && rng.chance(0.3)) execute(eng, cmd('waitTurn'));
  }
}

/** Everything about a run except what was said about it. */
const without = (eng: GameEngine): string => {
  const { log: _log, ...s } = eng.exportState();
  return JSON.stringify(s);
};
const wealth = (eng: GameEngine) => eng.state.hero.gold;

/** Plays well, and between turns tries to break the rules: a refusal must cost and change nothing. */
function* exploiter(ctx: AgentContext): Generator<void, void, void> {
  const { eng, rng, report } = ctx;
  const tried = new Set<string>();
  const nonsense = (): { m: CommandName; a: unknown[] }[] => {
    const s = eng.state;
    const h = s.hero;
    const f = eng.getFloor();
    const it = h.inventory.length ? rng.pick(h.inventory) : null;
    const worn = h.equipment.weapon ?? h.equipment.armor;
    const loot = f.groundItems.length ? rng.pick(f.groundItems) : null;
    const ware = f.shopItems.length ? rng.int(0, f.shopItems.length - 1) : -1;
    return [
      { m: 'useItem', a: ['no-such-item'] }, { m: 'throwItem', a: ['no-such-item', h.x, h.y] }, { m: 'zapItem', a: ['no-such-item', h.x, h.y] },
      { m: 'buyShopItem', a: [-1] }, { m: 'buyShopItem', a: [9999] }, { m: 'sellInventoryItem', a: ['no-such-item'] },
      { m: 'sellItems', a: [['no-such-item', 'no-such-item'], false] }, { m: 'buyBackItem', a: ['no-such-item'] }, { m: 'salvageItems', a: [['no-such-item']] },
      { m: 'chooseRelic', a: ['no-such-relic'] }, { m: 'chooseStartBoon', a: ['no-such-boon'] }, { m: 'chooseEdge', a: ['no-such-item', 'keen'] },
      { m: 'spendTalentPoint', a: ['no-such-talent'] }, { m: 'chooseLevelUpTalent', a: ['no-such-talent'] }, { m: 'chooseSubclass', a: ['no-such-path'] },
      { m: 'acceptChallenge', a: ['no-such-room'] }, { m: 'activateShrine', a: ['no-such-shrine'] }, { m: 'answerMeeting', a: ['no-such-answer'] }, { m: 'activateShrine', a: ['no-such-shrine', true] }, { m: 'pickupGroundItem', a: ['no-such-item'] },
      { m: 'useShopService', a: [{ service: 'temper', itemId: worn?.id, price: 0 }] }, { m: 'useShopService', a: [{ service: 'mend', price: -50 }] },
      { m: 'kickAt', a: [h.x + 5, h.y] }, { m: 'kickAt', a: [-1, -1] }, { m: 'useWeaponArt', a: [-5, 999] }, { m: 'toggleDoorAjar', a: [-1, 0] }, { m: 'tossFlare', a: [-3, 4000] },
      { m: 'brewRecipe', a: ['no-such-recipe'] }, { m: 'imbueStaff', a: ['no-such-wand'] }, { m: 'claimBranchRelic', a: [] }, { m: 'continueEndless', a: [] }, { m: 'continueEndlessRush', a: [] }, { m: 'chooseAbyssalCache', a: ['no-such-cache'] }, { m: 'pickRushDraft', a: ['no-such-item'] },
      { m: 'socketRuneOnItem', a: ['no-such-rune', worn?.id ?? ''] }, { m: 'gambleCurioChest', a: ['no-such-tier'] }, { m: 'craftReinforceWithScrap', a: ['no-such-item'] },
      { m: 'craftRerollAffixes', a: ['no-such-item'] }, { m: 'swapGroundItem', a: ['no-such-item', it?.id ?? '', 'salvage'] },
      { m: 'moveOrAct', a: [0, 0] }, { m: 'moveOrAct', a: [7, 0] }, { m: 'moveOrAct', a: [0.5, 0] },
      ...(getTile(f, h.x, h.y)?.type !== TileType.StairsDown ? [{ m: 'useStairs' as const, a: [] }] : []),
      // someone else's things, from afar
      ...(loot && chebyshev(loot.x, loot.y, h.x, h.y) > 1 ? [{ m: 'pickupGroundItem' as const, a: [loot.item.id] }, { m: 'useGroundItem' as const, a: [loot.item.id] }, { m: 'useItem' as const, a: [loot.item.id] }] : []),
      ...(ware >= 0 ? [{ m: 'useItem' as const, a: [f.shopItems[ware].item.id] }, { m: 'sellInventoryItem' as const, a: [f.shopItems[ware].item.id] }] : []),
      ...(ware >= 0 && !eng.isInShop() ? [{ m: 'buyShopItem' as const, a: [ware] }] : []),
      ...(!eng.isInShop() && it ? [{ m: 'sellInventoryItem' as const, a: [it.id] }] : []),
    ];
  };
  const probe = () => {
    for (const c of rng.shuffle(nonsense()).slice(0, 4)) {
      const before = without(eng);
      let o;
      try { o = executeRaw(eng, c); } catch (e) {
        note(`${c.m}(${show(c.a)}) threw ${(e as Error).message}`);
        continue;
      }
      const after = without(eng);
      if (!o.ok && after !== before) note(`${c.m}(${show(c.a)}) was refused but changed the run: ${firstDifference(JSON.parse(before), JSON.parse(after))}`);
      const leap = c.m === 'moveOrAct' && c.a.some((x) => Math.abs(Number(x)) > 1 || !Number.isInteger(x));
      if (o.ok && (leap || c.a.some((x) => typeof x === 'string' && x.startsWith('no-such')))) note(`${c.m}(${show(c.a)}) was accepted`);
      if (eng.state.status !== 'playing') return;
    }
  };
  const haggle = () => {
    if (!eng.isInShop()) return;
    // buy and sell straight back, sell and buy straight back: neither may make money
    const h = eng.state.hero;
    const f = eng.getFloor();
    const i = f.shopItems.findIndex((si) => si.price <= h.gold);
    if (i >= 0) {
      const { id, templateId } = f.shopItems[i].item;
      const gold = wealth(eng);
      if (executeRaw(eng, { m: 'buyShopItem', a: [i, id] }).ok) {
        executeRaw(eng, { m: 'buyShopItem', a: [i, id] }); // the second tap
        const mine = h.inventory.find((x) => x.id === id) ?? h.inventory.find((x) => x.templateId === templateId);
        if (mine) executeRaw(eng, { m: 'sellItems', a: [[mine.id, mine.id], false] });
        if (wealth(eng) > gold) note(`buying ${templateId} and selling it back made ${wealth(eng) - gold} gold`);
      }
    }
    const spare = h.inventory.find((x) => !x.locked && !x.favorite && x.quantity === 1);
    if (spare) {
      const gold = wealth(eng);
      if (executeRaw(eng, { m: 'sellInventoryItem', a: [spare.id] }).ok) {
        executeRaw(eng, { m: 'buyBackItem', a: [spare.id] });
        if (h.inventory.some((x) => x.id === spare.id) && wealth(eng) > gold) note(`selling ${spare.templateId} and buying it back made ${wealth(eng) - gold} gold`);
      }
    }
  };
  const note = (what: string) => {
    const key = what.replace(/\d+/g, '#');
    if (tried.has(key)) return;
    tried.add(key);
    report(what);
  };
  // a player good enough to reach the merchants, altars and guardians where rules are worth breaking
  const inner = personality({ ...PLAIN, ...PERSONAS.strategist.p }, ctx);
  let n = 0;
  for (;;) {
    if (inner.next().done) return;
    n++;
    if (n % 40 === 0) probe();
    if (n % 10 === 0) haggle();
    yield;
  }
}
const show = (a: unknown[]) => a.map((x) => JSON.stringify(x)).join(', ');

export const AGENTS: Record<string, Agent> = {
  balanced: { id: 'balanced', label: 'Balanced', what: 'the careful balance bot: what the 31-51% win band is measured with', sight: 'knows_stairs', play: classic('careful') },
  practised: { id: 'practised', label: 'Practised', what: 'the strong balance bot: full rests, arts, range', sight: 'knows_stairs', play: classic('strong') },
  nightblade: { id: 'nightblade', label: 'Nightblade', what: 'the balance bot with rogue ambushes; plays exactly like balanced for every other class', sight: 'knows_stairs', play: classic('rogue') },
  ...Object.fromEntries(Object.entries(PERSONAS).map(([id, d]) => [id, {
    id, label: d.label, what: d.what, sight: 'player' as const, play: (ctx: AgentContext) => personality({ ...PLAIN, ...d.p }, ctx),
  }])),
  random: { id: 'random', label: 'Random', what: 'any plausible command, whatever it does', sight: 'player', play: randomLegal },
  exploit: { id: 'exploit', label: 'Exploit tester', what: 'capable play plus malformed, repeated and out-of-place commands', sight: 'privileged', play: exploiter },
};

export const PERSONALITIES: readonly string[] = Object.keys(PERSONAS);
