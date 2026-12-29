/**
 * Playing discoveries out: what a hero notices by being somewhere (`tickDiscoveries`, once per hero per world turn, from
 * tickDarkness), and what happens when one bumps a strange room's focal or a veiled thing (`bumpDiscovery`). Shared by
 * solo and co-op; competitive matches place none of it and never call either.
 *
 * Every bump that costs or risks something is offered first and taken up by a second bump from the same hero. Every
 * payment is checked before anything changes, and every reward sits behind a flag saved with the floor.
 */
import { createEnemyFromTemplate, createItemFromTemplate } from '../content';
import type { DelveCtx } from './delve';
import { tickEchoes } from '../echoes';
import { adjacentOpenTile, igniteArea } from '../environment';
import { chebyshev, getTile, hasLineOfSight } from '../fov';
import { GUARDIAN_OMEN, isFrayed, openSeams, tickSigns } from '../hiddenSigns';
import type { HollowCtx } from '../hollow';
import { addFuel, effectiveStance, torchFuel, TORCH_MAX } from '../light';
import { makeNoise, sendToLook } from '../noise';
import { ABYSSAL_AWAKENING_CAP } from '../itemRarity';
import { restoreSanity, sanityOf, SANITY } from '../sanity';
import { describeMeeting, noticeMeeting } from './meetings';
import { bumpWay, describeWay, tickWays } from '../sealedWays';
import { applyStatus } from '../status';
import { ALTAR_HEALTH, CIRCLE_SANITY, HEARTH_OIL, RISEN, SHRINE_OIL, strangeDef, type PlacedStrange } from '../strangeRooms';
import type { Hero, Item } from '../types';
import { DRAUGHT, openVeiledDoor, PEDDLER_WANTS, SHRINE_SANITY, VEILED_DEFS, VEIL_SIGHT, type VeiledThing } from '../veiled';

/** How close a strange room's middle has to be to be taken in. */
export const STRANGE_SIGHT = 6;
/** Turns the dark lets go of a hero who fed the shrine. */
export const SHRINE_WARD = 60;

const sees = (ctx: { floor: DelveCtx['floor'] }, h: Hero, x: number, y: number, range: number) =>
  chebyshev(h.x, h.y, x, y) <= range && hasLineOfSight(ctx.floor, h.x, h.y, x, y, range + 1);

// ---- noticing ---------------------------------------------------------------------------------------------------

export function tickDiscoveries(ctx: HollowCtx, hero: Hero, allies: readonly Hero[]): void {
  const { floor } = ctx;
  if (floor.signs) tickSigns(ctx, hero, allies);
  if (floor.echoes) tickEchoes(ctx, hero);
  if (floor.ways) tickWays(ctx, hero, allies);
  if (floor.meeting) noticeMeeting(ctx, hero);

  const s = floor.strange;
  const def = s && !s.found ? strangeDef(s.id) : undefined;
  if (s && def && sees(ctx, hero, s.x, s.y, STRANGE_SIGHT) && getTile(floor, hero.x, hero.y)?.roomId === s.roomId) {
    s.found = true;
    ctx.log(`🗝️ ${def.line}`, 'info');
    ctx.events.emit({ type: 'discovery', entry: def.entry, x: s.x, y: s.y });
    ctx.onDiscover?.(hero);
  }

  const v = floor.veiled;
  if (v && !v.seen && chebyshev(hero.x, hero.y, v.fx, v.fy) <= VEIL_SIGHT && hasLineOfSight(floor, hero.x, hero.y, v.fx, v.fy, VEIL_SIGHT + 1)) {
    if (isFrayed(hero)) {
      v.seen = true;
      ctx.log(`🫥 ${VEILED_DEFS[v.kind].see}`, 'info');
      ctx.events.emit({ type: 'veil_parted', x: v.x, y: v.y, kind: v.kind });
      ctx.onDiscover?.(hero);
    } else if (!v.hinted && chebyshev(hero.x, hero.y, v.fx, v.fy) <= 1) {
      v.hinted = true;
      ctx.log(`🫥 ${DRAUGHT}`, 'info');
    }
  }

  // the thing that follows gets its page the first time it is really looked at
  if (!floor.namedHollow) {
    const it = floor.enemies.find((e) => e.kind === 'hollow' && e.hp > 0 && !e.isAlly && getTile(floor, e.x, e.y)?.visible && sees(ctx, hero, e.x, e.y, 6));
    if (it) {
      floor.namedHollow = true;
      ctx.events.emit({ type: 'discovery', entry: 'the_hollow_name', x: it.x, y: it.y, quiet: true });
    }
  }
}

// ---- bumping ----------------------------------------------------------------------------------------------------

/** True when (x, y) was a discovery and the bump was spent on it. */
export function bumpDiscovery(ctx: DelveCtx, x: number, y: number, hero: Hero, heroName: string): boolean {
  const s = ctx.floor.strange;
  if (s && s.x === x && s.y === y) return bumpStrange(ctx, s, hero, heroName);
  const v = ctx.floor.veiled;
  if (v && v.x === x && v.y === y && v.seen) return bumpVeiled(ctx, v, hero, heroName);
  return bumpWay(ctx, x, y, hero, heroName);
}

/** First bump by this hero: say the offer. */
function asks(ctx: DelveCtx, at: { asked?: string[] }, hero: Hero, text: string): boolean {
  if (at.asked?.includes(hero.id)) return false;
  at.asked = [...(at.asked ?? []), hero.id];
  ctx.log(`${text} (Bump again to accept, or walk away.)`, 'info');
  return true;
}

/** Things that rise or arrive: on open ground round a tile, awake unless said otherwise. */
function rise(ctx: DelveCtx, hero: Hero, at: { x: number; y: number }, n: number): number {
  let up = 0;
  for (let i = 0; i < n; i++) {
    const taken = ctx.occupiedSet();
    for (const e of ctx.floor.enemies) if (e.hp > 0) taken.add(e.y * ctx.floor.width + e.x);
    const spot = adjacentOpenTile(ctx.floor, at.x, at.y, taken);
    if (!spot) break;
    const e = createEnemyFromTemplate(RISEN[ctx.floor.region], ctx.allocId(), spot.x, spot.y, ctx.difficulty);
    e.aiState = 'hunting';
    e.alerted = true;
    e.targetX = hero.x;
    e.targetY = hero.y;
    ctx.addEnemy(e);
    ctx.events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
    up++;
  }
  return up;
}

/** What a mind got back, or nothing at all for one that was whole. */
const gained = (got: number) => (got > 0 ? ` (+${got} sanity)` : '');

const drop = (ctx: DelveCtx, hero: Hero, item: Item) => ctx.floor.groundItems.push({ x: hero.x, y: hero.y, item });

function spendOil(ctx: DelveCtx, hero: Hero, amount: number, mine: string): boolean {
  if (torchFuel(hero) < amount + 20) {
    ctx.log(`${mine} flame is too low to spare that much oil. Feed the torch first.`, 'info');
    return false;
  }
  hero.torchFuel = torchFuel(hero) - amount;
  return true;
}

function bumpStrange(ctx: DelveCtx, s: PlacedStrange, hero: Hero, heroName: string): boolean {
  const def = strangeDef(s.id);
  if (!def) return false;
  const you = heroName === 'You';
  const who = heroName, mine = you ? 'Your' : `${heroName}'s`, es = you ? '' : 's';
  if (!s.found) {
    s.found = true;
    ctx.events.emit({ type: 'discovery', entry: def.entry, x: s.x, y: s.y });
  }
  if (s.done) {
    ctx.log(def.spent, 'info');
    return true;
  }
  const offer = def.offer.replace('{item}', s.item?.name ?? 'something').replace('{price}', String(s.price ?? 0));
  if (asks(ctx, s, hero, `${def.name}: ${offer}`)) return true;
  const { floor } = ctx;

  switch (s.id) {
    case 'wick_shrine': {
      if (!spendOil(ctx, hero, SHRINE_OIL, mine)) return true;
      const got = Math.round(restoreSanity(hero, 25));
      hero.sanityWard = Math.max(hero.sanityWard ?? 0, SHRINE_WARD);
      ctx.log(`🕯️ The oil takes light by itself. ${mine} thoughts line up again${gained(got)}, and for ${SHRINE_WARD} turns the dark has no hold on ${you ? 'you' : 'them'}.`, 'positive');
      break;
    }
    case 'peddlers_rest': {
      const price = s.price ?? 0;
      const purse = ctx.gold ? ctx.gold() : hero.gold;
      if (purse >= price) {
        if (ctx.spendGold) { if (!ctx.spendGold(price)) return true; } else hero.gold -= price;
        if (s.item) drop(ctx, hero, s.item);
        ctx.log(`🪙 ${who} count${es} ${price} gold into the box and take${es} the parcel: ${s.item?.name}.`, 'loot');
      } else {
        drop(ctx, hero, createItemFromTemplate('ration', ctx.allocId(), { identified: true }));
        ctx.log('🍞 Short of the price. There is a wrapped ration under the counter, with a note: "Somebody did this for me."', 'loot');
      }
      break;
    }
    case 'sealed_grave': {
      if (s.item) drop(ctx, hero, s.item);
      const lit = effectiveStance(hero) !== 'doused';
      const up = lit ? rise(ctx, hero, s, 2) : 0;
      makeNoise(floor, s.x, s.y, lit ? 7 : 3, ctx.events);
      if (up) ctx.log(`⚰️ The lid grinds back on ${s.item?.name}. The torchlight falls across what lies beneath it, and it sits up!`, 'danger');
      else ctx.log(`⚰️ In the dark the lid slides back on ${s.item?.name}. What lies beneath it does not stir.`, 'loot');
      break;
    }
    case 'glass_flame': {
      const got = Math.round(addFuel(hero, 220));
      (hero.oilTurns ??= {}).lumen = Math.max(hero.oilTurns.lumen ?? 0, 50);
      // a settled hand draws it off clean; a shaking one drops the jar
      const steady = sanityOf(hero) >= 60;
      if (!steady) {
        igniteArea(floor, s.x, s.y, 1);
        applyStatus(hero.statuses, 'burning', 3, 2, 'the broken jar');
        ctx.events.emit({ type: 'explosion', x: s.x, y: s.y, radius: 1, color: '#ffb35a' });
        makeNoise(floor, s.x, s.y, 10, ctx.events);
      }
      ctx.log(steady
        ? `🏺 The flame climbs out of the jar and into the torch as if it had been waiting (+${got} oil, and a clear far light).`
        : `🏺 ${mine} hands are shaking. The jar bursts, and only some of the fire goes where it was meant to (+${got} oil)!`, steady ? 'positive' : 'danger');
      break;
    }
    case 'unlit_library': {
      const lit = effectiveStance(hero) === 'bright';
      if (lit) {
        igniteArea(floor, s.x, s.y, 1);
        makeNoise(floor, s.x, s.y, 8, ctx.events);
        ctx.log('📖 The page browns, and curls, and the whole desk goes up. One line was legible before it caught.', 'danger');
        ctx.log(`👁️ ${GUARDIAN_OMEN[floor.region]}`, 'positive');
      } else {
        const n = openSeams(floor);
        ctx.log(`📖 ${who} read${es} it by touch, slowly. ${n ? `It is a survey of this floor, with ${n} thing${n === 1 ? '' : 's'} on it nobody was meant to find.` : 'It is a survey of this floor, and it holds nothing back.'}`, 'positive');
        ctx.log(`👁️ ${GUARDIAN_OMEN[floor.region]}`, 'positive');
        if (s.item) {
          drop(ctx, hero, s.item);
          ctx.log(`📖 ${s.item.name} was marking the page.`, 'loot');
        }
      }
      break;
    }
    case 'fractured_altar': {
      const blade = hero.equipment.weapon;
      if (!blade || (blade.awakened ?? 0) >= ABYSSAL_AWAKENING_CAP || hero.maxHp < ALTAR_HEALTH * 3) {
        ctx.log(!blade ? 'The gap wants a weapon, and there is none to give it.' : hero.maxHp < ALTAR_HEALTH * 3 ? 'The altar has nothing to take that could be spared.' : `${blade.name} is as awake as it can be. The altar does not want it.`, 'info');
        return true;
      }
      blade.awakened = (blade.awakened ?? 0) + 1;
      blade.level += 1;
      hero.maxHp -= ALTAR_HEALTH;
      hero.hp = Math.min(hero.hp, hero.maxHp);
      ctx.events.emit({ type: 'item_upgraded', itemId: blade.id, itemName: blade.name, level: blade.level, kind: 'upgrade', x: hero.x, y: hero.y });
      ctx.log(`🗡️ The stone closes on ${blade.name}, and lets go. It is wider awake (+${blade.awakened}/${ABYSSAL_AWAKENING_CAP}), and ${who} a little less so (-${ALTAR_HEALTH} maximum health).`, 'loot');
      break;
    }
    case 'gilded_clock': {
      let full = 0;
      for (const it of [hero.equipment.weapon, ...hero.inventory]) {
        if (!it?.maxCharges || it.templateId.startsWith('artifact_') || (it.charges ?? 0) >= it.maxCharges) continue;
        it.charges = it.maxCharges;
        full++;
      }
      hero.weaponCharges = hero.maxWeaponCharges;
      for (const e of floor.enemies) {
        if (e.hp <= 0 || e.isAlly || e.isBoss) continue;
        e.aiState = 'investigating';
        e.targetX = s.x;
        e.targetY = s.y;
        e.alerted = true;
      }
      makeNoise(floor, s.x, s.y, 20, ctx.events);
      ctx.log(`🕰️ The hands run backwards. ${full ? `${full} spent thing${full === 1 ? ' is' : 's are'} full again` : 'Nothing was spent but the art'}, and then it strikes, and strikes, and every head on this floor turns.`, 'danger');
      break;
    }
    case 'choir_circle': {
      if (sanityOf(hero) < CIRCLE_SANITY + 5) {
        ctx.log('The gap in the ring seems smaller than it was. There is not enough of you to spare.', 'info');
        return true;
      }
      restoreSanity(hero, -CIRCLE_SANITY);
      if (s.item) drop(ctx, hero, s.item);
      ctx.log(`⭕ ${who} kneel${es}. The circle closes, and something small is gone; there is no telling what (−${CIRCLE_SANITY} sanity). ${s.item?.name} lies on the stone.`, 'loot');
      break;
    }
    case 'black_hearth': {
      if (!spendOil(ctx, hero, HEARTH_OIL, mine)) return true;
      (floor.campfires ??= []).push({ id: `hearth_${s.x}_${s.y}`, x: s.x, y: s.y, roomId: s.roomId });
      const got = Math.round(restoreSanity(hero, 20));
      const up = rise(ctx, hero, s, 2);
      ctx.log(`🔥 The black fire coughs, and burns yellow. It is a hearth again${gained(got)}.${up ? ' The people it was keeping get to their feet!' : ''}`, up ? 'danger' : 'positive');
      break;
    }
    case 'eternal_flame': {
      floor.campfires = floor.campfires?.filter((c) => c.id !== `kept_${s.x}_${s.y}`);
      addFuel(hero, TORCH_MAX);
      restoreSanity(hero, SANITY.max);
      const blade = hero.equipment.weapon;
      const marked = !!blade && !blade.enchant;
      if (blade && marked) blade.enchant = 'blazing';
      let woke = 0;
      for (const e of floor.enemies) {
        if (e.hp <= 0 || e.isAlly || e.isBoss || e.anchored || e.kind === 'hollow' || (e.aiState !== 'sleeping' && e.aiState !== 'wandering')) continue;
        sendToLook(e, s.x, s.y);
        woke++;
      }
      ctx.log(`🔥 ${who} take${es} the flame. The torch is full, ${you ? 'your' : 'their'} mind is as clear as glass${marked ? `, and ${blade!.name} will not stop burning` : ''}. Behind ${you ? 'you' : 'them'} the room goes dark.`, 'loot');
      if (woke) ctx.log('All over the floor, things turn to look at the place where the light was.', 'danger');
      ctx.events.emit({ type: 'discovery', entry: 'who_kept_it', x: s.x, y: s.y });
      break;
    }
    case 'singing_stone': {
      // the voices name the rooms: each one with something living in it goes on the map
      const alive = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly);
      const lairs = new Set(alive.map((e) => getTile(floor, e.x, e.y)?.roomId ?? -1).filter((id) => id >= 0));
      for (const t of floor.tiles) if (lairs.has(t.roomId)) t.explored = true;
      const foes = alive.length;
      const n = openSeams(floor);
      ctx.log(`🗿 It answers in a crowd of voices. They tell ${you ? 'you' : who} of ${foes} living thing${foes === 1 ? '' : 's'} on this floor, and which rooms they keep to${n ? `, and ${n} hidden way${n === 1 ? '' : 's'}` : ''}.`, 'positive');
      ctx.log(`👁️ ${GUARDIAN_OMEN[floor.region]}`, 'positive');
      if (s.item) drop(ctx, hero, s.item);
      restoreSanity(hero, -10);
      makeNoise(floor, s.x, s.y, 14, ctx.events);
      ctx.log(`Last of all it says ${you ? 'your' : 'their'} name, and it carries (−10 sanity).`, 'danger');
      break;
    }
    case 'tenth_camp': {
      if (s.item) drop(ctx, hero, s.item);
      const got = Math.round(restoreSanity(hero, 20));
      ctx.log(`🎒 ${s.item?.name}, wrapped in a page torn from a journal. The page is blank, and in ${you ? 'your' : 'their'} own hand${gained(got)}.`, 'loot');
      break;
    }
  }
  s.done = true;
  s.item = undefined;
  ctx.events.emit({ type: 'strange_used', x: s.x, y: s.y, room: s.id });
  return true;
}

function bumpVeiled(ctx: DelveCtx, v: VeiledThing, hero: Hero, heroName: string): boolean {
  const def = VEILED_DEFS[v.kind];
  const you = heroName === 'You';
  if (v.used) {
    ctx.log(def.spent, 'info');
    return true;
  }
  if (!isFrayed(hero)) {
    ctx.log(sanityOf(hero) >= 60
      ? `🫥 ${def.name}: you know it was here. Your hand finds only wall. You are thinking too clearly.`
      : `🫥 ${def.name}: it is saying something, but there is so much noise. You cannot hold on to it.`, 'info');
    return true;
  }
  if (asks(ctx, v, hero, `🫥 ${def.name}: ${def.offer.replace('{item}', v.item?.name ?? 'something')}`)) return true;
  switch (v.kind) {
    case 'door':
      if (!openVeiledDoor(ctx.floor, v)) {
        ctx.log('🫥 The door opens on bare rock. Something else has been dug here since.', 'info');
        break;
      }
      ctx.events.emit({ type: 'door_toggled', x: v.x, y: v.y, open: true });
      ctx.log(`🚪 ${you ? 'You open' : `${heroName} opens`} it, and it is simply a door, with a room behind it. It stays.`, 'positive');
      break;
    case 'shrine': {
      if (sanityOf(hero) < SHRINE_SANITY + 5) {
        ctx.log('🫥 You open your mouth, and cannot think of one thing that is still yours to tell.', 'info');
        return true;
      }
      restoreSanity(hero, -SHRINE_SANITY);
      const dust = 2 + Math.floor(ctx.floor.depth / 6);
      const mats = (hero.salvageMaterials ??= { scrap: 0, arcaneDust: 0 });
      mats.arcaneDust += dust;
      ctx.log(`🫥 ${you ? 'You tell' : `${heroName} tells`} it something true, and then cannot remember what (−${SHRINE_SANITY} sanity). The dust in its hands is worth keeping (+${dust} arcane dust).`, 'loot');
      break;
    }
    case 'peddler': {
      const i = hero.inventory.findIndex((it) => PEDDLER_WANTS.includes(it.templateId));
      if (i < 0) {
        ctx.log('🫥 “No light to spare? No. I know how that is.” She does not seem in a hurry.', 'info');
        return true;
      }
      const paid = hero.inventory[i];
      if ((paid.quantity ?? 1) > 1) paid.quantity = (paid.quantity ?? 1) - 1;
      else hero.inventory.splice(i, 1);
      if (v.item) drop(ctx, hero, v.item);
      ctx.log(`🫥 She takes the ${createItemFromTemplate(paid.templateId, 'x', { identified: true }).name} in both hands, and for a moment she has a face. ${v.item?.name} is on the floor, and the alcove is empty.`, 'loot');
      break;
    }
  }
  v.used = true;
  v.item = undefined;
  ctx.events.emit({ type: 'discovery', entry: def.entry, x: v.x, y: v.y });
  ctx.events.emit({ type: 'strange_used', x: v.x, y: v.y, room: `veiled_${v.kind}` });
  return true;
}

/** Inspect text for a tile with a discovery on it. */
export function describeDiscovery(floor: DelveCtx['floor'], x: number, y: number): { title: string; detail: string } | null {
  const s = floor.strange;
  if (s?.found && s.x === x && s.y === y) {
    const def = strangeDef(s.id);
    if (def) return { title: def.name, detail: s.done ? def.spent : def.line };
  }
  const v = floor.veiled;
  if (v?.seen && v.x === x && v.y === y) {
    const def = VEILED_DEFS[v.kind];
    return { title: `🫥 ${def.name}`, detail: v.used ? def.spent : `${def.see} It only answers a mind the dark has been at, and not one it has finished with.` };
  }
  const met = describeMeeting(floor, x, y);
  if (met) return met;
  const way = describeWay(floor, x, y);
  if (way) return way;
  const sign = floor.signs?.find((q) => q.x === x && q.y === y && (q.hinted || q.read));
  if (sign) return { title: '✒️ Faint writing', detail: sign.read ? 'You have read it. The words are in your journal.' : 'There is something here, but not by this light.' };
  return null;
}
