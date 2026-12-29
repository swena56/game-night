import type { SimEvent } from '../core/types';
import type { CombatOutcome, CombatSoundOptions, DungeonAudio, FootSurface, WeaponCategory } from './sound';
import type { DamageType, WeaponWeight } from './types';
import { MOVE_TIMING } from '../render/combatAnim';

const KICK_LANDS = MOVE_TIMING.kick.duration * MOVE_TIMING.kick.impactAt;

/**
 * One mapping from game events to sounds, used by solo play (live engine events) and co-op (events
 * replayed from server packets), so both hear the same game.
 */
export interface AttackDescription {
  move: string;
  ranged: boolean;
  impactDelay: number;
  swingDelay: number;
  defenderMaterial: string;
  defenderIsHero: boolean;
  attackerIsEnemy: boolean;
  attackerKind: string;
  weaponCategory?: WeaponCategory;
  damageType?: DamageType;
  weight?: WeaponWeight;
  upgradeLevel?: number;
  rarityRank?: number;
  isLegendary?: boolean;
  enchant?: string;
  distance?: number;
  killingBlow?: boolean;
  defenderKind?: string;
  outcome?: CombatOutcome;
}

export interface EventSoundContext {
  /** Stereo pan -1..1 for a tile, from its screen position. */
  pan: (x: number, y: number) => number;
  /** Footstep surface for the tile a hero stepped onto. */
  footSurface: (x: number, y: number) => FootSurface;
  /** True for the local player's hero (and, in co-op, teammates' heroes for footsteps). */
  isHero: (actorId: string) => boolean;
  /** Local hero's max HP, to tell a heavy hit on you from a scratch. */
  heroMaxHp: number;
  heroId: string;
  heroPos?: { x: number; y: number };
  /** True when climbing back up with the Crown. */
  ascending?: boolean;
  /** Phase 3: how the renderer will show this attack (move, strike timing, what was struck). */
  describeAttack?: (ev: Extract<SimEvent, { type: 'attack' }>) => AttackDescription | undefined;
  /** Seconds until the rolling keg that causes this event arrives on screen. */
  blastWait?: (ev: SimEvent) => number;
  /** Return true when the renderer accepted a cue on its animation clock. */
  scheduleAttackCue?: (delay: number, cue: () => void, actorId?: string) => boolean;
}

export function playEventSound(aud: DungeonAudio, ev: SimEvent, c: EventSoundContext): void {
  switch (ev.type) {
    case 'actor_moved':
      if (c.isHero(ev.actorId)) {
        // your own steps sit in the middle; a teammate's come from where they walk, a little softer
        const own = ev.actorId === c.heroId || ev.actorId === 'hero';
        aud.playFootstep(c.footSurface(ev.toX, ev.toY), own ? 0 : c.pan(ev.toX, ev.toY), own ? 1 : 0.6);
      }
      return;
    case 'attack': {
      const pan = c.pan(ev.x, ev.y);
      const heavy = ev.hit && ev.defenderId === c.heroId && ev.damage >= Math.max(8, c.heroMaxHp * 0.18);
      const d = c.describeAttack?.(ev);
      if (!d) {
        if (ev.hit) aud.playHit(ev.crit || ev.surprise, pan, heavy);
        else aud.playMiss(pan);
        return;
      }
      const atStrikeTime = (delay: number, cue: (audioDelay: number) => void, actorId?: string) => {
        if (!c.scheduleAttackCue?.(delay, () => cue(0), actorId)) cue(delay);
      };
      const sharedOpts: CombatSoundOptions = {
        weaponCategory: d.weaponCategory,
        damageType: d.damageType,
        weight: d.weight,
        upgradeLevel: d.upgradeLevel,
        rarityRank: d.rarityRank,
        isLegendary: d.isLegendary,
        enchant: d.enchant,
        distance: d.distance,
        killingBlow: d.killingBlow,
        defenderKind: d.defenderKind,
        isPlayer: !d.attackerIsEnemy,
        intensity: heavy ? 1.3 : ev.graze ? 0.65 : 1,
      };
      // the swing or release (by weapon or body), a voice from monsters now and then, then what it struck at the contact/arrival frame
      atStrikeTime(d.swingDelay, (delay) => aud.playSwing(d.move, pan, delay, d.attackerIsEnemy ? 0.75 : 1, sharedOpts), ev.attackerId);
      if (d.attackerIsEnemy && d.attackerKind && Math.random() < 0.45) aud.playCreature(d.attackerKind, pan, 0);
      if (!ev.hit) {
        const missOutcome: CombatOutcome = d.defenderIsHero ? 'dodge' : 'miss';
        atStrikeTime(d.impactDelay, (delay) => aud.playMiss(pan, { ...sharedOpts, delay, outcome: missOutcome }), ev.defenderId);
      } else if (ev.damage <= 0) {
        const mat = d.defenderIsHero || d.defenderMaterial === 'metal' ? 'shield' : d.defenderMaterial;
        atStrikeTime(
          d.impactDelay,
          (delay) => aud.playImpact(mat, false, pan, delay, false, { ...sharedOpts, outcome: d.outcome ?? 'block' }),
          ev.defenderId
        );
      } else {
        const outcome: CombatOutcome =
          d.outcome ??
          (d.killingBlow ? 'killing_blow' : ev.crit || ev.surprise ? 'crit' : ev.graze ? 'graze' : 'hit');
        atStrikeTime(
          d.impactDelay,
          (delay) => aud.playImpact(d.defenderMaterial, ev.crit || ev.surprise, pan, delay, heavy, { ...sharedOpts, outcome }),
          ev.defenderId
        );
      }
      return;
    }
    case 'kick': {
      // the leg first, then the boot landing on the same frame as on screen; a keg answers for itself
      const pan = c.pan(ev.x, ev.y);
      aud.playSwing('unarmed', pan, 0, 0.8);
      if (!ev.targetId) return;
      const thud = (delay: number) => aud.playImpact('flesh', false, pan, delay, true);
      if (!c.scheduleAttackCue?.(KICK_LANDS, () => thud(0), ev.targetId)) thud(KICK_LANDS);
      return;
    }
    case 'door_toggled':
      aud.playDoor(c.pan(ev.x, ev.y));
      return;
    case 'region_fx':
      aud.playWorks(ev.kind, c.pan(ev.x, ev.y));
      return;
    case 'door_battered':
      if (ev.broken) aud.playImpact('wood', true, c.pan(ev.x, ev.y), 0, true);
      else aud.playDoor(c.pan(ev.x, ev.y));
      return;
    case 'item_pickup':
      if (/\bgold\b/i.test(ev.itemName)) aud.playCoins(ev.gold, ev.hoard);
      else if ((ev.rarity ?? 0) >= 2) aud.playRareFind(ev.rarity ?? 2);
      else aud.playPickup();
      return;
    case 'transaction':
      aud.playTrade(ev.kind);
      return;
    case 'merchant_met':
      aud.playMerchantMet(ev.kind);
      return;
    case 'level_up':
      aud.playLevelUp();
      return;
    case 'zap_fx':
      aud.playWandZap(ev.wandKind, c.pan(ev.toX, ev.toY));
      return;
    case 'gear_trigger':
      // the hero's own gear only, and quiet: it plays under the blow that set it off
      if (ev.heroId === c.heroId) aud.playGearTrigger(ev.theme);
      return;
    case 'combo_assist':
      if (ev.attackerId === c.heroId || ev.setterId === c.heroId) aud.playGearTrigger('spark');
      return;
    case 'item_upgraded':
      aud.playUpgradeChime();
      return;
    case 'region_enter':
      aud.playRegionEnter();
      return;
    case 'boss_attack':
      if (ev.kind) aud.playGuardian?.(ev.kind, ev.result === 'broken' ? 'broken' : 'land', ev.pose, c.pan(ev.x, ev.y));
      return;
    case 'boss_fallen':
      aud.playGuardian?.(ev.kind, 'fall', undefined, c.pan(ev.x, ev.y));
      return;
    case 'sconce_snuffed':
      aud.playGuardian?.('razor_phantom', 'snuff', undefined, c.pan(ev.x, ev.y));
      return;
    case 'boss_telegraph':
      if (ev.kind && ev.pose && aud.playGuardian?.(ev.kind, ev.stage === 2 ? 'hold' : 'warn', ev.pose, c.pan(ev.x, ev.y))) return;
      aud.playBossTelegraph(c.pan(ev.x, ev.y), ev.label);
      return;
    case 'boss_phase':
      if (ev.kind) aud.playGuardian?.(ev.kind, 'stage', undefined, c.pan(ev.x, ev.y));
      if (typeof aud.playBossPhaseTransition === 'function') {
        aud.playBossPhaseTransition(ev.phase, c.pan(ev.x, ev.y));
      } else {
        aud.playBossTelegraph(c.pan(ev.x, ev.y), ev.name);
      }
      return;
    case 'boss_ward_broken':
      aud.playExplosion(c.pan(ev.x, ev.y), true);
      return;
    case 'damage':
      if ((ev.source || '').toLowerCase().includes('bleed')) aud.playBleedTick();
      return;
    case 'death':
      aud.cancelPendingCues?.(ev.actorId);
      aud.playDeath(ev.isHero);
      return;
    case 'trap_triggered':
      aud.playTrap(ev.kind, c.pan(ev.x, ev.y));
      return;
    case 'explosion': {
      const bang = () => aud.playExplosion(c.pan(ev.x, ev.y), ev.radius >= 2);
      const wait = c.blastWait?.(ev) ?? 0;
      if (wait <= 0 || !c.scheduleAttackCue?.(wait, bang)) bang();
      return;
    }
    case 'barrel_rolled':
      aud.playImpact('wood', false, c.pan(ev.fromX, ev.fromY));
      return;
    case 'chest_opened':
      aud.playChestOpen();
      return;
    case 'enemy_alert':
      if (ev.state === 'alert') aud.playAlert(c.pan(ev.x, ev.y));
      else if (ev.state === 'suspicious') aud.playGlimpse?.(c.pan(ev.x, ev.y));
      return;
    case 'floor_changed':
      aud.cancelPendingCues?.();
      aud.playStairs(!c.ascending);
      return;
    case 'heal':
      // regrowth ticks heal 1 HP a step; only real heals get the chime
      if (ev.amount >= 3 && ev.targetId === c.heroId) aud.playHeal(c.pan(ev.x, ev.y));
      return;
    case 'projectile':
      // a styled bolt from your own tile is a wand/bow shot, which its zap_fx event already voices
      if (ev.style && c.heroPos && ev.fromX === c.heroPos.x && ev.fromY === c.heroPos.y) return;
      if (ev.style === 'lightning') aud.playLightning(c.pan(ev.toX, ev.toY));
      else aud.playThrow(ev.style, c.pan(ev.fromX, ev.fromY));
      return;
    case 'distant_sound':
      // an unseen foe heard in the dark: its voice, soft and from its side of the screen
      aud.playCreature(ev.kind, c.pan(ev.x, ev.y), 0, 0.45);
      return;
    case 'psyche':
      // only the hero whose mind it is hears it
      if (ev.heroId === c.heroId) aud.playPsyche(ev.cue, c.pan(ev.x, ev.y), ev.tier, c.heroPos ? c.footSurface(c.heroPos.x, c.heroPos.y) : 'stone');
      return;
    case 'hollow_stir':
      aud.playHollow(ev.phase, c.pan(ev.x, ev.y));
      return;
    case 'echo':
      aud.playEcho(c.pan(ev.x, ev.y), ev.figures.length);
      return;
    case 'echo_replay':
      aud.playEcho(c.pan(ev.x, ev.y), 1);
      return;
    case 'veil_parted':
      aud.playEcho(c.pan(ev.x, ev.y), 0);
      return;
    case 'way_sensed':
      aud.playEcho(c.pan(ev.x, ev.y), 0);
      return;
    case 'way_opened':
      aud.playSearch(1);
      return;
    case 'meeting_answered':
      aud.playEcho(c.pan(ev.x, ev.y), 1);
      return;
    case 'sign_read':
    case 'spectral_read':
      aud.playSearch(1);
      return;
    case 'lightning_arc': {
      const p = ev.points[ev.points.length - 1];
      aud.playLightning(p ? c.pan(p.x, p.y) : 0);
      return;
    }
    case 'search_pulse':
      aud.playSearch(ev.found);
      return;
    case 'sconce_lit':
      aud.playIgnite(c.pan(ev.wx, ev.wy));
      return;
    case 'status_applied':
      aud.playStatus(ev.kind, c.pan(ev.x, ev.y));
      return;
    default:
      return;
  }
}
