/**
 * Preparations: a free choice made on the threshold, shared by solo and co-op.
 *
 *  - #2603 antechamber: on arriving at a boss floor, one of heal / charges / ward.
 *  - #2604 region: on the first floor of each new region, one of two ways to ready yourself for the region ahead.
 *
 * The offer sits on the hero, so it is saved, and each co-op hero answers their own. Every effect here is permanent
 * or a one-off gift; nothing is written to a stat that recalcHeroDerived works out again.
 */
import { BOSS_ANTECHAMBER_CHOICES, REGION_PREP_CHOICES, type BossAntechamberChoice, type RegionPrepChoice } from '../combatTactics';
import { createItemFromTemplate, getRegionForDepth } from '../content';
import { isBossDepth } from '../dungeon';
import { addFuel, TORCH_MAX, torchFuel } from '../light';
import { TileType, type DungeonFloor, type Hero, type Item, type LogEntry, type RegionId } from '../types';

export type PrepRegion = Exclude<RegionId, 'sewers'>;

export interface PrepOffer {
  kind: 'antechamber' | 'region' | 'torch';
  depth: number;
  region?: PrepRegion;
}

export interface PrepOption {
  id: string;
  icon: string;
  label: string;
  summary: string;
}

export interface PrepCtx {
  floor: DungeonFloor;
  hero: Hero;
  allocId: () => string;
  giveItem: (item: Item) => void;
  log: (text: string, tone: LogEntry['tone']) => void;
}

const ICONS: Record<string, string> = { heal: '🩹', charges: '⚡', ward: '🛡️', traversal: '🧭', defense: '⛨', wide: '🔆', long: '🕯️' };

/** The offer a hero gets on first reaching `depth`, if any. Endless depths offer none. */
export function prepOfferFor(depth: number, maxDepth: number): PrepOffer | null {
  if (depth <= 1 || depth > Math.min(25, maxDepth)) return null;
  if (isBossDepth(depth, maxDepth)) return { kind: 'antechamber', depth };
  if (getRegionForDepth(depth) !== getRegionForDepth(depth - 1)) return { kind: 'region', depth, region: getRegionForDepth(depth) as PrepRegion };
  return null;
}

/** Floors to finish with the torch alight before it can be improved. */
export const TORCH_CRAFT_FLOORS = 6;

const TORCH_OPTIONS: Record<'wide' | 'long', { label: string; summary: string }> = {
  wide: { label: 'Polished Reflector', summary: 'Your torch lights one tile farther.' },
  long: { label: 'Trimmed Wick', summary: 'Your torch burns a fifth less oil.' },
};

/**
 * Everything that happens to a hero on first reaching a floor: tied-up pack slots come free, a torch kept alight
 * earns its improvement, and a preparation may be offered. Not for matches or practice.
 */
export function onNewDepth(hero: Hero, depth: number, maxDepth: number, log: PrepCtx['log']): void {
  if (hero.packDebt && --hero.packDebt.floors <= 0) {
    hero.packDebt = undefined;
    log('📜 Your debt is paid: the tied-up pack slots are yours again.', 'positive');
  }
  const craft = (hero.torchCraft ??= { floors: 0 });
  if (torchFuel(hero) > 0) craft.floors++;
  hero.prepOffer = prepOfferFor(depth, maxDepth) ?? (!craft.pick && craft.floors >= TORCH_CRAFT_FLOORS ? { kind: 'torch', depth } : undefined);
}

export function prepOptions(offer: PrepOffer): PrepOption[] {
  const defs: Record<string, { label: string; summary: string }> =
    offer.kind === 'torch' ? TORCH_OPTIONS : offer.kind === 'antechamber' ? BOSS_ANTECHAMBER_CHOICES : REGION_PREP_CHOICES[offer.region!];
  return Object.entries(defs).map(([id, d]) => ({ id, icon: ICONS[id] ?? '✦', ...d }));
}

function addCharges(hero: Hero, n: number): void {
  hero.weaponCharges = Math.min(hero.maxWeaponCharges, hero.weaponCharges + n);
  for (const it of [hero.equipment.weapon, ...hero.inventory]) {
    if (it?.maxCharges) it.charges = Math.min(it.maxCharges, (it.charges ?? 0) + n);
  }
}

function addMaxHp(hero: Hero, n: number): void {
  hero.maxHp += n;
  hero.hp += n;
}

/** Take the offer. `choice` '' turns it down. Returns false (and keeps the offer) for a choice that isn't on it. */
export function takePrep(ctx: PrepCtx, choice: string): boolean {
  const { hero, floor } = ctx;
  const offer = hero.prepOffer;
  if (!offer) return false;
  const option = prepOptions(offer).find((o) => o.id === choice);
  if (choice && !option) return false;
  hero.prepOffer = undefined;
  if (!option) return true;

  if (offer.kind === 'antechamber') {
    const c = choice as BossAntechamberChoice;
    if (c === 'heal') hero.hp = Math.min(hero.maxHp, hero.hp + Math.max(4, Math.round(hero.maxHp * 0.35)));
    else if (c === 'charges') addCharges(hero, 2);
    else hero.shield += 12;
  } else if (offer.kind === 'torch') {
    hero.torchCraft = { floors: hero.torchCraft?.floors ?? 0, pick: choice as 'wide' | 'long' };
  } else {
    const c = choice as RegionPrepChoice;
    hero.regionPrepBonus = { region: offer.region!, choice: c };
    const gift = (tpl: string) => ctx.giveItem(createItemFromTemplate(tpl, ctx.allocId(), { identified: true }));
    if (c === 'traversal') {
      if (offer.region === 'prison') {
        addFuel(hero, 30);
        for (const t of floor.tiles) if (t.type === TileType.TrapHidden) t.type = TileType.TrapRevealed;
      } else if (offer.region === 'caves') addFuel(hero, 70);
      else if (offer.region === 'metropolis') {
        addFuel(hero, 30);
        addCharges(hero, 1);
      } else {
        addFuel(hero, 30);
        gift('potion_levitation');
      }
    } else if (offer.region === 'prison') {
      addMaxHp(hero, 4);
      hero.shield += 8;
    } else if (offer.region === 'caves') {
      addMaxHp(hero, 4);
      gift('potion_purification');
    } else if (offer.region === 'metropolis') {
      addMaxHp(hero, 5);
      hero.shield += 8;
    } else {
      addMaxHp(hero, 8);
    }
  }
  ctx.log(`${option.icon} ${option.label}: ${option.summary}`, 'positive');
  return true;
}

/** What a bot takes: patch up when hurt before a boss, else shielding; the sturdier way into a region. */
export function botPrepPick(hero: Hero): string {
  if (hero.prepOffer?.kind === 'torch') return 'long';
  if (hero.prepOffer?.kind === 'antechamber') return hero.hp < hero.maxHp * 0.7 ? 'heal' : 'ward';
  return torchFuel(hero) < TORCH_MAX * 0.3 ? 'traversal' : 'defense';
}
