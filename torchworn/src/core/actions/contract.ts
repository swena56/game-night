/**
 * The contract of a floor in the Endless Depths, looked at after every turn and once more on the stairs. One rule for a
 * hero alone and for a party. Who opens the cache, and how it is told, stays with each engine.
 */
import { abyssalScaling, evaluateAbyssalContract } from '../bounty';
import type { AbyssalContract, DungeonFloor, Hero, LogEntry } from '../types';

type Tally = Parameters<typeof evaluateAbyssalContract>[4];

export interface ContractCtx {
  state: { abyssalContract?: AbyssalContract | null; status: string; score: number };
  /** The floor the hero or the party is on. */
  depth: number;
  floor: () => DungeonFloor;
  /** Whose mind, torch and harm count: the hero, or the party at its weakest. Null when nobody is left standing. */
  hero: () => Hero | null;
  tally: Tally;
  gainGold: (n: number) => void;
  /** Opens the cache, and says how the reward reads in the log. */
  reward: (contract: AbyssalContract) => string;
  log: (text: string, tone: LogEntry['tone']) => void;
}

export function settleContract(ctx: ContractCtx, leaving: boolean): void {
  const { state } = ctx, c = state.abyssalContract;
  if (!c || c.status !== 'active' || state.status !== 'playing' || c.depth !== ctx.depth) return;
  const hero = ctx.hero();
  if (!hero) return;
  const next = evaluateAbyssalContract(c, hero, leaving, ctx.floor(), ctx.tally);
  if (next === c.status) return;
  c.status = next;
  if (next === 'failed') {
    ctx.log(`🌀 Contract failed: ${c.name}.`, 'info');
    return;
  }
  ctx.gainGold(c.rewardGold);
  state.score += abyssalScaling(c.depth).scoreBonus;
  ctx.log(`🌀 ${c.name} fulfilled! ${ctx.reward(c)}.`, 'loot');
}
