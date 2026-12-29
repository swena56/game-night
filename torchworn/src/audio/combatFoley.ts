import { ShuffleBag } from './buffers';
import type { AudioMixer } from './mixer';
import {
  ALL_COMBAT_LAYERS,
  type CombatLayerMask,
  type CombatOutcome,
  type CombatSoundOptions,
  type DamageType,
  type TargetMaterial,
  type WeaponCategory,
  type WeaponWeight,
} from './types';

export interface WeaponSonicProfile {
  category: WeaponCategory;
  weight: WeaponWeight;
  damageType: DamageType;
  swingFreqs: readonly number[];
  swingQ: number;
  swingDur: number;
  bodyF0: number;
  bodyF1: number;
  bodyDur: number;
  contactFreq: number;
  ringFreqs: readonly number[];
  anticipation: 'leather' | 'metal' | 'wood' | 'bow' | 'magic' | 'claw';
}

export const WEAPON_PROFILES: Record<WeaponCategory, WeaponSonicProfile> = {
  dagger: {
    category: 'dagger',
    weight: 'light',
    damageType: 'piercing',
    swingFreqs: [2400, 2750, 3100, 2600],
    swingQ: 2.4,
    swingDur: 0.065,
    bodyF0: 230,
    bodyF1: 85,
    bodyDur: 0.065,
    contactFreq: 4200,
    ringFreqs: [2850, 4120],
    anticipation: 'leather',
  },
  rapier: {
    category: 'rapier',
    weight: 'light',
    damageType: 'piercing',
    swingFreqs: [2100, 2500, 2850, 2300],
    swingQ: 2.8,
    swingDur: 0.075,
    bodyF0: 210,
    bodyF1: 78,
    bodyDur: 0.075,
    contactFreq: 3800,
    ringFreqs: [2400, 3650, 5100],
    anticipation: 'metal',
  },
  sword: {
    category: 'sword',
    weight: 'medium',
    damageType: 'slashing',
    swingFreqs: [1250, 1480, 1650, 1380],
    swingQ: 1.7,
    swingDur: 0.115,
    bodyF0: 175,
    bodyF1: 58,
    bodyDur: 0.11,
    contactFreq: 2900,
    ringFreqs: [1680, 2620, 3890],
    anticipation: 'metal',
  },
  greatsword: {
    category: 'greatsword',
    weight: 'heavy',
    damageType: 'slashing',
    swingFreqs: [680, 790, 860, 740],
    swingQ: 1.3,
    swingDur: 0.19,
    bodyF0: 125,
    bodyF1: 38,
    bodyDur: 0.17,
    contactFreq: 2100,
    ringFreqs: [980, 1540, 2410],
    anticipation: 'metal',
  },
  axe: {
    category: 'axe',
    weight: 'heavy',
    damageType: 'slashing',
    swingFreqs: [620, 720, 800, 660],
    swingQ: 1.2,
    swingDur: 0.175,
    bodyF0: 135,
    bodyF1: 40,
    bodyDur: 0.16,
    contactFreq: 1950,
    ringFreqs: [1120, 1890],
    anticipation: 'wood',
  },
  hammer: {
    category: 'hammer',
    weight: 'heavy',
    damageType: 'crushing',
    swingFreqs: [420, 490, 540, 450],
    swingQ: 1.0,
    swingDur: 0.21,
    bodyF0: 105,
    bodyF1: 32,
    bodyDur: 0.2,
    contactFreq: 1400,
    ringFreqs: [640, 1080],
    anticipation: 'wood',
  },
  mace: {
    category: 'mace',
    weight: 'heavy',
    damageType: 'crushing',
    swingFreqs: [520, 600, 660, 560],
    swingQ: 1.15,
    swingDur: 0.17,
    bodyF0: 120,
    bodyF1: 36,
    bodyDur: 0.17,
    contactFreq: 1650,
    ringFreqs: [840, 1420],
    anticipation: 'leather',
  },
  spear: {
    category: 'spear',
    weight: 'medium',
    damageType: 'piercing',
    swingFreqs: [1750, 2050, 2250, 1900],
    swingQ: 2.1,
    swingDur: 0.085,
    bodyF0: 185,
    bodyF1: 62,
    bodyDur: 0.1,
    contactFreq: 3100,
    ringFreqs: [1920, 3050],
    anticipation: 'wood',
  },
  glaive: {
    category: 'glaive',
    weight: 'heavy',
    damageType: 'slashing',
    swingFreqs: [880, 1020, 1140, 940],
    swingQ: 1.5,
    swingDur: 0.16,
    bodyF0: 140,
    bodyF1: 44,
    bodyDur: 0.15,
    contactFreq: 2350,
    ringFreqs: [1340, 2180],
    anticipation: 'wood',
  },
  staff: {
    category: 'staff',
    weight: 'medium',
    damageType: 'crushing',
    swingFreqs: [920, 1080, 1180, 990],
    swingQ: 1.4,
    swingDur: 0.125,
    bodyF0: 155,
    bodyF1: 52,
    bodyDur: 0.12,
    contactFreq: 1750,
    ringFreqs: [520, 780],
    anticipation: 'wood',
  },
  bow: {
    category: 'bow',
    weight: 'light',
    damageType: 'ranged',
    swingFreqs: [2600, 3000, 3300, 2800],
    swingQ: 1.8,
    swingDur: 0.09,
    bodyF0: 195,
    bodyF1: 72,
    bodyDur: 0.07,
    contactFreq: 3600,
    ringFreqs: [420, 640],
    anticipation: 'bow',
  },
  wand: {
    category: 'wand',
    weight: 'light',
    damageType: 'magic',
    swingFreqs: [1600, 1900, 2100, 1750],
    swingQ: 2.6,
    swingDur: 0.1,
    bodyF0: 180,
    bodyF1: 65,
    bodyDur: 0.1,
    contactFreq: 2800,
    ringFreqs: [880, 1320],
    anticipation: 'magic',
  },
  fist: {
    category: 'fist',
    weight: 'light',
    damageType: 'crushing',
    swingFreqs: [1500, 1750, 1900, 1620],
    swingQ: 1.5,
    swingDur: 0.07,
    bodyF0: 170,
    bodyF1: 55,
    bodyDur: 0.09,
    contactFreq: 2200,
    ringFreqs: [],
    anticipation: 'leather',
  },
  natural: {
    category: 'natural',
    weight: 'medium',
    damageType: 'slashing',
    swingFreqs: [1400, 1650, 1850, 1520],
    swingQ: 1.6,
    swingDur: 0.09,
    bodyF0: 165,
    bodyF1: 54,
    bodyDur: 0.1,
    contactFreq: 2600,
    ringFreqs: [],
    anticipation: 'claw',
  },
};

export function weaponCategoryFromTemplate(templateId: string | undefined | null): WeaponCategory {
  if (!templateId) return 'fist';
  const id = templateId.toLowerCase();
  if (id.includes('wand')) return 'wand';
  if (id.includes('bow')) return 'bow';
  if (id.includes('staff') || id.includes('rod')) return 'staff';
  if (id.includes('dagger') || id.includes('dirk') || id.includes('sai') || id.includes('shiv')) return 'dagger';
  if (id.includes('rapier') || id.includes('foil') || id.includes('sabre')) return 'rapier';
  if (id.includes('greatsword') || id.includes('claymore')) return 'greatsword';
  if (id.includes('axe') || id.includes('halberd') || id.includes('cleaver')) return 'axe';
  if (id.includes('hammer') || id.includes('maul')) return 'hammer';
  if (id.includes('mace') || id.includes('flail') || id.includes('cudgel') || id.includes('morningstar')) return 'mace';
  if (id.includes('glaive')) return 'glaive';
  if (id.includes('spear') || id.includes('lance') || id.includes('pike')) return 'spear';
  if (id.includes('glove') || id.includes('knuckle') || id.includes('fist')) return 'fist';
  return 'sword';
}

const variantBag = new ShuffleBag([0, 1, 2, 3]);
const transientBag = new ShuffleBag([0, 1, 2]);

function vary(base: number, pct: number, override?: number): number {
  if (override !== undefined) return base * override;
  return base * (1 + (Math.random() * 2 - 1) * pct);
}

/** Moving air was as quiet as the room tone, so a miss made next to no sound (#2791): about 10 dB up. */
const AIR_LEVEL = 3.2;

/**
 * Synthesizes a multi-layered swing (Anticipation + Swing air displacement).
 * Never emits impact sounds; synchronized with animation windup/strike.
 */
export function synthesizeSwing(mixer: AudioMixer, opts: CombatSoundOptions): void {
  const ctx = mixer.getContext();
  const bufs = mixer.getBuffers();
  const cat = opts.weaponCategory ?? 'sword';
  const profile = WEAPON_PROFILES[cat] ?? WEAPON_PROFILES.sword;
  const layers: CombatLayerMask = { ...ALL_COMBAT_LAYERS, ...opts.layers };
  const variant = variantBag.next();
  const pitch = vary(1, 0.06, opts.pitchScale);
  const gainScale = vary(1, 0.1, opts.gainScale);
  const isPlayer = opts.isPlayer ?? true;
  const baseAt = ctx.currentTime + Math.max(0, opts.delay ?? 0);
  const out = mixer.sharedRoute({
    bus: isPlayer ? 'playerCombat' : 'enemyCombat',
    pan: opts.pan,
    distance: opts.distance,
    isPlayer,
    reverbSend: layers.decay ? (isPlayer ? 0.25 : 0.45) : 0,
  });

  // 1. Anticipation layer: weapon draw, leather shift, bowstring tension, or magical gather
  if (layers.anticipation) {
    const antAt = Math.max(ctx.currentTime, baseAt - 0.035);
    const antGain = 0.045 * gainScale * AIR_LEVEL;
    if (profile.anticipation === 'bow') {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: isPlayer ? 'playerCombat' : 'enemyCombat',
        type: 'bandpass',
        freq: 420 * pitch,
        sweepTo: 680 * pitch,
        q: 3.5,
        gain: antGain * 1.1,
        dur: 0.09,
        attack: 0.02,
        at: antAt,
        out,
      });
    } else if (profile.anticipation === 'metal') {
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus: isPlayer ? 'playerCombat' : 'enemyCombat',
        type: 'bandpass',
        freq: 3400 * pitch,
        sweepTo: 4800 * pitch,
        q: 6,
        gain: antGain * 0.6,
        dur: 0.055,
        attack: 0.01,
        at: antAt,
        out,
      });
    } else if (profile.anticipation === 'magic') {
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sine',
        f0: 360 * pitch,
        f1: 620 * pitch,
        gain: antGain * 0.7,
        dur: 0.09,
        attack: 0.03,
        at: antAt,
        out,
      });
    } else {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: isPlayer ? 'playerCombat' : 'enemyCombat',
        type: 'bandpass',
        freq: 820 * pitch,
        sweepTo: 540 * pitch,
        q: 1.8,
        gain: antGain * 0.85,
        dur: 0.06,
        attack: 0.015,
        at: antAt,
        out,
      });
    }
  }

  // 2. Swing layer: air displacement scaled to weapon size, weight, and velocity
  if (layers.swing) {
    const f0 = profile.swingFreqs[variant % profile.swingFreqs.length] * pitch;
    const sweepMult = profile.weight === 'heavy' ? 0.55 : profile.weight === 'light' ? 1.55 : 1.75;
    const swingGain = (profile.weight === 'heavy' ? 0.14 : profile.weight === 'light' ? 0.08 : 0.11) * gainScale * AIR_LEVEL;
    playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
      bus: isPlayer ? 'playerCombat' : 'enemyCombat',
      type: 'bandpass',
      freq: f0,
      sweepTo: Math.max(120, f0 * sweepMult),
      q: profile.swingQ,
      gain: swingGain,
      dur: profile.swingDur,
      attack: profile.weight === 'heavy' ? 0.04 : 0.015,
      at: baseAt,
      out,
    });

    // Daggers & fists get a quick second air flick
    if (cat === 'dagger' || cat === 'fist') {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus: isPlayer ? 'playerCombat' : 'enemyCombat',
        type: 'bandpass',
        freq: f0 * 1.12,
        sweepTo: f0 * 1.7,
        q: profile.swingQ,
        gain: swingGain * 0.72,
        dur: profile.swingDur * 0.85,
        attack: 0.01,
        at: baseAt + 0.075,
        out,
      });
    }

    // Bow release snap
    if (cat === 'bow') {
      playOsc(mixer, ctx, {
        bus: isPlayer ? 'playerCombat' : 'enemyCombat',
        type: 'triangle',
        f0: 210 * pitch,
        f1: 95 * pitch,
        gain: 0.085 * gainScale,
        dur: 0.09,
        attack: 0.003,
        at: baseAt,
        out,
      });
    }
  }
}

/**
 * Synthesizes a layered combat impact / outcome event:
 * Contact transient + Impact body + Material response + Resonance + Outcome modifiers.
 * Misses and dodges never play impact layers.
 */
export function synthesizeCombatImpact(mixer: AudioMixer, opts: CombatSoundOptions): void {
  const ctx = mixer.getContext();
  const bufs = mixer.getBuffers();
  const outcome: CombatOutcome = opts.outcome ?? (opts.crit ? 'crit' : 'hit');
  const cat = opts.weaponCategory ?? 'sword';
  const profile = WEAPON_PROFILES[cat] ?? WEAPON_PROFILES.sword;
  const material: TargetMaterial = opts.material ?? 'flesh';
  const layers: CombatLayerMask = { ...ALL_COMBAT_LAYERS, ...opts.layers };
  const isPlayer = opts.isPlayer ?? true;
  const pitch = vary(1, 0.055, opts.pitchScale);
  const gainScale = vary(1, 0.09, opts.gainScale);
  const intensity = Math.max(0.4, Math.min(2, opts.intensity ?? 1));
  const at = Math.max(0, ctx.currentTime + Math.max(0, opts.delay ?? 0) + (Math.random() - 0.5) * 0.004);

  const bus = isPlayer ? 'playerCombat' : 'enemyCombat';
  const surfaceReverbBoost = opts.surface === 'marble' ? 0.16 : opts.surface === 'grate' ? 0.1 : 0;
  const out = mixer.sharedRoute({
    bus,
    pan: opts.pan,
    distance: opts.distance,
    isPlayer,
    reverbSend: layers.decay ? Math.min(1, (isPlayer ? 0.35 : 0.6) + surfaceReverbBoost) : 0,
  });

  // --- Non-contact outcomes: Miss & Dodge ---
  if (outcome === 'miss') {
    if (layers.swing) {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'bandpass',
        freq: profile.swingFreqs[0] * 0.9 * pitch,
        sweepTo: profile.swingFreqs[0] * 0.55 * pitch,
        q: 1.4,
        gain: 0.075 * gainScale * AIR_LEVEL,
        dur: profile.swingDur * 1.15,
        attack: 0.02,
        at,
        out,
      });
    }
    return;
  }

  if (outcome === 'dodge') {
    if (layers.swing) {
      // Quick cloth sidestep + light boot shuffle
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'highpass',
        freq: 1400 * pitch,
        sweepTo: 600 * pitch,
        q: 1.1,
        gain: 0.065 * gainScale * AIR_LEVEL,
        dur: 0.09,
        attack: 0.008,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'bandpass',
        freq: 950 * pitch,
        q: 2.2,
        gain: 0.045 * gainScale * AIR_LEVEL,
        dur: 0.055,
        attack: 0.005,
        at: at + 0.03,
        out,
      });
    }
    return;
  }

  const isCrit = outcome === 'crit' || Boolean(opts.crit);
  const isKilling = outcome === 'killing_blow' || Boolean(opts.killingBlow);
  const isBlock = outcome === 'block';
  const isParry = outcome === 'parry';
  const isAbsorb = outcome === 'armor_absorb';
  const isResistant = outcome === 'resistant';
  const isVulnerable = outcome === 'vulnerable';
  const isGraze = outcome === 'graze';

  const dmgType: DamageType = opts.damageType ?? profile.damageType;
  const weight: WeaponWeight = opts.weight ?? profile.weight;
  const weightMult = weight === 'heavy' ? 1.32 : weight === 'light' ? 0.78 : 1.0;
  const outcomeGain =
    (isCrit ? 1.35 : isKilling ? 1.25 : isVulnerable ? 1.15 : isResistant ? 0.68 : isGraze ? 0.6 : isAbsorb ? 0.78 : 1.0) *
    intensity *
    gainScale;

  // 3. Contact layer: sharp initial collision transient
  if (layers.contact) {
    const tVar = transientBag.next();
    const contactFreq = profile.contactFreq * pitch * (isCrit ? 1.22 : isResistant ? 0.6 : 1);
    const contactGain = (isGraze ? 0.06 : isCrit ? 0.22 : 0.14) * outcomeGain;
    playFilteredNoise(mixer, ctx, tVar === 0 ? bufs.crackle : bufs.whiteNoise, {
      bus,
      type: dmgType === 'crushing' ? 'bandpass' : 'highpass',
      freq: contactFreq,
      q: dmgType === 'piercing' ? 3.0 : 1.4,
      gain: contactGain,
      dur: isCrit ? 0.028 : 0.016,
      attack: 0.001,
      at,
      out,
    });
  }

  // 4. Impact body layer: low-frequency physical weight & force
  if (layers.impactBody && !isParry && !isGraze) {
    const f0 = profile.bodyF0 * pitch * (isCrit ? 1.15 : 1);
    const f1 = profile.bodyF1 * pitch * (isCrit ? 0.8 : 1);
    const dur = profile.bodyDur * (isCrit ? 1.3 : 1);
    const bodyGain = (isResistant ? 0.09 : isAbsorb ? 0.11 : 0.18) * weightMult * outcomeGain;

    playOsc(mixer, ctx, {
      bus,
      type: 'triangle',
      f0,
      f1,
      gain: Math.min(0.32, bodyGain),
      dur,
      attack: 0.002,
      at,
      out,
    });

    // Sub-bass punch for heavy weapons, crits, and killing blows
    if (weight === 'heavy' || isCrit || isKilling) {
      playOsc(mixer, ctx, {
        bus,
        type: 'sine',
        f0: isCrit ? 115 * pitch : 88 * pitch,
        f1: 32 * pitch,
        gain: Math.min(0.28, (isCrit ? 0.22 : 0.15) * outcomeGain),
        dur: isCrit ? 0.21 : 0.15,
        attack: 0.002,
        at,
        out,
      });
    }
  }

  // A small speaker can't play the body above, so a hit also has a short slap in the range it can (#2791). Metal and
  // shields already ring there.
  if (layers.impactBody && !isParry && !isBlock) {
    playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
      bus,
      type: 'bandpass',
      freq: (dmgType === 'crushing' ? 1250 : 1900) * pitch,
      sweepTo: (dmgType === 'crushing' ? 700 : 1100) * pitch,
      q: 0.9,
      gain: Math.min(0.5, 0.3 * outcomeGain),
      dur: isCrit ? 0.11 : 0.08,
      attack: 0.002,
      at,
      out,
    });
  }

  // 5. Material response layer
  if (layers.materialResponse) {
    const mat: TargetMaterial = isBlock ? 'shield' : isParry ? 'metal' : isAbsorb ? 'leather' : material;
    synthesizeMaterialResponse(mixer, ctx, bufs, {
      bus,
      material: mat,
      dmgType,
      pitch,
      gain: outcomeGain * (isResistant ? 0.65 : 1),
      at,
      out,
      isParry,
      isCrit,
    });

    // Armor-weight foley on weapon clash (#72)
    if (opts.armorWeight === 'heavy') {
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'bandpass',
        freq: 2150 * pitch,
        q: 5.5,
        gain: 0.048 * outcomeGain,
        dur: 0.11,
        attack: 0.002,
        at: at + 0.004,
        out,
      });
      playOsc(mixer, ctx, {
        bus,
        type: 'triangle',
        f0: 430 * pitch,
        f1: 310 * pitch,
        gain: 0.04 * outcomeGain,
        dur: 0.12,
        attack: 0.002,
        at: at + 0.004,
        out,
      });
    } else if (opts.armorWeight === 'medium') {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'bandpass',
        freq: 1450 * pitch,
        q: 3.0,
        gain: 0.032 * outcomeGain,
        dur: 0.075,
        attack: 0.002,
        at: at + 0.004,
        out,
      });
    } else if (opts.armorWeight === 'light') {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'highpass',
        freq: 2600 * pitch,
        q: 1.0,
        gain: 0.028 * outcomeGain,
        dur: 0.055,
        attack: 0.002,
        at: at + 0.003,
        out,
      });
    }

    // Tile-surface clash resonance (#72)
    if (opts.surface === 'water') {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'lowpass',
        freq: 1350 * pitch,
        sweepTo: 460 * pitch,
        q: 1.2,
        gain: 0.05 * outcomeGain,
        dur: 0.14,
        attack: 0.005,
        at: at + 0.01,
        out,
      });
    } else if (opts.surface === 'gravel') {
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'highpass',
        freq: 2300 * pitch,
        q: 1.4,
        gain: 0.038 * outcomeGain,
        dur: 0.08,
        attack: 0.003,
        at: at + 0.008,
        out,
      });
    } else if (opts.surface === 'grate') {
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'bandpass',
        freq: 680 * pitch,
        q: 7.5,
        gain: 0.046 * outcomeGain,
        dur: 0.16,
        attack: 0.002,
        at: at + 0.006,
        out,
      });
    } else if (opts.surface === 'marble') {
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'bandpass',
        freq: 2800 * pitch,
        q: 3.2,
        gain: 0.036 * outcomeGain,
        dur: 0.12,
        attack: 0.002,
        at: at + 0.004,
        out,
      });
    }
  }

  // 6. Resonance layer: weapon metallic ring, upgrade sheen, legendary signature, crit accent
  if (layers.resonance) {
    const upgradeBonus = Math.min(10, opts.upgradeLevel ?? 0);
    const rarity = opts.rarityRank ?? 0;
    const hasRing = profile.ringFreqs.length > 0 && (material === 'metal' || material === 'shield' || material === 'stone' || isParry || isBlock || rarity >= 2 || upgradeBonus >= 2);
    if (hasRing) {
      const ringGain = (isParry || isBlock || material === 'metal' || material === 'shield' ? 0.055 : 0.018 + upgradeBonus * 0.002) * outcomeGain;
      profile.ringFreqs.forEach((hz, idx) => {
        playOsc(mixer, ctx, {
          bus,
          type: 'sine',
          f0: hz * pitch * (isParry ? 1.18 : 1),
          f1: hz * pitch * 0.985,
          gain: ringGain / (idx + 1),
          dur: (isParry ? 0.34 : 0.18) / (idx * 0.4 + 1),
          attack: 0.002,
          at,
          out,
        });
      });
    }

    // Subtle legendary sonic signature: warm resonant fifth shimmer
    if (opts.isLegendary && !isResistant) {
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sine',
        f0: 587.33 * pitch,
        f1: 584 * pitch,
        gain: 0.032 * outcomeGain,
        dur: 0.28,
        attack: 0.008,
        at: at + 0.01,
        out,
      });
      playOsc(mixer, ctx, {
        bus: 'magic',
        type: 'sine',
        f0: 880 * pitch,
        gain: 0.02 * outcomeGain,
        dur: 0.24,
        attack: 0.012,
        at: at + 0.015,
        out,
      });
    }

    // Vulnerable target extra bite
    if (isVulnerable) {
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus,
        type: 'bandpass',
        freq: 2800 * pitch,
        q: 2.2,
        gain: 0.08 * outcomeGain,
        dur: 0.09,
        attack: 0.003,
        at: at + 0.012,
        out,
      });
    }
  }

  // Killing blow: add a brief physical death collapse thud without clutter
  if (isKilling) {
    playFilteredNoise(mixer, ctx, bufs.brownNoise, {
      bus,
      type: 'lowpass',
      freq: 360 * pitch,
      sweepTo: 120 * pitch,
      q: 0.9,
      gain: 0.12 * outcomeGain,
      dur: 0.22,
      attack: 0.015,
      at: at + 0.07,
      out,
    });
  }

  // Sidechain ducking for crits, killing blows, and heavy player hits
  if (isCrit || isKilling || (weight === 'heavy' && intensity >= 1.15)) {
    mixer.duck(isCrit ? 0.35 : 0.45, isCrit ? 240 : 180);
  }
}

function synthesizeMaterialResponse(
  mixer: AudioMixer,
  ctx: AudioContext,
  bufs: ReturnType<AudioMixer['getBuffers']>,
  p: {
    bus: 'playerCombat' | 'enemyCombat';
    material: TargetMaterial;
    dmgType: DamageType;
    pitch: number;
    gain: number;
    at: number;
    out: AudioNode;
    isParry?: boolean;
    isCrit?: boolean;
  }
): void {
  const { bus, material, dmgType, pitch, gain, at, out } = p;
  switch (material) {
    case 'shield':
    case 'metal': {
      const base = material === 'shield' ? 920 : 1180;
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'bandpass',
        freq: (p.isParry ? 3800 : 2800) * pitch,
        q: 5.5,
        gain: 0.095 * gain,
        dur: p.isParry ? 0.16 : 0.09,
        attack: 0.002,
        at,
        out,
      });
      for (const [mult, g] of [[1, 0.065], [1.53, 0.04], [2.41, 0.024]] as const) {
        playOsc(mixer, ctx, {
          bus,
          type: 'triangle',
          f0: base * mult * pitch * (p.isParry ? 1.2 : 1),
          f1: base * mult * 0.985 * pitch,
          gain: g * gain,
          dur: p.isParry ? 0.28 : 0.16,
          attack: 0.002,
          at,
          out,
        });
      }
      break;
    }
    case 'bone': {
      // Dry brittle crack + hollow knock
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus,
        type: 'bandpass',
        freq: 2400 * pitch,
        q: 3.8,
        gain: 0.13 * gain,
        dur: 0.065,
        attack: 0.001,
        at,
        out,
      });
      playOsc(mixer, ctx, {
        bus,
        type: 'triangle',
        f0: 520 * pitch,
        f1: 280 * pitch,
        gain: 0.09 * gain,
        dur: 0.06,
        attack: 0.002,
        at,
        out,
      });
      break;
    }
    case 'leather': {
      // Dense muffled hide thud
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'lowpass',
        freq: 680 * pitch,
        sweepTo: 240 * pitch,
        q: 1.0,
        gain: 0.13 * gain,
        dur: 0.095,
        attack: 0.004,
        at,
        out,
      });
      break;
    }
    case 'stone': {
      // Heavy rock crunch + debris scatter
      playFilteredNoise(mixer, ctx, bufs.brownNoise, {
        bus,
        type: 'lowpass',
        freq: 950 * pitch,
        sweepTo: 260 * pitch,
        q: 1.1,
        gain: 0.16 * gain,
        dur: 0.12,
        attack: 0.002,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus,
        type: 'bandpass',
        freq: 1900 * pitch,
        q: 2.2,
        gain: 0.075 * gain,
        dur: 0.1,
        attack: 0.015,
        at: at + 0.02,
        out,
      });
      break;
    }
    case 'ooze': {
      // Wet organic squelch
      playOsc(mixer, ctx, {
        bus,
        type: 'sine',
        f0: 135 * pitch,
        f1: 340 * pitch,
        gain: 0.11 * gain,
        dur: 0.13,
        attack: 0.005,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'bandpass',
        freq: 650 * pitch,
        sweepTo: 1350 * pitch,
        q: 3.2,
        gain: 0.095 * gain,
        dur: 0.12,
        attack: 0.008,
        at,
        out,
      });
      break;
    }
    case 'spirit': {
      // Ethereal hollow sigh + phase-swept shimmer
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'bandpass',
        freq: 2600 * pitch,
        sweepTo: 820 * pitch,
        q: 3.8,
        gain: 0.085 * gain,
        dur: 0.22,
        attack: 0.015,
        at,
        out,
      });
      playOsc(mixer, ctx, {
        bus,
        type: 'sine',
        f0: 660 * pitch,
        f1: 320 * pitch,
        gain: 0.045 * gain,
        dur: 0.2,
        attack: 0.01,
        at,
        out,
      });
      break;
    }
    case 'chitin': {
      // Hard shell double-crack
      playFilteredNoise(mixer, ctx, bufs.crackle, {
        bus,
        type: 'bandpass',
        freq: 1750 * pitch,
        q: 2.8,
        gain: 0.12 * gain,
        dur: 0.055,
        attack: 0.002,
        at,
        out,
      });
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'bandpass',
        freq: 2550 * pitch,
        q: 3.4,
        gain: 0.075 * gain,
        dur: 0.045,
        attack: 0.002,
        at: at + 0.025,
        out,
      });
      break;
    }
    case 'barrier': {
      // Magical ward deflection: harmonic shimmer + energy snap
      playFilteredNoise(mixer, ctx, bufs.whiteNoise, {
        bus,
        type: 'highpass',
        freq: 3200 * pitch,
        q: 2.0,
        gain: 0.08 * gain,
        dur: 0.11,
        attack: 0.002,
        at,
        out,
      });
      for (const hz of [740, 1110, 1665]) {
        playOsc(mixer, ctx, {
          bus,
          type: 'sine',
          f0: hz * pitch,
          f1: hz * 0.96 * pitch,
          gain: 0.035 * gain,
          dur: 0.2,
          attack: 0.004,
          at,
          out,
        });
      }
      break;
    }
    case 'wood':
    case 'env': {
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'bandpass',
        freq: 540 * pitch,
        sweepTo: 280 * pitch,
        q: 2.6,
        gain: 0.13 * gain,
        dur: 0.09,
        attack: 0.002,
        at,
        out,
      });
      playOsc(mixer, ctx, {
        bus,
        type: 'triangle',
        f0: 210 * pitch,
        f1: 110 * pitch,
        gain: 0.09 * gain,
        dur: 0.08,
        attack: 0.002,
        at,
        out,
      });
      break;
    }
    default: {
      // Flesh: dampened organic thud + subtle tear/slap for slashing/piercing
      playFilteredNoise(mixer, ctx, bufs.pinkNoise, {
        bus,
        type: 'lowpass',
        freq: (dmgType === 'slashing' ? 1600 : 1050) * pitch,
        sweepTo: 230 * pitch,
        q: 1.0,
        gain: 0.14 * gain,
        dur: p.isCrit ? 0.15 : 0.1,
        attack: 0.003,
        at,
        out,
      });
      break;
    }
  }
}

export function clampAudioTime(ctx: AudioContext, at: number): number {
  const safe = Number.isFinite(at) ? at : ctx.currentTime;
  return Math.max(0, safe);
}

/** Up to `peak` over the attack, then away to nothing by the end. */
function shapeVolume(volume: AudioParam, peak: number, at: number, dur: number, attack: number): void {
  volume.setValueAtTime(0.0001, at);
  volume.linearRampToValueAtTime(Math.max(0.0002, peak), at + Math.min(dur * 0.5, attack));
  volume.exponentialRampToValueAtTime(0.0001, at + dur);
}

export function playFilteredNoise(
  mixer: AudioMixer,
  ctx: AudioContext,
  buffer: AudioBuffer,
  opts: {
    bus: 'playerCombat' | 'enemyCombat' | 'magic' | 'enemyVoice' | 'ambience' | 'music' | 'ui';
    type: BiquadFilterType;
    freq: number;
    sweepTo?: number;
    q?: number;
    gain: number;
    dur: number;
    attack?: number;
    at: number;
    out: AudioNode;
  }
): void {
  const at = clampAudioTime(ctx, opts.at);
  const stopAt = at + opts.dur + 0.025;
  const voice = mixer.claimVoice(opts.bus, at, stopAt, opts.bus === 'playerCombat' ? 3 : 2);
  if (!voice) return;
  const strip = mixer.takeStrip(true, opts.out, stopAt);
  const f = strip.filter!;
  f.type = opts.type;
  f.frequency.setValueAtTime(Math.max(30, opts.freq), at);
  if (opts.sweepTo) {
    f.frequency.exponentialRampToValueAtTime(Math.max(30, opts.sweepTo), at + opts.dur);
  }
  f.Q.value = opts.q ?? 1;
  shapeVolume(strip.gain.gain, opts.gain, at, opts.dur, opts.attack ?? 0.004);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(f);

  voice.stop = () => {
    strip.freeAt = 0;
    src.stop();
  };
  src.start(at, Math.random() * Math.max(0, buffer.duration - opts.dur - 0.05));
  src.stop(stopAt);
}

export function playOsc(
  mixer: AudioMixer,
  ctx: AudioContext,
  opts: {
    bus: 'playerCombat' | 'enemyCombat' | 'magic' | 'enemyVoice' | 'ambience' | 'music' | 'ui';
    type: OscillatorType;
    f0: number;
    f1?: number;
    gain: number;
    dur: number;
    attack?: number;
    at: number;
    out: AudioNode;
  }
): void {
  const at = clampAudioTime(ctx, opts.at);
  const stopAt = at + opts.dur + 0.025;
  const voice = mixer.claimVoice(opts.bus, at, stopAt, opts.bus === 'playerCombat' ? 3 : 2);
  if (!voice) return;
  const osc = ctx.createOscillator();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(Math.max(20, opts.f0), at);
  if (opts.f1) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), at + opts.dur);
  }
  const strip = mixer.takeStrip(false, opts.out, stopAt);
  shapeVolume(strip.gain.gain, opts.gain, at, opts.dur, opts.attack ?? 0.003);
  osc.connect(strip.gain);

  voice.stop = () => {
    strip.freeAt = 0;
    osc.stop();
  };
  osc.start(at);
  osc.stop(stopAt);
}
