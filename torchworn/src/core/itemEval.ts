/**
 * Item evaluation (inventory & loot overhaul): how a carried item compares with what the hero wears, as a verdict the
 * backpack can show at a glance and a list of stat differences for the details panel.
 *
 * Verdicts:
 * - upgrade:   clearly stronger than what is worn, and wearable now
 * - potential: could be an upgrade (unidentified, or stronger once you have the strength for it)
 * - sidegrade: close in strength, or weaker on paper but with properties worth having
 * - inferior:  weaker and nothing special
 * - unique:    Legendary / Mythic, artifacts, class tools, quest items: judged by the player, never junk
 * - junk:      a plain inferior item or a spare duplicate: offered for bulk sale and salvage
 * - none:      consumables, keys and the like
 *
 * Never junk: anything Rare or better, anything with an enchantment, glyph or edge, anything unidentified, locked or
 * favourited, anything that takes part in an active build synergy. Lower base damage alone never makes junk.
 */
import { slotFor } from './actions/wear';
import { isSmallGear, pieceWord } from './equipment';
import { attunedLimit } from './attunement';
import { getActiveSynergiesForItem, getArmorDrRange, getItemStrengthReq, getWeaponDamageRange } from './content';
import { getEffectiveStrength } from './combat';
import { weaponFamily, WEAPON_TRAITS } from './loot';
import { pactOf } from './affixData';
import { worksWithWorn } from './gearLinks';
import { INNATES } from './expansionItems';
import { AFFIX_BY_ID, CLASS_TOOLS, hasRarity, isArtifact, itemRarity, rarityRank } from './itemRarity';
import type { Hero, Item } from './types';

export type Verdict = 'upgrade' | 'potential' | 'sidegrade' | 'inferior' | 'unique' | 'junk' | 'none';

export const VERDICT_META: Record<Verdict, { label: string; glyph: string; tone: 'good' | 'maybe' | 'neutral' | 'bad' | 'special' }> = {
  upgrade: { label: 'Upgrade', glyph: '▲', tone: 'good' },
  potential: { label: 'Maybe upgrade', glyph: '?', tone: 'maybe' },
  sidegrade: { label: 'Sidegrade', glyph: '⇄', tone: 'neutral' },
  inferior: { label: 'Weaker', glyph: '▼', tone: 'bad' },
  unique: { label: 'Unique', glyph: '★', tone: 'special' },
  junk: { label: 'Suggested junk', glyph: '🗑', tone: 'bad' },
  none: { label: '', glyph: '', tone: 'neutral' },
};

export interface StatDelta {
  key: string;
  label: string;
  /** the candidate's value as shown */
  value: string;
  /** the worn item's value, if any */
  vs?: string;
  /** > 0 better, < 0 worse, 0 same / not comparable */
  dir: number;
}

export interface ItemEvaluation {
  verdict: Verdict;
  /** candidate power / worn power (1 = equal); 0 when not comparable */
  ratio: number;
  reasons: string[];
  deltas: StatDelta[];
}

export interface EvalContext {
  /** is this item identified (engine.isItemIdentified) */
  known: (item: Item) => boolean;
}

const UPGRADE_AT = 1.06;
const SIDEGRADE_AT = 0.92;

/** True when the item carries something beyond plain numbers. */
export function hasProperties(item: Item): boolean {
  return Boolean(INNATES.has(item.templateId) || item.enchant || item.glyph || item.edges?.length || item.affixes?.some((a) => AFFIX_BY_ID.get(a)?.tier !== 'minor') || item.hasSeal);
}

function propertyBonus(item: Item): number {
  // what the pattern itself does, conditional as it is
  let b = INNATES.has(item.templateId) ? 0.1 : 0;
  for (const a of item.affixes ?? []) {
    const t = AFFIX_BY_ID.get(a)?.tier;
    b += t === 'notable' || t === 'pact' ? 0.12 : t === 'signature' ? 0.25 : t === 'mythic' ? 0.1 : 0;
  }
  if (item.enchant || item.glyph) b += 0.12;
  b += (item.edges?.length ?? 0) * 0.06;
  return b;
}

/** Expected damage per unit of time, folding in accuracy, speed and the strength penalty. */
export function weaponPower(item: Item, strength: number, assumeLevel?: number): number {
  const it = assumeLevel === undefined ? item : { ...item, level: assumeLevel };
  const r = getWeaponDamageRange(it);
  const req = getItemStrengthReq(it);
  const max = r.max + Math.max(0, strength - req);
  const avg = (r.min + max) / 2;
  let acc = it.accuracyMod ?? 1;
  if (it.edges?.includes('keen')) acc *= 1.15;
  else if (it.edges?.includes('vicious')) acc *= 1.1;
  let delay = it.delayMod ?? 1;
  if (strength < req) {
    acc /= Math.pow(1.5, req - strength);
    delay *= Math.pow(1.2, req - strength);
  }
  let p = (avg * Math.pow(acc, 0.6)) / delay;
  p *= 1 + propertyBonus(it);
  if (it.cursed && it.cursedKnown) p *= 0.6;
  return p;
}

export function armorPower(item: Item, strength: number, assumeLevel?: number): number {
  const it = assumeLevel === undefined ? item : { ...item, level: assumeLevel };
  const r = getArmorDrRange(it);
  const req = getItemStrengthReq(it);
  let p = (r.min + r.max) / 2 + (it.edges?.includes('tempered') ? 1 : 0) + 1;
  if (strength < req) p /= Math.pow(1.4, req - strength);
  p *= 1 + propertyBonus(it);
  if (it.cursed && it.cursedKnown) p *= 0.6;
  return p;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function weaponDeltas(c: Item, w: Item | null, strength: number, known: boolean): StatDelta[] {
  const out: StatDelta[] = [];
  const cr = getWeaponDamageRange(known ? c : { ...c, level: 0 });
  const cAvg = (cr.min + cr.max) / 2;
  const wr = w ? getWeaponDamageRange(w) : null;
  const wAvg = wr ? (wr.min + wr.max) / 2 : 0;
  out.push({ key: 'dmg', label: 'Damage', value: `${cr.min}–${cr.max}${known ? '' : '?'}`, vs: wr ? `${wr.min}–${wr.max}` : undefined, dir: wr ? Math.sign(Math.round((cAvg - wAvg) * 2)) : 0 });
  const cAcc = Math.round((c.accuracyMod ?? 1) * 100);
  const wAcc = w ? Math.round((w.accuracyMod ?? 1) * 100) : 100;
  if (cAcc !== 100 || wAcc !== 100) out.push({ key: 'acc', label: 'Accuracy', value: `${cAcc}%`, vs: w ? `${wAcc}%` : undefined, dir: Math.sign(cAcc - wAcc) });
  const cDel = c.delayMod ?? 1;
  const wDel = w?.delayMod ?? 1;
  if (cDel !== 1 || wDel !== 1) out.push({ key: 'spd', label: 'Attack time', value: `×${fmt(cDel)}`, vs: w ? `×${fmt(wDel)}` : undefined, dir: Math.sign(wDel - cDel) });
  const cReq = getItemStrengthReq(c);
  const wReq = w ? getItemStrengthReq(w) : 0;
  out.push({ key: 'str', label: 'Strength', value: `${cReq}${strength < cReq ? ' ⚠' : ''}`, vs: w ? String(wReq) : undefined, dir: strength < cReq ? -1 : Math.sign(wReq - cReq) });
  return out;
}

function armorDeltas(c: Item, w: Item | null, strength: number, known: boolean): StatDelta[] {
  const cr = getArmorDrRange(known ? c : { ...c, level: 0 });
  const wr = w ? getArmorDrRange(w) : null;
  const cReq = getItemStrengthReq(c);
  const wReq = w ? getItemStrengthReq(w) : 0;
  return [
    { key: 'dr', label: 'Armor', value: `${cr.min}–${cr.max}${known ? '' : '?'}`, vs: wr ? `${wr.min}–${wr.max}` : undefined, dir: wr ? Math.sign(Math.round((cr.min + cr.max - wr.min - wr.max))) : 0 },
    { key: 'str', label: 'Strength', value: `${cReq}${strength < cReq ? ' ⚠' : ''}`, vs: w ? String(wReq) : undefined, dir: strength < cReq ? -1 : Math.sign(wReq - cReq) },
  ];
}

function propertyNames(item: Item): string[] {
  const own = INNATES.get(item.templateId);
  const out: string[] = own ? [own.name] : [];
  if (item.enchant) out.push(item.enchant[0].toUpperCase() + item.enchant.slice(1));
  if (item.glyph) out.push(item.glyph[0].toUpperCase() + item.glyph.slice(1));
  for (const a of item.affixes ?? []) {
    const d = AFFIX_BY_ID.get(a);
    if (d && d.tier !== 'minor') out.push(d.name);
  }
  for (const e of item.edges ?? []) out.push(e[0].toUpperCase() + e.slice(1));
  return out;
}

/** Same thing in every way that matters: grouped in the backpack, and spare copies can be junk. */
export function groupKey(item: Item): string {
  return [
    item.templateId,
    item.level,
    item.rarity ?? '',
    (item.affixes ?? []).join('+'),
    item.enchant ?? '',
    item.glyph ?? '',
    (item.edges ?? []).join('+'),
    item.identified ? 1 : 0,
    item.cursed && item.cursedKnown ? 1 : 0,
    item.title ?? '',
  ].join('|');
}

/**
 * Judge one carried item for this hero. `inventory` is the whole backpack, so spare duplicates of rings and wands
 * can be spotted.
 */
export function evaluateItem(hero: Hero, item: Item, ctx: EvalContext): ItemEvaluation {
  const known = ctx.known(item);
  const reasons: string[] = [];
  const done = (verdict: Verdict, ratio = 0, deltas: StatDelta[] = []): ItemEvaluation => ({ verdict, ratio, reasons, deltas });

  if (item.questId) {
    reasons.push('Quest item.');
    return done('unique');
  }
  if (!hasRarity(item)) return done('none');
  if (CLASS_TOOLS.has(item.templateId)) {
    reasons.push('Class tool.');
    return done('unique');
  }
  if (isArtifact(item)) {
    reasons.push('Artifact: a passive or charged power no other item gives.');
    return done('unique');
  }
  const rank = rarityRank(itemRarity(item));
  const protectedMark = item.locked || item.favorite;
  const synergy = getActiveSynergiesForItem(hero, item);
  if (synergy.length) reasons.push(`Part of your ${synergy.map((s) => s.name).join(', ')} synergy.`);
  const mates = worksWithWorn(hero, item, ctx.known);
  if (mates.length) reasons.push(`Works with your ${mates.map(pieceWord).join(' and ')}.`);
  const strength = getEffectiveStrength(hero);
  const valuable = rank >= 2 || hasProperties(item) || synergy.length > 0 || mates.length > 0;

  if (item.category === 'ring' || item.category === 'wand') {
    // the ring it would push out: a copy, or nothing while there is a bare finger
    const slot = item.category === 'ring' ? slotFor(hero, item) : undefined;
    const worn = slot ? hero.equipment[slot] ?? null : null;
    const sameCarried = hero.inventory.filter((o) => o.id !== item.id && o.templateId === item.templateId && ctx.known(o));
    const best = Math.max(worn?.templateId === item.templateId ? worn.level : -99, ...sameCarried.map((o) => o.level));
    const deltas: StatDelta[] = [{ key: 'lvl', label: 'Level', value: known ? `+${item.level}` : '?', vs: worn ? `+${worn.level}` : undefined, dir: worn && known && worn.templateId === item.templateId ? Math.sign(item.level - worn.level) : 0 }];
    if (rank >= 4) return done('unique', 0, deltas);
    if (!known) {
      reasons.push('Unidentified: its level and any curse are hidden.');
      return done('potential', 0, deltas);
    }
    const ringPact = pactOf(item);
    if (item.cursed && item.cursedKnown && ringPact) {
      reasons.push(`Cursed: it binds to you once worn. ${ringPact.name}: ${ringPact.text} ${ringPact.drawback}`);
      return done('sidegrade', 0, deltas);
    }
    if (item.cursed && item.cursedKnown && !protectedMark) {
      reasons.push('Known to be cursed.');
      return done(rank <= 1 ? 'junk' : 'inferior', 0, deltas);
    }
    if (item.category === 'ring') {
      if (!worn) {
        reasons.push('You have a ring slot free.');
        return done('upgrade', 0, deltas);
      }
      if (worn.templateId === item.templateId) {
        if (item.level > worn.level) {
          reasons.push(`+${item.level - worn.level} over the ring you wear.`);
          return done('upgrade', 0, deltas);
        }
        if (!protectedMark && !valuable && best >= item.level) {
          reasons.push('A spare copy of the ring you wear, no stronger.');
          return done('junk', 0, deltas);
        }
        return done('inferior', 0, deltas);
      }
      if (!protectedMark && rank <= 1 && sameCarried.some((o) => o.level > item.level)) {
        reasons.push('You carry a stronger copy of this ring.');
        return done('junk', 0, deltas);
      }
      reasons.push('A different ring: a different power, not a straight swap.');
      return done('sidegrade', 0, deltas);
    }
    // wands: copies add charges, so only a third weaker copy is spare
    const better = sameCarried.filter((o) => o.level >= item.level).length;
    if (!protectedMark && rank <= 1 && better >= 2) {
      reasons.push('You already carry two copies of this wand at least as strong.');
      return done('junk', 0, deltas);
    }
    reasons.push(sameCarried.length ? 'Another copy means more charges in the pack.' : 'A power you have no other way to use.');
    const gathers = attunedLimit(hero);
    reasons.push(`Only ${gathers === 1 ? 'one wand gathers' : `${gathers} wands gather`} charge: your best, or those you attune to. The rest keep what they hold.`);
    return done('sidegrade', 0, deltas);
  }

  if (isSmallGear(item)) {
    const worn = hero.equipment[item.category as 'head' | 'hands' | 'feet'] ?? null;
    if (!worn) {
      reasons.push(`You wear no ${pieceWord(item)}.`);
      return done('upgrade');
    }
    const better = rank - rarityRank(itemRarity(worn));
    const props = propertyNames(item);
    const deltas: StatDelta[] = [{ key: 'props', label: 'Does', value: props.join(', '), vs: propertyNames(worn).join(', '), dir: Math.sign(better) }];
    const spare = [worn, ...hero.inventory.filter((o) => o.id !== item.id)].some((o) => o.templateId === item.templateId && rarityRank(itemRarity(o)) >= rank);
    if (worn.templateId === item.templateId && better > 0) {
      reasons.push('The same piece as you wear, of a finer make.');
      return done('upgrade', 0, deltas);
    }
    if (spare && rank <= 1 && !protectedMark) {
      reasons.push('You have another just as good, and two of a kind count once.');
      return done('junk', 0, deltas);
    }
    reasons.push(`It does something else than your ${worn.name}: not a straight swap.`);
    return done(spare ? 'inferior' : 'sidegrade', 0, deltas);
  }

  // weapons and armour
  const isWeapon = item.category === 'weapon';
  const worn = isWeapon ? hero.equipment.weapon : hero.equipment.armor;
  const power = (it: Item, lvl?: number, str = strength) => (isWeapon ? weaponPower(it, str, lvl) : armorPower(it, str, lvl));
  const deltas = isWeapon ? weaponDeltas(item, worn, strength, known) : armorDeltas(item, worn, strength, known);
  const req = getItemStrengthReq(item);
  const props = propertyNames(item);
  if (known && props.length) deltas.push({ key: 'props', label: 'Properties', value: props.join(', '), vs: worn ? propertyNames(worn).join(', ') || '—' : undefined, dir: 0 });
  if (isWeapon && worn && weaponFamily(item) !== weaponFamily(worn)) {
    const fam = weaponFamily(item);
    if (fam) deltas.push({ key: 'trait', label: 'Weapon trait', value: WEAPON_TRAITS[fam].name, vs: WEAPON_TRAITS[weaponFamily(worn)!]?.name, dir: 0 });
  }
  const wornPower = worn ? power(worn) : 0;
  // unidentified: judge the base item (it could be +2 or cursed)
  const candPower = known ? power(item) : power(item, 0);
  const ratio = wornPower > 0 ? candPower / wornPower : candPower > 0 ? 9 : 0;

  if (rank >= 4) {
    reasons.unshift(ratio >= UPGRADE_AT && strength >= req ? 'Legendary power, and stronger than what you wear.' : 'Legendary power: worth weighing on its own terms.');
    return done(ratio >= UPGRADE_AT && strength >= req ? 'upgrade' : 'unique', ratio, deltas);
  }
  if (!known) {
    // even a lucky +3 can't catch up: a plain unidentified item is safe to clear out
    // judged at the strength it needs, so a heavy find isn't junk just because you can't swing it yet
    const bestCase = worn ? power(item, 3, Math.max(strength, req)) / wornPower : 9;
    if (rank <= 1 && !valuable && !protectedMark && bestCase < SIDEGRADE_AT) {
      reasons.unshift(`Unidentified, but even at +3 it would be weaker than your ${worn!.name}.`);
      return done('junk', ratio, deltas);
    }
    reasons.unshift('Unidentified: its level, properties and any curse are hidden.');
    // a fair chance of beating what you wear if it turns out +2
    const likely = worn ? power(item, 2, Math.max(strength, req)) / wornPower : 9;
    if (ratio >= 0.85 || likely >= UPGRADE_AT) return done('potential', ratio, deltas);
    return done(valuable ? 'sidegrade' : 'inferior', ratio, deltas);
  }
  const pact = pactOf(item);
  if (item.cursed && item.cursedKnown && pact) {
    reasons.unshift(`Cursed: it binds to you once worn. ${pact.name}: ${pact.text} ${pact.drawback}`);
    return done('sidegrade', ratio, deltas);
  }
  if (item.cursed && item.cursedKnown) {
    reasons.unshift('Known to be cursed: it binds to you once worn.');
    return done(rank <= 1 && !protectedMark && !synergy.length ? 'junk' : 'inferior', ratio, deltas);
  }
  if (!worn) {
    reasons.unshift(`Your ${isWeapon ? 'weapon' : 'armor'} slot is empty.`);
    return done(strength >= req ? 'upgrade' : 'potential', ratio, deltas);
  }
  if (strength < req) {
    const full = power(item, undefined, req) / wornPower;
    if (full >= UPGRADE_AT) {
      reasons.unshift(`An upgrade once you have ${req} strength (you have ${strength}).`);
      return done('potential', ratio, deltas);
    }
  }
  if (ratio >= UPGRADE_AT) {
    reasons.unshift(`About ${Math.round((ratio - 1) * 100)}% stronger than your ${worn.name}.`);
    return done('upgrade', ratio, deltas);
  }
  if (ratio >= SIDEGRADE_AT) {
    reasons.unshift('About as strong as what you wear.');
    return done('sidegrade', ratio, deltas);
  }
  if (valuable) {
    reasons.unshift(props.length ? `Weaker, but carries ${props.join(', ')}.` : 'Weaker, but worth keeping.');
    return done('sidegrade', ratio, deltas);
  }
  if (protectedMark) {
    reasons.unshift('Weaker than what you wear (kept: you marked it).');
    return done('inferior', ratio, deltas);
  }
  // junk only if it stays weaker once you have the strength for it
  const fullRatio = strength < req ? power(item, undefined, req) / wornPower : ratio;
  reasons.unshift(`About ${Math.round((1 - ratio) * 100)}% weaker than your ${worn.name}, with nothing special.`);
  return done(fullRatio < SIDEGRADE_AT && rank <= 1 ? 'junk' : 'inferior', ratio, deltas);
}

/** How useful an item is, for sorting (higher first). */
export function usefulnessScore(ev: ItemEvaluation): number {
  const base: Record<Verdict, number> = { upgrade: 6, unique: 5, potential: 4, sidegrade: 3, none: 2, inferior: 1, junk: 0 };
  return base[ev.verdict] + Math.min(0.99, ev.ratio / 10);
}
