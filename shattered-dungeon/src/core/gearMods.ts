/**
 * What worn gear adds up to. Every rule that gear can change asks here (`gearStat`), so solo, co-op, the bots and the
 * inventory agree, and no rule tests for a property by name.
 *
 * Stacking, in full:
 *   - weapon, armor and ring count; what is in the pack does not
 *   - the same property worn twice counts once
 *   - different properties multiply (damage, evasion, ...) or add (critical chance, healing, ...)
 *   - then LIMITS holds the total, whatever was stacked
 *
 * No random draws and no state: the triggered half, with its rests, costs and limits, is actions/gear.ts.
 * Competitive matches pass `classic` and only see the properties (and numbers) they have always had.
 */
import { AFFIX_BY_ID, pactOf, type AddStat, type AffixDef, type GearCond, type GearStat, type GearTheme, type StatMod } from './affixData';
import { INNATES } from './expansionItems';
import { chebyshev, getTile, isSolid } from './fov';
import { bargainStats } from './bargains';
import { illuminationAt, LIGHT_BANDS } from './illumination';
import { sanityOf } from './sanity';
import { LIGHT_SHY } from './variety';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from './types';

type Wearer = Pick<Hero, 'equipment'>;

/** The least and most all worn gear together can do to each number. */
export const LIMITS: Record<GearStat, readonly [number, number]> = {
  damage: [0.6, 2],
  accuracy: [0.6, 1.5],
  dodge: [0.6, 1.6],
  taken: [0.55, 1.5],
  speed: [0.7, 1.3],
  spell: [0.6, 1.6],
  burn: [0.6, 2],
  oilGain: [0.5, 1.5],
  hazard: [0.4, 2],
  sanityLoss: [0.4, 2],
  sanityGain: [0.3, 1.5],
  hollow: [0.5, 2.5],
  mend: [0.5, 1.5],
  crit: [0, 0.45],
  critBonus: [0, 0.5],
  life: [0, 0.2],
  phase: [0, 0.2],
  thorns: [0, 6],
  flatTaken: [-3, 3],
  noise: [-3, 5],
  notice: [-2, 3],
  deathward: [0, 1],
  unbound: [0, 1],
};
const ADDED: ReadonlySet<GearStat> = new Set<AddStat>(['crit', 'critBonus', 'life', 'phase', 'thorns', 'flatTaken', 'noise', 'notice', 'deathward', 'unbound']);

/** A critical hit's damage before anything raises it. */
export const CRIT_MULT = 1.5;
/** Armor at which a foe counts as armored. */
export const ARMORED_DR = 3;
/** How close open flame must be to count as near. */
export const FLAME_REACH = 2;

/** What the caller knows about the moment. Anything left out makes the conditions that need it false. */
export interface GearMoment {
  floor?: DungeonFloor;
  foe?: Pick<Enemy, 'hp' | 'maxHp' | 'statuses'> & Partial<Pick<Enemy, 'id' | 'isElite' | 'isBoss' | 'dr' | 'shield' | 'x' | 'y' | 'kind' | 'windup' | 'pumpedUp'>>;
  surprise?: boolean;
  /** A charged smash, or a blow from an elite or boss. */
  heavyBlow?: boolean;
  fromAfar?: boolean;
  classic?: boolean;
}

/** Is the hero standing in real light, in darkness, or in between? Logical light only. */
export function lightAt(floor: DungeonFloor, hero: Hero): 'lit' | 'dark' | 'between' {
  const i = LIGHT_BANDS.indexOf(illuminationAt(floor, hero.x, hero.y, { hero }).band);
  return i >= LIGHT_BANDS.indexOf('steady') ? 'lit' : i <= LIGHT_BANDS.indexOf('dim') ? 'dark' : 'between';
}

/** Open flame close by: burning ground, lava, a brazier, a hearth, or a foe on fire. */
export function flameNear(floor: DungeonFloor, at: { x: number; y: number }): boolean {
  for (let y = at.y - FLAME_REACH; y <= at.y + FLAME_REACH; y++) {
    for (let x = at.x - FLAME_REACH; x <= at.x + FLAME_REACH; x++) {
      const c = getTile(floor, x, y);
      if (c && (c.fire > 0 || c.type === TileType.Lava || c.type === TileType.Brazier)) return true;
    }
  }
  return (floor.campfires ?? []).some((f) => chebyshev(f.x, f.y, at.x, at.y) <= FLAME_REACH)
    || floor.enemies.some((e) => e.hp > 0 && chebyshev(e.x, e.y, at.x, at.y) <= FLAME_REACH && e.statuses.some((s) => s.kind === 'burning'));
}

/** How many worn pieces are cursed or carry a pact. */
export function cursesWorn(hero: Wearer): number {
  return [hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring].filter((i) => i && (i.cursed || pactOf(i))).length;
}

/** Can this worn piece come off? A curse holds it, unless other gear says otherwise. */
export function heldByCurse(hero: Hero, item: Item | null | undefined): boolean {
  return Boolean(item?.cursed) && gearStat(hero, 'unbound') <= 0;
}

/** The properties at work: worn, each counted once. */
export function wornAffixes(hero: Wearer, classic = false): AffixDef[] {
  const out: AffixDef[] = [];
  for (const it of [hero.equipment?.weapon, hero.equipment?.armor, hero.equipment?.ring]) {
    // what the pattern itself does (expansionItems.ts); matches have never seen those
    const own = it && !classic ? INNATES.get(it.templateId) : undefined;
    if (own) out.push(own);
    for (const id of it?.affixes ?? []) {
      const d = AFFIX_BY_ID.get(id);
      if (d && (!classic || d.classic) && !out.includes(d)) out.push(d);
    }
  }
  return out;
}

export function condHolds(c: GearCond | undefined, hero: Hero, m: GearMoment): boolean {
  if (!c) return true;
  if (c.sanityBelow !== undefined && sanityOf(hero) >= c.sanityBelow) return false;
  if (c.sanityFrom !== undefined && sanityOf(hero) < c.sanityFrom) return false;
  if (c.hpBelow !== undefined && hero.hp >= hero.maxHp * c.hpBelow) return false;
  if (c.charged && !(hero.gear?.charged ?? 0)) return false;
  if (c.fervor && !(hero.gear?.fervor ?? 0)) return false;
  if (c.cursesWorn !== undefined && cursesWorn(hero) < c.cursesWorn) return false;
  if (c.shielded && !(hero.shield > 0)) return false;
  if (c.surprise && !m.surprise) return false;
  if (c.heavyBlow && !m.heavyBlow) return false;
  if (c.fromAfar && !m.fromAfar) return false;
  const foe = m.foe;
  if (c.upClose && !(foe && !m.fromAfar)) return false;
  if (c.foeAccursed && !(foe && (foe.isElite || (foe.kind && LIGHT_SHY.has(foe.kind))))) return false;
  if (c.foeHpBelow !== undefined && !(foe && foe.hp < foe.maxHp * c.foeHpBelow)) return false;
  if (c.foeBig && !(foe && (foe.isElite || foe.isBoss))) return false;
  if (c.foeArmored && !(foe && ((foe.dr ?? 0) >= ARMORED_DR || (foe.shield ?? 0) > 0 || foe.statuses.some((s) => s.kind === 'barkskin')))) return false;
  if (c.foeStatus && !foe?.statuses.some((s) => c.foeStatus!.includes(s.kind))) return false;
  if (c.foeWindup && !(foe && (foe.windup || (foe.pumpedUp ?? 0) > 0))) return false;
  if (c.foeAlone && !foeAlone(m)) return false;
  if (c.foeInWater && !inWater(m)) return false;
  if (c.foeWetOrChilled && !(inWater(m) || foe?.statuses.some((s) => s.kind === 'slow'))) return false;
  if (c.heroInWater && !(m.floor && getTile(m.floor, hero.x, hero.y)?.type === TileType.Water)) return false;
  if (c.byWall && !(m.floor && besideWall(m.floor, hero))) return false;
  if (c.crowded && !(m.floor && foesBeside(m.floor, hero) >= 2)) return false;
  // last, as these are the ones that take any working out
  if (c.nearFire && !(m.floor && flameNear(m.floor, hero))) return false;
  if (c.light && !(m.floor && lightAt(m.floor, hero) === c.light)) return false;
  return true;
}

function inWater(m: GearMoment): boolean {
  return Boolean(m.floor && m.foe?.x !== undefined && m.foe.y !== undefined && getTile(m.floor, m.foe.x, m.foe.y)?.type === TileType.Water);
}

function besideWall(floor: DungeonFloor, hero: Hero): boolean {
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
    const c = getTile(floor, hero.x + dx, hero.y + dy);
    return !c || isSolid(c.type);
  });
}

function foesBeside(floor: DungeonFloor, hero: Hero): number {
  let n = 0;
  for (const e of floor.enemies) if (e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 1) n++;
  return n;
}

function foeAlone(m: GearMoment): boolean {
  const f = m.foe;
  if (!m.floor || f?.x === undefined || f.y === undefined) return false;
  return !m.floor.enemies.some((e) => e !== f && e.id !== f.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, f.x!, f.y!) <= 2);
}

/** Level of the worn item a pattern's own property belongs to; curses and wear never push it below 0. */
function innateLevel(hero: Wearer, d: AffixDef): number {
  const worn = [hero.equipment?.weapon, hero.equipment?.armor, hero.equipment?.ring].find((i) => i && INNATES.get(i.templateId) === d);
  return Math.max(0, worn?.level ?? 0);
}

function statsOf(d: AffixDef, classic?: boolean): readonly StatMod[] {
  return (classic && typeof d.classic === 'object' ? d.classic.stats : d.stats) ?? [];
}

/** What worn gear, and a bargain if there is one, does to one number: a multiplier (1 = nothing) or an amount to add (0 = nothing), within LIMITS. */
export function gearStat(hero: Hero, stat: GearStat, m: GearMoment = {}): number {
  const add = ADDED.has(stat);
  let v = add ? 0 : 1;
  let any = false;
  for (const d of wornAffixes(hero, m.classic)) {
    for (const s of statsOf(d, m.classic)) {
      if (s.stat !== stat || !condHolds(s.when, hero, m)) continue;
      const n = s.perLevel ? s.n + s.perLevel * innateLevel(hero, d) : s.n;
      v = add ? v + n : v * n;
      any = true;
    }
  }
  if (!m.classic) for (const s of bargainStats(hero)) if (s.stat === stat) { v = add ? v + s.n : v * s.n; any = true; }
  if (!any) return v;
  return Math.max(LIMITS[stat][0], Math.min(LIMITS[stat][1], v));
}

// ---------------------------------------------------------------------------------------------------------------
// For the player: is it working now, and where is this gear heading?
// ---------------------------------------------------------------------------------------------------------------

/** always: no condition. on/off: depends on the hero, judged now. moment: depends on the foe or the blow. */
export type AffixState = 'always' | 'on' | 'off' | 'moment';

const FOE_KEYS: readonly (keyof GearCond)[] = ['foeHpBelow', 'foeBig', 'foeStatus', 'foeArmored', 'foeInWater', 'foeWetOrChilled', 'foeWindup', 'foeAlone', 'surprise', 'heavyBlow', 'fromAfar', 'upClose', 'foeAccursed'];

/** Is this property at work where the hero stands? */
export function affixState(d: AffixDef, hero: Hero, floor?: DungeonFloor): AffixState {
  const mine: GearCond[] = [];
  let needsMoment = Boolean(d.triggers?.length);
  // the condition the power needs, not one that only sets when its price is paid
  for (const s of d.stats ?? []) {
    if (!s.when) continue;
    const own = Object.fromEntries(Object.entries(s.when).filter(([k]) => !FOE_KEYS.includes(k as keyof GearCond))) as GearCond;
    if (Object.keys(own).length < Object.keys(s.when).length) needsMoment = true;
    if (Object.keys(own).length) mine.push(own);
  }
  for (const t of d.triggers ?? []) {
    const own = Object.fromEntries(Object.entries(t.when ?? {}).filter(([k]) => k !== 'charged' && !FOE_KEYS.includes(k as keyof GearCond))) as GearCond;
    if (Object.keys(own).length) mine.push(own);
  }
  if (!mine.length) return needsMoment ? 'moment' : 'always';
  return condHolds(mine[0], hero, { floor }) ? 'on' : 'off';
}

/** What an enchantment, glyph or rune pulls towards. */
const MAGIC_THEME: Record<string, GearTheme> = {
  blazing: 'fire', chilling: 'frost', shocking: 'storm', venomous: 'venom', brimstone: 'fire', thorns: 'defence', viscosity: 'defence', camouflage: 'dark',
  ember: 'fire', frost: 'frost', storm: 'storm', venom: 'venom',
};

/** Themes of the properties on one item (minor ones don't make a build), its enchantment and its rune. */
export function itemThemes(item: Pick<Item, 'affixes'> & Partial<Pick<Item, 'templateId' | 'enchant' | 'glyph' | 'socketedRune'>>): GearTheme[] {
  const own = INNATES.get(item.templateId ?? '');
  const out: GearTheme[] = own ? [own.theme] : [];
  for (const id of item.affixes ?? []) {
    const d = AFFIX_BY_ID.get(id);
    if (d && d.tier !== 'minor' && d.tier !== 'mythic' && !out.includes(d.theme)) out.push(d.theme);
  }
  for (const m of [item.enchant, item.glyph, item.socketedRune]) {
    const t = m ? MAGIC_THEME[m] : undefined;
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

/** Themes the worn gear shares, strongest first: how many worn pieces carry each. */
export function wornThemes(hero: Wearer): { theme: GearTheme; pieces: number }[] {
  const n = new Map<GearTheme, number>();
  for (const it of [hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring]) {
    if (it) for (const t of itemThemes(it)) n.set(t, (n.get(t) ?? 0) + 1);
  }
  return [...n].map(([theme, pieces]) => ({ theme, pieces })).sort((a, b) => b.pieces - a.pieces || (a.theme < b.theme ? -1 : 1));
}
