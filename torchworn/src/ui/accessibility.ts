import { GUARDIAN_THEMES } from '../audio/guardianThemes';
import { sealDef } from '../core/sealedWays';
import { awarenessState } from '../core/awareness';
import { SANITY } from '../core/sanity';
import { TileType, type GameState, type Item, type SimEvent } from '../core/types';

export interface InspectedEntry {
  x: number;
  y: number;
  direction: string;
  distance: number;
  category: 'enemy' | 'item' | 'hazard' | 'feature';
  summary: string;
}

export interface SoundCaption {
  id: number;
  direction: string;
  text: string;
  priority: 'low' | 'normal' | 'high';
}

export interface RuleEntry {
  id: string;
  category: string;
  title: string;
  body: string;
  keywords: string[];
}

export interface DiagnosticSnapshot {
  seed: string;
  depth: number;
  region: string;
  turn: number;
  heroClass: string;
  difficulty: string;
  level: number;
  hp: string;
  statusEffects: string[];
  activeBoons: string[];
  mode: string;
}

export function relativeDirection(fromX: number, fromY: number, toX: number, toY: number): string {
  const dx = toX - fromX;
  const dy = toY - fromY;
  if (dx === 0 && dy === 0) return 'Here';
  const ns = dy < 0 ? 'North' : dy > 0 ? 'South' : '';
  const ew = dx > 0 ? 'East' : dx < 0 ? 'West' : '';
  if (ns && ew) return `${ns}-${ew}`;
  return ns || ew;
}

/** What the look list asks the game about a tile and an item: the same answers a tap on the board gives. */
export interface LookSource {
  inspectTile(x: number, y: number): { title: string; detail: string } | null;
  getDisplayName(item: Item): string;
}

/** Ground cover: described when tapped, but a list of every tuft of grass would bury what matters. */
const GROUND = new Set<TileType>([TileType.Void, TileType.Wall, TileType.Floor, TileType.Water, TileType.Ice, TileType.Grass, TileType.HighGrass, TileType.Embers, TileType.Ledge, TileType.Basin, TileType.Bookshelf, TileType.Crystal, TileType.Statue, TileType.Fungus, TileType.IronBars]);
const PLAIN_TITLES = new Set(['Water', 'Tall Grass', 'Dungeon Bookshelf', 'Glowing Crystal', 'Iron Bars', 'Raised Ledge', 'Sunken Basin']);
const HAZARDS = new Set<TileType>([TileType.TrapRevealed, TileType.Chasm, TileType.Lava, TileType.CollapsingBridge]);

/**
 * #2692: Keyboard-accessible board inspector.
 * Scans visible tiles within `radius` in reading order (north-to-south, west-to-east)
 * and returns concise descriptions of enemies, items, hazards, and interactable features.
 * Touching tiles of one thing (a lava pool, a landmark) make one entry, placed at its nearest tile.
 */
export function inspectNearbyTiles(state: GameState, look: LookSource, radius = 6): InspectedEntry[] {
  const { hero } = state;
  const level = state.floors[state.currentDepth];
  if (!level) return [];
  const entries: InspectedEntry[] = [];
  const things: { title: string; detail: string; hazard: boolean; tiles: { x: number; y: number }[] }[] = [];
  const far = (p: { x: number; y: number }) => Math.max(Math.abs(p.x - hero.x), Math.abs(p.y - hero.y));
  const add = (x: number, y: number, category: InspectedEntry['category'], summary: string) =>
    entries.push({ x, y, direction: relativeDirection(hero.x, hero.y, x, y), distance: far({ x, y }), category, summary });

  for (let y = Math.max(0, hero.y - radius); y <= Math.min(level.height - 1, hero.y + radius); y++) {
    for (let x = Math.max(0, hero.x - radius); x <= Math.min(level.width - 1, hero.x + radius); x++) {
      const tile = level.tiles[y * level.width + x];
      if (!tile?.visible) continue;

      const enemy = level.enemies.find((e) => e.hp > 0 && e.x === x && e.y === y);
      if (enemy) {
        const statuses = enemy.statuses.length > 0 ? ` [${enemy.statuses.map((s) => s.kind).join(', ')}]` : '';
        const intent = enemy.isAlly ? 'on your side' : enemy.aiState === 'sleeping' ? 'asleep' : { unaware: 'wandering', suspicious: 'suspicious', investigating: 'investigating a noise', engaged: enemy.aiState === 'fleeing' ? 'fleeing' : 'hunting', searching: 'searching for you', disengaged: 'giving up' }[awarenessState(enemy)];
        add(x, y, 'enemy', `${enemy.name} (${enemy.hp}/${enemy.maxHp} HP, ${intent})${statuses}`);
        continue; // it stands in front of whatever else is there
      }
      const items = level.groundItems.filter((g) => g.x === x && g.y === y);
      for (const g of items) add(x, y, 'item', look.getDisplayName(g.item));
      const sale = level.shopItems.find((s) => s.x === x && s.y === y);
      if (sale) add(x, y, 'item', `${look.getDisplayName(sale.item)}, for sale at ${sale.price} gold`);

      const info = items.length || sale ? null : look.inspectTile(x, y);
      if (!info) continue;
      // on plain ground only a thing standing there is worth a line, not the ground itself
      if (GROUND.has(tile.type) && PLAIN_TITLES.has(info.title)) continue;
      const touching = things.find((t) => t.title === info.title && t.detail === info.detail && t.tiles.some((p) => Math.abs(p.x - x) <= 1 && Math.abs(p.y - y) <= 1));
      if (touching) touching.tiles.push({ x, y });
      else things.push({ ...info, hazard: HAZARDS.has(tile.type), tiles: [{ x, y }] });
    }
  }
  for (const t of things) {
    const near = t.tiles.reduce((a, b) => (far(b) < far(a) ? b : a));
    add(near.x, near.y, t.hazard ? 'hazard' : 'feature', `${t.title}${t.hazard && t.tiles.length > 1 ? ` (${t.tiles.length} tiles)` : ''}. ${t.detail}`);
  }
  return entries.sort((a, b) => a.y - b.y || a.x - b.x);
}

let captionSeq = 1;

/**
 * #2696: Directional audio captions for important gameplay sounds.
 */
export function describeSoundCaption(
  ev: SimEvent,
  heroPos: { x: number; y: number },
): SoundCaption | null {
  switch (ev.type) {
    case 'trap_triggered':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: `${ev.kind} trap triggered`,
        priority: 'high',
      };
    case 'explosion':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: 'Explosion',
        priority: 'high',
      };
    case 'region_fx': {
      const text = { gate_down: 'A gate crashes down', gate_up: 'A gate grinds up', gate_broken: 'A gate is torn out', watcher: 'A bell rings', vent: 'Stone breathes fire', odd: 'Something shifts far off', crystal: '', sweep: '' }[ev.kind];
      if (!text) return null;
      return { id: captionSeq++, direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y), text, priority: 'high' };
    }
    case 'door_battered':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: ev.broken ? 'A door breaks' : 'Something batters a door',
        priority: 'high',
      };
    case 'door_toggled':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: ev.open ? 'Door opened' : 'Door closed',
        priority: 'low',
      };
    case 'chest_opened':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: 'Chest opened',
        priority: 'normal',
      };
    case 'enemy_alert':
      if (ev.state === 'alert') {
        return {
          id: captionSeq++,
          direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
          text: 'Enemy alerted',
          priority: 'normal',
        };
      }
      if (ev.state === 'suspicious') return { id: captionSeq++, direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y), text: 'Something listens', priority: 'normal' };
      return null;
    case 'echo':
    case 'veil_parted':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: ev.type === 'echo' ? 'An old sound, a long way off' : 'A held note, from the wall',
        priority: 'normal',
      };
    case 'way_sensed':
      return { id: captionSeq++, direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y), text: sealDef(ev.seal)?.caption ?? 'A hollow sound', priority: 'high' };
    case 'way_opened':
      return { id: captionSeq++, direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y), text: ev.forced ? 'Stone breaks' : 'Stone slides open', priority: 'normal' };
    case 'hollow_stir':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: ev.phase === 'hunt' ? 'The Hollow comes for you' : ev.phase === 'stalk' ? 'The Hollow draws near' : 'The Hollow lets go',
        priority: ev.phase === 'fade' ? 'normal' : 'high',
      };
    case 'boss_telegraph':
      return {
        id: captionSeq++,
        direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y),
        text: ev.label ? `The guardian winds up: ${ev.label.toLowerCase()}` : 'The guardian winds up',
        priority: 'high',
      };
    case 'boss_awake':
      return { id: captionSeq++, direction: relativeDirection(heroPos.x, heroPos.y, ev.x, ev.y), text: `${ev.name} rises${GUARDIAN_THEMES[ev.kind] ? `, to ${GUARDIAN_THEMES[ev.kind]!.caption}` : ''}`, priority: 'high' };
    case 'boss_phase':
      return {
        id: captionSeq++,
        direction: 'Boss',
        text: `${ev.name} enters stage ${ev.phase}`,
        priority: 'high',
      };
    case 'boss_ward_broken':
      return {
        id: captionSeq++,
        direction: 'Boss',
        text: `${ev.name}'s ward shatters`,
        priority: 'high',
      };
    default:
      return null;
  }
}

/**
 * #2695: Specific reason why an action or ability is currently unavailable.
 */
export function getActionUnavailableReason(
  opts: {
    cooldown?: number;
    charges?: number;
    maxCharges?: number;
    locked?: boolean;
    hasKey?: boolean;
    dead?: boolean;
    outOfRange?: boolean;
  },
): string | null {
  if (opts.dead) return 'Hero is incapacitated';
  if (opts.cooldown && opts.cooldown > 0) {
    return opts.cooldown === 1 ? 'Cooldown: 1 turn' : `Cooldown: ${opts.cooldown} turns`;
  }
  if (opts.maxCharges !== undefined && (opts.charges ?? 0) <= 0) {
    return 'No charges left';
  }
  if (opts.locked && !opts.hasKey) {
    return 'Requires a key';
  }
  if (opts.outOfRange) {
    return 'Target out of range';
  }
  return null;
}

/**
 * #2698: Searchable in-run rules reference.
 */
export const RULES_REFERENCE: RuleEntry[] = [
  {
    id: 'timing', category: 'Basics', title: 'Action Timing',
    body: 'Moving, attacking, waiting and using items advance time. Enemies can act between your actions; a slower attack can give them more time to respond. Opening menus and inspecting do not spend a turn.',
    keywords: ['turn', 'time', 'speed', 'delay', 'wait'],
  },
  {
    id: 'statuses', category: 'Survival', title: 'Status Effects',
    body: 'Status icons show ongoing effects and how long they last. Poison and bleeding deal damage over time; other effects can hinder movement or attacks. Inspect an effect for its description and remaining duration.',
    keywords: ['status', 'poison', 'bleeding', 'duration', 'damage'],
  },
  {
    id: 'items', category: 'Basics', title: 'Equipping, Using & Throwing',
    body: 'Equip weapons and armor to gain their benefits. Use consumables to apply their effect, or select Throw to aim an item at a tile. A throw and using an item can have different effects.',
    keywords: ['equip', 'equipment', 'use', 'consume', 'throw', 'inventory', 'item'],
  },
  {
    id: 'movement',
    category: 'Basics',
    title: 'Movement & Auto-Walk',
    body: 'Tap any visible tile or use WASD / Arrow keys to move. Auto-walk stops immediately if a hostile enemy enters view or you press any movement key.',
    keywords: ['move', 'walk', 'wasd', 'arrows', 'cancel', 'auto'],
  },
  {
    id: 'combat',
    category: 'Combat',
    title: 'Melee, Surprise Attacks & Weapon Arts',
    body: 'Bump into an enemy to attack. Surprise hits are guaranteed against unaware foes, from invisibility, from tall grass or when the foe stands in an open doorway. An adjacent ally flanks for +20% damage; pinned or staggered foes give an opening for +30%. Kick foes into a wall, door or another foe to stagger them. A foe recovering after a missed wind-up takes +25% damage. Talents can improve these bonuses. Weapon Arts charge through combat and unleash special patterns.',
    keywords: ['attack', 'melee', 'surprise', 'stealth', 'door', 'weapon art', 'crit'],
  },
  {
    id: 'targeting',
    category: 'Controls',
    title: 'Targeting & Canceling',
    body: 'Select a wand, thrown item, or ability to preview its affected tiles. Press Escape or Cancel to exit targeting without spending a turn.',
    keywords: ['target', 'cancel', 'escape', 'throw', 'wand', 'preview'],
  },
  {
    id: 'traps',
    category: 'Exploration',
    title: 'Traps & Secret Doors',
    body: 'Use Search (F by default) to reveal hidden traps and secret doors around you. Cracked walls and faint drafts hint at concealed rooms. Check Shortcuts for your current key bindings.',
    keywords: ['trap', 'secret', 'search', 'hidden', 'door'],
  },
  {
    id: 'inscriptions',
    category: 'Exploration',
    title: 'Wall Inscriptions',
    body: 'Tap a relief or plaque to approach it, or stand in front and move toward the wall. Reading takes one turn. Follow the directions from where you stood, then use Search. The Codex keeps the story across runs. Rereading is free.',
    keywords: ['carving', 'mural', 'relief', 'plaque', 'secret door', 'lore', 'journal', 'codex'],
  },
  {
    id: 'hunger',
    category: 'Survival',
    title: 'Your Torch, Hunger & Healing',
    body: 'Your torch burns oil every turn: Bright (see far, seen far), Low (half the oil, shorter sight) or Doused (no oil, sight 2, foes must come close to notice you, surprise blows hit harder). Tap the torch chip or press T to switch. Pour lamp oil or bump a cold wall sconce to refuel. When it gutters out you fight worse and your wounds stop mending, and the dark wears on your sanity (see Darkness, Sanity & The Hollow). Your last warning comes about 25 turns before the flame dies. Hunger grows more slowly and never kills: Hungry stops your wounds mending on their own, Starving makes your blows softer, your charges slower and slowly drains your health down to 1 HP. Food fills you and heals. Resting doused slows hunger; a guttered torch speeds it. Short on oil? Any food can be rendered into oil from your bag instead of eaten.',
    keywords: ['torch', 'oil', 'light', 'dark', 'hunger', 'food', 'ration', 'heal', 'potion', 'hp'],
  },
  {
    id: 'elements',
    category: 'Combat',
    title: 'Elements & Terrain',
    body: 'Lightning on a wet target runs through the whole pool and jolts everyone standing in it, you included. Flame touching a toxic cloud burns it off in one flash that hurts everyone inside. Frost over water freezes whoever is wading there in place for two turns. Water puts out burning, and frost puts out fire. Oil slows movement and goes up in a spreading blaze when fire or lava touches it. Fire or lava meeting water raises steam that blocks ranged sight. Heavy weapons and gale blasts shatter frozen or corroded foes for 35% more damage. Frost disarms fire and dart traps, fire sets off gas vents from range, and shocks short out mechanical traps.',
    keywords: ['element', 'water', 'lightning', 'shock', 'fire', 'gas', 'frost', 'ice', 'freeze', 'terrain', 'oil', 'steam', 'trap', 'corrosion'],
  },
  {
    id: 'dark',
    category: 'Exploration',
    title: 'Sounds in the Dark & Stalkers',
    body: 'Now and then you hear a foe you cannot see: the log names the sound and its direction. Every foe the log names is real and awake; sleeping ones make none. (Below 80 sanity you may also hear whispers and steps that are not there: those never name a foe, and Settings can turn them off.) The weaker your flame, the more you hear. Hounds, gilded ghouls and shade fencers stalk: they hang back from a strong hero with a bright torch and pounce when the flame is low, you are hurt, or another foe is on you. Frightened foes run to wake their packmates, or into the dark.',
    keywords: ['sound', 'hear', 'dark', 'stalk', 'stalker', 'flee', 'omen', 'torch'],
  },
  {
    id: 'sanity',
    category: 'Survival',
    title: 'Darkness, Sanity & The Hollow',
    body: `Sanity runs from 0 to 100 and only moves when a turn passes. After ${SANITY.grace} turns of darkness it starts to fall: about 2 a turn in full dark, less in dim or cold light, less on the first floors, more in the deepest. A healthy torch mends it, a campfire, shop or sanctuary mends it faster, and wall fires, braziers and lava hold it still. Comfort you do not pay for in oil or wax runs out: ${SANITY.solacePerFloor} a floor. Crystals and fungus light the way but comfort nobody. Low sanity costs no health and weakens nothing: it draws The Hollow. It warns, then watches, then (from the Gaol down) follows, and below 40 sanity it hunts. Real light holds it off and undoes it in three turns. It is slower than you, and beating it earns nothing. A Vigil Candle makes a safe light anywhere for ${SANITY.candleTurns} turns, a Wick-Keeper's Cordial gives back ${SANITY.cordialRestore}, and any meal gives ${SANITY.mealRestore}.`,
    keywords: ['sanity', 'mind', 'dark', 'darkness', 'hollow', 'light', 'torch', 'candle', 'cordial', 'uneasy', 'terrified', 'whisper'],
  },
  {
    id: 'gloam',
    category: 'Exploration',
    title: 'What the Dark Is Good For',
    body: 'With your torch doused most foes must come close to notice you, and blows from hiding land harder. Some floors also carry a pale mark that only shows with your flame out and no fire near you: step on it to see the floor\'s secrets, open a hidden cache, or go veiled for a while. A Gloam Ring, found only that way, halves what the dark costs you and makes you hit harder in it.',
    keywords: ['doused', 'dark', 'mark', 'spectral', 'gloam', 'stealth', 'secret', 'hidden', 'cache'],
  },
  {
    id: 'discoveries',
    category: 'Exploration',
    title: 'Reading the Dungeon',
    body: 'Some writing shows only by one kind of light: a bright torch held close, a fire that is not yours, a colder light such as crystal or a spell, or none at all. The stain it leaves tells you which. Now and then a room is unlike the others, with one thing standing in the middle of it: bump that once to hear what it asks, again to accept, or walk away. When nothing is hunting you, the stone may replay a moment it kept; it is only a memory and cannot touch you. Between 20 and 59 sanity a hero may also notice things set in a wall that a settled mind misses. Those stay put, have a name when inspected and answer a bump. Shapes that vanish are only nerves. Below 20 nothing answers. A wall the log calls odd is hiding a way through. Searching it does nothing: inspect it, and think what would answer it, since fire, frost, lightning, steam, darkness and noise all can. Most can also be forced by hand, and lose something for it. Somebody standing in the middle of a room may be answered in several ways, and some of them remember.',
    keywords: ['discovery', 'writing', 'sign', 'echo', 'memory', 'shrine', 'journal', 'mystery', 'veiled', 'peddler', 'secret', 'light', 'sanity', 'hallucination'],
  },
  {
    id: 'coop',
    category: 'Co-op',
    title: 'Co-op Revive, Pings & Handoffs',
    body: 'Downed allies can be revived by standing adjacent for a turn. Long-press a tile to ping allies, and coordinate swaps or item handoffs when adjacent.',
    keywords: ['coop', 'multiplayer', 'revive', 'ping', 'swap', 'handoff'],
  },
];

export function searchRulesReference(query: string): RuleEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return RULES_REFERENCE;
  return RULES_REFERENCE.filter(
    (entry) =>
      entry.title.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q) ||
      entry.body.toLowerCase().includes(q) ||
      entry.keywords.some((k) => k.includes(q)),
  );
}

/**
 * #2697: Opt-in diagnostic preview snapshot for bug reports.
 */
export function buildDiagnosticSnapshot(state: GameState): DiagnosticSnapshot {
  return {
    seed: state.config.seed,
    depth: state.currentDepth,
    region: state.floors[state.currentDepth]?.region ?? 'sewers',
    turn: state.turn,
    heroClass: state.hero.heroClass,
    difficulty: state.config.difficulty ?? 'normal',
    level: state.hero.level,
    hp: `${state.hero.hp}/${state.hero.maxHp}`,
    statusEffects: state.hero.statuses.map((s) => `${s.kind}(${s.duration})`),
    activeBoons: [
      ...(state.boon ? [state.boon] : []),
      ...(state.config.challenges ?? []),
      ...(state.config.ascensionLevel ? [`ascension ${state.config.ascensionLevel}`] : []),
      ...(state.floors[state.currentDepth]?.modifier ? [`${state.floors[state.currentDepth]!.modifier} floor`] : []),
    ],
    mode: state.config.bossRush ? 'boss_rush' : 'standard',
  };
}
