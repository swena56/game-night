/**
 * #93: Customizable HUD layout & compact mobile mode.
 * Stores desktop/mobile layout preferences (compact action bar, thumb D-pad vs tap-to-move,
 * collapsible log panel) independently in localStorage.
 */

export type ActionBarMode = 'standard' | 'compact';
export type MobileInputMode = 'auto' | 'dpad' | 'tap';
export type HudDensityMode = 'auto' | 'compact' | 'full';

export interface HudLayoutPrefs {
  actionBarMode: ActionBarMode;
  mobileInputMode: MobileInputMode;
  logCollapsed: boolean;
  hudDensity: HudDensityMode;
  /** Optional dock buttons the player has put away (Bag and Menu always stay). */
  dockHidden: DockAction[];
  /** The corner map folded away on a big screen (small screens always open it on demand). */
  mapHidden: boolean;
  /** Which side the controls sit on when a phone is held sideways. */
  dockSide: 'right' | 'left';
}

/** Dock buttons a player can show or hide; each one also stays in the Menu. */
export const DOCK_ACTIONS = ['wait', 'search', 'sneak', 'explore', 'flare', 'rest'] as const;
export type DockAction = (typeof DOCK_ACTIONS)[number];
export const DOCK_LABEL: Record<DockAction, string> = { wait: 'Wait', search: 'Search', sneak: 'Sneak', explore: 'Explore', flare: 'Flare', rest: 'Rest' };

export const DEFAULT_HUD_LAYOUT: HudLayoutPrefs = {
  actionBarMode: 'standard',
  mobileInputMode: 'auto',
  logCollapsed: false,
  hudDensity: 'auto',
  dockHidden: ['rest'],
  mapHidden: false,
  dockSide: 'right',
};

const STORAGE_KEY = 'torchworn.hudLayout.v1';

export function loadHudLayout(): HudLayoutPrefs {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return { ...DEFAULT_HUD_LAYOUT };
    const parsed = JSON.parse(raw) as Partial<HudLayoutPrefs>;
    return {
      actionBarMode: parsed.actionBarMode === 'compact' ? 'compact' : 'standard',
      mobileInputMode:
        parsed.mobileInputMode === 'dpad' || parsed.mobileInputMode === 'tap' ? parsed.mobileInputMode : 'auto',
      logCollapsed: Boolean(parsed.logCollapsed),
      hudDensity:
        parsed.hudDensity === 'compact' || parsed.hudDensity === 'full' ? parsed.hudDensity : 'auto',
      dockHidden: Array.isArray(parsed.dockHidden) ? DOCK_ACTIONS.filter((a) => parsed.dockHidden!.includes(a)) : [...DEFAULT_HUD_LAYOUT.dockHidden],
      mapHidden: Boolean(parsed.mapHidden),
      dockSide: parsed.dockSide === 'left' ? 'left' : 'right',
    };
  } catch {
    return { ...DEFAULT_HUD_LAYOUT };
  }
}

export function saveHudLayout(prefs: HudLayoutPrefs): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function resolveCompactHud(prefs: HudLayoutPrefs, viewportWidth: number, viewportHeight: number): boolean {
  if (prefs.hudDensity === 'compact') return true;
  if (prefs.hudDensity === 'full') return false;
  return viewportWidth < 600 || viewportHeight < 500;
}

export function resolveMobileDpad(prefs: HudLayoutPrefs, legacyShowDpad: boolean, isTouchViewport: boolean): boolean {
  if (prefs.mobileInputMode === 'dpad') return true;
  if (prefs.mobileInputMode === 'tap') return false;
  return legacyShowDpad || isTouchViewport;
}

export function toggleLogCollapsed(prefs: HudLayoutPrefs): HudLayoutPrefs {
  const next = { ...prefs, logCollapsed: !prefs.logCollapsed };
  saveHudLayout(next);
  return next;
}

export function cycleActionBarMode(prefs: HudLayoutPrefs): HudLayoutPrefs {
  const next: HudLayoutPrefs = {
    ...prefs,
    actionBarMode: prefs.actionBarMode === 'standard' ? 'compact' : 'standard',
  };
  saveHudLayout(next);
  return next;
}

export function setMobileInputMode(prefs: HudLayoutPrefs, mode: MobileInputMode): HudLayoutPrefs {
  const next: HudLayoutPrefs = { ...prefs, mobileInputMode: mode };
  saveHudLayout(next);
  return next;
}
