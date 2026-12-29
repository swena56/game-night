import { workingArtifact } from '../equipment';
import { addFuel, TORCH_MAX, torchFuel } from '../light';
import { isShieldFacing, isWarded } from '../ai';
import { frostBurst, igniteArea } from '../environment';
import type { EventBus } from '../events';
import { bresenhamLine, chebyshev, getTile, isPassable } from '../fov';
import { CHALK_TURNS, LAMP_TURNS, SALT_CHARGES, SALT_OIL, WARD_TURNS } from '../regionalItems';
import { placeFlare } from './delve';
import { burstExoticSeed, eatExoticSeed, useExoticArtifact } from './expansion';
import { restoreSanity, SANITY, sanityOf } from '../sanity';
import { applyStatus, hasStatus, removeStatus } from '../status';
import { briarBark } from '../capstones';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from '../types';

/**
 * Charged artifacts, seeds, passive trinkets and per-hit guards shared by the solo and co-op engines
 * (polish plan phase 5). Each function applies the effect and returns the log line; the caller spends the turn.
 */
export type Log = (text: string, tone: 'info' | 'positive' | 'danger' | 'combat') => void;

export function spendOne(hero: Hero, item: Item): void {
  if (item.quantity > 1) item.quantity -= 1;
  else hero.inventory = hero.inventory.filter((i) => i.id !== item.id);
}

/** Turns left on a ward between the hero and a target, or 0. Asked before a shot, so nothing is wasted on it. */
export function wardBetween(floor: DungeonFloor, x0: number, y0: number, x1: number, y1: number): number {
  for (const p of bresenhamLine(x0, y0, x1, y1).slice(1)) {
    const w = getTile(floor, p.x, p.y)?.ward ?? 0;
    if (w > 0) return w;
  }
  return 0;
}
export const wardRefusal = (turns: number) => `The stillglass stops that. Step past the ring, or wait ${turns} turn${turns === 1 ? '' : 's'}.`;

/** Activated artifacts. 'none' = not one of these, 'empty' = no charges (no turn spent), 'used' = done. */
export function useChargedArtifact(floor: DungeonFloor, hero: Hero, item: Item, events: EventBus, log: Log): 'none' | 'empty' | 'used' {
  const tpl = item.templateId;
  if (tpl === 'surveyors_chalk' || tpl === 'glassroot_lamp') {
    const chalk = tpl === 'surveyors_chalk';
    const { revealed } = placeFlare(floor, hero.x, hero.y, chalk ? CHALK_TURNS : LAMP_TURNS, events);
    if (chalk) floor.mapNotes = [...(floor.mapNotes ?? []).filter((n) => n.x !== hero.x || n.y !== hero.y), { x: hero.x, y: hero.y, label: 'Chalk mark' }];
    spendOne(hero, item);
    const seen = revealed ? ` It shows ${revealed} hidden thing${revealed === 1 ? '' : 's'}!` : '';
    log(chalk ? `✏️ You chalk a glowing mark on the floor.${seen}` : `💡 The Glassroot Lamp burns white at your feet.${seen}`, 'positive');
    return 'used';
  }
  if (tpl === 'vigil_candle') {
    const { revealed } = placeFlare(floor, hero.x, hero.y, SANITY.candleTurns, events);
    const candle = floor.flares?.find((f) => f.x === hero.x && f.y === hero.y);
    if (candle) candle.candle = true;
    spendOne(hero, item);
    log(`🕯️ You set a Vigil Candle down and it takes at once. For ${SANITY.candleTurns} turns nothing hollow will come near it.${revealed ? ` It shows ${revealed} hidden thing${revealed === 1 ? '' : 's'}!` : ''}`, 'positive');
    return 'used';
  }
  if (tpl === 'wick_cordial') {
    if (sanityOf(hero) >= SANITY.max && (hero.sanityWard ?? 0) > 0) {
      log('Your mind is as steady as the cordial can make it.', 'info');
      return 'empty';
    }
    const got = Math.round(restoreSanity(hero, SANITY.cordialRestore));
    hero.sanityWard = Math.max(hero.sanityWard ?? 0, SANITY.cordialWard);
    events.emit({ type: 'gesture', actorId: hero.id, kind: 'drink', x: hero.x, y: hero.y, color: item.color });
    spendOne(hero, item);
    log(`🫗 The cordial tastes of smoke and honey. Your thoughts line up again${got > 0 ? ` (+${got} sanity)` : ''}, and for ${SANITY.cordialWard} turns the dark weighs a quarter as much.`, 'positive');
    return 'used';
  }
  if (tpl === 'stillglass_ward') {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const c = dx || dy ? getTile(floor, hero.x + dx, hero.y + dy) : null;
      if (c && isPassable(c.type)) c.ward = WARD_TURNS;
    }
    spendOne(hero, item);
    log(`🔮 The air goes still around you: for ${WARD_TURNS} turns no shot, spell or throw crosses the ring. Not even yours.`, 'positive');
    return 'used';
  }
  if (tpl === 'lampblack_salt') {
    const sources = [...hero.inventory, hero.equipment.weapon].filter((i): i is Item => Boolean(i && (i.category === 'wand' || i.templateId === 'mages_staff') && i.templateId !== 'spirit_bow' && !i.templateId.startsWith('artifact_') && (i.charges ?? 0) > 0));
    const room = Math.floor((TORCH_MAX - torchFuel(hero)) / SALT_OIL);
    if (!sources.length || room < 1 || hero.singleLight) {
      log(!sources.length ? 'You have no wand charges for the salt to burn.' : hero.singleLight ? 'Nothing feeds this torch.' : 'Your torch has no room for more oil yet.', 'info');
      return 'empty';
    }
    let burnt = 0;
    while (burnt < Math.min(SALT_CHARGES, room)) {
      const top = sources.reduce((a, b) => ((b.charges ?? 0) > (a.charges ?? 0) ? b : a));
      if ((top.charges ?? 0) <= 0) break;
      top.charges = top.charges! - 1;
      burnt++;
    }
    addFuel(hero, burnt * SALT_OIL);
    spendOne(hero, item);
    log(`🔥 The salt eats ${burnt} wand charge${burnt === 1 ? '' : 's'} and spits light: +${burnt * SALT_OIL} oil.`, 'positive');
    return 'used';
  }
  if (tpl !== 'artifact_hourglass' && tpl !== 'artifact_bell' && tpl !== 'artifact_horn') return useExoticArtifact(floor, hero, item, events, log);
  if ((item.charges ?? 0) <= 0) {
    log(
      tpl === 'artifact_hourglass'
        ? 'Stillwater Hourglass has no sand left!'
        : tpl === 'artifact_bell'
          ? 'The Warding Bell is silent: wait for it to recharge.'
          : 'Hearth Horn is empty: wait for it to recharge.',
      'info'
    );
    return 'empty';
  }
  item.charges = (item.charges ?? 1) - 1;
  if (tpl === 'artifact_hourglass') {
    applyStatus(hero.statuses, 'haste', 5, 1, 'hourglass');
    hero.shield = Math.max(hero.shield, 8 + hero.level * 2);
    log('⏳ Time slows around you! Haste + Arcane Shield active.', 'positive');
  } else if (tpl === 'artifact_bell') {
    hero.shield = Math.max(hero.shield, 6 + hero.level * 2);
    const dazed = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 2);
    for (const e of dazed) applyStatus(e.statuses, 'paralysis', 2, 1, 'warding bell');
    events.emit({ type: 'explosion', x: hero.x, y: hero.y, radius: 2, color: '#93c5fd' });
    log(`🔔 The Warding Bell rings out: shielded${dazed.length ? `, and ${dazed.length} foe${dazed.length > 1 ? 's are' : ' is'} dazed` : ''}!`, 'positive');
  } else {
    // phase 2: the horn's ember feeds the torch (it fed the belly before the torch replaced hunger)
    addFuel(hero, 220);
    log('🔥 The Hearth Horn breathes a warm ember into your torch!', 'positive');
  }
  return 'used';
}

/** Eat a seed: its effect on the eater. */
export function eatSeed(floor: DungeonFloor, hero: Hero, templateId: string, events: EventBus, log: Log, frostTargets?: readonly Hero[]): void {
  if (eatExoticSeed(hero, templateId, log)) return;
  switch (templateId) {
    case 'seed_sungrass':
      applyStatus(hero.statuses, 'healing', 10, 2, 'sungrass');
      log('Sunmoss herbs mend your wounds.', 'positive');
      break;
    case 'seed_earthroot':
      applyStatus(hero.statuses, 'barkskin', 12, 4 + hero.level, 'earthroot');
      log('Thick earthen roots armor your skin!', 'positive');
      break;
    case 'seed_firebloom':
      igniteArea(floor, hero.x, hero.y, 1);
      log('Emberbud bursts into flames!', 'danger');
      break;
    case 'seed_icecap':
      frostBurst(floor, hero.x, hero.y, 1, hero, events, frostTargets);
      log('Frostcap erupts in freezing mist!', 'info');
      break;
    case 'seed_sorrowmoss':
      applyStatus(hero.statuses, 'poison', 4, 2, 'sorrowmoss');
      log('Mirewort coats you in venom!', 'danger');
      break;
    case 'seed_dreamleaf':
      for (const k of ['poison', 'bleeding', 'burning', 'weakness'] as const) removeStatus(hero.statuses, k);
      log('The Dusk Poppy calms your blood: poison, bleeding, burning and weakness fade.', 'positive');
      break;
    case 'seed_swiftthistle':
      applyStatus(hero.statuses, 'haste', 4, 1, 'windthistle');
      log('Windthistle quickens your step!', 'positive');
      break;
  }
  briarBark(hero, log);
}

/**
 * A thrown seed bursts where it lands (#2589 item 5). Returns the foes it touched (the caller wakes them), or null
 * when this seed has no burst and should just drop.
 */
export function burstSeed(floor: DungeonFloor, hero: Hero, templateId: string, x: number, y: number, events: EventBus, log: Log, frostTargets?: readonly Hero[]): Enemy[] | null {
  const near = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, x, y) <= 1);
  const names = (list: Enemy[]) => list.map((e) => e.name).join(', ');
  switch (templateId) {
    case 'seed_firebloom':
      igniteArea(floor, x, y, 1);
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#f97316' });
      log('The Emberbud bursts into flames where it lands!', 'combat');
      return near;
    case 'seed_icecap':
      frostBurst(floor, x, y, 1, hero, events, frostTargets);
      log('The Frostcap erupts in freezing mist!', 'combat');
      return near;
    case 'seed_sorrowmoss':
      for (const e of near) applyStatus(e.statuses, 'poison', 6, 2 + Math.floor(floor.depth / 5), 'mirewort');
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#4ade80' });
      log(`Mirewort spores coat ${near.length ? names(near) : 'the floor'} in venom!`, 'combat');
      return near;
    case 'seed_earthroot':
      for (const e of near) applyStatus(e.statuses, 'rooted', 4, 1, 'earthroot');
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#a16207' });
      log(`Stonetuber roots burst up${near.length ? `, snaring ${names(near)}` : ''}!`, 'combat');
      return near;
    case 'seed_dreamleaf': {
      const sleepers = near.filter((e) => !e.isBoss);
      for (const e of sleepers) e.aiState = 'sleeping';
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#c084fc' });
      log(`Dusk Poppy pollen drifts down${near.length ? `: ${names(sleepers) || 'nothing'} falls asleep` : ''}.`, 'combat');
      // sleepers stay asleep: only the rest wake
      return near.filter((e) => e.isBoss);
    }
    case 'seed_swiftthistle':
      for (const e of near) applyStatus(e.statuses, 'crippled', 5, 1, 'windthistle');
      events.emit({ type: 'explosion', x, y, radius: 1, color: '#5eead4' });
      log(`Windthistle burrs tangle${near.length ? ` ${names(near)}` : ' the floor'}!`, 'combat');
      return near;
  }
  return burstExoticSeed(floor, templateId, x, y, events, log);
}

/** Second Wind talent: once per floor, a heal on dropping below a quarter. */
export function trySecondWind(hero: Hero, depth: number, events: EventBus, log: Log): void {
  const rank = hero.talents['second_wind'] ?? 0;
  if (rank <= 0 || hero.hp <= 0 || hero.hp >= hero.maxHp * 0.25 || hero.secondWindFloor === depth) return;
  hero.secondWindFloor = depth;
  const heal = Math.max(1, Math.round(hero.maxHp * 0.12 * rank));
  hero.hp = Math.min(hero.maxHp, hero.hp + heal);
  events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
  log(`💨 Second Wind! Steadying, +${heal} HP.`, 'positive');
}

/** Forager talent: gold piles are bigger. */
export function foragedGold(hero: Hero, quantity: number): number {
  const rank = hero.talents['forager'] ?? 0;
  return rank > 0 ? Math.round(quantity * (1 + 0.15 * rank)) : quantity;
}

export function hasLantern(hero: Hero): boolean {
  return Boolean(workingArtifact(hero, 'artifact_lantern'));
}

/** Pilgrim's Lantern: spot hidden traps within 2 tiles. */
export function lanternSweep(floor: DungeonFloor, hero: Hero, log: Log): void {
  if (!hasLantern(hero)) return;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const c = getTile(floor, hero.x + dx, hero.y + dy);
      if (c && c.type === TileType.TrapHidden) {
        c.type = TileType.TrapRevealed;
        c.explored = true;
        log("🏮 Your Pilgrim's Lantern picks out a hidden trap!", 'info');
      }
    }
  }
}

/** Shielded status mirrors the shield pool, so the HUD shows when damage is being absorbed. */
export function syncShieldStatus(hero: Hero): void {
  if (hero.shield > 0 && !hasStatus(hero.statuses, 'shielding')) applyStatus(hero.statuses, 'shielding', 9999, 1, 'shield');
  else if (hero.shield <= 0 && hasStatus(hero.statuses, 'shielding')) removeStatus(hero.statuses, 'shielding');
}

/**
 * A hero's direct hit on a foe: a Brimstone Warden's aura halves it, and a Gaol Bulwark's tower shield keeps only
 * 20% from the 3 tiles it faces (#2585 item 3).
 */
export function guardedHit(floor: DungeonFloor, enemy: Enemy, fromX: number, fromY: number, amount: number, log: Log): number {
  if (amount > 0 && isWarded(floor, enemy)) {
    const halved = Math.max(1, Math.floor(amount / 2));
    log(`🔥 A Brimstone Warden's aura halves the blow on ${enemy.name} (${amount} → ${halved}).`, 'info');
    amount = halved;
  }
  if (amount <= 0 || !isShieldFacing(enemy, fromX, fromY)) return amount;
  const kept = Math.max(0, Math.floor(amount * 0.2));
  log(`🛡️ ${enemy.name}'s tower shield blocks ${amount - kept} damage. Step around it!`, 'info');
  return kept;
}
