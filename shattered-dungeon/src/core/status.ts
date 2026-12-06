import type { StatusEffect, StatusKind } from './types';

export interface StatusMeta {
  kind: StatusKind;
  label: string;
  color: string;
  positive: boolean;
  description: string;
}

export const STATUS_META: Record<StatusKind, StatusMeta> = {
  poison: { kind: 'poison', label: 'Poisoned', color: '#4ade80', positive: false, description: 'Takes periodic poison damage each turn.' },
  burning: { kind: 'burning', label: 'Burning', color: '#f97316', positive: false, description: 'On fire! Step into water to extinguish.' },
  bleeding: { kind: 'bleeding', label: 'Bleeding', color: '#ef4444', positive: false, description: 'Losing blood each turn.' },
  paralysis: { kind: 'paralysis', label: 'Paralyzed', color: '#eab308', positive: false, description: 'Unable to move or act.' },
  invisibility: { kind: 'invisibility', label: 'Invisible', color: '#93c5fd', positive: true, description: 'Enemies cannot see you; attacks break stealth.' },
  blindness: { kind: 'blindness', label: 'Blinded', color: '#94a3b8', positive: false, description: 'Vision severely reduced.' },
  crippled: { kind: 'crippled', label: 'Crippled', color: '#fb7185', positive: false, description: 'Movement speed halved.' },
  slow: { kind: 'slow', label: 'Chilled', color: '#38bdf8', positive: false, description: 'Action speed slowed by cold.' },
  haste: { kind: 'haste', label: 'Haste', color: '#facc15', positive: true, description: 'Movement speed tripled.' },
  weakness: { kind: 'weakness', label: 'Weakened', color: '#a78bfa', positive: false, description: 'Reduced melee strength.' },
  vulnerable: { kind: 'vulnerable', label: 'Vulnerable', color: '#f43f5e', positive: false, description: 'Takes 33% more damage from all sources.' },
  healing: { kind: 'healing', label: 'Healing', color: '#22c55e', positive: true, description: 'Steadily restoring HP each turn.' },
  shielding: { kind: 'shielding', label: 'Shielded', color: '#60a5fa', positive: true, description: 'Absorbing incoming damage.' },
  corrosion: { kind: 'corrosion', label: 'Caustic Ooze', color: '#84cc16', positive: false, description: 'Corrosive slime burns each turn. Step in water to wash it off!' },
  levitation: { kind: 'levitation', label: 'Levitation', color: '#c084fc', positive: true, description: 'Floating over traps and chasms.' },
  terror: { kind: 'terror', label: 'Terror', color: '#c026d3', positive: false, description: 'Fleeing in panic.' },
  charm: { kind: 'charm', label: 'Charmed', color: '#f472b6', positive: true, description: 'Reluctant to attack.' },
  magic_immunity: { kind: 'magic_immunity', label: 'Purified', color: '#e2e8f0', positive: true, description: 'Immune to toxic and paralytic gases.' },
  barkskin: { kind: 'barkskin', label: 'Barkskin', color: '#a16207', positive: true, description: 'Natural armor increases damage reduction.' },
};

export function hasStatus(list: StatusEffect[], kind: StatusKind): boolean {
  return list.some((s) => s.kind === kind && s.duration > 0);
}

export function getStatus(list: StatusEffect[], kind: StatusKind): StatusEffect | undefined {
  return list.find((s) => s.kind === kind && s.duration > 0);
}

export function applyStatus(
  list: StatusEffect[],
  kind: StatusKind,
  duration: number,
  power = 1,
  source?: string
): void {
  const existing = list.find((s) => s.kind === kind);
  if (existing) {
    existing.duration = Math.max(existing.duration, duration);
    existing.power = Math.max(existing.power, power);
    if (source) existing.source = source;
  } else {
    list.push({ kind, duration, power, source });
  }
}

export function removeStatus(list: StatusEffect[], kind: StatusKind): boolean {
  const before = list.length;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].kind === kind) list.splice(i, 1);
  }
  return list.length !== before;
}

export function getMoveSpeedMultiplier(list: StatusEffect[]): number {
  let mult = 1.0;
  if (hasStatus(list, 'haste')) mult *= 3.0;
  if (hasStatus(list, 'crippled')) mult *= 0.5;
  if (hasStatus(list, 'slow')) mult *= 0.65;
  return mult;
}

export function getAttackDelayMultiplier(list: StatusEffect[]): number {
  let mult = 1.0;
  if (hasStatus(list, 'slow')) mult *= 1.4;
  return mult;
}

export interface StatusTickResult {
  damage: number;
  heal: number;
  damageSource: string;
  expired: StatusKind[];
}

export function tickStatuses(
  list: StatusEffect[],
  standingInWater: boolean,
  dt = 1
): StatusTickResult {
  let damage = 0;
  let heal = 0;
  let damageSource = '';
  const expired: StatusKind[] = [];

  if (standingInWater) {
    if (removeStatus(list, 'burning')) expired.push('burning');
    if (removeStatus(list, 'corrosion')) expired.push('corrosion');
  }

  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    if (s.kind === 'poison') {
      damage += Math.max(1, Math.ceil(s.power));
      damageSource = 'poison';
    } else if (s.kind === 'burning') {
      damage += Math.max(1, Math.round(s.power));
      damageSource = 'burning';
    } else if (s.kind === 'bleeding') {
      damage += Math.max(1, Math.round(s.power));
      s.power = Math.max(1, s.power - 0.6);
      damageSource = 'bleeding';
    } else if (s.kind === 'corrosion') {
      damage += Math.max(1, Math.round(s.power));
      damageSource = 'caustic ooze';
    } else if (s.kind === 'healing') {
      heal += Math.max(1, Math.round(s.power));
    }

    s.duration -= dt;
    if (s.duration <= 0) {
      expired.push(s.kind);
      list.splice(i, 1);
    }
  }

  return { damage, heal, damageSource, expired };
}
