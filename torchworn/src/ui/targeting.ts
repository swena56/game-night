import type { GameEngine } from '../core/engine';
import type { CoopGameState, PartyOrderKind, PingKind, PlayerCommand } from '../core/coopTypes';
import { kickOutcome, type KickOutcome } from '../core/combatTactics';
import { chebyshev, getTile } from '../core/fov';
import { weaponArtBlock, weaponArtTargets } from '../core/actions/heroActions';
import { throwArea } from '../core/throwArea';
import { pickArtTarget } from './aimPick';
import { visibleAimRivals } from './aimRivals';
import { matesCaught } from './mates';

export type TargetMode =
  | null
  | { kind: 'throw'; itemId: string }
  | { kind: 'zap'; itemId: string }
  | { kind: 'duelist' }
  | { kind: 'kick' }
  | { kind: 'flare' }
  | { kind: 'spirit_spark' };

/** Things with a use of their own on whoever holds them (engine.zapItem): Enter without moving the marker means yourself. */
export const worksOnSelf = (item: { templateId: string } | null | undefined): boolean => item?.templateId === 'holy_tome';

export interface KickChoice {
  x: number;
  y: number;
  name: string;
  outcome: KickOutcome;
}

/** The action button, keyboard, banner and board all use the viewer's current targets. */
export function getKickChoices(eng: GameEngine, cs: CoopGameState | null): KickChoice[] {
  const hero = eng.state.hero;
  const floor = eng.getFloor();
  const targets = [
    ...eng.getKickTargets().filter((e) => getTile(floor, e.x, e.y)?.visible),
    ...visibleAimRivals(cs, hero.id).filter((r) => chebyshev(hero.x, hero.y, r.x, r.y) === 1),
  ];
  const heroes = cs ? Object.values(cs.heroes).filter((h) => h && !h.dead) : [hero];
  return targets.map((target) => ({
    x: target.x, y: target.y,
    name: 'playerName' in target ? target.playerName : target.name,
    outcome: kickOutcome(floor, hero.x, hero.y, target, { heroes }),
  }));
}

export type RendererTargetingSpec =
  | null
  | { kind: 'adjacent'; kicks: KickChoice[] }
  | { kind: 'enemy'; range: number }
  | { kind: 'line'; aoe: number; hurtsYou?: boolean; strikesKegs?: boolean };

/** Compute the tactical overlay specification to push into `DungeonRenderer.setTargeting`. */
export function resolveRendererTargeting(
  mode: TargetMode,
  eng: GameEngine | null,
  cs: CoopGameState | null = null
): RendererTargetingSpec {
  if (!mode) return null;
  if (mode.kind === 'kick') return { kind: 'adjacent', kicks: eng ? getKickChoices(eng, cs) : [] };
  if (mode.kind === 'duelist') {
    return { kind: 'enemy', range: eng?.getWeaponArtInfo().range ?? 1 };
  }
  if (mode.kind === 'flare') return { kind: 'line', aoe: 3 };
  if (mode.kind === 'spirit_spark') return { kind: 'line', aoe: 2 };
  const inv = eng?.state.hero.inventory ?? [];
  const item = inv.find((i) => i.id === mode.itemId);
  const area =
    item && eng && (mode.kind === 'throw' || item.category === 'wand')
      ? throwArea(item, eng.isItemIdentified(item))
      : null;
  return {
    kind: 'line', aoe: area?.radius ?? 0, hurtsYou: area?.hurtsYou,
    strikesKegs: mode.kind === 'zap' || item?.category === 'thrown',
  };
}

/**
 * A tap while aiming a Weapon Art or kick that can't land keeps aim mode on and says why,
 * instead of spending the attempt and dropping out. Returns `null` when the tap is valid.
 */
export function getAimRefusal(
  eng: GameEngine,
  mode: NonNullable<TargetMode>,
  tx: number,
  ty: number,
  coopState: CoopGameState | null
): string | null {
  if (mode.kind !== 'duelist' && mode.kind !== 'kick') return null;
  const hero = eng.state.hero;
  const floor = eng.getFloor();
  const rival = visibleAimRivals(coopState, hero.id).find((h) => h.x === tx && h.y === ty);
  const foe =
    rival ??
    floor.enemies.find(
      (e) => e.hp > 0 && !e.isAlly && e.x === tx && e.y === ty && getTile(floor, tx, ty)?.visible
    );
  if (mode.kind === 'kick') {
    if (!foe) return 'Tap a ringed foe next to you to kick it.';
    return Math.max(Math.abs(tx - hero.x), Math.abs(ty - hero.y)) === 1
      ? null
      : 'Kick only reaches a foe right next to you.';
  }
  const art = eng.getWeaponArtInfo();
  if (!foe) return `Tap a ringed foe for ${art.name}.`;
  const why = weaponArtBlock(floor, hero, art.range, tx, ty);
  return why ? `${art.name}: ${why}` : null;
}

/** Eligible Weapon Art targets: visible enemies in range plus visible hostile rivals in PvP. */
export function getWeaponArtCandidates(
  eng: GameEngine,
  coopState: CoopGameState | null
): { targets: { x: number; y: number; hp: number }[]; artName: string; range: number } {
  const hero = eng.state.hero;
  const floor = eng.getFloor();
  const art = eng.getWeaponArtInfo();
  const ts = weaponArtTargets(floor, hero, art.range, eng.getVisibleEnemies());
  const rivals = visibleAimRivals(coopState, hero.id).filter(
    (h) => !weaponArtBlock(floor, hero, art.range, h.x, h.y)
  );
  return { targets: [...ts, ...rivals], artName: art.name, range: art.range };
}

export type WeaponArtResolution =
  | { action: 'fire'; x: number; y: number }
  | { action: 'aim' }
  | { action: 'toast'; text: string };

/**
 * Weapon Art activation state machine:
 * - 1 foe in reach: fire immediately
 * - 0 foes in reach: toast explanation (spends nothing)
 * - >1 foes and already aiming duelist: strike marked/nearest foe via `pickArtTarget`
 * - >1 foes and not aiming: open duelist aim mode
 */
export function resolveWeaponArtActivation(
  eng: GameEngine,
  coopState: CoopGameState | null,
  currentMode: TargetMode,
  reticle: { x: number; y: number } | null
): WeaponArtResolution {
  const hero = eng.state.hero;
  const { targets, artName, range } = getWeaponArtCandidates(eng, coopState);
  if (targets.length === 1) {
    return { action: 'fire', x: targets[0].x, y: targets[0].y };
  }
  if (targets.length === 0) {
    return {
      action: 'toast',
      text:
        range === 1
          ? `${artName}: no foe next to you (a wall corner blocks diagonal blows).`
          : `${artName}: no foe within ${range} tiles.`,
    };
  }
  if (currentMode?.kind === 'duelist') {
    const picked = pickArtTarget(hero, targets, reticle);
    if (picked) return { action: 'fire', x: picked.x, y: picked.y };
  }
  return { action: 'aim' };
}

export type QuickslotAimResolution =
  | { action: 'aim'; mode: NonNullable<TargetMode> }
  | { action: 'fire'; x: number; y: number }
  | { action: 'toast'; text: string };

/**
 * Quickslot throw/zap activation:
 * - First press enters aim mode for that item
 * - Second press while aiming the same item fires at the nearest visible foe/rival
 */
export function resolveQuickslotAim(
  eng: GameEngine,
  coopState: CoopGameState | null,
  currentMode: TargetMode,
  kind: 'throw' | 'zap',
  itemId: string
): QuickslotAimResolution {
  if (currentMode?.kind !== kind || currentMode.itemId !== itemId) {
    return { action: 'aim', mode: { kind, itemId } };
  }
  const hero = eng.state.hero;
  const targets = [
    ...eng.getVisibleEnemies().filter((enemy) => !enemy.isAlly),
    ...visibleAimRivals(coopState, hero.id),
  ];
  targets.sort(
    (a, b) => Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y)
  );
  if (!targets.length) {
    return { action: 'toast', text: 'No visible target nearby. Tap a tile to aim.' };
  }
  return { action: 'fire', x: targets[0].x, y: targets[0].y };
}

/**
 * Co-op friendly-fire guard: fire, gas, and kegs can catch teammates.
 * First tap returns a warning and key; repeating the same tap confirms the shot.
 */
export function checkCoopFriendlyFire(
  eng: GameEngine,
  cs: CoopGameState,
  playerId: string,
  mode: NonNullable<TargetMode>,
  tx: number,
  ty: number,
  previousWarnKey: string | null
): { warn: false; nextKey: null } | { warn: true; message: string; nextKey: string } {
  const hero = eng.state.hero;
  const aimed =
    'itemId' in mode
      ? [...hero.inventory, hero.equipment.weapon].find((i) => i?.id === mode.itemId) ?? undefined
      : undefined;
  const mates = cs.match
    ? []
    : cs.heroOrder
        .filter((id) => id !== playerId)
        .map((id) => cs.heroes[id])
        .filter((h) => h && !h.dead && !h.downed);
  const caught = matesCaught(eng.getFloor(), mates, hero, { x: tx, y: ty }, {
    kind: mode.kind,
    item: aimed,
    known: aimed ? eng.isItemIdentified(aimed) : false,
  });
  const aimKey = `${cs.currentDepth}:${cs.turnId}:${playerId}:${mode.kind}:${aimed?.id ?? ''}:${tx},${ty}:${caught.join()}`;
  if (caught.length && previousWarnKey !== aimKey) {
    return {
      warn: true,
      message: `${caught.join(' and ')} would be caught in that. Tap again to do it anyway.`,
      nextKey: aimKey,
    };
  }
  return { warn: false, nextKey: null };
}

/** Translate a confirmed targeting mode into a co-op `PlayerCommand`. */
export function buildCoopTargetCommand(
  mode: NonNullable<TargetMode>,
  tx: number,
  ty: number
): PlayerCommand | null {
  if (mode.kind === 'throw') return { type: 'throw_item', itemId: mode.itemId, tx, ty };
  if (mode.kind === 'zap') return { type: 'zap_item', itemId: mode.itemId, tx, ty };
  if (mode.kind === 'duelist') return { type: 'weapon_art', tx, ty };
  if (mode.kind === 'kick') return { type: 'kick', tx, ty };
  if (mode.kind === 'spirit_spark') return { type: 'spirit_spark', tx, ty };
  return null;
}

/** Execute a confirmed targeting mode against a solo `GameEngine`. */
export function executeSoloTargetMode(
  eng: GameEngine,
  mode: NonNullable<TargetMode>,
  tx: number,
  ty: number
): void {
  if (mode.kind === 'throw') eng.throwItem(mode.itemId, tx, ty);
  else if (mode.kind === 'zap') eng.zapItem(mode.itemId, tx, ty);
  else if (mode.kind === 'duelist') eng.useDuelistAbility(tx, ty);
  else if (mode.kind === 'kick') eng.kickAt(tx, ty);
  else if (mode.kind === 'flare') eng.tossFlare(tx, ty);
}

/** Returns `true` when any tile-picking mode (item/art aim, map ping, or bot order) is active. */
export function isAnyAimModeActive(
  targetMode: TargetMode,
  pingMode: PingKind | null,
  orderMode: { kind: PartyOrderKind; botId?: string } | null
): boolean {
  return Boolean(targetMode || pingMode || orderMode);
}
