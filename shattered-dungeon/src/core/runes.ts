/**
 * #52: Item enchantment & elemental rune socketing.
 * Rare elemental runes dropped by elites can be socketed into weapons (status procs) or armor (resistances).
 */
import type { Item, RuneId } from './types';

export interface RuneDef {
  id: RuneId;
  templateId: string;
  name: string;
  color: string;
  weaponDesc: string;
  armorDesc: string;
}

export const RUNE_DEFS: Record<RuneId, RuneDef> = {
  ember: {
    id: 'ember',
    templateId: 'rune_ember',
    name: 'Ember Rune',
    color: '#f97316',
    weaponDesc: '25% chance on hit to ignite foe',
    armorDesc: '50% reduced fire & burning damage',
  },
  frost: {
    id: 'frost',
    templateId: 'rune_frost',
    name: 'Frost Rune',
    color: '#38bdf8',
    weaponDesc: '25% chance on hit to chill foe',
    armorDesc: '50% reduced frost & chilling damage',
  },
  venom: {
    id: 'venom',
    templateId: 'rune_venom',
    name: 'Venom Rune',
    color: '#4ade80',
    weaponDesc: '25% chance on hit to poison foe',
    armorDesc: '50% reduced poison & caustic damage',
  },
  storm: {
    id: 'storm',
    templateId: 'rune_storm',
    name: 'Storm Rune',
    color: '#facc15',
    weaponDesc: '25% chance on hit to arc lightning',
    armorDesc: '50% reduced lightning & shock damage',
  },
};

export const RUNE_TEMPLATES: readonly string[] = Object.values(RUNE_DEFS).map((r) => r.templateId);

export function runeIdFromTemplate(templateId: string): RuneId | null {
  for (const def of Object.values(RUNE_DEFS)) {
    if (def.templateId === templateId) return def.id;
  }
  return null;
}

export function canSocketRune(target: Item): string | null {
  if (target.category !== 'weapon' && target.category !== 'armor') {
    return 'Runes can only be socketed into weapons or armor.';
  }
  if (target.cursed && target.cursedKnown) {
    return 'Lift the curse before socketing a rune.';
  }
  return null;
}

/**
 * Socket a rune item into a weapon or armor. Consumes 1 quantity of `runeItem` on success.
 */
export function socketRune(target: Item, runeItem: Item): { ok: true; rune: RuneId; replaced?: RuneId } | { ok: false; reason: string } {
  const rune = runeIdFromTemplate(runeItem.templateId);
  if (!rune) return { ok: false, reason: 'That is not an elemental rune.' };
  const refusal = canSocketRune(target);
  if (refusal) return { ok: false, reason: refusal };
  if (target.socketedRune === rune) return { ok: false, reason: `${target.name} already carries a ${RUNE_DEFS[rune].name}.` };
  if (runeItem.quantity <= 0) return { ok: false, reason: 'No rune charges remaining.' };
  const replaced = target.socketedRune;
  target.socketedRune = rune;
  runeItem.quantity -= 1;
  return { ok: true, rune, replaced };
}

/**
 * Armor resistance multiplier for elemental damage sources (0.5 when matching rune is socketed, 1 otherwise).
 */
export function runeDamageMultiplier(armor: Item | null | undefined, source: string): number {
  const rune = armor?.socketedRune;
  if (!rune) return 1;
  const s = source.toLowerCase();
  if (rune === 'ember' && (s.includes('fire') || s.includes('burn') || s.includes('flame') || s.includes('lava') || s.includes('explos') || s.includes('blazing'))) {
    return 0.5;
  }
  if (rune === 'frost' && (s.includes('frost') || s.includes('chill') || s.includes('ice') || s.includes('cold'))) {
    return 0.5;
  }
  if (rune === 'venom' && (s.includes('poison') || s.includes('venom') || s.includes('toxic') || s.includes('caustic') || s.includes('ooze') || s.includes('acid'))) {
    return 0.5;
  }
  if (rune === 'storm' && (s.includes('shock') || s.includes('lightning') || s.includes('spark') || s.includes('arc') || s.includes('thunder'))) {
    return 0.5;
  }
  return 1;
}
