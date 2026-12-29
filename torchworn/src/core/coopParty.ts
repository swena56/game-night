/**
 * Phase 5 cooperative play: party roles, bot personalities, party orders, rescue rules and the contribution ledger.
 *
 * Pure helpers shared by the co-op engine (authority), the bot AI and the client UI. Nothing here grants stats:
 * personalities and roles only change what a bot chooses to do.
 */
import type {
  BotPersonality,
  CoopGameState,
  CoopHero,
  HeroContribution,
  PartyOrder,
  PartyOrderKind,
} from './coopTypes';
import type { HeroClass } from './types';

// ---------------------------------------------------------------------------
// Roles: what each class is for in a party
// ---------------------------------------------------------------------------

export type PartyRole = 'vanguard' | 'caster' | 'skirmisher' | 'marksman' | 'support' | 'bladedancer';

export const CLASS_ROLE: Record<HeroClass, PartyRole> = {
  warrior: 'vanguard',
  mage: 'caster',
  rogue: 'skirmisher',
  huntress: 'marksman',
  cleric: 'support',
  duelist: 'bladedancer',
};

export const ROLE_META: Record<PartyRole, { label: string; blurb: string }> = {
  vanguard: { label: 'Vanguard', blurb: 'Holds the front, steps between foes and fragile allies, takes the blows meant for them.' },
  caster: { label: 'Caster', blurb: 'Keeps distance, saves charges for real threats, and blasts packs it can hit without allies in the way.' },
  skirmisher: { label: 'Skirmisher', blurb: 'Flanks foes an ally is already fighting and slips out before a fight drags on.' },
  marksman: { label: 'Marksman', blurb: 'Keeps a firing lane and shoots the most dangerous foe first.' },
  support: { label: 'Support', blurb: 'Stays near the hurt, shields and heals, and carries spare draughts for the party.' },
  bladedancer: { label: 'Bladedancer', blurb: 'Strikes foes pinned by allies and finishes the wounded.' },
};

export function roleOf(hero: Pick<CoopHero, 'heroClass'>): PartyRole {
  return CLASS_ROLE[hero.heroClass] ?? 'vanguard';
}

/** Classes that should not stand in the front line by choice. */
export function isFragile(hero: Pick<CoopHero, 'heroClass'>): boolean {
  const r = roleOf(hero);
  return r === 'caster' || r === 'marksman' || r === 'support';
}

// ---------------------------------------------------------------------------
// Personalities: priorities, never statistics
// ---------------------------------------------------------------------------

export interface PersonalityParams {
  /** HP fraction at which the bot reaches for healing. */
  healAt: number;
  /** HP fraction at which the bot disengages from melee. */
  retreatAt: number;
  /** How far (tiles) from the human leader it will roam for frontiers. */
  leash: number;
  /** How far it will walk for loot when a leader is around. */
  lootRange: number;
  /** Distance to the leader that triggers an immediate regroup. */
  regroupAt: number;
  /** Extra tiles it will chase a visible enemy beyond the default. */
  engageBonus: number;
  /** Stay within this many tiles of the most vulnerable ally (0 = no escort duty). */
  escort: number;
  /** Opens hexed chests and similar gambles only above this HP fraction. */
  gambleAt: number;
}

export const PERSONALITY_META: Record<BotPersonality, { label: string; icon: string; blurb: string; params: PersonalityParams }> = {
  balanced: {
    label: 'Balanced',
    icon: '⚖️',
    blurb: 'Adapts: plays safe when the party is hurt, presses on when it is healthy.',
    params: { healAt: 0.45, retreatAt: 0.3, leash: 12, lootRange: 8, regroupAt: 9, engageBonus: 0, escort: 0, gambleAt: 0.7 },
  },
  aggressive: {
    label: 'Aggressive',
    icon: '🔥',
    blurb: 'Looks for the fight and holds the line longer before backing off.',
    params: { healAt: 0.38, retreatAt: 0.22, leash: 13, lootRange: 7, regroupAt: 10, engageBonus: 4, escort: 0, gambleAt: 0.55 },
  },
  cautious: {
    label: 'Cautious',
    icon: '🛡️',
    blurb: 'Heals early, backs off sooner and keeps close to the group.',
    params: { healAt: 0.55, retreatAt: 0.4, leash: 7, lootRange: 6, regroupAt: 6, engageBonus: -2, escort: 0, gambleAt: 0.9 },
  },
  explorer: {
    label: 'Explorer',
    icon: '🧭',
    blurb: 'Scouts side passages and searches for secrets, further from the group.',
    params: { healAt: 0.45, retreatAt: 0.3, leash: 18, lootRange: 8, regroupAt: 16, engageBonus: 0, escort: 0, gambleAt: 0.7 },
  },
  scavenger: {
    label: 'Scavenger',
    icon: '🎒',
    blurb: 'Goes out of the way for chests, gear and supplies, and shares the spares.',
    params: { healAt: 0.45, retreatAt: 0.32, leash: 12, lootRange: 14, regroupAt: 11, engageBonus: -1, escort: 0, gambleAt: 0.65 },
  },
  guardian: {
    label: 'Guardian',
    icon: '🪽',
    blurb: 'Sticks by the most vulnerable teammate and fights what threatens them.',
    params: { healAt: 0.45, retreatAt: 0.28, leash: 6, lootRange: 5, regroupAt: 5, engageBonus: 0, escort: 3, gambleAt: 0.8 },
  },
};

export const PERSONALITIES = Object.keys(PERSONALITY_META) as BotPersonality[];

/** The personality a bot gets when nobody picks one: a fit for its class. */
export function defaultPersonality(heroClass: HeroClass): BotPersonality {
  switch (heroClass) {
    case 'warrior':
      return 'guardian';
    case 'mage':
      return 'cautious';
    case 'rogue':
      return 'explorer';
    case 'huntress':
      return 'balanced';
    case 'cleric':
      return 'guardian';
    case 'duelist':
      return 'aggressive';
    default:
      return 'balanced';
  }
}

export function isPersonality(v: unknown): v is BotPersonality {
  return typeof v === 'string' && v in PERSONALITY_META;
}

/**
 * The bot's working parameters right now. A balanced bot plays like a cautious one when the party is hurt, so it
 * adapts instead of being a fixed middle setting.
 */
export function personalityParams(state: CoopGameState, hero: CoopHero): PersonalityParams {
  const p = hero.personality && isPersonality(hero.personality) ? hero.personality : defaultPersonality(hero.heroClass);
  const base = PERSONALITY_META[p].params;
  if (p !== 'balanced') return base;
  const living = state.heroOrder.map((id) => state.heroes[id]).filter((h) => h && !h.dead && !h.downed);
  const partyHp = living.reduce((s, h) => s + h.hp / Math.max(1, h.maxHp), 0) / Math.max(1, living.length);
  const anyDowned = state.heroOrder.some((id) => state.heroes[id]?.downed);
  if (partyHp < 0.5 || anyDowned) return PERSONALITY_META.cautious.params;
  return base;
}

// ---------------------------------------------------------------------------
// Party orders
// ---------------------------------------------------------------------------

export type OrderTarget = 'none' | 'tile' | 'enemy';

export const ORDER_META: Record<PartyOrderKind, { label: string; icon: string; target: OrderTarget; turns: number; hint: string }> = {
  follow: { label: 'Follow me', icon: '👣', target: 'none', turns: 80, hint: 'Bots keep close to you and skip far-off loot.' },
  regroup: { label: 'Regroup', icon: '🚩', target: 'none', turns: 40, hint: 'Everyone gathers where you stand.' },
  hold: { label: 'Hold', icon: '✋', target: 'none', turns: 40, hint: 'Bots stay put and only fight what reaches them or is in range.' },
  explore: { label: 'Explore', icon: '🧭', target: 'none', turns: 90, hint: 'Bots roam freely and scout the floor.' },
  attack: { label: 'Attack', icon: '⚔️', target: 'enemy', turns: 30, hint: 'Tap a foe: bots focus it (unless it would get them killed).' },
  retreat: { label: 'Fall back', icon: '🏃', target: 'none', turns: 20, hint: 'Bots disengage and fall back to you.' },
  defend: { label: 'Defend', icon: '🛡️', target: 'tile', turns: 60, hint: 'Tap a spot: bots guard it and fight what comes near.' },
  collect: { label: 'Collect', icon: '🎒', target: 'tile', turns: 40, hint: 'Tap an item: the nearest bot fetches it.' },
  avoid: { label: 'Avoid', icon: '⛔', target: 'tile', turns: 60, hint: 'Tap a spot: bots keep out of that area.' },
  stairs: { label: 'To stairs', icon: '🪜', target: 'none', turns: 120, hint: 'Bots head for the stairs down.' },
  help: { label: 'Help!', icon: '🆘', target: 'none', turns: 25, hint: 'Bots come to you and fight what is near you.' },
};

export const ORDER_KINDS = Object.keys(ORDER_META) as PartyOrderKind[];

/** Orders that steer where a bot goes; a newer one from the same person replaces the older. */
const STEERING: ReadonlySet<PartyOrderKind> = new Set<PartyOrderKind>([
  'follow', 'regroup', 'hold', 'explore', 'attack', 'retreat', 'defend', 'collect', 'stairs', 'help',
]);

export function isOrderKind(v: unknown): v is PartyOrderKind {
  return typeof v === 'string' && v in ORDER_META;
}

export const AVOID_RADIUS = 2;
const MAX_ORDERS = 12;

/**
 * Add an order to the state. A steering order supersedes the same person's earlier steering orders for the same bots;
 * avoid-areas stack (newest three kept per person).
 */
export function addOrder(state: CoopGameState, order: PartyOrder): void {
  const list = (state.orders ?? []).filter((o) => o.depth === state.currentDepth);
  const sameTargets = (o: PartyOrder) =>
    o.botIds.length === 0 || order.botIds.length === 0 || o.botIds.some((b) => order.botIds.includes(b));
  let next = list.filter((o) => {
    if (o.issuerId !== order.issuerId) {
      // a newer steering order for a bot replaces anybody's older steering order for that same bot
      if (STEERING.has(order.kind) && STEERING.has(o.kind) && order.botIds.length > 0 && o.botIds.length > 0) {
        return !o.botIds.every((b) => order.botIds.includes(b));
      }
      return true;
    }
    if (STEERING.has(order.kind) && STEERING.has(o.kind) && sameTargets(o)) return false;
    return true;
  });
  if (order.kind === 'avoid') {
    const mine = next.filter((o) => o.kind === 'avoid' && o.issuerId === order.issuerId);
    if (mine.length >= 3) next = next.filter((o) => o !== mine[0]);
  }
  next.push(order);
  state.orders = next.slice(-MAX_ORDERS);
}

export function clearOrdersBy(state: CoopGameState, issuerId: string): number {
  const before = state.orders?.length ?? 0;
  state.orders = (state.orders ?? []).filter((o) => o.issuerId !== issuerId);
  return before - state.orders.length;
}

function appliesTo(o: PartyOrder, hero: CoopHero): boolean {
  if (o.issuerId === hero.id) return false;
  return o.botIds.length === 0 || o.botIds.includes(hero.id);
}

/** The steering order a bot is following now (newest first), if any. */
export function steeringOrderFor(state: CoopGameState, hero: CoopHero): PartyOrder | null {
  const list = state.orders ?? [];
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    if (o.depth !== state.currentDepth || o.expiresTurn < state.turnId) continue;
    if (!STEERING.has(o.kind) || !appliesTo(o, hero)) continue;
    // a collect order goes to one bot: the one it names, else the nearest free bot (decided by the engine)
    return o;
  }
  return null;
}

/** Tiles bots should keep out of (avoid orders), as a cost map for the pathfinder. */
export function avoidCostMap(state: CoopGameState, width: number, height: number): Map<number, number> | undefined {
  const areas = (state.orders ?? []).filter(
    (o) => o.kind === 'avoid' && o.depth === state.currentDepth && o.expiresTurn >= state.turnId && o.x !== undefined && o.y !== undefined
  );
  if (areas.length === 0) return undefined;
  const cost = new Map<number, number>();
  for (const a of areas) {
    for (let dy = -AVOID_RADIUS; dy <= AVOID_RADIUS; dy++) {
      for (let dx = -AVOID_RADIUS; dx <= AVOID_RADIUS; dx++) {
        const x = a.x! + dx;
        const y = a.y! + dy;
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        cost.set(y * width + x, 14);
      }
    }
  }
  return cost;
}

export function inAvoidArea(state: CoopGameState, x: number, y: number): boolean {
  return (state.orders ?? []).some(
    (o) =>
      o.kind === 'avoid' &&
      o.depth === state.currentDepth &&
      o.expiresTurn >= state.turnId &&
      o.x !== undefined &&
      o.y !== undefined &&
      Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) <= AVOID_RADIUS
  );
}

// ---------------------------------------------------------------------------
// Rescue rules (non-hardcore): downs get more dangerous each time on a floor
// ---------------------------------------------------------------------------

/** Bleed-out turns for a hero going down for the n-th time this floor (1-based); 0 means the fall is fatal. */
export function bleedoutFor(downNumber: number): number {
  if (downNumber <= 1) return 10;
  if (downNumber === 2) return 6;
  if (downNumber === 3) return 3;
  return 0;
}

/** Actions a revive takes: a Lampbearer (support) or a healing draught does it in one, anyone else in two. */
export function reviveActionsNeeded(helper: Pick<CoopHero, 'heroClass'>, withPotion: boolean): number {
  return withPotion || roleOf(helper) === 'support' ? 1 : 2;
}

// ---------------------------------------------------------------------------
// Contribution ledger and awards
// ---------------------------------------------------------------------------

export function emptyContribution(): HeroContribution {
  return {
    damageDealt: 0,
    damagePrevented: 0,
    healingGiven: 0,
    alliesRescued: 0,
    kills: 0,
    bossDamage: 0,
    roomsDiscovered: 0,
    secretsFound: 0,
    trapsFound: 0,
    itemsShared: 0,
    objectivesDone: 0,
    timesDowned: 0,
    floorsReached: 1,
  };
}

export function contributionOf(state: CoopGameState, heroId: string): HeroContribution {
  if (!state.contributions) state.contributions = {};
  let c = state.contributions[heroId];
  if (!c) {
    c = emptyContribution();
    state.contributions[heroId] = c;
  }
  return c;
}

export function credit(state: CoopGameState, heroId: string | undefined, key: keyof HeroContribution, amount = 1): void {
  if (!heroId || !state.heroes[heroId] || !amount) return;
  const c = contributionOf(state, heroId);
  c[key] = (c[key] ?? 0) + amount;
  // a competitive match keeps its own scoreboard (§15): support counts there too
  const m = state.match;
  if (m && (key === 'healingGiven' || key === 'alliesRescued')) {
    const s = m.stats[heroId];
    if (s) {
      if (key === 'healingGiven') s.healing += amount;
      else s.rescues = (s.rescues ?? 0) + amount;
    }
  }
}

export interface ExpeditionAward {
  heroId: string;
  title: string;
  icon: string;
  detail: string;
}

/**
 * One award per hero where possible, from what they did most for the party. Support, scouting and rescues count
 * the same as damage: the 'fellowship' weights keep a pure damage dealer from sweeping every title.
 */
export function computeAwards(state: CoopGameState): ExpeditionAward[] {
  const ids = state.heroOrder.filter((id) => state.heroes[id]);
  const c = (id: string) => state.contributions?.[id] ?? emptyContribution();
  const titles: { key: keyof HeroContribution; title: string; icon: string; unit: string; min: number }[] = [
    { key: 'alliesRescued', title: 'Lifeline', icon: '💖', unit: 'allies rescued', min: 1 },
    { key: 'assists', title: 'Most Assists', icon: '⚡', unit: 'combo assists', min: 1 },
    { key: 'healingGiven', title: 'Mender', icon: '✨', unit: 'healing given', min: 8 },
    { key: 'damagePrevented', title: 'Bulwark', icon: '🛡️', unit: 'damage taken off allies', min: 6 },
    { key: 'itemsShared', title: 'Quartermaster', icon: '🎒', unit: 'items shared', min: 1 },
    { key: 'torchOilUsed', title: 'Torchbearer', icon: '🕯️', unit: 'oil burned', min: 30 },
    { key: 'roomsDiscovered', title: 'Pathfinder', icon: '🧭', unit: 'rooms found first', min: 4 },
    { key: 'secretsFound', title: 'Secret-keeper', icon: '🗝️', unit: 'secrets found', min: 1 },
    { key: 'trapsFound', title: 'Trapwise', icon: '⚠️', unit: 'traps found', min: 1 },
    { key: 'objectivesDone', title: 'Relic-seeker', icon: '💠', unit: 'party objectives', min: 1 },
    { key: 'bossDamage', title: 'Boss Slayer', icon: '👑', unit: 'damage to bosses', min: 10 },
    { key: 'kills', title: 'Vanquisher', icon: '⚔️', unit: 'foes defeated', min: 3 },
    { key: 'damageDealt', title: 'Spearhead', icon: '🗡️', unit: 'damage dealt', min: 20 },
    { key: 'trapDamageTaken', title: 'Trap Magnet', icon: '🧲', unit: 'damage from traps', min: 10 },
  ];
  const awards: ExpeditionAward[] = [];
  const taken = new Set<string>();
  for (const t of titles) {
    let best: string | null = null;
    let bestV = 0;
    for (const id of ids) {
      if (taken.has(id)) continue;
      const v = c(id)[t.key] ?? 0;
      if (v >= t.min && v > bestV) {
        best = id;
        bestV = v;
      }
    }
    if (best) {
      taken.add(best);
      awards.push({ heroId: best, title: t.title, icon: t.icon, detail: `${bestV} ${t.unit}` });
    }
  }
  for (const id of ids) {
    if (taken.has(id)) continue;
    const h = state.heroes[id];
    awards.push({
      heroId: id,
      title: h.dead ? 'Fallen Companion' : 'Steadfast',
      icon: h.dead ? '🕯️' : '🔥',
      detail: h.dead ? 'gave everything for the party' : 'kept the torch lit to the end',
    });
  }
  return awards;
}

/** A single 0-100 number for how much the party played together (shared items, rescues, support vs. damage). */
export function fellowshipScore(state: CoopGameState): number {
  const ids = state.heroOrder.filter((id) => state.heroes[id]);
  if (ids.length < 2) return 0;
  let team = 0;
  let total = 0;
  for (const id of ids) {
    const c = state.contributions?.[id] ?? emptyContribution();
    team += c.alliesRescued * 12 + c.itemsShared * 6 + c.healingGiven * 0.6 + c.damagePrevented * 0.8 + c.objectivesDone * 10;
    total += c.damageDealt * 0.3 + c.kills * 2;
  }
  return Math.max(0, Math.min(100, Math.round((team / Math.max(1, team + total * 0.5)) * 100)));
}
