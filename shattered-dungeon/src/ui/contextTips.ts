import { lessonCompany } from '../core/companies';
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

/** In priority order: the first unseen one whose condition holds is shown. */
export const CONTEXT_TIPS: readonly (ContextTip & { when: Check })[] = [
  {
    id: 'first_threat',
    title: 'A threat approaches',
    body: 'Move into an adjacent enemy to attack. Each move or attack advances time, so watch how the enemy responds.',
    when: (s) => (floorOf(s)?.enemies ?? []).some((e) => e.hp > 0 && !e.isAlly && e.aiState !== 'sleeping' && seenAt(s, e.x, e.y)),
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
    id: 'spare_wand',
    title: 'A spent wand',
    body: 'Only the wands you are attuned to gather charge: your best, unless you attune another in the backpack. The rest can be refilled by merchants who know wands, or sold.',
    when: (s) => s.hero.inventory.some((i) => i.category === 'wand' && i.charges === 0 && !gathersCharge(s.hero, i)),
  },
  {
    id: 'cold_sconce',
    title: 'Cold sconces',
    body: 'Bump the wall (or tap the sconce) to relight it. Firelight reveals hidden doors and traps nearby and makes light-shy creatures flee, but fire-loving ones come to look.',
    when: (s) => (floorOf(s)?.sconces ?? []).some((sc) => !sc.lit && seenAt(s, sc.fx, sc.fy)),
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
    id: 'hexed_chest',
    title: 'Hexed chests',
    body: 'Violet runes mean a curse: the loot inside is richer, but opening it calls up a guardian and weakens you for a while. Open it at full health, or leave it.',
    when: (s) => (floorOf(s)?.chests ?? []).some((c) => c.cursed && !c.opened && seenAt(s, c.x, c.y)),
  },
  {
    id: 'unknown_potion',
    title: 'Unknown potions',
    body: 'Potions and scrolls start unidentified. Drinking or reading one names that kind for the rest of the run. Try them when it is safe, not mid-fight.',
    when: (s) =>
      s.hero.inventory.some((i) => (i.category === 'potion' || i.category === 'scroll') && !s.identifiedTemplates.includes(i.templateId)),
  },
  {
    id: 'trap_seen',
    title: 'Traps',
    body: 'A revealed trap fires when anything steps on it. Walk around it, or kick a foe onto it. Searching (F) uncovers hidden ones nearby.',
    when: (s) => visibleTile(s, (t) => t === TileType.TrapRevealed),
  },
  {
    id: 'sleepers',
    title: 'Let them sleep',
    body: 'They lie in the dark, and a bright torch would wake them. Put it out (T) or sneak (Z), keep two tiles from each of them, and the find in the middle is yours.',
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
    id: 'alchemy_pot',
    title: 'Alchemy pot',
    body: 'Stand next to the pot to brew: seeds, raw meat and other finds become potions and safe food. The Alchemy button lists what you can make.',
    when: (s) => visibleTile(s, (t) => t === TileType.AlchemyPot),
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
    id: 'bounty',
    title: 'Floor bounties',
    body: 'Non-boss floors offer an optional bounty: check the event log or tap the target chip under your health bar to read the goal. Meet it before you take the stairs for bonus gold and an item.',
    when: (s) => s.currentDepth >= 2 && s.bounty?.status === 'active',
  },
];

/** The tip to show now, or null. */
export function nextContextTip(state: GameState, seen: readonly string[]): ContextTip | null {
  if (state.status !== 'playing') return null;
  for (const t of CONTEXT_TIPS) {
    if (seen.includes(t.id)) continue;
    try {
      if (t.when(state)) return { id: t.id, title: t.title, body: t.body };
    } catch {
      /* a tip check must never break the game */
    }
  }
  return null;
}
