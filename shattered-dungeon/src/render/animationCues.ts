export interface LocomotionPose {
  strideLift: number;
  forwardLean: number;
  headTurnRad: number;
  backpedal: boolean;
  braking: boolean;
}

/**
 * #2701-#2706: Compute grounded locomotion pose from movement step context.
 */
export function computeLocomotionPose(opts: {
  progress: number;
  inWater: boolean;
  isBraking: boolean;
  isBackpedaling: boolean;
  cornerTurnRad?: number;
}): LocomotionPose {
  const t = Math.max(0, Math.min(1, opts.progress));
  const arc = Math.sin(t * Math.PI);
  const strideLift = opts.inWater ? arc * 0.24 : arc * 0.12;
  const forwardLean = opts.isBackpedaling ? -0.14 : opts.isBraking ? 0.18 * (1 - t) : 0.08 * arc;
  const headTurnRad = (opts.cornerTurnRad ?? 0) * Math.min(1, t * 1.4);
  return {
    strideLift,
    forwardLean,
    headTurnRad,
    backpedal: opts.isBackpedaling,
    braking: opts.isBraking,
  };
}

export type CombatOutcomeKind = 'hit' | 'crit' | 'block' | 'parry' | 'miss' | 'dodge';

export interface CombatContactCue {
  attackerRecoil: number;
  defenderTilt: number;
  shieldTiltRad: number;
  durationMs: number;
  label: string;
}

/**
 * #2709-#2715: Distinct contact poses for block, parry, miss, dodge, and hits.
 */
export function computeCombatContactCue(outcome: CombatOutcomeKind): CombatContactCue {
  switch (outcome) {
    case 'block':
      return { attackerRecoil: 0.12, defenderTilt: -0.06, shieldTiltRad: 0.35, durationMs: 180, label: 'Shield block' };
    case 'parry':
      return { attackerRecoil: 0.22, defenderTilt: 0.1, shieldTiltRad: -0.45, durationMs: 210, label: 'Parry deflect' };
    case 'miss':
      return { attackerRecoil: 0.08, defenderTilt: 0, shieldTiltRad: 0, durationMs: 140, label: 'Wide swing' };
    case 'dodge':
      return { attackerRecoil: 0.04, defenderTilt: 0.28, shieldTiltRad: 0, durationMs: 170, label: 'Sidestep dodge' };
    case 'crit':
      return { attackerRecoil: 0.18, defenderTilt: -0.25, shieldTiltRad: 0, durationMs: 240, label: 'Heavy impact' };
    default:
      return { attackerRecoil: 0.1, defenderTilt: -0.14, shieldTiltRad: 0, durationMs: 160, label: 'Strike' };
  }
}

export type SurfaceMaterial = 'stone' | 'wood' | 'crystal' | 'metal';

export interface MaterialImpactProfile {
  shape: 'chip' | 'splinter' | 'shard' | 'spark';
  count: number;
  spread: number;
  color: string;
}

/**
 * #2741: Material-specific impact silhouettes.
 */
export function getMaterialImpactProfile(material: SurfaceMaterial): MaterialImpactProfile {
  switch (material) {
    case 'stone':
      return { shape: 'chip', count: 6, spread: 0.55, color: '#9ca3af' };
    case 'wood':
      return { shape: 'splinter', count: 8, spread: 0.7, color: '#b45309' };
    case 'crystal':
      return { shape: 'shard', count: 7, spread: 0.85, color: '#38bdf8' };
    case 'metal':
      return { shape: 'spark', count: 10, spread: 0.95, color: '#facc15' };
  }
}

/**
 * #2742: Predictable non-overlapping anchor offsets for stacked status effects
 * (reserving y=0 feet for tile hazards).
 */
export function getStatusAnchorOffset(slotIndex: number): { x: number; y: number; z: number } {
  const angle = (slotIndex % 6) * (Math.PI / 3);
  const ring = Math.floor(slotIndex / 6);
  const radius = 0.28 + ring * 0.14;
  return {
    x: Number((Math.cos(angle) * radius).toFixed(3)),
    y: Number((1.15 + ring * 0.22).toFixed(3)),
    z: Number((Math.sin(angle) * radius).toFixed(3)),
  };
}

/** Visual recoil only; damage and tile positions remain owned by the simulation. */
export function impactRecoil(damage: number, maxHp: number, move: string, material: string, critical: boolean): number {
  const share = maxHp > 0 ? Math.min(1, Math.max(0, damage) / maxHp) : 0;
  const weight = move === 'smash' ? 1.35 : move === 'jab2' || move === 'bite' ? 0.8 : 1;
  const mass = material === 'stone' || material === 'metal' ? 0.5 : material === 'bone' ? 0.8 : 1;
  return Math.min(0.25, (0.07 + share * 0.16) * weight * mass * (critical ? 1.3 : 1));
}
