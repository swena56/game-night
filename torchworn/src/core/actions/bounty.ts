/**
 * A floor's bounty, looked at after every turn and once more on the stairs. One rule for a hero alone and for a party:
 * the gold goes in the purse, the item to whoever takes it, and the floor counts towards the score. What each engine
 * adds of its own (whose name is in the log, what the merchants think) stays with it.
 */
import { BOUNTY_META, evaluateBounty } from '../bounty';
import { createItemFromTemplate } from '../content';
import type { DungeonFloor, FloorBounty, Hero, Item, LogEntry } from '../types';

export interface BountyCtx {
  state: { bounty?: FloorBounty | null; bountiesDone?: number; currentDepth: number; status: string };
  floor: () => DungeonFloor;
  /** Whose harm and kills count: the hero, or the party added up. Asked for only while a bounty is open. */
  hero: () => Hero;
  turn: number;
  allocId: () => string;
  gainGold: (n: number) => void;
  /** Hands the item over, and says how the reward reads in the log. */
  reward: (item: Item, gold: number) => string;
  log: (text: string, tone: LogEntry['tone']) => void;
}

/** True when the bounty was completed just now. */
export function settleBounty(ctx: BountyCtx, leaving: boolean): boolean {
  const { state } = ctx;
  const b = state.bounty;
  if (!b || b.status !== 'active' || b.depth !== state.currentDepth || state.status !== 'playing') return false;
  const next = evaluateBounty(b, ctx.floor(), ctx.hero(), ctx.turn, leaving);
  if (next === b.status) return false;
  b.status = next;
  const meta = BOUNTY_META[b.kind];
  if (next === 'failed') {
    ctx.log(`${meta.icon} Bounty missed: ${meta.name}.`, 'info');
    return false;
  }
  ctx.gainGold(b.rewardGold);
  const won = ctx.reward(createItemFromTemplate(b.rewardItem, ctx.allocId(), { identified: true }), b.rewardGold);
  state.bountiesDone = (state.bountiesDone ?? 0) + 1;
  ctx.log(`${meta.icon} Bounty complete — ${meta.name}! ${won}.`, 'loot');
  return true;
}
