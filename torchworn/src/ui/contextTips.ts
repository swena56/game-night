import { closableDoors } from '../core/actions/heroActions';
import { lessonCompany } from '../core/companies';
import { doorCraft } from '../core/doors';
import { chebyshev } from '../core/fov';
import { gathersCharge } from '../core/attunement';
import { hungerBlocksRegen } from '../core/hunger';
import { TORCH_LOW, torchFuel } from '../core/light';
import { sanityOf, TORCH_STEADIES } from '../core/sanity';
import { restLine } from '../core/wounds';
import { TileType, type GameState } from '../core/types';

/**
 * Each system gets one short tip the first time it shows
 * up in a run. Seen tips are remembered across runs; the Settings toggle turns them all off.
 */
export interface ContextTip {
  id: string;
  title: string;
  body: string;
}

const SEEN_KEY = 'spd_ctx_tips_seen';

export function loadSeenContextTips(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markContextTipSeen(id: string): void {
  const seen = loadSeenContextTips();
  if (seen.includes(id)) return;
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, id]));
  } catch {
    /* ignore */
  }
}

type Check = (s: GameState) => boolean;

function visibleTile(s: GameState, test: (t: TileType) => boolean): boolean {
  const f = s.floors[s.currentDepth];
  return !!f && f.tiles.some((c) => c.visible && test(c.type));
}

function floorOf(s: GameState) {
  return s.floors[s.currentDepth];
}
const seenAt = (s: GameState, x: number, y: number) => Boolean(floorOf(s)?.tiles[y * floorOf(s)!.width + x]?.visible);

/** Nobody awake in sight: a tip about resting belongs after the fight. */
const calm = (s: GameState) => !(floorOf(s)?.enemies ?? []).some((e) => e.hp > 0 && !e.isAlly && e.aiState !== 'sleeping' && seenAt(s, e.x, e.y));

/** The teaching company of floors 1 to 3 is in sight (core/companies.ts). */
const lessonSeen = (depth: number): Check => (s) =>
  s.currentDepth === depth && (floorOf(s)?.enemies ?? []).some((e) => e.companyId === lessonCompany(depth) && e.hp > 0 && seenAt(s, e.x, e.y));

/**
 * In priority order: the first unseen one whose condition holds is shown. The order is the first run's (roadmap TW-105):
 * the fight and what can hurt you, then light, hunger, the mind and noise, then things to use. `scripts/firstHour.ts`
 * shows what comes when.
 */
export const CONTEXT_TIPS: readonly (ContextTip & { when: Check })[] = [
  {
    id: 'first_threat',
    title: 'A threat approaches',
    body: 'Move into an adjacent enemy to attack. Each move or attack advances time, so watch how the enemy responds.',
    when: (s) => (floorOf(s)?.enemies ?? []).some((e) => e.hp > 0 && !e.isAlly && e.aiState !== 'sleeping' && seenAt(s, e.x, e.y)),
  },
  {
    id: 'shut_door',
    title: 'Shut the door on it',
    body: 'A beast can’t lift a latch. Close the door between you (Close Door, or V) and it has to batter its way through: time to drink, to shoot or to be gone.',
    when: (s) => {
      const f = floorOf(s);
      if (!f) return false;
      const near = (a: { x: number; y: number }, b: { x: number; y: number }) => chebyshev(a.x, a.y, b.x, b.y);
      const hunting = f.enemies.filter((e) => e.hp > 0 && !e.isAlly && !e.isBoss && e.aiState === 'hunting' && doorCraft(e.kind) === 'beast' && near(e, s.hero) <= 6 && seenAt(s, e.x, e.y));
      return hunting.length > 0 && closableDoors(f, s.hero.x, s.hero.y, (x, y) => f.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)).some((d) => hunting.some((e) => near(d, e) < near(s.hero, e)));
    },
  },
  {
    id: 'lesson_1',
    title: 'Two of them',
    body: 'Fight in a doorway and only one can reach you. Wake them from a distance, step back into the door, and let them come.',
    when: lessonSeen(1),
  },
  {
    id: 'lesson_2',
    title: 'Watch the floor',
    body: 'When a foe winds up, the tiles it will hit are marked. Step off them and the blow meets air, and it stands open for yours.',
    when: lessonSeen(2),
  },
  {
    id: 'lesson_3',
    title: 'You choose this fight',
    body: 'A guard, and a caster behind it. They sleep: walk round, creep up on the caster, or use what stands in the room. A keg burns whoever is beside it.',
    when: lessonSeen(3),
  },
  {
    id: 'trap_seen',
    title: 'Traps',
    body: 'A revealed trap fires when anything steps on it. Walk around it, or kick a foe onto it. Searching (F) uncovers hidden ones nearby.',
    when: (s) => visibleTile(s, (t) => t === TileType.TrapRevealed),
  },
  {
    id: 'light',
    title: 'Your torch',
    body: 'It shows you the room, and it shows the room you. Every step burns oil: the gauge under your health says how much is left. Tap that gauge, or press T, to turn it low or put it out.',
    when: (s) => s.currentDepth === 1 && s.turn >= 10 && calm(s),
  },
  {
    id: 'hunger',
    title: 'Your torch is low',
    body: 'Pour a flask of lamp oil from your bag, or bump a cold wall sconce to kindle the torch from it. Turning the torch Low (tap the torch chip or press T) halves the burn. No oil? Open a food in your bag and render it into oil.',
    when: (s) => torchFuel(s.hero) <= TORCH_LOW,
  },
  {
    id: 'belly',
    title: 'You are hungry',
    body: 'While Hungry your wounds stop mending on their own; Starving also softens your blows, slows your charges and slowly drains your health, though never below 1 HP. Eat food from your bag. Resting with the torch doused slows hunger down.',
    when: (s) => hungerBlocksRegen(s.hero),
  },
  {
    id: 'mind',
    title: 'Your mind',
    body: 'The dark wears on you, and something down here listens for that. Firelight steadies you, and so does a meal.',
    when: (s) => sanityOf(s.hero) < 80 && calm(s),
  },
  {
    id: 'sleepers',
    title: 'Let them sleep',
    body: 'They lie in the dark. A bright torch would wake them, and so would an ordinary step. Put it out (T), sneak (Z), keep two tiles from each of them, and the find in the middle is yours.',
    when: (s) => {
      const f = s.floors[s.currentDepth];
      const nap = f?.sleepers;
      return Boolean(nap?.clued && f!.enemies.some((e) => e.hp > 0 && e.aiState === 'sleeping' && f!.tiles[e.y * f!.width + e.x]?.roomId === nap.roomId));
    },
  },
  {
    id: 'sleeping_foe',
    title: 'Sneaking',
    body: 'That foe is asleep. Sneak (Z, or the ⋯ menu on phones) to move quietly and land a surprise hit for extra damage.',
    when: (s) => {
      const f = s.floors[s.currentDepth];
      if (!f || s.hero.sneaking) return false;
      return f.enemies.some((e) => e.hp > 0 && !e.isAlly && e.aiState === 'sleeping' && f.tiles[e.y * f.width + e.x]?.visible);
    },
  },
  {
    id: 'cold_sconce',
    title: 'Cold sconces',
    body: 'Bump the wall, or tap the sconce, to relight it. Firelight shows hidden doors and traps nearby and drives off what hates it, but some things come to look.',
    when: (s) => (floorOf(s)?.sconces ?? []).some((sc) => !sc.lit && seenAt(s, sc.fx, sc.fy)),
  },
  {
    id: 'equipment_discovery',
    title: 'Equipment',
    body: 'Open your bag to inspect equipment and compare it with what you wear. Damage, protection and requirements can matter more than the item name.',
    when: (s) => (floorOf(s)?.groundItems ?? []).some((g) => (g.item.category === 'weapon' || g.item.category === 'armor') && seenAt(s, g.x, g.y)),
  },
  {
    id: 'rest_line',
    title: 'As far as rest goes',
    body: 'From here down, rest mends you to the mark on your health gauge. A lit sconce, food, a draught or a spring goes further, so finds that heal are worth keeping.',
    when: (s) => {
      const f = floorOf(s);
      return !!f && calm(s) && !s.config.bossRush && s.hero.hp < s.hero.maxHp && s.hero.hp === restLine(f, s.hero, s.config.difficulty);
    },
  },
  {
    id: 'torch_line',
    title: 'A small light',
    body: 'This deep, a torch steadies your mind only up to the mark on its gauge. Stand by a fire or a candle for the rest.',
    when: (s) => {
      const f = floorOf(s);
      const most = f ? TORCH_STEADIES[f.region] : 100;
      return !!f && calm(s) && most < 100 && sanityOf(s.hero) >= most && sanityOf(s.hero) < 95;
    },
  },
  {
    id: 'hexed_chest',
    title: 'Hexed chests',
    body: 'Violet runes mean a curse: the loot inside is richer, but opening it calls up a guardian and weakens you for a while. Open it at full health, or leave it.',
    when: (s) => (floorOf(s)?.chests ?? []).some((c) => c.cursed && !c.opened && seenAt(s, c.x, c.y)),
  },
  {
    id: 'wounded_explorer',
    title: 'A wounded explorer',
    body: 'Bump them to talk. Give them a ration or a healing potion and they will mark this floor\'s secrets on your map and hand over their best find.',
    when: (s) => {
      const ex = floorOf(s)?.explorer;
      return !!ex && ex.state === 'waiting' && seenAt(s, ex.x, ex.y);
    },
  },
  {
    id: 'merchant',
    title: 'Merchants',
    body: 'Each merchant has their own trade: one tempers steel, another cuts enchantments, a third lifts curses. Wares keep steady prices across floors, while services like mending and scouting cost more deeper down.',
    when: (s) => Boolean(s.floors[s.currentDepth]?.merchant?.met),
  },
  {
    id: 'locked_door',
    title: 'Locked doors',
    body: 'Locked doors need an iron key from this floor. Keys are always somewhere reachable; the vault behind holds better loot.',
    when: (s) => visibleTile(s, (t) => t === TileType.DoorLocked),
  },
  {
    id: 'unknown_potion',
    title: 'Unknown potions',
    body: 'Potions and scrolls start unidentified. Drinking or reading one names that kind for the rest of the run. Try them when it is safe, not mid-fight.',
    when: (s) =>
      s.hero.inventory.some((i) => (i.category === 'potion' || i.category === 'scroll') && !s.identifiedTemplates.includes(i.templateId)),
  },
  {
    id: 'shrine',
    title: 'Shrines',
    body: 'Shrines offer a deal, such as HP for power or gold for luck. Step next to one to read the offer; each works once.',
    when: (s) => {
      const f = s.floors[s.currentDepth];
      return !!f?.shrines?.some((sh) => !sh.used && f.tiles[sh.y * f.width + sh.x]?.visible);
    },
  },
  {
    id: 'spare_wand',
    title: 'A spent wand',
    body: 'Only the wands you are attuned to gather charge: your best, unless you attune another in the backpack. The rest can be refilled by merchants who know wands, or sold.',
    when: (s) => s.hero.inventory.some((i) => i.category === 'wand' && i.charges === 0 && !gathersCharge(s.hero, i)),
  },
  {
    id: 'alchemy_pot',
    title: 'Alchemy pot',
    body: 'Stand next to the pot to brew: seeds, raw meat and other finds become potions and safe food. The Alchemy button lists what you can make.',
    when: (s) => visibleTile(s, (t) => t === TileType.AlchemyPot),
  },
  {
    id: 'bounty',
    title: 'Floor bounties',
    body: 'Non-boss floors offer an optional bounty: check the event log or tap the target chip under your health bar to read the goal. Meet it before you take the stairs for bonus gold and an item.',
    when: (s) => s.currentDepth >= 2 && s.bounty?.status === 'active',
  },
];

/** Tips about a fight may come up in it. The rest wait until nothing awake is in sight. */
export const tipMayInterrupt = (id: string): boolean => id === 'first_threat' || id === 'shut_door' || id.startsWith('lesson_');

/** Told at once: danger, meters that have begun to matter, and a sleeper that may not lie there long. Everything else waits its turn. */
const AT_ONCE: ReadonlySet<string> = new Set(['trap_seen', 'light', 'hunger', 'belly', 'mind', 'sleeping_foe', 'hexed_chest']);
/** Things to use come up from this floor on, however early they are seen. */
const FROM_FLOOR: Readonly<Record<string, number>> = { sleeping_foe: 2, locked_door: 2, unknown_potion: 2, shrine: 2, alchemy_pot: 3, bounty: 3 };
/** Turns of quiet between one tip and the next that can wait, and how many of those a floor may bring. */
export const TIP_PAUSE = 40;
export const TIPS_A_FLOOR = 3;

/** What has been said lately, so that tips come one at a time and not in a heap. */
export interface TipPace { depth: number; turn: number; waited: number }

/** The pace after showing a tip: only the ones that could wait count against the floor. */
export function paceAfter(tip: string, s: GameState, before: TipPace | null): TipPace {
  const same = before && before.depth === s.currentDepth ? before.waited : 0;
  return { depth: s.currentDepth, turn: s.turn, waited: same + (AT_ONCE.has(tip) || tipMayInterrupt(tip) ? 0 : 1) };
}

function mayComeNow(id: string, s: GameState, pace: TipPace | null): boolean {
  if (s.currentDepth < (FROM_FLOOR[id] ?? 1)) return false;
  if (AT_ONCE.has(id) || tipMayInterrupt(id)) return true;
  if (!pace || pace.turn > s.turn) return true; // nothing said yet, or by another run
  return s.turn - pace.turn >= TIP_PAUSE && (pace.depth !== s.currentDepth || pace.waited < TIPS_A_FLOOR);
}

/** The tip to show now, or null. With `pace` (null at the start) it keeps to the first run's rhythm; without, any tip whose moment it is. */
export function nextContextTip(state: GameState, seen: readonly string[], pace?: TipPace | null): ContextTip | null {
  if (state.status !== 'playing') return null;
  for (const t of CONTEXT_TIPS) {
    if (seen.includes(t.id) || (pace !== undefined && !mayComeNow(t.id, state, pace))) continue;
    try {
      if (t.when(state)) return { id: t.id, title: t.title, body: t.body };
    } catch {
      /* a tip check must never break the game */
    }
  }
  return null;
}
