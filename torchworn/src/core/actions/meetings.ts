/**
 * What happens when a meeting is answered (meetings.ts has the definitions). Shared by solo and co-op. Every requirement
 * is checked by `whyNot` before anything changes, and `done` is set before anything is handed over, so an answer can be
 * given once, by one hero, whatever is reloaded or pressed twice.
 */
import { BARGAINS, isBargain, RELEASE_BLOOD, releaseFee } from '../bargains';
import { applyEliteAffix, createEnemyFromTemplate, createItemFromTemplate, rollChampionReward } from '../content';
import { adjacentOpenTile } from '../environment';
import { chebyshev, getTile, hasLineOfSight } from '../fov';
import { openSeams } from '../hiddenSigns';
import { itemRarity, rarityRank } from '../itemRarity';
import { addFuel, torchFuel } from '../light';
import {
  BURY_OIL, CAMP_OIL, CAMP_SANITY, collectorFee, engineFee, handful, LAMP_BLOOD, LAMP_OIL, LAMP_POUR, LOOK_OIL, meetingDef, remember, WALK_SANITY, wholeTable,
  type MeetingOption, type PlacedMeeting, type Threads,
} from '../meetings';
import { makeNoise } from '../noise';
import { restoreSanity, sanityOf } from '../sanity';
import { noticeWay } from '../sealedWays';
import { SeededRNG } from '../rng';
import { RISEN } from '../strangeRooms';
import { TileType, type DungeonFloor, type Hero, type Item } from '../types';
import type { DelveCtx } from './delve';
import { spendOne } from './items';

export interface MeetingCtx extends DelveCtx {
  threads: Threads;
  recalc: (hero: Hero) => void;
}

const SIGHT = 6;

/** Once a hero has the room in view: say who is in it. */
export function noticeMeeting(ctx: Pick<DelveCtx, 'floor' | 'events' | 'onDiscover'> & { log: (t: string, tone: 'info') => void }, hero: Hero): void {
  const m = ctx.floor.meeting;
  const def = m && !m.found && !m.done ? meetingDef(m.id) : undefined;
  if (!m || !def) return;
  // from anywhere in the room, or from a doorway close by
  const gap = chebyshev(hero.x, hero.y, m.x, m.y);
  if (gap > SIGHT || (gap > 3 && getTile(ctx.floor, hero.x, hero.y)?.roomId !== m.roomId)) return;
  if (!hasLineOfSight(ctx.floor, hero.x, hero.y, m.x, m.y, SIGHT + 1)) return;
  m.found = true;
  ctx.log(`${def.icon} ${def.line}`, 'info');
  ctx.events.emit({ type: 'discovery', entry: def.entry, x: m.x, y: m.y });
  ctx.onDiscover?.(hero);
}

export const meetingBeside = (floor: DungeonFloor, hero: { x: number; y: number }): PlacedMeeting | null => {
  const m = floor.meeting;
  return m && !m.done && chebyshev(m.x, m.y, hero.x, hero.y) === 1 ? m : null;
};

const food = (h: Hero) => h.inventory.find((i) => i.category === 'food') ?? h.inventory.find((i) => i.templateId === 'vigil_candle');
/** The potion least missed: unidentified last, then the biggest stack. */
const pourable = (h: Hero) => [...h.inventory].filter((i) => i.category === 'potion').sort((a, b) => Number(b.identified) - Number(a.identified) || b.quantity - a.quantity || (a.id < b.id ? -1 : 1))[0];

/** What the lamp would take: a spare weapon or armour with something to it, matching a worn piece, the least first. */
export function lampFeed(h: Hero): { spare: Item; worn: Item } | null {
  const fit = h.inventory
    .filter((i) => (i.category === 'weapon' || i.category === 'armor') && i.identified && !i.locked && !i.favorite && !i.questId && (i.level > 0 || i.enchant || i.glyph || rarityRank(itemRarity(i)) > 0))
    .map((spare) => ({ spare, worn: spare.category === 'weapon' ? h.equipment.weapon : h.equipment.armor }))
    .filter((p): p is { spare: Item; worn: Item } => !!p.worn);
  const worth = (i: Item) => i.level * 2 + rarityRank(itemRarity(i)) * 3 + (i.tier ?? 1);
  return fit.sort((a, b) => worth(a.spare) - worth(b.spare) || (a.spare.id < b.spare.id ? -1 : 1))[0] ?? null;
}
const pct = (h: Hero, share: number) => Math.max(1, Math.round(h.maxHp * share));

/** Figures for this floor, so nobody has to guess what "gold" means. */
export function optionCosts(o: MeetingOption, id: PlacedMeeting['id'], depth: number, hero?: Hero): string {
  const feed = id === 'thirsty_lamp' && o.id === 'steel' && hero ? lampFeed(hero) : null;
  if (feed) return `Your spare ${feed.spare.name}${feed.spare.level > 0 ? ` +${feed.spare.level}` : ''}, for good.`;
  if (hero && id === 'thirsty_lamp' && o.id === 'blood') return `${pct(hero, LAMP_BLOOD)} health.`;
  if (id === 'lender_back' && o.id === 'pay') return `${releaseFee(depth)} gold, and the power you were lent.`;
  if (hero && id === 'lender_back' && o.id === 'bleed') return `${pct(hero, RELEASE_BLOOD)} health, and the power you were lent.`;
  if (hero?.bargain && id === 'lender_back' && o.id === 'deeper') return `${BARGAINS[hero.bargain.id].deepDown} Nobody will come to end it.`;
  if (id === 'counting_engine' && o.id === 'coin') return `${engineFee(depth)} gold.`;
  if (id === 'collector' && o.id === 'settle') return `${collectorFee(depth)} gold.`;
  return o.costs;
}
export function optionGives(o: MeetingOption, id: PlacedMeeting['id'], depth: number, hero?: Hero): string {
  const feed = id === 'thirsty_lamp' && o.id === 'steel' && hero ? lampFeed(hero) : null;
  if (feed) return `Your ${feed.worn.name} goes from +${feed.worn.level} to +${feed.worn.level + 1}.`;
  if (hero?.bargain && id === 'lender_back' && o.id === 'deeper') return BARGAINS[hero.bargain.id].deepUp;
  if (id === 'cage' && o.id === 'bars') return `${handful(depth)} gold.`;
  if (id === 'unpaid_table' && o.id === 'some') return `${handful(depth)} gold.`;
  if (id === 'unpaid_table' && o.id === 'all') return `${wholeTable(depth)} gold.`;
  return o.gives;
}

/** Why this hero can't give this answer, or null when they can. */
export function whyNot(id: PlacedMeeting['id'], option: string, hero: Hero, gold: number, depth: number): string | null {
  const oil = (n: number) => (torchFuel(hero) < n + 20 ? `Needs ${n} oil to spare` : null);
  const mind = (n: number) => (sanityOf(hero) <= n + 5 ? 'You could not bear it' : null);
  const coins = (n: number) => (gold < n ? `Needs ${n} gold` : null);
  const { weapon, armor } = hero.equipment;
  switch (`${id}:${option}`) {
    case 'chained_man:look': return oil(LOOK_OIL);
    case 'cold_camp:rest': return oil(CAMP_OIL);
    case 'cold_camp:bury': return oil(BURY_OIL);
    case 'cold_camp:search': return mind(CAMP_SANITY);
    case 'procession:walk': return mind(WALK_SANITY);
    case 'counting_engine:coin': return coins(engineFee(depth));
    case 'counting_engine:pour': return pourable(hero) ? null : 'You have no potion';
    case 'unpaid_table:leave_coin': return coins(10);
    case 'blind_whelp:feed': return food(hero) ? null : 'You have nothing it would eat';
    case 'still_place:weapon': return !weapon ? 'You hold no weapon' : weapon.level < 1 ? 'It needs a level to lose' : null;
    case 'still_place:armor': return !armor ? 'You wear no armour' : armor.level < 1 ? 'It needs a level to lose' : null;
    case 'collector:settle': return coins(collectorFee(depth));
    case 'collector:mind': return mind(30);
    case 'lender:edge': case 'lender:wick': case 'lender:voice': return hero.bargain ? 'You already owe them' : null;
    case 'lender_back:pay': return hero.bargain ? coins(releaseFee(depth)) : 'They have no business with you';
    case 'lender_back:bleed': return !hero.bargain ? 'They have no business with you' : hero.hp <= pct(hero, RELEASE_BLOOD) + 3 ? 'You would not live through it' : null;
    case 'lender_back:deeper': return hero.bargain ? null : 'They have no business with you';
    case 'thirsty_lamp:blood': return hero.hp <= pct(hero, LAMP_BLOOD) + 3 ? 'You would not live through it' : null;
    case 'thirsty_lamp:oil': return oil(LAMP_POUR);
    case 'thirsty_lamp:steel': return lampFeed(hero) ? null : 'You carry nothing it wants';
    case 'cage:feed': return food(hero) ? null : 'You have nothing it would eat';
    default: return null;
  }
}

const SUPPLIES = ['oil_flask', 'vigil_candle', 'smoke_bomb', 'trail_jerky', 'scroll_identify', 'stone_blink'];
const SCROLLS = ['scroll_magic_mapping', 'scroll_teleport', 'scroll_lullaby', 'scroll_earth_shatter', 'scroll_identify'];
const POTIONS = ['potion_haste', 'potion_shielding', 'potion_invisibility', 'potion_purification', 'potion_levitation'];
const ENCHANTS = ['blazing', 'chilling', 'venomous', 'shocking', 'lucky', 'vampiric'] as const;
const GLYPHS = ['brimstone', 'swiftness', 'thorns', 'viscosity', 'camouflage'] as const;

/** Answer the meeting beside this hero. False when it can't be answered that way, with nothing changed. */
export function answerMeeting(ctx: MeetingCtx, option: string, hero: Hero, heroName: string): boolean {
  const { floor, rng, threads } = ctx;
  const m = meetingBeside(floor, hero);
  const def = m && meetingDef(m.id);
  if (!m || !def || !def.options.some((o) => o.id === option)) return false;
  const depth = floor.depth;
  const no = whyNot(m.id, option, hero, ctx.gold?.() ?? 0, depth);
  if (no) {
    ctx.log(`${def.icon} ${no}.`, 'info');
    return false;
  }
  m.done = option;
  m.found = true;
  const you = heroName === 'You';
  const say = (text: string, tone: 'info' | 'positive' | 'loot' | 'danger' = 'info') => ctx.log(`${def.icon} ${you ? '' : `${heroName}: `}${text}`, tone);
  const give = (tpl: string, quantity = 1): Item => {
    const item = createItemFromTemplate(tpl, ctx.allocId(), { identified: true, quantity });
    floor.groundItems.push({ x: hero.x, y: hero.y, item });
    return item;
  };
  const oil = (n: number) => { hero.torchFuel = torchFuel(hero) - n; };
  const mind = (n: number) => { hero.sanity = Math.max(1, sanityOf(hero) - n); };
  const calm = (n: number) => restoreSanity(hero, n);
  const heal = (share: number) => {
    const got = Math.min(Math.round(hero.maxHp * share), hero.maxHp - hero.hp);
    if (got <= 0) return;
    hero.hp += got;
    ctx.events.emit({ type: 'heal', targetId: hero.id, amount: got, x: hero.x, y: hero.y });
  };
  const foe = (strong: boolean) => {
    const at = adjacentOpenTile(floor, m.x, m.y, ctx.occupiedSet());
    if (!at) return null;
    const e = createEnemyFromTemplate(RISEN[floor.region], ctx.allocId(), at.x, at.y, ctx.difficulty);
    if (strong) {
      e.name = 'The Collector';
      e.maxHp = e.hp = Math.round(e.maxHp * 1.6);
    }
    // it takes a moment to get up: the hero always has the first move
    e.aiState = 'investigating';
    e.alerted = true;
    e.targetX = hero.x;
    e.targetY = hero.y;
    ctx.addEnemy(e);
    ctx.events.emit({ type: 'enemy_alert', enemyId: e.id, state: 'alert', x: e.x, y: e.y });
    return e;
  };
  const showFloor = () => {
    for (const t of floor.tiles) if (t.type !== TileType.Void && t.type !== TileType.Wall && t.type !== TileType.DoorSecret && t.type !== TileType.TrapHidden) t.explored = true;
  };

  switch (`${m.id}:${option}`) {
    case 'chained_man:free':
      makeNoise(floor, m.x, m.y, 8, ctx.events);
      if (m.false) {
        say('The chain parts. So does the face. There was nobody in there, only something that had learned to ask.', 'danger');
        foe(false);
        give('scroll_upgrade');
        break;
      }
      say('The chain parts at the fourth blow. “I will remember this,” they say, quite seriously, and go, limping, down.', 'positive');
      break;
    case 'chained_man:look':
      oil(LOOK_OIL);
      if (m.false) {
        say('They flinch from the flame, and keep on flinching, and then there is only the chain. The pack was real.', 'positive');
        give(rng.pick(SUPPLIES));
      } else {
        const n = openSeams(floor);
        for (const w of floor.ways ?? []) noticeWay(ctx, w);
        say(`They blink, and weep a little, and it is only a person. They tell you every trick of this floor${n ? '' : ', though there is not much to tell'}. The key was in their own pack all along.`, 'positive');
      }
      break;
    case 'chained_man:rob':
      say('You take the pack. They watch you do it. “That is quite all right,” they say, and begin to write something in the dust.', 'loot');
      ctx.gainGold?.(25 + depth * 4);
      give(rng.pick(SUPPLIES));
      break;
    case 'cold_camp:rest':
      oil(CAMP_OIL);
      heal(0.25);
      calm(20);
      say('The wood was dry. It catches at once. For an hour there are four of you around a fire.', 'positive');
      break;
    case 'cold_camp:search':
      mind(CAMP_SANITY);
      for (const tpl of rng.shuffle([...SUPPLIES]).slice(0, 2)) give(tpl);
      say('You find what you need. One of them has your boots, the same make, worn on the same side.', 'loot');
      break;
    case 'cold_camp:bury':
      oil(BURY_OIL);
      calm(12);
      say('You close their eyes and read the names sewn in their collars aloud, once each. It seems the least anyone could do.', 'positive');
      break;
    case 'procession:aside':
      hero.torchStance = 'doused';
      calm(25);
      say('You put out the light. They go by close enough to touch. The last one nods to you, as one does to a neighbour.', 'positive');
      break;
    case 'procession:walk':
      mind(WALK_SANITY);
      showFloor();
      say('You walk with them to the wall and stop. They do not. But you know the way now, all of it, as you know your own stairs.', 'positive');
      break;
    case 'procession:name':
      if (threads.marks.includes('buried')) {
        say('You say one of the names from the cold camp. A figure steps out of the line and presses something into your hand, and it is warm.', 'loot');
        give('scroll_upgrade');
        calm(15);
      } else {
        mind(Math.min(12, Math.max(0, sanityOf(hero) - 6)));
        say('You call the first name you think of. They all turn round. It was not any of theirs, and one of them would have liked it to be.', 'danger');
        foe(false);
      }
      break;
    case 'counting_engine:coin':
      ctx.spendGold?.(engineFee(depth));
      say(`It swallows the coins one at a time, considers, and types. You are handed ${give(rng.pick(SCROLLS)).name}.`, 'loot');
      break;
    case 'counting_engine:pour': {
      const p = pourable(hero)!;
      const was = p.templateId;
      spendOne(hero, p);
      say(`It gargles, shudders, and fills a clean bottle: ${give(rng.pick(POTIONS.filter((t) => t !== was))).name}.`, 'loot');
      break;
    }
    case 'counting_engine:back': {
      makeNoise(floor, m.x, m.y, 12, ctx.events);
      const n = openSeams(floor);
      for (const w of floor.ways ?? []) noticeWay(ctx, w);
      say(`It shrieks as it unwinds. All over the floor things slide, click and give themselves up${n ? ` (${n})` : ''}. Everything with ears has heard it.`, 'danger');
      break;
    }
    case 'unpaid_table:some':
      ctx.gainGold?.(handful(depth));
      say('You take a little from each pile, and square them off again so it does not show.', 'loot');
      break;
    case 'unpaid_table:all':
      ctx.gainGold?.(wholeTable(depth));
      say('You sweep it all into your pack. Behind you a chair is pushed back, though nobody was sitting in it.', 'loot');
      break;
    case 'unpaid_table:leave_coin':
      ctx.spendGold?.(10);
      say('You lay your coin beside the seventh pile. It looks very small there. Something in the room breathes out.', 'positive');
      break;
    case 'blind_whelp:feed': {
      const f = food(hero)!;
      const name = f.name;
      spendOne(hero, f);
      say(`It takes the ${name.toLowerCase()} from your fingers with great care, eats it, and digs straight down through the floor. The hole closes up after it.`, 'positive');
      break;
    }
    case 'blind_whelp:follow': {
      const w = floor.ways?.find((q) => !q.open && !q.seen);
      const n = floor.tiles.filter((t) => t.type === TileType.DoorSecret).length;
      for (const t of floor.tiles) if (t.type === TileType.DoorSecret) { t.type = TileType.DoorClosed; t.explored = true; }
      if (w) noticeWay(ctx, w);
      say(w || n ? 'It trots off, stops at a wall, and scratches there until it is sure you have understood.' : 'It trots off in a wide circle, comes back, and sits down. There is nothing hidden here, and it seems sorry.', w || n ? 'positive' : 'info');
      break;
    }
    case 'blind_whelp:chase':
      ctx.gainGold?.(12 + depth * 3);
      give('vigil_candle');
      say('It goes, without a sound. The bright things were mostly buttons. Some were not.', 'loot');
      break;
    case 'still_place:weapon':
    case 'still_place:armor': {
      const w = option === 'weapon' ? hero.equipment.weapon! : hero.equipment.armor!;
      w.level -= 1;
      if (option === 'weapon') w.enchant = rng.pick(ENCHANTS.filter((e) => e !== w.enchant));
      else w.glyph = rng.pick(GLYPHS.filter((g) => g !== w.glyph));
      w.identified = true;
      ctx.recalc(hero);
      ctx.events.emit({ type: 'item_upgraded', itemId: w.id, itemName: w.name, level: w.level, kind: 'enchant', x: hero.x, y: hero.y });
      say(`You lay it down, and lift it out lighter. It is ${option === 'weapon' ? w.enchant : `a thing of ${w.glyph}`} now, and does not remember being anything else.`, 'positive');
      break;
    }
    case 'still_place:listen':
      calm(30);
      say('For a while you hear nothing at all, not even yourself. It is a great relief.', 'positive');
      break;
    case 'freed_man:meal':
      heal(0.3);
      calm(20);
      say('It is a bad stew and an excellent evening. When you wake the fire is out, and they have gone on ahead.', 'positive');
      break;
    case 'freed_man:map':
      showFloor();
      say('They draw it for you with a burnt stick, corridor by corridor, and wish you luck.', 'positive');
      break;
    case 'freed_man:knife':
      give('scroll_enchantment');
      say('“They searched me twice,” they say, pleased, and put it in your hand.', 'loot');
      break;
    case 'collector:settle':
      ctx.spendGold?.(collectorFee(depth));
      threads.marks = threads.marks.filter((k) => k !== 'robbed' && k !== 'greedy');
      calm(10);
      say('They count it, find it correct, and tear out the page. You are handed your half.', 'positive');
      break;
    case 'collector:mind':
      mind(30);
      threads.marks = threads.marks.filter((k) => k !== 'robbed' && k !== 'greedy');
      say('They touch one finger to your forehead, and write for some time. The page is torn out. Somebody used to sing to you; that is all you have left of it.', 'danger');
      break;
    case 'collector:refuse':
      say('You close the book on their hand. They look at it, and at you, and stand up, and go on standing up.', 'danger');
      foe(true);
      give('scroll_upgrade');
      break;
    case 'whelp_grown:dig': {
      openSeams(floor);
      for (const w of floor.ways ?? []) if (!w.open) { w.seen = true; w.answered = true; }
      give(rng.pick(POTIONS));
      say('It goes through the floor like water. You hear stone shifting, here and then there, and it comes back once to drop something at your feet.', 'positive');
      break;
    }
    case 'whelp_grown:stay':
      calm(40);
      say('You lean on it. It hums, somewhere far down. After a time you find you have been telling it things.', 'positive');
      break;
    case 'lender:edge': case 'lender:wick': case 'lender:voice':
      if (!isBargain(option)) break;
      hero.bargain = { id: option };
      say(`“Until I come back, then.” ${BARGAINS[option].icon} ${BARGAINS[option].name}: ${BARGAINS[option].up} ${BARGAINS[option].down}`, 'danger');
      break;
    case 'lender_back:pay':
    case 'lender_back:bleed':
      if (option === 'pay') ctx.spendGold?.(releaseFee(depth));
      else hero.hp -= pct(hero, RELEASE_BLOOD);
      hero.bargain = undefined;
      threads.marks = threads.marks.filter((k) => k !== 'bound');
      say('They fold it up small and put it away. You feel lighter, and slower, and entirely yourself.', 'positive');
      break;
    case 'lender_back:deeper': {
      const b = BARGAINS[hero.bargain!.id];
      hero.bargain = { id: b.id, deep: true };
      say(`They do not smile until you have turned away. ${b.icon} ${b.name}: ${b.deepUp} ${b.deepDown}`, 'danger');
      break;
    }
    case 'thirsty_lamp:blood':
      hero.hp -= pct(hero, LAMP_BLOOD);
      addFuel(hero, LAMP_OIL);
      say('It drinks without spilling. The bowl fills behind it, clear and golden, and you fill your lamp from that.', 'positive');
      break;
    case 'thirsty_lamp:oil':
      oil(LAMP_POUR);
      heal(0.25);
      say('It lights itself. The warmth goes in at your hands and does not stop at the wrists.', 'positive');
      break;
    case 'thirsty_lamp:steel': {
      const f = lampFeed(hero)!;
      hero.inventory = hero.inventory.filter((i) => i.id !== f.spare.id);
      f.worn.level += 1;
      ctx.recalc(hero);
      ctx.events.emit({ type: 'item_upgraded', itemId: f.worn.id, itemName: f.worn.name, level: f.worn.level, kind: 'upgrade', x: hero.x, y: hero.y });
      say(`The ${f.spare.name} goes soft as wax and is gone. Your ${f.worn.name} is +${f.worn.level}.`, 'positive');
      break;
    }
    case 'cage:open':
    case 'cage:feed': {
      if (option === 'feed') spendOne(hero, food(hero)!);
      const e = foe(false);
      if (e) {
        applyEliteAffix(e, 'vampiric');
        if (option === 'feed') e.hp = Math.round(e.maxHp * 0.6);
      }
      floor.groundItems.push({ x: m.x, y: m.y, item: rollChampionReward(depth, (a) => rng.pick(a as never[]), ctx.allocId()) });
      say(option === 'feed' ? 'It eats, and blinks at you, almost kindly. You draw the bolt. It is not that kind.' : 'You draw the bolt. It waits for the door to finish swinging, as if it had manners.', 'danger');
      break;
    }
    case 'cage:bars':
      ctx.gainGold?.(handful(depth));
      say('You work the silver loose, a strip at a time, with its breath on your fingers.', 'loot');
      break;
    case 'seventh_guest:parcel':
      give('scroll_enchantment');
      say('Heavy paper, good string. You keep the string.', 'loot');
      break;
    case 'seventh_guest:purse':
      ctx.gainGold?.(50 + depth * 8);
      say('It is exactly as heavy as you hoped.', 'loot');
      break;
  }
  // what was never a person can't come back to thank anybody
  if (!(m.id === 'chained_man' && option === 'free' && m.false)) remember(threads, m.id, option, depth, rng as SeededRNG);
  if (def.leaves) {
    const t = getTile(floor, m.x, m.y);
    if (t?.type === TileType.Statue) t.type = TileType.Floor;
  }
  ctx.events.emit({ type: 'meeting_answered', x: m.x, y: m.y, meeting: m.id, option });
  return true;
}

/** Inspect text. */
export function describeMeeting(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  const m = floor.meeting;
  const def = m?.found && m.x === x && m.y === y ? meetingDef(m.id) : undefined;
  return def ? { title: `${def.icon} ${def.name}`, detail: m!.done ? def.spent : def.line } : null;
}
