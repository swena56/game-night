/**
 * Ways to set up a run besides the full descent, and what a finished one leaves behind:
 *
 *  - lengths, down to a five-floor expedition with one capstone boss (#2637)
 *  - boss practice: one boss you have reached before, with a fixed kit (#2601)
 *  - One Ember Left: a scenario about a single torch that can't be refilled (#2638)
 *  - the per-floor route shown on a finished run (#2639)
 */
import { type CoopGameState } from './coopTypes';
import { ENEMY_TEMPLATES, getRegionForDepth, REGION_META } from './content';
import { floorTimeline } from './runStats';
import type { GameConfig, GameState } from './types';

export const RUN_DEPTHS = [5, 10, 15, 25] as const;

/** A playable run length; anything else (an old link, a hand-edited save) is the full descent. */
export function runDepth(n: number | undefined): number {
  return (RUN_DEPTHS as readonly number[]).includes(n ?? 25) ? n ?? 25 : 25;
}

/** Shorter runs meet fewer foes, so each is worth more. */
export function lengthXpMult(maxDepth: number): number {
  return maxDepth === 5 ? 1.5 : maxDepth === 10 ? 1.35 : maxDepth === 15 ? 1.15 : 1;
}

/** Practice and scenario runs stand apart: no badges, embers, unlocks, lifetime stats or journal progress. */
export function isSideRun(config: Pick<GameConfig, 'practice' | 'scenario'>): boolean {
  return config.practice !== undefined || Boolean(config.scenario);
}

export interface BossPracticePreset {
  stage: number;
  depth: number;
  weapon: string;
  armor: string;
  consumables: { tpl: string; qty: number }[];
}

export const BOSS_PRACTICE: readonly BossPracticePreset[] = [
  { stage: 0, depth: 5, weapon: 'sword', armor: 'leather_armor', consumables: [{ tpl: 'potion_healing', qty: 2 }] },
  { stage: 1, depth: 10, weapon: 'longsword', armor: 'mail_armor', consumables: [{ tpl: 'potion_healing', qty: 2 }] },
  { stage: 2, depth: 15, weapon: 'longsword', armor: 'scale_armor', consumables: [{ tpl: 'potion_healing', qty: 3 }] },
  { stage: 3, depth: 20, weapon: 'runic_blade', armor: 'plate_armor', consumables: [{ tpl: 'potion_healing', qty: 3 }] },
  { stage: 4, depth: 25, weapon: 'greatsword', armor: 'plate_armor', consumables: [{ tpl: 'potion_healing', qty: 4 }] },
];

export function bossPractice(stage: number | undefined): BossPracticePreset | null {
  return BOSS_PRACTICE.find((p) => p.stage === stage) ?? null;
}

/** You can practise any boss whose floor you have stood on. */
export function practiceUnlocked(deepestReached: number, stage: number): boolean {
  const p = bossPractice(stage);
  return Boolean(p && deepestReached >= p.depth);
}

export function practiceBossName(p: BossPracticePreset): string {
  return ENEMY_TEMPLATES[REGION_META[getRegionForDepth(p.depth)].bossKind].name;
}

/** The practice fight against the guardian this run ended in front of, if it did. */
export function practiceAfter(state: GameState): BossPracticePreset | null {
  if (state.status !== 'dead' || isSideRun(state.config)) return null;
  const boss = state.floors[state.currentDepth]?.enemies.find((e) => e.isBoss && e.hp > 0 && e.alerted);
  return (boss && BOSS_PRACTICE.find((p) => REGION_META[getRegionForDepth(p.depth)].bossKind === boss.kind)) ?? null;
}

export const ONE_EMBER = {
  id: 'one_ember',
  icon: '🕯️',
  title: 'One Ember Left',
  /** Leaving this floor by the stairs down wins. */
  goalDepth: 3,
  heroClass: 'warrior',
  weapon: 'sword',
  armor: 'leather_armor',
  goal: 'Leave Floor 3 before your torch goes out. Nothing refills it.',
} as const;

export interface FloorRoute {
  depth: number;
  turns: number;
  /** Rooms seen, and how many the floor had. */
  seen: number;
  rooms: number;
  /** Arrivals after the first: the times you came back. */
  returns: number;
  finds: string[];
}

/** #2639: what happened on each floor of a run, in the order first visited. */
export function floorRoutes(state: GameState): FloorRoute[] {
  const out = new Map<number, FloorRoute>();
  for (const row of floorTimeline(state)) {
    const at = out.get(row.depth);
    if (at) {
      at.turns += row.turns;
      at.returns++;
      continue;
    }
    const floor = state.floors?.[row.depth];
    const rooms = floor?.rooms ?? [];
    const seen = rooms.filter((r) => floor!.tiles[(r.y + Math.floor(r.h / 2)) * floor!.width + r.x + Math.floor(r.w / 2)]?.explored).length;
    out.set(row.depth, { depth: row.depth, turns: row.turns, seen, rooms: rooms.length, returns: 0, finds: (state.floorFinds?.[row.depth]?.notable ?? []).slice(0, 4) });
  }
  return [...out.values()];
}

/** A party that has won may go on below floor 25, or past the last guardian of a rush. The engine and the button ask the same thing. */
export function canPartyGoOn(s: Pick<CoopGameState, 'match' | 'status' | 'ascending' | 'settings' | 'rush'>): boolean {
  if (s.match || s.status !== 'victory' || s.ascending) return false;
  return s.settings.bossRush ? !s.settings.endlessRush && (s.rush?.stage ?? 0) >= 4 : s.settings.maxDepth === 25 && !s.settings.endless;
}
