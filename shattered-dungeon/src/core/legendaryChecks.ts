/** Content checks for the legendary artifacts (kept apart from the rules so light.ts/combat.ts stay cycle-free). */
import { LEGENDARY_DEFS } from './legendaryData';
import { registerCensus, registerContentCheck } from './contentIndex';
import { ITEM_TEMPLATES } from './content';
import { BOSS_SCRIPTS } from './bossScripts';

// ---------------------------------------------------------------------------------------------------------------

registerCensus('legendaries', () => LEGENDARY_DEFS.length);
registerContentCheck({
  id: 'legendaries',
  run(_ctx, report) {
    const seen = new Set<string>();
    const sources = new Set<string>();
    for (const d of LEGENDARY_DEFS) {
      const where = `legendaries:${d.id}`;
      if (seen.has(d.id)) report('error', where, 'duplicate id');
      seen.add(d.id);
      if (!ITEM_TEMPLATES[d.id]) report('error', where, 'no item template');
      if (!d.power || !d.cost || !d.lore || !d.playstyle) report('error', where, 'missing power, cost, lore or playstyle');
      const src = 'boss' in d.source ? `boss:${d.source.boss}` : `chamber:${d.source.chamber}`;
      if (sources.has(src)) report('error', where, `second legendary for ${src}: one each`);
      sources.add(src);
      if ('boss' in d.source && !(d.source.boss in BOSS_SCRIPTS)) report('error', where, `unknown boss "${d.source.boss}"`);
      if (d.charges && (d.charges.max < 1 || d.charges.turnsPerCharge < 50)) report('error', where, 'charges too generous');
    }
  },
});
