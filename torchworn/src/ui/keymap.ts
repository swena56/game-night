/**
 * One table for every keyboard action: the key handler in App.tsx reads it, the Shortcuts help is
 * generated from it, and Settings lets players rebind it. Keys are KeyboardEvent.key values; single
 * letters match either case. Movement keys and Numpad diagonals are fixed (see MOVE_KEYS).
 */
export type KeyAction =
  | 'wait'
  | 'search'
  | 'closeDoor'
  | 'crackDoor'
  | 'brace'
  | 'kick'
  | 'weaponArt'
  | 'throw'
  | 'quickThrow'
  | 'healPotion'
  | 'sneak'
  | 'torch'
  | 'autoExplore'
  | 'rest'
  | 'inventory'
  | 'heroStats'
  | 'journal'
  | 'look'
  | 'stairs'
  | 'rotateLeft'
  | 'rotateRight'
  | 'recenter'
  | 'wholeRoom'
  | 'zoomIn'
  | 'zoomOut'
  | 'help';

export interface KeyActionDef {
  id: KeyAction;
  label: string;
  help: string;
  keys: string[];
  /** Rebinding allowed (help/meta keys stay put so nobody locks themselves out). */
  rebindable: boolean;
}

export const KEY_ACTIONS: readonly KeyActionDef[] = [
  { id: 'wait', label: 'Wait', help: 'Wait 1 turn (picks up an item on your tile)', keys: [' ', '5', '.'], rebindable: true },
  { id: 'search', label: 'Search', help: 'Search carefully (up to 4 turns, radius grows); you also spot things beside you as you walk', keys: ['f'], rebindable: true },
  { id: 'closeDoor', label: 'Close door', help: 'Close an adjacent open door (blocks sight and gas)', keys: ['v'], rebindable: true },
  { id: 'crackDoor', label: 'Door ajar', help: 'Ease the shut door beside you ajar, or push it to: shots pass the gap, sight only straight through', keys: ['n'], rebindable: true },
  { id: 'brace', label: 'Brace', help: 'Set your feet toward the nearest foe: its next blow from the front deals 45% less', keys: ['y'], rebindable: true },
  { id: 'kick', label: 'Kick', help: 'Kick an adjacent foe one tile (into walls, traps, lava, chasms)', keys: ['k'], rebindable: true },
  { id: 'weaponArt', label: 'Weapon art', help: 'Use your weapon art (Sweep, Lunge…): one ringed foe fires it, more lets you pick; press again to strike the nearest', keys: ['g'], rebindable: true },
  { id: 'throw', label: 'Throw', help: 'Aim your throwing item (quickslot first, else the first in your bag): directions move the marker, Enter throws; press again to throw at the nearest foe', keys: ['b'], rebindable: true },
  { id: 'quickThrow', label: 'Quick throw', help: 'Throw at once, at the foe your Throw button shows', keys: ['o'], rebindable: true },
  { id: 'healPotion', label: 'Healing potion', help: 'Drink a Potion of Healing (never when it would do nothing)', keys: ['u'], rebindable: true },
  { id: 'sneak', label: 'Sneak', help: 'Toggle sneaking: quieter steps, sleeping foes stay asleep', keys: ['z'], rebindable: true },
  { id: 'torch', label: 'Torch', help: 'Cycle your torch: bright (see far, seen far) → low (half the oil) → doused (hidden, sight 2)', keys: ['t'], rebindable: true },
  { id: 'autoExplore', label: 'Explore', help: 'Walk on until there is something to see, decide or fight', keys: ['x'], rebindable: true },
  { id: 'rest', label: 'Rest', help: 'Rest up to the mark on your health gauge (stops when a foe appears)', keys: ['r'], rebindable: true },
  { id: 'inventory', label: 'Bag', help: 'Open your bag', keys: ['i'], rebindable: true },
  { id: 'heroStats', label: 'Hero', help: 'Hero stats, talents and subclass', keys: ['h'], rebindable: true },
  { id: 'journal', label: 'Journal', help: 'Journal, bestiary and lore', keys: ['j'], rebindable: true },
  { id: 'look', label: 'Look around', help: 'List everything in sight and where it is; takes no time', keys: ['l'], rebindable: true },
  { id: 'stairs', label: 'Use', help: 'Use the stairs or altar you stand on, or what is beside you: chest, altar, pot, person, shop, sconce, loot…', keys: ['Enter', '>', '<'], rebindable: true },
  { id: 'rotateLeft', label: 'Rotate left', help: 'Rotate the camera left', keys: ['q'], rebindable: true },
  { id: 'rotateRight', label: 'Rotate right', help: 'Rotate the camera right', keys: ['e'], rebindable: true },
  { id: 'recenter', label: 'Recenter', help: 'Recenter the camera on your hero', keys: ['c'], rebindable: true },
  { id: 'wholeRoom', label: 'Whole room', help: 'Show the whole room and everyone in sight; press again to go back', keys: ['m'], rebindable: true },
  { id: 'zoomIn', label: 'Zoom in', help: 'Bring the camera closer', keys: ['+', '='], rebindable: true },
  { id: 'zoomOut', label: 'Zoom out', help: 'Pull the camera back', keys: ['-', '_'], rebindable: true },
  { id: 'help', label: 'Shortcuts', help: 'Show this list', keys: ['?'], rebindable: false },
];

/** Fixed movement keys (WASD, arrows, numpad). Home, End and the page keys are the diagonals of a keyboard without a numpad, and of a numpad with Num Lock off. */
export const MOVE_KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
  '7': [-1, -1],
  '8': [0, -1],
  '9': [1, -1],
  '4': [-1, 0],
  '6': [1, 0],
  '1': [-1, 1],
  '2': [0, 1],
  '3': [1, 1],
  Home: [-1, -1],
  PageUp: [1, -1],
  End: [-1, 1],
  PageDown: [1, 1],
};

/** Rows the help shows that aren't single actions. */
export const EXTRA_HELP: readonly [string, string][] = [
  ['WASD / Arrows / Numpad 1–9', 'Move, attack, and use whatever you walk into (8 directions)'],
  ['Home / PgUp / End / PgDn', 'The four diagonals, without a numpad'],
  ['Click / Tap floor or minimap', 'Walk there'],
  ['1 – 4 (top row)', 'Use quickslots 1–4'],
  ['Right-drag', 'Rotate the camera'],
  ['Shift-drag / Two-finger swipe', 'Pan the camera'],
  ['Scroll / Pinch', 'Zoom'],
  ['Esc', 'Close the window on top, or pause'],
];

export type KeyBindings = Partial<Record<KeyAction, string[]>>;

/** Normalise a key for comparison: letters lower-case, everything else as-is. */
export function normKey(key: string): string {
  return key.length === 1 ? key.toLowerCase() : key;
}

export function keysFor(action: KeyAction, overrides?: KeyBindings): string[] {
  const def = KEY_ACTIONS.find((a) => a.id === action);
  const o = def?.rebindable ? overrides?.[action] : undefined;
  return (o && o.length ? o : def?.keys ?? []).map(normKey);
}

/** Which action (if any) a key press means under the player's bindings. */
export function actionForKey(key: string, overrides?: KeyBindings): KeyAction | null {
  const k = normKey(key);
  // the player's own choices first, so a new default never takes a key they already gave to something else
  for (const def of KEY_ACTIONS) {
    if (def.rebindable && overrides?.[def.id]?.length && keysFor(def.id, overrides).includes(k)) return def.id;
  }
  for (const def of KEY_ACTIONS) {
    if (keysFor(def.id, overrides).includes(k)) return def.id;
  }
  return null;
}

/** Movement step for a key, unless the player rebound that key to an action. */
export function moveForKey(key: string, overrides?: KeyBindings): [number, number] | null {
  const k = normKey(key);
  if (overrides && Object.values(overrides).some((ks) => ks?.map(normKey).includes(k))) return null;
  return MOVE_KEYS[k] ?? null;
}

/** Keys a rebind may not take: movement, quickslot digits, Esc, and P, which Game Night keeps for its own pause. */
export function isReservedKey(key: string): boolean {
  const k = normKey(key);
  return k in MOVE_KEYS || k === 'Escape' || k === 'Tab' || k === 'p';
}

export function keyLabel(key: string): string {
  if (key === ' ') return 'Space';
  if (key.length === 1) return key.toUpperCase();
  return key;
}

/** Help rows built from the live bindings, so the list never drifts from what the keys do. */
export function helpRows(overrides?: KeyBindings): [string, string][] {
  const rows: [string, string][] = [...EXTRA_HELP.slice(0, 3)];
  for (const def of KEY_ACTIONS) {
    rows.push([keysFor(def.id, overrides).map(keyLabel).join(' / '), def.help]);
  }
  rows.push(...EXTRA_HELP.slice(3));
  return rows;
}
