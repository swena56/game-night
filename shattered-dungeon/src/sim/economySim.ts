/**
 * Seeded economy simulation: plays bot runs on the real engine and follows every coin.
 *
 * Gold is measured from outside (the hero's purse before and after each engine call), so the numbers hold whatever
 * the engine's rules are: money that changes hands inside a merchant, salvage or shrine call is booked to it, and
 * anything else that moves the purse is loot (up) or theft (down). No three.js, no DOM.
 */
import { GameEngine } from '../core/engine';
import { junkIds, takesSlot } from '../core/inventoryRules';
import { hasRarity, itemRarity } from '../core/itemRarity';
import { torchFuel } from '../core/light';
import { isStarving } from '../core/hunger';
import { sanityOf } from '../core/sanity';
import type { HeroClass, Item, ShopItem } from '../core/types';
import { botGameSteps, type BotOptions, type RunResult } from './balanceBot';
import { engineConfigFor } from './simHarness';

/** Ways to play, for comparing how each fares in the same economy: how it fights, and what it buys. */
export const STRATEGIES = {
  balanced: { policy: 'careful', shopPlan: 'balanced', text: 'a careful delver who buys a little of everything' },
  cautious: { policy: 'careful', shopPlan: 'supplies', text: 'survival first: draughts, oil, candles; the forge with what is left' },
  aggressive: { policy: 'strong', shopPlan: 'forge', text: 'opens fights at range and puts the coin into the forge' },
  stealth: { policy: 'rogue', shopPlan: 'balanced', text: 'ambushes from the dark (the Nightblade; other classes play carefully)' },
  conserve: { policy: 'careful', shopPlan: 'hoard', text: 'buys food, oil and healing and nothing else' },
  specialist: { policy: 'careful', shopPlan: 'wares', text: 'enchantments, properties and rare wares; never plain levels' },
} as const satisfies Record<string, { policy: BotOptions['policy']; shopPlan: BotOptions['shopPlan']; text: string }>;
export type Strategy = keyof typeof STRATEGIES;

export type EarnSource = 'loot' | 'resale' | 'salvage';

export interface EconomyFloor {
  depth: number;
  earned: Record<EarnSource, number>;
  /** gold spent, by what it bought (item category, or service:<id>) */
  spent: Record<string, number>;
  stolen: number;
  /** purse when leaving */
  purse: number;
  /** pieces of gear that came into the pack here, and how many of them were junk on arrival */
  gear: number;
  gearJunk: number;
  /** bot steps here, and how many of them with a full pack, a dead torch, or a mind under 40 */
  steps: number;
  full: number;
  unlit: number;
  shaken: number;
  /** oil and sanity gained here */
  oilIn: number;
  sanityIn: number;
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
  /** gear that came into the pack, by tier */
  gearByTier: Record<string, number>;
  /** Slot-taking stacks by `category:item`, summed over every step taken with a full pack. */
  packWhenFull: Record<string, number>;
  /** every item by template: what came in, what was sold or broken down, what was left at the end, and how many pieces were ever worn */
  census: Record<string, ItemCount>;
  /** what the hero was out of when they died, if anything (never the whole story, but worth counting) */
  shortOf: string[];
}

export interface ItemCount {
  found: number;
  sold: number;
  /** left the pack some other way: used, thrown, dropped or swapped */
  gone: number;
  left: number;
  worn: number;
}

export interface EconomySimOptions extends Pick<BotOptions, 'policy' | 'shopPlan' | 'maxDepth' | 'maxTurns' | 'ascension' | 'unlocks'> {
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
    if (!f) floors.push((f = { depth, earned: { loot: 0, resale: 0, salvage: 0 }, spent: {}, stolen: 0, purse: 0, gear: 0, gearJunk: 0, steps: 0, full: 0, unlit: 0, shaken: 0, oilIn: 0, sanityIn: 0 }));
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
  const census: Record<string, ItemCount> = {};
  const count = (tpl: string) => (census[tpl] ??= { found: 0, sold: 0, gone: 0, left: 0, worn: 0 });
  const wornNow = () => Object.values(hero().equipment).filter((i): i is Item => Boolean(i));
  const holding = () => {
    const m = new Map<string, number>();
    for (const it of [...hero().inventory, ...wornNow()]) m.set(it.templateId, (m.get(it.templateId) ?? 0) + Math.max(1, it.quantity));
    return m;
  };
  let held = holding();
  const wornIds = new Set(wornNow().map((i) => i.id));
  /** Book what changed in the pack since last time. */
  const tally = (out: 'sold' | 'gone') => {
    const now = holding();
    for (const tpl of new Set([...held.keys(), ...now.keys()])) {
      const d = (now.get(tpl) ?? 0) - (held.get(tpl) ?? 0);
      if (d > 0) count(tpl).found += d;
      else if (d < 0) count(tpl)[out] -= d;
    }
    held = now;
    for (const it of wornNow()) if (!wornIds.has(it.id)) { wornIds.add(it.id); count(it.templateId).worn++; }
  };
  for (const name of ['sellItems', 'sellInventoryItem', 'salvageItems'] as const) {
    const target = eng as unknown as Record<string, (...a: unknown[]) => unknown>;
    const orig = target[name];
    target[name] = (...args) => {
      tally('gone');
      const res = orig.apply(eng, args);
      tally('sold');
      return res;
    };
  }
  wrap('sellItems', 'earn', () => 'resale');
  wrap('sellInventoryItem', 'earn', () => 'resale');
  wrap('salvageItems', 'earn', () => 'salvage');
  wrap('swapGroundItem', 'earn', () => 'salvage');

  const known = new Set<string>();
  const gearByTier: Record<string, number> = {};
  const packWhenFull: Record<string, number> = {};
  let oil = torchFuel(hero());
  let mind = sanityOf(hero());
  const watch = () => {
    tally('gone');
    const h = hero();
    const f = row();
    f.steps++;
    if (eng.freeSlots() <= 0) {
      f.full++;
      for (const it of h.inventory) {
        if (takesSlot(it)) packWhenFull[`${it.category}:${it.templateId}`] = (packWhenFull[`${it.category}:${it.templateId}`] ?? 0) + 1;
      }
    }
    if (torchFuel(h) <= 0) f.unlit++;
    if (sanityOf(h) < 40) f.shaken++;
    f.oilIn += Math.max(0, torchFuel(h) - oil);
    f.sanityIn += Math.max(0, sanityOf(h) - mind);
    oil = torchFuel(h);
    mind = sanityOf(h);
    for (const it of h.inventory) {
      if (known.has(it.id)) continue;
      known.add(it.id);
      if (!hasRarity(it)) continue;
      f.gear++;
      const tier = itemRarity(it);
      gearByTier[tier] = (gearByTier[tier] ?? 0) + 1;
      if (eng.evaluateItem(it).verdict === 'junk') f.gearJunk++;
    }
  };
  for (const it of [...hero().inventory, hero().equipment.weapon, hero().equipment.armor, hero().equipment.ring]) if (it) known.add(it.id);

  const onStep = () => {
    watch();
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

  const it = botGameSteps(seed, heroClass, 'normal', { engine: eng, policy: opts.policy, shopPlan: opts.shopPlan, maxDepth: opts.maxDepth, maxTurns: opts.maxTurns ?? 15000, onStep });
  let run: RunResult;
  for (;;) {
    const r = it.next();
    if (r.done) {
      run = r.value;
      break;
    }
  }
  book('', 'other');
  tally('gone');
  for (const [tpl, n] of held) count(tpl).left += n;
  const h = hero();
  const shortOf: string[] = [];
  if (run.diedOn != null) {
    if (torchFuel(h) <= 0) shortOf.push('oil');
    if (isStarving(h)) shortOf.push('food');
    if (sanityOf(h) < 20) shortOf.push('sanity');
    if (!h.inventory.some((i) => i.templateId === 'potion_healing')) shortOf.push('healing');
  }
  return {
    seed, heroClass, deepest: h.deepestFloor, won: run.won, floors, visits, merchantsSeen: merchantFloors.size, endPurse: h.gold,
    gearLevels: (h.equipment.weapon?.level ?? 0) + (h.equipment.armor?.level ?? 0), purchases, run, gearByTier, packWhenFull, shortOf, census,
  };
}

/** Regions by floor (short expeditions fold into the first two or three). */
const regionOf = (depth: number) => (depth > 100 ? 'side ways' : `floors ${Math.floor((depth - 1) / 5) * 5 + 1}-${Math.floor((depth - 1) / 5) * 5 + 5}`);

export interface RegionRow {
  region: string;
  runs: number;
  earned: number;
  spent: number;
  purse: number;
  gear: number;
  /** shares, 0..1 */
  gearJunk: number;
  full: number;
  unlit: number;
  shaken: number;
  oilIn: number;
  sanityIn: number;
}

/** What each stretch of the dungeon gives, takes and leaves a run with. */
export function regionRows(runs: EconomyRun[]): RegionRow[] {
  const names = [...new Set(runs.flatMap((r) => r.floors.map((f) => f.depth)).sort((a, b) => a - b).map(regionOf))];
  return names.map((region) => {
    const per = runs.map((r) => r.floors.filter((f) => regionOf(f.depth) === region)).filter((fs) => fs.length);
    const n = per.length;
    const sum = (g: (f: EconomyFloor) => number) => per.reduce((s, fs) => s + fs.reduce((t, f) => t + g(f), 0), 0);
    const steps = Math.max(1, sum((f) => f.steps));
    const share = (g: (f: EconomyFloor) => number, of: number) => +(sum(g) / Math.max(1, of)).toFixed(3);
    return {
      region, runs: n, earned: Math.round(sum((f) => total(f.earned)) / n), spent: Math.round(sum((f) => total(f.spent)) / n),
      purse: Math.round(per.reduce((s, fs) => s + fs[fs.length - 1].purse, 0) / n), gear: +(sum((f) => f.gear) / n).toFixed(1),
      gearJunk: share((f) => f.gearJunk, sum((f) => f.gear)), full: share((f) => f.full, steps), unlit: share((f) => f.unlit, steps),
      shaken: share((f) => f.shaken, steps), oilIn: Math.round(sum((f) => f.oilIn) / n), sanityIn: Math.round(sum((f) => f.sanityIn) / n),
    };
  });
}

/** One line per strategy, for spotting a plan that beats the rest. */
export function strategyRow(runs: EconomyRun[]) {
  const n = Math.max(1, runs.length);
  const r = economyReport(runs);
  const upgrades = Object.entries(r.spentBy).filter(([k]) => k.startsWith('service:')).reduce((s, [, v]) => s + v.count, 0);
  const deaths = runs.filter((x) => x.run.diedOn != null);
  return {
    runs: runs.length, wins: r.wins, deepest: r.avgDeepest, earned: r.earnedPerRun, spent: r.spentPerRun, left: r.endPurse.mean,
    services: +(upgrades / n).toFixed(1), gear: r.gearLevels, deaths: deaths.length,
    shortOf: deaths.flatMap((x) => x.shortOf).reduce<Record<string, number>>((m, k) => ({ ...m, [k]: (m[k] ?? 0) + 1 }), {}),
  };
}

export interface EconomyReport {
  gearLevels: number;
  regions: RegionRow[];
  /** consumables used per run, most used first */
  usedPerRun: [string, number][];
  gearByTier: Record<string, number>;
  /** Slot-taking stacks by `category:item`, summed over every step taken with a full pack. */
  packWhenFull: Record<string, number>;
  shortOf: Record<string, number>;
  /** whole sample, by template; `runs` is in how many runs it turned up */
  census: Record<string, ItemCount & { runs: number }>;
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
  const tally = (pick: (r: EconomyRun) => Record<string, number>) => {
    const m: Record<string, number> = {};
    for (const r of runs) for (const [k, v] of Object.entries(pick(r))) m[k] = (m[k] ?? 0) + v;
    return m;
  };
  const census: EconomyReport['census'] = {};
  for (const r of runs) for (const [k, c] of Object.entries(r.census)) {
    const e = (census[k] ??= { found: 0, sold: 0, gone: 0, left: 0, worn: 0, runs: 0 });
    for (const f of ['found', 'sold', 'gone', 'left', 'worn'] as const) e[f] += c[f];
    e.runs++;
  }
  return {
    census,
    gearLevels: +(runs.reduce((s, r) => s + r.gearLevels, 0) / n).toFixed(1), regions: regionRows(runs),
    usedPerRun: Object.entries(tally((r) => r.run.used)).filter(([k]) => !/[:]|^sold$|^quest$|^torch_/.test(k)).map(([k, v]): [string, number] => [k, +(v / n).toFixed(1)]).sort((a, b) => b[1] - a[1]),
    gearByTier: tally((r) => r.gearByTier), packWhenFull: tally((r) => r.packWhenFull), shortOf: tally((r) => Object.fromEntries(r.shortOf.map((k) => [k, 1]))),
    runs: runs.length, wins: runs.filter((r) => r.won).length, avgDeepest: +(runs.reduce((s, r) => s + r.deepest, 0) / n).toFixed(1), perFloor,
    earnedPerRun: Math.round(allEarned / n), spentPerRun: Math.round(allSpent / n), spentShare: +(allSpent / Math.max(1, allEarned)).toFixed(2),
    resaleShare: +(allResale / Math.max(1, allEarned)).toFixed(2),
    endPurse: { mean: mean(purses), median: purses[Math.floor(purses.length / 2)] ?? 0, max: purses[purses.length - 1] ?? 0 },
    visitsPerRun: +(runs.reduce((s, r) => s + r.visits.length, 0) / n).toFixed(1), merchantsPerRun: +(runs.reduce((s, r) => s + r.merchantsSeen, 0) / n).toFixed(1),
    avgPurseAtMerchant: [...byDepth].sort((a, b) => a[0] - b[0]).map(([depth, vs]) => ({ depth, purse: mean(vs.map((v) => v.purse)), left: mean(vs.map((v) => v.left)), tables: mean(vs.map((v) => v.tables ?? 0)), visits: vs.length })),
    affordability, spentBy, perClass,
  };
}
