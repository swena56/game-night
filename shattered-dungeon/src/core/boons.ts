/**
 * Starting boons (#2589 item 8): before the first step, pick 1 of 3 small boons. The three on offer come from the run
 * seed, so a shared seed (the daily run) offers everyone the same choice.
 */
import { hashSeed, SeededRNG } from './rng';

export interface BoonDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
  /** items granted (identified), template id and quantity */
  items?: { tpl: string; qty?: number; level?: number }[];
  maxHp?: number;
  /** one of these rings, chosen by the seed */
  ringFrom?: string[];
}

export const BOON_DEFS: BoonDef[] = [
  { id: 'satchel', icon: '🎒', name: 'Field Satchel', desc: 'A Potion of Healing and a spare flask of lamp oil.', items: [{ tpl: 'potion_healing' }, { tpl: 'oil_flask' }] },
  { id: 'vigor', icon: '❤️', name: 'Hardy', desc: '+4 max HP for the whole run.', maxHp: 4 },
  { id: 'band', icon: '💍', name: 'Old Band', desc: 'A known, uncursed ring of Evasion, Accuracy or Regeneration.', ringFrom: ['ring_evasion', 'ring_accuracy', 'ring_regeneration'] },
  { id: 'spark', icon: '✨', name: 'Spark Wand', desc: 'A Wand of Magic Missile.', items: [{ tpl: 'wand_magic_missile' }] },
  { id: 'trapper', icon: '🕸️', name: "Trapper's Kit", desc: 'Two Weighted Bolas and a bag of Caltrops.', items: [{ tpl: 'throwing_bola', qty: 2 }, { tpl: 'caltrops', qty: 2 }] },
  { id: 'insight', icon: '📜', name: 'Insight', desc: 'A Scroll of Upgrade and a Scroll of Identify.', items: [{ tpl: 'scroll_upgrade' }, { tpl: 'scroll_identify' }] },
  { id: 'cartographer', icon: '🗺️', name: 'Cartographer', desc: 'Two Scrolls of Magic Mapping.', items: [{ tpl: 'scroll_magic_mapping', qty: 2 }] },
  { id: 'herbal', icon: '🌿', name: 'Herb Pouch', desc: 'Sunmoss and Stonetuber seeds, two of each.', items: [{ tpl: 'seed_sungrass', qty: 2 }, { tpl: 'seed_earthroot', qty: 2 }] },
];

export function getBoon(id: string): BoonDef | undefined {
  return BOON_DEFS.find((b) => b.id === id);
}

export function rollBoonOffer(seed: string): string[] {
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed('start-boons')) >>> 0);
  return rng.shuffle(BOON_DEFS.map((b) => b.id)).slice(0, 3);
}

export function boonRing(seed: string, def: BoonDef): string | null {
  if (!def.ringFrom?.length) return null;
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed('boon-ring')) >>> 0);
  return rng.pick(def.ringFrom);
}
