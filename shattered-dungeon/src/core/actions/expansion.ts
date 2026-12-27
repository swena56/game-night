/**
 * What the usable half of Echoes of the Depths does (data: expansionItems.ts). Each function is the effect only; both
 * engines call the same one, and the caller takes the item and spends the turn. Everything is counted in turns, and the
 * only draws are the ones the caller already makes for a bolt's damage.
 *
 * What keeps it in hand:
 *   - holds end in a drag that forbids the next hold (briars), or never fully stop a foe (cripple, slow, blind)
 *   - guardians keep their wind-ups and their footing
 *   - the charged artifacts share one breath, a second copy gathers nothing, and shields are set to a number, never added
 *   - pools drain, so no floor is turned into a lake one charge at a time
 */
import { workingArtifact } from '../equipment';
import { ARTIFACT_BREATH, EXOTIC_RECHARGE, PUDDLE_TURNS, VOTIVE_OIL } from '../expansionItems';
import { SAPPED } from '../combat';
import { igniteArea, purifyArea } from '../environment';
import type { EventBus } from '../events';
import { chebyshev, getTile, isPassable } from '../fov';
import { lightAt } from '../gearMods';
import { addFuel, torchFuel } from '../light';
import { restoreSanity } from '../sanity';
import { applyStatus, hasStatus, removeStatus } from '../status';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from '../types';
import type { ConsumeCtx } from './consumables';
import { placeFlare } from './delve';

type Log = (text: string, tone: 'info' | 'positive' | 'danger' | 'combat') => void;

/** The dead, and what the dark sends. */
const UNLIVING = /skeleton|ghoul|shade|necromancer|razor_phantom|hollow/;
export const isUnliving = (e: Pick<Enemy, 'kind'>): boolean => UNLIVING.test(e.kind);

const foesWithin = (floor: DungeonFloor, x: number, y: number, r: number) => floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, x, y) <= r);
const count = (n: number) => `${n} ${n === 1 ? 'foe' : 'foes'}`;

/** Lose what it was winding up. Guardians don't. */
export function breakWindup(e: Enemy): boolean {
  if (e.isBoss || (!e.windup && !(e.pumpedUp > 0))) return false;
  e.windup = undefined;
  e.pumpedUp = 0;
  return true;
}

// ---- pools --------------------------------------------------------------------------------------------------------

const SOAKS: ReadonlySet<TileType> = new Set([TileType.Floor, TileType.Grass, TileType.HighGrass, TileType.Embers]);

/** Water over the open ground within `radius`, for a while; fire there goes out. Natural water is left as it is. */
export function pourWater(floor: DungeonFloor, x: number, y: number, radius: number, turns = PUDDLE_TURNS): number {
  let n = 0;
  for (let ty = y - radius; ty <= y + radius; ty++) {
    for (let tx = x - radius; tx <= x + radius; tx++) {
      const c = getTile(floor, tx, ty);
      if (!c) continue;
      c.fire = 0;
      const i = ty * floor.width + tx;
      const had = floor.puddles?.find((p) => p.i === i);
      if (had && c.type === TileType.Water) {
        had.turns = Math.max(had.turns, turns);
        continue;
      }
      if (!SOAKS.has(c.type)) continue;
      (floor.puddles ??= []).push({ i, was: c.type, turns });
      c.type = TileType.Water;
      n++;
    }
  }
  return n;
}

/** Once a world turn: pools drain back to the ground that was there. */
export function tickPuddles(floor: DungeonFloor): void {
  if (!floor.puddles?.length) return;
  floor.puddles = floor.puddles.filter((p) => {
    if (--p.turns > 0) return true;
    const c = floor.tiles[p.i];
    // something else may have changed the ground since (a sluice, a collapse): then it is not ours to put back
    if (c?.type === TileType.Water) {
      c.type = p.was;
      delete c.waterDepth;
    }
    return false;
  });
}

// ---- potions and scrolls ------------------------------------------------------------------------------------------

export function drinkExotic(ctx: ConsumeCtx, item: Item): boolean {
  const { hero, floor } = ctx;
  switch (item.templateId) {
    case 'potion_stoneblood':
      applyStatus(hero.statuses, 'barkskin', 15, 3 + Math.floor(hero.level / 2), 'stoneblood');
      applyStatus(hero.statuses, 'crippled', 5, 1, 'stoneblood');
      ctx.log('🗿 Your skin sets like mortar. So do your knees, for a few steps.', 'positive');
      return true;
    case 'potion_lanternwine': {
      const got = Math.round(restoreSanity(hero, 15));
      lumen(hero, 25);
      ctx.log(`🏮 The wine is warm all the way down${got > 0 ? ` (+${got} sanity)` : ''}, and your torch reaches farther.`, 'positive');
      return true;
    }
    case 'potion_undertow':
      for (const k of ['burning', 'poison', 'corrosion'] as const) removeStatus(hero.statuses, k);
      purifyArea(floor, hero.x, hero.y, 1);
      pourWater(floor, hero.x, hero.y, 1);
      ctx.log('🌊 Cold water goes through you and out over the floor.', 'positive');
      return true;
    case 'potion_dusk': {
      const turns = lightAt(floor, hero) === 'dark' ? 12 : 6;
      applyStatus(hero.statuses, 'invisibility', turns, 1, 'dusk');
      ctx.log(`🌘 You fade for ${turns} turns${turns > 6 ? ': the dark holds the door for you' : '. In real darkness it would last'}.`, 'positive');
      return true;
    }
  }
  return false;
}

/** A thrown potion that does something where it breaks. */
export function shatterExotic(floor: DungeonFloor, templateId: string, x: number, y: number, events: EventBus, log: Log): boolean {
  if (templateId !== 'potion_undertow') return false;
  purifyArea(floor, x, y, 1);
  pourWater(floor, x, y, 1);
  events.emit({ type: 'explosion', x, y, radius: 1, color: '#3f8fb0' });
  log('🌊 The Bottled Undertow bursts, and water covers the floor.', 'combat');
  return true;
}

export function readExotic(ctx: ConsumeCtx, item: Item): boolean {
  const { hero, floor } = ctx;
  switch (item.templateId) {
    case 'scroll_stillness': {
      const foes = ctx.visibleEnemies().filter((e) => !e.isAlly);
      let broken = 0;
      for (const e of foes) {
        if (breakWindup(e)) broken++;
        applyStatus(e.statuses, 'slow', 3, 1, 'stillness');
      }
      ctx.log(foes.length ? `🤫 The page goes white, and so does the room: ${count(foes.length)} slowed${broken ? `, ${broken} cut off in mid-move` : ''}.` : '🤫 The room is stiller than it was. Nobody is here to notice.', 'positive');
      return true;
    }
    case 'scroll_rekindling': {
      const woke = Object.keys(hero.gear?.rest ?? {}).length;
      if (hero.gear) hero.gear.rest = {};
      const wand = hero.inventory
        .filter((i) => i.category === 'wand' && !i.templateId.startsWith('artifact_') && (i.charges ?? 0) < (i.maxCharges ?? 0))
        .sort((a, b) => (a.charges ?? 0) - (b.charges ?? 0))[0];
      if (wand) wand.charges = (wand.charges ?? 0) + 1;
      const what = [woke ? `${woke} resting ${woke === 1 ? 'property wakes' : 'properties wake'}` : '', wand ? `${wand.name} regains a charge` : ''].filter(Boolean).join(', and ');
      ctx.log(what ? `🔥 Warmth runs through what you wear: ${what}.` : '🔥 Warmth runs through what you wear, and finds nothing asleep.', 'positive');
      return true;
    }
    case 'scroll_way_back': {
      const at = nearestFree(floor, floor.entrance.x, floor.entrance.y, (x, y) => ctx.occupied(x, y));
      if (!at || chebyshev(hero.x, hero.y, floor.entrance.x, floor.entrance.y) <= 1) {
        ctx.log('📜 You are already where you came in.', 'info');
        return true;
      }
      const fromX = hero.x;
      const fromY = hero.y;
      hero.x = at.x;
      hero.y = at.y;
      ctx.events.emit({ type: 'actor_moved', actorId: hero.id, fromX, fromY, toX: at.x, toY: at.y });
      ctx.log('📜 You read the way back, and you are there: the stairs you came in on.', 'positive');
      return true;
    }
  }
  return false;
}

function nearestFree(floor: DungeonFloor, x: number, y: number, occupied: (x: number, y: number) => boolean): { x: number; y: number } | null {
  for (let r = 1; r <= 3; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const c = getTile(floor, x + dx, y + dy);
        if (c && c.type === TileType.Floor && c.fire <= 0 && !occupied(x + dx, y + dy)) return { x: x + dx, y: y + dy };
      }
    }
  }
  return null;
}

function lumen(hero: Hero, turns: number): void {
  (hero.oilTurns ??= {}).lumen = Math.max(hero.oilTurns.lumen ?? 0, turns);
}

// ---- thrown -------------------------------------------------------------------------------------------------------

/** Pouches and pots that burst where they land. Returns the foes caught (the caller wakes them), or null for anything else. */
export function burstPouch(floor: DungeonFloor, item: Pick<Item, 'templateId' | 'name' | 'color'>, x: number, y: number, events: EventBus, log: Log, hurt: (e: Enemy, n: number) => void): Enemy[] | null {
  const near = foesWithin(floor, x, y, 1);
  const boom = (radius = 1) => events.emit({ type: 'explosion', x, y, radius, color: item.color });
  switch (item.templateId) {
    case 'flash_powder': {
      boom();
      const blind = near.filter((e) => !e.isBoss);
      for (const e of blind) {
        applyStatus(e.statuses, 'blindness', 3, 1, 'flash powder');
        e.targetX = null;
        e.targetY = null;
        if (e.aiState === 'hunting') e.aiState = 'wandering';
      }
      log(`✨ White light, all at once${blind.length ? `: ${count(blind.length)} blinded` : ''}.`, 'combat');
      return near.filter((e) => e.isBoss);
    }
    case 'chain_net':
      boom();
      for (const e of near) applyStatus(e.statuses, 'crippled', 4, 1, 'chain net');
      log(`⛓️ The net opens and drops${near.length ? `: ${count(near.length)} tangled` : ' on bare stone'}.`, 'combat');
      return near;
    case 'grave_salt_pouch': {
      boom();
      const burn = 5 + floor.depth;
      let stripped = 0;
      for (const e of near) {
        if ((e.shield ?? 0) > 0 || hasStatus(e.statuses, 'barkskin')) stripped++;
        if (e.shield) e.shield = 0;
        removeStatus(e.statuses, 'barkskin');
      }
      const dead = near.filter(isUnliving);
      for (const e of dead) hurt(e, burn);
      log(`🧂 Salt everywhere${dead.length ? `: it burns ${count(dead.length)} for ${burn}` : ''}${stripped ? `${dead.length ? ',' : ':'} ${stripped} stripped of cover` : ''}.`, 'combat');
      return near;
    }
    case 'firepot':
      igniteArea(floor, x, y, 1);
      boom();
      log('🔥 The firepot breaks and the floor goes up!', 'combat');
      return near;
  }
  return null;
}

/** What a thrown weapon of this set adds to its hit. */
export function hatchetHit(item: Pick<Item, 'templateId'>, foe: Enemy): boolean {
  if (item.templateId !== 'throwing_hatchet' || foe.hp <= 0) return false;
  applyStatus(foe.statuses, 'sundered', 2, 1, 'hatchet');
  return true;
}

// ---- seeds --------------------------------------------------------------------------------------------------------

export function eatExoticSeed(hero: Hero, templateId: string, log: Log): boolean {
  switch (templateId) {
    case 'seed_lanternmoss':
      lumen(hero, 12);
      log('🌿 Lanternmoss glows behind your teeth: your light reaches farther.', 'positive');
      return true;
    case 'seed_gritwort':
      for (const k of ['crippled', 'rooted', 'slow'] as const) removeStatus(hero.statuses, k);
      hero.shield = Math.max(hero.shield, 5 + hero.level);
      log(`🌰 Gritwort sits in you like gravel: a shield of ${5 + hero.level}, and nothing holds your legs.`, 'positive');
      return true;
    case 'seed_hushbell': {
      const got = Math.round(restoreSanity(hero, 10));
      log(`🔔 Hushbell makes no sound at all, and for a moment nor does anything else${got > 0 ? ` (+${got} sanity)` : ''}.`, 'positive');
      return true;
    }
  }
  return false;
}

export function burstExoticSeed(floor: DungeonFloor, templateId: string, x: number, y: number, events: EventBus, log: Log): Enemy[] | null {
  const near = foesWithin(floor, x, y, 1);
  switch (templateId) {
    case 'seed_lanternmoss': {
      const { revealed } = placeFlare(floor, x, y, 15, events);
      log(`🌿 The Lanternmoss takes root and glows.${revealed ? ` It shows ${revealed} hidden thing${revealed === 1 ? '' : 's'}!` : ''}`, 'positive');
      return [];
    }
    case 'seed_gritwort':
      for (const e of near) applyStatus(e.statuses, 'sundered', 3, 1, 'gritwort');
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#b9a58c' });
      log(`🌰 Gritwort burrs work in under the plates${near.length ? ` of ${count(near.length)}` : ' of nobody at all'}.`, 'combat');
      return near;
    case 'seed_hushbell':
      for (const e of near) applyStatus(e.statuses, 'weakness', 5, SAPPED, 'hushbell');
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#b7a6dc' });
      log(`🔔 The Hushbell opens${near.length ? `, and the strength goes out of ${count(near.length)}` : ' to an empty room'}.`, 'combat');
      return near;
  }
  return null;
}

// ---- wands --------------------------------------------------------------------------------------------------------

/** The bolt's colour and look, for the engines' projectile and zap events. */
export const EXOTIC_BOLTS: Readonly<Record<string, { color: string; style: 'frost' | 'poison' | 'holy' | 'shadow' }>> = {
  wand_tides: { color: '#3aa6c9', style: 'frost' },
  wand_briars: { color: '#6b8f3a', style: 'poison' },
  wand_dawn: { color: '#ffe08a', style: 'holy' },
  wand_hush: { color: '#9aa3c7', style: 'shadow' },
};

/** Where the bolt lands, foe or no foe. */
export function exoticLanding(floor: DungeonFloor, effect: string, x: number, y: number, events: EventBus, log: Log): void {
  if (effect === 'wand_tides') {
    pourWater(floor, x, y, 1);
  } else if (effect === 'wand_dawn') {
    const { revealed } = placeFlare(floor, x, y, 10, events);
    if (revealed) log(`The light picks out ${revealed} hidden thing${revealed === 1 ? '' : 's'}.`, 'positive');
  }
}

/** What the bolt does to the foe it hits: the damage to deal. */
export function exoticBolt(effect: string, foe: Enemy, dmg: number, log: Log): number {
  const share = (m: number) => Math.max(1, Math.round(dmg * m));
  switch (effect) {
    case 'wand_tides':
      return share(0.6);
    case 'wand_briars':
      if (hasStatus(foe.statuses, 'crippled') || hasStatus(foe.statuses, 'rooted')) log(`The briars find ${foe.name} already dragging, and only scratch.`, 'info');
      else {
        applyStatus(foe.statuses, 'rooted', 2, 1, 'briars');
        applyStatus(foe.statuses, 'crippled', 8, 1, 'briars');
        log(`🌿 Briars take hold of ${foe.name}.`, 'positive');
      }
      return share(0.6);
    case 'wand_dawn':
      return isUnliving(foe) ? share(1.35) : share(0.9);
    case 'wand_hush':
      if (breakWindup(foe)) log(`🤫 ${foe.name} forgets what it was about to do.`, 'positive');
      applyStatus(foe.statuses, 'weakness', 3, SAPPED, 'hush');
      return share(0.7);
  }
  return dmg;
}

// ---- charged artifacts --------------------------------------------------------------------------------------------

/** 'none': not one of these. 'empty': nothing happened, and no turn is spent. */
export function useExoticArtifact(floor: DungeonFloor, hero: Hero, item: Item, events: EventBus, log: Log): 'none' | 'empty' | 'used' {
  if (!(item.templateId in EXOTIC_RECHARGE)) return 'none';
  if ((hero.artifactBreath ?? 0) > 0) {
    log(`${item.name} is still: what you woke last has not settled (${hero.artifactBreath} turns).`, 'info');
    return 'empty';
  }
  if ((item.charges ?? 0) <= 0) {
    log(`${item.name} is spent: wait for it to gather.`, 'info');
    return 'empty';
  }
  switch (item.templateId) {
    case 'artifact_tidestone': {
      pourWater(floor, hero.x, hero.y, 1);
      const near = foesWithin(floor, hero.x, hero.y, 1);
      for (const e of near) applyStatus(e.statuses, 'crippled', 3, 1, 'tidestone');
      events.emit({ type: 'explosion', x: hero.x, y: hero.y, radius: 1, color: item.color });
      log(`🌊 Water comes up between the stones${near.length ? `: ${count(near.length)} lose their footing` : ''}.`, 'positive');
      break;
    }
    case 'artifact_dusk_mirror': {
      const foe = floor.enemies
        .filter((e) => e.hp > 0 && !e.isAlly && !e.isBoss && e.scale < 1.2 && e.kind !== 'golem' && e.kind !== 'gaol_bulwark' && e.kind !== 'mimic' && getTile(floor, e.x, e.y)?.visible)
        .sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y) || (a.id < b.id ? -1 : 1))[0];
      if (!foe || !isPassable(getTile(floor, foe.x, foe.y)!.type, false)) {
        log('The mirror shows you, and nobody it could trade you for.', 'info');
        return 'empty';
      }
      const [hx, hy] = [hero.x, hero.y];
      [hero.x, hero.y, foe.x, foe.y] = [foe.x, foe.y, hx, hy];
      breakWindup(foe);
      events.emit({ type: 'actor_moved', actorId: hero.id, fromX: hx, fromY: hy, toX: hero.x, toY: hero.y });
      events.emit({ type: 'actor_moved', actorId: foe.id, fromX: hero.x, fromY: hero.y, toX: hx, toY: hy });
      log(`🪞 You are standing where ${foe.name} was, and it is standing where you were.`, 'positive');
      break;
    }
    case 'artifact_votive': {
      if (hero.singleLight || torchFuel(hero) < VOTIVE_OIL) {
        log(`The votive wants ${VOTIVE_OIL} oil, and your torch has none to spare.`, 'info');
        return 'empty';
      }
      addFuel(hero, -VOTIVE_OIL);
      const to = 8 + hero.level;
      hero.shield = Math.max(hero.shield, to);
      const near = foesWithin(floor, hero.x, hero.y, 1).filter((e) => !e.isBoss);
      for (const e of near) applyStatus(e.statuses, 'terror', 2, 1, 'votive');
      events.emit({ type: 'explosion', x: hero.x, y: hero.y, radius: 1, color: item.color });
      log(`🕯️ The votive drinks ${VOTIVE_OIL} oil and flares: a shield of ${to}${near.length ? `, and ${count(near.length)} shy away` : ''}.`, 'positive');
      break;
    }
  }
  item.charges = (item.charges ?? 1) - 1;
  hero.artifactBreath = ARTIFACT_BREATH;
  return 'used';
}

/** Does this one gather charge? A second copy of an artifact does not. */
export function exoticGathers(hero: Pick<Hero, 'inventory' | 'equipment' | 'threeSlots'>, item: Item): boolean {
  return !(item.templateId in EXOTIC_RECHARGE) || workingArtifact(hero, item.templateId) === item;
}

/** Once per hero per world turn. */
export function tickArtifactBreath(hero: Hero): void {
  if (hero.artifactBreath) hero.artifactBreath = hero.artifactBreath > 1 ? hero.artifactBreath - 1 : undefined;
}
