/**
 * Echoes of the Depths census: the loot of whole descents, floor by floor. Run it on two checkouts with the same seeds
 * and the counts must match (a swap, never an addition).
 *   npx tsx scripts/expansion_census.ts [--seeds 40] [--json]
 */
import { ITEM_TEMPLATES } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import type { Item } from '../src/core/types';

const arg = (k: string, d: number) => { const i = process.argv.indexOf(k); return i < 0 ? d : Number(process.argv[i + 1]); };
const SEEDS = arg('--seeds', 40);
const byRegion: Record<string, { items: number; echoes: number; value: number; cats: Record<string, number> }> = {};
const found: Record<string, number> = {};
const sold: Record<string, number> = {};
const where: Record<string, Set<string>> = {};
const tables = { wares: 0, echoes: 0, value: 0, shops: 0 };
const isNew = (id: string) => Boolean((ITEM_TEMPLATES[id] as { exotic?: boolean }).exotic);
for (let s = 0; s < SEEDS; s++) for (let depth = 1; depth <= 25; depth++) {
  let n = 0;
  const f = generateFloor(depth, hashSeed(`census${s}|${depth}`), 'normal', () => `c${n++}`);
  const loot: Item[] = [...f.groundItems.map((g) => g.item), ...f.chests.flatMap((c) => c.items), ...f.enemies.flatMap((e) => e.carriedItems ?? [])];
  const r = (byRegion[f.region] ??= { items: 0, echoes: 0, value: 0, cats: {} });
  for (const it of loot) {
    r.items++;
    r.value += it.value * it.quantity;
    r.cats[it.category] = (r.cats[it.category] ?? 0) + 1;
    if (isNew(it.templateId)) r.echoes++;
    found[it.templateId] = (found[it.templateId] ?? 0) + 1;
    (where[it.templateId] ??= new Set()).add(f.region);
  }
  if (f.shopItems.length) tables.shops++;
  for (const w of f.shopItems) {
    tables.wares++;
    tables.value += w.item.value * w.item.quantity;
    if (isNew(w.item.templateId)) tables.echoes++;
    sold[w.item.templateId] = (sold[w.item.templateId] ?? 0) + 1;
  }
}
const fresh = Object.keys(ITEM_TEMPLATES).filter(isNew);
console.log(`${SEEDS} descents`);
for (const [k, r] of Object.entries(byRegion)) console.log(k.padEnd(11), `items ${r.items}  new ${r.echoes} (${((100 * r.echoes) / r.items).toFixed(1)}%)  value ${r.value}  ${JSON.stringify(r.cats)}`);
console.log('tables', JSON.stringify(tables));
if (fresh.length) {
  console.log('new, found/sold per 10 descents:');
  console.log(fresh.map((id) => `${id} ${(((found[id] ?? 0) * 10) / SEEDS).toFixed(1)}/${(((sold[id] ?? 0) * 10) / SEEDS).toFixed(1)}`).join('\n'));
  console.log('never seen:', fresh.filter((id) => !found[id] && !sold[id]).join(' ') || 'none');
}
console.log('older items not placed by the generator:', Object.keys(ITEM_TEMPLATES).filter((id) => !isNew(id) && !found[id] && !sold[id]).join(' '));
