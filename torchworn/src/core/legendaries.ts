/**
 * Legendary artifacts (content expansion, section 4): the rules. Pure functions the shared combat, light and hunger
 * code and both engines call, so solo and co-op agree. Definitions live in legendaryData.ts.
 *
 * Limits that keep them honest:
 *  - one of each per run (boss trophies drop once; each region has one chamber artifact)
 *  - Emberwake: at most 120 oil per floor from kills
 *  - Governor: once per floor
 *  - Prism: the split bolt never splits again (no chains)
 *  - Mirrorcloth: a turned-back bolt is never turned back again (the caster has no mantle)
 *  - Competitive matches ignore every legendary (their tuning is fixed): callers pass `pvp`.
 */
import { workingArtifact } from './equipment';
import { LEGENDARY_BY_ID, LEGENDARY_DEFS, type LegendaryDef, type LegendaryId } from './legendaryData';
import { FOUND_ITEM_BY_ID } from './regionalItems';
import type { DungeonFloor, Enemy, Hero, Item } from './types';

type Carrier = Parameters<typeof workingArtifact>[0];

/** Is this artifact at work: worn, or in a match carried (equipment.ts)? */
export function hasArtifact(hero: Carrier, id: LegendaryId): boolean {
  return Boolean(workingArtifact(hero, id));
}

export function isLegendaryArtifact(templateId: string): boolean {
  return LEGENDARY_BY_ID.has(templateId);
}

export function legendaryDef(templateId: string): LegendaryDef | undefined {
  return LEGENDARY_BY_ID.get(templateId);
}

/** Per-floor artifact state, reset when the hero is on a new floor. */
function floorState(hero: Hero, depth: number): NonNullable<Hero['artifactState']> {
  if (!hero.artifactState || hero.artifactState.depth !== depth) hero.artifactState = { depth, oil: 0, ward: false };
  return hero.artifactState;
}

// ---------------------------------------------------------------------------------------------------------------
// Torch, hunger, healing, movement, armor
// ---------------------------------------------------------------------------------------------------------------

export const EMBERWAKE_OIL = 12;
export const EMBERWAKE_CAP = 120;

export function artifactBurnMult(hero: Carrier): number {
  return hasArtifact(hero, 'artifact_emberwake') ? 1.15 : 1;
}

export function artifactHungerMult(hero: Carrier): number {
  return hasArtifact(hero, 'artifact_ascetic') ? 0.6 : 1;
}

export function artifactHealMult(hero: Carrier): number {
  return hasArtifact(hero, 'artifact_ascetic') ? 0.75 : 1;
}

export function artifactSpeedMult(hero: Carrier): number {
  return hasArtifact(hero, 'artifact_governor') ? 0.92 : 1;
}

/** Armor added (negative: lost) to both ends of the hero's armor roll. */
export function artifactArmor(hero: Carrier): number {
  // Turnkey Buckler (regionalItems.ts): a cell lock plate on the forearm
  return (hasArtifact(hero, 'artifact_stormglass') ? -1 : 0) + (hasArtifact(hero, 'artifact_brinkdancer') ? -1 : 0) + (hasFound(hero, 'artifact_turnkey_buckler') ? 1 : 0);
}

/** How much further a Bright torch gives the hero away. */
export function artifactNoticeBonus(hero: Carrier, stance: string): number {
  return (hasArtifact(hero, 'artifact_mirrorcloth') && stance === 'bright' ? 1 : 0) + (hasFound(hero, 'artifact_turnkey_buckler') ? 1 : 0);
}

/** Is a found object (regionalItems.ts) at work? */
export function hasFound(hero: Carrier, templateId: string): boolean {
  return Boolean(workingArtifact(hero, templateId));
}

/** Porcelain Insulator: takes this jolt and cracks (the cracked one stays in the pack). True when it did. */
export function insulatorTakes(hero: Carrier): boolean {
  const it = hero?.inventory?.find((i) => i.templateId === 'artifact_porcelain_insulator');
  const cracked = FOUND_ITEM_BY_ID.get('artifact_cracked_insulator');
  if (!it || !cracked) return false;
  Object.assign(it, { templateId: cracked.id, name: cracked.name, description: cracked.description, value: cracked.value, color: cracked.color });
  return true;
}

export const EMBERBOX_RELIGHT = 150;

/**
 * Pilgrim's Ember Box: called when the torch is about to gutter. Spends the ember and returns the oil to relight to,
 * or 0 when there is no ember.
 */
export function emberBoxRelight(hero: Carrier): number {
  const box = workingArtifact(hero, 'artifact_emberbox');
  if (!box || (box.charges ?? 0) <= 0) return 0;
  box.charges = 0;
  box.chargeAccum = 0;
  return EMBERBOX_RELIGHT;
}

/** Turns per charge for a recharging artifact (the engines' recharge loop), or undefined for anything else. */
export function artifactRechargeTurns(templateId: string): number | undefined {
  return LEGENDARY_BY_ID.get(templateId)?.charges?.turnsPerCharge;
}

/** Wand recharge speed multiplier (Auric's Prism). */
export function artifactWandRechargeMult(hero: Carrier, item: Pick<Item, 'category'>): number {
  return item.category === 'wand' && hasArtifact(hero, 'artifact_prism') ? 0.75 : 1;
}

// ---------------------------------------------------------------------------------------------------------------
// Combat
// ---------------------------------------------------------------------------------------------------------------

/**
 * Damage multiplier on the hero's blows. `dist`: tiles from the hero to the target. `adjacentFoes`: hostile foes
 * standing next to the hero.
 */
export function artifactDamageMult(hero: Carrier, stance: string, dist: number, adjacentFoes: number): number {
  let m = 1;
  if (hasArtifact(hero, 'artifact_gloamreaver')) {
    const dark = dist >= 3 || stance === 'low' || stance === 'doused';
    m *= dark ? 1.35 : 0.9;
  }
  if (hasArtifact(hero, 'artifact_brinkdancer')) m *= 1 + 0.12 * Math.min(3, Math.max(0, adjacentFoes - 1));
  return m;
}

/** Hostile, living foes next to (x, y). */
export function adjacentHostiles(floor: DungeonFloor | undefined, x: number, y: number): number {
  if (!floor) return 0;
  let n = 0;
  for (const e of floor.enemies) if (e.hp > 0 && !e.isAlly && Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) === 1) n++;
  return n;
}

/** Stormglass Phial: does this hero's melee hit jolt the pool they stand in? */
export function stormglassJolts(hero: Carrier & { x: number; y: number }, floor: DungeonFloor | undefined, waterType: number): boolean {
  if (!floor || !hasArtifact(hero, 'artifact_stormglass')) return false;
  return floor.tiles[hero.y * floor.width + hero.x]?.type === waterType;
}

/** Stormglass Phial: charged water passes this hero by. */
export function shockImmune(hero: Carrier): boolean {
  return hasArtifact(hero, 'artifact_stormglass');
}

/**
 * Colossus Governor: a blow of `dmg` against a hero at `hp`. Returns the damage to apply and whether the ward fired
 * (the caller adds the shielding). Once per floor.
 */
export function governorWard(hero: Hero, dmg: number, depth: number): { dmg: number; fired: boolean } {
  if (dmg <= 0 || !hasArtifact(hero, 'artifact_governor')) return { dmg, fired: false };
  if (hero.hp - dmg >= hero.maxHp * 0.25) return { dmg, fired: false };
  const st = floorState(hero, depth);
  if (st.ward) return { dmg, fired: false };
  st.ward = true;
  return { dmg: Math.ceil(dmg / 2), fired: true };
}

/** Emberwake Lantern: oil a kill feeds the torch, within the per-floor cap (and records it). */
export function emberwakeOil(hero: Hero, depth: number): number {
  if (!hasArtifact(hero, 'artifact_emberwake')) return 0;
  const st = floorState(hero, depth);
  const oil = Math.max(0, Math.min(EMBERWAKE_OIL, EMBERWAKE_CAP - st.oil));
  st.oil += oil;
  return oil;
}

/** Auric's Prism: the foe a split bolt leaps to (nearest hostile within 3 of the target, never the target itself). */
export function prismSplitTarget(floor: DungeonFloor, target: Enemy): Enemy | undefined {
  let best: Enemy | undefined;
  let bestD = Infinity;
  for (const e of floor.enemies) {
    if (e.id === target.id || e.hp <= 0 || e.isAlly) continue;
    const d = Math.max(Math.abs(e.x - target.x), Math.abs(e.y - target.y));
    if (d <= 3 && (d < bestD || (d === bestD && best && e.id < best.id))) {
      best = e;
      bestD = d;
    }
  }
  return best;
}

/** Projectile styles that count as magic (Mirrorcloth turns these back). */
export const MAGIC_BOLT_STYLES: ReadonlySet<string> = new Set(['magic', 'lightning', 'corruption', 'fire', 'frost']);

/** Mirrorcloth Mantle: is this bolt turned back? `roll` is a 0..1 draw from the caller's seeded RNG. */
export function mirrorclothReflects(hero: Carrier, style: string, roll: number): boolean {
  return hasArtifact(hero, 'artifact_mirrorcloth') && MAGIC_BOLT_STYLES.has(style) && roll < 0.25;
}

// ---------------------------------------------------------------------------------------------------------------
// Where they come from
// ---------------------------------------------------------------------------------------------------------------

/** The trophy a region guardian drops (if any). */
export function bossTrophy(kind: string): LegendaryId | undefined {
  return LEGENDARY_DEFS.find((d) => 'boss' in d.source && d.source.boss === kind)?.id;
}

/** The legendary hidden in a region's chamber. */
export function chamberLegendary(region: string): LegendaryId | undefined {
  return LEGENDARY_DEFS.find((d) => 'chamber' in d.source && d.source.chamber === region)?.id;
}

/** Make a legendary item (rarity fixed at Legendary, charged if it charges). */
export function makeLegendary(id: LegendaryId, itemId: string, create: (tpl: string, id: string) => Item): Item {
  const item = create(id, itemId);
  item.rarity = 'legendary';
  item.identified = true;
  if (item.maxCharges) item.charges = item.maxCharges;
  return item;
}
