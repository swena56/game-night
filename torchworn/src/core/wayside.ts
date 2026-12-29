/**
 * Wayside events (content expansion §6): small seeded encounters carved into a room's wall that ask the hero to choose.
 * The first bump says what is on offer and what it costs; a second bump by the same hero takes the bargain; walking
 * away is the other choice, and costs nothing. Shared by solo and co-op (both engines call bumpWayside from their bump
 * handling); never in competitive matches.
 *
 * Placement draws from its own generator forked from the floor seed (a floor without one lays out as before);
 * outcomes draw from the run's generator, so a seeded run with the same choices plays out the same way.
 */
import { SeededRNG } from './rng';
import { createItemFromTemplate, getRegionForDepth } from './content';
import { addFuel, TORCH_MAX } from './light';
import { DIRS_4, TileType, type DungeonFloor, type Hero, type RegionId } from './types';
import type { DelveCtx } from './actions/delve';

export type WaysideKind = 'oil_seep' | 'whisper_crack' | 'blood_niche' | 'hungry_mouth' | 'drowned_offering';

export interface WaysideEvent {
  id: string;
  kind: WaysideKind;
  /** The wall tile it is carved into, and the floor tile in front of it. */
  x: number;
  y: number;
  fx: number;
  fy: number;
  roomId: number;
  used?: boolean;
  /** Heroes told the price (their next bump accepts). */
  asked?: string[];
}

export interface WaysideDef {
  name: string;
  icon: string;
  /** First bump: what it is and what it asks. */
  offer: string;
  /** Regions it appears in. */
  regions: RegionId[];
  /** Model accent colour. */
  color: string;
}

export const WAYSIDE_DEFS: Record<WaysideKind, WaysideDef> = {
  oil_seep: {
    name: 'Oil Seep', icon: '🛢️', color: '#3f2d14', regions: ['sewers', 'prison', 'caves'],
    offer: 'Black lamp oil weeps from a crack. Fill your torch from it? The reek will carry, and whatever sleeps in this room will wake.',
  },
  whisper_crack: {
    name: 'Whispering Crack', icon: '👂', color: '#64748b', regions: ['prison', 'caves', 'metropolis', 'halls'],
    offer: 'Voices murmur directions through a crack in the stone. Lean close and listen? The draught will steal a good part of your flame.',
  },
  blood_niche: {
    name: 'Blood Niche', icon: '🩸', color: '#7f1d1d', regions: ['prison', 'metropolis', 'halls'],
    offer: 'A carved bowl under a rusted blade. Pay a quarter of your health into it for something the dead left behind?',
  },
  hungry_mouth: {
    name: 'Hungry Mouth', icon: '🗿', color: '#57534e', regions: ['sewers', 'caves', 'metropolis', 'halls'],
    offer: 'A stone face with its mouth open wide. Feed it a meal from your pack, and it may spit out something better.',
  },
  drowned_offering: {
    name: 'Drowned Offering', icon: '🪙', color: '#0e7490', regions: ['sewers', 'caves'],
    offer: 'Coins glint in a flooded niche. Reach in for them? Something in the water might reach back.',
  },
};

/** Chance a standard floor gets one. */
export const WAYSIDE_CHANCE = 0.5;
export const WHISPER_OIL = 60;

/** Place at most one wayside event on a standard floor. */
export function placeWayside(floor: DungeonFloor, floorSeed: number, allocId: () => string, taken: Set<number>): WaysideEvent | null {
  const rng = new SeededRNG((floorSeed ^ 0x3a7e51c9) >>> 0);
  if (!rng.chance(WAYSIDE_CHANCE)) return null;
  const region = getRegionForDepth(floor.depth);
  const kinds = (Object.keys(WAYSIDE_DEFS) as WaysideKind[]).filter((k) => WAYSIDE_DEFS[k].regions.includes(region));
  if (!kinds.length) return null;
  const kind = rng.pick(kinds);
  const entranceRoom = floor.tiles[floor.entrance.y * floor.width + floor.entrance.x]?.roomId;
  const rooms = rng.shuffle(floor.rooms.filter((r) => r.kind === 'standard' && r.id !== entranceRoom && !r.landmark && !r.story && !r.template));
  for (const r of rooms) {
    const spots: Omit<WaysideEvent, 'id' | 'kind'>[] = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const t = floor.tiles[y * floor.width + x];
      if (!t || t.type !== TileType.Floor || t.roomId !== r.id || taken.has(y * floor.width + x)) continue;
      for (const d of DIRS_4) {
        const wx = x + d.dx;
        const wy = y + d.dy;
        const w = floor.tiles[wy * floor.width + wx];
        if (!w || w.type !== TileType.Wall || taken.has(wy * floor.width + wx)) continue;
        if ((floor.sconces ?? []).some((s) => s.x === wx && s.y === wy)) continue;
        spots.push({ x: wx, y: wy, fx: x, fy: y, roomId: r.id });
      }
    }
    if (!spots.length) continue;
    const s = rng.pick(spots);
    taken.add(s.y * floor.width + s.x);
    taken.add(s.fy * floor.width + s.fx);
    return { id: allocId(), kind, ...s };
  }
  return null;
}

/**
 * A hero bumped the wall at the event. Returns true when the bump was handled (the bump costs a turn either way).
 * First bump by a hero: the offer. Second: the bargain, once per event.
 */
export function bumpWayside(ctx: DelveCtx, ev: WaysideEvent, hero: Hero, heroName: string): boolean {
  const def = WAYSIDE_DEFS[ev.kind];
  if (ev.used) {
    ctx.log(`${def.icon} The ${def.name.toLowerCase()} has nothing more to give.`, 'info');
    return true;
  }
  const asked = ev.asked ?? [];
  if (!asked.includes(hero.id)) {
    ev.asked = [...asked, hero.id];
    ctx.log(`${def.icon} ${def.name}: ${def.offer} (Bump again to accept, or walk away.)`, 'info');
    return true;
  }
  const you = heroName === 'You';
  const who = you ? 'You' : heroName;
  switch (ev.kind) {
    case 'oil_seep': {
      const got = addFuel(hero, TORCH_MAX);
      let woke = 0;
      for (const e of ctx.floor.enemies) {
        if (e.hp <= 0 || e.isAlly || e.aiState !== 'sleeping') continue;
        if (ctx.floor.tiles[e.y * ctx.floor.width + e.x]?.roomId !== ev.roomId) continue;
        e.aiState = 'investigating';
        e.alerted = true;
        e.targetX = hero.x;
        e.targetY = hero.y;
        ctx.events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
        woke++;
      }
      ctx.log(`🛢️ ${who} fill${you ? '' : 's'} the torch from the seep (+${Math.round(got)} oil).${woke ? ` The reek wakes ${woke} ${woke === 1 ? 'sleeper' : 'sleepers'}!` : ''}`, woke ? 'danger' : 'positive');
      break;
    }
    case 'whisper_crack': {
      const fuel = typeof hero.torchFuel === 'number' ? hero.torchFuel : TORCH_MAX;
      if (fuel < WHISPER_OIL + 20) {
        ctx.log(`👂 ${who === 'You' ? 'Your' : `${who}'s`} flame is too low to lean into the draught. Feed the torch first.`, 'info');
        return true;
      }
      hero.torchFuel = fuel - WHISPER_OIL;
      let seams = 0;
      for (const t of ctx.floor.tiles) {
        if (t.type === TileType.Wall && t.roomId === -1) continue;
        t.explored = true;
        if (t.type === TileType.DoorSecret) {
          t.type = TileType.DoorClosed;
          seams++;
        }
      }
      ctx.log(`👂 The whispers name every passage on this floor${seams ? `, and ${seams} hidden ${seams === 1 ? 'door' : 'doors'}` : ''}. ${who === 'You' ? 'Your' : `${who}'s`} torch gutters (−${WHISPER_OIL} oil).`, 'positive');
      break;
    }
    case 'blood_niche': {
      const cost = Math.max(1, Math.floor(hero.hp * 0.25));
      if (hero.hp - cost < 1) {
        ctx.log('🩸 You have no blood to spare.', 'info');
        return true;
      }
      hero.hp -= cost;
      const tpl = ctx.rng.chance(0.5) ? 'scroll_upgrade' : ctx.rng.pick(['potion_strength', 'scroll_enchantment']);
      const item = createItemFromTemplate(tpl, ctx.allocId(), { identified: true });
      ctx.floor.groundItems.push({ x: ev.fx, y: ev.fy, item });
      ctx.log(`🩸 ${who} bleed${you ? '' : 's'} into the bowl (−${cost} HP). Something clatters out of the niche: ${item.name}.`, 'loot');
      break;
    }
    case 'hungry_mouth': {
      const i = hero.inventory.findIndex((it) => it.category === 'food');
      if (i < 0) {
        ctx.log('🗿 You have nothing it would eat.', 'info');
        return true;
      }
      const food = hero.inventory[i];
      if ((food.quantity ?? 1) > 1) food.quantity = (food.quantity ?? 1) - 1;
      else hero.inventory.splice(i, 1);
      const tpl = ctx.rng.pick(['potion_healing', 'potion_strength', 'scroll_upgrade', 'oil_flask', 'scroll_magic_mapping']);
      const item = createItemFromTemplate(tpl, ctx.allocId(), { identified: true });
      ctx.floor.groundItems.push({ x: ev.fx, y: ev.fy, item });
      ctx.log(`🗿 The mouth swallows ${food.name}, grinds, and spits out ${item.name}.`, 'loot');
      break;
    }
    case 'drowned_offering': {
      const gold = 30 + ctx.floor.depth * 10;
      // co-op pays the party's purse (it used to pay a purse co-op never reads)
      if (ctx.gainGold) ctx.gainGold(gold);
      else hero.gold += gold;
      if (ctx.rng.chance(0.4)) {
        const bite = Math.max(1, Math.round(hero.maxHp * 0.15));
        hero.hp = Math.max(1, hero.hp - bite);
        ctx.log(`🪙 ${who} grab${you ? '' : 's'} ${gold} gold, and something in the water bites (−${bite} HP)!`, 'danger');
      } else {
        ctx.log(`🪙 ${who} fish${you ? '' : 'es'} ${gold} gold out of the cold water.`, 'loot');
      }
      break;
    }
  }
  ev.used = true;
  ctx.events.emit({ type: 'state_updated' });
  return true;
}
