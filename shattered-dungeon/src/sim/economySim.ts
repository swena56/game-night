/**
 * Seeded economy simulation: plays bot runs on the real engine and follows every coin.
 *
 * Gold is measured from outside (the hero's purse before and after each engine call), so the numbers hold whatever
 * the engine's rules are: money that changes hands inside a merchant, salvage or shrine call is booked to it, and
 * anything else that moves the purse is loot (up) or theft (down). No three.js, no DOM.
 */
import { GameEngine } from '../core/engine';
import { junkIds } from '../core/inventoryRules';
import type { HeroClass, ShopItem } from '../core/types';
import { botGameSteps, type BotOptions, type RunResult } from './balanceBot';
import { engineConfigFor } from './simHarness';

export type EarnSource = 'loot' | 'resale' | 'salvage';

export interface EconomyFloor {
  depth: number;
  earned: Record<EarnSource, number>;
  /** gold spent, by what it bought (item category, or service:<id>) */
  spent: Record<string, number>;
  stolen: number;
  /** purse when leaving */
  purse: number;
}

export interface MerchantVisit {
  depth: number;
  kind: string;
  /** purse on walking in, before anything is sold or bought */
  purse: number;
  /** how many items the hero could sell on the spot as junk */
  junkWorth: number;
  /** price of every ware on the tables together */
  tables: number;
  /** category → [affordable, offered] on walking in */
  afford: Record<string, [number, number]>;
  spent: number;
  /** purse on the last step in the shop */
  left: number;
}

export interface EconomyRun {
  seed: string;
  heroClass: HeroClass;
  deepest: number;
  won: boolean;
  floors: EconomyFloor[];
  visits: MerchantVisit[];
  /** merchants that existed on floors the hero set foot on */
  merchantsSeen: number;
  endPurse: number;
  /** final level of worn weapon + armor */
  gearLevels: number;
  purchases: Record<string, number>;
  run: RunResult;
}

export interface EconomySimOptions extends Pick<BotOptions, 'policy' | 'maxDepth' | 'maxTurns' | 'ascension' | 'unlocks'> {
  /** keep the hero alive so every run measures the whole descent (deaths otherwise hide the late economy) */
  immortal?: boolean;
}

const total = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);

/** The category a ware is reported under. */
export function wareCategory(si: Pick<ShopItem, 'item' | 'showpiece'>): string {
  if (si.showpiece) return 'showpiece';
  const c = si.item.category;
  return si.item.templateId === 'pack_strap' ? 'strap' : si.item.templateId.startsWith('artifact_') ? 'artifact' : c;
}

export function simulateEconomy(seed: string, heroClass: HeroClass, opts: EconomySimOptions = {}): EconomyRun {
  const eng = new GameEngine(engineConfigFor({ seed, heroClass, maxDepth: opts.maxDepth, ascension: opts.ascension, unlocks: opts.unlocks }));
  const floors: EconomyFloor[] = [];
  const visits: MerchantVisit[] = [];
  const purchases: Record<string, number> = {};
  const merchantFloors = new Set<number>();
  const hero = () => eng.state.hero;
  let last = hero().gold;
  let visit: MerchantVisit | null = null;
  let booking = 0;

  const row = (): EconomyFloor => {
    const depth = eng.state.currentDepth;
    let f = floors.find((x) => x.depth === depth);
    if (!f) floors.push((f = { depth, earned: { loot: 0, resale: 0, salvage: 0 }, spent: {}, stolen: 0, purse: 0 }));
    return f;
  };
  const book = (label: EarnSource | string, kind: 'earn' | 'spend' | 'other') => {
    const d = hero().gold - last;
    last = hero().gold;
    const f = row();
    f.purse = last;
    if (!d) return;
    if (kind === 'other') {
      if (d > 0) f.earned.loot += d;
      else f.stolen -= d;
    } else if (kind === 'earn') f.earned[label as EarnSource] += d;
    else {
      f.spent[label] = (f.spent[label] ?? 0) - d;
      if (visit) visit.spent -= d;
    }
  };
  const wrap = (name: string, kind: 'earn' | 'spend', label: (args: unknown[]) => string) => {
    const target = eng as unknown as Record<string, unknown>;
    const orig = target[name] as ((...a: unknown[]) => unknown) | undefined;
    if (typeof orig !== 'function') return;
    target[name] = (...args: unknown[]) => {
      if (booking) return orig.apply(eng, args);
      book('', 'other');
      const l = label(args);
      const before = hero().gold;
      booking++;
      try {
        return orig.apply(eng, args);
      } finally {
        booking--;
        if (kind === 'spend' && hero().gold < before) purchases[l] = (purchases[l] ?? 0) + 1;
        book(l, kind);
      }
    };
  };
  wrap('buyShopItem', 'spend', ([i]) => {
    const si = eng.getFloor().shopItems[i as number];
    return si ? wareCategory(si) : 'none';
  });
  wrap('buyBackItem', 'spend', () => 'buyback');
  wrap('activateShrine', 'spend', () => 'shrine');
  wrap('useShopService', 'spend', ([req]) => `service:${(req as { service: string }).service}`);
  wrap('sellItems', 'earn', () => 'resale');
  wrap('sellInventoryItem', 'earn', () => 'resale');
  wrap('salvageItems', 'earn', () => 'salvage');
  wrap('swapGroundItem', 'earn', () => 'salvage');

  const onStep = () => {
    if (opts.immortal) {
      hero().hp = hero().maxHp;
      hero().hunger = Math.min(hero().hunger ?? 0, 200);
    }
    book('', 'other');
    const floor = eng.getFloor();
    if (floor.rooms.some((r) => r.kind === 'shop')) merchantFloors.add(floor.depth);
    if (!eng.isInShop()) {
      visit = null;
      return;
    }
    if (!visit) {
      visit = visits.find((v) => v.depth === floor.depth) ?? null;
      if (!visit) {
        const afford: MerchantVisit['afford'] = {};
        for (const si of floor.shopItems) {
          const a = (afford[wareCategory(si)] ??= [0, 0]);
          a[1]++;
          if (si.price <= hero().gold) a[0]++;
        }
        const offers = (eng as unknown as { getShopServices?: () => { id: string; from: number | null }[] }).getShopServices?.() ?? [];
        for (const o of offers) {
          if (o.from === null) continue;
          const a = (afford[`service:${o.id}`] ??= [0, 0]);
          a[1]++;
          if (o.from <= hero().gold) a[0]++;
        }
        const junk = new Set(junkIds(hero(), eng.evalCtx));
        const junkWorth = hero().inventory.filter((i) => junk.has(i.id)).length;
        const kind = (floor as unknown as { merchant?: { kind: string } }).merchant?.kind ?? 'merchant';
        visit = { depth: floor.depth, kind, purse: hero().gold, junkWorth, tables: floor.shopItems.reduce((s, x) => s + x.price, 0), afford, spent: 0, left: hero().gold };
        visits.push(visit);
      }
    }
    visit.left = hero().gold;
  };

  const it = botGameSteps(seed, heroClass, 'normal', { engine: eng, policy: opts.policy, maxDepth: opts.maxDepth, maxTurns: opts.maxTurns ?? 15000, onStep });
  let run: RunResult;
  for (;;) {
    const r = it.next();
    if (r.done) {
      run = r.value;
      break;
    }
  }
  book('', 'other');
  const h = hero();
  return {
    seed, heroClass, deepest: h.deepestFloor, won: run.won, floors, visits, merchantsSeen: merchantFloors.size, endPurse: h.gold,
    gearLevels: (h.equipment.weapon?.level ?? 0) + (h.equipment.armor?.level ?? 0), purchases, run,
  };
}

export interface EconomyReport {
  runs: number;
  wins: number;
  avgDeepest: number;
  /** averages over the runs that reached each floor */
  perFloor: { depth: number; runs: number; loot: number; resale: number; salvage: number; spent: number; stolen: number; purse: number }[];
  earnedPerRun: number;
  spentPerRun: number;
  /** share of all gold earned that was spent again */
  spentShare: number;
  resaleShare: number;
  endPurse: { mean: number; median: number; max: number };
  visitsPerRun: number;
  merchantsPerRun: number;
  avgPurseAtMerchant: { depth: number; purse: number; left: number; tables: number; visits: number }[];
  /** category → share of offers affordable on arrival */
  affordability: Record<string, { offered: number; affordable: number }>;
  spentBy: Record<string, { gold: number; count: number }>;
  perClass: Record<string, { runs: number; wins: number; earned: number; spent: number; endPurse: number; gearLevels: number }>;
}

export function economyReport(runs: EconomyRun[]): EconomyReport {
  const n = Math.max(1, runs.length);
  const depths = [...new Set(runs.flatMap((r) => r.floors.map((f) => f.depth)))].sort((a, b) => a - b);
  const mean = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
  const perFloor = depths.map((depth) => {
    const fs = runs.flatMap((r) => r.floors.filter((f) => f.depth === depth));
    return {
      depth, runs: fs.length, loot: mean(fs.map((f) => f.earned.loot)), resale: mean(fs.map((f) => f.earned.resale)),
      salvage: mean(fs.map((f) => f.earned.salvage)), spent: mean(fs.map((f) => total(f.spent))), stolen: mean(fs.map((f) => f.stolen)),
      purse: mean(fs.map((f) => f.purse)),
    };
  });
  const earned = (r: EconomyRun) => r.floors.reduce((s, f) => s + total(f.earned), 0);
  const spent = (r: EconomyRun) => r.floors.reduce((s, f) => s + total(f.spent), 0);
  const allEarned = runs.reduce((s, r) => s + earned(r), 0);
  const allSpent = runs.reduce((s, r) => s + spent(r), 0);
  const allResale = runs.reduce((s, r) => s + r.floors.reduce((t, f) => t + f.earned.resale + f.earned.salvage, 0), 0);
  const purses = runs.map((r) => r.endPurse).sort((a, b) => a - b);
  const affordability: EconomyReport['affordability'] = {};
  const spentBy: EconomyReport['spentBy'] = {};
  const byDepth = new Map<number, MerchantVisit[]>();
  for (const r of runs) {
    for (const v of r.visits) {
      byDepth.set(v.depth, [...(byDepth.get(v.depth) ?? []), v]);
      for (const [c, [a, o]] of Object.entries(v.afford)) {
        const e = (affordability[c] ??= { offered: 0, affordable: 0 });
        e.offered += o;
        e.affordable += a;
      }
    }
    for (const f of r.floors) for (const [c, g] of Object.entries(f.spent)) (spentBy[c] ??= { gold: 0, count: 0 }).gold += g;
    for (const [c, k] of Object.entries(r.purchases)) (spentBy[c] ??= { gold: 0, count: 0 }).count += k;
  }
  const perClass: EconomyReport['perClass'] = {};
  for (const cls of new Set(runs.map((r) => r.heroClass))) {
    const rs = runs.filter((r) => r.heroClass === cls);
    perClass[cls] = {
      runs: rs.length, wins: rs.filter((r) => r.won).length, earned: mean(rs.map(earned)), spent: mean(rs.map(spent)),
      endPurse: mean(rs.map((r) => r.endPurse)), gearLevels: +(rs.reduce((s, r) => s + r.gearLevels, 0) / rs.length).toFixed(1),
    };
  }
  return {
    runs: runs.length, wins: runs.filter((r) => r.won).length, avgDeepest: +(runs.reduce((s, r) => s + r.deepest, 0) / n).toFixed(1), perFloor,
    earnedPerRun: Math.round(allEarned / n), spentPerRun: Math.round(allSpent / n), spentShare: +(allSpent / Math.max(1, allEarned)).toFixed(2),
    resaleShare: +(allResale / Math.max(1, allEarned)).toFixed(2),
    endPurse: { mean: mean(purses), median: purses[Math.floor(purses.length / 2)] ?? 0, max: purses[purses.length - 1] ?? 0 },
    visitsPerRun: +(runs.reduce((s, r) => s + r.visits.length, 0) / n).toFixed(1), merchantsPerRun: +(runs.reduce((s, r) => s + r.merchantsSeen, 0) / n).toFixed(1),
    avgPurseAtMerchant: [...byDepth].sort((a, b) => a[0] - b[0]).map(([depth, vs]) => ({ depth, purse: mean(vs.map((v) => v.purse)), left: mean(vs.map((v) => v.left)), tables: mean(vs.map((v) => v.tables ?? 0)), visits: vs.length })),
    affordability, spentBy, perClass,
  };
}
