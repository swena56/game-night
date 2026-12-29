import type { GameState } from '../core/types';
import type { TargetMode } from './targeting';

export type ActiveModal =
  | 'pause'
  | 'none'
  | 'swap'
  | 'inventory'
  | 'alchemy'
  | 'shop'
  | 'shrine'
  | 'meeting'
  | 'challenge'
  | 'station'
  | 'hero'
  | 'journal'
  | 'inscription'
  | 'inscriptionCodex'
  | 'debug'
  | 'quest'
  | 'classSelect'
  | 'settings'
  | 'shortcuts'
  | 'rules'
  | 'look'
  | 'report'
  | 'coop'
  | 'trade';

/**
 * Full-screen / backdrop-covered modal identifiers. When any of these is active,
 * the 3D scene behind it is obscured and can safely pause rendering.
 */
export const FULLSCREEN_BLOCKING_MODALS: ReadonlySet<ActiveModal> = new Set<ActiveModal>([
  'pause',
  'swap',
  'inventory',
  'alchemy',
  'shop',
  'shrine',
  'meeting',
  'challenge',
  'station',
  'hero',
  'journal',
  'inscription',
  'inscriptionCodex',
  'debug',
  'quest',
  'classSelect',
  'settings',
  'shortcuts',
  'rules',
  'look',
  'report',
  'coop',
  'trade',
]);

export interface BlockingModalState {
  modal: ActiveModal;
  titleOpen?: boolean;
  sandboxOpen?: boolean;
  replayOpen?: boolean;
  abandonAsk?: boolean;
  chasmPrompt?: boolean;
  lateRun?: boolean;
  showEndModal?: boolean;
  runStatus?: GameState['status'];
  hasBoonOffer?: boolean;
  hasRelicOffer?: boolean;
  hasPrepOffer?: boolean;
  hasEdgeOffer?: boolean;
  hasRushDraft?: boolean;
  hasLevelUpOffer?: boolean;
  hasCrownOffer?: boolean;
  hasMatchResults?: boolean;
  hasDescent?: boolean;
  hasCacheOffer?: boolean;
  hasReturnCard?: boolean;
}

/**
 * Pure classifier: returns `true` when a full-screen overlay or modal backdrop
 * covers the 3D viewport (Backpack, Shop, Settings, Journal, Archive/Codex,
 * Replay, Bestiary, Sanctuary/Hearth, Title, Pause, Run Summary, Prompts, etc.).
 *
 * Returns `false` during live gameplay, targeting, HUD popovers/tips, and
 * unobstructed death/ending animations (before `showEndModal` opens).
 */
export function hasBlockingModal(state: BlockingModalState): boolean {
  if (state.modal !== 'none' && FULLSCREEN_BLOCKING_MODALS.has(state.modal)) return true;
  if (state.titleOpen) return true;
  if (state.sandboxOpen) return true;
  if (state.replayOpen) return true;
  if (state.abandonAsk) return true;
  if (state.chasmPrompt) return true;
  if (state.lateRun) return true;
  if (state.hasBoonOffer) return true;
  if (state.hasRelicOffer) return true;
  if (state.hasPrepOffer) return true;
  if (state.hasEdgeOffer) return true;
  if (state.hasRushDraft) return true;
  if (state.hasLevelUpOffer) return true;
  if (state.hasCrownOffer) return true;
  if (state.hasMatchResults) return true;
  if (state.hasDescent) return true;
  if (state.hasCacheOffer) return true;
  if (state.hasReturnCard) return true;
  if (state.showEndModal && state.runStatus && state.runStatus !== 'playing') return true;
  return false;
}

export interface EscapeContext {
  titleOpen: boolean;
  photoMode: boolean;
  abandonAsk: boolean;
  sandboxOpen: boolean;
  replayOpen: boolean;
  modal: ActiveModal;
  /** The choice of a talent, drawn from the run's state and not from `modal`: Escape puts it off. */
  levelUpOpen: boolean;
  chasmPrompt: boolean;
  tipOpen: boolean;
  ctxTip: boolean;
  targetMode: TargetMode;
  mapOpen: boolean;
  menuOpen: boolean;
}

export type EscapeAction =
  | 'exitPhotoMode'
  | 'closeAbandonAsk'
  | 'closeSandbox'
  | 'closeReplay'
  | 'closeModal'
  | 'laterLevelUp'
  | 'closeChasmPrompt'
  | 'dismissTips'
  | 'closeCtxTip'
  | 'cancelTargetMode'
  | 'closeMap'
  | 'closeMenu'
  | 'openPause';

/**
 * Unified Escape-key dismissal priority stack: closes exactly one top-most
 * layer before falling through to opening the Pause menu.
 */
export function resolveEscapeAction(ctx: EscapeContext): EscapeAction {
  if (ctx.titleOpen) {
    if (ctx.abandonAsk) return 'closeAbandonAsk';
    if (ctx.sandboxOpen) return 'closeSandbox';
    if (ctx.replayOpen) return 'closeReplay';
    return 'closeModal';
  }
  if (ctx.photoMode) return 'exitPhotoMode';
  if (ctx.abandonAsk) return 'closeAbandonAsk';
  if (ctx.sandboxOpen) return 'closeSandbox';
  if (ctx.replayOpen) return 'closeReplay';
  if (ctx.modal !== 'none') return 'closeModal';
  if (ctx.levelUpOpen) return 'laterLevelUp';
  if (ctx.chasmPrompt) return 'closeChasmPrompt';
  if (ctx.tipOpen) return 'dismissTips';
  if (ctx.ctxTip) return 'closeCtxTip';
  if (ctx.targetMode) return 'cancelTargetMode';
  if (ctx.mapOpen) return 'closeMap';
  if (ctx.menuOpen) return 'closeMenu';
  return 'openPause';
}

export interface GameplayKeyBlockContext {
  modal: ActiveModal;
  titleOpen: boolean;
  windowInWay: boolean;
  abandonAsk: boolean;
  sandboxOpen: boolean;
  replayOpen: boolean;
  ready: boolean;
  hasCrownOffer: boolean;
  hasBoonOffer: boolean;
}

/** Returns `true` when gameplay hotkeys (movement, actions, quickslots) must be suppressed. */
export function isGameplayKeyBlocked(ctx: GameplayKeyBlockContext): boolean {
  return (
    ctx.modal !== 'none' ||
    ctx.titleOpen ||
    ctx.windowInWay ||
    ctx.abandonAsk ||
    ctx.sandboxOpen ||
    ctx.replayOpen ||
    !ctx.ready ||
    ctx.hasCrownOffer ||
    ctx.hasBoonOffer
  );
}
