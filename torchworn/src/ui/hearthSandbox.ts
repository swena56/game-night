import type { HeroClass } from '../core/types';

export type SandboxDummyKind = 'straw' | 'armored' | 'wet' | 'oiled';
export type SandboxAttackMode = 'melee' | 'fire' | 'frost' | 'lightning' | 'poison';

export interface SandboxWeaponDef {
  id: string;
  name: string;
  minDmg: number;
  maxDmg: number;
  critBonus: number;
  armorPierce?: number;
}

export interface SandboxDummyState {
  kind: SandboxDummyKind;
  name: string;
  hp: number;
  maxHp: number;
  dr: number;
  statuses: string[];
}

export interface SandboxState {
  heroClass: HeroClass;
  weaponId: string;
  turn: number;
  totalDamage: number;
  hits: number;
  combosTriggered: string[];
  dummy: SandboxDummyState;
  log: string[];
}

export const SANDBOX_WEAPONS: readonly SandboxWeaponDef[] = [
  { id: 'longsword', name: 'Iron Longsword', minDmg: 6, maxDmg: 10, critBonus: 1.5 },
  { id: 'daggers', name: 'Twin Daggers', minDmg: 4, maxDmg: 7, critBonus: 2.0 },
  { id: 'warhammer', name: 'War Hammer', minDmg: 8, maxDmg: 13, critBonus: 1.4, armorPierce: 3 },
  { id: 'spear', name: 'Runed Spear', minDmg: 5, maxDmg: 11, critBonus: 1.6, armorPierce: 1 },
];

const DUMMY_DEFS: Record<SandboxDummyKind, Omit<SandboxDummyState, 'hp'>> = {
  straw: { kind: 'straw', name: 'Straw Target Dummy', maxHp: 60, dr: 0, statuses: [] },
  armored: { kind: 'armored', name: 'Ironclad Dummy', maxHp: 90, dr: 4, statuses: [] },
  wet: { kind: 'wet', name: 'Soaked Dummy', maxHp: 60, dr: 1, statuses: ['wet'] },
  oiled: { kind: 'oiled', name: 'Oiled Dummy', maxHp: 60, dr: 0, statuses: ['oiled'] },
};

export function makeDummy(kind: SandboxDummyKind): SandboxDummyState {
  const def = DUMMY_DEFS[kind];
  return {
    ...def,
    hp: def.maxHp,
    statuses: [...def.statuses],
  };
}

export function createSandboxState(opts?: {
  heroClass?: HeroClass;
  weaponId?: string;
  dummyKind?: SandboxDummyKind;
}): SandboxState {
  const weaponId = opts?.weaponId && SANDBOX_WEAPONS.some((w) => w.id === opts.weaponId)
    ? opts.weaponId
    : SANDBOX_WEAPONS[0].id;
  const dummy = makeDummy(opts?.dummyKind ?? 'straw');
  return {
    heroClass: opts?.heroClass ?? 'warrior',
    weaponId,
    turn: 0,
    totalDamage: 0,
    hits: 0,
    combosTriggered: [],
    dummy,
    log: [`Entered Sanctuary Training Courtyard (${dummy.name}).`],
  };
}

export function switchSandboxLoadout(
  state: SandboxState,
  opts: { weaponId?: string; dummyKind?: SandboxDummyKind },
): SandboxState {
  const weaponId = opts.weaponId && SANDBOX_WEAPONS.some((w) => w.id === opts.weaponId)
    ? opts.weaponId
    : state.weaponId;
  const dummy = opts.dummyKind ? makeDummy(opts.dummyKind) : state.dummy;
  return {
    ...state,
    weaponId,
    dummy,
    log: [
      ...state.log.slice(-11),
      `Equipped ${SANDBOX_WEAPONS.find((w) => w.id === weaponId)?.name ?? weaponId}; target: ${dummy.name}.`,
    ],
  };
}

export function resetSandbox(state: SandboxState): SandboxState {
  return createSandboxState({
    heroClass: state.heroClass,
    weaponId: state.weaponId,
    dummyKind: state.dummy.kind,
  });
}

export interface SandboxAttackResult {
  state: SandboxState;
  damage: number;
  combo: string | null;
}

/**
 * #98: Execute a weapon strike or elemental spell against the Sanctuary target dummy.
 * Evaluates elemental combos (Wet+Lightning, Oiled+Fire, Wet+Frost, Burning+Frost).
 */
export function attackSandboxDummy(state: SandboxState, mode: SandboxAttackMode): SandboxAttackResult {
  const weapon = SANDBOX_WEAPONS.find((w) => w.id === state.weaponId) ?? SANDBOX_WEAPONS[0];
  const statuses = new Set(state.dummy.statuses);
  let baseDmg = 0;
  let combo: string | null = null;
  let dr = state.dummy.dr;

  if (mode === 'melee') {
    baseDmg = Math.round((weapon.minDmg + weapon.maxDmg) / 2);
    if (statuses.has('frozen')) {
      baseDmg = Math.round(baseDmg * 1.35);
      combo = 'Shatter';
      statuses.delete('frozen');
    }
    dr = Math.max(0, dr - (weapon.armorPierce ?? 0));
  } else if (mode === 'fire') {
    baseDmg = 9;
    dr = 0;
    if (statuses.has('oiled')) {
      baseDmg = Math.round(baseDmg * 1.8);
      combo = 'Flash Ignition';
      statuses.delete('oiled');
      statuses.add('burning');
    } else if (statuses.has('wet')) {
      baseDmg = Math.max(2, Math.round(baseDmg * 0.6));
      combo = 'Steam Extinguish';
      statuses.delete('wet');
    } else {
      statuses.add('burning');
    }
  } else if (mode === 'frost') {
    baseDmg = 8;
    dr = 0;
    if (statuses.has('wet')) {
      baseDmg = Math.round(baseDmg * 1.25);
      combo = 'Deep Freeze';
      statuses.delete('wet');
      statuses.add('frozen');
    } else if (statuses.has('burning')) {
      baseDmg = Math.round(baseDmg * 1.4);
      combo = 'Thermal Shock';
      statuses.delete('burning');
    } else {
      statuses.add('chilled');
    }
  } else if (mode === 'lightning') {
    baseDmg = 8;
    dr = 0;
    if (statuses.has('wet')) {
      baseDmg = Math.round(baseDmg * 1.5);
      combo = 'Shock Chain';
      statuses.add('shocked');
    } else {
      statuses.add('shocked');
    }
  } else if (mode === 'poison') {
    baseDmg = 6;
    dr = 0;
    statuses.add('poisoned');
  }

  const damage = Math.max(1, baseDmg - dr);
  let nextHp = state.dummy.hp - damage;
  const line = combo
    ? `Turn ${state.turn + 1}: ${mode.toUpperCase()} triggers ${combo} for ${damage} dmg!`
    : `Turn ${state.turn + 1}: ${mode.toUpperCase()} deals ${damage} dmg.`;

  let resetNote = '';
  if (nextHp <= 0) {
    const fresh = makeDummy(state.dummy.kind);
    nextHp = fresh.maxHp;
    statuses.clear();
    fresh.statuses.forEach((s) => statuses.add(s));
    resetNote = ' Dummy shattered and reset.';
  }

  const combosTriggered = combo && !state.combosTriggered.includes(combo)
    ? [...state.combosTriggered, combo]
    : state.combosTriggered;

  return {
    damage,
    combo,
    state: {
      ...state,
      turn: state.turn + 1,
      totalDamage: state.totalDamage + damage,
      hits: state.hits + 1,
      combosTriggered,
      dummy: {
        ...state.dummy,
        hp: nextHp,
        statuses: [...statuses],
      },
      log: [...state.log.slice(-11), `${line}${resetNote}`],
    },
  };
}
