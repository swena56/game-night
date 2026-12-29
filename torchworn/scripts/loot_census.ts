/**
 * Loot census (inventory overhaul): bot runs, reporting backpack use by floor, gear found by tier and gold.
 *   npx tsx scripts/loot_census.ts [seeds=a,b,c] [policy=strong] [class=warrior]
 */
import { runBotGame } from '../src/sim/balanceBot';
import { itemRarity, hasRarity } from '../src/core/itemRarity';
import { slotsUsed, packCapacity } from '../src/core/inventoryRules';
import type { HeroClass } from '../src/core/types';

const seeds = (process.argv[2] ?? 'a,b,c').split(',');
const policy = (process.argv[3] ?? 'strong') as 'strong' | 'careful';
const cls = (process.argv[4] ?? 'warrior') as HeroClass;
const tiers: Record<string, number> = {};
for (const seed of seeds) {
  const byDepth: Record<number, string> = {};
  const seen = new Set<string>();
  const r = runBotGame(seed, cls, 'normal', {
    policy,
    maxTurns: 40000,
    onStep: (eng) => {
      const h = eng.state.hero;
      for (const it of [...h.inventory, h.equipment.weapon, h.equipment.armor, h.equipment.ring]) {
        if (!it || seen.has(it.id) || !hasRarity(it)) continue;
        seen.add(it.id);
        const t = itemRarity(it);
        tiers[t] = (tiers[t] ?? 0) + 1;
      }
      byDepth[eng.state.currentDepth] = `slots ${slotsUsed(h.inventory)}/${packCapacity(h)} items ${h.inventory.length} gold ${h.gold}`;
    },
  });
  console.log(`${seed} ${cls} ${policy}: won ${r.won} deepest ${r.deepest} turns ${r.turns} gear seen ${seen.size}`);
  for (const d of [1, 3, 5, 8, 12, 16, 20, 24, 25]) if (byDepth[d]) console.log(`  d${d} ${byDepth[d]}`);
}
console.log('tiers', JSON.stringify(tiers));
