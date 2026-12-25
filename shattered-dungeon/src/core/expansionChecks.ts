/** Content checks for Echoes of the Depths: every item can be come by, does what the engine knows how to do, and has a limit. */
import { ALCHEMY_RECIPES, ITEM_TEMPLATES } from './content';
import { registerCensus, registerContentCheck } from './contentIndex';
import { MERCHANT_DEFS } from './economy';
import { EXOTIC_RECHARGE, EXPANSION_ITEMS } from './expansionItems';

registerCensus('expansionItems', () => EXPANSION_ITEMS.length);
registerContentCheck({
  id: 'expansion',
  run(_ctx, report) {
    const seen = new Set<string>();
    for (const d of EXPANSION_ITEMS) {
      const where = `expansion:${d.id}`;
      if (seen.has(d.id)) report('error', where, 'duplicate id');
      seen.add(d.id);
      if (ITEM_TEMPLATES[d.id]?.name !== d.name) report('error', where, 'another template has this id');
      if (!d.regions.length && !d.sold.length) report('error', where, 'nothing places it');
      for (const k of d.sold) if (!MERCHANT_DEFS[k]) report('error', where, `unknown merchant "${k}"`);
      if (['weapon', 'armor', 'ring'].includes(d.category) && !d.innate) report('error', where, 'worn gear without a property of its own');
      if (d.id.startsWith('artifact_') && !EXOTIC_RECHARGE[d.id]) report('error', where, 'charged artifact without a recharge time');
      for (const t of d.innate?.triggers ?? []) for (const e of t.do) {
        if ((e.kind === 'heal' || e.kind === 'oil' || e.kind === 'sanity') && !t.rest && !t.perFloor) report('error', where, `gives ${e.kind} back with no limit`);
        if (e.kind === 'self_status' && (t.rest ?? 0) <= e.turns) report('error', where, `keeps ${e.status} up for ever`);
      }
    }
    for (const r of ALCHEMY_RECIPES) if (seen.has(r.resultTemplateId)) for (const i of r.ingredients) if (!ITEM_TEMPLATES[i]) report('error', `expansion:${r.id}`, `unknown ingredient "${i}"`);
  },
});
